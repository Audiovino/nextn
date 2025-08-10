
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
import { useAuth } from '@/context/AuthContext';


export function useSimpleAuth() {
  const { user, loading, userRole, logout: contextLogout } = useAuth();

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
      await contextLogout();
  };


  return { user, loading, userRole, loginWithEmail, loginWithGoogle, logout };
}
