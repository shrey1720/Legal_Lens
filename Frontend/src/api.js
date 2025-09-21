// Cloud Run Backend API URL
const BACKEND_URL = "https://legal-document-backend-873981619349.us-central1.run.app"; // Replace with your actual backend URL

/**
 * Main function to interact with the backend's /generate endpoint.
 *
 * @param {object} options - The options for the API call.
 * @param {string} options.mode - The mode of operation ('qna' or 'summarize').
 * @param {string} [options.query] - The user's query (required for 'qna' mode).
 * @param {string} [options.filename] - The filename to summarize (required for 'summarize' mode).
 * @returns {Promise<any>} The JSON response from the backend.
 */
export async function generate(options) {
  const { mode, query, filename } = options;
  
  if (!mode) {
    throw new Error("API call requires a 'mode' ('qna' or 'summarize').");
  }

  let body = { mode };
  if (mode === 'qna') {
    if (!query) throw new Error("'query' is required for 'qna' mode.");
    body.query = query;
  } else if (mode === 'summarize') {
    if (!filename) throw new Error("'filename' is required for 'summarize' mode.");
    body.filename = filename;
  } else {
    throw new Error(`Invalid mode: ${mode}`);
  }

  const response = await fetch(`${BACKEND_URL}/generate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const errorBody = await response.json().catch(() => ({ error: 'Failed to parse error response' }));
    throw new Error(`API request failed with status ${response.status}: ${errorBody.error || 'Unknown error'}`);
  }

  return response.json();
}

// Example Usage (for demonstration):

/*
// To ask a question
generate({ mode: 'qna', query: 'What are the main points of the document?' })
  .then(response => console.log('Q&A Response:', response))
  .catch(error => console.error('Q&A Error:', error));

// To summarize a document
generate({ mode: 'summarize', filename: 'some-document.pdf' })
  .then(response => console.log('Summary Response:', response))
  .catch(error => console.error('Summary Error:', error));
*/
