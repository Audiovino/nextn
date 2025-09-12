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
import { onAuthStateChanged, signInWithRedirect, getRedirectResult, User, signInWithEmailAndPassword } from "firebase/auth";

function LoginContent() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const router = useRouter();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [isAuthenticating, setIsAuthenticating] = useState(false);

  useEffect(() => {
    const processRedirectResult = async () => {
      try {
        // Al volver de la redirección de Google, isAuthenticating será true
        setIsAuthenticating(true);
        const result = await getRedirectResult(auth);
        
        if (result) {
          // Si hubo un resultado, el usuario se logueó exitosamente.
          // onAuthStateChanged se encargará de la redirección final.
          toast({ title: "¡Éxito!", description: "Has iniciado sesión correctamente." });
        } else {
          // Si no hay resultado, verificamos el estado actual del usuario.
           const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
            if (currentUser) {
              // Si ya hay un usuario, lo mandamos al dashboard.
              router.replace('/dashboard');
            } else {
              // Si no hay usuario, terminamos la carga y mostramos la página de login.
              setLoading(false);
              setIsAuthenticating(false);
            }
          });
          return unsubscribe;
        }
      } catch (error: any) {
        console.error("Google Redirect Error:", error);
        toast({
          variant: "destructive",
          title: "Error de autenticación",
          description: "No se pudo iniciar sesión con Google. Por favor, intente de nuevo.",
        });
        localStorage.removeItem("userRole"); // Limpiar en caso de error
        setLoading(false);
        setIsAuthenticating(false);
      }
    };
    
    processRedirectResult();
  }, [router, toast]);


  const handleGoogleSignIn = async (role: 'asesor' | 'encargado') => {
    if (isAuthenticating) return;
    
    // 1. Guardar el rol ANTES de redirigir. Es la clave.
    localStorage.setItem("userRole", role);
    console.log(`Rol guardado en localStorage: '${role}'`);
    
    setIsAuthenticating(true);

    // 2. Iniciar el flujo de redirección.
    await signInWithRedirect(auth, googleProvider).catch(error => {
        console.error("Error al iniciar la redirección de login", error);
        toast({
            variant: "destructive",
            title: "Error",
            description: "No se pudo iniciar el proceso de login. Revisa la consola."
        });
        setIsAuthenticating(false);
        localStorage.removeItem("userRole"); // Limpiar si falla el inicio
    });
  };

  const handleEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isAuthenticating) return;
    
    // Solo asesores pueden loguearse con email/pass
    localStorage.setItem("userRole", "asesor");
    setIsAuthenticating(true);

    try {
        await signInWithEmailAndPassword(auth, email, password);
        // onAuthStateChanged se encargará de la redirección al dashboard
        toast({ title: "Iniciando sesión...", description: "Serás redirigido en breve."});
    } catch (error) {
        console.error("Error de login con Email: ", error);
        toast({ variant: "destructive", title: "Error", description: "Email o contraseña incorrectos." });
        setIsAuthenticating(false);
    }
  }

  if (loading || isAuthenticating) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-hero bg-cover bg-center">
        <div className="text-center text-white">
          <Loader2 className="animate-spin h-12 w-12 mx-auto text-white"/>
          <p className="mt-4 text-lg">Verificando sesión...</p>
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
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
            <Button 
                className="w-full text-white bg-blue-600 hover:bg-blue-700"
                onClick={() => handleGoogleSignIn('asesor')}
                disabled={isAuthenticating}
            >
               {isAuthenticating ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : <svg className="mr-2 h-4 w-4" aria-hidden="true" focusable="false" data-prefix="fab" data-icon="google" role="img" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 488 512"><path fill="currentColor" d="M488 261.8C488 403.3 391.1 504 248 504 110.8 504 0 393.2 0 256S110.8 8 248 8c66.8 0 126 21.2 177.2 56.4L351.3 128C322.7 100.2 288.7 84 248 84c-80.9 0-146.5 65.5-146.5 146.5S167.1 397.4 248 397.4c84.3 0 117.8-65.2 122.9-97.4H248v-83.8h236.1c2.3 12.7 3.9 26.9 3.9 41.4z"></path></svg>}
                Asesor (con Google)
            </Button>
            <Button 
                variant="outline"
                className="w-full text-white bg-gray-800 hover:bg-gray-700 border-gray-700"
                onClick={() => handleGoogleSignIn('encargado')}
                disabled={isAuthenticating}
            >
               {isAuthenticating ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : <svg className="mr-2 h-4 w-4" aria-hidden="true" focusable="false" data-prefix="fab" data-icon="google" role="img" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 488 512"><path fill="currentColor" d="M488 261.8C488 403.3 391.1 504 248 504 110.8 504 0 393.2 0 256S110.8 8 248 8c66.8 0 126 21.2 177.2 56.4L351.3 128C322.7 100.2 288.7 84 248 84c-80.9 0-146.5 65.5-146.5 146.5S167.1 397.4 248 397.4c84.3 0 117.8-65.2 122.9-97.4H248v-83.8h236.1c2.3 12.7 3.9 26.9 3.9 41.4z"></path></svg>}
                Encargado (con Google)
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
