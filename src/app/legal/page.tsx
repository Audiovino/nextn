

import Link from "next/link";
import Image from "next/image";

export default function LegalPage() {
    return (
        <div className="min-h-screen bg-hero bg-cover bg-center bg-no-repeat bg-fixed text-white">
             <header className="sticky top-0 z-20 py-2 px-4 md:px-8 bg-slate-900/80 backdrop-blur-sm border-b border-white/10">
                <div className="container mx-auto flex">
                    <Link href="/" className="flex items-center gap-2 group">
                        <Image src="https://firebasestorage.googleapis.com/v0/b/encaprop.firebasestorage.app/o/Captura_de_pantalla_2025-07-26_211521-removebg-preview.png?alt=media&token=8a061b1f-c64f-40f5-95ad-7b24531b1da7" alt="Encaprop Logo" width={180} height={40} className="object-contain w-36 md:w-44" />
                    </Link>
                </div>
            </header>
            <main className="container mx-auto px-4 py-12 md:py-20">
                <div className="max-w-4xl mx-auto bg-slate-900/70 backdrop-blur-lg border border-white/10 shadow-2xl p-8 rounded-lg">
                    <h1 className="text-4xl md:text-5xl font-bold text-shadow">Términos y Privacidad</h1>

                    <h2 className="font-bold mt-8 text-2xl text-shadow">Normativa Sectorial</h2>
                    <div className="overflow-x-auto mt-4">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="border-b border-slate-700">
                                    <th className="p-3 font-semibold text-slate-200">Rubro</th>
                                    <th className="p-3 font-semibold text-slate-200">Ley / Código</th>
                                    <th className="p-3 font-semibold text-slate-200">Obligación</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr className="border-b border-slate-800">
                                    <td className="p-3 text-slate-300">Intermediación inmobiliaria</td>
                                    <td className="p-3 text-slate-300">Ley 10.973 y reglamentos del Colegio de Corredores</td>
                                    <td className="p-3 text-slate-300">Si se realiza corretaje, debe ser bajo supervisión de un Matriculado.</td>
                                </tr>
                                <tr className="border-b border-slate-800">
                                    <td className="p-3 text-slate-300">Protección de datos</td>
                                    <td className="p-3 text-slate-300">Ley 25.326</td>
                                    <td className="p-3 text-slate-300">Informar finalidad y base legal, respetar derechos ARCO.</td>
                                </tr>
                                <tr className="border-b border-slate-800">
                                    <td className="p-3 text-slate-300">Actividad empresarial</td>
                                    <td className="p-3 text-slate-300">Código Civil y Comercial arts. 1-3 y 320</td>
                                    <td className="p-3 text-slate-300">Define la actividad empresarial y responsabilidad ilimitada.</td>
                                </tr>
                                <tr>
                                    <td className="p-3 text-slate-300">Constitución futura</td>
                                    <td className="p-3 text-slate-300">Ley 27.349 (SAS)</td>
                                    <td className="p-3 text-slate-300">Posibilidad de migrar a SAS online (capital mínimo ARS 1) cuando se decida formalizar.</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>

                    <h2 className="font-bold mt-10 text-2xl text-shadow">Contacto Oficial</h2>
                    <p className="mt-4 text-slate-300">E-mail de privacidad y derechos ARCO: <a href="mailto:opusauri@gmail.com" className="text-primary hover:underline">opusauri@gmail.com</a> (temporal).</p>
                    <p className="mt-2 text-slate-300">Actualización: cuando se constituya la sociedad, se publicará nuevo e-mail corporativo y se notificará a los usuarios.</p>
                    
                    <h2 className="font-bold mt-10 text-2xl text-shadow">Consentimiento para Comunicaciones</h2>
                    <p className="mt-4 text-slate-300">Al registrarse, se le solicitará el consentimiento para recibir mensajes comerciales. Puede revocar su consentimiento en cualquier momento escribiendo la palabra "BAJA" al medio por el cual recibió la comunicación.</p>
                </div>
            </main>
        </div>
    );
}
