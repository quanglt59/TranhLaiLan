import { initializeApp } from "https://www.gstatic.com/firebasejs/10.9.0/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.9.0/firebase-firestore.js";
import { getStorage } from "https://www.gstatic.com/firebasejs/10.9.0/firebase-storage.js";

const firebaseConfig = {
  apiKey: "AIzaSyDfMTJaLkfc-_NY9Q6_JAhSqA_evUCV2Ec",
  authDomain: "tranhlailan.firebaseapp.com",
  projectId: "tranhlailan",
  storageBucket: "tranhlailan.firebasestorage.app",
  messagingSenderId: "645083759304",
  appId: "1:645083759304:web:ee71b12d0b778ada831bfd",
  measurementId: "G-SGY4PYXR8G"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const storage = getStorage(app);

export { db, storage };
