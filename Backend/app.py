import os
import pickle
import faiss
from sentence_transformers import SentenceTransformer
from google.cloud import storage
import google.generativeai as genai
import google.auth
from flask import Flask, request, jsonify
from flask_cors import CORS
import logging

# -------------------------------
# CONFIG & INITIALIZATION
# -------------------------------
BUCKET_NAME = "legal-document-3c1fb.firebasestorage.app"
INDEX_PATH = "rag_index/vector.index"
MAPPING_PATH = "rag_index/docstore.pkl"

LOCAL_INDEX = "vector.index"
LOCAL_MAPPING = "docstore.pkl"

# -------------------------------
# GCS & ARTIFACT HELPERS
# -------------------------------
def download_from_gcs(gcs_path, local_path):
    """Downloads a file from Google Cloud Storage."""
    try:
        client = storage.Client()
        bucket = client.bucket(BUCKET_NAME)
        blob = bucket.blob(gcs_path)
        if not blob.exists():
            raise FileNotFoundError(f"❌ File not found in bucket: gs://{BUCKET_NAME}/{gcs_path}")
        print(f"☁️ Downloading {gcs_path} -> {local_path}")
        blob.download_to_filename(local_path)
        print(f"✅ Download complete: {local_path}")
        return True
    except Exception as e:
        print(f"❌ Failed to download {gcs_path}: {e}")
        return False

def ensure_artifacts():
    """Ensures RAG artifacts are present locally, downloading if necessary."""
    print("🔎 Checking for local artifacts...")
    index_ok = os.path.exists(LOCAL_INDEX) or download_from_gcs(INDEX_PATH, LOCAL_INDEX)
    mapping_ok = os.path.exists(LOCAL_MAPPING) or download_from_gcs(MAPPING_PATH, LOCAL_MAPPING)
    if not (index_ok and mapping_ok):
        print("❌ CRITICAL: Could not load RAG artifacts.")
        return False
    print("✅ All artifacts are present.")
    return True

# -------------------------------
# LOAD MODELS & INDEX
# -------------------------------
embedder = None
index = None
chunks = None

print("-> Initializing Sentence Transformer...")
embedder = SentenceTransformer("paraphrase-multilingual-MiniLM-L12-v2")

if ensure_artifacts():
    print("-> Loading FAISS index & metadata into memory...")
    try:
        index = faiss.read_index(LOCAL_INDEX)
        with open(LOCAL_MAPPING, "rb") as f:
            chunks = pickle.load(f)
        print(f"✅ Index loaded. Contains {index.ntotal} vectors and {len(chunks)} chunks.")
    except Exception as e:
        print(f"❌ Error loading artifacts: {e}")
        index = None
        chunks = None
else:
    print("⚠️ Could not ensure artifacts are present. Running in fallback mode.")

# -------------------------------
# CONFIGURE GEMINI
# -------------------------------
gemini = None
try:
    print("🔐 Authenticating with Google Cloud...")
    genai.configure(api_key="AIzaSyCa_Ep65pzYuh_MIWBmfkP3aDbVf_lzp28")
    gemini = genai.GenerativeModel("gemini-1.5-pro")
    print("✅ Gemini configured successfully.")
except Exception as e:
    print(f"❌ FATAL: Could not configure Gemini. Error: {e}")

# -------------------------------
# CHAT MEMORY
# -------------------------------
conversation_history = []
MAX_HISTORY = 15

def add_to_history(role, text):
    """Append a message to chat history and trim old messages."""
    global conversation_history
    conversation_history.append({"role": role, "text": text})
    if len(conversation_history) > MAX_HISTORY:
        conversation_history = conversation_history[-MAX_HISTORY:]

def build_history_context():
    """Builds a formatted conversation string for Gemini prompts."""
    return "\n".join(f"{turn['role'].capitalize()}: {turn['text']}" for turn in conversation_history)

# -------------------------------
# FLASK APP
# -------------------------------
app = Flask(__name__)
CORS(app) # Enable CORS for all routes

# -------------------------------
# QUERY CLASSIFIER
# -------------------------------
def is_legal_query(query):
    """Classifies if a query is legal or general conversation."""
    if not gemini: return False # Fallback if Gemini isn't available
    classification_prompt = f'''
    Classify this user query as either LEGAL or GENERAL.
    LEGAL means: asking about acts, laws, legal rights, duties, legal clauses, cases, or interpretation of legal text.
    GENERAL means: greetings, meta questions, casual conversation, or unrelated questions.

    Query: "{query}"
    Respond with only one word: LEGAL or GENERAL.
    '''
    try:
        result = gemini.generate_content(classification_prompt)
        return result.text.strip().upper() == "LEGAL"
    except Exception:
        # Fallback to keyword search if API fails
        keywords = ["section", "act", "law", "rights", "clause", "case", "ipc", "legal"]
        return any(kw in query.lower() for kw in keywords)

