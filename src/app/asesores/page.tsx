
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { onAuthStateChanged, signOut, User as FirebaseUser } from 'firebase/auth';
import { auth } from '@/lib/firebase';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Loader2, LogOut, User, Building, MessageSquare, Search } from "lucide-react";
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

// Schema para la nueva alerta de búsqueda
const searchAlertSchema = z.object({
  searchType: z.string().min(1, "El tipo de búsqueda es requerido."),
  location: z.string().min(3, "La ubicación debe tener al menos 3 caracteres."),
  details: z.string().optional(),
});

function CreateSearchAlertDialog({ onAlertCreated }: { onAlertCreated: (alert: any) => void }) {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const form = useForm<z.infer<typeof searchAlertSchema>>({
    resolver: zodResolver(searchAlertSchema),
    defaultValues: {
      searchType: "",
      location: "",
      details: "",
    },
  });

  async function onSubmit(values: z.infer<typeof searchAlertSchema>) {
    setIsSubmitting(true);
    // Simular una acción asíncrona
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const newAlert = {
        id: Math.random(),
        type: 'Búsqueda',
        text: `Busco ${values.searchType} en ${values.location}. ${values.details || ''}`,
        location: values.location,
        user: 'Asesor Actual' // En una app real, usar el nombre del usuario
    };

    onAlertCreated(newAlert);
    setIsSubmitting(false);
    setOpen(false);
    form.reset();
    toast({
      title: "¡Éxito!",
      description: "Tu alerta de búsqueda ha sido publicada.",
    });
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
          <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white">
              <Search className="mr-2 h-4 w-4" /> Crear Alerta de Búsqueda
          </Button>
      </DialogTrigger>
      <DialogContent>
          <DialogHeader>
              <DialogTitle>Crear Alerta de Búsqueda</DialogTitle>
              <DialogDescription>
                  Publicá qué tipo de propiedad o cliente estás buscando. Otros usuarios verán tu alerta.
              </DialogDescription>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="searchType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tipo de Búsqueda</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="Ej: Comprador para 2 ambientes" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
               <FormField
                control={form.control}
                name="location"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Zona / Barrio</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="Ej: Caballito, cerca de Av. Rivadavia" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="details"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Detalles Adicionales (Opcional)</FormLabel>
                    <FormControl>
                      <Textarea placeholder="Ej: Con balcón, piso alto, presupuesto hasta..." {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <DialogFooter>
                  <Button type="submit" className="w-full bg-primary hover:bg-primary/90 text-primary-foreground" disabled={isSubmitting}>
                    {isSubmitting ? "Publicando..." : "Publicar Alerta"}
                  </Button>
              </DialogFooter>
            </form>
          </Form>
      </DialogContent>
    </Dialog>
  );
}


export default function AsesoresDashboard() {
    const router = useRouter();
    const [user, setUser] = useState<FirebaseUser | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
            if (currentUser) {
                setUser(currentUser);
            }
            // The layout handles redirection if not logged in.
            setLoading(false);
        });
        return () => unsubscribe();
    }, []);

    const handleLogout = async () => {
        try {
            await signOut(auth);
            localStorage.removeItem('userRole');
            router.push('/login');
        } catch (error) {
            console.error('Error al cerrar sesión:', error);
        }
    };
    
    const handleAlertCreated = (alert: any) => {
        // En una app real, guardaríamos esta alerta en la DB.
        // Por ahora, solo redirigimos a la página de avisos.
        console.log("Nueva alerta creada:", alert);
        router.push('/dashboard/notices');
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-gray-50">
                <Loader2 className="h-8 w-8 animate-spin text-gray-800" />
                <span className="ml-2 text-gray-800">Verificando...</span>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 p-6 text-gray-900">
            <div className="max-w-6xl mx-auto">
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h1 className="text-4xl font-bold">
                            Panel de Asesor
                        </h1>
                        <p className="text-gray-600 mt-1">
                            Bienvenido/a, {user?.displayName || user?.email}
                        </p>
                    </div>
                    <Button 
                        variant="outline" 
                        onClick={handleLogout}
                        className="flex items-center gap-2 bg-gray-800 text-white hover:bg-gray-700 border-gray-700"
                    >
                        <LogOut className="h-4 w-4" />
                        Cerrar Sesión
                    </Button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <Card className="bg-gray-900 text-white border-gray-800">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <User className="h-5 w-5" />
                                Mi Perfil
                            </CardTitle>
                            <CardDescription className="text-gray-400">
                                Gestiona tu información personal.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Button asChild className="w-full bg-blue-600 hover:bg-blue-700 text-white">
                                <Link href="/dashboard/settings">Editar Perfil</Link>
                            </Button>
                        </CardContent>
                    </Card>

                    <Card className="bg-gray-900 text-white border-gray-800">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Building className="h-5 w-5" />
                                Avisos y Alertas
                            </CardTitle>
                            <CardDescription className="text-gray-400">
                                Ver oportunidades y búsquedas.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Button asChild className="w-full bg-blue-600 hover:bg-blue-700 text-white">
                               <Link href="/dashboard/notices">Ver Avisos</Link>
                            </Button>
                        </CardContent>
                    </Card>

                    <Card className="bg-gray-900 text-white border-gray-800">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <MessageSquare className="h-5 w-5" />
                                Mis Chats
                            </CardTitle>
                            <CardDescription className="text-gray-400">
                                Accede a tus conversaciones.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Button asChild className="w-full bg-blue-600 hover:bg-blue-700 text-white">
                               <Link href="/dashboard/chat">Ir a Mis Chats</Link>
                            </Button>
                        </CardContent>
                    </Card>
                </div>

                <div className="mt-6">
                    <Card className="bg-gray-900 text-white border-gray-800">
                        <CardHeader>
                            <CardTitle>Acción Rápida</CardTitle>
                             <CardDescription className="text-gray-400">
                                ¿Buscas algo específico? Publica una alerta.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                           <CreateSearchAlertDialog onAlertCreated={handleAlertCreated} />
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}

    
