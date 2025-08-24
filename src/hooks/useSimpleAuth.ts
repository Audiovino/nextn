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
    console.log("🔍 handleUserAuth called with user:", firebaseUser?.email);
    
    if (firebaseUser) {
      setUser(firebaseUser);
      const role = localStorage.getItem('userRole');
      console.log("🔍 Role from localStorage:", role);
      setUserRole(role);

      // Only redirect after role is determined
      if (role) {
        // ✅ FIX: Redirección correcta según rol
        let targetDashboard;
        if (role === 'encargado') {
          targetDashboard = '/dashboard/manager';
        } else if (role === 'asesor') {
          targetDashboard = '/dashboard'; 
        } else {
          targetDashboard = '/dashboard'; // Fallback
        }
        
        console.log("🔍 Redirecting to:", targetDashboard);
        
        const isOnboarded = localStorage.getItem(`onboarding_${firebaseUser.uid}`);
        const onboardingData = localStorage.getItem('onboardingData');

        if (role === 'encargado' && !isOnboarded && onboardingData) {
            router.push('/register/welcome');
        } else {
            router.push(targetDashboard);
        }
      } else {
        // If no role, redirect to a safe page
        console.log("🔍 No role found, redirecting to login");
        router.push('/login');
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
      console.log("🔍 Auth state changed:", firebaseUser?.email || "null");
      setLoading(true);
      if (firebaseUser) {
          setUser(firebaseUser);
          const role = localStorage.getItem('userRole');
          console.log("🔍 Role from localStorage (useEffect):", role);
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

  // ✅ FIX: loginWithGoogle SIN parámetros (el rol ya está en localStorage)
  const loginWithGoogle = async () => {
    setIsAuthenticating(true);
    
    // El rol ya debe estar seteado en localStorage antes de llamar esta función
    const currentRole = localStorage.getItem('userRole');
    console.log("🔍 loginWithGoogle - current role:", currentRole);
    
    if (!currentRole) {
      console.error("❌ No role found in localStorage before Google login");
      setIsAuthenticating(false);
      throw new Error("Role not set before Google login");
    }
    
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    try {
        const result = await signInWithPopup(auth, provider);
        console.log("✅ Google login successful for role:", currentRole);
        await handleUserAuth(result.user);
    } catch (error) {
      console.error("❌ Google login error:", error);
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
      // Clear all onboarding flags
      Object.keys(localStorage).forEach(key => {
        if (key.startsWith('onboarding_')) {
          localStorage.removeItem(key);
        }
      });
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
