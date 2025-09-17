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
    // Primero, verificamos si venimos de una redirección de login
    const checkRedirect = async () => {
        try {
            const result = await getRedirectResult(auth);
            if (result) {
                // Si hay un resultado, el usuario se acaba de loguear.
                // onAuthStateChanged se encargará del resto, pero ya podemos marcar como no cargando.
                console.log("Redirect result success:", result.user.displayName);
            }
        } catch (error) {
            console.error("Error getting redirect result:", error);
        } finally {
            // Después de verificar el redirect, configuramos el listener normal.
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

            return unsubscribe;
        }
    };

    const unsubscribePromise = checkRedirect();

    return () => {
      unsubscribePromise.then(unsubscribe => {
        if (unsubscribe) unsubscribe();
      });
    };
  }, []);

  const loginWithGoogle = async (role: 'asesor' | 'encargado') => {
    try {
      localStorage.setItem('userRole', role);
      const provider = new GoogleAuthProvider();
      await signInWithRedirect(auth, provider);
    } catch (error: any) {
      console.error('❌ Error en login con Google:', error.message);
      // Re-throw para manejarlo en el componente si es necesario
      throw error;
    }
  };

  const loginWithEmail = async (email: string, password: string, role: 'asesor' | 'encargado') => {
    try {
      localStorage.setItem('userRole', role);
      await signInWithEmailAndPassword(auth, email, password);
      // onAuthStateChanged se encargará de la redirección
    } catch (error: any) {
      console.error('❌ Error en login con Email:', error.message);
      // Limpiar rol si el login falla
      localStorage.removeItem('userRole');
      // Re-throw para que el formulario pueda mostrar un error
      throw error;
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
