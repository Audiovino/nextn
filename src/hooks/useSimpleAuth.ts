"use client";

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { 
  onAuthStateChanged, 
  signInWithEmailAndPassword, 
  signInWithPopup, 
  GoogleAuthProvider,
  signOut,
  User,
  createUserWithEmailAndPassword
} from 'firebase/auth';
import { auth } from '@/lib/firebase';

export function useSimpleAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [authChecked, setAuthChecked] = useState(false);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      console.log("🔍 Auth state changed:", user?.email);
      setUser(user);
      setLoading(false);
      setAuthChecked(true);
      
      // NO hacer redirección automática aquí para evitar loops
    });

    return () => unsubscribe();
  }, []);

  const signUpWithEmail = async (email: string, password: string) => {
    setIsAuthenticating(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      return userCredential;
    } finally {
      setIsAuthenticating(false);
    }
  };

  const signInWithEmail = async (email: string, password: string) => {
    setIsAuthenticating(true);
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      return userCredential;
    } finally {
      setIsAuthenticating(false);
    }
  };

  // 🔥 FIX: loginWithGoogle CON redirección manual
  const loginWithGoogle = async () => {
    setIsAuthenticating(true);
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      
      // 🔥 REDIRECCIÓN MANUAL INMEDIATA
      const role = localStorage.getItem('userRole');
      console.log("🔍 Login exitoso, rol:", role);
      
      if (role === 'encargado') {
        console.log("🔍 Redirigiendo a dashboard encargado");
        router.push('/dashboard/manager');
      } else if (role === 'asesor') {
        console.log("🔍 Redirigiendo a dashboard asesor");
        router.push('/asesores');
      } else {
        console.log("🔍 Sin rol, redirigiendo a registro");
        router.push('/register');
      }
      
      return result;
    } finally {
      setIsAuthenticating(false);
    }
  };

  const logout = async () => {
    await signOut(auth);
    localStorage.removeItem('userRole');
    localStorage.removeItem('onboardingData');
    router.push('/');
  };

  return {
    user,
    loading,
    authChecked,
    isAuthenticating,
    signUpWithEmail,
    signInWithEmail,
    loginWithGoogle,
    logout
  };
}