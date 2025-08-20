// src/context/AuthContext.tsx
"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import {
  onAuthStateChanged,
  User,
  signOut as firebaseSignOut,
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
} from "firebase/auth";
import { auth } from "@/lib/firebase";
import { useRouter } from "next/navigation";

interface AuthContextType {
  user: User | null;
  loading: boolean;
  userRole: string | null;
  isAuthenticated: boolean;
  isAuthenticating: boolean;
  authChecked: boolean;
  logout: () => Promise<void>;
  loginWithEmail: (email: string, pass: string) => Promise<any>;
  signInWithGoogle: () => Promise<any>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        // Al detectar un usuario, leemos el rol guardado en el login
        const savedRole = localStorage.getItem("userRole");
        setUserRole(savedRole || 'asesor'); // Default a 'asesor' si no hay nada
      } else {
        setUserRole(null);
      }
      setAuthChecked(true);
      setLoading(false);
      setIsAuthenticating(false);
    });

    return () => unsubscribe();
  }, []);


  const signInWithGoogle = async () => {
    if (isAuthenticating) return;
    
    setIsAuthenticating(true);
    const provider = new GoogleAuthProvider();
    provider.addScope("profile");
    provider.addScope("email");

    try {
      const result = await signInWithPopup(auth, provider);
      // Suponemos que el rol se define en la UI de registro/login
      // y se guarda en localStorage allí.
      // Por ejemplo, en la página de registro/login, antes de llamar a esta función:
      // localStorage.setItem("userRole", "asesor");
      setIsAuthenticating(false);
      return result;
    } catch (error) {
      setIsAuthenticating(false);
      throw error;
    }
  };

  const loginWithEmail = async (email: string, password: string) => {
    if (isAuthenticating) return;
    setIsAuthenticating(true);
    try {
      const userCredential = await signInWithEmailAndPassword(
        auth,
        email,
        password
      );
      // Asumimos un rol basado en algún criterio, por ejemplo, el email, o lo seteamos estático.
      // Aquí, por simplicidad, asumimos 'asesor' pero podría ser dinámico.
      const role = email.includes("encargado") ? "encargado" : "asesor";
      localStorage.setItem("userRole", role);
      setUserRole(role);
      setIsAuthenticating(false);
      return userCredential;
    } catch(error) {
      setIsAuthenticating(false);
      throw error;
    }
  };


  const logout = async () => {
    setLoading(true);
    try {
      await firebaseSignOut(auth);
      localStorage.removeItem("userRole");
      setUser(null);
      setUserRole(null);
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
    logout,
    loginWithEmail,
    signInWithGoogle,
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