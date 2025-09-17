
"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import Link from "next/link";
import * as React from "react";

// Simulating a logged-in user ID. In a real app, this would come from an auth context.
const currentAsesorId = 'asesor_1';

const allChats = [
  { id: 1, name: "Don José", building: "Avellaneda 1200", lastMessage: "Hola Lucía, tengo un 2 amb...", time: "10:42 AM", unread: 2, online: true, asesorId: "asesor_1" },
  { id: 2, name: "Carlos", building: "Uriarte 2100", lastMessage: "Perfecto, te aviso cualquier cosa.", time: "Ayer", unread: 0, online: false, asesorId: "asesor_2" },
  { id: 3, name: "Ana", building: "Av. Cabildo 800", lastMessage: "Gracias por la información, muy amable.", time: "2d atrás", unread: 0, online: true, asesorId: "asesor_1" },
  { id: 4, name: "Roberto", building: "Av. Corrientes 5200", lastMessage: "Ok, quedamos así entonces.", time: "1w atrás", unread: 0, online: false, asesorId: "asesor_3" },
]

export default function ChatListPage() {
  const [chats, setChats] = React.useState(allChats.filter(c => c.asesorId === currentAsesorId));
  const [searchQuery, setSearchQuery] = React.useState("");

  React.useEffect(() => {
    const lowercasedQuery = searchQuery.toLowerCase();
    const filteredByAuth = allChats.filter(c => c.asesorId === currentAsesorId);

    const filtered = filteredByAuth.filter(chat => 
        chat.name.toLowerCase().includes(lowercasedQuery) ||
        chat.building.toLowerCase().includes(lowercasedQuery)
    );
    setChats(filtered);
  }, [searchQuery]);


  return (
    <div className="h-full flex flex-col text-white">
      <Card>
        <CardHeader>
          <CardTitle>Mis Chats</CardTitle>
          <CardDescription>Seleccioná un chat para ver el historial de mensajes.</CardDescription>
          <div className="relative mt-2">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input 
              placeholder="Buscar por nombre o dirección..." 
              className="pl-10"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <ul className="divide-y divide-border">
            {chats.map(chat => (
              <li key={chat.id}>
                <Link href={`/dashboard/chat/${chat.id}`} className="flex items-center gap-4 p-4 hover:bg-accent transition-colors">
                  <div className="relative">
                    <Avatar className="h-12 w-12">
                      <AvatarImage src={`https://placehold.co/80x80`} data-ai-hint="person portrait" />
                      <AvatarFallback>{chat.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    {chat.online && <span className="absolute bottom-0 right-0 block h-3 w-3 rounded-full bg-green-500 ring-2 ring-background" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between">
                      <h3 className="font-semibold truncate">{chat.name} <span className="font-normal text-sm text-muted-foreground">({chat.building})</span></h3>
                      <span className="text-xs text-muted-foreground shrink-0 ml-2">{chat.time}</span>
                    </div>
                    <div className="flex justify-between items-end gap-2">
                      <p className="text-sm text-foreground truncate">{chat.lastMessage}</p>
                      {chat.unread > 0 && (
                        <span className="flex items-center justify-center h-5 w-5 rounded-full bg-primary text-primary-foreground text-xs font-bold shrink-0">{chat.unread}</span>
                      )}
                    </div>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  )
}

    