
"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, PlusCircle, Star, Copy } from "lucide-react";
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

const allNotices = [
  { id: 1, building: "Avellaneda 1200", location: "Caballito", type: "Venta", details: "Posible 2 ambientes en venta.", manager: "Don José" },
  { id: 3, building: "Uriarte 2100", location: "Palermo", type: "Venta", details: "Encargado aún sin novedades.", manager: "Carlos", noNews: true },
  { id: 4, building: "Av. Cabildo 800", location: "Belgrano", type: "Compra", details: "Escuché que un propietario busca comprar.", manager: "Ana" },
  { id: 5, building: "Av. Corrientes 5200", location: "Almagro", type: "Venta", details: "Posible venta de departamento en piso alto.", manager: "Roberto" },
  { id: 6, building: "Av. Rivadavia 8800", location: "Flores", type: "Venta", details: "Encargado aún sin novedades.", manager: "Marta", noNews: true },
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
        <DialogContent className="sm:max-w-[425px] bg-slate-900/80 backdrop-blur-sm border-slate-700 text-white">
            <DialogHeader>
            <DialogTitle>Crear nuevo pedido</DialogTitle>
            <DialogDescription className="text-slate-300">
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
                          <FormLabel className="text-right text-slate-300">Tipo</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger className="col-span-3 bg-slate-800/50 border-slate-600 text-white placeholder:text-slate-400">
                                  <SelectValue placeholder="Seleccionar tipo"/>
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent className="bg-slate-900 border-slate-700 text-white">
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
                            <FormLabel className="text-right text-slate-300">Zona</FormLabel>
                            <FormControl>
                                <Input {...field} placeholder="Ej: Palermo, Caballito" className="col-span-3 bg-slate-800/50 border-slate-600 text-white placeholder:text-slate-400" />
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
                            <FormLabel className="text-right text-slate-300">Detalles</FormLabel>
                             <FormControl>
                                <Textarea {...field} placeholder="Ej: 2 ambientes, piso alto, balcón" className="col-span-3 bg-slate-800/50 border-slate-600 text-white placeholder:text-slate-400" />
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
        // This code runs only on the client, after the component has mounted.
        // This avoids hydration errors.
        const asesorId = 'user123'; 
        const link = `${window.location.origin}/register?role=encargado&ref=${asesorId}`;
        setReferralLink(link);
    }, []); // Empty dependency array means this runs once on mount.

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
        <Alert className="mb-6 flex flex-col md:flex-row items-center justify-between gap-4 bg-black/20 backdrop-blur-sm border border-white/10 text-white p-4">
            <div className="flex-1">
                <div className="flex items-center gap-2">
                    <Star className="h-5 w-5 text-yellow-400 shrink-0" />
                    <AlertTitle className="font-semibold text-white">Ganá prioridad</AlertTitle>
                </div>
                <AlertDescription className="text-slate-300 mt-1">
                    Si el encargado de tu edificio se suma, sos el único asesor recomendado para él.
                </AlertDescription>
            </div>
            <Button variant="outline" size="sm" onClick={copyToClipboard} disabled={!referralLink} className="text-white bg-white/10 hover:bg-white/20 border-white/20 shrink-0">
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

  useEffect(() => {
    const lowercasedQuery = searchQuery.toLowerCase();
    
    const filtered = allNotices.filter(notice => {
      const matchesQuery = lowercasedQuery === '' ||
        notice.building.toLowerCase().includes(lowercasedQuery) ||
        notice.location.toLowerCase().includes(lowercasedQuery);
        
      const matchesType = filterType === 'all' || notice.type.toLowerCase() === filterType;
      
      return matchesQuery && matchesType;
    });
    
    setDisplayedNotices(filtered);
  }, [searchQuery, filterType]);


  return (
    <div className="flex flex-col h-full gap-6 text-white">
      <Card className="bg-slate-800/50 backdrop-blur-sm border border-white/10 shadow-2xl text-center">
        <CardHeader className="p-4 md:p-6">
            <CardTitle className="text-2xl font-bold text-white">Panel de Asesor</CardTitle>
            <CardDescription className="text-slate-200 mt-2 max-w-2xl mx-auto text-lg text-shadow">
                Este es tu centro de operaciones. Buscá oportunidades por zona, filtrá por tipo de operación y creá pedidos personalizados para que los encargados sepan qué estás buscando.
            </CardDescription>
            <div className="pt-4">
                <CreateRequestDialog />
            </div>
        </CardHeader>
      </Card>
      
      <PriorityBanner />
      
      <Card className="bg-black/20 backdrop-blur-sm border border-white/10 shadow-2xl">
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-grow">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
              <Input 
                placeholder="Buscar por dirección o barrio..." 
                className="pl-10 bg-slate-800/50 border-slate-600 text-white placeholder:text-slate-400" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Select value={filterType} onValueChange={setFilterType}>
              <SelectTrigger className="w-full md:w-[180px] bg-slate-800/50 border-slate-600 text-white">
                <SelectValue placeholder="Filtrar por tipo" />
              </SelectTrigger>
              <SelectContent className="bg-slate-900 border-slate-700 text-white">
                <SelectItem value="all">Todos</SelectItem>
                <SelectItem value="venta">Venta</SelectItem>
                <SelectItem value="compra">Compra</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {displayedNotices.map((notice) => (
          <NoticeCard key={notice.id} notice={notice} />
        ))}
      </div>
    </div>
  )
}
