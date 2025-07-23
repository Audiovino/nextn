

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Home } from "lucide-react";
import Link from "next/link";
import Image from 'next/image';

const faqs = [
    {
        question: "¿Necesito tener matrícula de corredor para usar la app como asesor?",
        answer: "No, no es obligatorio. La app está pensada para asesores que colaboran con inmobiliarias matriculadas. Solo te pedimos el nombre de la inmobiliaria que te respalda y que aceptes los términos donde declaras que toda operación final será gestionada por un profesional habilitado."
    },
    {
        question: "¿La app interviene en las comisiones o en la operación?",
        answer: "No, en absoluto. EncaProp es un simple directorio de contactos para facilitar el primer encuentro. No manejamos dinero, no cobramos comisiones ni participamos en la redacción de boletos o contratos. La negociación es 100% entre las partes."
    },
    {
        question: "¿Cómo protege la app la privacidad de los vecinos?",
        answer: "La privacidad es nuestra máxima prioridad. Los encargados nunca ingresan datos personales de los vecinos (nombres, departamentos, etc.). Solo registran avisos anónimos como 'posible venta en el edificio'. El encargado es siempre el único puente de comunicación."
    },
    {
        question: "¿Qué pasa si un asesor no cumple con las normas?",
        answer: "Tenemos un sistema de reportes. Si un usuario incumple los términos, su cuenta puede ser suspendida. Además, incluimos un disclaimer legal constante y promovemos que todas las operaciones se realicen bajo la normativa vigente del Colegio de Martilleros y Corredores (CUCAI)."
    },
    {
        question: "¿Cómo funciona el chat si uno de los dos está desconectado?",
        answer: "Nuestro chat 'ultra-liviano' guarda los mensajes en tu propio dispositivo (celular o PC). Cuando la otra persona se conecte, la app enviará los mensajes pendientes. Esto reduce costos y asegura que la comunicación llegue."
    }
]

export default function FaqPage() {
    return (
        <div className="min-h-screen relative text-white">
             <Image
              src="https://archive.org/download/fire-shot-capture-129-my-virtual-showroom-tu-apartamento-en-el-mejor-proyecto-ww/dreamina-2025-07-07-9841-video%20de%20vista%20aerea%20acercandose%20lentamn....jpeg"
              alt="Cityscape background"
              layout="fill"
              objectFit="cover"
              className="fixed inset-0 z-0"
            />
            <div className="fixed inset-0 bg-black/70 z-0"/>
            <div className="relative z-10">
                <header className="py-4 px-4 md:px-8">
                    <div className="container mx-auto flex">
                        <Link href="/" className="flex items-center gap-2 group">
                             <Image
                                src="https://archive.org/download/a-3d-vector-logo-design-for-the-tech-pla_I_8GqjHNQa-rxh2mGP5x_A_70zqsX-gTqK2DUXuZ2Y9cA/logo.png"
                                alt="EncaProp Logo"
                                width={128}
                                height={40}
                                className="h-10 w-32 object-contain"
                              />
                        </Link>
                    </div>
                </header>
                <main className="container mx-auto px-4 py-12 md:py-20">
                    <div className="max-w-3xl mx-auto">
                        <div className="text-center mb-12">
                            <h1 className="text-4xl md:text-5xl font-bold text-white">Preguntas Frecuentes</h1>
                            <p className="text-slate-300 mt-4">Respuestas a las dudas más comunes sobre la plataforma.</p>
                        </div>
                        <Accordion type="single" collapsible className="w-full">
                            {faqs.map((faq, index) => (
                                <AccordionItem key={index} value={`item-${index}`} className="bg-slate-800/50 border-slate-700/50 rounded-lg mb-4 px-4">
                                    <AccordionTrigger className="text-left text-lg hover:no-underline text-white">{faq.question}</AccordionTrigger>
                                    <AccordionContent className="text-slate-300">
                                        {faq.answer}
                                    </AccordionContent>
                                </AccordionItem>
                            ))}
                        </Accordion>
                    </div>
                </main>
            </div>
        </div>
    )
}
