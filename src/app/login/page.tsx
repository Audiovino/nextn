"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Home } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import React, { Suspense, useEffect, useState } from "react";
import { AuthProvider, useAuth } from "@/context/AuthContext";


function LoginContent() {
  const router = useRouter();
  const { toast } = useToast();
  const { user, loading, loginWithEmail, loginWithGoogle, userRole, isAuthenticating, authChecked } = useAuth();
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [hasRedirected, setHasRedirected] = useState(false);
  const searchParams = useSearchParams();

  // Redirección post-login
  useEffect(() => {
    const roleParam = searchParams?.get('role');
    
    console.log('📱 Login Estado:', {
      user: user?.email || 'none',
      loading,
      authChecked,
      roleParam,
      hasRedirected
    });

    if (user && authChecked && !loading && !hasRedirected) {
      console.log('✅ Ejecutando redirección...');
      setHasRedirected(true);
      
      const targetRole = userRole || roleParam;
      const redirectPath = targetRole === 'encargado' ? '/dashboard/manager' : '/dashboard';
      
      console.log(`🎯 Redirigiendo a ${redirectPath}`);
      router.push(redirectPath);
    }
  }, [user, loading, authChecked, router, userRole, searchParams, hasRedirected]);
  

  const handleGoogleSignIn = async () => {
    const roleFromQuery = searchParams.get('role') || 'asesor';
    try {
        await loginWithGoogle(roleFromQuery);
    } catch (error) {
        console.error("Google Sign In Error: ", error);
        toast({
            variant: "destructive",
            title: "Error de autenticación",
            description: "No se pudo iniciar sesión con Google. Por favor, intentá de nuevo.",
        });
    }
  };

  const handleEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
        await loginWithEmail(email, password);
        // La redirección se maneja en el useEffect
    } catch (error) {
        console.error("Email Sign In Error: ", error);
        toast({
            variant: "destructive",
            title: "Error de autenticación",
            description: "Email o contraseña incorrectos. Por favor, intentá de nuevo.",
        });
    }
  }

  // Estado de carga inicial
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

  // Estado de redirección
  if (user && (hasRedirected || !loading)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-hero bg-cover bg-center">
        <div className="text-center text-white">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-400 mx-auto"></div>
          <p className="mt-4 text-lg">¡Bienvenido {user.email}!</p>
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
         <div className="p-4 bg-yellow-50/10 border-t border-yellow-200/20 rounded-b-lg">
            <h4 className="font-semibold text-yellow-300 mb-2 text-sm">🔍 Estado Debug:</h4>
            <div className="text-xs space-y-1 text-yellow-200">
              <div>Usuario: {user?.email || '❌ No logueado'}</div>
              <div>Loading: {loading ? '⏳ Sí' : '✅ No'}</div>
              <div>AuthChecked: {authChecked ? '✅ Sí' : '❌ No'}</div>
              <div>Authenticating: {isAuthenticating ? '🔄 Sí' : '✅ No'}</div>
              <div>Has Redirected: {hasRedirected ? '✅ Sí' : '❌ No'}</div>
            </div>
          </div>
      </Card>
    </div>
  );
}

export default function LoginPage() {
  return (
    <AuthProvider>
        <Suspense fallback={<div className="flex items-center justify-center min-h-screen text-white text-center bg-hero bg-cover">Cargando...</div>}>
            <LoginContent />
        </Suspense>
    </AuthProvider>
  );
}
