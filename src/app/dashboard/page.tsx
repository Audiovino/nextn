
"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, PlusCircle, Star, Copy, MessageSquare, Info, Swords } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import React, { useState, useEffect } from "react";
import { NoticeCard } from "@/components/notice-card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useRouter } from "next/navigation";
import Link from "next/link";
import InstagramToolModal from '@/components/modals/InstagramToolModal';
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";


// Simulating a logged-in user ID. In a real app, this would come from an auth context.
const currentAsesorId = 'asesor_1';

const allNotices = [
  { id: 1, building: "Avellaneda 1200", location: "Caballito", type: "Venta", details: "Posible 2 ambientes en venta.", manager: "Don José", asesorId: "asesor_1" },
  { id: 3, building: "Uriarte 2100", location: "Palermo", type: "Venta", details: "Encargado aún sin novedades.", manager: "Carlos", noNews: true, asesorId: "asesor_2" },
  { id: 4, building: "Av. Cabildo 800", location: "Belgrano", type: "Compra", details: "Escuché que un propietario busca comprar.", manager: "Ana", asesorId: "asesor_1" },
  { id: 5, building: "Av. Corrientes 5200", location: "Almagro", type: "Venta", details: "Posible venta de departamento en piso alto.", manager: "Roberto", asesorId: "asesor_3" },
  { id: 6, building: "Av. Rivadavia 8800", location: "Flores", type: "Venta", details: "Encargado aún sin novedades.", manager: "Marta", noNews: true, asesorId: "asesor_1" },
];

const formSchema = z.object({
  type: z.string({ required_error: "Por favor, seleccioná un tipo." }),
  zone: z.string().min(3, "La zona debe tener al menos 3 caracteres."),
  details: z.string().optional(),
});

async function createRequestAction(values: z.infer<typeof formSchema>) {
    // TODO: Implement database logic and notifications
    console.log("Creating request with values:", values);
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    // For now, we'll just return a success message.
    return { success: true, message: "Pedido creado exitosamente." };
}

