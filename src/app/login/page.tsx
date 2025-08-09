
"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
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
import React, { Suspense, useEffect } from "react";
import { signInWithEmailAndPassword, signInWithPopup, GoogleAuthProvider, User } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";

// --- Real Firebase Functions ---

async function getRoleFromDb(email: string): Promise<'asesor' | 'encargado'> {
    console.log(`Fetching role for ${email}...`);
    // In a real app, you'd query your Firestore 'users' collection.
    // Here we simulate it based on the email for demo purposes.
    await new Promise(resolve => setTimeout(resolve, 300));
    if (email.toLowerCase() === 'asesor@demo.com') {
        return 'asesor';
    }
    // Default to 'encargado' for any other user in this simulation
    return 'encargado';
}


function LoginContent() {
  const router = useRouter();
  const { toast } = useToast();
  const { user, loading } = useAuth();
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  useEffect(() => {
    if (!loading && user) {
      // If user is already logged in, redirect them
      handleRedirect(user);
    }
  }, [user, loading, router]);


  const handleRedirect = async (currentUser: User) => {
      const role = await getRoleFromDb(currentUser.email!);
      if (typeof window !== "undefined") {
          localStorage.setItem('userRole', role);
      }
      const redirectPath = role === 'encargado' ? '/dashboard/manager' : '/dashboard';
      router.push(redirectPath);
  }

  const handleSuccess = (loggedInUser: User) => {
    toast({
        title: "¡Bienvenido/a de nuevo!",
        description: "Has iniciado sesión correctamente.",
    });
    handleRedirect(loggedInUser);
  };

  const handleGoogleSignIn = async () => {
    setIsSubmitting(true);
    const provider = new GoogleAuthProvider();
    try {
        const result = await signInWithPopup(auth, provider);
        handleSuccess(result.user);
    } catch (error) {
        console.error("Google Sign In Error: ", error);
        toast({
            variant: "destructive",
            title: "Error de autenticación",
            description: "No se pudo iniciar sesión con Google. Por favor, intentá de nuevo.",
        });
    } finally {
        setIsSubmitting(false);
    }
  };

  const handleEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        handleSuccess(userCredential.user);
    } catch (error) {
        console.error("Email Sign In Error: ", error);
        toast({
            variant: "destructive",
            title: "Error de autenticación",
            description: "Email o contraseña incorrectos. Por favor, intentá de nuevo.",
        });
    } finally {
        setIsSubmitting(false);
    }
  }

  if (loading || user) {
    return (
        <div className="flex items-center justify-center min-h-screen text-white text-center">
            Verificando sesión...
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
                  disabled={isSubmitting}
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
                    disabled={isSubmitting}
                />
            </div>
            <Button type="submit" className="w-full bg-primary hover:bg-primary/90 text-primary-foreground" disabled={isSubmitting}>
                {isSubmitting ? "Ingresando..." : "Ingresar"}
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

          <Button variant="outline" className="w-full text-white bg-white/10 hover:bg-white/20 border-white/20" onClick={handleGoogleSignIn} disabled={isSubmitting}>
            <svg className="mr-2 h-4 w-4" aria-hidden="true" focusable="false" data-prefix="fab" data-icon="google" role="img" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 488 512"><path fill="currentColor" d="M488 261.8C488 403.3 391.1 504 248 504 110.8 504 0 393.2 0 256S110.8 8 248 8c66.8 0 126 21.2 177.2 56.4L351.3 128C322.7 100.2 288.7 84 248 84c-80.9 0-146.5 65.5-146.5 146.5S167.1 397.4 248 397.4c84.3 0 117.8-65.2 122.9-97.4H248v-83.8h236.1c2.3 12.7 3.9 26.9 3.9 41.4z"></path></svg>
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
    <Suspense fallback={<div className="flex items-center justify-center min-h-screen text-white text-center">Cargando...</div>}>
      <LoginContent />
    </Suspense>
  );
}

    