
"use client";

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { 
  onAuthStateChanged, 
  signInWithEmailAndPassword, 
  signInWithPopup, 
  GoogleAuthProvider,
  signOut,
  User,
  getRedirectResult,
  signInWithRedirect,
  createUserWithEmailAndPassword
} from 'firebase/auth';
import { auth } from '@/lib/firebase';

let initialized = false;

// Este es el hook principal que manejará el estado de autenticación
export function useSimpleAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);
  const router = useRouter();

  const checkOnboarding = async (uid: string) => {
    const userData = localStorage.getItem(`onboarding_${uid}`);
    return !!userData;
  };

  const completeOnboarding = async (data: any) => {
    if (!user) throw new Error("Usuario no autenticado");
    localStorage.setItem(`onboarding_${user.uid}`, JSON.stringify(data));
  };
  
  const handleAuthChange = useCallback(async (firebaseUser: User | null) => {
    setIsAuthenticating(true);
    if (firebaseUser) {
      setUser(firebaseUser);
      const role = localStorage.getItem('userRole');
      setUserRole(role);

      if (role === 'encargado') {
        const isOnboarded = await checkOnboarding(firebaseUser.uid);
        const onboardingData = localStorage.getItem('onboardingData');
        
        if (!isOnboarded && onboardingData) {
            router.push('/register/welcome');
        } else if (!isOnboarded && !onboardingData) {
            // Caso borde: usuario nuevo pero sin datos de onboarding
            // Podríamos redirigirlo a una página de error o a completar datos
            router.push('/register'); 
        } else {
            router.push('/dashboard/manager');
        }
      } else {
        router.push('/dashboard');
      }

    } else {
      setUser(null);
      setUserRole(null);
      // No redirigir aquí para permitir el acceso a páginas públicas
    }
    setLoading(false);
    setIsAuthenticating(false);
    setAuthChecked(true);
  }, [router]);

  useEffect(() => {
    if (initialized) return;
    initialized = true;
    
    // Intenta obtener el resultado de un redirect
    getRedirectResult(auth).then((result) => {
      if (result) {
        handleAuthChange(result.user);
      } else {
        // Si no hay redirect, escucha el estado normal
        const unsubscribe = onAuthStateChanged(auth, handleAuthChange);
        return () => unsubscribe();
      }
    }).catch(error => {
      console.error("Redirect Result Error:", error);
      const unsubscribe = onAuthStateChanged(auth, handleAuthChange);
      return () => unsubscribe();
    });
  }, [handleAuthChange]);


  const loginWithEmail = async (email: string, password: string) => {
    setIsAuthenticating(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      // handleAuthChange se encargará de la redirección
    } catch (error) {
      setIsAuthenticating(false);
      throw error;
    }
  };
  
  const signUpWithEmail = async (email: string, password: string) => {
      setIsAuthenticating(true);
      try {
          await createUserWithEmailAndPassword(auth, email, password);
          // handleAuthChange se encargará de la redirección
      } catch (error) {
          setIsAuthenticating(false);
          throw error;
      }
  };


  const loginWithGoogle = async () => {
    setIsAuthenticating(true);
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });

    try {
      // Detección de entorno para usar redirect en vez de popup si es necesario
      const isFirebaseStudio = window.location.hostname.includes('cloudworkstations.dev');
      if (isFirebaseStudio) {
        await signInWithRedirect(auth, provider);
      } else {
        await signInWithPopup(auth, provider);
        // handleAuthChange se encargará del resto
      }
    } catch (error) {
      setIsAuthenticating(false);
      throw error;
    }
  };

  const logout = async () => {
    setIsAuthenticating(true);
    try {
      await signOut(auth);
      localStorage.removeItem('userRole');
      localStorage.removeItem('onboardingData');
      setUser(null);
      setUserRole(null);
      router.push('/login');
    } catch (error) {
      console.error("Logout Error:", error);
    } finally {
      setIsAuthenticating(false);
    }
  };

  return {
    user,
    userRole,
    loading,
    isAuthenticating,
    authChecked,
    loginWithEmail,
    signUpWithEmail,
    loginWithGoogle,
    logout,
    completeOnboarding,
  };
}
