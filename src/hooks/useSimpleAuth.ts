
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
  createUserWithEmailAndPassword
} from 'firebase/auth';
import { auth } from '@/lib/firebase';

export function useSimpleAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);
  const router = useRouter();

  const handleUserAuth = useCallback(async (firebaseUser: User | null) => {
    if (firebaseUser) {
      setUser(firebaseUser);
      const role = localStorage.getItem('userRole');
      setUserRole(role);

      // Only redirect after role is determined
      if (role) {
        const targetDashboard = role === 'encargado' ? '/dashboard/manager' : '/dashboard';
        const isOnboarded = localStorage.getItem(`onboarding_${firebaseUser.uid}`);
        const onboardingData = localStorage.getItem('onboardingData');

        if (role === 'encargado' && !isOnboarded && onboardingData) {
            router.push('/register/welcome');
        } else {
            router.push(targetDashboard);
        }
      } else {
        // If no role, default to asesor dashboard or a general page
        router.push('/dashboard');
      }

    } else {
      setUser(null);
      setUserRole(null);
    }
    setLoading(false);
    setAuthChecked(true);
    setIsAuthenticating(false);
  }, [router]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setLoading(true);
      if (firebaseUser) {
          setUser(firebaseUser);
          const role = localStorage.getItem('userRole');
          setUserRole(role);
      } else {
          setUser(null);
          setUserRole(null);
      }
      setAuthChecked(true);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const loginWithEmail = async (email: string, password: string) => {
    setIsAuthenticating(true);
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      await handleUserAuth(userCredential.user);
    } catch (error) {
      setIsAuthenticating(false);
      throw error;
    }
  };
  
  const signUpWithEmail = async (email: string, password: string) => {
      setIsAuthenticating(true);
      try {
          const userCredential = await createUserWithEmailAndPassword(auth, email, password);
          await handleUserAuth(userCredential.user);
      } catch (error) {
          setIsAuthenticating(false);
          throw error;
      }
  };

  const loginWithGoogle = async (role: 'asesor' | 'encargado') => {
    setIsAuthenticating(true);
    localStorage.setItem("userRole", role);
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    try {
        const result = await signInWithPopup(auth, provider);
        await handleUserAuth(result.user);
    } catch (error) {
      setIsAuthenticating(false);
      localStorage.removeItem("userRole");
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
  
  const completeOnboarding = async (data: any) => {
    if (!user) throw new Error("Usuario no autenticado");
    localStorage.setItem(`onboarding_${user.uid}`, JSON.stringify(data));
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
