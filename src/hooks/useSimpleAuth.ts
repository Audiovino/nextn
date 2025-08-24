"use client";

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { 
  onAuthStateChanged, 
  signInWithEmailAndPassword,
  signInWithRedirect,  // 🔥 CAMBIADO de popup a redirect
  getRedirectResult,   // 🔥 NUEVO - para manejar el resultado
  GoogleAuthProvider,
  signOut,
  User,
  createUserWithEmailAndPassword,
  updateProfile
} from 'firebase/auth';
import { auth } from '@/lib/firebase';

interface UseSimpleAuthReturn {
  user: User | null;
  loading: boolean;
  authChecked: boolean;
  login: (email: string, password: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  register: (email: string, password: string, displayName: string) => Promise<void>;
  logout: () => Promise<void>;
  isAuthenticating: boolean;
}

export const useSimpleAuth = (): UseSimpleAuthReturn => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [authChecked, setAuthChecked] = useState(false);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const router = useRouter();

  // 🔥 FIX CRÍTICO: Manejar el resultado del redirect de Google
  useEffect(() => {
    const handleRedirect = async () => {
      try {
        const result = await getRedirectResult(auth);
        if (result) {
          console.log("✅ Login con Google exitoso");
          const role = localStorage.getItem("userRole");
          
          if (role === 'asesor') {
            router.replace('/asesores');
          } else if (role === 'encargado') {
            router.replace('/dashboard/manager');
          }
        }
      } catch (error) {
        console.error("Error en redirect result:", error);
      }
    };

    handleRedirect();
  }, [router]);

  // 🔥 FIX: useEffect simplificado sin redirecciones automáticas
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      console.log("🔍 Auth state changed:", user?.email);
      setUser(user);
      setLoading(false);
      setAuthChecked(true);
      // ❌ NO redirigir aquí - evita loops
    });

    return () => unsubscribe();
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    setIsAuthenticating(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (error) {
      console.error("Login error:", error);
      throw error;
    } finally {
      setIsAuthenticating(false);
    }
  }, []);

  const loginWithGoogle = useCallback(async () => {
    setIsAuthenticating(true);
    try {
      const provider = new GoogleAuthProvider();
      // 🔥 USAR REDIRECT EN VEZ DE POPUP
      await signInWithRedirect(auth, provider);
      // La redirección la maneja getRedirectResult arriba
    } catch (error) {
      console.error("Google login error:", error);
      throw error;
    } finally {
      setIsAuthenticating(false);
    }
  }, []);

  const register = useCallback(async (email: string, password: string, displayName: string) => {
    setIsAuthenticating(true);
    try {
      const result = await createUserWithEmailAndPassword(auth, email, password);
      if (result.user) {
        await updateProfile(result.user, { displayName });
      }
    } catch (error) {
      console.error("Registration error:", error);
      throw error;
    } finally {
      setIsAuthenticating(false);
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await signOut(auth);
      localStorage.removeItem("userRole");
      router.push('/');
    } catch (error) {
      console.error("Logout error:", error);
      throw error;
    }
  }, [router]);

  return {
    user,
    loading,
    authChecked,
    login,
    loginWithGoogle,
    register,
    logout,
    isAuthenticating
  };
};
