
"use client";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { PlusCircle } from "lucide-react";
import React from "react";

export function AsesorWelcome() {
  return (
    <div className="p-6 rounded-2xl bg-slate-900/30 backdrop-blur-lg border border-white/10 shadow-2xl text-center">
      <h1 className="text-3xl md:text-4xl font-bold text-metallic mb-4">Panel de Asesor</h1>
      <p className="text-slate-200 mt-4 max-w-2xl mx-auto text-shadow text-base">
        Este es tu centro de operaciones. Buscá oportunidades por zona, filtrá por tipo de operación y creá pedidos personalizados para que los encargados sepan qué estás buscando.
      </p>
      <Dialog>
        <DialogTrigger asChild>
            <Button className="mt-6 bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/20 transition-transform duration-300 hover:scale-105">
              <PlusCircle className="mr-2 h-4 w-4" /> Crear Pedido
            </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-[425px] bg-slate-900/80 backdrop-blur-sm border-slate-700 text-white">
            <DialogHeader>
                <DialogTitle>Función no disponible</DialogTitle>
                <DialogDescription className="text-slate-300">
                    La creación de pedidos estará disponible en futuras versiones.
                </DialogDescription>
            </DialogHeader>
            <DialogFooter>
                <DialogTrigger asChild>
                    <Button>Entendido</Button>
                </DialogTrigger>
            </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
