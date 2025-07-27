
"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { PlusCircle, Building, Edit, Trash2, MoreVertical, MessageCircle, AlertTriangle, Smartphone } from "lucide-react";
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";


// Datos de ejemplo para UN SOLO encargado. En una app real, estos datos vendrían de la base de datos
// filtrados por el ID del usuario logueado.
const buildingsForThisManager = [
  { id: 1, address: "Avellaneda 1200", neighborhood: "Caballito", notices: [
    { type: "Venta", text: "Alguien quiere vender" }
  ]},
  { id: 2, address: "Rivadavia 4900", neighborhood: "Caballito", notices: [
    { type: "Sin Novedades", text: "Aún no hay avisos para este edificio. ¡Creá el primero!" }
  ]},
];

const noticeSchema = z.object({
  type: z.enum(["sell", "buy", "none"], { required_error: "Por favor, seleccioná un tipo de aviso." }),
  details: z.string().optional(),
});

const requestSchema = z.object({
  type: z.string({ required_error: "Por favor, seleccioná un tipo." }),
  zone: z.string().min(3, "La zona debe tener al menos 3 caracteres."),
  details: z.string().optional(),
});


async function createNoticeAction(values: z.infer<typeof noticeSchema>) {
    // TODO: Implement database logic and notifications
    console.log("Creating notice with values:", values);
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    // For now, we'll just return a success message.
    const typeMapping = {
      sell: "Venta",
      buy: "Compra",
      none: "Sin Novedades",
    }
    const noticeText = {
      sell: "Sé que alguien quiere VENDER",
      buy: "Sé que alguien quiere COMPRAR",
      none: "Aún no hay avisos para este edificio. ¡Creá el primero!",
    }
    const newNotice = {
        type: typeMapping[values.type as keyof typeof typeMapping],
        text: values.details || noticeText[values.type as keyof typeof noticeText],
    }
    return { success: true, message: "Aviso creado exitosamente.", notice: newNotice };
}

async function createRequestAction(values: z.infer<typeof requestSchema>) {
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
  const form = useForm<z.infer<typeof requestSchema>>({
    resolver: zodResolver(requestSchema),
    defaultValues: {
      zone: "",
      details: "",
    },
  });

  async function onSubmit(values: z.infer<typeof requestSchema>) {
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
            <Button>
              <PlusCircle className="mr-2 h-4 w-4" /> Publicar aviso
            </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-[425px] bg-slate-900/80 backdrop-blur-sm border-slate-700 text-white">
            <DialogHeader>
            <DialogTitle>Publicar un nuevo aviso</DialogTitle>
            <DialogDescription className="text-slate-300">
                Describí qué oportunidad detectaste para que los asesores la vean.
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
                              <SelectTrigger className="col-span-3 bg-slate-800/50 border-slate-600">
                                  <SelectValue placeholder="Seleccionar tipo"/>
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent className="bg-slate-900 border-slate-700 text-white">
                                <SelectItem value="venta">Oportunidad de Venta</SelectItem>
                                <SelectItem value="compra">Oportunidad de Compra</SelectItem>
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
                                <Input {...field} placeholder="Ej: Palermo, Caballito" className="col-span-3 bg-slate-800/50 border-slate-600" />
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
                                <Textarea {...field} placeholder="Ej: 2 ambientes, piso alto, balcón" className="col-span-3 bg-slate-800/50 border-slate-600" />
                             </FormControl>
                              <FormMessage className="col-span-4 text-right" />
                        </FormItem>
                      )}
                    />
                    <DialogFooter>
                        <Button type="submit" disabled={isSubmitting} className="bg-primary hover:bg-primary/90 text-primary-foreground">
                            {isSubmitting ? "Guardando..." : "Guardar Aviso"}
                        </Button>
                    </DialogFooter>
                </form>
            </Form>
        </DialogContent>
    </Dialog>
  );
}

