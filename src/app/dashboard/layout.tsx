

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

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const { setOpenMobile } = useSidebar()

  return (
    <div className="bg-hero bg-cover bg-center bg-no-repeat md:bg-fixed text-white">
      <SidebarProvider>
        <Sidebar side="left" collapsible="icon">
          <SidebarHeader>
            <Link href="/" className="flex items-center justify-center p-2 group" onClick={() => setOpenMobile(false)}>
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
                          <SidebarMenuButton tooltip="Panel Asesor" isActive={isActive} asChild>
                              <Link href="/dashboard" onClick={() => setOpenMobile(false)}>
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
                          <SidebarMenuButton tooltip="Encargado" isActive={isActive} asChild>
                              <Link href="/dashboard/manager" onClick={() => setOpenMobile(false)}>
                              <Users />
                              <span>Panel Encargado</span>
                              </Link>
                          </SidebarMenuButton>
                      )}
                  </IsActiveProvider>
              </SidebarMenuItem>
              <SidebarMenuItem>
                  <IsActiveProvider path="/dashboard/chat" exact={true}>
                      {(isActive) => (
                          <SidebarMenuButton tooltip="Chats" isActive={isActive} asChild>
                              <Link href="/dashboard/chat" onClick={() => setOpenMobile(false)}>
                              <MessageSquare />
                              <span>Mis Chats</span>
                              </Link>
                          </SidebarMenuButton>
                      )}
                  </IsActiveProvider>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <IsActiveProvider path="/dashboard/settings">
                  {(isActive) => (
                      <SidebarMenuButton tooltip="Ajustes" isActive={isActive} asChild>
                          <Link href="/dashboard/settings" onClick={() => setOpenMobile(false)}>
                          <Settings />
                          <span>Ajustes</span>
                          </Link>
                      </SidebarMenuButton>
                  )}
                </IsActiveProvider>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarContent>
          <SidebarFooter>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton tooltip="Cerrar Sesión" asChild>
                  <Link href="/login" onClick={() => setOpenMobile(false)}>
                    <LogOut />
                    <span>Cerrar Sesión</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                  <IsActiveProvider path="/dashboard/settings">
                      {(isActive) => (
                        <SidebarMenuButton variant="outline" size="lg" isActive={isActive} asChild>
                          <Link href="/dashboard/settings" onClick={() => setOpenMobile(false)}>
                            <Avatar className="size-8">
                              <AvatarImage src="https://placehold.co/40x40" alt="User avatar" />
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
        <SidebarInset>
          <header className="flex h-12 items-center justify-between border-b border-white/10 bg-black/20 backdrop-blur-sm px-4">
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
          <main className="flex-1 p-6 bg-transparent">
              {children}
          </main>
        </SidebarInset>
      </SidebarProvider>
    </div>
  )
}
