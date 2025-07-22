"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { PlusCircle, Building, Edit, Trash2, MoreVertical, MessageCircle, AlertTriangle } from "lucide-react";
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Separator } from "@/components/ui/separator";

const buildings = [
  { id: 1, name: "Edificio A.C.A.", address: "Avellaneda 1200", notices: [
    { type: "Venta", text: "Posible 2 ambientes." }
  ]},
  { id: 2, name: "Consorcio Av. San Martín", address: "Av. San Martín 2550", notices: []},
  { id: 3, name: "Torres del Sol", address: "Uriarte 2100", notices: [
    { type: "Sin Novedades", text: "Encargado aún no consultó." }
  ]},
  { id: 4, name: "Complejo Residencial", address: "Av. Cabildo 800", notices: [
      { type: "Compra", text: "Propietario busca comprar." },
      { type: "Alquiler", text: "3 ambientes libre en 30 días." }
  ]},
];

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
                    <li key={index} className="text-sm flex justify-between items-center group">
                        <span className="flex items-center">
                            {notice.type === 'Sin Novedades' ? <AlertTriangle className="h-4 w-4 mr-2 text-amber-500" /> : <MessageCircle className="h-4 w-4 mr-2 text-accent" />}
                            {notice.text}
                        </span>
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
               <Dialog>
                <DialogTrigger asChild>
                    <Button variant="outline" className="w-full">
                        <PlusCircle className="mr-2 h-4 w-4" /> Anotar Charla
                    </Button>
                </DialogTrigger>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Anotar Charla / Novedad</DialogTitle>
                        <DialogDescription>
                            Creá un aviso interno para los asesores. Tu identidad y la de los vecinos es siempre anónima.
                        </DialogDescription>
                    </DialogHeader>
                    <RadioGroup defaultValue="none" className="py-4 space-y-2">
                        <Label className="flex items-center gap-3 p-3 rounded-md border hover:border-primary cursor-pointer has-[:checked]:bg-primary/10 has-[:checked]:border-primary">
                            <RadioGroupItem value="sell" id="sell" />
                            <span>Escuché que un propietario quiere <strong>vender</strong>.</span>
                        </Label>
                         <Label className="flex items-center gap-3 p-3 rounded-md border hover:border-primary cursor-pointer has-[:checked]:bg-primary/10 has-[:checked]:border-primary">
                            <RadioGroupItem value="buy" id="buy" />
                            <span>Escuché que un propietario quiere <strong>comprar</strong>.</span>
                        </Label>
                         <Label className="flex items-center gap-3 p-3 rounded-md border hover:border-amber-500 cursor-pointer has-[:checked]:bg-amber-500/10 has-[:checked]:border-amber-500">
                            <RadioGroupItem value="none" id="none" />
                            <span>Aún no consulté / No sé.</span>
                        </Label>
                    </RadioGroup>
                    <DialogFooter>
                        <Button type="submit" className="w-full">Crear Aviso</Button>
                    </DialogFooter>
                </DialogContent>
               </Dialog>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  )
}