function CreateRequestDialog() {
  const { toast } = useToast();
  const [open, setOpen] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      zone: "",
      details: "",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsSubmitting(true);
    const result = await createRequestAction(values);
    setIsSubmitting(false);

    if (result.success) {
      toast({
        title: "¡Éxito!",
        description: result.message,
      });
      setOpen(false);
      form.reset();
    } else {
      toast({
        variant: "destructive",
        title: "Error",
        description: "No se pudo crear el pedido. Por favor, intentá de nuevo.",
      });
    }
  }

  return (
     <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
            <Button className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/20 transition-transform duration-300 hover:scale-105">
              <PlusCircle className="mr-2 h-4 w-4" /> Crear Pedido
            </Button>
        </DialogTrigger>
        <DialogContent>
            <DialogHeader>
            <DialogTitle>Crear nuevo pedido</DialogTitle>
            <DialogDescription>
                Describí qué estás buscando para que los encargados te puedan encontrar.
            </DialogDescription>
            </DialogHeader>
            <Form {...form}>
                 <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-4 py-4">
                    <FormField
                      control={form.control}
                      name="type"
                      render={({ field }) => (
                        <FormItem className="grid grid-cols-4 items-center gap-4">
                          <FormLabel className="text-right">Tipo</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger className="col-span-3">
                                  <SelectValue placeholder="Seleccionar tipo"/>
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                                <SelectItem value="venta">Busco para venta</SelectItem>
                                <SelectItem value="compra">Busco para compra</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage className="col-span-4 text-right" />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="zone"
                      render={({ field }) => (
                         <FormItem className="grid grid-cols-4 items-center gap-4">
                            <FormLabel className="text-right">Zona</FormLabel>
                            <FormControl>
                                <Input {...field} placeholder="Ej: Palermo, Caballito" className="col-span-3" />
                            </FormControl>
                             <FormMessage className="col-span-4 text-right" />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="details"
                      render={({ field }) => (
                         <FormItem className="grid grid-cols-4 items-center gap-4">
                            <FormLabel className="text-right">Detalles</FormLabel>
                             <FormControl>
                                <Textarea {...field} placeholder="Ej: 2 ambientes, piso alto, balcón" className="col-span-3" />
                             </FormControl>
                              <FormMessage className="col-span-4 text-right" />
                        </FormItem>
                      )}
                    />
                    <DialogFooter>
                        <Button type="submit" disabled={isSubmitting} className="bg-primary hover:bg-primary/90 text-primary-foreground">
                            {isSubmitting ? "Guardando..." : "Guardar Pedido"}
                        </Button>
                    </DialogFooter>
                </form>
            </Form>
        </DialogContent>
    </Dialog>
  );
}

function PriorityBanner() {
    const { toast } = useToast();
    const [referralLink, setReferralLink] = useState('');

    useEffect(() => {
        if (typeof window !== 'undefined') {
            const asesorId = 'user123'; 
            const link = `${window.location.origin}/register?role=encargado&ref=${asesorId}`;
            setReferralLink(link);
        }
    }, []);

    const copyToClipboard = () => {
        if (!referralLink) return;
        navigator.clipboard.writeText(referralLink).then(() => {
            toast({
                title: "¡Enlace copiado!",
                description: "Compartilo con el encargado de tu edificio.",
            });
        });
    };

    return (
        <Alert className="mb-6 flex flex-col md:flex-row items-center justify-between gap-4 p-4">
            <div className="flex-1">
                <div className="flex items-center gap-2">
                    <Star className="h-5 w-5 text-yellow-400 shrink-0" />
                    <AlertTitle className="font-semibold text-white">Ganá prioridad</AlertTitle>
                </div>
                <AlertDescription className="mt-1 text-slate-300">
                    Si el encargado de tu edificio se suma, sos el único asesor recomendado para él.
                </AlertDescription>
            </div>
            <Button variant="outline" size="sm" onClick={copyToClipboard} disabled={!referralLink} className="shrink-0">
                <Copy className="mr-2 h-4 w-4" />
                Copiar link
            </Button>
        </Alert>
    );
}

export default function AsesorDashboard() {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [displayedNotices, setDisplayedNotices] = useState(allNotices);
  const [showInstagramTool, setShowInstagramTool] = useState(false);
  const { user, loading, userRole } = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.push('/login');
        return;
      }
      if (userRole !== 'asesor') {
         router.push('/dashboard/manager'); // O a una página de no autorizado
      }
    }
  }, [user, loading, userRole, router]);


  useEffect(() => {
    const lowercasedQuery = searchQuery.toLowerCase();
    
    const filtered = allNotices.filter(notice => {
      // Filter by the current advisor's ID
      if (notice.asesorId !== currentAsesorId) {
        return false;
      }
      
      const matchesQuery = lowercasedQuery === '' ||
        notice.building.toLowerCase().includes(lowercasedQuery) ||
        notice.location.toLowerCase().includes(lowercasedQuery);
        
      const matchesType = filterType === 'all' || notice.type.toLowerCase() === filterType;
      
      return matchesQuery && matchesType;
    });
    
    setDisplayedNotices(filtered);
  }, [searchQuery, filterType]);

  const handleCreateTrucoRoom = async () => {
    if (!user) {
      toast({
        variant: "destructive",
        title: "No estás autenticado",
        description: "Por favor, inicia sesión para crear una sala."
      });
      return;
    }

    try {
      const newRoom = {
        jugadores: [],
        cartasRepartidas: {},
        cartasMesa: [],
        turnoActual: null,
        rondaActual: 1,
        puntajes: { pareja1: 0, pareja2: 0 },
        estadoPartida: "esperando",
        manoActual: 0,
        createdAt: serverTimestamp(),
      };
      const docRef = await addDoc(collection(db, "partidas"), newRoom);
      toast({
        title: "Sala de Truco creada",
        description: `ID de la sala: ${docRef.id}`
      })
      router.push(`/dashboard/truco/${docRef.id}`);
    } catch (error) {
      console.error("Error creating Truco room: ", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "No se pudo crear la sala de Truco."
      })
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <p>Verificando sesión...</p>
      </div>
    );
  }

  if (!user || userRole !== 'asesor') {
    return null; // The redirect is handled in the effect
  }

  return (
    <div className="flex flex-col h-full gap-6 text-white">
      <Card>
        <CardHeader className="p-4 md:p-6 space-y-4">
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
                <CardTitle className="text-2xl font-bold text-white">Panel de Asesor</CardTitle>
                <CreateRequestDialog />
            </div>
             <Alert className="border-0 p-0 text-left">
                <AlertDescription className="space-y-3">
                    <p className="flex items-start"><Search className="h-5 w-5 text-primary shrink-0 mt-1 mr-2" /><span><b>Buscá Oportunidades:</b> Usá la barra de búsqueda y los filtros para encontrar avisos en tu zona de interés.</span></p>
                    <p className="flex items-start"><PlusCircle className="h-5 w-5 text-primary shrink-0 mt-1 mr-2" /><span><b>Creá Pedidos:</b> Hacéle saber a los encargados qué tipo de propiedades estás buscando para tus clientes.</span></p>
                    <p className="flex items-start"><MessageSquare className="h-5 w-5 text-primary shrink-0 mt-1 mr-2" /><span><b>Contactá Encargados:</b> Iniciá un chat privado y seguro para obtener más detalles sobre una oportunidad.</span></p>
                </AlertDescription>
            </Alert>
        </CardHeader>
      </Card>
      
      <PriorityBanner />

       {/* SECCIÓN DE HERRAMIENTAS */}
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    🛠️ Herramientas
                </CardTitle>
                <CardDescription>Herramientas útiles para tu trabajo</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {/* Botón Instagram Carousel */}
                    <button
                        onClick={() => setShowInstagramTool(true)}
                        className="group bg-gradient-to-br from-purple-500 to-pink-500 p-4 rounded-lg text-white hover:from-purple-600 hover:to-pink-600 transition-all duration-200 transform hover:scale-105"
                    >
                        <div className="text-3xl mb-2">📸</div>
                        <div className="text-left">
                            <h4 className="font-semibold text-sm">Instagram Carousel</h4>
                            <p className="text-xs opacity-90">Redimensionar imágenes</p>
                        </div>
                    </button>
                    
                     {/* Botón EncaTruco */}
                    <button
                        onClick={handleCreateTrucoRoom}
                        className="group bg-gradient-to-br from-emerald-500 to-green-500 p-4 rounded-lg text-white hover:from-emerald-600 hover:to-green-600 transition-all duration-200 transform hover:scale-105"
                    >
                        <div className="text-3xl mb-2"><Swords /></div>
                        <div className="text-left">
                            <h4 className="font-semibold text-sm">EncaTruco</h4>
                            <p className="text-xs opacity-90">Crear una sala de juego</p>
                        </div>
                    </button>

                    {/* Placeholder para más herramientas */}
                    <div className="bg-muted/50 p-4 rounded-lg opacity-50 border-2 border-dashed border-muted-foreground/20">
                        <div className="text-3xl mb-2 text-muted-foreground">📄</div>
                        <div className="text-left">
                            <h4 className="font-semibold text-sm text-muted-foreground">Reportes</h4>
                            <p className="text-xs text-muted-foreground">Próximamente</p>
                        </div>
                    </div>
                    
                    <div className="bg-muted/50 p-4 rounded-lg opacity-50 border-2 border-dashed border-muted-foreground/20">
                        <div className="text-3xl mb-2 text-muted-foreground">⚙️</div>
                        <div className="text-left">
                            <h4 className="font-semibold text-sm text-muted-foreground">Configuración</h4>
                            <p className="text-xs text-muted-foreground">Próximamente</p>
                        </div>
                    </div>
                </div>
            </CardContent>
        </Card>
      
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-grow">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input 
                placeholder="Buscar por dirección o barrio..." 
                className="pl-10" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Select value={filterType} onValueChange={setFilterType}>
              <SelectTrigger className="w-full md:w-[180px]">
                <SelectValue placeholder="Filtrar por tipo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos</SelectItem>
                <SelectItem value="venta">Venta</SelectItem>
                <SelectItem value="compra">Compra</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>
      
       {displayedNotices.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {displayedNotices.map((notice) => (
                <NoticeCard key={notice.id} notice={notice} />
            ))}
        </div>
        ) : (
        <Card>
            <CardContent className="p-6 text-center">
                <Info className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h2 className="text-xl font-semibold">No tenés avisos todavía</h2>
                <p className="text-muted-foreground mt-2">
                    Creá un pedido para que los encargados puedan enviarte oportunidades que coincidan con tus búsquedas.
                </p>
            </CardContent>
        </Card>
        )}

        {/* Modal Instagram Tool */}
        <InstagramToolModal 
            isOpen={showInstagramTool}
            onClose={() => setShowInstagramTool(false)}
        />
    </div>
  )
}
