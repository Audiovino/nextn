"use client";

import React, { createContext, useContext, useEffect, useState } from 'react';
import { 
    onAuthStateChanged, 
    getRedirectResult, 
    signInWithRedirect,
    signOut,
    GoogleAuthProvider,
    User 
} from 'firebase/auth';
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
    const processAuth = async () => {
      try {
        const result = await getRedirectResult(auth);
        if (result) {
          // Usuario acaba de iniciar sesión a través de redirección
          const role = localStorage.getItem('userRole');
          if (role === 'encargado') {
             router.replace('/register/welcome');
          } else {
             router.replace('/dashboard');
          }
        } else if (auth.currentUser) {
            // Usuario ya estaba logueado
            const role = localStorage.getItem('userRole');
            if (role) {
                setUserRole(role);
            }
        }
      } catch (error) {
        console.error("Error al obtener resultado de redirección:", error);
      }
      setLoading(false);
    };

    processAuth();
    
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      if (!firebaseUser) {
        localStorage.removeItem('userRole');
        setUserRole(null);
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, [router]);

  const loginWithGoogle = async (role: 'asesor' | 'encargado') => {
    try {
      localStorage.setItem('userRole', role);
      const provider = new GoogleAuthProvider();
      await signInWithRedirect(auth, provider);
    } catch (error: any) {
      console.error('Error en login con Google:', error.message);
      alert('Hubo un error al iniciar sesión con Google. Intenta de nuevo.');
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
      localStorage.removeItem('userRole');
      router.push('/login');
    } catch (error) {
      console.error('Error al cerrar sesión:', error);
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
