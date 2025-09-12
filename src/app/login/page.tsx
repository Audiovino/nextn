"use client";

import { Suspense, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Home, Loader2 } from "lucide-react";
import Image from "next/image";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { auth, googleProvider } from "@/lib/firebase";
import { onAuthStateChanged, signInWithRedirect, getRedirectResult, User } from "firebase/auth";
import { cn } from "@/lib/utils";

function LoginContent() {
  const router = useRouter();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [role, setRole] = useState<"asesor" | "encargado" | null>(null);

  useEffect(() => {
    // Esta función maneja el resultado después de que el usuario vuelve de la página de Google.
    const processRedirect = async () => {
        // Marcamos que estamos procesando para mostrar el spinner
        setIsAuthenticating(true); 
        try {
            const result = await getRedirectResult(auth);
            if (result) {
                // Si hay un resultado, significa que el login fue exitoso.
                toast({ title: "¡Éxito!", description: "Has iniciado sesión correctamente." });
                // El `onAuthStateChanged` se encargará de redirigir al dashboard.
            }
        } catch (error: any) {
            console.error("Google Redirect Error:", error);
            toast({
                variant: "destructive",
                title: "Error de autenticación",
                description: "No se pudo completar el inicio de sesión con Google.",
            });
            localStorage.removeItem("userRole"); // Limpiar en caso de error
        } finally {
             // Siempre detenemos el spinner, ya sea éxito o error.
            setIsAuthenticating(false);
        }
    };
    
    processRedirect();

    // Este listener observa el estado de autenticación.
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser) {
        // Si hay un usuario, lo redirigimos al dashboard.
        router.replace('/dashboard');
      } else {
        // Si no hay usuario, terminamos la carga para mostrar la página de login.
        setLoading(false); 
      }
    });

    return () => unsubscribe();
  }, [router, toast]);

  const handleGoogleSignIn = async () => {
    if (isAuthenticating) return;
    
    if (!role) {
      toast({
        variant: "destructive",
        title: "Selección requerida",
        description: "Por favor, elegí si sos Asesor o Encargado antes de continuar.",
      });
      return;
    }
    
    // Guardamos el rol en localStorage ANTES de redirigir. Es crucial.
    localStorage.setItem("userRole", role);
    console.log(`Rol guardado en localStorage: '${role}'`);
    
    setIsAuthenticating(true);
    
    try {
      // Iniciamos el flujo de redirección. La página se irá a Google.
      await signInWithRedirect(auth, googleProvider);
    } catch (error: any) {
      console.error("Google Redirect Start Error:", error);
      toast({
        variant: "destructive",
        title: "Error de autenticación",
        description: "No se pudo iniciar el proceso de sesión con Google. Por favor, intente de nuevo.",
      });
      localStorage.removeItem("userRole"); // Limpiar en caso de error
      setIsAuthenticating(false);
    }
  };

  if (loading || isAuthenticating) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-hero bg-cover bg-center">
        <div className="text-center text-white">
          <Loader2 className="animate-spin h-12 w-12 mx-auto text-white"/>
          <p className="mt-4 text-lg">{isAuthenticating ? "Completando inicio de sesión..." : "Verificando..."}</p>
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
              Seleccioná tu rol para continuar
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
             <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Button 
                    variant="outline"
                    className={cn(
                        "w-full py-3 transition-colors", 
                        role === 'asesor' 
                            ? 'bg-blue-600 hover:bg-blue-700 text-white border-blue-500' 
                            : 'text-white bg-gray-800/80 hover:bg-gray-700 border-gray-700'
                    )}
                    onClick={() => setRole('asesor')}
                >
                    Soy Asesor
                </Button>
                <Button 
                    variant="outline"
                    className={cn(
                        "w-full py-3 transition-colors", 
                        role === 'encargado' 
                            ? 'bg-blue-600 hover:bg-blue-700 text-white border-blue-500' 
                            : 'text-white bg-gray-800/80 hover:bg-gray-700 border-gray-700'
                    )}
                    onClick={() => setRole('encargado')}
                >
                    Soy Encargado
                </Button>
             </div>
            
            <Button 
                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
                onClick={handleGoogleSignIn}
                disabled={isAuthenticating || !role}
            >
               {isAuthenticating ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : <svg className="mr-2 h-4 w-4" aria-hidden="true" focusable="false" data-prefix="fab" data-icon="google" role="img" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 488 512"><path fill="currentColor" d="M488 261.8C488 403.3 391.1 504 248 504 110.8 504 0 393.2 0 256S110.8 8 248 8c66.8 0 126 21.2 177.2 56.4L351.3 128C322.7 100.2 288.7 84 248 84c-80.9 0-146.5 65.5-146.5 146.5S167.1 397.4 248 397.4c84.3 0 117.8-65.2 122.9-97.4H248v-83.8h236.1c2.3 12.7 3.9 26.9 3.9 41.4z"></path></svg>}
                Continuar con Google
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
        <LoginContent />
    </Suspense>
  );
}
