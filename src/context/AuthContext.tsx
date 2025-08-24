
// src/context/AuthContext.tsx
"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import {
  onAuthStateChanged,
  User,
  signOut as firebaseSignOut,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  getAdditionalUserInfo,
} from "firebase/auth";
import { auth } from "@/lib/firebase";
import { useRouter, usePathname } from "next/navigation";

// SIMULACIÓN DE BASE DE DATOS
const checkUserOnboarding = async (uid: string): Promise<boolean> => {
    await new Promise(resolve => setTimeout(resolve, 200)); 
    const userData = localStorage.getItem(`onboarding_${uid}`);
    return !!userData;
};

interface AuthContextType {
  user: User | null;
  loading: boolean;
  userRole: string | null;
  isAuthenticated: boolean;
  isAuthenticating: boolean;
  authChecked: boolean;
  onboardingComplete: boolean;
  canAccessRole: (role: 'asesor' | 'encargado') => boolean;
  logout: () => Promise<void>;
  loginWithEmail: (email: string, pass: string) => Promise<any>;
  signUpWithEmail: (email: string, pass: string) => Promise<any>;
  signInWithGoogle: (role: 'asesor' | 'encargado', onboardingData?: any) => Promise<any>;
  completeOnboarding: (data: any) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [onboardingComplete, setOnboardingComplete] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  
  const handleUserAuth = useCallback(async (firebaseUser: User | null) => {
    setLoading(true);
    setIsAuthenticating(false);
    
    if (firebaseUser) {
      setUser(firebaseUser);
      const savedRole = localStorage.getItem("userRole");
      setUserRole(savedRole);
      
      if (savedRole === 'encargado') {
        const isOnboarded = await checkUserOnboarding(firebaseUser.uid);
        setOnboardingComplete(isOnboarded);
      } else {
        setOnboardingComplete(true);
      }
      
      const targetDashboard = savedRole === 'encargado' ? '/dashboard/manager' : '/dashboard';
      router.push(targetDashboard);

    } else {
      setUser(null);
      setUserRole(null);
      setOnboardingComplete(false);
    }
    
    setAuthChecked(true);
    setLoading(false);
  }, [router]);
  
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, handleUserAuth);
    return () => unsubscribe();
  }, [handleUserAuth]);

  // Protección de rutas
  const canAccessRole = useCallback((role: 'asesor' | 'encargado') => {
    if (loading || !authChecked) {
      return false; // Aún no sabemos el estado de la autenticación
    }
    if (!user) {
      // Si no hay usuario y no estamos en una página pública, redirigir
      const isPublicPage = ['/login', '/register', '/'].includes(pathname) || pathname.startsWith('/faq') || pathname.startsWith('/legal');
      if (!isPublicPage) {
        router.push('/login');
      }
      return false;
    }
    if (userRole !== role) {
      // Redirigir si el rol no es el correcto
      const targetDashboard = userRole === 'encargado' ? '/dashboard/manager' : '/dashboard';
      router.push(targetDashboard);
      return false;
    }
    return true;
  }, [user, userRole, loading, authChecked, pathname, router]);

  const signInWithGoogle = async (role: 'asesor' | 'encargado', onboardingData?: any) => {
    if (isAuthenticating) return;
    setIsAuthenticating(true);
    const provider = new GoogleAuthProvider();
    provider.addScope("profile");
    provider.addScope("email");

    try {
      localStorage.setItem("userRole", role); 
      
      const result = await signInWithPopup(auth, provider);
      const additionalInfo = getAdditionalUserInfo(result);

      if (additionalInfo?.isNewUser && role === 'encargado' && onboardingData) {
         await completeOnboarding(onboardingData);
      }
      // handleUserAuth se encargará de la redirección
      return result;
    } catch (error) {
      localStorage.removeItem("userRole");
      setIsAuthenticating(false);
      throw error;
    }
  };

  const loginWithEmail = async (email: string, password: string) => {
    if (isAuthenticating) return;
    setIsAuthenticating(true);
    try {
      localStorage.setItem("userRole", 'asesor');
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      // handleUserAuth se encargará de la redirección
      return userCredential;
    } catch(error) {
      localStorage.removeItem("userRole");
      setIsAuthenticating(false);
      throw error;
    }
  };
  
  const signUpWithEmail = async (email: string, password: string) => {
    if (isAuthenticating) return;
    setIsAuthenticating(true);
    try {
        localStorage.setItem("userRole", 'asesor');
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        // handleUserAuth se encargará de la redirección
        return userCredential;
    } catch (error) {
        localStorage.removeItem("userRole");
        setIsAuthenticating(false);
        throw error;
    }
  };

  const completeOnboarding = async (data: any) => {
    if (!auth.currentUser) throw new Error("Usuario no autenticado para completar onboarding");
    localStorage.setItem(`onboarding_${auth.currentUser.uid}`, JSON.stringify(data));
    setOnboardingComplete(true);
  };


  const logout = async () => {
    setLoading(true);
    try {
      await firebaseSignOut(auth);
      localStorage.removeItem("userRole");
      router.push("/login");
    } catch (error) {
      console.error("Error al cerrar sesión:", error);
    } finally {
        setLoading(false);
    }
  };

  const value: AuthContextType = {
    user,
    loading,
    userRole,
    isAuthenticated: !!user && authChecked,
    isAuthenticating,
    authChecked,
    onboardingComplete,
    canAccessRole,
    logout,
    loginWithEmail,
    signInWithGoogle,
    signUpWithEmail,
    completeOnboarding
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
