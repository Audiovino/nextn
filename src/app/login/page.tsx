"use client";

import { Suspense, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Home, Loader2 } from "lucide-react";
import Image from "next/image";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { auth, googleProvider } from "@/lib/firebase";
import { onAuthStateChanged, signInWithEmailAndPassword, signInWithPopup, signInWithRedirect, getRedirectResult, User } from "firebase/auth";

function LoginContent() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const router = useRouter();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const processRedirect = async () => {
        setIsAuthenticating(true);
        try {
            const result = await getRedirectResult(auth);
            if (result) {
                // This means the user has successfully signed in via redirect.
                // The onAuthStateChanged listener will handle the redirection to the dashboard.
                toast({ title: "¡Éxito!", description: "Has iniciado sesión correctamente." });
            }
        } catch (error) {
            console.error("Redirect Result Error:", error);
            if ((error as any).code !== 'auth/popup-closed-by-user') {
              toast({ variant: "destructive", title: "Error", description: "No se pudo completar el inicio de sesión." });
            }
        } finally {
            // Only set loading to false after redirect is processed
            setIsAuthenticating(false);
            setLoading(false);
        }
    };

    processRedirect();

    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        // If user is logged in, redirect them to the main dashboard page
        // which will handle the role-based redirection.
        router.replace('/dashboard');
      } else {
        // No user, stay on login page.
        setUser(null);
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, [router, toast]);


  const handleGoogleSignIn = async (role: 'asesor' | 'encargado') => {
    // Crucially, set the role BEFORE initiating the sign-in flow.
    localStorage.setItem("userRole", role);
    console.log(`Role set in localStorage: '${role}'`);

    setIsAuthenticating(true);
    
    try {
        await signInWithPopup(auth, googleProvider);
        // On success, the onAuthStateChanged listener will redirect to /dashboard.
    } catch (error: any) {
        if (error.code === 'auth/popup-blocked' || error.code === 'auth/cancelled-popup-request') {
            // If popup is blocked, fall back to redirect method.
            await signInWithRedirect(auth, googleProvider);
        } else if (error.code === 'auth/popup-closed-by-user') {
            // User closed the popup, this is not an error, just stop loading.
            setIsAuthenticating(false);
        } else {
            console.error("Google Sign In Error:", error);
            toast({ variant: "destructive", title: "Error de autenticación", description: "No se pudo iniciar sesión con Google." });
            setIsAuthenticating(false);
        }
    }
  };

  const handleEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isAuthenticating) return;
    
    // Email/password is for asesores only.
    localStorage.setItem("userRole", "asesor");
    console.log("Role set in localStorage: 'asesor'");

    setIsAuthenticating(true);

    try {
        await signInWithEmailAndPassword(auth, email, password);
        // On success, the onAuthStateChanged listener will redirect to /dashboard.
    } catch (error) {
        console.error("Email Sign In Error: ", error);
        toast({ variant: "destructive", title: "Error de autenticación", description: "Email o contraseña incorrectos." });
        setIsAuthenticating(false);
    }
  }

  if (loading || user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-hero bg-cover bg-center">
        <div className="text-center text-white">
          <Loader2 className="animate-spin h-12 w-12 mx-auto text-white"/>
          <p className="mt-4 text-lg">Cargando...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center min-h-screen p-4 bg-hero bg-cover bg-center bg-no-repeat bg-fixed text-white">
        <div className="absolute top-4 left-4">
            <Link href="/" className="flex items-center gap-2 group text-white hover:text-primary transition-colors">
                <Home className="h-7 w-7" />
                <span className="sr-only">Volver al inicio</span>
            </Link>
        </div>
        <Card className="mx-auto max-w-md w-full z-10 bg-black/20 backdrop-blur-sm border border-white/10 text-white">
        <CardHeader>
           <div className="flex justify-center items-center mb-4">
            <Link href="/" className="flex items-center gap-2 group">
                 <Image src="https://firebasestorage.googleapis.com/v0/b/encaprop.firebasestorage.app/o/Captura_de_pantalla_2025-07-26_211521-removebg-preview.png?alt=media&token=8a061b1f-c64f-40f5-95ad-7b24531b1da7" alt="Encaprop Logo" width={180} height={40} className="object-contain" />
            </Link>
          </div>
          <CardTitle className="text-2xl text-center text-white">
            Iniciar Sesión
          </CardTitle>
          <CardDescription className="text-center text-slate-200">
             Accedé a tu cuenta para continuar.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <Button variant="outline" className="w-full text-white bg-white/10 hover:bg-white/20 border-white/20" onClick={() => handleGoogleSignIn('asesor')} disabled={isAuthenticating}>
               {isAuthenticating ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : <svg className="mr-2 h-4 w-4" aria-hidden="true" focusable="false" data-prefix="fab" data-icon="google" role="img" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 488 512"><path fill="currentColor" d="M488 261.8C488 403.3 391.1 504 248 504 110.8 504 0 393.2 0 256S110.8 8 248 8c66.8 0 126 21.2 177.2 56.4L351.3 128C322.7 100.2 288.7 84 248 84c-80.9 0-146.5 65.5-146.5 146.5S167.1 397.4 248 397.4c84.3 0 117.8-65.2 122.9-97.4H248v-83.8h236.1c2.3 12.7 3.9 26.9 3.9 41.4z"></path></svg>}
              Soy Asesor (Ingresar con Google)
            </Button>
            <Button variant="outline" className="w-full text-white bg-white/10 hover:bg-white/20 border-white/20" onClick={() => handleGoogleSignIn('encargado')} disabled={isAuthenticating}>
              {isAuthenticating ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : <svg className="mr-2 h-4 w-4" aria-hidden="true" focusable="false" data-prefix="fab" data-icon="google" role="img" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 488 512"><path fill="currentColor" d="M488 261.8C488 403.3 391.1 504 248 504 110.8 504 0 393.2 0 256S110.8 8 248 8c66.8 0 126 21.2 177.2 56.4L351.3 128C322.7 100.2 288.7 84 248 84c-80.9 0-146.5 65.5-146.5 146.5S167.1 397.4 248 397.4c84.3 0 117.8-65.2 122.9-97.4H248v-83.8h236.1c2.3 12.7 3.9 26.9 3.9 41.4z"></path></svg>}
              Soy Encargado (Ingresar con Google)
            </Button>
          </div>
          <div className="relative my-4">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-slate-700" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-card px-2 text-slate-400 backdrop-blur-sm">
                O (Solo Asesores)
              </span>
            </div>
          </div>

          <form onSubmit={handleEmailSignIn} className="space-y-4">
            <div className="grid gap-2">
                <Label htmlFor="email">Email</Label>
                <Input 
                  id="email" 
                  type="email" 
                  placeholder="tu@email.com" 
                  required 
                  className="bg-slate-800/50 border-slate-600 text-white placeholder:text-slate-300" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={isAuthenticating}
                />
            </div>
             <div className="grid gap-2">
                <div className="flex items-center">
                    <Label htmlFor="password">Contraseña</Label>
                    <Link href="#" className="ml-auto inline-block text-sm underline text-slate-300 hover:text-primary">
                        ¿Olvidaste tu contraseña?
                    </Link>
                </div>
                <Input 
                    id="password" 
                    type="password" 
                    required 
                    className="bg-slate-800/50 border-slate-600 text-white" 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={isAuthenticating}
                />
            </div>
            <Button type="submit" className="w-full bg-primary hover:bg-primary/90 text-primary-foreground" disabled={isAuthenticating}>
                {isAuthenticating ? (<><Loader2 className="h-4 w-4 animate-spin mr-2" /> Ingresando...</>) : "Ingresar con Email"}
            </Button>
          </form>
           <div className="mt-4 text-center text-sm text-slate-300">
            ¿No tenés una cuenta?{" "}
            <Link href="/register" className="underline hover:text-primary">
              Crear cuenta
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center min-h-screen text-white text-center bg-hero bg-cover">Cargando...</div>}>
        <LoginContent />
    </Suspense>
  );
}
