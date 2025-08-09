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
      currentUser = result.user;
      userRole = 'encargado'; // Asumimos rol por ahora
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
    
    // Aquí puedes añadir una lógica más compleja para determinar el rol si es necesario
    if (user) {
        // Ejemplo: leer de localStorage o hacer una llamada a Firestore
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
  // Llamar inmediatamente con el estado actual
  callback(currentUser, userRole);
  
  // Devolver función para cancelar la suscripción
  return () => {
    callbacks = callbacks.filter(cb => cb !== callback);
  };
}

// Métodos de autenticación
export async function handleEmailSignIn(email: string, password: string) {
    try {
        console.log("📧 Login con email...");
        await signInWithEmailAndPassword(auth, email, password);
        localStorage.setItem('userRole', 'asesor'); // O el rol que corresponda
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
        
        if (isFirebaseStudio) {
            console.log("🏢 Firebase Studio detectado, usando redirect...");
            localStorage.setItem('userRole', 'asesor'); // Guardar antes del redirect
            await signInWithRedirect(auth, provider);
        } else {
            console.log("💻 Entorno normal, usando popup...");
            const result = await signInWithPopup(auth, provider);
            if (result.user) {
                localStorage.setItem('userRole', 'asesor');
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
