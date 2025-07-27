

"use client"

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";

export default function SettingsPage() {
  return (
    <div className="max-w-4xl mx-auto space-y-6 text-white">
      <Card className="bg-slate-900/60 backdrop-blur-sm border border-slate-700/50">
        <CardHeader>
          <CardTitle>Perfil</CardTitle>
          <CardDescription className="text-slate-200">Actualizá la información de tu cuenta.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-slate-100">Nombre</Label>
              <Input id="name" defaultValue="Lucía" className="bg-slate-800/50 border-slate-600 text-white placeholder:text-slate-400" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="agency" className="text-slate-100">Inmobiliaria / Red</Label>
              <Input id="agency" defaultValue="MegaCasas S.A." className="bg-slate-800/50 border-slate-600 text-white placeholder:text-slate-400" />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="email" className="text-slate-100">Email</Label>
            <Input id="email" type="email" defaultValue="asesor@demo.com" disabled className="bg-slate-800/80 border-slate-600 text-slate-400" />
          </div>
          <Button className="bg-primary hover:bg-primary/90 text-primary-foreground">Guardar Cambios</Button>
        </CardContent>
      </Card>
      
      <Card className="bg-slate-900/60 backdrop-blur-sm border border-slate-700/50">
        <CardHeader>
          <CardTitle>Contraseña</CardTitle>
          <CardDescription className="text-slate-200">Cambiá tu contraseña. Se recomienda usar un password manager.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="current-password" className="text-slate-100">Contraseña Actual</Label>
            <Input id="current-password" type="password" className="bg-slate-800/50 border-slate-600 text-white" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="new-password" className="text-slate-100">Nueva Contraseña</Label>
            <Input id="new-password" type="password" className="bg-slate-800/50 border-slate-600 text-white" />
          </div>
          <Button className="bg-primary hover:bg-primary/90 text-primary-foreground">Actualizar Contraseña</Button>
        </CardContent>
      </Card>

      <Card className="border-destructive/50 bg-destructive/10">
        <CardHeader>
          <CardTitle className="text-destructive">Zona de Peligro</CardTitle>
          <CardDescription className="text-destructive/80">Estas acciones son permanentes y no se pueden deshacer.</CardDescription>
        </CardHeader>
        <CardContent>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive">Eliminar mi cuenta</Button>
            </AlertDialogTrigger>
            <AlertDialogContent className="bg-slate-900/80 backdrop-blur-sm border-slate-700 text-white">
              <AlertDialogHeader>
                <AlertDialogTitle>¿Estás absolutamente seguro?</AlertDialogTitle>
                <AlertDialogDescription className="text-slate-300">
                  Esta acción no se puede deshacer. Se borrarán permanentemente tu cuenta y todos tus datos (pedidos, chats, etc.) de nuestros servidores.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel className="text-white bg-white/10 hover:bg-white/20 border-white/20">Cancelar</AlertDialogCancel>
                <AlertDialogAction className="bg-destructive hover:bg-destructive/90">Sí, eliminar cuenta</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </CardContent>
      </Card>
    </div>
  )
}
