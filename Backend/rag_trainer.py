import os
import json
import pickle
import faiss
import glob
import numpy as np
from sentence_transformers import SentenceTransformer
from PyPDF2 import PdfReader
from google.cloud import storage

# -----------------------------
# CONFIG
# -----------------------------
BUCKET_NAME = "legal-document-3c1fb.firebasestorage.app"  # 🔹 your bucket
BUCKET_PREFIX = "data/"  # 🔹 docs folder
DATA_DIR = "data"
INDEX_PATH = "rag_index/vector.index"  # 🔹 GCS path for index
META_PATH = "rag_index/docstore.pkl"   # 🔹 GCS path for metadata

# -----------------------------
# GCS HELPERS
# -----------------------------
def download_gcs_files(bucket_name, prefix=""):
    client = storage.Client()
    bucket = client.bucket(bucket_name)
    blobs = bucket.list_blobs(prefix=prefix)
    os.makedirs(DATA_DIR, exist_ok=True)
    found = False
    print(f"📂 Listing blobs in bucket '{bucket_name}' with prefix '{prefix}'...")
    for blob in blobs:
        print(" -", blob.name)
        if blob.name.endswith(".pdf") or blob.name.endswith(".json"):
            local_path = os.path.join(DATA_DIR, os.path.basename(blob.name))
            blob.download_to_filename(local_path)
            print(f"✅ Downloaded {blob.name} -> {local_path}")
            found = True
    if not found:
        raise ValueError(f"❌ No .pdf or .json files found in '{bucket_name}/{prefix}'")

def upload_to_gcs(local_path, gcs_path):
    client = storage.Client()
    bucket = client.bucket(BUCKET_NAME)
    blob = bucket.blob(gcs_path)
    blob.upload_from_filename(local_path)
    print(f"☁️ Uploaded {local_path} -> gs://{BUCKET_NAME}/{gcs_path}")

# -----------------------------
# Load PDFs and JSONs
# -----------------------------
def load_pdfs(path):
    chunks = []
    for f in os.listdir(path):
        if f.endswith(".pdf"):
            file_path = os.path.join(path, f)
            try:
                reader = PdfReader(file_path)
                print(f"📄 Reading PDF: {f}, pages={len(reader.pages)}")
                for i, page in enumerate(reader.pages):
                    text = page.extract_text()
                    if text:
                        chunks.append({
                            "source": f,
                            "chunk_id": i,
                            "text": text.strip()
                        })
            except Exception as e:
                print(f"❌ Error reading {f}: {e}")
    return chunks

def load_jsons(path):
    chunks = []
    for f in glob.glob(os.path.join(path, "*.json")):
        with open(f, "r") as fp:
            try:
                data = json.load(fp)
            except Exception as e:
                print(f"⚠️ Error reading {f}: {e}")
                continue
        if isinstance(data, list):
            for i, entry in enumerate(data):
                text = entry.get("text") or entry.get("summary") or ""
                if text.strip():
                    chunks.append({"source": f, "chunk_id": i, "text": text})
        elif isinstance(data, dict):
            text = (
                data.get("text")
                or data.get("summary")
                or " ".join([str(v) for v in data.values() if isinstance(v, str)])
            )
            if text.strip():
                chunks.append({"source": f, "chunk_id": 0, "text": text})
    return chunks

# -----------------------------
# Train embedder & build index
# -----------------------------
def build_faiss_index(chunks, model_name="paraphrase-multilingual-MiniLM-L12-v2",
                      index_path="vector.index", meta_path="docstore.pkl"):
    model = SentenceTransformer(model_name)
    texts = [c["text"] for c in chunks if c["text"].strip()]
    embeddings = model.encode(texts, show_progress_bar=True)
    d = embeddings.shape[1]
    index = faiss.IndexFlatL2(d)

    if os.path.exists(index_path) and os.path.exists(meta_path):
        print("🔄 Updating existing FAISS index...")
        index = faiss.read_index(index_path)
        with open(meta_path, "rb") as f:
            meta = pickle.load(f)
    else:
        print("🆕 Creating new FAISS index...")
        meta = []

    index.add(np.array(embeddings).astype("float32"))
    meta.extend(chunks)

    faiss.write_index(index, index_path)
    with open(meta_path, "wb") as f:
        pickle.dump(meta, f)

    print(f"✅ Index updated. Total docs: {len(meta)}")
    upload_to_gcs(index_path, INDEX_PATH)
    upload_to_gcs(meta_path, META_PATH)

# -----------------------------
# Main
# -----------------------------
def train_model(data):
    download_gcs_files(BUCKET_NAME, BUCKET_PREFIX)
    chunks = load_pdfs(DATA_DIR) + load_jsons(DATA_DIR)
    if not chunks:
        raise ValueError("❌ No chunks extracted from documents.")
    build_faiss_index(chunks)
    return {"status": "success", "indexed_chunks": len(chunks)}

if __name__ == "__main__":
    train_model({})