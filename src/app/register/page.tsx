
"use client";

import Link from "next/link"
import Image from "next/image"
import { useRouter, useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { Home, Loader2 } from "lucide-react";
import React, { Suspense, useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/context/AuthContext";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { checkEncargadoByWhatsapp } from "@/ai/flows/checkEncargadoByWhatsapp";


function RegisterForm() {
    const router = useRouter();
    const { toast } = useToast();
    const { signUpWithEmail, signInWithGoogle, isAuthenticating, completeOnboarding } = useAuth();
    const searchParams = useSearchParams();

    const initialRole = searchParams.get('role') === 'encargado' ? 'encargado' : 'asesor';
    const [role, setRole] = useState(initialRole);
    
    // Form states
    const [asesorEmail, setAsesorEmail] = useState('');
    const [asesorPassword, setAsesorPassword] = useState('');
    const [asesorAgency, setAsesorAgency] = useState('');
    const [asesorTos, setAsesorTos] = useState(false);

    const [encargadoEmail, setEncargadoEmail] = useState('');
    const [encargadoPassword, setEncargadoPassword] = useState('');
    const [encargadoName, setEncargadoName] = useState('');
    const [encargadoBuildingAddress, setEncargadoBuildingAddress] = useState('');
    const [encargadoWhatsapp, setEncargadoWhatsapp] = useState('');
    const [encargadoTos, setEncargadoTos] = useState(false);

    const [isVerifyingWhatsapp, setIsVerifyingWhatsapp] = useState(false);
    const [isWhatsappVerified, setIsWhatsappVerified] = useState(false);


    const handleVerifyWhatsapp = async () => {
        if (!encargadoWhatsapp.trim()) {
            toast({
                variant: "destructive",
                title: "Error",
                description: "Por favor, ingresá un número de WhatsApp."
            });
            return;
        }

        setIsVerifyingWhatsapp(true);
        try {
            const { exists } = await checkEncargadoByWhatsapp({ whatsapp: encargadoWhatsapp });
            if (exists) {
                toast({
                    variant: "destructive",
                    title: "Usuario ya registrado",
                    description: "Ya existe una cuenta con este número de WhatsApp. Por favor, iniciá sesión.",
                });
                setIsWhatsappVerified(false);
            } else {
                 toast({
                    title: "¡WhatsApp verificado!",
                    description: "Podés continuar con el registro.",
                });
                setIsWhatsappVerified(true);
            }
        } catch (error) {
             toast({
                variant: "destructive",
                title: "Error de verificación",
                description: "No se pudo verificar el número. Intentá de nuevo.",
            });
        } finally {
            setIsVerifyingWhatsapp(false);
        }
    };


    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        
        const email = role === 'asesor' ? asesorEmail : encargadoEmail;
        const password = role === 'asesor' ? asesorPassword : encargadoPassword;
        
        localStorage.setItem('userRole', role);
        
        try {
            const userCredential = await signUpWithEmail(email, password);
            
            if (role === 'encargado') {
                await completeOnboarding({ 
                    name: encargadoName, 
                    buildingAddress: encargadoBuildingAddress, 
                    whatsapp: encargadoWhatsapp 
                });
            }

            toast({
                title: "¡Registro exitoso!",
                description: "Ahora serás redirigido.",
            });
            
            const redirectPath = role === 'encargado' ? '/dashboard/manager' : '/dashboard';
            router.push(redirectPath);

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

    const handleGoogleSignIn = async () => {
        try {
            const result = await signInWithGoogle(
              role as 'asesor' | 'encargado', 
              role === 'encargado' ? { 
                name: encargadoName, 
                buildingAddress: encargadoBuildingAddress, 
                whatsapp: encargadoWhatsapp 
              } : undefined
            );

            toast({
                title: "¡Registro/Login exitoso!",
                description: "Bienvenido/a a EncaProp.",
            });
            
            const redirectPath = role === 'encargado' ? '/dashboard/manager' : '/dashboard';
            router.push(redirectPath);
            
        } catch (error) {
            toast({
                variant: "destructive",
                title: "Error de autenticación",
                description: "No se pudo registrar/ingresar con Google. Por favor, intentá de nuevo.",
            });
        }
    };
    
    const isEncargadoFormValid = encargadoEmail && encargadoPassword && encargadoName && encargadoBuildingAddress && encargadoWhatsapp && encargadoTos && isWhatsappVerified;
    const isEncargadoGoogleFormValid = encargadoName && encargadoBuildingAddress && encargadoWhatsapp && encargadoTos && isWhatsappVerified;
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
                        <TabsContent value="asesor">
                             <form onSubmit={handleSubmit} className="space-y-4 pt-4">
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
                            </form>
                        </TabsContent>
                        <TabsContent value="encargado">
                            <div className="space-y-4 pt-4">
                                 <div className="grid gap-2">
                                    <Label htmlFor="whatsapp-encargado" className="text-slate-100">WhatsApp</Label>
                                    <div className="flex gap-2">
                                        <Input 
                                            id="whatsapp-encargado" 
                                            type="tel" 
                                            placeholder="+54 9 11 1234-5678" 
                                            required 
                                            autoComplete="tel"
                                            className="bg-slate-800/50 border-slate-600 text-white placeholder:text-slate-300" value={encargadoWhatsapp} onChange={e => setEncargadoWhatsapp(e.target.value)} disabled={isWhatsappVerified} />
                                        <Button onClick={handleVerifyWhatsapp} disabled={isVerifyingWhatsapp || isWhatsappVerified}>
                                            {isVerifyingWhatsapp ? <Loader2 className="h-4 w-4 animate-spin"/> : (isWhatsappVerified ? "Verificado" : "Verificar")}
                                        </Button>
                                    </div>
                                    <p className="text-xs text-slate-400">Usaremos tu WhatsApp para verificar si ya tenés cuenta.</p>
                                </div>
                                {isWhatsappVerified && (
                                     <form onSubmit={handleSubmit} className="space-y-4 pt-4">
                                        <div className="grid gap-2">
                                            <Label htmlFor="name-encargado" className="text-slate-100">Nombre Completo</Label>
                                            <Input id="name-encargado" type="text" placeholder="Ej: Juan Pérez" required className="bg-slate-800/50 border-slate-600 text-white placeholder:text-slate-300" value={encargadoName} onChange={e => setEncargadoName(e.target.value)} />
                                        </div>
                                        <div className="grid gap-2">
                                            <Label htmlFor="address-encargado" className="text-slate-100">Dirección del Edificio</Label>
                                            <Input id="address-encargado" type="text" placeholder="Ej: Av. Corrientes 1234, CABA" required className="bg-slate-800/50 border-slate-600 text-white placeholder:text-slate-300" value={encargadoBuildingAddress} onChange={e => setEncargadoBuildingAddress(e.target.value)} />
                                        </div>
                                        <div className="grid gap-2">
                                            <Label htmlFor="email-encargado" className="text-slate-100">Email</Label>
                                            <Input id="email-encargado" type="email" placeholder="tu@email.com" required className="bg-slate-800/50 border-slate-600 text-white placeholder:text-slate-300" value={encargadoEmail} onChange={e => setEncargadoEmail(e.target.value)} />
                                        </div>
                                        <div className="grid gap-2">
                                            <Label htmlFor="password-encargado" className="text-slate-100">Contraseña</Label>
                                            <Input id="password-encargado" type="password" required className="bg-slate-800/50 border-slate-600 text-white" value={encargadoPassword} onChange={e => setEncargadoPassword(e.target.value)} />
                                        </div>
                                        <div className="items-top flex space-x-2">
                                            <Checkbox id="tos-encargado" required checked={encargadoTos} onCheckedChange={checked => setEncargadoTos(Boolean(checked))} />
                                            <Label htmlFor="tos-encargado" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 text-slate-100">
                                            Acepto los <Link href="/legal" className="underline hover:text-primary">términos y condiciones</Link>.
                                            </Label>
                                        </div>
                                        <Button type="submit" className="w-full bg-primary hover:bg-primary/90 text-primary-foreground" disabled={isAuthenticating || !isEncargadoFormValid}>Crear cuenta de Encargado</Button>
                                    
                                         <div className="relative my-4">
                                            <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-slate-700" /></div>
                                            <div className="relative flex justify-center text-xs uppercase"><span className="bg-card px-2 text-slate-400 backdrop-blur-sm">O</span></div>
                                        </div>

                                        <Button variant="outline" className="w-full text-white bg-white/10 hover:bg-white/20 border-white/20" onClick={handleGoogleSignIn} disabled={isAuthenticating || !isEncargadoGoogleFormValid}>
                                            <svg className="mr-2 h-4 w-4" aria-hidden="true" focusable="false" data-prefix="fab" data-icon="google" role="img" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 488 512"><path fill="currentColor" d="M488 261.8C488 403.3 391.1 504 248 504 110.8 504 0 393.2 0 256S110.8 8 248 8c66.8 0 126 21.2 177.2 56.4L351.3 128C322.7 100.2 288.7 84 248 84c-80.9 0-146.5 65.5-146.5 146.5S167.1 397.4 248 397.4c84.3 0 117.8-65.2 122.9-97.4H248v-83.8h236.1c2.3 12.7 3.9 26.9 3.9 41.4z"></path></svg>
                                            Registrarse con Google
                                        </Button>
                                    </form>
                                )}
                            </div>
                        </TabsContent>
                    </Tabs>
                    <div className="mt-6 text-center">
                        <p className="text-base text-slate-200">
                            ¿Ya tenés una cuenta?{" "}
                            <Link href="/login" className="font-bold text-white underline hover:text-primary transition-colors">
                                Ingresá acá
                            </Link>
                        </p>
                    </div>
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
