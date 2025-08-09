// src/lib/simpleAuth.ts
import { auth } from '@/lib/firebase';
import { 
  onAuthStateChanged, 
  signInWithEmailAndPassword, 
  signInWithPopup, 
  GoogleAuthProvider,
  signOut,
  User,
  getRedirectResult,
  signInWithRedirect
} from 'firebase/auth';

// Estado global simple
let currentUser: User | null = null;
let userRole: string | null = null;
let isLoading = true;
let callbacks: Array<(user: User | null, role: string | null) => void> = [];
let initialized = false;

// Inicializar el listener de autenticación
export function initAuth() {
  if (initialized) return;
  initialized = true;

  console.log("🔄 Inicializando autenticación simple...");
  
  // Verificar si hay resultado de redirección
  getRedirectResult(auth).then((result) => {
    if (result) {
      console.log("✅ Usuario autenticado por redirect:", result.user);
      const user = result.user;
      currentUser = user;
      // Asumimos un rol por defecto o lo guardamos antes de redirigir
      const role = localStorage.getItem('pendingUserRole') || 'asesor';
      localStorage.setItem('userRole', role);
      localStorage.removeItem('pendingUserRole');
      userRole = role;
      isLoading = false;
      notifyCallbacks();
    }
  }).catch((error) => {
    console.error("❌ Error en redirect result:", error);
    isLoading = false;
    notifyCallbacks();
  });

  // Configurar el listener de cambios de estado
  onAuthStateChanged(auth, (user) => {
    console.log("👤 Estado de auth cambiado:", user ? user.email : "null");
    currentUser = user;
    
    if (user) {
        userRole = localStorage.getItem('userRole') || 'asesor';
    } else {
        userRole = null;
    }
    
    isLoading = false;
    notifyCallbacks();
  });
}

// Notificar a todos los callbacks registrados
function notifyCallbacks() {
  callbacks.forEach(callback => callback(currentUser, userRole));
}

// Suscribirse a cambios de autenticación
export function onAuthChange(callback: (user: User | null, role: string | null) => void) {
  callbacks.push(callback);
  callback(currentUser, userRole);
  
  return () => {
    callbacks = callbacks.filter(cb => cb !== callback);
  };
}

// Métodos de autenticación
export async function handleEmailSignIn(email: string, password: string) {
    try {
        console.log("📧 Login con email...");
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        // Aquí podrías tener una lógica para determinar el rol
        localStorage.setItem('userRole', 'asesor');
    } catch (error) {
        console.error("❌ Error en login con email:", error);
        throw error;
    }
}

export async function handleGoogleSignIn() {
    try {
        console.log("🔍 Login con Google...");
        const provider = new GoogleAuthProvider();
        
        const isFirebaseStudio = window.location.hostname.includes('cloudworkstations.dev') || 
                                window.location.hostname.includes('firebase.google.com');
        
        // Asumimos rol 'asesor' por defecto para el login de Google
        const role = 'asesor';
        
        if (isFirebaseStudio) {
            console.log("🏢 Firebase Studio detectado, usando redirect...");
            localStorage.setItem('pendingUserRole', role); // Guardar rol antes de redirigir
            await signInWithRedirect(auth, provider);
        } else {
            console.log("💻 Entorno normal, usando popup...");
            const result = await signInWithPopup(auth, provider);
            if (result.user) {
                localStorage.setItem('userRole', role);
            }
        }
    } catch (error) {
        console.error("❌ Error en login con Google:", error);
        throw error;
    }
}


export async function logout() {
  try {
    console.log("🚪 Cerrando sesión...");
    localStorage.removeItem('userRole');
    localStorage.removeItem('pendingUserRole');
    await signOut(auth);
  } catch (error) {
    console.error("❌ Error al cerrar sesión:", error);
    throw error;
  }
}

// Obtener estado actual
export function getCurrentUser() {
  return currentUser;
}

export function getCurrentRole() {
  return userRole;
}

export function isAuthLoading() {
  return isLoading;
}