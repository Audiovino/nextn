"use client";

import { Button } from "@/components/ui/button";
import { Home } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

export function HomeButton() {
    const [isMounted, setIsMounted] = useState(false);

    useEffect(() => {
        setIsMounted(true);
    }, []);

    if (!isMounted) {
        return null;
    }

    return (
      <Link href="/" aria-label="Volver al Inicio">
        <Button
          variant="default"
          size="icon"
          className="fixed bottom-6 right-6 h-12 w-12 rounded-full shadow-2xl bg-accent hover:bg-accent/90 text-accent-foreground z-50"
        >
          <Home className="h-6 w-6" />
          <span className="sr-only">Volver al Inicio</span>
        </Button>
      </Link>
    )
}
