
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function TrucoPage() {
  return (
    <div className="max-w-4xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle>EncaTruco</CardTitle>
          <CardDescription>
            Sección en construcción. ¡Vuelve pronto para descubrir nuevas estrategias!
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-64 border-2 border-dashed rounded-lg">
            <p className="text-muted-foreground">Próximamente...</p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
