"use client";

import Link from "next/link"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Checkbox } from "@/components/ui/checkbox"
import { Home } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import React from "react";

async function signInWithGoogle() {
  // TODO: Implement Firebase Google Sign-In
  console.log("Signing in with Google...");
  // Simulate successful sign-in for now
  return { success: true };
}


export default function RegisterPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [selectedRole, setSelectedRole] = React.useState("asesor");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast({
      title: "¡Registro exitoso!",
      description: "Ahora podés ingresar con tu cuenta.",
    });
    router.push(`/login?role=${selectedRole}`);
  }

  const handleGoogleSignIn = async () => {
    const result = await signInWithGoogle();
    if (result.success) {
       toast({
        title: "¡Registro exitoso!",
        description: "Bienvenido/a a EncaProp. Ya estás listo/a para conectar.",
      });
      router.push("/dashboard");
    } else {
      toast({
        variant: "destructive",
        title: "Error de autenticación",
        description: "No se pudo registrar con Google. Por favor, intentá de nuevo.",
      });
    }
  };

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
          <CardTitle className="text-2xl text-center text-white">Crear una cuenta</CardTitle>
          <CardDescription className="text-center text-slate-200">
            Elegí tu rol para comenzar a conectar.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="asesor" className="w-full" onValueChange={setSelectedRole}>
            <TabsList className="grid w-full grid-cols-2 bg-slate-800/50 border-slate-700 text-slate-300">
              <TabsTrigger value="asesor" className="data-[state=active]:bg-slate-700/50 data-[state=active]:text-white">Soy Asesor</TabsTrigger>
              <TabsTrigger value="encargado" className="data-[state=active]:bg-slate-700/50 data-[state=active]:text-white">Soy Encargado</TabsTrigger>
            </TabsList>
            <form onSubmit={handleSubmit}>
              <TabsContent value="asesor">
                <div className="grid gap-4 mt-4">
                  <div className="grid gap-2">
                    <Label htmlFor="email-asesor" className="text-slate-100">Email</Label>
                    <Input id="email-asesor" type="email" placeholder="tu@email.com" required className="bg-slate-800/50 border-slate-600 text-white placeholder:text-slate-300" />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="password-asesor" className="text-slate-100">Contraseña</Label>
                    <Input id="password-asesor" type="password" required className="bg-slate-800/50 border-slate-600 text-white"/>
                     <p className="text-xs text-slate-300">Mínimo 8 caracteres, 1 número y 1 símbolo.</p>
                  </div>
                   <div className="grid gap-2">
                    <Label htmlFor="agency" className="text-slate-100">Inmobiliaria / Red Asociada</Label>
                    <Input id="agency" placeholder="Ej: MegaCasas S.A." required className="bg-slate-800/50 border-slate-600 text-white placeholder:text-slate-300"/>
                  </div>
                  <div className="items-top flex space-x-2 mt-2">
                    <Checkbox id="tos-asesor" required />
                    <div className="grid gap-1.5 leading-none">
                      <label
                        htmlFor="tos-asesor"
                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 text-slate-100"
                      >
                        Acepto los <Link href="/legal" className="underline hover:text-primary">términos y condiciones</Link>.
                      </label>
                    </div>
                  </div>
                   <div className="items-top flex space-x-2 mt-2">
                    <Checkbox id="tos-asesor-profesional" required />
                    <div className="grid gap-1.5 leading-none">
                      <label
                        htmlFor="tos-asesor-profesional"
                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 text-slate-100"
                      >
                        Confirmo que cada operación será cerrada por un profesional matriculado.
                      </label>
                    </div>
                  </div>
                   <div className="items-top flex space-x-2 mt-2">
                    <Checkbox id="tos-asesor-communications" required />
                    <div className="grid gap-1.5 leading-none">
                      <label
                        htmlFor="tos-asesor-communications"
                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 text-slate-100"
                      >
                         Acepto recibir mensajes comerciales de EncaProp.
                      </label>
                    </div>
                  </div>
                </div>
              </TabsContent>
              <TabsContent value="encargado">
                 <div className="grid gap-4 mt-4">
                  <div className="grid gap-2">
                    <Label htmlFor="email-encargado" className="text-slate-100">Email</Label>
                    <Input id="email-encargado" type="email" placeholder="tu@email.com" required className="bg-slate-800/50 border-slate-600 text-white placeholder:text-slate-300"/>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="password-encargado" className="text-slate-100">Contraseña</Label>
                    <Input id="password-encargado" type="password" required className="bg-slate-800/50 border-slate-600 text-white"/>
                     <p className="text-xs text-slate-300">Mínimo 8 caracteres, 1 número y 1 símbolo.</p>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="unit-encargado" className="text-slate-100">Unidad (opcional)</Label>
                    <Select>
                        <SelectTrigger id="unit-encargado" className="bg-slate-800/50 border-slate-600 text-white placeholder:text-slate-400">
                            <SelectValue placeholder="Seleccionar planta" />
                        </SelectTrigger>
                        <SelectContent className="bg-slate-900 border-slate-700 text-white">
                            <SelectItem value="piso-bajo">Piso bajo</SelectItem>
                            <SelectItem value="piso-medio">Piso medio</SelectItem>
                            <SelectItem value="piso-alto">Piso alto</SelectItem>
                        </SelectContent>
                    </Select>
                     <p className="text-xs text-slate-300">No necesitás el número exacto; con el edificio y la planta es suficiente. Nadie verá el dato completo.</p>
                  </div>
                   <div className="items-top flex space-x-2 mt-2">
                    <Checkbox id="tos-encargado" required />
                    <div className="grid gap-1.5 leading-none">
                      <label
                        htmlFor="tos-encargado"
                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 text-slate-100"
                      >
                         Acepto los <Link href="/legal" className="underline hover:text-primary">términos y condiciones</Link>.
                      </label>
                    </div>
                  </div>
                     <div className="items-top flex space-x-2 mt-2">
                        <Checkbox id="tos-encargado-directorio" required />
                        <div className="grid gap-1.5 leading-none">
                            <label
                            htmlFor="tos-encargado-directorio"
                            className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 text-slate-100"
                            >
                                Entiendo que esta plataforma es solo un directorio de contactos.
                            </label>
                        </div>
                    </div>
                     <div className="items-top flex space-x-2 mt-2">
                        <Checkbox id="tos-encargado-communications" required />
                        <div className="grid gap-1.5 leading-none">
                            <label
                            htmlFor="tos-encargado-communications"
                            className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 text-slate-100"
                            >
                                Acepto recibir mensajes comerciales de EncaProp.
                            </label>
                        </div>
                    </div>
                </div>
              </TabsContent>
               <div className="mt-6 text-center">
                  <Button type="submit" className="w-full bg-primary hover:bg-primary/90 text-primary-foreground">Crear cuenta</Button>
                  <p className="text-xs text-slate-400 mt-2">Empieza tu prueba gratuita de 7 días – sin tarjeta.</p>
               </div>
            </form>
          </Tabs>
           <div className="relative my-4">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-slate-700" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-slate-900/50 px-2 text-slate-400 backdrop-blur-sm">
                  O REGISTRARSE CON
                </span>
              </div>
            </div>
             <Button variant="outline" className="w-full text-white bg-white/10 hover:bg-white/20 border-white/20" onClick={handleGoogleSignIn}>
                <svg className="mr-2 h-4 w-4" aria-hidden="true" focusable="false" data-prefix="fab" data-icon="google" role="img" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 488 512"><path fill="currentColor" d="M488 261.8C488 403.3 391.1 504 248 504 110.8 504 0 393.2 0 256S110.8 8 248 8c66.8 0 126 21.2 177.2 56.4L351.3 128C322.7 100.2 288.7 84 248 84c-80.9 0-146.5 65.5-146.5 146.5S167.1 397.4 248 397.4c84.3 0 117.8-65.2 122.9-97.4H248v-83.8h236.1c2.3 12.7 3.9 26.9 3.9 41.4z"></path></svg>
              Registrarse con Google
            </Button>
          <div className="mt-4 text-center text-sm text-slate-300">
            ¿Ya tenés una cuenta?{" "}
            <Link href="/login" className="underline hover:text-primary">
              Ingresar
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
