
import { useState, useEffect } from 'react';
import { 
  auth, 
  googleProvider, 
} from '@/lib/firebase'; 
import {
  signInWithRedirect, 
  getRedirectResult,
  signInWithEmailAndPassword,
  onAuthStateChanged,
  User,
  signOut
} from 'firebase/auth';

export function useSimpleAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [userRole, setUserRole] = useState<string | null>(null);
  
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
       if (user) {
        const role = localStorage.getItem('userRole') || 'asesor';
        setUserRole(role);
      } else {
        setUserRole(null);
      }
      setLoading(false);
    });

    getRedirectResult(auth)
      .then((result) => {
        if (result) {
          setUser(result.user);
          const role = localStorage.getItem('userRole') || 'asesor';
          setUserRole(role);
          setLoading(false);
        }
      })
      .catch((error) => {
        console.error("Error al procesar resultado de Google:", error);
        setLoading(false);
      });

    return () => unsubscribe();
  }, []);

  const loginWithEmail = async (email, password) => {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      // Asume rol basado en cómo se loguea
      localStorage.setItem('userRole', email.includes('encargado') ? 'encargado' : 'asesor');
      return userCredential.user;
    } catch (error) {
      console.error("Error en login con email:", error);
      throw error;
    }
  };

  const loginWithGoogle = async () => {
    try {
      await signInWithRedirect(auth, googleProvider);
    } catch (error) {
      console.error("Error en login con Google:", error);
      throw error;
    }
  };

    const logout = async () => {
        try {
            await signOut(auth);
        } catch (error) {
            console.error("Error al cerrar sesión:", error);
            throw error;
        }
    };


  return { user, loading, userRole, loginWithEmail, loginWithGoogle, logout };
}
