
import Link from "next/link";
import Image from "next/image";

export default function LegalPage() {
    return (
        <div className="min-h-screen bg-transparent text-slate-200">
            <header className="py-4 px-4 md:px-8 bg-transparent">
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
                <div className="max-w-4xl mx-auto prose prose-invert prose-headings:text-white prose-a:text-accent hover:prose-a:text-accent/80 prose-p:text-slate-300 prose-li:text-slate-300 prose-table:text-slate-300 prose-th:text-white bg-slate-900/80 backdrop-blur-sm p-8 rounded-lg" style={{backgroundColor: '#F9F9F91A', padding: '24px'}}>
                    <h1 className="text-4xl md:text-5xl font-bold text-white">Términos y Privacidad</h1>

                    <h2 className="font-bold">Normativa Sectorial</h2>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="border-b border-slate-700">
                                    <th className="p-2 font-bold">Rubro</th>
                                    <th className="p-2 font-bold">Ley / Código</th>
                                    <th className="p-2 font-bold">Obligación</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr className="border-b border-slate-800">
                                    <td className="p-2">Intermediación inmobiliaria</td>
                                    <td className="p-2">Ley 10.973 y reglamentos del Colegio de Corredores</td>
                                    <td className="p-2">Si se realiza corretaje, debe ser bajo supervisión de un Matriculado.</td>
                                </tr>
                                <tr className="border-b border-slate-800">
                                    <td className="p-2">Protección de datos</td>
                                    <td className="p-2">Ley 25.326</td>
                                    <td className="p-2">Informar finalidad y base legal, respetar derechos ARCO.</td>
                                </tr>
                                <tr className="border-b border-slate-800">
                                    <td className="p-2">Actividad empresarial</td>
                                    <td className="p-2">Código Civil y Comercial arts. 1-3 y 320</td>
                                    <td className="p-2">Define la actividad empresarial y responsabilidad ilimitada.</td>
                                </tr>
                                <tr>
                                    <td className="p-2">Constitución futura</td>
                                    <td className="p-2">Ley 27.349 (SAS)</td>
                                    <td className="p-2">Posibilidad de migrar a SAS online (capital mínimo ARS 1) cuando se decida formalizar.</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>

                    <h2 className="font-bold mt-8">Contacto Oficial</h2>
                    <p>E-mail de privacidad y derechos ARCO: <a href="mailto:opusauri@gmail.com">opusauri@gmail.com</a> (temporal).</p>
                    <p>Actualización: cuando se constituya la sociedad, se publicará nuevo e-mail corporativo y se notificará a los usuarios.</p>
                    
                    <h2 className="font-bold mt-8">Consentimiento para Comunicaciones</h2>
                    <p>Al registrarse, se le solicitará el consentimiento para recibir mensajes comerciales. Puede revocar su consentimiento en cualquier momento escribiendo la palabra "BAJA" al medio por el cual recibió la comunicación.</p>
                </div>
            </main>
        </div>
    );
}
