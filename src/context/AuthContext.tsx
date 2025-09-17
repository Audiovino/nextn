// src/context/AuthContext.tsx
'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, User, getRedirectResult, signOut, signInWithRedirect, GoogleAuthProvider, signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { useRouter } from 'next/navigation';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  userRole: string | null;
  loginWithGoogle: (role: 'asesor' | 'encargado') => Promise<void>;
  loginWithEmail: (email: string, password: string, role: 'asesor' | 'encargado') => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [userRole, setUserRole] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    const processAuth = async () => {
      // First, check for a redirect result from Google Sign-In
      try {
        const result = await getRedirectResult(auth);
        if (result) {
          // User signed in via redirect.
          // The onAuthStateChanged observer will be triggered by this,
          // so we don't need to setUser here. We just need to ensure
          // loading is true until the observer runs.
          console.log("✅ Redirect result processed for:", result.user.displayName);
        }
      } catch (error) {
        console.error("Auth redirect error:", error);
      }

      // Set up the listener for any auth state changes.
      // This will run after getRedirectResult and also on subsequent page loads.
      const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
        console.log("Auth state changed. User:", firebaseUser?.displayName || "null");
        setUser(firebaseUser);
        if (firebaseUser) {
          // If a user is logged in, get their role from localStorage.
          const role = localStorage.getItem('userRole');
          setUserRole(role);
          console.log(`User found. Role from localStorage: ${role}`);
        } else {
          // If no user, clear the role.
          setUserRole(null);
          localStorage.removeItem('userRole');
          console.log("No user found. Cleared role.");
        }
        // We are done loading.
        setLoading(false);
      });

      return unsubscribe;
    };

    const unsubscribePromise = processAuth();

    // Cleanup function for when the component unmounts.
    return () => {
      unsubscribePromise.then(unsubscribe => {
        if (unsubscribe) {
          unsubscribe();
        }
      });
    };
  }, []);

  const loginWithGoogle = async (role: 'asesor' | 'encargado') => {
    setLoading(true);
    try {
      // Set the user role *before* redirecting.
      localStorage.setItem('userRole', role);
      const provider = new GoogleAuthProvider();
      // Always use redirect for compatibility with all environments.
      await signInWithRedirect(auth, provider);
      // The page will redirect, and the useEffect will handle the result on return.
    } catch (error: any) {
      console.error('❌ Error initiating Google Sign-In redirect:', error.message);
      setLoading(false);
      throw error;
    }
  };

  const loginWithEmail = async (email: string, password: string, role: 'asesor' | 'encargado') => {
    setLoading(true);
    try {
      localStorage.setItem('userRole', role);
      await signInWithEmailAndPassword(auth, email, password);
      // onAuthStateChanged will handle the state update and redirection.
    } catch (error: any) {
      console.error('❌ Error in login with Email:', error.message);
      localStorage.removeItem('userRole');
      setLoading(false);
      throw error;
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
      // Clear all session-related local storage.
      localStorage.removeItem('userRole');
      localStorage.removeItem('encargadoBuildings');
      localStorage.removeItem('futbol_predictions_v2');
      localStorage.removeItem('futbol_podium_v2');
      localStorage.removeItem('onboardingData');
      router.push('/');
    } catch (error) {
      console.error('❌ Error al cerrar sesión:', error);
    }
  };

  const value = {
    user,
    loading,
    userRole,
    loginWithGoogle,
    loginWithEmail,
    logout,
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
