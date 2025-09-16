"use client"
import Link from "next/link"
import Image from "next/image"
import {
  Home,
  Users,
  MessageSquare,
  Settings,
  LogOut,
  Gift,
  Video,
  Presentation,
  Swords,
  Dribbble,
  HeartPulse,
  Loader2,
  Bell,
  UserCircle,
  Box,
  X
} from "lucide-react"
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  SidebarProvider,
  SidebarInset,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { usePathname, useRouter } from "next/navigation"
import { HeaderTitle } from "@/components/header-title"
import { Button } from "@/components/ui/button"
import React, { useEffect, useState } from "react"
import { useAuth } from "@/context/AuthContext"


function IsActiveProvider({
  children,
  path,
  exact = false,
}: {
  children: (isActive: boolean) => React.ReactNode
  path: string
  exact?: boolean
}) {
  const pathname = usePathname()
  const isActive = exact ? pathname === path : pathname.startsWith(path)
  return <>{children(isActive)}</>
}

function DashboardLayoutContent({
  children,
}: {
  children: React.ReactNode
}) {
  const { setOpen, setOpenMobile } = useSidebar()
  const router = useRouter();
  const { user, loading, userRole, logout } = useAuth();
  const pathname = usePathname();
  const [is3DModalOpen, setIs3DModalOpen] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      router.replace('/login');
      return;
    }
    
    if (user && userRole) {
      if (userRole === 'encargado' && pathname.startsWith('/dashboard/asesores')) {
        router.replace('/dashboard/manager');
        return;
      }
      
      if (userRole === 'asesor' && pathname.startsWith('/dashboard/manager')) {
        router.replace('/dashboard/asesores');
        return;
      }
    }

  }, [user, loading, userRole, router, pathname]);


  const handleLogout = async () => {
    closeSidebar();
    await logout();
  }

  const closeSidebar = () => {
    setOpen(false);
    setOpenMobile(false);
  }

  if (loading || !user) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background text-foreground">
        <Loader2 className="h-8 w-8 animate-spin" />
        <span className="ml-2">Verificando sesión...</span>
      </div>
    );
  }
  
  return (
    <div className="h-screen text-white flex overflow-hidden" style={{ height: '100dvh' }}>
      <Sidebar side="left" collapsible="icon">
        <SidebarHeader>
          <Link href="/" className="flex items-center justify-center p-2 group" onClick={closeSidebar}>
            <Image src="https://firebasestorage.googleapis.com/v0/b/encaprop.firebasestorage.app/o/Captura_de_pantalla_2025-07-26_211521-removebg-preview.png?alt=media&token=8a061b1f-c64f-40f5-95ad-7b24531b1da7" alt="Encaprop Logo" width={180} height={40} className="object-contain w-36 md:w-44 group-data-[collapsible=icon]:hidden" />
            <div className="h-8 w-8 items-center justify-center rounded-lg bg-primary group-hover:bg-primary/90 transition-colors hidden group-data-[collapsible=icon]:flex">
                <Home className="h-5 w-5 text-primary-foreground" />
            </div>
          </Link>
        </SidebarHeader>
        <SidebarContent>
          <SidebarMenu>
            <SidebarMenuItem>
                <IsActiveProvider path="/dashboard/asesores" exact={true}>
                    {(isActive) => (
                      <SidebarMenuButton asChild tooltip="Panel Asesor" isActive={isActive} onClick={closeSidebar}>
                        <Link href="/dashboard/asesores" className="flex items-center gap-2">
                          <UserCircle />
                          <span>Panel Asesor</span>
                        </Link>
                      </SidebarMenuButton>
                    )}
              </IsActiveProvider>
            </SidebarMenuItem>
            <SidebarMenuItem>
                <IsActiveProvider path="/dashboard/manager">
                    {(isActive) => (
                      <SidebarMenuButton asChild tooltip="Panel Encargado" isActive={isActive} onClick={closeSidebar}>
                        <Link href="/dashboard/manager" className="flex items-center gap-2">
                          <Users />
                          <span>Panel Encargado</span>
                        </Link>
                      </SidebarMenuButton>
                    )}
                </IsActiveProvider>
            </SidebarMenuItem>
            <SidebarMenuItem>
                <IsActiveProvider path="/dashboard/notices">
                    {(isActive) => (
                      <SidebarMenuButton asChild tooltip="Avisos y Alertas" isActive={isActive} onClick={closeSidebar}>
                        <Link href="/dashboard/notices" className="flex items-center gap-2">
                          <Bell />
                          <span>Avisos y Alertas</span>
                        </Link>
                      </SidebarMenuButton>
                    )}
                </IsActiveProvider>
            </SidebarMenuItem>
            <SidebarMenuItem>
                <IsActiveProvider path="/dashboard/futbol">
                    {(isActive) => (
                      <SidebarMenuButton asChild tooltip="Juego Futbol" isActive={isActive} onClick={closeSidebar}>
                        <Link href="/dashboard/futbol" className="flex items-center gap-2">
                          <Dribbble />
                          <span>Juego Futbol</span>
                        </Link>
                      </SidebarMenuButton>
                    )}
                </IsActiveProvider>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <Dialog open={is3DModalOpen} onOpenChange={setIs3DModalOpen}>
                <DialogTrigger asChild>
                  <SidebarMenuButton tooltip="TU IMAGEN 3D" onClick={closeSidebar} className="flex items-center gap-2">
                    <Box />
                    <span>TU IMAGEN 3D</span>
                  </SidebarMenuButton>
                </DialogTrigger>
                <DialogContent className="max-w-4xl w-full h-[80vh] p-0 bg-gray-900 border-gray-700">
                  <div className="relative w-full h-full">
                    <iframe
                      src="https://figure-gen-c229081e.base44.app"
                      className="w-full h-full border-0"
                      allow="camera; microphone"
                    ></iframe>
                    <button
                      onClick={() => setIs3DModalOpen(false)}
                      className="absolute top-2 right-2 p-1 rounded-full bg-black/50 text-white hover:bg-black/70 transition-colors z-10"
                      aria-label="Cerrar"
                    >
                      <X className="h-6 w-6" />
                    </button>
                  </div>
                </DialogContent>
              </Dialog>
            </SidebarMenuItem>
            
            <SidebarMenuItem>
               <Dialog>
                  <DialogTrigger asChild>
                    <SidebarMenuButton tooltip="Haz Deportes" className="flex items-center gap-2 cursor-pointer">
                      <HeartPulse />
                      <span>Haz Deportes</span>
                    </SidebarMenuButton>
                  </DialogTrigger>
                  <DialogContent className="max-w-md bg-slate-100 border-slate-200 text-slate-900">
                     <DialogHeader>
                        <DialogTitle className="sr-only">Centro Deportivo SUTERH</DialogTitle>
                     </DialogHeader>
                      <Card className="bg-transparent border-0 shadow-none">
                          <CardHeader className="p-4 text-center">
                              <CardTitle className="text-primary text-2xl">Centro Deportivo SUTERH</CardTitle>
                              <CardDescription className="text-slate-500">Gimnasia, deportes y recreación para afiliados y la comunidad.</CardDescription>
                          </CardHeader>
                          <CardContent className="p-4 space-y-4">
                              <div>
                                  <h4 className="font-semibold text-slate-800">Ubicación y Contacto</h4>
                                  <p className="text-slate-600">Dirección: Humahuaca 3850, CABA</p>
                                  <p className="text-slate-600">Teléfono: 4862-7925</p>
                              </div>
                              <div>
                                  <h4 className="font-semibold text-slate-800">Características Principales</h4>
                                  <ul className="list-disc list-inside space-y-1 text-slate-600 mt-2">
                                      <li>Equipos de última generación.</li>
                                      <li>Tres piletas (una de competición).</li>
                                      <li>Coordinación deportiva por Megatlón.</li>
                                      <li>Beneficios para afiliados Suterh.</li>
                                  </ul>
                              </div>
                          </CardContent>
                      </Card>
                  </DialogContent>
                </Dialog>
            </SidebarMenuItem>

            <SidebarMenuItem>
                <IsActiveProvider path="/dashboard/chat">
                    {(isActive) => (
                       <SidebarMenuButton asChild tooltip="Mis Chats" isActive={isActive} onClick={closeSidebar}>
                          <Link href="/dashboard/chat" className="flex items-center gap-2">
                            <MessageSquare />
                            <span>Mis Chats</span>
                          </Link>
                        </SidebarMenuButton>
                    )}
                </IsActiveProvider>
            </SidebarMenuItem>
             <SidebarMenuItem>
                <IsActiveProvider path="/dashboard/videotutorials">
                  {(isActive) => (
                    <SidebarMenuButton asChild tooltip="Videotutoriales" isActive={isActive} onClick={closeSidebar}>
                      <Link href="/dashboard/videotutorials" className="flex items-center gap-2">
                          <Video />
                          <span>Videotutoriales</span>
                      </Link>
                    </SidebarMenuButton>
                  )}
                </IsActiveProvider>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <IsActiveProvider path="/dashboard/slideshow">
                {(isActive) => (
                  <SidebarMenuButton asChild tooltip="Guía de Uso" isActive={isActive} onClick={closeSidebar}>
                    <Link href="/dashboard/slideshow" className="flex items-center gap-2">
                        <Presentation />
                        <span>Guía de Uso</span>
                    </Link>
                  </SidebarMenuButton>
                )}
              </IsActiveProvider>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <IsActiveProvider path="/dashboard/settings">
                {(isActive) => (
                  <SidebarMenuButton asChild tooltip="Ajustes" isActive={isActive} onClick={closeSidebar}>
                    <Link href="/dashboard/settings" className="flex items-center gap-2">
                        <Settings />
                        <span>Ajustes</span>
                    </Link>
                  </SidebarMenuButton>
                )}
              </IsActiveProvider>
            </SidebarMenuItem>
             <SidebarMenuItem>
                <SidebarMenuButton asChild tooltip="Cerrar Sesión" onClick={handleLogout}>
                  <button className="w-full flex items-center gap-2">
                      <LogOut />
                      <span>Cerrar Sesión</span>
                  </button>
                </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarContent>
        <SidebarFooter className="hidden md:flex">
          <SidebarMenu>
            <SidebarMenuItem>
                <IsActiveProvider path="/dashboard/settings">
                    {(isActive) => (
                        <SidebarMenuButton asChild variant="outline" size="lg" isActive={isActive} onClick={closeSidebar}>
                          <Link href="/dashboard/settings" className="flex items-center gap-2">
                            <Avatar className="size-8">
                              <AvatarImage src="https://placehold.co/40x40" data-ai-hint="person portrait" />
                              <AvatarFallback>{user?.displayName?.charAt(0) || user?.email?.charAt(0) || 'U'}</AvatarFallback>
                            </Avatar>
                            <div className="flex w-full flex-col items-start text-left">
                              <span className="font-medium">{user?.displayName || 'Usuario'}</span>
                              <span className="text-xs text-sidebar-foreground/70">
                                {user?.email}
                              </span>
                            </div>
                          </Link>
                        </SidebarMenuButton>
                    )}
                </IsActiveProvider>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      </Sidebar>
      
      <SidebarInset className="flex flex-col flex-1 h-full overflow-hidden">
        <header className="flex h-12 shrink-0 items-center justify-between border-b border-white/10 px-4">
          <div className="flex items-center gap-2">
            <SidebarTrigger />
            <HeaderTitle />
          </div>
          <Button asChild className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/20 transition-transform duration-300 hover:scale-105">
            <Link href="/dashboard/invite">
              <Gift className="mr-2 h-4 w-4" />
              Invitar
            </Link>
          </Button>
        </header>
        
        <main className="flex-1 p-6 bg-transparent overflow-auto">
            {children}
        </main>
      </SidebarInset>
    </div>
  )
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <SidebarProvider>
      <DashboardLayoutContent>{children}</DashboardLayoutContent>
    </SidebarProvider>
  )
}

    