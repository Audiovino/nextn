"use client";

import { useEffect, useState, useCallback } from "react";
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

  // Escuchar solo autenticación, SIN redirección automática
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      console.log("🔍 Auth state changed:", firebaseUser?.email);
      setUser(firebaseUser);
      if (firebaseUser) {
        setUserRole(localStorage.getItem("userRole"));
      } else {
        setUserRole(null);
      }
      setLoading(false);
      setAuthChecked(true);
    });

    return () => unsubscribe();
  }, []);

  const loginWithGoogle = async (role: "asesor" | "encargado") => {
    setIsAuthenticating(true);
    try {
      console.log("🔥 Iniciando login como:", role);
      localStorage.setItem("userRole", role); 

      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;
      console.log("✅ Usuario autenticado:", user.email);

      // REDIRECCIÓN CONTROLADA AQUÍ
      if (role === "encargado") {
        const onboardingData = localStorage.getItem('onboardingData');
        if(onboardingData) {
            router.replace('/register/welcome');
        } else {
            router.replace("/dashboard/manager");
        }
      } else {
        router.replace("/asesores");
      }
    } catch (error: any) {
      console.error("❌ Error login Google:", error.message);
      setIsAuthenticating(false);
      throw error;
    }
  };
  
  const loginWithEmail = async (email: string, password: string) => {
    setIsAuthenticating(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      localStorage.setItem("userRole", "asesor"); // Asesores son los únicos que usan email/pass
      router.replace('/asesores');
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
          router.replace('/asesores');
      } catch (error) {
          setIsAuthenticating(false);
          throw error;
      }
  };


  const logout = async () => {
    try {
      await signOut(auth);
      localStorage.removeItem("userRole");
      localStorage.removeItem('onboardingData');
      router.replace("/");
    } catch (error) {
      console.error("❌ Error al cerrar sesión", error);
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
    isAuthenticating,
    authChecked,
    userRole: user ? localStorage.getItem("userRole") : null,
    loginWithGoogle,
    loginWithEmail,
    signUpWithEmail,
    logout,
    completeOnboarding
  };
}
