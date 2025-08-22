
"use client";

import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";

const welcomeSchema = z.object({
  name: z.string().min(2, { message: "El nombre debe tener al menos 2 caracteres." }),
  buildingAddress: z.string().min(5, { message: "La dirección debe tener al menos 5 caracteres." }),
  whatsapp: z.string().regex(/^[0-9+ ]{8,15}$/, { message: "Por favor, introduce un número de WhatsApp válido." }),
});

export default function WelcomeEncargadoPage() {
  const { user, loading, userRole, completeOnboarding, isAuthenticating } = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  const form = useForm<z.infer<typeof welcomeSchema>>({
    resolver: zodResolver(welcomeSchema),
    defaultValues: {
      name: "",
      buildingAddress: "",
      whatsapp: "",
    },
  });

  useEffect(() => {
    // Redirigir si el usuario no es un encargado, o si ya completó el onboarding
    if (!loading && user) {
      if (userRole !== 'encargado') {
        router.push('/dashboard');
      }
    } else if (!loading && !user) {
        router.push('/login');
    }
  }, [user, loading, userRole, router]);
  
  const onSubmit = async (values: z.infer<typeof welcomeSchema>) => {
    try {
      await completeOnboarding(values);
      toast({
        title: "¡Información guardada!",
        description: "Gracias por completar tu perfil. Ya puedes acceder a tu panel.",
      });
      router.push('/dashboard/manager');
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "No se pudo guardar la información. Intenta de nuevo.",
      });
    }
  };
  
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-hero bg-cover bg-center">
        <Loader2 className="h-12 w-12 animate-spin text-white" />
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center min-h-screen p-4 bg-hero bg-cover bg-center bg-no-repeat bg-fixed text-white">
      <Card className="mx-auto max-w-md w-full z-10 bg-black/20 backdrop-blur-sm border border-white/10 text-white">
        <CardHeader>
          <CardTitle className="text-2xl text-center text-white">
            ¡Bienvenido/a a EncaProp!
          </CardTitle>
          <CardDescription className="text-center text-slate-200">
            Solo un paso más. Necesitamos algunos datos para completar tu perfil de encargado.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nombre Completo</FormLabel>
                    <FormControl>
                      <Input placeholder="Ej: Juan Pérez" {...field} className="bg-slate-800/50 border-slate-600" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="buildingAddress"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Dirección del Edificio</FormLabel>
                    <FormControl>
                      <Input placeholder="Ej: Av. Corrientes 1234, CABA" {...field} className="bg-slate-800/50 border-slate-600" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="whatsapp"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Número de WhatsApp</FormLabel>
                    <FormControl>
                      <Input type="tel" placeholder="+54 9 11 1234-5678" {...field} className="bg-slate-800/50 border-slate-600" />
                    </FormControl>
                     <FormDescription className="text-xs text-slate-400">
                        Solo se compartirá si tú lo decides en un chat.
                     </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full bg-primary hover:bg-primary/90 text-primary-foreground" disabled={form.formState.isSubmitting}>
                 {form.formState.isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Completar y Acceder al Panel
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
