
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
  Presentation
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
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { usePathname } from "next/navigation"
import { HeaderTitle } from "@/components/header-title"
import { Button } from "@/components/ui/button"
import React from "react"
import { AuthProvider, useAuth } from "@/context/AuthContext"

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
  const { logout } = useAuth();
  
  const closeSidebar = () => {
    setOpen(false)
    setOpenMobile(false)
  }

  const handleLogout = async () => {
    closeSidebar();
    await logout();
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
                <IsActiveProvider path="/dashboard" exact={true}>
                    {(isActive) => (
                      <SidebarMenuButton asChild tooltip="Panel Asesor" isActive={isActive} onClick={closeSidebar}>
                        <Link href="/dashboard" className="flex items-center gap-2">
                          <Home />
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
                <IsActiveProvider path="/dashboard/truco">
                    {(isActive) => (
                      <SidebarMenuButton asChild tooltip="EncaTruco" isActive={isActive} onClick={closeSidebar}>
                        <Link href="/dashboard/truco" className="flex items-center gap-2">
                          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
                          <span>EncaTruco</span>
                        </Link>
                      </SidebarMenuButton>
                    )}
                </IsActiveProvider>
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
                  <Link href="/login" className="flex items-center gap-2">
                      <LogOut />
                      <span>Cerrar Sesión</span>
                  </Link>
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
                              <AvatarFallback>U</AvatarFallback>
                            </Avatar>
                            <div className="flex w-full flex-col items-start text-left">
                              <span className="font-medium">Usuario</span>
                              <span className="text-xs text-sidebar-foreground/70">
                                asesor@demo.com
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
      <AuthProvider>
        <DashboardLayoutContent>{children}</DashboardLayoutContent>
      </AuthProvider>
    </SidebarProvider>
  )
}