function CreateNoticeDialog({ 
    buildingId, 
    buildingAddress, 
    onNoticeCreated 
}: { 
    buildingId: number, 
    buildingAddress: string, 
    onNoticeCreated: (buildingId: number, notice: any) => void 
}) {
  const { toast } = useToast();
  const [open, setOpen] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  
  const form = useForm<z.infer<typeof noticeSchema>>({
    resolver: zodResolver(noticeSchema),
    defaultValues: {
      details: "",
    },
  });

  async function onSubmit(values: z.infer<typeof noticeSchema>) {
    setIsSubmitting(true);
    const result = await createNoticeAction(values);
    setIsSubmitting(false);

    if (result.success && result.notice) {
      toast({
        title: "¡Éxito!",
        description: result.message,
      });
      onNoticeCreated(buildingId, result.notice);
      setOpen(false);
      form.reset();
    } else {
      toast({
        variant: "destructive",
        title: "Error",
        description: "No se pudo crear el aviso. Por favor, intentá de nuevo.",
      });
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
          <Button variant="outline" className="w-full text-white bg-white/10 hover:bg-white/20 border-white/20">
              <PlusCircle className="mr-2 h-4 w-4" /> Anotar Charla
          </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md bg-slate-900/80 backdrop-blur-sm border-slate-700 text-white">
          <DialogHeader>
              <DialogTitle>Anotar Novedad para {buildingAddress}</DialogTitle>
              <DialogDescription className="text-slate-300">
                  Creá un aviso interno para los asesores. Tu identidad y la de los vecinos es siempre anónima.
              </DialogDescription>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="type"
                render={({ field }) => (
                  <FormItem className="space-y-3">
                    <FormLabel>Tipo de Aviso</FormLabel>
                    <FormControl>
                      <RadioGroup
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                        className="grid grid-cols-2 gap-2"
                      >
                        <FormItem>
                          <Label className="flex items-center justify-center text-center gap-2 p-3 rounded-md border border-slate-600 hover:border-primary cursor-pointer has-[:checked]:bg-primary/10 has-[:checked]:border-primary text-sm">
                            <FormControl>
                              <RadioGroupItem value="sell" className="text-primary" />
                            </FormControl>
                            Sé que alguien quiere VENDER
                          </Label>
                        </FormItem>
                         <FormItem>
                          <Label className="flex items-center justify-center text-center gap-2 p-3 rounded-md border border-slate-600 hover:border-primary cursor-pointer has-[:checked]:bg-primary/10 has-[:checked]:border-primary text-sm">
                            <FormControl>
                              <RadioGroupItem value="buy" className="text-primary" />
                            </FormControl>
                            Sé que alguien quiere COMPRAR
                          </Label>
                        </FormItem>
                        <FormItem className="col-span-2">
                           <Label className="flex items-center justify-center text-center gap-2 p-3 rounded-md border border-slate-600 hover:border-amber-500 cursor-pointer has-[:checked]:bg-amber-500/10 has-[:checked]:border-amber-500 text-sm">
                            <FormControl>
                              <RadioGroupItem value="none" className="text-amber-500" />
                            </FormControl>
                            Sin Novedades
                          </Label>
                        </FormItem>
                      </RadioGroup>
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
                      <Textarea placeholder="Ej: Me comentó que es en un piso alto, posible 3 ambientes, tiene balcón..." {...field} className="bg-slate-800/50 border-slate-600" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <DialogFooter>
                  <Button type="submit" className="w-full bg-primary hover:bg-primary/90 text-primary-foreground" disabled={isSubmitting}>
                    {isSubmitting ? "Creando..." : "Crear Aviso"}
                  </Button>
              </DialogFooter>
            </form>
          </Form>
      </DialogContent>
    </Dialog>
  );
}


export default function ManagerDashboard() {
  const [buildings, setBuildings] = React.useState(buildingsForThisManager);

  const handleNoticeCreated = (buildingId: number, notice: any) => {
    setBuildings(currentBuildings => 
      currentBuildings.map(building => {
        if (building.id === buildingId) {
          // Si el primer aviso es "Sin Novedades", lo reemplazamos. Si no, agregamos el nuevo.
          const newNotices = building.notices.length === 1 && building.notices[0].type === "Sin Novedades"
            ? [notice]
            : [...building.notices, notice];
          return { ...building, notices: newNotices };
        }
        return building;
      })
    );
  };

  return (
    <div className="flex flex-col gap-6">
       <Card className="bg-slate-900/60 backdrop-blur-sm border-slate-700/50 p-6">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-white">Panel de Encargado</h1>
            <p className="text-slate-200">Gestioná tus edificios y comunicá oportunidades.</p>
          </div>
          <div className="flex gap-2">
            {/* El botón de publicar aviso está ahora en el footer de cada card */}
          </div>
        </div>
      </Card>

      <Alert className="bg-slate-900/60 backdrop-blur-sm border border-slate-700/50 text-white flex items-center gap-4">
        <Smartphone className="h-8 w-8 text-primary shrink-0" />
        <div>
            <AlertTitle className="font-semibold text-white">¡Llevá EncaProp en tu Celular!</AlertTitle>
            <AlertDescription className="text-slate-200">
              Instalá la aplicación en tu teléfono para un acceso más rápido. Es muy fácil.
            </AlertDescription>
        </div>
      </Alert>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {buildings.map(building => (
          <Card key={building.id} className="flex flex-col bg-slate-900/60 backdrop-blur-sm border border-slate-700/50 text-white">
            <CardHeader className="flex flex-row justify-between items-start">
              <div>
                  <CardDescription className="text-slate-300">{building.neighborhood}</CardDescription>
                  <CardTitle className="flex items-center gap-2 text-white"><Building className="w-5 h-5 text-primary" /> {building.address}</CardTitle>
              </div>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="text-white hover:bg-white/10 shrink-0">
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="bg-slate-900 border-slate-700 text-white">
                  <DropdownMenuItem className="hover:bg-white/10 focus:bg-white/10"><Edit className="mr-2 h-4 w-4" /> Editar Edificio</DropdownMenuItem>
                  <DropdownMenuItem className="text-destructive focus:text-destructive focus:bg-destructive/10"><Trash2 className="mr-2 h-4 w-4" /> Eliminar Edificio</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </CardHeader>
            <CardContent>
              <Separator className="mb-4 bg-slate-700" />
              {building.notices.length > 0 ? (
                <ul className="space-y-3">
                  {building.notices.map((notice, index) => (
                    <li key={index} className="text-sm flex justify-between items-start group">
                        <div className="flex-1">
                            <span className="flex items-center font-medium text-slate-200">
                                {notice.type === 'Sin Novedades' ? <AlertTriangle className="h-4 w-4 mr-2 text-amber-500 shrink-0" /> : <MessageCircle className="h-4 w-4 mr-2 text-primary shrink-0" />}
                                {notice.text}
                            </span>
                        </div>
                        <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                            <Button variant="ghost" size="icon" className="h-7 w-7 text-white hover:bg-white/10"><Edit className="h-4 w-4" /></Button>
                            <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive hover:bg-destructive/20 hover:text-destructive"><Trash2 className="h-4 w-4" /></Button>
                        </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="text-center text-sm text-slate-400 py-4">
                  <p>Aún no hay avisos para este edificio. ¡Creá el primero!</p>
                </div>
              )}
            </CardContent>
            <CardFooter>
               <CreateNoticeDialog 
                buildingId={building.id} 
                buildingAddress={building.address} 
                onNoticeCreated={handleNoticeCreated} 
               />
            </CardFooter>
          </Card>
        ))}
      </div>
       <Alert className="bg-slate-900/60 backdrop-blur-sm border-slate-700/50 text-white flex items-start gap-4 p-4">
        <AlertTriangle className="h-5 w-5 text-amber-400 shrink-0 mt-1" />
        <div className="flex-1">
            <AlertTitle className="font-semibold text-white">¿Cómo usar este panel?</AlertTitle>
            <AlertDescription className="text-slate-300">
              ¿Ves tu edificio con “aún no hay avisos”? Tocá <b>Anotar Charla</b> y dejá tu aviso. ¿Querés agregar otro edificio a tu lista? Andá a Ajustes.
            </AlertDescription>
        </div>
      </Alert>
    </div>
  )
}

    