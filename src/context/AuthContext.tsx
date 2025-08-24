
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
    setUser(firebaseUser);
    
    if (firebaseUser) {
      const savedRole = localStorage.getItem("userRole") || 'asesor';
      setUserRole(savedRole);
      
      if (savedRole === 'encargado') {
        const isOnboarded = await checkUserOnboarding(firebaseUser.uid);
        setOnboardingComplete(isOnboarded);
      } else {
        setOnboardingComplete(true); // Asesores no necesitan onboarding por ahora
      }
    } else {
      setUserRole(null);
      setOnboardingComplete(false);
    }
    
    setAuthChecked(true);
    setLoading(false);
  }, []);
  
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, handleUserAuth);
    return () => unsubscribe();
  }, [handleUserAuth]);

  // Efecto para la redirección centralizada
  useEffect(() => {
    if (loading || isAuthenticating || !authChecked) return;

    const isAuthPage = pathname.startsWith('/login') || pathname.startsWith('/register');
    const isDashboardPage = pathname.startsWith('/dashboard');

    if (user && userRole) {
        // Usuario logueado
        if (isAuthPage) {
            const targetDashboard = userRole === 'encargado' ? '/dashboard/manager' : '/dashboard';
            router.push(targetDashboard);
        } else if (isDashboardPage) {
            // Redirigir si está en el panel incorrecto
            if (userRole === 'asesor' && pathname.startsWith('/dashboard/manager')) {
                router.push('/dashboard');
            } else if (userRole === 'encargado' && pathname !== '/dashboard/manager' && !pathname.startsWith('/dashboard/chat')) {
                 router.push('/dashboard/manager');
            }
        }
    } else {
        // Usuario no logueado
        if (isDashboardPage) {
            router.push('/login');
        }
    }
  }, [user, userRole, loading, authChecked, isAuthenticating, pathname, router]);


  const signInWithGoogle = async (role: 'asesor' | 'encargado', onboardingData?: any) => {
    if (isAuthenticating) return;
    setIsAuthenticating(true);
    const provider = new GoogleAuthProvider();
    provider.addScope("profile");
    provider.addScope("email");

    try {
      // Establecer el rol ANTES de iniciar el popup
      localStorage.setItem("userRole", role); 
      
      const result = await signInWithPopup(auth, provider);
      const additionalInfo = getAdditionalUserInfo(result);

      if (additionalInfo?.isNewUser && role === 'encargado' && onboardingData) {
         await completeOnboarding(onboardingData);
      }
      // El resto del flujo (redirección) lo maneja el useEffect principal
      return result;
    } catch (error) {
      // Si hay un error, limpiar el rol para evitar inconsistencias
      localStorage.removeItem("userRole");
      setIsAuthenticating(false);
      throw error;
    }
  };

  const loginWithEmail = async (email: string, password: string) => {
    if (isAuthenticating) return;
    setIsAuthenticating(true);
    try {
      // Establecer el rol ANTES del login
      localStorage.setItem("userRole", 'asesor');
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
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
        // Establecer el rol ANTES del registro
        localStorage.setItem("userRole", 'asesor');
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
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
