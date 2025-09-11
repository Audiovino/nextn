
"use client";

import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { 
    onAuthStateChanged, 
    signOut as firebaseSignOut, 
    User, 
    signInWithRedirect,
    signInWithEmailAndPassword, 
    createUserWithEmailAndPassword,
    getRedirectResult
} from 'firebase/auth';
import { auth, googleProvider } from '@/lib/firebase';
import { useRouter } from 'next/navigation';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  userRole: string | null;
  loginWithGoogle: (role: 'asesor' | 'encargado') => Promise<void>;
  loginWithEmail: (email: string, password: string) => Promise<void>;
  signUpWithEmail: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  isAuthenticating: boolean;
  authChecked: boolean;
  completeOnboarding: (data: { name: string; address: string; }) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [isAuthenticating, setIsAuthenticating] = useState(true);
  const [authChecked, setAuthChecked] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      console.log("🔥 Usuario detectado en Firebase:", firebaseUser?.email || "null");
      setAuthChecked(true);
      
      if (firebaseUser) {
        setUser(firebaseUser);
        const storedRole = localStorage.getItem('userRole');
        setUserRole(storedRole);
        
        // Handle redirect result if it exists
        getRedirectResult(auth).then((result) => {
          if (result) {
            // User just signed in via redirect.
            if (storedRole === 'encargado' && localStorage.getItem('onboardingData')) {
                router.replace('/register/welcome');
            } else if (storedRole === 'asesor') {
                router.replace('/asesores');
            } else if (storedRole === 'encargado') {
                router.replace('/dashboard/manager');
            }
          }
           setIsAuthenticating(false);
           setLoading(false);
        }).catch(() => {
           setIsAuthenticating(false);
           setLoading(false);
        });

      } else {
        setUser(null);
        setUserRole(null);
        localStorage.removeItem('userRole');
        setIsAuthenticating(false);
        setLoading(false);
      }
    });
    return () => unsubscribe();
  }, [router]);

  const loginWithGoogle = async (role: "asesor" | "encargado") => {
    setIsAuthenticating(true);
    try {
      localStorage.setItem("userRole", role);
      await signInWithRedirect(auth, googleProvider);
    } catch (error) {
      console.error("❌ Error login Google:", error);
      localStorage.removeItem("userRole");
      setIsAuthenticating(false);
      throw error;
    }
  };
  
  const loginWithEmail = async (email: string, password: string) => {
    setIsAuthenticating(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      localStorage.setItem("userRole", "asesor");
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
    } catch (error) {
      setIsAuthenticating(false);
      throw error;
    }
  };

  const logout = async () => {
    try {
      await firebaseSignOut(auth);
      router.push("/");
    } catch (error) {
      console.error("❌ Error al cerrar sesión", error);
    }
  };
  
  const completeOnboarding = async (data: { name: string; address: string; }) => {
    if (!user) throw new Error("Usuario no autenticado");
    const { updateProfile } = await import('firebase/auth');
    await updateProfile(user, { displayName: data.name });
    localStorage.setItem(`building_info_${user.uid}`, JSON.stringify({ address: data.address }));
    localStorage.removeItem('onboardingData');
    setUserRole('encargado'); // Explicitly set role after onboarding
  };

  const value = {
    user,
    loading,
    userRole,
    isAuthenticating,
    authChecked,
    loginWithGoogle,
    loginWithEmail,
    signUpWithEmail,
    logout,
    completeOnboarding,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useSimpleAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useSimpleAuth must be used within an AuthProvider');
  }
  return context;
}
