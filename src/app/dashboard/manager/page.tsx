
"use client";

import * as React from "react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { PlusCircle, Building, Edit, Trash2, MoreVertical, MessageCircle, AlertTriangle } from "lucide-react";
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import InstagramToolModal from '@/components/modals/InstagramToolModal';

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { Input } from "@/components/ui/input";
import Link from "next/link";

const noticeSchema = z.object({
  type: z.enum(["sell", "buy", "none"], { required_error: "Por favor, seleccioná un tipo de aviso." }),
  details: z.string().optional(),
});

const buildingSchema = z.object({
  address: z.string().min(5, "La dirección debe tener al menos 5 caracteres."),
  neighborhood: z.string().min(3, "El barrio debe tener al menos 3 caracteres."),
});


async function createNoticeAction(values: z.infer<typeof noticeSchema>) {
    console.log("Creating notice with values:", values);
    await new Promise(resolve => setTimeout(resolve, 1000));
    const typeMapping = {
      sell: "Venta",
      buy: "Compra",
      none: "Sin Novedades",
    }
    const noticeText = {
      sell: "Sé que alguien quiere VENDER",
      buy: "Sé que alguien quiere COMPRAR",
      none: "Sin novedades por el momento.",
    }
    const newNotice = {
        id: Math.random(),
        type: typeMapping[values.type as keyof typeof typeMapping],
        text: values.details || noticeText[values.type as keyof typeof noticeText],
    }
    return { success: true, message: "Aviso creado exitosamente.", notice: newNotice };
}

async function createBuildingAction(values: z.infer<typeof buildingSchema>) {
    console.log("Creating building with values:", values);
    await new Promise(resolve => setTimeout(resolve, 1000));
    const newBuilding = {
        id: Math.random(), 
        address: values.address,
        neighborhood: values.neighborhood,
        notices: []
    };
    return { success: true, message: "Edificio añadido exitosamente.", building: newBuilding };
}

