
"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Building, Search, User, MessageSquare, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { cn } from "@/lib/utils";

// Mock data, en una app real vendría de una API
const initialNotices = [
  { id: 1, type: "Aviso", user: "Don José (Encargado)", text: "Posible 2 ambientes en venta.", location: "Avellaneda 1200, Caballito", icon: Building },
  { id: 2, type: "Búsqueda", user: "Lucía (Asesor)", text: "Busco comprador para 3 ambientes en Palermo.", location: "Palermo", icon: Search },
  { id: 3, type: "Aviso", user: "Carlos (Encargado)", text: "Encargado aún sin novedades.", location: "Uriarte 2100, Palermo", icon: Building },
  { id: 4, type: "Búsqueda", user: "Marcos (Asesor)", text: "Cliente busca PH para refaccionar en Villa Crespo.", location: "Villa Crespo", icon: Search },
  { id: 5, type: "Aviso", user: "Ana (Encargado)", text: "Escuché que un propietario busca comprar.", location: "Av. Cabildo 800, Belgrano", icon: Building },
];

export default function NoticesPage() {
  const [notices, setNotices] = useState(initialNotices);
  const [filter, setFilter] = useState("all");

  const filteredNotices = notices.filter(notice => {
    if (filter === "all") return true;
    if (filter === "avisos") return notice.type === "Aviso";
    if (filter === "busquedas") return notice.type === "Búsqueda";
    return true;
  });

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Avisos y Alertas</CardTitle>
          <CardDescription>
            Aquí se centralizan las oportunidades de los encargados y las búsquedas de los asesores.
          </CardDescription>
        </CardHeader>
        <CardContent>
            <div className="flex gap-2">
                <Button variant={filter === 'all' ? 'default' : 'outline'} onClick={() => setFilter('all')}>Todos</Button>
                <Button variant={filter === 'avisos' ? 'default' : 'outline'} onClick={() => setFilter('avisos')}>Avisos (Encargados)</Button>
                <Button variant={filter === 'busquedas' ? 'default' : 'outline'} onClick={() => setFilter('busquedas')}>Búsquedas (Asesores)</Button>
            </div>
        </CardContent>
      </Card>
      
      <div className="space-y-4">
        {filteredNotices.length > 0 ? (
          filteredNotices.map(notice => {
            const isAviso = notice.type === 'Aviso';
            const Icon = notice.icon;

            return (
              <Card key={notice.id} className="p-4">
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                       <div className={cn("flex items-center justify-center h-8 w-8 rounded-full shrink-0", isAviso ? 'bg-blue-500/20 text-blue-500' : 'bg-amber-500/20 text-amber-500' )}>
                          <Icon className="h-5 w-5" />
                       </div>
                       <div>
                          <p className={cn("font-semibold", isAviso ? 'text-blue-300' : 'text-amber-300')}>{notice.type}</p>
                          <p className="text-xs text-muted-foreground flex items-center gap-1"><User className="h-3 w-3" /> {notice.user}</p>
                       </div>
                    </div>
                    <p className="text-foreground ml-11">{notice.text}</p>
                     <p className="text-sm text-muted-foreground flex items-center gap-1 ml-11 mt-1"><MapPin className="h-3 w-3" /> {notice.location}</p>
                  </div>
                   <Button asChild variant="outline" size="sm" className="w-full sm:w-auto shrink-0">
                      <Link href={`/dashboard/chat/${notice.id}`}>
                        <MessageSquare className="mr-2 h-4 w-4" />
                        Contactar
                      </Link>
                   </Button>
                </div>
              </Card>
            )
          })
        ) : (
          <Card className="p-8 text-center">
            <p className="text-muted-foreground">No hay avisos o alertas que coincidan con tu filtro.</p>
          </Card>
        )}
      </div>
    </div>
  );
}

    