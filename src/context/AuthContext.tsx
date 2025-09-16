// src/context/AuthContext.tsx
'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, User, getRedirectResult, signOut, signInWithPopup, signInWithRedirect, GoogleAuthProvider } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { useRouter } from 'next/navigation';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  userRole: string | null;
  loginWithGoogle: (role: 'asesor' | 'encargado') => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [userRole, setUserRole] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      
      if (firebaseUser) {
        const role = localStorage.getItem('userRole');
        setUserRole(role);
      } else {
        setUserRole(null);
        localStorage.removeItem('userRole');
      }
      
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const loginWithGoogle = async (role: 'asesor' | 'encargado') => {
    try {
      localStorage.setItem('userRole', role);
      const provider = new GoogleAuthProvider();
      
      // En entornos de iframe (como Firebase Studio), popup falla. Usar redirect.
      const isIframe = window.self !== window.top;
      if (isIframe) {
          await signInWithRedirect(auth, provider);
      } else {
          await signInWithPopup(auth, provider);
      }
    } catch (error: any) {
      console.error('❌ Error en login con Google:', error.message);
      alert('Hubo un error al iniciar sesión con Google. Intenta de nuevo.');
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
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
