"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Home } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import React, { Suspense } from "react";

// Función simulada de sign-in (podés mejorarla después)
async function signInWithGoogle() {
  console.log("Signing in with Google...");
  return { success: true };
}

// Componente separado que usa useSearchParams
function LoginContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { toast } = useToast();

  const showMessage = searchParams.get("message");

  return (
    <Card className="max-w-md mx-auto mt-10">
      <CardHeader>
        <CardTitle>Iniciar sesión</CardTitle>
        <CardDescription>
          Accedé a tu cuenta o registrate con Google.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {showMessage && (
          <div className="text-sm text-red-600">{showMessage}</div>
        )}

        <Button onClick={signInWithGoogle} className="w-full">
          Iniciar sesión con Google
        </Button>

        <Link href="/">
          <Button variant="ghost" className="w-full">
            <Home className="mr-2 h-4 w-4" />
            Volver al inicio
          </Button>
        </Link>
      </CardContent>
    </Card>
  );
}

// Componente principal con Suspense
export default function LoginPage() {
  return (
    <Suspense fallback={<div className="text-center mt-10">Cargando...</div>}>
      <LoginContent />
    </Suspense>
  );
}
