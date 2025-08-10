import { useAuth } from '@/context/AuthContext';

export function useSimpleAuth() {
  const { 
    user, 
    loading, 
    userRole, 
    logout,
    loginWithEmail,
    loginWithGoogle,
    isAuthenticating,
    canAccessRole,
    isAuthenticated,
    authChecked
  } = useAuth();

  return { 
    user, 
    loading, 
    userRole, 
    logout, 
    loginWithEmail, 
    loginWithGoogle,
    isAuthenticating,
    canAccessRole,
    isAuthenticated,
    authChecked
  };
}
