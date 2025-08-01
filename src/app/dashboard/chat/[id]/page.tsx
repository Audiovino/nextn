
"use client"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { ArrowLeft, Paperclip, SendHorizonal, Shield, Info, Ban } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import React from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";

// Simulating a logged-in user ID. In a real app, this would come from an auth context.
const currentAsesorId = 'asesor_1';

// Mock data - in a real app, this would be fetched based on the [id]
const allNotices = [
  { id: 1, building: "Avellaneda 1200", location: "Caballito", type: "Venta", details: "Posible 2 ambientes en venta.", manager: "Don José", asesorId: "asesor_1" },
  { id: 3, building: "Uriarte 2100", location: "Palermo", type: "Venta", details: "Encargado aún sin novedades.", manager: "Carlos", noNews: true, asesorId: "asesor_2" },
  { id: 4, building: "Av. Cabildo 800", location: "Belgrano", type: "Compra", details: "Escuché que un propietario busca comprar.", manager: "Ana", asesorId: "asesor_1" },
  { id: 5, building: "Av. Corrientes 5200", location: "Almagro", type: "Venta", details: "Posible venta de departamento en piso alto.", manager: "Roberto", asesorId: "asesor_3" },
  { id: 6, building: "Av. Rivadavia 8800", location: "Flores", type: "Venta", details: "Encargado aún sin novedades.", manager: "Marta", noNews: true, asesorId: "asesor_1" },
];

export default function ChatPage() {
  const params = useParams();
  const noticeId = params.id ? parseInt(Array.isArray(params.id) ? params.id[0] : params.id, 10) : null;
  const notice = allNotices.find(n => n.id === noticeId);

  // Authorization Check
  if (notice && notice.asesorId !== currentAsesorId) {
    return (
        <Card className="h-[calc(100vh-10rem)] flex flex-col items-center justify-center">
            <CardContent className="text-center">
                <Ban className="h-12 w-12 mx-auto text-destructive mb-4" />
                <h2 className="text-xl font-semibold mb-2">Acceso Denegado</h2>
                <p className="text-muted-foreground mb-4">No tenés permiso para ver este chat.</p>
                <Button asChild>
                    <Link href="/dashboard/chat">Volver a Mis Chats</Link>
                </Button>
            </CardContent>
        </Card>
    );
  }

  const initialMessage = notice ? `Hola, te contacto por el aviso en ${notice.building}: "${notice.details}"` : "Hola, ¿cómo estás?";
  
  const [messages, setMessages] = React.useState([
    { from: "me", text: initialMessage, time: "10:41 AM" },
    { from: "other", text: "Hola Lucía, ¿cómo estás? Mirá, por ahora es solo un comentario que escuché. No tengo mucho más.", time: "10:42 AM" },
    { from: "me", text: "Entiendo, no hay problema. Te agradezco mucho la info. ¿Crees que podrías tener más novedades en la semana?", time: "10:43 AM" },
    { from: "other", text: "Dale, si me entero de algo más, te aviso por acá. ¡Saludos!", time: "10:45 AM" },
  ]);

  if (!notice) {
    return (
        <Card className="h-[calc(100vh-10rem)] flex flex-col items-center justify-center">
            <CardContent className="text-center">
                <Info className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h2 className="text-xl font-semibold mb-2">Aviso no encontrado</h2>
                <p className="text-muted-foreground mb-4">No se pudo encontrar el aviso relacionado con este chat.</p>
                <Button asChild>
                    <Link href="/dashboard/chat">Volver a los Chats</Link>
                </Button>
            </CardContent>
        </Card>
    );
  }

  return (
    <Card className="h-[calc(100vh-10rem)] flex flex-col">
      <header className="flex items-center gap-4 p-3 border-b">
        <Link href="/dashboard/chat">
          <Button variant="ghost" size="icon" className="md:hidden">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <Avatar className="h-10 w-10">
          <AvatarImage src={`https://placehold.co/80x80`} data-ai-hint="person portrait" />
          <AvatarFallback>{notice.manager.substring(0,2)}</AvatarFallback>
        </Avatar>
        <div className="flex-1">
          <h2 className="font-semibold">{notice.manager}</h2>
          <p className="text-xs text-muted-foreground">{notice.building} | Online</p>
        </div>
      </header>

      <Alert className="flex items-center justify-center gap-2 p-2 rounded-none bg-background/50 text-xs text-muted-foreground border-x-0 border-t-0 border-b text-center">
        <Shield className="h-4 w-4 text-primary shrink-0" />
        <AlertDescription>
          Recuerde: la operación final debe ser concretada por un profesional habilitado y bajo las normas de su pais.
        </AlertDescription>
      </Alert>
      
      <ScrollArea className="flex-1 p-2 md:p-4">
        <div className="space-y-4">
          {messages.map((message, index) => (
            <div key={index} className={cn("flex items-end gap-2", message.from === 'me' ? 'justify-end' : 'justify-start')}>
              {message.from === 'other' && <Avatar className="h-8 w-8"><AvatarFallback>{notice.manager.substring(0,2)}</AvatarFallback></Avatar>}
              <div className={cn("max-w-[80%] p-3 rounded-lg", message.from === 'me' ? 'bg-primary text-primary-foreground rounded-br-none' : 'bg-secondary rounded-bl-none')}>
                <p>{message.text}</p>
                <span className={cn("text-xs mt-1 block", message.from === 'me' ? 'text-primary-foreground/70 text-right' : 'text-muted-foreground text-left')}>{message.time}</span>
              </div>
               {message.from === 'me' && <Avatar className="h-8 w-8"><AvatarFallback>U</AvatarFallback></Avatar>}
            </div>
          ))}
        </div>
      </ScrollArea>
      
      <div className="p-3 border-t">
        <form className="flex items-center gap-2">
          <Input placeholder="Escribí un mensaje..." className="flex-1" />
          <Button type="button" variant="ghost" size="icon">
            <Paperclip className="h-5 w-5" />
          </Button>
          <Button type="submit" size="icon" className="bg-primary hover:bg-primary/90 text-primary-foreground">
            <SendHorizonal className="h-5 w-5" />
          </Button>
        </form>
      </div>
    </Card>
  )
}

    