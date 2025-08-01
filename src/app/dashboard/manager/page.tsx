
"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { PlusCircle, Building, Edit, Trash2, MoreVertical, MessageCircle, AlertTriangle, Smartphone, MessageSquare } from "lucide-react";
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import Link from "next/link";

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
  { id: 1, address: "Avellaneda 1234", neighborhood: "Caballito", notices: [
    { type: "Venta", text: "Vecino del 3A quiere vender." },
    { type: "Compra", text: "Hay una familia buscando comprar 3 ambientes." }
  ]},
];

const noticeSchema = z.object({
  type: z.enum(["sell", "buy", "none"], { required_error: "Por favor, seleccioná un tipo de aviso." }),
  details: z.string().optional(),
});

const buildingSchema = z.object({
  address: z.string().min(5, "La dirección debe tener al menos 5 caracteres."),
  neighborhood: z.string().min(3, "El barrio debe tener al menos 3 caracteres."),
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

async function createBuildingAction(values: z.infer<typeof buildingSchema>) {
    console.log("Creating building with values:", values);
    await new Promise(resolve => setTimeout(resolve, 1000));
    const newBuilding = {
        id: Math.random(), // Use a better ID in a real app
        address: values.address,
        neighborhood: values.neighborhood,
        notices: [{ type: "Sin Novedades", text: "Aún no hay avisos para este edificio. ¡Creá el primero!" }]
    };
    return { success: true, message: "Edificio añadido exitosamente.", building: newBuilding };
}

function CreateBuildingDialog({ onBuildingCreated }: { onBuildingCreated: (building: any) => void }) {
  const { toast } = useToast();
  const [open, setOpen] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const form = useForm<z.infer<typeof buildingSchema>>({
    resolver: zodResolver(buildingSchema),
    defaultValues: {
      address: "",
      neighborhood: "",
    },
  });

  async function onSubmit(values: z.infer<typeof buildingSchema>) {
    setIsSubmitting(true);
    const result = await createBuildingAction(values);
    setIsSubmitting(false);

    if (result.success && result.building) {
      toast({
        title: "¡Éxito!",
        description: result.message,
      });
      onBuildingCreated(result.building);
      setOpen(false);
      form.reset();
    } else {
      toast({
        variant: "destructive",
        title: "Error",
        description: "No se pudo añadir el edificio.",
      });
    }
  }

  return (
     <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
            <Button className="bg-primary hover:bg-primary/90 text-primary-foreground">
              <PlusCircle className="mr-2 h-4 w-4" />
              <span className="hidden sm:inline">Añadir Mi Edificio</span>
              <span className="sm:hidden">Nuevo Edificio</span>
            </Button>
        </DialogTrigger>
        <DialogContent>
            <DialogHeader>
              <DialogTitle>Añadir tu edificio a la lista</DialogTitle>
              <DialogDescription>
                  Ingresá la dirección completa (Calle y Número) y el barrio del edificio que administrás. Solo podés gestionar un edificio.
              </DialogDescription>
            </DialogHeader>
            <Form {...form}>
                 <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-4 py-4">
                    <FormField
                      control={form.control}
                      name="address"
                      render={({ field }) => (
                         <FormItem className="grid grid-cols-4 items-center gap-4">
                            <FormLabel className="text-right">Dirección</FormLabel>
                            <FormControl>
                                <Input {...field} placeholder="Ej: Av. Corrientes 1234" className="col-span-3" />
                            </FormControl>
                             <FormMessage className="col-span-4 text-right" />
                        </FormItem>
                      )}
                    />
                     <FormField
                      control={form.control}
                      name="neighborhood"
                      render={({ field }) => (
                         <FormItem className="grid grid-cols-4 items-center gap-4">
                            <FormLabel className="text-right">Barrio</FormLabel>
                            <FormControl>
                                <Input {...field} placeholder="Ej: Palermo" className="col-span-3" />
                            </FormControl>
                             <FormMessage className="col-span-4 text-right" />
                        </FormItem>
                      )}
                    />
                    <DialogFooter>
                        <Button type="submit" disabled={isSubmitting} className="bg-primary hover:bg-primary/90 text-primary-foreground">
                            {isSubmitting ? "Guardando..." : "Guardar Edificio"}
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
          <Button className="w-full bg-primary hover:bg-primary/90 text-primary-foreground">
              <PlusCircle className="mr-2 h-4 w-4" /> Anotar Charla
          </Button>
      </DialogTrigger>
      <DialogContent>
          <DialogHeader>
              <DialogTitle>Anotar Novedad para {buildingAddress}</DialogTitle>
              <DialogDescription>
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
                          <Label className="flex items-center justify-center text-center gap-2 p-3 rounded-md border hover:border-primary cursor-pointer has-[:checked]:bg-primary/10 has-[:checked]:border-primary text-sm">
                            <FormControl>
                              <RadioGroupItem value="sell" className="text-primary" />
                            </FormControl>
                            Sé que alguien quiere VENDER
                          </Label>
                        </FormItem>
                         <FormItem>
                          <Label className="flex items-center justify-center text-center gap-2 p-3 rounded-md border hover:border-primary cursor-pointer has-[:checked]:bg-primary/10 has-[:checked]:border-primary text-sm">
                            <FormControl>
                              <RadioGroupItem value="buy" className="text-primary" />
                            </FormControl>
                            Sé que alguien quiere COMPRAR
                          </Label>
                        </FormItem>
                        <FormItem className="col-span-2">
                           <Label className="flex items-center justify-center text-center gap-2 p-3 rounded-md border hover:border-amber-500 cursor-pointer has-[:checked]:bg-amber-500/10 has-[:checked]:border-amber-500 text-sm">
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
                      <Textarea placeholder="Ej: Me comentó que es en un piso alto, posible 3 ambientes, tiene balcón..." {...field} />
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
  const router = useRouter();

  // --- Role-based access control ---
  React.useEffect(() => {
    if (typeof window !== "undefined") {
      const userRole = localStorage.getItem('userRole');
      if (userRole !== 'encargado') {
        router.push('/login');
      }
    }
  }, [router]);
  // --- End role-based access control ---

  const handleNoticeCreated = (buildingId: number, notice: any) => {
    setBuildings(currentBuildings => 
      currentBuildings.map(building => {
        if (building.id === buildingId) {
          // Filter out the initial "Sin Novedades" message if it exists
          const existingNotices = building.notices.filter(n => n.type !== 'Sin Novedades');
          const newNotices = [...existingNotices, notice];
          return { ...building, notices: newNotices };
        }
        return building;
      })
    );
  };

  const handleBuildingCreated = (building: any) => {
    setBuildings(currentBuildings => [...currentBuildings, building]);
  };

  return (
    <div className="flex flex-col gap-6">
       <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Alert className="flex flex-col items-start gap-4 p-4">
              <AlertTitle className="font-semibold text-white text-lg">Guía Rápida para Encargados</AlertTitle>
              <AlertDescription className="w-full space-y-4 text-base">
                  {buildings.length === 0 && (
                     <div className="flex justify-between items-center">
                        <p className="flex items-start flex-1"><Building className="h-5 w-5 text-primary shrink-0 mt-1 mr-2" /><span><b>Añadir tu Edificio:</b> Si no lo hiciste, añadí el edificio que administrás.</span></p>
                        <CreateBuildingDialog onBuildingCreated={handleBuildingCreated} />
                     </div>
                  )}
                   <div className="flex justify-between items-center">
                      <p className="flex items-start flex-1"><PlusCircle className="h-5 w-5 text-primary shrink-0 mt-1 mr-2" /><span><b>Crear un Aviso:</b> Registrá novedades (venta, compra, etc.).</span></p>
                       <Button variant="outline" size="sm" disabled={buildings.length === 0}>
                         Anotar Charla
                       </Button>
                  </div>
                  <div className="flex justify-between items-center">
                       <p className="flex items-start flex-1"><MessageSquare className="h-5 w-5 text-primary shrink-0 mt-1 mr-2" /><span><b>Gestionar Chats:</b> Respondé a los asesores interesados.</span></p>
                       <Button asChild variant="outline" size="sm">
                          <Link href="/dashboard/chat">Ir a Chats</Link>
                      </Button>
                  </div>
              </AlertDescription>
            </Alert>

            {buildings.length === 0 && (
                <Card className="flex flex-col items-center justify-center text-center p-8">
                    <CardTitle>¡Bienvenido!</CardTitle>
                    <CardDescription className="mt-2 mb-4">
                        Si aún no registraste tu edificio, haz clic en el botón para empezar a recibir oportunidades.
                    </CardDescription>
                    <CreateBuildingDialog onBuildingCreated={handleBuildingCreated} />
                </Card>
            )}
       </div>
      
       {buildings.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {buildings.map(building => (
            <Card key={building.id} className="flex flex-col">
                <CardHeader className="flex flex-row justify-between items-start">
                <div>
                    <CardDescription>{building.neighborhood}</CardDescription>
                    <CardTitle className="flex items-center gap-2 text-white"><Building className="w-5 h-5 text-primary" /> {building.address}</CardTitle>
                </div>
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="shrink-0">
                        <MoreVertical className="h-4 w-4" />
                    </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                    <DropdownMenuItem><Edit className="mr-2 h-4 w-4" /> Editar Edificio</DropdownMenuItem>
                    <DropdownMenuItem className="text-destructive focus:text-destructive focus:bg-destructive/10"><Trash2 className="mr-2 h-4 w-4" /> Eliminar Edificio</DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
                </CardHeader>
                <CardContent className="flex-1">
                <Separator className="mb-4" />
                {building.notices.length > 0 ? (
                    <ul className="space-y-3">
                    {building.notices.map((notice, index) => (
                        <li key={index} className="text-sm flex justify-between items-start group">
                            <div className="flex-1">
                                <span className="flex items-center font-medium">
                                    {notice.type === 'Sin Novedades' ? <AlertTriangle className="h-4 w-4 mr-2 text-amber-500 shrink-0" /> : <MessageCircle className="h-4 w-4 mr-2 text-primary shrink-0" />}
                                    {notice.text}
                                </span>
                            </div>
                            <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                                <Button variant="ghost" size="icon" className="h-7 w-7"><Edit className="h-4 w-4" /></Button>
                                <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive hover:bg-destructive/20 hover:text-destructive"><Trash2 className="h-4 w-4" /></Button>
                            </div>
                        </li>
                    ))}
                    </ul>
                ) : (
                    <div className="text-center text-sm text-muted-foreground py-4">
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
        )}
    </div>
  )
}
 
    

    




    

