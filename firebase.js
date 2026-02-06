import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyBwWdTNjY_H4A7dGPDi3SnYt1TS8JglzLY",
  authDomain: "instituto-ingles-app.firebaseapp.com",
  projectId: "instituto-ingles-app",
  storageBucket: "instituto-ingles-app.firebasestorage.app",
  messagingSenderId: "663859549943",
  appId: "1:663859549943:web:c5383441a1ec7d74ad25f2"
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
export const auth = getAuth(app);