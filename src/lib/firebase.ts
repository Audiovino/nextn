
import { initializeApp, getApps, getApp, type FirebaseApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';


// --- Firebase Config ---
const firebaseConfig = {
  "projectId": "encaprop",
  "appId": "1:798701196232:web:40e310b1878a10f18be6fd",
  "storageBucket": "encaprop.firebasestorage.app",
  "apiKey": "AIzaSyDm4us4-QmtyCOCmpIyhtjN7CktM1i35PM",
  "authDomain": "encaprop-49e68.firebaseapp.com",
  "messagingSenderId": "798701196232"
};

// --- Firebase Initialization ---
const app: FirebaseApp = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const db = getFirestore(app);
const auth = getAuth(app);
const storage = getStorage(app);
const googleProvider = new GoogleAuthProvider();

googleProvider.setCustomParameters({
  prompt: 'select_account',
});

export { app, db, auth, storage, googleProvider };
