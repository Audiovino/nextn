"use client";

import { useEffect, useState, useCallback, useContext, createContext } from "react";
import { useRouter } from "next/navigation";
import { auth, googleProvider } from "@/lib/firebase";
import { 
  User, 
  signInWithPopup, 
  onAuthStateChanged, 
  signOut, 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  getRedirectResult, 
  signInWithRedirect, 
  updateProfile 
} from "firebase/auth";

interface AuthContextType {
  user: User | null;
  loading: boolean;
  userRole: string | null;
  isAuthenticating: boolean;
  authChecked: boolean;
  loginWithGoogle: (role: 'asesor' | 'encargado') => Promise<void>;
  loginWithEmail: (email: string, password: string) => Promise<void>;
  signUpWithEmail: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  completeOnboarding: (data: { name: string; address: string; }) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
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
    router.replace(targetDashboard);
  }, [router]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        const role = localStorage.getItem("userRole");
        setUserRole(role);
        if (role) {
             handleSuccessfulLogin(role, firebaseUser);
        }
      } else {
        setUserRole(null);
        localStorage.removeItem("userRole");
      }
      setLoading(false);
      setAuthChecked(true);
    });

    return () => unsubscribe();
  }, [handleSuccessfulLogin]);

  useEffect(() => {
    const checkRedirect = async () => {
      setIsAuthenticating(true);
      try {
        const result = await getRedirectResult(auth);
        if (result) {
          const user = result.user;
          const role = localStorage.getItem("userRole");
          if (role) {
            handleSuccessfulLogin(role, user);
          }
        }
      } catch (error) {
        console.error("Redirect Result Error:", error);
      } finally {
        setIsAuthenticating(false);
      }
    };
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
      localStorage.setItem("userRole", "asesor");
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
      router.push("/");
    } catch (error) {
      console.error("❌ Error al cerrar sesión", error);
    }
  };
  
  const completeOnboarding = async (data: { name: string; address: string; }) => {
    if (!user) throw new Error("Usuario no autenticado");
    await updateProfile(user, { displayName: data.name });
    localStorage.setItem(`building_info_${user.uid}`, JSON.stringify({ address: data.address }));
    localStorage.removeItem('onboardingData');
  };

  const value = {
    user,
    loading,
    isAuthenticating,
    authChecked,
    userRole,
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