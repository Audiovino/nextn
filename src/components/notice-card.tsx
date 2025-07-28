

"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { MessageSquare, MapPin, Home } from "lucide-react";

type Notice = {
  id: number;
  building: string;
  location: string;
  type: string;
  details: string;
  manager: string;
  noNews?: boolean;
};

export function NoticeCard({ notice }: { notice: Notice }) {
  const typeMapping: { [key: string]: { bg: string, text: string } } = {
    Venta: { bg: "bg-primary", text: "text-primary-foreground" },
    Compra: { bg: "bg-blue-500", text: "text-white" },
  };

  return (
    <div className="group perspective-1000">
      <Card className="transform-style-3d relative w-full h-56 rounded-lg shadow-lg transition-transform duration-700 group-hover:[transform:rotateY(180deg)] text-white">
        {/* Front */}
        <div
          className={`backface-hidden absolute w-full h-full flex flex-col justify-between p-4 bg-black/20 backdrop-blur-sm border border-white/10 rounded-lg ${
            notice.noNews ? "opacity-60" : ""
          }`}
        >
          <div>
            <div className="flex justify-between items-start">
              <CardTitle className="text-lg font-bold text-shadow">
                {notice.building}
              </CardTitle>
              <span
                className={`px-2 py-1 text-xs font-semibold rounded-full ${
                  typeMapping[notice.type]?.bg || "bg-gray-500"
                } ${typeMapping[notice.type]?.text || "text-white"}`}
              >
                {notice.type}
              </span>
            </div>
            <CardDescription className="flex items-center gap-2 mt-1 text-slate-300">
              <MapPin className="w-4 h-4" />
              {notice.location}
            </CardDescription>
          </div>
          <p className="text-base mt-2 text-white">{notice.details}</p>
          <div className="flex items-center text-xs text-slate-200 mt-2">
            <Home className="w-4 h-4 mr-2" />
            <span>Encargado: {notice.manager}</span>
          </div>
        </div>
        {/* Back */}
        <div className="backface-hidden absolute w-full h-full [transform:rotateY(180deg)] bg-black/20 backdrop-blur-sm border border-white/10 rounded-lg flex flex-col items-center justify-center p-4">
          <h3 className="text-lg font-semibold text-white">{notice.building}</h3>
          <p className="text-sm text-center my-4 text-slate-200">
            Listo para contactar al encargado y conocer más detalles sobre esta
            oportunidad.
          </p>
          <Button
            variant="outline"
            className="text-white bg-white/10 hover:bg-white/20 border-white/20"
            asChild
          >
            <Link href={`/dashboard/chat/${notice.id}`}>
              <MessageSquare className="mr-2 h-4 w-4" /> Contactar
            </Link>
          </Button>
        </div>
      </Card>
    </div>
  );
}
