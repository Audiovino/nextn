"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { auth, googleProvider } from "@/lib/firebase";
import { User, signInWithPopup, onAuthStateChanged, signOut, createUserWithEmailAndPassword, signInWithEmailAndPassword, updateProfile, getRedirectResult, signInWithRedirect } from "firebase/auth";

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
  
  // Manejar el resultado del redirect de Google
  useEffect(() => {
    getRedirectResult(auth)
      .then((result) => {
        if (result) {
          const role = localStorage.getItem("userRole");
          if (role === 'asesor') {
            router.push('/asesores');
          } else if (role === 'encargado') {
             const onboardingData = localStorage.getItem('onboardingData');
             if(onboardingData) {
                router.push('/register/welcome');
             } else {
                router.push('/dashboard/manager');
             }
          }
        }
      })
      .catch((error) => {
        console.error("Redirect Result Error:", error);
      })
  }, [router]);


  const loginWithGoogle = async (role: "asesor" | "encargado") => {
    setIsAuthenticating(true);
    try {
      console.log("🔥 Iniciando login como:", role);
      localStorage.setItem("userRole", role);
      // Usamos redirect para evitar problemas con popups
      await signInWithRedirect(auth, googleProvider);
      // La redirección es manejada por el useEffect de getRedirectResult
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
      router.push("/");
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
