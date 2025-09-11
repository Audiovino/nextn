// src/hooks/useSimpleAuth.tsx
"use client";

import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { onAuthStateChanged, signOut as firebaseSignOut, User, signInWithPopup, signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { auth, googleProvider } from '@/lib/firebase';
import { useRouter } from 'next/navigation';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  userRole: string | null;
  loginWithGoogle: (role: 'asesor' | 'encargado') => Promise<void>;
  loginWithEmail: (email: string, password: string) => Promise<void>;
  signUpWithEmail: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  isAuthenticating: boolean;
  authChecked: boolean;
  completeOnboarding: (data: { name: string; address: string; }) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [isAuthenticating, setIsAuthenticating] = useState(true);
  const [authChecked, setAuthChecked] = useState(false);
  const router = useRouter();

  const handleRedirect = useCallback((role: string | null) => {
    console.log(`Redirecting based on role: ${role}`);
    if (role === 'asesor') {
      router.replace('/asesores');
    } else if (role === 'encargado') {
      router.replace('/dashboard/manager');
    } else {
      router.replace('/login');
    }
  }, [router]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setAuthChecked(true);
      setIsAuthenticating(false);
      
      if (firebaseUser) {
        setUser(firebaseUser);
        const storedRole = localStorage.getItem('userRole');
        setUserRole(storedRole);
        setLoading(false);
        // Onboarding check for encargado
        if (storedRole === 'encargado' && localStorage.getItem('onboardingData')) {
            router.replace('/register/welcome');
        }
      } else {
        setUser(null);
        setUserRole(null);
        localStorage.removeItem('userRole');
        setLoading(false);
      }
    });
    return () => unsubscribe();
  }, [router]);

  const loginWithGoogle = async (role: "asesor" | "encargado") => {
    setIsAuthenticating(true);
    try {
      localStorage.setItem("userRole", role);
      await signInWithPopup(auth, googleProvider);
      // onAuthStateChanged will handle redirection
    } catch (error) {
      console.error("❌ Error login Google:", error);
      localStorage.removeItem("userRole");
      setIsAuthenticating(false);
      throw error;
    }
  };
  
  const loginWithEmail = async (email: string, password: string) => {
    setIsAuthenticating(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      localStorage.setItem("userRole", "asesor");
      // onAuthStateChanged will handle redirection
    } catch (error) {
      setIsAuthenticating(false);
      throw error;
    }
  };
  
  const signUpWithEmail = async (email: string, password: string) => {
    setIsAuthenticating(true);
    try {
      await createUserWithEmailAndPassword(auth, email, password);
      localStorage.setItem("userRole", "asesor");
      // onAuthStateChanged will handle redirection
    } catch (error) {
      setIsAuthenticating(false);
      throw error;
    }
  };

  const logout = async () => {
    try {
      await firebaseSignOut(auth);
      localStorage.removeItem("userRole");
      router.push("/");
    } catch (error) {
      console.error("❌ Error al cerrar sesión", error);
    }
  };
  
  const completeOnboarding = async (data: { name: string; address: string; }) => {
    if (!user) throw new Error("Usuario no autenticado");
    const { updateProfile } = await import('firebase/auth');
    await updateProfile(user, { displayName: data.name });
    // This is just a simulation, in a real app you'd save this to a DB
    localStorage.setItem(`building_info_${user.uid}`, JSON.stringify({ address: data.address }));
    localStorage.removeItem('onboardingData');
    // Set role again after onboarding is complete to trigger correct state
    setUserRole('encargado');
  };

  const value = {
    user,
    loading,
    userRole,
    isAuthenticating,
    authChecked,
    loginWithGoogle,
    loginWithEmail,
    signUpWithEmail,
    logout,
    completeOnboarding,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useSimpleAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useSimpleAuth must be used within an AuthProvider');
  }
  return context;
}
