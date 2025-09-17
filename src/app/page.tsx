"use client";

import { Suspense, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Home, Loader2 } from "lucide-react";
import Image from "next/image";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { useAuth } from "@/context/AuthContext";

function LoginContent() {
  const router = useRouter();
  const { toast } = useToast();
  const { user, loading: authLoading, loginWithGoogle, loginWithEmail } = useAuth();
  
  const [role, setRole] = useState<"asesor" | "encargado" | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  useEffect(() => {
    if (!authLoading && user) {
      const userRole = localStorage.getItem('userRole');
      const targetDashboard = userRole === 'encargado' ? '/dashboard/manager' : '/dashboard/asesores';
      router.replace(targetDashboard);
    }
  }, [user, authLoading, router]);

  const handleGoogleSignIn = async () => {
    if (isSubmitting) return;
    
    if (!role) {
      toast({
        variant: "destructive",
        title: "Selección requerida",
        description: "Por favor, elegí si sos Asesor o Encargado antes de continuar.",
      });
      return;
    }
    
    setIsSubmitting(true);
    await loginWithGoogle(role);
  };

  const handleEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    if (!email || !password) {
      toast({
        variant: "destructive",
        title: "Campos requeridos",
        description: "Por favor, ingresa tu email y contraseña.",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      await loginWithEmail(email, password, role || 'asesor');
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error al iniciar sesión",
        description: "El email o la contraseña son incorrectos. Por favor, intentá de nuevo.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (authLoading || isSubmitting || user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-hero bg-cover bg-center">
        <div className="text-center text-white">
          <Loader2 className="animate-spin h-12 w-12 mx-auto text-white"/>
          <p className="mt-4 text-lg">
            {isSubmitting ? "Iniciando sesión..." : "Verificando sesión..."}
          </p>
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
                          ? "bg-primary/90 text-primary-foreground border-primary" 
                          : "bg-white/10 border-white/30 text-white hover:bg-white/20"
                    )}
                    onClick={() => setRole("asesor")}
                >
                    Soy Asesor
                </Button>
                <Button 
                    variant="outline"
                    className={cn(
                        "w-full py-3 transition-colors",
                        role === 'encargado' 
                          ? "bg-primary/90 text-primary-foreground border-primary" 
                          : "bg-white/10 border-white/30 text-white hover:bg-white/20"
                    )}
                    onClick={() => setRole("encargado")}
                >
                    Soy Encargado
                </Button>
            </div>
            
            <form onSubmit={handleEmailSignIn} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" placeholder="tu@email.com" value={email} onChange={(e) => setEmail(e.target.value)} required className="bg-slate-800/50 border-slate-600 text-white placeholder:text-slate-300" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Contraseña</Label>
                <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required className="bg-slate-800/50 border-slate-600 text-white" />
              </div>
              <Button type="submit" className="w-full bg-primary hover:bg-primary/90 text-primary-foreground" disabled={isSubmitting}>
                {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Iniciar Sesión con Email"}
              </Button>
            </form>

            <div className="relative">
                <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-slate-700" /></div>
                <div className="relative flex justify-center text-xs uppercase"><span className="bg-card px-2 text-slate-400 backdrop-blur-sm">O</span></div>
            </div>

            <Button 
                onClick={handleGoogleSignIn}
                disabled={isSubmitting || !role}
                className="w-full bg-white text-black hover:bg-gray-200"
            >
                {isSubmitting ? (
                    <Loader2 className="h-5 w-5 animate-spin"/>
                ) : (
                    <>
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" className="mr-2 h-5 w-5"><path fill="currentColor" d="M21.35 11.1H12.18V13.83H18.01C17.5 15.12 16.36 16.08 14.99 16.08C13.06 16.08 11.52 14.54 11.52 12.61C11.52 10.68 13.06 9.14 14.99 9.14C15.82 9.14 16.58 9.45 17.22 10.02L19.33 7.91C17.97 6.69 16.51 6 14.99 6C12.01 6 9.42 8.03 8.16 10.71C6.9 13.39 8.01 16.53 10.51 18.02C12.22 19.01 14.28 19.26 16.14 18.72C18.33 18.08 19.98 16.39 20.62 14.26C21.09 12.94 21.35 11.7 21.35 11.1Z"></path></svg>
                        Continuar con Google
                    </>
                )}
            </Button>
            <div className="mt-4 text-center text-sm text-slate-300">
                ¿No tenés cuenta?{" "}
                <Link href="/register" className="underline hover:text-primary">
                    Registrate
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
