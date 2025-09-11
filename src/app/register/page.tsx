"use client";

import Link from "next/link"
import Image from "next/image"
import { useRouter, useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { Home, Loader2, Info } from "lucide-react";
import React, { Suspense, useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { auth, googleProvider } from "@/lib/firebase";
import { createUserWithEmailAndPassword, onAuthStateChanged, signInWithPopup, signInWithRedirect, getRedirectResult, User, updateProfile } from "firebase/auth";

function RegisterForm() {
    const router = useRouter();
    const { toast } = useToast();
    const searchParams = useSearchParams();

    const initialRole = searchParams.get('role') === 'encargado' ? 'encargado' : 'asesor';
    const [role, setRole] = useState(initialRole);
    
    const [asesorEmail, setAsesorEmail] = useState('');
    const [asesorPassword, setAsesorPassword] = useState('');
    const [asesorName, setAsesorName] = useState('');
    const [asesorTos, setAsesorTos] = useState(false);

    const [encargadoName, setEncargadoName] = useState('');
    const [encargadoBuildingAddress, setEncargadoBuildingAddress] = useState('');
    const [encargadoWhatsapp, setEncargadoWhatsapp] = useState('');
    
    const [isAuthenticating, setIsAuthenticating] = useState(false);
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);

     useEffect(() => {
        const processRedirect = async () => {
            setIsAuthenticating(true);
            try {
                const result = await getRedirectResult(auth);
                if (result) {
                    toast({ title: "¡Cuenta creada!", description: "Completando configuración..." });
                    // The onAuthStateChanged listener will handle the final redirection.
                }
            } catch (error) {
                console.error("Redirect Result Error:", error);
                 if ((error as any).code !== 'auth/popup-closed-by-user') {
                    toast({ variant: "destructive", title: "Error", description: "No se pudo completar el registro." });
                 }
            } finally {
                setIsAuthenticating(false);
            }
        };

        processRedirect();

        const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
            setLoading(false);
            if (currentUser) {
                setUser(currentUser);
                const userRole = localStorage.getItem('userRole');
                if (userRole === 'encargado' && localStorage.getItem('onboardingData')) {
                    router.replace('/register/welcome');
                } else {
                    router.replace('/dashboard'); // Let the dashboard dispatcher handle it
                }
            } else {
              setUser(null);
            }
        });

        return () => unsubscribe();
    }, [router, toast]);

    
    const handleGoogleSignIn = async (selectedRole: 'asesor' | 'encargado') => {
        // Crucially, set the role BEFORE initiating the sign-in flow.
        localStorage.setItem("userRole", selectedRole);
        console.log(`Role set in localStorage: '${selectedRole}'`);
        
        setIsAuthenticating(true);

        if (selectedRole === 'encargado') {
            if (!encargadoName || !encargadoBuildingAddress || !encargadoWhatsapp) {
                toast({ variant: "destructive", title: "Campos incompletos", description: "Por favor, completa todos tus datos antes de continuar." });
                setIsAuthenticating(false);
                return;
            }
             // Store encargado pre-reg data. This will be picked up on the welcome page.
            const onboardingData = { name: encargadoName, address: encargadoBuildingAddress, whatsapp: encargadoWhatsapp };
            localStorage.setItem('onboardingData', JSON.stringify(onboardingData));
            console.log('Onboarding data saved for encargado.');
        }
        
        try {
            await signInWithPopup(auth, googleProvider);
            // On success, onAuthStateChanged will trigger and handle redirection.
        } catch (error: any) {
            if (error.code === 'auth/popup-blocked' || error.code === 'auth/cancelled-popup-request') {
                await signInWithRedirect(auth, googleProvider);
            } else if (error.code === 'auth/popup-closed-by-user') {
                setIsAuthenticating(false); // User cancelled, not an error.
            } else {
                console.error("Google Sign In Error:", error);
                toast({ variant: "destructive", title: "Error de autenticación", description: "No se pudo registrar con Google." });
                setIsAuthenticating(false);
            }
        }
    };


    const handleAsesorSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsAuthenticating(true);
        // Set role for asesor before creating account
        localStorage.setItem("userRole", "asesor");
        console.log("Role set in localStorage: 'asesor'");

        try {
            const userCredential = await createUserWithEmailAndPassword(auth, asesorEmail, asesorPassword);
            await updateProfile(userCredential.user, { displayName: asesorName });
            toast({ title: "¡Cuenta creada!", description: "Serás redirigido a tu panel." });
            // onAuthStateChanged will handle the redirection.
        } catch (error: any) {
            let description = "No se pudo crear la cuenta.";
            if(error.code === 'auth/email-already-in-use') description = "Este email ya está registrado. Por favor, inicia sesión.";
            else if (error.code === 'auth/weak-password') description = "La contraseña debe tener al menos 6 caracteres."
            
            toast({ variant: "destructive", title: "Error en el registro", description });
        } finally {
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

    const isAsesorFormValid = asesorEmail && asesorPassword && asesorName && asesorTos;
    const isEncargadoFormValid = encargadoName && encargadoBuildingAddress && encargadoWhatsapp;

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
                    <CardTitle className="text-2xl text-center text-white">
                        Crear una Cuenta
                    </CardTitle>
                    <CardDescription className="text-center text-slate-200">
                       Ingresá tus datos para empezar a conectar.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Tabs value={role} onValueChange={setRole} className="w-full">
                        <TabsList className="grid w-full grid-cols-2">
                            <TabsTrigger value="asesor">Soy Asesor</TabsTrigger>
                            <TabsTrigger value="encargado">Soy Encargado</TabsTrigger>
                        </TabsList>
                        
                        <TabsContent value="asesor">
                             <form onSubmit={handleAsesorSubmit} className="space-y-4 pt-4">
                                <div className="grid gap-2">
                                    <Label htmlFor="name-asesor" className="text-slate-100">Nombre y Apellido</Label>
                                    <Input id="name-asesor" placeholder="Ej: Juan Pérez" required className="bg-slate-800/50 border-slate-600 text-white placeholder:text-slate-300" value={asesorName} onChange={e => setAsesorName(e.target.value)} />
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="email-asesor" className="text-slate-100">Email</Label>
                                    <Input id="email-asesor" type="email" placeholder="tu@email.com" required className="bg-slate-800/50 border-slate-600 text-white placeholder:text-slate-300" value={asesorEmail} onChange={e => setAsesorEmail(e.target.value)} />
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="password-asesor" className="text-slate-100">Contraseña</Label>
                                    <Input id="password-asesor" type="password" required className="bg-slate-800/50 border-slate-600 text-white" value={asesorPassword} onChange={e => setAsesorPassword(e.target.value)}/>
                                </div>
                                <div className="items-top flex space-x-2">
                                    <Checkbox id="tos-asesor" required checked={asesorTos} onCheckedChange={checked => setAsesorTos(Boolean(checked))} />
                                    <Label htmlFor="tos-asesor" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 text-slate-100">
                                      Acepto los <Link href="/legal" className="underline hover:text-primary">términos y condiciones</Link>.
                                    </Label>
                                </div>
                                <Button type="submit" className="w-full bg-primary hover:bg-primary/90 text-primary-foreground" disabled={isAuthenticating || !isAsesorFormValid}>
                                  {isAuthenticating ? <Loader2 className="h-4 w-4 animate-spin" /> : "Crear cuenta de Asesor"}
                                </Button>
                                
                                <div className="relative">
                                    <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-slate-700" /></div>
                                    <div className="relative flex justify-center text-xs uppercase"><span className="bg-card px-2 text-slate-400 backdrop-blur-sm">O</span></div>
                                </div>
                                
                                <Button 
                                    type="button"
                                    variant="outline" 
                                    className="w-full py-2.5 text-sm bg-white/10 border-white/30 text-white hover:bg-white/20 font-bold" 
                                    onClick={() => handleGoogleSignIn('asesor')}
                                    disabled={isAuthenticating}
                                >
                                    {isAuthenticating ? <Loader2 className="h-5 w-5 animate-spin"/> : "Registrarse o Ingresar con Google"}
                                </Button>
                            </form>
                        </TabsContent>

                        <TabsContent value="encargado">
                            <div className="text-center space-y-4 pt-4">
                                <Alert className="text-left">
                                  <Info className="h-4 w-4" />
                                  <AlertTitle>Registro Simplificado</AlertTitle>
                                  <AlertDescription>
                                    Para los encargados, el registro es únicamente a través de Google. Esto mantiene tu cuenta segura y simple.
                                  </AlertDescription>
                                </Alert>
                                <div className="grid gap-4 py-4 text-left">
                                    <div className="grid grid-cols-4 items-center gap-4">
                                        <Label htmlFor="name" className="text-right">Nombre</Label>
                                        <Input id="name" value={encargadoName} onChange={(e) => setEncargadoName(e.target.value)} className="col-span-3 bg-slate-800/50 border-slate-600" />
                                    </div>
                                    <div className="grid grid-cols-4 items-center gap-4">
                                        <Label htmlFor="address" className="text-right">Dirección Edificio</Label>
                                        <Input id="address" value={encargadoBuildingAddress} onChange={(e) => setEncargadoBuildingAddress(e.target.value)} className="col-span-3 bg-slate-800/50 border-slate-600" />
                                    </div>
                                     <div className="grid grid-cols-4 items-center gap-4">
                                        <Label htmlFor="whatsapp" className="text-right">WhatsApp</Label>
                                        <Input id="whatsapp" type="tel" value={encargadoWhatsapp} onChange={(e) => setEncargadoWhatsapp(e.target.value)} className="col-span-3 bg-slate-800/50 border-slate-600" />
                                    </div>
                                </div>
                                <Button onClick={() => handleGoogleSignIn('encargado')} disabled={isAuthenticating || !isEncargadoFormValid} className="w-full py-6 text-base bg-primary hover:bg-primary/90 text-primary-foreground">
                                    {isAuthenticating ? <Loader2 className="h-5 w-5 animate-spin"/> : "Continuar con Google"}
                                </Button>
                            </div>
                        </TabsContent>
                    </Tabs>
                    <div className="mt-4 text-center text-sm text-slate-300">
                      ¿Ya tenés una cuenta?{" "}
                      <Link href="/login" className="underline hover:text-primary">
                        Iniciar sesión
                      </Link>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center min-h-screen text-white text-center bg-hero bg-cover">Cargando...</div>}>
      <RegisterForm />
    </Suspense>
  );
}
