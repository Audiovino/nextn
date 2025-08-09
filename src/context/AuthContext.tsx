"use client";

import React, { createContext, useContext, useEffect, useState } from 'react';
import { auth } from '../lib/firebase'; // Ajusta la ruta según tu estructura
import { onAuthStateChanged, User } from 'firebase/auth';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  userRole: string | null;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  userRole: null,
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [userRole, setUserRole] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setUser(user);
      
      if (user) {
        // En una app real, esto vendría de Firestore o claims de JWT.
        // Simulamos la lógica que ya existía:
        if (user.email === 'asesor@demo.com') {
             setUserRole('asesor');
        } else {
             setUserRole('encargado');
        }
      } else {
        setUserRole(null);
        if (typeof window !== "undefined") {
            localStorage.removeItem('userRole');
        }
      }
      
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, userRole }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth debe ser usado dentro de un AuthProvider');
  }
  return context;
}
