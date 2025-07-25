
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

async function signInWithGoogle() {
  // TODO: Implement Firebase Google Sign-In
  console.log("Signing in with Google...");
  // Simulate successful sign-in for now
  return { success: true };
}


export default function RegisterPage() {
  const router = useRouter();
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast({
      title: "¡Registro exitoso!",
      description: "Ahora podés ingresar con tu cuenta.",
    });
    router.push("/login");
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
    <div className="flex items-center justify-center min-h-screen p-4 bg-transparent text-white">
       <div className="absolute top-4 left-4">
          <Link href="/" className="flex items-center gap-2 group text-white hover:text-accent transition-colors">
              <Home className="h-7 w-7" />
              <span className="sr-only">Volver al inicio</span>
          </Link>
      </div>
      <Card className="mx-auto max-w-md w-full z-10 bg-slate-900/80 backdrop-blur-sm border-slate-700/50">
        <CardHeader>
           <div className="flex justify-center items-center mb-4">
            <Link href="/" className="flex items-center gap-2 group">
                 <Image
                    src="https://archive.org/download/captura-de-pantalla-2025-07-23-150113/Captura%20de%20pantalla%202025-07-23%20150113.png"
                    alt="EncaProp Logo"
                    width={128}
                    height={40}
                    className="h-10 w-32 object-contain"
                  />
            </Link>
          </div>
          <CardTitle className="text-2xl text-center">Crear una cuenta</CardTitle>
          <CardDescription className="text-center">
            Elegí tu rol para comenzar a conectar.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="asesor" className="w-full">
            <TabsList className="grid w-full grid-cols-2 bg-slate-800">
              <TabsTrigger value="asesor">Soy Asesor</TabsTrigger>
              <TabsTrigger value="encargado">Soy Encargado</TabsTrigger>
            </TabsList>
            <form onSubmit={handleSubmit}>
              <TabsContent value="asesor">
                <div className="grid gap-4 mt-4">
                  <div className="grid gap-2">
                    <Label htmlFor="email-asesor">Email</Label>
                    <Input id="email-asesor" type="email" placeholder="tu@email.com" required className="bg-slate-800 border-slate-700 focus:ring-accent" />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="password-asesor">Contraseña</Label>
                    <Input id="password-asesor" type="password" required className="bg-slate-800 border-slate-700 focus:ring-accent"/>
                     <p className="text-xs text-muted-foreground">Mínimo 8 caracteres, 1 número y 1 símbolo.</p>
                  </div>
                   <div className="grid gap-2">
                    <Label htmlFor="agency">Inmobiliaria / Red Asociada</Label>
                    <Input id="agency" placeholder="Ej: MegaCasas S.A." required className="bg-slate-800 border-slate-700 focus:ring-accent"/>
                  </div>
                  <div className="items-top flex space-x-2 mt-2">
                    <Checkbox id="tos-asesor" required />
                    <div className="grid gap-1.5 leading-none">
                      <label
                        htmlFor="tos-asesor"
                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                      >
                        Acepto los <Link href="/legal" className="underline hover:text-accent">términos y condiciones</Link>.
                      </label>
                    </div>
                  </div>
                   <div className="items-top flex space-x-2 mt-2">
                    <Checkbox id="tos-asesor-profesional" required />
                    <div className="grid gap-1.5 leading-none">
                      <label
                        htmlFor="tos-asesor-profesional"
                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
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
                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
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
                    <Label htmlFor="email-encargado">Email</Label>
                    <Input id="email-encargado" type="email" placeholder="tu@email.com" required className="bg-slate-800 border-slate-700 focus:ring-accent"/>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="password-encargado">Contraseña</Label>
                    <Input id="password-encargado" type="password" required className="bg-slate-800 border-slate-700 focus:ring-accent"/>
                     <p className="text-xs text-muted-foreground">Mínimo 8 caracteres, 1 número y 1 símbolo.</p>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="unit-encargado">Unidad (opcional)</Label>
                    <Select>
                        <SelectTrigger id="unit-encargado" className="bg-slate-800 border-slate-700 focus:ring-accent">
                            <SelectValue placeholder="Seleccionar planta" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="piso-bajo">Piso bajo</SelectItem>
                            <SelectItem value="piso-medio">Piso medio</SelectItem>
                            <SelectItem value="piso-alto">Piso alto</SelectItem>
                        </SelectContent>
                    </Select>
                     <p className="text-xs text-muted-foreground">No necesitás el número exacto; con el edificio y la planta es suficiente. Nadie verá el dato completo.</p>
                  </div>
                   <div className="items-top flex space-x-2 mt-2">
                    <Checkbox id="tos-encargado" required />
                    <div className="grid gap-1.5 leading-none">
                      <label
                        htmlFor="tos-encargado"
                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                      >
                         Acepto los <Link href="/legal" className="underline hover:text-accent">términos y condiciones</Link>.
                      </label>
                    </div>
                  </div>
                     <div className="items-top flex space-x-2 mt-2">
                        <Checkbox id="tos-encargado-directorio" required />
                        <div className="grid gap-1.5 leading-none">
                            <label
                            htmlFor="tos-encargado-directorio"
                            className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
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
                            className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                            >
                                Acepto recibir mensajes comerciales de EncaProp.
                            </label>
                        </div>
                    </div>
                </div>
              </TabsContent>
               <div className="mt-6 text-center">
                  <Button type="submit" className="w-full bg-accent hover:bg-accent/90 text-accent-foreground">Crear cuenta</Button>
                  <p className="text-xs text-muted-foreground mt-2">Empieza tu prueba gratuita de 7 días – sin tarjeta.</p>
               </div>
            </form>
          </Tabs>
           <div className="relative my-4">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-slate-700" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-slate-900 px-2 text-muted-foreground">
                  O REGISTRARSE CON
                </span>
              </div>
            </div>
             <Button variant="outline" className="w-full hover:bg-slate-800" onClick={handleGoogleSignIn}>
                <svg className="mr-2 h-4 w-4" aria-hidden="true" focusable="false" data-prefix="fab" data-icon="google" role="img" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 488 512"><path fill="currentColor" d="M488 261.8C488 403.3 391.1 504 248 504 110.8 504 0 393.2 0 256S110.8 8 248 8c66.8 0 126 21.2 177.2 56.4L351.3 128C322.7 100.2 288.7 84 248 84c-80.9 0-146.5 65.5-146.5 146.5S167.1 397.4 248 397.4c84.3 0 117.8-65.2 122.9-97.4H248v-83.8h236.1c2.3 12.7 3.9 26.9 3.9 41.4z"></path></svg>
              Registrarse con Google
            </Button>
          <div className="mt-4 text-center text-sm">
            ¿Ya tenés una cuenta?{" "}
            <Link href="/login" className="underline hover:text-accent">
              Ingresar
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
