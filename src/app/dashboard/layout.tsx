"use client"

import Link from "next/link"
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

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const isActive = (path: string) => {
    // Exact match for /dashboard
    if (path === "/dashboard") {
      return pathname === path;
    }
    // Starts with for other paths
    return pathname.startsWith(path);
  }

  return (
    <SidebarProvider>
      <Sidebar side="left" collapsible="icon">
        <SidebarHeader>
          <Link href="/" className="flex items-center gap-2 p-2 group">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary group-hover:bg-primary/90 transition-colors">
              <Home className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="font-semibold text-lg">EncaProp</span>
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
              <SidebarMenuButton tooltip="Invitar" isActive={isActive("/dashboard/invite")} asChild>
                <Link href="/dashboard/invite">
                  <Gift />
                  <span>Invitar Colegas</span>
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
               <SidebarMenuButton variant="outline" size="lg" asChild>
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
            <SidebarTrigger />
            <HeaderTitle />
        </header>
        <main className="flex-1 p-4 md:p-6 lg:p-8 bg-background">
            {children}
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}
