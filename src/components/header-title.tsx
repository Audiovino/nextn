
"use client"

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

function getTitleFromPathname(pathname: string) {
    const pathSegments = pathname.split('/').filter(Boolean);
    let currentTitle = 'Panel'; // Default title

    if (pathSegments.length > 1) {
        const lastSegment = pathSegments[pathSegments.length - 1];
        if (pathSegments[1] === 'chat' && pathSegments.length > 2) {
             currentTitle = 'Chat';
        } else {
            // Capitalize the first letter and replace hyphens
            currentTitle = lastSegment.charAt(0).toUpperCase() + lastSegment.slice(1).replace('-', ' ');
            // Specific mapping
            if (lastSegment === 'manager') currentTitle = 'Panel Encargado';
            if (lastSegment === 'asesores') currentTitle = 'Panel Asesor';
            if (lastSegment === 'truco') currentTitle = 'Juego Truco';
            if (lastSegment === 'chat') currentTitle = 'Mis Chats';
            if (lastSegment === 'videotutorials') currentTitle = 'Videotutoriales';
            if (lastSegment === 'slideshow') currentTitle = 'Guía de Uso';
            if (lastSegment === 'notices') currentTitle = 'Avisos y Alertas';
             if (lastSegment === 'settings') currentTitle = 'Ajustes';
             if (lastSegment === 'invite') currentTitle = 'Invitar a Colegas';
             if (lastSegment === 'futbol') currentTitle = 'Juego de Pronósticos';
        }
    }
    
    return currentTitle;
}

export function HeaderTitle() {
  const pathname = usePathname();
  const [title, setTitle] = useState(getTitleFromPathname(pathname));

  useEffect(() => {
    setTitle(getTitleFromPathname(pathname));
  }, [pathname]);

  return <h1 className="text-lg font-semibold">{title}</h1>;
}

    