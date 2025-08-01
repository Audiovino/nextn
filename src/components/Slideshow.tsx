
"use client";

import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight, UserPlus, LogIn, Search, MessageSquare } from 'lucide-react';
import { Card } from './ui/card';

const slides = [
  {
    title: "Proceso de Creación de Cuenta",
    steps: [
      { number: 1, title: "Visite el sitio web", description: "Ingrese a www.encaprop.com desde su navegador" },
      { number: 2, title: "Haga clic en \"Crear Cuenta\"", description: "Busque el botón en la esquina superior derecha" },
      { number: 3, title: "Seleccione su rol", description: "Presione el botón \"Soy Encargado\"" },
      { number: 4, title: "Complete el formulario", description: "Ingrese email, contraseña y acepte términos" }
    ]
  },
  {
    title: "Informar una Oportunidad",
    steps: [
      { number: 1, title: "Acceda a su cuenta", description: "Inicie sesión con sus credenciales de encargado" },
      { number: 2, title: "Crear nuevo aviso", description: "Localice el botón para \"anotar una charla\"" },
      { number: 3, title: "Complete el formulario", description: "Indique de forma anónima la disponibilidad" },
      { number: 4, title: "Publique el aviso", description: "La plataforma notificará a los asesores relevantes" }
    ]
  },
  {
    title: "Iniciar Sesión y Gestionar Comunicaciones",
    loginSteps: [
      "Visite www.encaprop.com",
      "Haga clic en \"Ingresar\"",
      "Introduzca su email y contraseña",
      "Pulse el botón \"Ingresar\""
    ],
    commsSteps: [
      "Esté atento a notificaciones",
      "Abra el chat privado",
      "Controle la información compartida",
      "Finalice cuando desee"
    ]
  }
];

const StepCard = ({ number, title, description }: { number: number, title: string, description: string }) => (
  <div className="bg-slate-800/50 p-4 rounded-lg flex flex-col h-full">
    <div className="flex items-center gap-3 mb-2">
      <div className="flex-shrink-0 bg-primary h-6 w-6 rounded-full flex items-center justify-center text-sm font-bold text-primary-foreground">{number}</div>
      <h4 className="font-semibold text-white">{title}</h4>
    </div>
    <div>
      <p className="text-slate-300 text-sm ml-9">{description}</p>
    </div>
  </div>
);

const ActionList = ({ title, steps, icon: Icon }: { title: string, steps: string[], icon: React.ElementType }) => (
  <div className="bg-slate-800/50 p-4 rounded-lg flex-1 h-full flex flex-col">
    <h3 className="text-base font-bold text-white flex items-center gap-2 mb-3"><Icon className="h-5 w-5" /> {title}</h3>
    <ul className="space-y-2 flex-1">
      {steps.map((step, index) => (
        <li key={index} className="flex items-start gap-2 text-slate-300 text-sm">
          <span className="font-bold text-primary">{index + 1}.</span>
          <span>{step}</span>
        </li>
      ))}
    </ul>
  </div>
);

const FakeChat = () => (
    <div className="bg-slate-800/50 p-4 rounded-lg flex-1">
        <h3 className="text-base font-bold text-white flex items-center gap-2 mb-3"><MessageSquare className="h-5 w-5" /> Gestionar Comunicaciones</h3>
        <div className="space-y-2 text-sm">
            <div className="bg-primary text-primary-foreground p-2 rounded-lg rounded-br-none self-end max-w-[80%] ml-auto">
                <p className="font-bold text-xs">Asesor:</p>
                <p>¡Hola! Vi el aviso, me interesa.</p>
            </div>
            <div className="bg-slate-700 p-2 rounded-lg rounded-bl-none self-start max-w-[80%]">
                <p className="font-bold text-xs">Encargado:</p>
                <p>Buenas, te comento más por privado.</p>
            </div>
        </div>
    </div>
)

const Slide = ({ slideData, isActive }: { slideData: (typeof slides)[0], isActive: boolean }) => (
  <div className={cn("absolute inset-0 transition-opacity duration-500 ease-in-out p-6", isActive ? "opacity-100" : "opacity-0 pointer-events-none")}>
    <h2 className="text-xl font-bold text-center text-white mb-4">{slideData.title}</h2>
    {'steps' in slideData ? (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {(slideData.steps || []).map(step => <StepCard key={step.number} {...step} />)}
      </div>
    ) : (
      <div className="flex flex-col md:flex-row gap-4 h-full">
         <ActionList title="Iniciar Sesión" steps={slideData.loginSteps || []} icon={LogIn}/>
         <div className="flex flex-col gap-4 flex-1">
            <ActionList title="Gestionar Comunicaciones" steps={slideData.commsSteps || []} icon={MessageSquare}/>
            <FakeChat />
        </div>
      </div>
    )}
  </div>
);

export function Slideshow({ children }: { children?: React.ReactNode }) {
    const [currentSlide, setCurrentSlide] = useState(0);

    const nextSlide = () => setCurrentSlide((prev) => (prev + 1) % slides.length);
    const prevSlide = () => setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);

    return (
      <div className="w-full">
          <Card className="p-4 bg-slate-900/80 border-slate-700">
            <div className="flex justify-between items-center mb-4 px-2">
                <h1 className="text-lg font-bold text-white">Guía Completa: Cómo Usar EncaProp</h1>
                <div className="flex items-center gap-2 text-sm">
                    <span className="text-muted-foreground">Paso</span>
                    <span className="font-bold text-white bg-slate-700 rounded-md px-2 py-1">{currentSlide + 1} / {slides.length}</span>
                </div>
            </div>
            <div className="relative w-full aspect-video md:aspect-[2.4/1] bg-slate-900 overflow-hidden rounded-lg shadow-inner">
                {slides.map((slideData, index) => (
                    <Slide key={index} slideData={slideData} isActive={index === currentSlide} />
                ))}
            </div>
            <div className="flex justify-center items-center gap-4 mt-4">
                <Button variant="outline" size="icon" onClick={prevSlide}>
                    <ChevronLeft className="h-6 w-6" />
                </Button>
                 <div className="flex space-x-2">
                    {slides.map((_, index) => (
                        <button
                            key={index}
                            onClick={() => setCurrentSlide(index)}
                            className={cn(
                                "w-2.5 h-2.5 rounded-full transition-colors",
                                currentSlide === index ? 'bg-primary' : 'bg-slate-600 hover:bg-slate-500'
                            )}
                            aria-label={`Ir a la diapositiva ${index + 1}`}
                        />
                    ))}
                </div>
                <Button variant="outline" size="icon" onClick={nextSlide}>
                    <ChevronRight className="h-6 w-6" />
                </Button>
            </div>
          </Card>
        {children && <div className="mt-6">{children}</div>}
      </div>
    );
}
