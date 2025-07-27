
"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import Link from "next/link";
import * as React from "react";

const allChats = [
  { id: 1, name: "Don José", building: "Avellaneda 1200", lastMessage: "Hola Lucía, tengo un 2 amb...", time: "10:42 AM", unread: 2, online: true },
  { id: 2, name: "Carlos", building: "Uriarte 2100", lastMessage: "Perfecto, te aviso cualquier cosa.", time: "Ayer", unread: 0, online: false },
  { id: 3, name: "Ana", building: "Av. Cabildo 800", lastMessage: "Gracias por la información, muy amable.", time: "2d atrás", unread: 0, online: true },
  { id: 4, name: "Roberto", building: "Av. Corrientes 5200", lastMessage: "Ok, quedamos así entonces.", time: "1w atrás", unread: 0, online: false },
]

export default function ChatListPage() {
  const [chats, setChats] = React.useState(allChats);
  const [searchQuery, setSearchQuery] = React.useState("");

  React.useEffect(() => {
    const lowercasedQuery = searchQuery.toLowerCase();
    const filtered = allChats.filter(chat => 
        chat.name.toLowerCase().includes(lowercasedQuery) ||
        chat.building.toLowerCase().includes(lowercasedQuery)
    );
    setChats(filtered);
  }, [searchQuery]);


  return (
    <div className="h-full flex flex-col text-white">
      <Card className="bg-slate-900/60 backdrop-blur-sm border border-slate-700/50">
        <CardHeader>
          <CardTitle>Mis Chats</CardTitle>
          <CardDescription className="text-slate-300">Seleccioná un chat para ver el historial de mensajes.</CardDescription>
          <div className="relative mt-2">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
            <Input 
              placeholder="Buscar por nombre o dirección..." 
              className="pl-10 bg-slate-800/50 border-slate-600 text-white placeholder:text-slate-400"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <ul className="divide-y divide-slate-700/50">
            {chats.map(chat => (
              <li key={chat.id}>
                <Link href={`/dashboard/chat/${chat.id}`} className="flex items-center gap-4 p-4 hover:bg-white/10 transition-colors">
                  <div className="relative">
                    <Avatar className="h-12 w-12">
                      <AvatarImage src={`https://placehold.co/80x80`} data-ai-hint="person portrait" />
                      <AvatarFallback>{chat.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    {chat.online && <span className="absolute bottom-0 right-0 block h-3 w-3 rounded-full bg-green-500 ring-2 ring-slate-900" />}
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between">
                      <h3 className="font-semibold">{chat.name} <span className="font-normal text-sm text-slate-400">({chat.building})</span></h3>
                      <span className="text-xs text-slate-400">{chat.time}</span>
                    </div>
                    <div className="flex justify-between items-end">
                      <p className="text-sm text-slate-300 truncate max-w-xs">{chat.lastMessage}</p>
                      {chat.unread > 0 && (
                        <span className="flex items-center justify-center h-5 w-5 rounded-full bg-primary text-primary-foreground text-xs font-bold">{chat.unread}</span>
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
