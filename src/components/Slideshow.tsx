
"use client";

import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const slides = [
    {
        title: "EncaProp para Encargados de Edificio",
        subtitle: "Guía Completa de Uso",
        mainText: "La plataforma que conecta de manera simple, privada y eficiente a los encargados de edificio con asesores inmobiliarios",
        icons: [
            { icon: "fas fa-shield-alt", text: "Privacidad y Control" },
            { icon: "fas fa-lightbulb", text: "Oportunidades Valiosas" },
            { icon: "fas fa-rocket", text: "Simple y Eficiente" }
        ],
        footer: {
            date: "01 de Agosto, 2025",
            website: "www.encaprop.com"
        }
    },
    {
        title: "Cómo Funciona",
        subtitle: "Un Proceso Sencillo en 3 Pasos",
        mainText: "Desde la detección de una oportunidad hasta el contacto inicial, todo está diseñado para ser rápido y seguro.",
        icons: [
            { icon: "fas fa-ear-listen", text: "1. Escuchás un rumor" },
            { icon: "fas fa-bullhorn", text: "2. Creás un aviso anónimo" },
            { icon: "fas fa-comments", text: "3. Recibís un chat privado" }
        ],
        footer: {
            date: "Paso a Paso",
            website: "www.encaprop.com"
        }
    },
    {
        title: "Tu Privacidad es Prioridad",
        subtitle: "Control Absoluto de tu Información",
        mainText: "Nunca compartimos tus datos personales ni los de tus vecinos. Tú decides con quién hablar y qué información compartir.",
        icons: [
            { icon: "fas fa-user-secret", text: "Identidad Protegida" },
            { icon: "fas fa-comment-slash", text: "Chats Seguros y Privados" },
            { icon: "fas fa-user-shield", text: "Tú Tienes el Control" }
        ],
        footer: {
            date: "Seguridad y Confianza",
            website: "www.encaprop.com"
        }
    }
];


const UrbanBg = () => (
    <div className="absolute inset-0 bg-[#0a2540] -z-10">
        <svg xmlns='http://www.w3.org/2000/svg' width='100%' height='100%'>
            <defs>
                <pattern id='pattern' width='60' height='60' patternUnits='userSpaceOnUse' patternTransform='rotate(10)'>
                    <rect id='pattern-bg' width='100%' height='100%' fill='#0a2540'></rect>
                    <path fill='#13385c' d='M0 0h5v5H0zM10 0h5v5h-5zM20 0h5v5h-5zM30 0h5v5h-5zM40 0h5v5h-5zM50 0h5v5h-5zM0 10h5v5H0zM10 10h5v5h-5zM20 10h5v5h-5zM30 10h5v5h-5zM40 10h5v5h-5zM50 10h5v5h-5zM0 20h5v5H0zM10 20h5v5h-5zM20 20h5v5h-5zM30 20h5v5h-5zM40 20h5v5h-5zM50 20h5v5h-5zM0 30h5v5H0zM10 30h5v5h-5zM20 30h5v5h-5zM30 30h5v5h-5zM40 30h5v5h-5zM50 30h5v5h-5zM0 40h5v5H0zM10 40h5v5h-5zM20 40h5v5h-5zM30 40h5v5h-5zM40 40h5v5h-5zM50 40h5v5h-5zM0 50h5v5H0zM10 50h5v5h-5zM20 50h5v5h-5zM30 50h5v5h-5zM40 50h5v5h-5zM50 50h5v5h-5z'></path>
                </pattern>
            </defs>
            <rect fill='url(#pattern)' height='100%' width='100%'></rect>
        </svg>
    </div>
);

const IconDisplay = ({ icon, text }: { icon: string, text: string }) => (
    <div className="group flex flex-col items-center transition-transform duration-300 ease-in-out hover:-translate-y-2">
        <div className="bg-blue-900 bg-opacity-50 rounded-full p-4 md:p-5 mb-3 md:mb-5">
            <i className={cn(icon, "text-4xl md:text-6xl text-blue-300")}></i>
        </div>
        <p className="text-lg md:text-2xl text-center text-blue-100">{text}</p>
    </div>
);

const Slide = ({ slideData, isActive }: { slideData: typeof slides[0], isActive: boolean }) => (
    <div className={cn("absolute inset-0 flex flex-col items-center justify-between text-white transition-opacity duration-700 ease-in-out", isActive ? "opacity-100" : "opacity-0 pointer-events-none")}>
        <header className="w-full pt-8 md:pt-14 pb-4 md:pb-6 px-4 md:px-20 text-center">
            <h1 className="text-4xl md:text-6xl font-bold leading-tight tracking-wide text-blue-200">
                {slideData.title}
            </h1>
            <h2 className="text-2xl md:text-4xl font-medium mt-3 md:mt-5 text-blue-100">
                {slideData.subtitle}
            </h2>
        </header>

        <main className="flex flex-col items-center justify-center py-5 md:py-10 w-full px-4 md:px-16">
            <p className="text-xl md:text-3xl text-center mb-8 md:mb-12 max-w-4xl text-blue-100">
                {slideData.mainText}
            </p>
            <div className="flex justify-center flex-wrap gap-8 md:gap-28 mt-4 md:mt-8">
                {slideData.icons.map((iconData, index) => (
                    <IconDisplay key={index} {...iconData} />
                ))}
            </div>
        </main>

        <footer className="w-full py-4 md:py-6 px-4 md:px-16 flex justify-between items-center">
            <div className="text-lg md:text-2xl font-light text-blue-200 flex items-center gap-2">
                <i className="fas fa-calendar-alt"></i> {slideData.footer.date}
            </div>
            <div className="text-lg md:text-2xl font-light text-blue-200">
                {slideData.footer.website}
            </div>
        </footer>
    </div>
);


export function Slideshow({ children }: { children?: React.ReactNode }) {
    const [currentSlide, setCurrentSlide] = useState(0);

    const nextSlide = () => {
        setCurrentSlide((prev) => (prev + 1) % slides.length);
    };

    const prevSlide = () => {
        setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
    };

    return (
      <div>
        <div className="relative w-full aspect-video overflow-hidden rounded-lg shadow-2xl">
            <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0-beta3/css/all.min.css" />
            <UrbanBg />
            
            {slides.map((slideData, index) => (
                <Slide key={index} slideData={slideData} isActive={index === currentSlide} />
            ))}

            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex space-x-2 z-10">
                {slides.map((_, index) => (
                    <button
                        key={index}
                        onClick={() => setCurrentSlide(index)}
                        className={cn(
                            "w-3 h-3 rounded-full transition-colors",
                            currentSlide === index ? 'bg-blue-300' : 'bg-blue-800/50'
                        )}
                        aria-label={`Go to slide ${index + 1}`}
                    />
                ))}
            </div>
            
            <Button
                variant="outline"
                size="icon"
                onClick={prevSlide}
                className="absolute left-4 top-1/2 -translate-y-1/2 z-10 bg-white/10 hover:bg-white/20 border-white/20 text-white"
            >
                <ChevronLeft className="h-6 w-6" />
                <span className="sr-only">Previous Slide</span>
            </Button>
            
            <Button
                variant="outline"
                size="icon"
                onClick={nextSlide}
                className="absolute right-4 top-1/2 -translate-y-1/2 z-10 bg-white/10 hover:bg-white/20 border-white/20 text-white"
            >
                <ChevronRight className="h-6 w-6" />
                <span className="sr-only">Next Slide</span>
            </Button>
        </div>
        {children && <div className="mt-6">{children}</div>}
      </div>
    );
}

