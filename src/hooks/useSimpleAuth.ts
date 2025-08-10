import { useAuth as useRealAuth } from '@/context/AuthContext';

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
    authChecked
  } = useRealAuth();

  return { 
    user, 
    loading, 
    userRole, 
    logout, 
    loginWithEmail, 
    loginWithGoogle,
    isAuthenticating,
    canAccessRole,
    authChecked
  };
}
