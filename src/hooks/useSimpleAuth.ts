"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { auth, googleProvider } from "@/lib/firebase";
import { User, signInWithPopup, onAuthStateChanged, signOut, createUserWithEmailAndPassword, signInWithEmailAndPassword, getRedirectResult, signInWithRedirect, updateProfile } from "firebase/auth";

export function useSimpleAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [authChecked, setAuthChecked] = useState(false);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const router = useRouter();

  const handleSuccessfulLogin = useCallback((role: string, user: User) => {
      let targetDashboard = '/login'; // Fallback
      if (role === 'asesor') {
          targetDashboard = '/asesores';
      } else if (role === 'encargado') {
          const onboardingData = localStorage.getItem('onboardingData');
          if (onboardingData) {
              targetDashboard = '/register/welcome';
          } else {
              targetDashboard = '/dashboard/manager';
          }
      }
      router.push(targetDashboard);
  }, [router]);
  
  // Escuchar solo autenticación, SIN redirección automática
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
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
    const checkRedirect = async () => {
        try {
            const result = await getRedirectResult(auth);
            if (result) {
                const user = result.user;
                const role = localStorage.getItem("userRole");
                if(role) {
                    handleSuccessfulLogin(role, user);
                }
            }
        } catch(error) {
             console.error("Redirect Result Error:", error);
        }
    }
    checkRedirect();
  }, [handleSuccessfulLogin]);


  const loginWithGoogle = async (role: "asesor" | "encargado") => {
    setIsAuthenticating(true);
    try {
      localStorage.setItem("userRole", role);
      await signInWithRedirect(auth, googleProvider);
    } catch (error: any) {
      console.error("❌ Error login Google:", error.message);
      setIsAuthenticating(false);
      throw error;
    }
  };
  
  const loginWithEmail = async (email: string, password: string) => {
    setIsAuthenticating(true);
    try {
      const result = await signInWithEmailAndPassword(auth, email, password);
      localStorage.setItem("userRole", "asesor"); // Asesores son los únicos que usan email/pass
      handleSuccessfulLogin('asesor', result.user);
    } catch (error) {
      setIsAuthenticating(false);
      throw error;
    }
  };
  
   const signUpWithEmail = async (email: string, password: string) => {
      setIsAuthenticating(true);
      try {
          const result = await createUserWithEmailAndPassword(auth, email, password);
          localStorage.setItem("userRole", "asesor");
          handleSuccessfulLogin('asesor', result.user);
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
  
  const completeOnboarding = async (data: { name: string; address: string; }) => {
    if (!user) throw new Error("Usuario no autenticado");
    await updateProfile(user, { displayName: data.name });
    // Guardamos la info extra en un lugar asociado al UID del usuario.
    // Esto es solo un ejemplo, idealmente sería en Firestore.
    localStorage.setItem(`building_info_${user.uid}`, JSON.stringify({ address: data.address }));
    localStorage.removeItem('onboardingData');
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
