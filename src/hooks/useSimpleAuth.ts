"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { auth, googleProvider } from "@/lib/firebase";
import { User, signInWithPopup, onAuthStateChanged, signOut, createUserWithEmailAndPassword, signInWithEmailAndPassword, updateProfile } from "firebase/auth";

export function useSimpleAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [authChecked, setAuthChecked] = useState(false);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const router = useRouter();

  // Leer rol desde localStorage
  const getRole = () => localStorage.getItem("userRole") as "asesor" | "encargado" | null;
  const setRole = (role: "asesor" | "encargado") => localStorage.setItem("userRole", role);

  // Solo redirige si hay usuario Y rol definido
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      console.log("🔍 Auth state changed:", firebaseUser?.email);
      setUser(firebaseUser);
      setLoading(false);
      setAuthChecked(true); // Marcar que la verificación inicial se completó

      if (firebaseUser) {
        const role = getRole();
        console.log("🔍 Role from localStorage:", role);
        setUserRole(role);
      } else {
        setUserRole(null);
      }
    });

    return () => unsubscribe();
  }, []);

  const loginWithGoogle = async (role: "asesor" | "encargado") => {
    setIsAuthenticating(true);
    try {
      console.log("🔍 DEBUG: Iniciando login como", role);
      setRole(role); // Guardamos el rol ANTES del login

      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;
      console.log("✅ Usuario autenticado correctamente:", user.email);

      // Ahora sí, redirigimos según rol
      if (role === "encargado") {
        router.push("/dashboard/manager");
      } else {
        router.push("/asesores");
      }
    } catch (error: any) {
      console.error("❌ Error en login con Google:", error.message);
      alert("Hubo un error al iniciar sesión con Google. Intenta de nuevo.");
    } finally {
        setIsAuthenticating(false);
    }
  };

  const loginWithEmail = async (email: string, password: string) => {
    setIsAuthenticating(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      // La redirección la manejará el useEffect principal
    } catch (error) {
      throw error;
    } finally {
        setIsAuthenticating(false);
    }
  };
  
   const signUpWithEmail = async (email: string, password: string) => {
      setIsAuthenticating(true);
      try {
          await createUserWithEmailAndPassword(auth, email, password);
          // La redirección la manejará el useEffect principal
      } catch (error) {
          throw error;
      } finally {
          setIsAuthenticating(false);
      }
  };

  const logout = async () => {
    try {
      await signOut(auth);
      localStorage.removeItem("userRole");
      router.push("/");
    } catch (error) {
      console.error("Error al cerrar sesión", error);
    }
  };

  const completeOnboarding = async (data: any) => {
    if (!user) throw new Error("Usuario no autenticado");
    localStorage.setItem(`onboarding_${user.uid}`, JSON.stringify(data));
    await updateProfile(user, { displayName: data.name });
  };

  return {
    user,
    loading,
    authChecked,
    isAuthenticating,
    role: userRole,
    loginWithGoogle,
    loginWithEmail,
    signUpWithEmail,
    logout,
    completeOnboarding
  };
}
