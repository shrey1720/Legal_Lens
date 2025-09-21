// src/firebase.js
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";


const firebaseConfig = {
  apiKey: "AIzaSyDLpXF8aVUCEpbavaMQ2ueoCdrBtyg78KI",
  authDomain: "legal-document-3c1fb.firebaseapp.com",
  projectId: "legal-document-3c1fb",
  storageBucket: "legal-document-3c1fb.firebasestorage.app",
  messagingSenderId: "873981619349",
  appId: "1:873981619349:web:393e74e33dc25061183f9c"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Export services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
