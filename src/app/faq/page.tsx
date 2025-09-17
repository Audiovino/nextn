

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
            <header className="sticky top-0 z-20 py-2 px-4 md:px-8 bg-slate-900/80 backdrop-blur-sm border-b border-white/10">
                <div className="container mx-auto flex">
                    <Link href="/" className="flex items-center gap-2 group">
                        <Image src="https://firebasestorage.googleapis.com/v0/b/encaprop.firebasestorage.app/o/Captura_de_pantalla_2025-07-26_211521-removebg-preview.png?alt=media&token=8a061b1f-c64f-40f5-95ad-7b24531b1da7" alt="Encaprop Logo" width={160} height={36} className="object-contain" />
                    </Link>
                </div>
            </header>
            <main className="container mx-auto px-4 py-12 md:py-20">
                <div className="max-w-3xl mx-auto p-8 md:p-10 rounded-2xl bg-black/20 backdrop-blur-sm border border-white/10 shadow-2xl">
                    <div className="text-center mb-10">
                        <h1 className="text-4xl md:text-5xl font-bold text-shadow">Preguntas Frecuentes</h1>
                        <p className="text-slate-200 mt-4 max-w-2xl mx-auto">Respuestas a las dudas más comunes sobre la plataforma.</p>
                    </div>
                    <Accordion type="single" collapsible className="w-full space-y-2">
                        {faqs.map((faq, index) => (
                            <AccordionItem key={index} value={`item-${index}`} className="border-b border-slate-700/80">
                                <AccordionTrigger className="text-left text-lg font-medium text-white hover:no-underline py-5">
                                    {faq.question}
                                </AccordionTrigger>
                                <AccordionContent className="text-slate-300 text-base pb-5">
                                    {faq.answer}
                                </AccordionContent>
                            </AccordionItem>
                        ))}
                    </Accordion>
                     <div className="text-center mt-10">
                        <Link href="/legal" className="text-slate-300 hover:text-white transition-colors">Términos y Privacidad</Link>
                    </div>
                </div>
            </main>
        </div>
    )
}
