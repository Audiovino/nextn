import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { QRCode } from "@/components/qr-code";
import { Copy, QrCode, MessageCircle } from "lucide-react";

export default function InvitePage() {
  const inviteLink = "https://encargados-asesores.com/invite/aBc123";

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Invitá a tus Colegas</CardTitle>
          <CardDescription>
            Compartí la plataforma y ayudá a crecer la red de contactos. Más contactos, más oportunidades para todos.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col md:flex-row items-center gap-6">
          <div className="p-4 border rounded-lg bg-background">
            <QRCode value={inviteLink} size={160} />
          </div>
          <div className="flex-1 text-center md:text-left">
            <h3 className="font-semibold text-lg">Tu QR Personal</h3>
            <p className="text-muted-foreground mt-1">
              Imprimilo y pegalo en la portería o mostralo desde tu celular para un registro rápido.
            </p>
             <Button variant="outline" className="mt-4">
              <QrCode className="mr-2 h-4 w-4" /> Descargar QR
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
            <CardTitle>Compartir Enlace</CardTitle>
            <CardDescription>Copiá y pegá tu enlace de invitación personal donde quieras.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
            <div>
                <Label htmlFor="invite-link">Tu enlace de invitación</Label>
                <div className="flex gap-2 mt-1">
                    <Input id="invite-link" value={inviteLink} readOnly />
                    <Button variant="outline" size="icon">
                        <Copy className="h-4 w-4"/>
                    </Button>
                </div>
            </div>
             <Button className="w-full md:w-auto bg-green-600 hover:bg-green-700 text-white">
                <MessageCircle className="mr-2 h-4 w-4" /> Compartir por WhatsApp
            </Button>
        </CardContent>
      </Card>
    </div>
  )
}