# -------------------------------
# RAG CORE LOGIC
# -------------------------------
def retrieve(query, k=3):
    """Retrieve relevant text chunks from the FAISS index."""
    q_emb = embedder.encode([query], convert_to_numpy=True)
    D, I = index.search(q_emb, k)
    return [chunks[i]["text"] for i in I[0]], D[0]

def summarize_document(selected_filename):
    """Generate structured summary for a specific file's chunks."""
    if not chunks:
        return {"error": "Document metadata (chunks) not loaded."}
        
    selected_chunks = [c["text"] for c in chunks if c["source"] == selected_filename]
    if not selected_chunks:
        return {"error": f"No chunks found for document: {selected_filename}"}

    context = "\n".join(selected_chunks)
    summary_prompt = f'''
    You are a legal assistant. Read the entire file content below and produce a concise structured summary.Make it as such that even a person without the knowledge of the law can understand it and dont use much jargons in it. Also answer in the form of a language in which the document is written.

    File Content:
    {context}

    Respond strictly in this format:
    1) topic_name: <auto-detected topic>
    2) date: <if found else 'not mentioned'>
    3) parties_involved: <if found else 'not mentioned'>
    4) acts_and_clause_involved: <if found else 'not mentioned'>
    5) risks_obligations_perks: <plain-language explanation of risks, obligations, perks if any>
    6) summary_of_the_file: <clear and concise summary of the entire file>
    '''
    response = gemini.generate_content(summary_prompt)
    return {"summary": response.text.strip()}

def rag_pipeline(query):
    """Handles the main Q&A logic, deciding between RAG and general chat."""
    history_context = build_history_context()

    if not is_legal_query(query):
        chat_prompt = f'''
        You are a friendly legal assistant chatbot.
        Maintain conversation consistency using previous messages.
        Conversation so far:
        {history_context}

        User: {query}
        '''
        response = gemini.generate_content(chat_prompt)
        add_to_history("user", query)
        add_to_history("assistant", response.text)
        return {"answer": response.text.strip(), "source": "general_chat"}

    if index is None or chunks is None:
        return {"error": "Index not loaded. Cannot perform legal query."}

    retrieved, confidence = retrieve(query)
    if not retrieved:
        return {"answer": "I couldn't find relevant legal information in the documents. Please refine your query.", "source": "no_retrieval"}

    context = "\n".join(retrieved)
    prompt = (
        f"You are a legal assistant. Answer clearly based on the provided context.\n"
        f"Conversation so far:\n{history_context}\n\n"
        f"Context:\n{context}\n\nQuery: {query}\n\n"
        f"Respond in a concise and clear paragraph."
    )
    response = gemini.generate_content(prompt)
    add_to_history("user", query)
    add_to_history("assistant", response.text)
    return {
        "answer": response.text.strip(), 
        "source": "rag_retrieval",
        "retrieval_confidence": confidence.tolist()
    }

# -------------------------------
# API ENDPOINTS
# -------------------------------
@app.route("/")
def home():
    return "Backend is running on Cloud Run!"

@app.route("/generate", methods=["POST"])
def generate():
    data = request.get_json()
    if not data:
        return jsonify({"error": "Invalid request"}), 400
    
    if not gemini:
        return jsonify({"error": "Generator not initialized. Check server logs."}), 500

    mode = data.get("mode", "qna") # Default to 'qna'
    
    try:
        if mode == "summarize":
            filename = data.get("filename")
            if not filename:
                return jsonify({"error": "'filename' is required for summarize mode"}), 400
            result = summarize_document(filename)
        else: # Default to Q&A
            query = data.get("query")
            if not query:
                return jsonify({"error": "'query' is required for qna mode"}), 400
            result = rag_pipeline(query)

        return jsonify(result)

    except Exception as e:
        print(f"❌ Error during generation: {e}")
        return jsonify({"error": "An internal server error occurred."}), 500

# Gunicorn entry point
if __name__ != "__main__":
    gunicorn_logger = logging.getLogger("gunicorn.error")
    app.logger.handlers = gunicorn_logger.handlers
    app.logger.setLevel(gunicorn_logger.level)
