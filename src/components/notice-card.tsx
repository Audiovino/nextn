

"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle, CardContent } from "@/components/ui/card";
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
    Venta: { bg: "bg-blue-100", text: "text-blue-800" },
    Compra: { bg: "bg-green-100", text: "text-green-800" },
  };

  return (
    <Card className={`flex flex-col justify-between p-4 rounded-lg bg-white text-slate-800 ${ notice.noNews ? "opacity-60" : "" }`}>
        <div>
            <div className="flex justify-between items-start">
              <CardTitle className="text-lg font-bold text-slate-900">
                {notice.building}
              </CardTitle>
              <span
                className={`px-2 py-1 text-xs font-semibold rounded-full ${
                  typeMapping[notice.type]?.bg || "bg-gray-200"
                } ${typeMapping[notice.type]?.text || "text-gray-800"}`}
              >
                {notice.type}
              </span>
            </div>
            <CardDescription className="flex items-center gap-2 mt-1 text-slate-600">
              <MapPin className="w-4 h-4" />
              {notice.location}
            </CardDescription>
        </div>
        <CardContent className="p-0 pt-2">
            <p className="text-base mt-2 text-slate-800">{notice.details}</p>
        </CardContent>
        <div className="flex items-center justify-between mt-4">
            <div className="flex items-center text-xs text-slate-600">
                <Home className="w-4 h-4 mr-2" />
                <span>Encargado: {notice.manager}</span>
            </div>
            <Button
                variant="outline"
                size="sm"
                className="text-primary border-primary/50 hover:bg-primary/10"
                asChild
            >
                <Link href={`/dashboard/chat/${notice.id}`}>
                    <MessageSquare className="mr-2 h-4 w-4" /> Contactar
                </Link>
            </Button>
        </div>
    </Card>
  );
}
