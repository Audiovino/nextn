// src/context/AuthContext.tsx
"use client";

import React, { createContext, useContext, useEffect, useState } from 'react';
import { auth, googleProvider } from '@/lib/firebase';
import { 
  onAuthStateChanged, 
  User,
  signOut as firebaseSignOut,
  signInWithEmailAndPassword,
  signInWithRedirect
} from 'firebase/auth';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  userRole: string | null;
  isAuthenticated: boolean;
  logout: () => Promise<void>;
  loginWithEmail: (email: string, pass: string) => Promise<any>;
  loginWithGoogle: (role: string) => Promise<any>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  userRole: null,
  isAuthenticated: false,
  logout: async () => {},
  loginWithEmail: async () => {},
  loginWithGoogle: async () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    console.log('🔄 Iniciando AuthProvider...');
    
    const unsubscribe = onAuthStateChanged(auth, 
      (user) => {
        console.log('👤 Estado de autenticación cambió:', {
          user: user ? {
            uid: user.uid,
            email: user.email,
          } : null,
          timestamp: new Date().toLocaleTimeString()
        });

        setUser(user);
        if (user) {
          const role = localStorage.getItem('userRole') || 'asesor';
          setUserRole(role);
        } else {
          setUserRole(null);
        }

        setLoading(false);
        setInitialized(true);
        console.log('✅ AuthContext actualizado - Loading:', false, 'Initialized:', true);
      }, 
      (error) => {
        console.error('❌ Error en onAuthStateChanged:', error);
        setUser(null);
        setLoading(false);
        setInitialized(true);
      }
    );

    const timeoutId = setTimeout(() => {
      if (!initialized) {
        console.log('⏰ Timeout de seguridad activado');
        setLoading(false);
        setInitialized(true);
      }
    }, 8000); // Aumentado a 8 segundos

    return () => {
      console.log('🔄 Limpiando AuthProvider...');
      clearTimeout(timeoutId);
      unsubscribe();
    };
  }, []);

  const loginWithEmail = async (email, password) => {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const role = email.includes('encargado') ? 'encargado' : 'asesor';
    localStorage.setItem('userRole', role);
    return userCredential;
  }

  const loginWithGoogle = async (role: string) => {
      localStorage.setItem('userRole', role);
      await signInWithRedirect(auth, googleProvider);
  };

  const logout = async () => {
      try {
          await firebaseSignOut(auth);
          localStorage.removeItem('userRole');
      } catch (error) {
          console.error("Error al cerrar sesión:", error);
          throw error;
      }
  };

  const value = { 
      user, 
      loading: loading || !initialized, 
      userRole,
      isAuthenticated: !!user && initialized,
      logout,
      loginWithEmail,
      loginWithGoogle
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context as AuthContextType;
}
