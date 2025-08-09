// src/firebase.js
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Configuración de Firebase - REEMPLAZA CON TUS DATOS REALES
const firebaseConfig = {
  apiKey: "AIzaSy...", // Tu API key real
  authDomain: "tu-proyecto.firebaseapp.com", // Tu authDomain real
  projectId: "tu-proyecto-id", // Tu projectId real
  storageBucket: "tu-proyecto.appspot.com", // Tu storageBucket real
  messagingSenderId: "798701196232",
  appId: "1:798701196232:web:40e310b1878a10f18be6fd"
};

// Inicializar Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const googleProvider = new GoogleAuthProvider();

export { auth, db, googleProvider };