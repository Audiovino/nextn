
"use client";

import { Suspense, useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import Link from "next/link";
import { Home } from "lucide-react";
import Image from "next/image";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { AuthProvider } from "@/context/AuthContext";


function LoginContent() {
  const { user, loading, loginWithEmail, signInWithGoogle, userRole, isAuthenticating, authChecked } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [hasRedirected, setHasRedirected] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();

  useEffect(() => {
    const roleParam = searchParams?.get('role');
    
    if (user && authChecked && !loading && !hasRedirected) {
      setHasRedirected(true);
      
      const targetRole = userRole || roleParam;
      const redirectPath = targetRole === 'encargado' ? '/dashboard/manager' : '/dashboard';
      
      router.push(redirectPath);
    }
  }, [user, loading, authChecked, router, userRole, searchParams, hasRedirected]);
  

  const handleGoogleSignIn = async () => {
    try {
        const result = await signInWithGoogle();
        if (result.user) {
            console.log("✅ Autenticación exitosa:", result.user);
            toast({
                title: "¡Bienvenido/a!",
                description: "Has iniciado sesión correctamente.",
            });
        }
    } catch (error: any) {
        let description = "Ocurrió un error al intentar iniciar sesión. Por favor, intentá de nuevo.";
        switch (error.code) {
            case "auth/popup-blocked":
                description = "El navegador bloqueó la ventana emergente. Por favor, habilítala para este sitio.";
                break;
            case "auth/popup-closed-by-user":
                description = "El proceso de inicio de sesión fue cancelado.";
                break;
            case "auth/network-request-failed":
                description = "Error de red. Por favor, verificá tu conexión a internet.";
                break;
        }
        toast({
            variant: "destructive",
            title: "Error de autenticación",
            description: description,
        });
    }
  };

  const handleEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
        await loginWithEmail(email, password);
        toast({
            title: "¡Bienvenido/a!",
            description: "Has iniciado sesión correctamente.",
        });
    } catch (error) {
        console.error("Email Sign In Error: ", error);
        toast({
            variant: "destructive",
            title: "Error de autenticación",
            description: "Email o contraseña incorrectos. Por favor, intentá de nuevo.",
        });
    }
  }

  if (loading && !authChecked) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-hero bg-cover bg-center">
        <div className="text-center text-white">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto"></div>
          <p className="mt-4 text-lg">Iniciando aplicación...</p>
        </div>
      </div>
    );
  }

  if (user && !loading && authChecked) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-hero bg-cover bg-center">
        <div className="text-center text-white">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-400 mx-auto"></div>
          <p className="mt-4 text-lg">¡Bienvenido de vuelta, {user.displayName || user.email}!</p>
          <p className="text-sm mt-1">Accediendo al dashboard...</p>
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
                {isAuthenticating ? "Ingresando..." : "Ingresar"}
            </Button>
          </form>

            <div className="relative my-4">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-slate-700" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-card px-2 text-slate-400 backdrop-blur-sm">
                  O
                </span>
              </div>
            </div>

          <Button variant="outline" className="w-full text-white bg-white/10 hover:bg-white/20 border-white/20" onClick={handleGoogleSignIn} disabled={isAuthenticating}>
             {isAuthenticating ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Iniciando sesión...
                </>
              ) : (
                <>
                  <svg className="mr-2 h-4 w-4" aria-hidden="true" focusable="false" data-prefix="fab" data-icon="google" role="img" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 488 512"><path fill="currentColor" d="M488 261.8C488 403.3 391.1 504 248 504 110.8 504 0 393.2 0 256S110.8 8 248 8c66.8 0 126 21.2 177.2 56.4L351.3 128C322.7 100.2 288.7 84 248 84c-80.9 0-146.5 65.5-146.5 146.5S167.1 397.4 248 397.4c84.3 0 117.8-65.2 122.9-97.4H248v-83.8h236.1c2.3 12.7 3.9 26.9 3.9 41.4z"></path></svg>
                  Continuar con Google
                </>
              )}
          </Button>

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
      <AuthProvider>
        <LoginContent />
      </AuthProvider>
    </Suspense>
  );
}
