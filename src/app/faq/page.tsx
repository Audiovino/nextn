

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import Link from "next/link";
import Image from 'next/image';

const faqs = [
    {
        question: "¿Cómo se entera un asesor de que hay un interés en mi edificio?",
        answer: "Solo ve la zona y la planta (p. ej. “Palermo – piso alto”). Tu nombre, número de unidad o teléfono no se muestran."
    },
    {
        question: "¿Cómo hablan por primera vez?",
        answer: "Se abre un chat interno ultra-liviano dentro de la plataforma. Ningún dato personal se comparte automáticamente."
    },
    {
        question: "¿Pueden ver mi WhatsApp, mail o teléfono?",
        answer: "No, a menos que tú mismo lo escribas dentro del chat. EncaProp nunca muestra esos datos."
    },
    {
        question: "¿Y si quiero pasar a WhatsApp o reunirme?",
        answer: "Puedes proponerlo dentro del chat. La decisión es tuya y la del asesor. También puedes cerrar o silenciar el chat cuando quieras."
    }
]

export default function FaqPage() {
    return (
        <div className="min-h-screen bg-cover bg-center bg-no-repeat bg-fixed text-white" style={{backgroundImage: "url('https://archive.org/download/fire-shot-capture-129-my-virtual-showroom-tu-apartamento-en-el-mejor-proyecto-ww/dreamina-2025-07-07-9841-video%20de%20vista%20aerea%20acercandose%20lentamn....jpeg')"}}>
            <header className="sticky top-0 z-20 py-4 px-4 md:px-8 bg-slate-900/60 backdrop-blur-sm">
                <div className="container mx-auto flex">
                    <Link href="/" className="flex items-center gap-2 group">
                         <Image
                            src="https://archive.org/download/captura-de-pantalla-2025-07-23-150113/Captura%20de%20pantalla%202025-07-23%20150113.png"
                            alt="EncaProp Logo"
                            width={128}
                            height={40}
                            className="h-10 w-32 object-contain"
                          />
                    </Link>
                </div>
            </header>
            <main className="container mx-auto px-4 py-12 md:py-20">
                <div className="max-w-3xl mx-auto p-8 rounded-xl bg-slate-900/60 backdrop-blur-sm">
                    <div className="text-center mb-12">
                        <h1 className="text-4xl md:text-5xl font-bold">Preguntas Frecuentes</h1>
                        <p className="text-slate-300 mt-4">Respuestas a las dudas más comunes sobre la plataforma.</p>
                    </div>
                    <Accordion type="single" collapsible className="w-full">
                        {faqs.map((faq, index) => (
                            <AccordionItem key={index} value={`item-${index}`} className="border-slate-700 bg-white/5 rounded-lg mb-4 px-4">
                                <AccordionTrigger className="text-left text-lg hover:no-underline text-white">{faq.question}</AccordionTrigger>
                                <AccordionContent className="text-slate-400 text-base">
                                    {faq.answer}
                                </AccordionContent>
                            </AccordionItem>
                        ))}
                    </Accordion>
                     <div className="text-center mt-8 text-slate-400">
                        <Link href="/legal" className="hover:text-accent">Términos y Privacidad</Link>
                    </div>
                </div>
            </main>
        </div>
    )
}
