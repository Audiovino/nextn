

import { Home } from "lucide-react";
import Link from "next/link";
import Image from "next/image";

export default function TosPage() {
    return (
        <div className="min-h-screen relative text-slate-200">
             <Image
              src="https://archive.org/download/fire-shot-capture-129-my-virtual-showroom-tu-apartamento-en-el-mejor-proyecto-ww/dreamina-2025-07-07-9841-video%20de%20vista%20aerea%20acercandose%20lentamn....jpeg"
              alt="Cityscape background"
              layout="fill"
              objectFit="cover"
              className="fixed inset-0 z-0"
            />
            <div className="fixed inset-0 bg-black/80 z-0"/>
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
                    <div className="max-w-3xl mx-auto prose prose-invert prose-headings:text-white prose-a:text-accent hover:prose-a:text-accent/80 prose-p:text-slate-300 prose-li:text-slate-300">
                        <h1 className="text-4xl md:text-5xl font-bold text-white">Términos y Condiciones de Servicio</h1>
                        <p className="lead">Última actualización: 10/07/2024</p>

                        <h2>1. Aceptación de los Términos</h2>
                        <p>Al registrarse y utilizar la plataforma "EncaProp" (en adelante, "la Plataforma"), usted acepta y se compromete a cumplir con los presentes Términos y Condiciones. Si no está de acuerdo con alguno de los términos, no debe utilizar la Plataforma.</p>

                        <h2>2. Descripción del Servicio</h2>
                        <p>La Plataforma es un simple directorio de contactos que tiene como único objetivo facilitar la comunicación inicial entre encargados de edificios ("Encargados") y asesores inmobiliarios ("Asesores"). La Plataforma no participa, intermedia, ni se responsabiliza por ninguna negociación, acuerdo, o transacción que pueda surgir entre los usuarios.</p>

                        <h2>3. Obligaciones del Usuario</h2>
                        <h3>Asesores:</h3>
                        <ul>
                            <li>Usted declara actuar como colaborador o bajo la responsabilidad de una inmobiliaria debidamente matriculada.</li>
                            <li>Usted se compromete a que cualquier operación inmobiliaria que surja a partir de un contacto en la Plataforma será formalizada y gestionada por un Martillero y Corredor Público matriculado, cumpliendo con toda la normativa vigente, incluyendo la Ley 10.973 y las regulaciones del Colegio Único de Corredores Inmobiliarios de la Ciudad de Buenos Aires (CUCAI) o el colegio correspondiente a su jurisdicción.</li>
                        </ul>
                        <h3>Encargados:</h3>
                        <ul>
                            <li>Usted se compromete a no compartir información personal o sensible de los residentes de los edificios que administra. Todos los avisos deben ser de carácter general y anónimos.</li>
                        </ul>

                        <h2>4. Exclusión de Responsabilidad</h2>
                        <p>EncaProp no verifica la veracidad de la información proporcionada por los usuarios. La Plataforma no será responsable por disputas, daños, pérdidas o cualquier tipo de perjuicio que pueda surgir de la interacción entre usuarios. Toda la responsabilidad recae en las partes que deciden contactarse y, eventualmente, realizar una operación.</p>

                        <h2>5. Prohibiciones</h2>
                        <p>Está estrictamente prohibido utilizar la Plataforma para:</p>
                        <ul>
                            <li>Realizar actos de intermediación inmobiliaria sin la debida habilitación profesional.</li>
                            <li>Publicar información falsa, engañosa o que infrinja derechos de terceros.</li>
                            <li>Manejar o solicitar pagos, señas, reservas o comisiones a través del chat de la Plataforma.</li>
                        </ul>

                        <h2>6. Modificación y Cancelación del Servicio</h2>
                        <p>Nos reservamos el derecho de modificar estos términos en cualquier momento. Asimismo, podemos suspender o cancelar cuentas de usuarios que incumplan con estas condiciones sin previo aviso.</p>
                    </div>
                </main>
            </div>
        </div>
    );
}
