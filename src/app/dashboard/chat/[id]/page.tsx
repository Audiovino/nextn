"use client"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { ArrowLeft, Paperclip, SendHorizonal, Shield } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";

const messages = [
  { from: "other", text: "Hola Lucía, tengo un 2 amb en el 5º piso con balcón. ¿Querés coordinar para mostrarlo mañana?", time: "10:42 AM" },
  { from: "me", text: "¡Hola Don José! Buenísimo. Sí, claro. ¿Por la mañana le queda bien?", time: "10:43 AM" },
  { from: "other", text: "Sí, perfecto. Puede ser a las 10hs.", time: "10:45 AM" },
  { from: "me", text: "Genial, agendado. Mañana a las 10hs estoy por ahí. ¡Gracias!", time: "10:46 AM" },
  { from: "other", text: "Dale, te espero.", time: "10:46 AM" },
];

export default function ChatPage() {
  const params = useParams();
  
  return (
    <Card className="h-[calc(100vh-10rem)] flex flex-col">
      <header className="flex items-center gap-4 p-3 border-b">
        <Link href="/dashboard/chat">
          <Button variant="ghost" size="icon" className="md:hidden">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <Avatar className="h-10 w-10">
          <AvatarImage src={`https://placehold.co/80x80`} />
          <AvatarFallback>DJ</AvatarFallback>
        </Avatar>
        <div className="flex-1">
          <h2 className="font-semibold">Don José</h2>
          <p className="text-xs text-muted-foreground">Avellaneda 1200 | Online</p>
        </div>
      </header>

      <div className="flex items-center justify-center gap-2 p-2 bg-muted/50 text-xs text-muted-foreground border-b text-center">
        <Shield className="h-4 w-4 text-primary shrink-0" />
        <p>Recuerde: la operación final debe ser concretada por un profesional habilitado y bajo las normas de CUCAI.</p>
      </div>
      
      <ScrollArea className="flex-1 p-2 md:p-4">
        <div className="space-y-4">
          {messages.map((message, index) => (
            <div key={index} className={cn("flex items-end gap-2", message.from === 'me' ? 'justify-end' : 'justify-start')}>
              {message.from === 'other' && <Avatar className="h-8 w-8"><AvatarFallback>DJ</AvatarFallback></Avatar>}
              <div className={cn("max-w-[80%] md:max-w-md p-3 rounded-lg", message.from === 'me' ? 'bg-primary text-primary-foreground rounded-br-none' : 'bg-muted rounded-bl-none')}>
                <p>{message.text}</p>
                <span className={cn("text-xs mt-1 block", message.from === 'me' ? 'text-primary-foreground/70 text-right' : 'text-muted-foreground/70 text-left')}>{message.time}</span>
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
          <Button type="submit" size="icon">
            <SendHorizonal className="h-5 w-5" />
          </Button>
        </form>
      </div>
    </Card>
  )
}
