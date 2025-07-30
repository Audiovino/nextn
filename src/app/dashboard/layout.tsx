
"use client"
import Link from "next/link"
import Image from "next/image"
import {
  Home,
  Users,
  MessageSquare,
  Settings,
  LogOut,
  Gift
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
  const closeSidebar = () => {
    setOpen(false)
    setOpenMobile(false)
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
                      <Link href="/dashboard" passHref legacyBehavior>
                        <SidebarMenuButton tooltip="Panel Asesor" isActive={isActive} asChild onClick={closeSidebar}>
                            <a>
                              <Home />
                              <span>Panel Asesor</span>
                            </a>
                        </SidebarMenuButton>
                      </Link>
                    )}
              </IsActiveProvider>
            </SidebarMenuItem>
            <SidebarMenuItem>
                <IsActiveProvider path="/dashboard/manager">
                    {(isActive) => (
                      <Link href="/dashboard/manager" passHref legacyBehavior>
                        <SidebarMenuButton tooltip="Encargado" isActive={isActive} asChild onClick={closeSidebar}>
                            <a>
                              <Users />
                              <span>Panel Encargado</span>
                            </a>
                        </SidebarMenuButton>
                      </Link>
                    )}
                </IsActiveProvider>
            </SidebarMenuItem>
            <SidebarMenuItem>
                <IsActiveProvider path="/dashboard/chat">
                    {(isActive) => (
                      <Link href="/dashboard/chat" passHref legacyBehavior>
                        <SidebarMenuButton tooltip="Chats" isActive={isActive} asChild onClick={closeSidebar}>
                           <a>
                            <MessageSquare />
                            <span>Mis Chats</span>
                           </a>
                        </SidebarMenuButton>
                      </Link>
                    )}
                </IsActiveProvider>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <IsActiveProvider path="/dashboard/settings">
                {(isActive) => (
                  <Link href="/dashboard/settings" passHref legacyBehavior>
                    <SidebarMenuButton tooltip="Ajustes" isActive={isActive} asChild onClick={closeSidebar}>
                        <a>
                          <Settings />
                          <span>Ajustes</span>
                        </a>
                    </SidebarMenuButton>
                  </Link>
                )}
              </IsActiveProvider>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarContent>
        <SidebarFooter className="hidden md:flex">
          <SidebarMenu>
            <SidebarMenuItem>
              <Link href="/login" passHref legacyBehavior>
                  <SidebarMenuButton tooltip="Cerrar Sesión" asChild onClick={closeSidebar}>
                    <a>
                      <LogOut />
                      <span>Cerrar Sesión</span>
                    </a>
                  </SidebarMenuButton>
              </Link>
            </SidebarMenuItem>
            <SidebarMenuItem>
                <IsActiveProvider path="/dashboard/settings">
                    {(isActive) => (
                      <Link href="/dashboard/settings" passHref legacyBehavior>
                        <SidebarMenuButton variant="outline" size="lg" isActive={isActive} asChild onClick={closeSidebar}>
                          <a>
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
                          </a>
                        </SidebarMenuButton>
                      </Link>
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
          <Link href="/dashboard/invite" passHref legacyBehavior>
            <Button asChild className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/20 transition-transform duration-300 hover:scale-105">
              <a>
                <Gift className="mr-2 h-4 w-4" />
                Invitar
              </a>
            </Button>
          </Link>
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
