
"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { TrucoGame } from "@/components/truco-game";

export default function TrucoPage() {
  return (
    <div className="max-w-4xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle>🃏 EncaTruco</CardTitle>
          <CardDescription>
            Un juego de truco simple para conectar con otros colegas. Si ya iniciaste sesión, ¡estás listo para jugar!
          </CardDescription>
        </CardHeader>
        <CardContent>
          <TrucoGame />
        </CardContent>
      </Card>
    </div>
  )
}
