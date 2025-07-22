"use client";

import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Home } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // In a real app, you'd handle role-based redirection
    router.push("/dashboard");
  }

  return (
    <div className="flex items-center justify-center min-h-screen p-4">
      <div className="absolute top-4 left-4">
          <Link href="/" className="flex items-center gap-2 group text-white hover:text-accent transition-colors">
              <Home className="h-7 w-7" />
              <span className="sr-only">Volver al inicio</span>
          </Link>
      </div>
      <div className="absolute inset-0 bg-grid-slate-700/[0.05] bg-[bottom_1px_center] [mask-image:linear-gradient(to_bottom,transparent,black_30%,black_70%,transparent)]"></div>
      <Card className="mx-auto max-w-sm w-full z-10 bg-slate-900/80 backdrop-blur-sm border-slate-700/50">
        <CardHeader>
          <div className="flex justify-center items-center mb-4">
            <Link href="/" className="flex items-center gap-2 group">
                <div className="p-2 rounded-full bg-accent/20">
                  <Home className="h-8 w-8 text-accent transition-transform duration-300 group-hover:scale-110" />
                </div>
            </Link>
          </div>
          <CardTitle className="text-2xl text-center">Ingresar</CardTitle>
          <CardDescription className="text-center">
            Accedé a tu cuenta para ver nuevas oportunidades.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="tu@email.com"
                required
                className="bg-slate-800 border-slate-700 focus:ring-accent"
              />
            </div>
            <div className="grid gap-2">
              <div className="flex items-center">
                <Label htmlFor="password">Contraseña</Label>
                <Link href="#" className="ml-auto inline-block text-sm underline hover:text-accent">
                  ¿Olvidaste tu contraseña?
                </Link>
              </div>
              <Input id="password" type="password" required className="bg-slate-800 border-slate-700 focus:ring-accent"/>
            </div>
            <Button type="submit" className="w-full bg-accent hover:bg-accent/90 text-accent-foreground mt-2">
              Ingresar
            </Button>
          </form>
          <div className="mt-4 text-center text-sm">
            ¿No tenés una cuenta?{" "}
            <Link href="/register" className="underline hover:text-accent">
              Registrate
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
