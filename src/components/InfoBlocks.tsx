"use client";

import * as React from "react";
import { Video, X } from "lucide-react";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";

const InfoCard = ({ title, children }: { title: string, children: React.ReactNode }) => (
  <div className="bg-black/20 backdrop-blur-sm border border-white/10 rounded-2xl shadow-lg p-8 h-full flex flex-col">
    <h3 className="text-2xl font-bold text-white mb-4">{title}</h3>
    <div className="space-y-3 text-slate-200 flex-grow">
      {children}
    </div>
  </div>
);

export function InfoBlocks() {
  const [isVideoOpen, setIsVideoOpen] = React.useState(false);
  const videoUrl = "https://firebasestorage.googleapis.com/v0/b/encaprop.firebasestorage.app/o/V%C3%ADdeo%20sin%20t%C3%ADtulo%20%E2%80%90%20Hecho%20con%20Clipchamp.mp4?alt=media&token=eca737f8-db4c-4ed5-bf54-bfd3c123de8d";

  return (
    <div className="mb-16 grid grid-cols-1 md:grid-cols-2 gap-8">
      <InfoCard title="¿Cómo funciona para Asesor?">
        <p>
          EncaProp es solo el <strong>primer contacto</strong>. La exclusiva y la gestión siguen siendo tuyas. El encargado no firma nada ni habla de precios.
        </p>
        <p className="text-sm italic text-slate-400">
          *EncaProp no intermedia ni sustituye a las inmobiliarias.
        </p>
      </InfoCard>
      <InfoCard title="¿Qué hace el Conserje?">
        <>
          <p>
            Toca "Publicar aviso", elige piso alto / medio / bajo y listo: <strong>sin nombre, sin precio, sin drama.</strong>
          </p>
          <p className="text-sm italic text-slate-400">
            Se borra automáticamente a los 7 días si no pasa nada.
          </p>
          <div className="mt-4 pt-4 border-t border-white/10">
            <Dialog open={isVideoOpen} onOpenChange={setIsVideoOpen}>
              <DialogTrigger asChild>
                 <button
                    className="w-full text-center font-semibold text-white bg-primary/80 hover:bg-primary border border-white/20 rounded-lg p-3 transition-colors flex items-center justify-center gap-2"
                  >
                    <Video className="h-5 w-5" />
                    Accede al Video Tutorial para Encargado
                  </button>
              </DialogTrigger>
              <DialogContent className="max-w-4xl w-full p-0 bg-black border-0">
                  <div className="relative aspect-video">
                     <video 
                        src={videoUrl} 
                        controls 
                        autoPlay
                        className="w-full h-full rounded-lg"
                      >
                      </video>
                       <button 
                        onClick={() => setIsVideoOpen(false)}
                        className="absolute top-2 right-2 p-1 rounded-full bg-black/50 text-white hover:bg-black/70 transition-colors z-10"
                        aria-label="Cerrar video"
                      >
                          <X className="h-6 w-6" />
                      </button>
                  </div>
              </DialogContent>
            </Dialog>
          </div>
        </>
      </InfoCard>
    </div>
  );
}