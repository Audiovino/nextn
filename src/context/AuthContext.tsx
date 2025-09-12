// src/context/AuthContext.tsx
'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, User, getRedirectResult, signOut } from 'firebase/auth';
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
    const processRedirect = async () => {
        try {
            const result = await getRedirectResult(auth);
            if (result) {
                console.log("Redirect result processed.");
            }
        } catch (error) {
            console.error("Error processing redirect result:", error);
        }
    };

    processRedirect();
    
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setLoading(false);

      if (firebaseUser) {
        const role = localStorage.getItem('userRole');
        setUserRole(role);
        
        // Redirection logic
        if (router) {
            const currentPath = window.location.pathname;
            if (currentPath.includes('/login') || currentPath.includes('/register')) {
                 if (role === 'encargado') {
                    router.replace('/dashboard/manager');
                } else {
                    router.replace('/dashboard/asesores');
                }
            }
        }
      } else {
        setUserRole(null);
        localStorage.removeItem('userRole');
      }
    });

    return () => unsubscribe();
  }, [router]);

  const loginWithGoogle = async (role: 'asesor' | 'encargado') => {
    try {
      localStorage.setItem('userRole', role);
      const { GoogleAuthProvider, signInWithRedirect } = await import('firebase/auth');
      const provider = new GoogleAuthProvider();
      await signInWithRedirect(auth, provider);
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
