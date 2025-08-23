"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Hammer } from "lucide-react";

export default function TrucoPage() {
  return (
    <div className="flex items-center justify-center h-full">
      <Card className="w-full max-w-md text-center">
        <CardHeader>
          <div className="flex justify-center mb-4">
            <Hammer className="h-12 w-12 text-primary" />
          </div>
          <CardTitle>En Construcción</CardTitle>
          <CardDescription>
            Esta sección está siendo mejorada. Vuelve pronto para disfrutar del juego de Truco.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Estamos trabajando para traerte la mejor experiencia de juego.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
