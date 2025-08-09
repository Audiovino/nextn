import { useState, useEffect } from 'react';
import { 
  auth, 
  googleProvider, 
} from '../firebase'; // Importa desde el nuevo archivo firebase.js
import {
  signInWithRedirect, 
  getRedirectResult,
  signInWithEmailAndPassword,
  onAuthStateChanged,
  User
} from 'firebase/auth';

export function useSimpleAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  
  // useEffect para verificar estado de autenticación
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // useEffect para manejar resultado de redirección de Google
  useEffect(() => {
    getRedirectResult(auth)
      .then((result) => {
        if (result) {
          setUser(result.user);
          console.log("✅ Usuario autenticado con Google:", result.user.displayName);
        }
      })
      .catch((error) => {
        console.error("❌ Error al procesar resultado de Google:", error);
      });
  }, []);

  const loginWithEmail = async (email, password) => {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      return userCredential.user;
    } catch (error) {
      console.error("Error en login con email:", error);
      throw error;
    }
  };

  const loginWithGoogle = async () => {
    try {
      console.log("🏢 Firebase Studio detectado, usando redirect...");
      await signInWithRedirect(auth, googleProvider);
    } catch (error) {
      console.error("❌ Error en login con Google:", error);
      throw error;
    }
  };

  return { user, loading, loginWithEmail, loginWithGoogle };
}
