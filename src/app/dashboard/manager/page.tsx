
"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { PlusCircle, Building, Edit, Trash2, MoreVertical, MessageCircle, AlertTriangle } from "lucide-react";
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";

const buildings = [
  { id: 1, name: "Edificio A.C.A.", address: "Avellaneda 1200", notices: [
    { type: "Venta", text: "Alguien quiere vender" }
  ]},
  { id: 2, name: "Consorcio Av. San Martín", address: "Av. San Martín 2550", notices: []},
  { id: 3, name: "Torres del Sol", address: "Uriarte 2100", notices: [
    { type: "Sin Novedades", text: "Encargado aún no consultó." }
  ]},
  { id: 4, name: "Complejo Residencial", address: "Av. Cabildo 800", notices: [
      { type: "Compra", text: "Alguien quiere comprar." },
      { type: "Alquiler", text: "Alguien quiere alquilar." }
  ]},
];

const noticeSchema = z.object({
  type: z.string({ required_error: "Por favor, seleccioná un tipo de aviso." }),
  details: z.string().optional(),
});

async function createNoticeAction(values: z.infer<typeof noticeSchema>) {
    // TODO: Implement database logic and notifications
    console.log("Creating notice with values:", values);
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    // For now, we'll just return a success message.
    return { success: true, message: "Aviso creado exitosamente." };
}

function CreateNoticeDialog({ buildingName }: { buildingName: string }) {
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
        description: "No se pudo crear el aviso. Por favor, intentá de nuevo.",
      });
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
          <Button variant="outline" className="w-full">
              <PlusCircle className="mr-2 h-4 w-4" /> Anotar Charla
          </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
          <DialogHeader>
              <DialogTitle>Anotar Charla / Novedad para {buildingName}</DialogTitle>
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
                              <RadioGroupItem value="sell" />
                            </FormControl>
                            Sé que alguien quiere vender
                          </Label>
                        </FormItem>
                         <FormItem>
                          <Label className="flex items-center justify-center text-center gap-2 p-3 rounded-md border hover:border-primary cursor-pointer has-[:checked]:bg-primary/10 has-[:checked]:border-primary text-sm">
                            <FormControl>
                              <RadioGroupItem value="rent" />
                            </FormControl>
                            Sé que alguien quiere alquilar
                          </Label>
                        </FormItem>
                         <FormItem>
                          <Label className="flex items-center justify-center text-center gap-2 p-3 rounded-md border hover:border-primary cursor-pointer has-[:checked]:bg-primary/10 has-[:checked]:border-primary text-sm">
                            <FormControl>
                              <RadioGroupItem value="buy" />
                            </FormControl>
                            Sé que alguien quiere comprar
                          </Label>
                        </FormItem>
                        <FormItem>
                           <Label className="flex items-center justify-center text-center gap-2 p-3 rounded-md border hover:border-amber-500 cursor-pointer has-[:checked]:bg-amber-500/10 has-[:checked]:border-amber-500 text-sm">
                            <FormControl>
                              <RadioGroupItem value="none" />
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
                      <Textarea placeholder="Ej: Me comentó que es en un piso alto..." {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <DialogFooter>
                  <Button type="submit" className="w-full" disabled={isSubmitting}>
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
  return (
    <div className="flex flex-col h-full">
      <div className="flex flex-col sm:flex-row items-center justify-between mb-6 gap-4">
        <div>
          <h1 className="text-2xl font-bold">Panel de Encargado</h1>
          <p className="text-muted-foreground">Gestioná tus edificios y comunicá oportunidades.</p>
        </div>
        <Button>
          <PlusCircle className="mr-2 h-4 w-4" /> Añadir Edificio
        </Button>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {buildings.map(building => (
          <Card key={building.id} className="flex flex-col">
            <CardHeader>
              <div className="flex justify-between items-center">
                <div>
                    <CardTitle className="flex items-center gap-2"><Building className="w-5 h-5 text-primary" /> {building.name}</CardTitle>
                    <CardDescription>{building.address}</CardDescription>
                </div>
                 <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon">
                      <MoreVertical className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem><Edit className="mr-2 h-4 w-4" /> Editar Edificio</DropdownMenuItem>
                    <DropdownMenuItem className="text-destructive focus:text-destructive focus:bg-destructive/10"><Trash2 className="mr-2 h-4 w-4" /> Eliminar Edificio</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </CardHeader>
            <CardContent className="flex-grow">
              <Separator className="mb-4" />
              {building.notices.length > 0 ? (
                <ul className="space-y-3">
                  {building.notices.map((notice, index) => (
                    <li key={index} className="text-sm flex justify-between items-start group">
                        <div className="flex-1">
                            <span className="flex items-center font-medium">
                                {notice.type === 'Sin Novedades' ? <AlertTriangle className="h-4 w-4 mr-2 text-amber-500" /> : <MessageCircle className="h-4 w-4 mr-2 text-accent" />}
                                {notice.text}
                            </span>
                        </div>
                        <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                            <Button variant="ghost" size="icon" className="h-7 w-7"><Edit className="h-4 w-4" /></Button>
                            <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive hover:text-destructive"><Trash2 className="h-4 w-4" /></Button>
                        </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="text-center text-sm text-muted-foreground py-4">
                  <p>No hay avisos para este edificio.</p>
                  <p>Creá uno para notificar a los asesores.</p>
                </div>
              )}
            </CardContent>
            <CardFooter>
               <CreateNoticeDialog buildingName={building.name} />
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  )
}
