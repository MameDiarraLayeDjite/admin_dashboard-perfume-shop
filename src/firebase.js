import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyA4dAg4A0o3cXGQ1T19MBKH8_seT1pFChE",
  authDomain: "odora-perfume-shop.firebaseapp.com",
  projectId: "odora-perfume-shop",
  storageBucket: "odora-perfume-shop.firebasestorage.app",
  messagingSenderId: "177660280019",
  appId: "1:177660280019:web:157a717d234c9604d8e826"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
export const storage = getStorage(app);
