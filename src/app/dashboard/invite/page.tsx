
"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { QRCode } from "@/components/qr-code";
import { Copy, QrCode } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { toPng } from 'html-to-image';

export default function InvitePage() {
  const [inviteLink, setInviteLink] = React.useState("");
  const qrCodeRef = React.useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  React.useEffect(() => {
    const link = `${window.location.origin}/register`;
    setInviteLink(link);
  }, []);

  const handleCopyToClipboard = () => {
    if (!inviteLink) return;
    navigator.clipboard.writeText(inviteLink).then(() => {
      toast({
        title: "¡Copiado!",
        description: "El enlace de invitación se copió a tu portapapeles.",
      });
    }).catch(err => {
      console.error('Failed to copy: ', err);
      toast({
        variant: "destructive",
        title: "Error",
        description: "No se pudo copiar el enlace.",
      });
    });
  };

  const handleDownloadQR = React.useCallback(() => {
    if (qrCodeRef.current === null) {
      return;
    }

    toPng(qrCodeRef.current, { cacheBust: true })
      .then((dataUrl) => {
        const link = document.createElement('a');
        link.download = 'encaprop-invitacion-qr.png';
        link.href = dataUrl;
        link.click();
      })
      .catch((err) => {
        console.error(err);
        toast({
            variant: "destructive",
            title: "Error al descargar",
            description: "No se pudo generar la imagen del QR.",
        });
      });
  }, [qrCodeRef, toast]);


  const handleShareOnWhatsApp = () => {
    if (!inviteLink) return;
    const message = encodeURIComponent(`¡Hola! Te invito a unirte a EncaProp, la plataforma que conecta encargados y asesores. Registrate acá: ${inviteLink}`);
    window.open(`https://api.whatsapp.com/send?text=${message}`, '_blank');
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 text-white">
      <Card className="bg-slate-900/60 backdrop-blur-sm border border-slate-700/50">
        <CardHeader>
          <CardTitle>Invitá a tus Colegas</CardTitle>
          <CardDescription className="text-slate-300">
            Compartí la plataforma y ayudá a crecer la red de contactos. Más contactos, más oportunidades para todos.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col md:flex-row items-center gap-6">
          <div ref={qrCodeRef} className="p-4 border rounded-lg bg-slate-800/50 border-slate-600">
            {inviteLink ? (
              <QRCode value={inviteLink} size={160} />
            ) : (
              <div className="w-[160px] h-[160px] bg-muted rounded-md animate-pulse" />
            )}
          </div>
          <div className="flex-1 text-center md:text-left">
            <h3 className="font-semibold text-lg">Tu QR Personal</h3>
            <p className="text-slate-300 mt-1">
              Imprimilo y pegalo en la portería o mostralo desde tu celular para un registro rápido.
            </p>
             <Button variant="outline" className="mt-4 text-white bg-white/10 hover:bg-white/20 border-white/20" onClick={handleDownloadQR}>
              <QrCode className="mr-2 h-4 w-4" /> Descargar QR
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-slate-900/60 backdrop-blur-sm border border-slate-700/50">
        <CardHeader>
            <CardTitle>Compartir Enlace</CardTitle>
            <CardDescription className="text-slate-300">Copiá y pegá tu enlace de invitación personal donde quieras.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
            <div>
                <Label htmlFor="invite-link" className="text-slate-300">Tu enlace de invitación</Label>
                <div className="flex gap-2 mt-1">
                    <Input id="invite-link" value={inviteLink} readOnly className="bg-slate-800/50 border-slate-600 text-white placeholder:text-slate-400" />
                    <Button variant="outline" size="icon" onClick={handleCopyToClipboard} disabled={!inviteLink} className="text-white bg-white/10 hover:bg-white/20 border-white/20">
                        <Copy className="h-4 w-4"/>
                        <span className="sr-only">Copiar enlace</span>
                    </Button>
                </div>
            </div>
             <Button className="w-full md:w-auto bg-[#25D366] hover:bg-[#25D366]/90 text-white" onClick={handleShareOnWhatsApp} disabled={!inviteLink}>
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-2 h-5 w-5"><path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38c1.45.79 3.08 1.21 4.79 1.21h.01c5.46 0 9.91-4.45 9.91-9.91s-4.45-9.91-9.91-9.91zM17.51 14.38c-.27-.14-1.59-.78-1.84-.87-.25-.09-.43-.14-.62.14-.19.27-.7.87-.86 1.04-.16.17-.32.19-.59.05-.27-.14-1.14-.42-2.17-1.33-.81-.72-1.36-1.61-1.52-1.88-.16-.27-.02-.42.12-.56.13-.12.27-.32.41-.48.14-.17.19-.27.29-.46.1-.19.05-.37-.02-.51s-.62-1.49-.84-2.04c-.23-.55-.46-.48-.62-.48-.15 0-.32-.02-.49-.02s-.43.07-.65.36c-.22.29-.86.84-.86 2.06 0 1.22.88 2.39 1 2.56.12.17 1.71 2.61 4.14 3.63.59.25 1.04.4 1.4.52.59.18 1.13.16 1.56.1.47-.07 1.59-.65 1.81-1.28.23-.63.23-1.17.16-1.28l-.26-.14z"></path></svg>
                Compartir con un colega
            </Button>
        </CardContent>
      </Card>
    </div>
  )
}
