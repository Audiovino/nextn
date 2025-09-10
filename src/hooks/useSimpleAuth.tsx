
"use client";

import { useEffect, useState, useCallback, useContext, createContext } from "react";
import { useRouter } from "next/navigation";
import { auth, googleProvider } from "@/lib/firebase";
import { 
  User, 
  signInWithRedirect, 
  onAuthStateChanged, 
  signOut, 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  getRedirectResult, 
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
  const [loading, setLoading] = useState(true);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [isAuthenticating, setIsAuthenticating] = useState(true);
  const [authChecked, setAuthChecked] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const handleAuth = async (firebaseUser: User | null) => {
      setUser(firebaseUser);
      setAuthChecked(true);

      if (firebaseUser) {
        const role = localStorage.getItem('userRole');
        setUserRole(role);
        // Do not redirect here to avoid loops. Let pages handle redirection.
      } else {
        setUserRole(null);
        localStorage.removeItem('userRole');
      }
      setLoading(false);
      setIsAuthenticating(false);
    };

    const unsubscribe = onAuthStateChanged(auth, handleAuth);

    // Check for redirect result on initial load
    getRedirectResult(auth)
      .then((result) => {
        if (result) {
           handleAuth(result.user);
        } else {
          // This allows onAuthStateChanged to handle non-redirect logins
           setIsAuthenticating(false); 
        }
      })
      .catch((error) => {
        console.error("Redirect Result Error:", error);
        setIsAuthenticating(false);
        setLoading(false);
      });
      
    return () => unsubscribe();
  }, []);


  const loginWithGoogle = async (role: "asesor" | "encargado") => {
    setIsAuthenticating(true);
    try {
      localStorage.setItem("userRole", role);
      await signInWithRedirect(auth, googleProvider);
      // Redirect will be handled by the useEffect after page reloads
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
      localStorage.setItem("userRole", "asesor");
      router.replace('/dashboard');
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
      router.replace('/dashboard');
    } catch (error) {
      setIsAuthenticating(false);
      throw error;
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
      // The onAuthStateChanged listener will handle state cleanup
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