function CreateBuildingDialog({ onBuildingCreated, disabled = false }: { onBuildingCreated: (building: any) => void, disabled?: boolean }) {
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

  const handleOpenChange = (isOpen: boolean) => {
    if (disabled && isOpen) {
      toast({
        variant: "destructive",
        title: "Acción no permitida",
        description: "Ya has añadido un edificio. Solo se permite uno.",
      });
      return;
    }
    setOpen(isOpen);
  };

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
     <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogTrigger asChild>
            <Button className="w-full sm:w-auto bg-primary hover:bg-primary/90 text-primary-foreground">
              <PlusCircle className="mr-2 h-4 w-4" />
              Añadir Mi Edificio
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
    onNoticeCreated,
    disabled = false
}: { 
    buildingId: number, 
    buildingAddress: string, 
    onNoticeCreated: (buildingId: number, notice: any) => void,
    disabled?: boolean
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

  const handleOpenChange = (isOpen: boolean) => {
    if (disabled && isOpen) {
      toast({
        variant: "destructive",
        title: "Acción no permitida",
        description: "Primero debés añadir un edificio para poder crear un aviso.",
      });
      return;
    }
    setOpen(isOpen);
  };
  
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
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
          <Button className="w-full sm:w-auto">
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
  const [buildings, setBuildings] = React.useState<any[]>([]);
  const [showInstagramTool, setShowInstagramTool] = useState(false);
  const router = useRouter();

  React.useEffect(() => {
    // --- Role-based access control ---
    if (typeof window !== "undefined") {
      const userRole = localStorage.getItem('userRole');
      if (userRole !== 'encargado') {
        router.push('/login');
      }
      
      // --- Load persistent data ---
      const savedBuildings = localStorage.getItem('encargadoBuildings');
      if (savedBuildings) {
        setBuildings(JSON.parse(savedBuildings));
      }
    }
  }, [router]);
  
  const handleNoticeCreated = (buildingId: number, notice: any) => {
    setBuildings(currentBuildings => {
      const updatedBuildings = currentBuildings.map(building => {
        if (building.id === buildingId) {
          const newNotices = [...building.notices, notice];
          return { ...building, notices: newNotices };
        }
        return building;
      });
      if (typeof window !== "undefined") {
        localStorage.setItem('encargadoBuildings', JSON.stringify(updatedBuildings));
      }
      return updatedBuildings;
    });
  };

  const handleBuildingCreated = (building: any) => {
    const newBuildings = [...buildings, building];
    setBuildings(newBuildings);
     if (typeof window !== "undefined") {
        localStorage.setItem('encargadoBuildings', JSON.stringify(newBuildings));
     }
  };
  
  return (
    <div className="flex flex-col gap-6">
        <Card>
            <CardHeader>
                <CardTitle>Panel de Encargado</CardTitle>
                <CardDescription>Gestioná tu edificio y las novedades para los asesores.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-3 rounded-md bg-background/50">
                    <div className="flex items-center gap-3">
                        <PlusCircle className="h-5 w-5 text-primary"/>
                        <div>
                            <p className="font-medium">Añadí tu edificio a la lista</p>
                            <p className="text-xs text-muted-foreground">(solo se permite uno)</p>
                        </div>
                    </div>
                    <CreateBuildingDialog onBuildingCreated={handleBuildingCreated} disabled={buildings.length > 0} />
                </div>
                 <Separator />
                <div className="flex items-center justify-between p-3 rounded-md bg-background/50">
                    <div className="flex items-center gap-3">
                        <MessageCircle className="h-5 w-5 text-primary"/>
                         <div>
                            <p className="font-medium">Anotar una nueva charla o rumor</p>
                            <p className="text-xs text-muted-foreground">Creá un aviso para los asesores</p>
                        </div>
                    </div>
                    <CreateNoticeDialog 
                        buildingId={buildings[0]?.id} 
                        buildingAddress={buildings[0]?.address}
                        onNoticeCreated={handleNoticeCreated}
                        disabled={buildings.length === 0}
                    />
                </div>
                 <Separator />
                <div className="flex items-center justify-between p-3 rounded-md bg-background/50">
                    <div className="flex items-center gap-3">
                        <MessageCircle className="h-5 w-5 text-primary"/>
                        <div>
                            <p className="font-medium">Ver tus conversaciones</p>
                            <p className="text-xs text-muted-foreground">Accedé a tus chats con asesores</p>
                        </div>
                    </div>
                    <Button asChild>
                        <Link href="/dashboard/chat">Ir a Mis Chats</Link>
                    </Button>
                </div>
            </CardContent>
        </Card>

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
                    
                    {/* Placeholder para más herramientas */}
                    <div className="bg-muted/50 p-4 rounded-lg opacity-50 border-2 border-dashed border-muted-foreground/20">
                        <div className="text-3xl mb-2 text-muted-foreground">📊</div>
                        <div className="text-left">
                            <h4 className="font-semibold text-sm text-muted-foreground">Analytics</h4>
                            <p className="text-xs text-muted-foreground">Próximamente</p>
                        </div>
                    </div>
                    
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
                            <span className="flex items-start font-medium">
                                {notice.type === 'Sin Novedades' ? <AlertTriangle className="h-4 w-4 mr-2 text-amber-500 shrink-0 mt-0.5" /> : <MessageCircle className="h-4 w-4 mr-2 text-primary shrink-0 mt-0.5" />}
                                <span>{notice.text}</span>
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
                    <p className="text-xs mt-1">Usá el botón "Anotar Charla" que se encuentra arriba.</p>
                </div>
            )}
            </CardContent>
        </Card>
        ))}

        {/* Modal Instagram Tool */}
        <InstagramToolModal 
            isOpen={showInstagramTool}
            onClose={() => setShowInstagramTool(false)}
        />
    </div>
  )
}
