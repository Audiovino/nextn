// src/context/AuthContext.tsx
"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import {
  onAuthStateChanged,
  User,
  signOut as firebaseSignOut,
  signInWithRedirect,
  signInWithEmailAndPassword,
  GoogleAuthProvider,
} from "firebase/auth";
import { auth, googleProvider } from "@/lib/firebase";
import { useRouter, useSearchParams } from "next/navigation";

interface AuthContextType {
  user: User | null;
  loading: boolean;
  userRole: string | null;
  isAuthenticated: boolean;
  isAuthenticating: boolean;
  authChecked: boolean;
  canAccessRole: (role: string) => boolean;
  logout: () => Promise<void>;
  loginWithEmail: (email: string, pass: string) => Promise<any>;
  loginWithGoogle: (role: string) => Promise<any>;
  signInWithGoogle: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const [intendedRole, setIntendedRole] = useState<string | null>(null);

  // Captura el rol desde URL
  useEffect(() => {
    const roleParam = searchParams?.get("role");
    if (roleParam) {
      console.log("🎯 Rol detectado desde URL:", roleParam);
      setIntendedRole(roleParam);
      localStorage.setItem("userRole", roleParam);
    }
  }, [searchParams]);

  // Timeout de seguridad
  useEffect(() => {
    const emergencyTimeout = setTimeout(() => {
      if (!authChecked) {
        console.log("🚨 TIMEOUT EMERGENCIA - Forzando fin de loading");
        setLoading(false);
        setIsAuthenticating(false);
        setAuthChecked(true);
      }
    }, 8000);
    return () => clearTimeout(emergencyTimeout);
  }, [authChecked]);

  // Listener de Firebase Auth
  useEffect(() => {
    console.log("🎯 Iniciando listener de auth...");
    const unsubscribe = onAuthStateChanged(
      auth,
      (firebaseUser) => {
        console.log("🔄 Auth cambió:", firebaseUser?.email || "Sin usuario");
        setUser(firebaseUser);
        if (firebaseUser) {
          const savedRole = localStorage.getItem("userRole") || "asesor";
          setUserRole(savedRole);
        } else {
          setUserRole(null);
        }
        setLoading(false);
        setIsAuthenticating(false);
        setAuthChecked(true);
      },
      (error) => {
        console.error("❌ Error auth:", error);
        setUser(null);
        setLoading(false);
        setIsAuthenticating(false);
        setAuthChecked(true);
      }
    );
    return () => {
      console.log("🧹 Limpiando listener");
      unsubscribe();
    };
  }, []);

  const signInWithGoogle = async () => {
    if (isAuthenticating) return;
    try {
      console.log("🚀 Login con Google...");
      setIsAuthenticating(true);
      const roleToSave = intendedRole || "asesor";
      localStorage.setItem("userRole", roleToSave);
      await signInWithRedirect(auth, googleProvider);
    } catch (error) {
      console.error("❌ Login error:", error);
      setIsAuthenticating(false);
    }
  };

  const logout = async () => {
    try {
      await firebaseSignOut(auth);
      localStorage.removeItem("userRole");
      setUser(null);
      setUserRole(null);
      router.push("/login");
    } catch (error) {
      console.error("Error al cerrar sesión:", error);
    }
  };

  const loginWithEmail = async (email: string, password: string) => {
    const userCredential = await signInWithEmailAndPassword(
      auth,
      email,
      password
    );
    const role = email.includes("encargado") ? "encargado" : "asesor";
    localStorage.setItem("userRole", role);
    return userCredential;
  };

  const canAccessRole = (role: string) => {
    if (!user) return false;
    return userRole === role;
  };

  const value: AuthContextType = {
    user,
    loading: loading && !authChecked,
    userRole,
    isAuthenticated: !!user && authChecked,
    isAuthenticating,
    authChecked,
    canAccessRole,
    logout,
    loginWithEmail,
    loginWithGoogle: signInWithGoogle,
    signInWithGoogle: signInWithGoogle,
  };

  return (
    <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
