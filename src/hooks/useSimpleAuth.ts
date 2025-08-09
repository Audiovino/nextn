
// src/hooks/useSimpleAuth.ts
import { useState, useEffect } from 'react';
import { 
  User, 
  onAuthChange, 
  loginWithEmail, 
  loginWithGoogle, 
  logout,
  getCurrentUser,
  getCurrentRole,
  isAuthLoading,
  initAuth
} from '@/lib/simpleAuth';

export function useSimpleAuth() {
  const [user, setUser] = useState<User | null>(getCurrentUser());
  const [userRole, setUserRole] = useState<string | null>(getCurrentRole());
  const [loading, setLoading] = useState(isAuthLoading());

  useEffect(() => {
    // Inicializar la autenticación si no está inicializada
    initAuth();
    
    // Suscribirse a cambios de autenticación
    const unsubscribe = onAuthChange((user, role) => {
      setUser(user);
      setUserRole(role);
      setLoading(false);
    });

    return () => {
      // Limpiar suscripción
      unsubscribe();
    };
  }, []);

  return {
    user,
    loading,
    userRole,
    loginWithEmail,
    loginWithGoogle,
    logout
  };
}
