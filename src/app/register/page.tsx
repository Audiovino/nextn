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
import { useSimpleAuth } from "@/hooks/useSimpleAuth";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { checkEncargadoByWhatsapp } from "@/ai/flows/checkEncargadoByWhatsapp";
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";


function RegisterForm() {
    const router = useRouter();
    const { toast } = useToast();
    const { signUpWithEmail, loginWithGoogle, isAuthenticating } = useSimpleAuth();
    const searchParams = useSearchParams();

    const initialRole = searchParams.get('role') === 'encargado' ? 'encargado' : 'asesor';
    const [role, setRole] = useState(initialRole);
    
    // Form states
    const [asesorEmail, setAsesorEmail] = useState('');
    const [asesorPassword, setAsesorPassword] = useState('');
    const [asesorAgency, setAsesorAgency] = useState('');
    const [asesorTos, setAsesorTos] = useState(false);

    // Encargado specific states
    const [encargadoName, setEncargadoName] = useState('');
    const [encargadoBuildingAddress, setEncargadoBuildingAddress] = useState('');
    const [encargadoWhatsapp, setEncargadoWhatsapp] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isRegisterModalOpen, setRegisterModalOpen] = useState(false);
    
    const handleGoogleSignInEncargado = async () => {
        setIsSubmitting(true);
        try {
            const onboardingData = {
                name: encargadoName,
                address: encargadoBuildingAddress,
                whatsapp: encargadoWhatsapp,
            };
            
            const { exists } = await checkEncargadoByWhatsapp({ whatsapp: encargadoWhatsapp });

            if (exists) {
                 toast({
                    title: "Cuenta existente",
                    description: "Ya tenés una cuenta. Iniciando sesión...",
                });
            } else {
                 toast({
                    title: "¡Último paso!",
                    description: "Completá el registro con tu cuenta de Google.",
                });
                localStorage.setItem('onboardingData', JSON.stringify(onboardingData));
            }
            
            setRegisterModalOpen(false);
            await loginWithGoogle('encargado');
            
        } catch (error: any) {
            console.error("❌ Error en Google Sign In (Encargado):", error);
            if (error.code === 'auth/popup-closed-by-user' || error.code === 'auth/cancelled-popup-request') {
                console.log("El usuario cerró la ventana de login.");
                setIsSubmitting(false);
                return;
            }
            localStorage.removeItem("onboardingData");
            toast({
                variant: "destructive",
                title: "Error de autenticación",
                description: "No se pudo iniciar sesión con Google. Por favor, intentá de nuevo.",
            });
        } finally {
            setIsSubmitting(false);
        }
    };
    
    const handleGoogleSignInAsesor = async () => {
        try {
            await loginWithGoogle('asesor');
        } catch (error: any) {
             if (error.code === 'auth/popup-closed-by-user' || error.code === 'auth/cancelled-popup-request') {
                console.log("El usuario cerró la ventana de login.");
                return;
            }
            console.error("Error en Google Sign In (Asesor):", error);
            toast({
                variant: "destructive",
                title: "Error de autenticación",
                description: "No se pudo iniciar sesión con Google. Por favor, intentá de nuevo.",
            });
        }
    };


    const handleEncargadoFirstTimeSubmit = async () => {
        if (!encargadoName || !encargadoBuildingAddress || !encargadoWhatsapp) {
            toast({
                variant: "destructive",
                title: "Campos incompletos",
                description: "Por favor, completa todos los datos para registrarte."
            });
            return;
        }
        await handleGoogleSignInEncargado();
    };


    const handleAsesorSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        
        try {
            await signUpWithEmail(asesorEmail, asesorPassword);
        } catch (error: any) {
            let description = "No se pudo crear la cuenta. Por favor, intentá de nuevo.";
            if(error.code === 'auth/email-already-in-use') {
                description = "Este email ya está registrado. Por favor, inicia sesión.";
            } else if (error.code === 'auth/weak-password') {
                description = "La contraseña es muy débil. Debe tener al menos 6 caracteres."
            }
            toast({
                variant: "destructive",
                title: "Error en el registro",
                description: description,
            });
        }
    }
    
    const isAsesorFormValid = asesorEmail && asesorPassword && asesorAgency && asesorTos;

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
                        
                        {/* Asesor Panel */}
                        <TabsContent value="asesor">
                             <form onSubmit={handleAsesorSubmit} className="space-y-4 pt-4">
                                <div className="grid gap-2">
                                    <Label htmlFor="email-asesor" className="text-slate-100">Email</Label>
                                    <Input id="email-asesor" type="email" placeholder="tu@email.com" required className="bg-slate-800/50 border-slate-600 text-white placeholder:text-slate-300" value={asesorEmail} onChange={e => setAsesorEmail(e.target.value)} />
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="password-asesor" className="text-slate-100">Contraseña</Label>
                                    <Input id="password-asesor" type="password" required className="bg-slate-800/50 border-slate-600 text-white" value={asesorPassword} onChange={e => setAsesorPassword(e.target.value)}/>
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="agency" className="text-slate-100">Inmobiliaria / Red Asociada</Label>
                                    <Input id="agency" placeholder="Ej: MegaCasas S.A." required className="bg-slate-800/50 border-slate-600 text-white placeholder:text-slate-300" value={asesorAgency} onChange={e => setAsesorAgency(e.target.value)} />
                                </div>
                                <div className="items-top flex space-x-2">
                                    <Checkbox id="tos-asesor" required checked={asesorTos} onCheckedChange={checked => setAsesorTos(Boolean(checked))} />
                                    <Label htmlFor="tos-asesor" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 text-slate-100">
                                      Acepto los <Link href="/legal" className="underline hover:text-primary">términos y condiciones</Link>.
                                    </Label>
                                </div>
                                <Button type="submit" className="w-full bg-primary hover:bg-primary/90 text-primary-foreground" disabled={isAuthenticating || !isAsesorFormValid}>Crear cuenta de Asesor</Button>
                                
                                <div className="relative">
                                    <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-slate-700" /></div>
                                    <div className="relative flex justify-center text-xs uppercase"><span className="bg-card px-2 text-slate-400 backdrop-blur-sm">O</span></div>
                                </div>
                                
                                <Button 
                                    type="button"
                                    variant="outline" 
                                    className="w-full py-2.5 text-sm bg-white/10 border-white/30 text-white hover:bg-white/20 font-bold" 
                                    onClick={handleGoogleSignInAsesor}
                                    disabled={isAuthenticating}
                                >
                                    ¿Ya tenés cuenta? Ingresá con Google
                                </Button>
                            </form>
                        </TabsContent>

                        {/* Encargado Panel */}
                        <TabsContent value="encargado">
                            <div className="text-center space-y-4 pt-4">
                                <Alert className="text-left">
                                  <Info className="h-4 w-4" />
                                  <AlertTitle>Registro Simplificado</AlertTitle>
                                  <AlertDescription>
                                    Para los encargados, el registro e inicio de sesión es únicamente a través de Google. Esto mantiene tu cuenta segura y simple.
                                  </AlertDescription>
                                </Alert>
                                <Dialog open={isRegisterModalOpen} onOpenChange={setRegisterModalOpen}>
                                    <DialogTrigger asChild>
                                         <Button className="w-full py-6 text-base bg-primary hover:bg-primary/90 text-primary-foreground">
                                            Registrarse / Ingresar con Google
                                        </Button>
                                    </DialogTrigger>
                                    <DialogContent className="text-white">
                                        <DialogHeader>
                                        <DialogTitle>Registro de Encargado</DialogTitle>
                                        <DialogDescription className="text-slate-400">
                                            Ingresá tus datos para crear tu perfil o iniciar sesión.
                                        </DialogDescription>
                                        </DialogHeader>
                                        <div className="grid gap-4 py-4">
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
                                        <DialogFooter>
                                        <Button onClick={handleEncargadoFirstTimeSubmit} disabled={isSubmitting}>
                                            {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin"/> : "Continuar con Google"}
                                        </Button>
                                        </DialogFooter>
                                    </DialogContent>
                                </Dialog>
                            </div>
                        </TabsContent>
                    </Tabs>
                </CardContent>
            </Card>
        </div>
    );
}


function RegisterPageContent() {
    return <RegisterForm />;
}


export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center min-h-screen text-white text-center">Cargando...</div>}>
      <RegisterPageContent />
    </Suspense>
  );
}
