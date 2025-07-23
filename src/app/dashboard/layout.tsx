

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
} from "@/components/ui/sidebar"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { usePathname } from "next/navigation"
import { HeaderTitle } from "@/components/header-title"
import { Button } from "@/components/ui/button"

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const isActive = (path: string) => {
    // Exact match for dashboard, prefix for others
    if (path === "/dashboard") {
      return pathname === "/dashboard";
    }
    return pathname.startsWith(path);
  }

  return (
    <SidebarProvider>
      <Sidebar side="left" collapsible="icon">
        <SidebarHeader>
          <Link href="/" className="flex items-center justify-center p-2 group">
             <Image
                src="https://archive.org/download/a-3d-vector-logo-design-for-the-tech-pla_I_8GqjHNQa-rxh2mGP5x_A_70zqsX-gTqK2DUXuZ2Y9cA/a-3d-vector-logo-design-for-the-tech-pla_I_8GqjHNQa-rxh2mGP5x_A_70zqsX-gTqK2DUXuZ2Y9cA.jpeg"
                alt="EncaProp Logo"
                width={128}
                height={40}
                className="h-10 w-32 object-contain group-data-[collapsible=icon]:hidden"
              />
             <div className="h-8 w-8 items-center justify-center rounded-lg bg-primary group-hover:bg-primary/90 transition-colors hidden group-data-[collapsible=icon]:flex">
                 <Home className="h-5 w-5 text-primary-foreground" />
             </div>
          </Link>
        </SidebarHeader>
        <SidebarContent>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton tooltip="Dashboard" isActive={isActive("/dashboard")} asChild>
                <Link href="/dashboard">
                  <Home />
                  <span>Dashboard</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
             <SidebarMenuItem>
              <SidebarMenuButton tooltip="Encargado" isActive={isActive("/dashboard/manager")} asChild>
                <Link href="/dashboard/manager">
                  <Users />
                  <span>Panel Encargado</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton tooltip="Chats" isActive={isActive("/dashboard/chat")} asChild>
                <Link href="/dashboard/chat">
                  <MessageSquare />
                  <span>Mis Chats</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton tooltip="Ajustes" isActive={isActive("/dashboard/settings")} asChild>
                <Link href="/dashboard/settings">
                  <Settings />
                  <span>Ajustes</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarContent>
        <SidebarFooter>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton tooltip="Cerrar Sesión" asChild>
                <Link href="/login">
                  <LogOut />
                  <span>Cerrar Sesión</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
               <SidebarMenuButton variant="outline" size="lg" isActive={isActive("/dashboard/settings")} asChild>
                 <Link href="/dashboard/settings">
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
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <header className="flex h-12 items-center justify-between border-b bg-transparent px-4">
          <div className="flex items-center gap-2">
            <SidebarTrigger />
            <HeaderTitle />
          </div>
          <Button asChild>
            <Link href="/dashboard/invite">
              <Gift className="mr-2 h-4 w-4" />
              Invitar
            </Link>
          </Button>
        </header>
        <main className="flex-1 p-4 md:p-6 lg:p-8 bg-background">
            {children}
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}
