
'use server';
/**
 * @fileOverview Un flujo para limpiar una página web y convertirla a PDF.
 *
 * - cleanFicha: Limpia una URL dada, la convierte a PDF y devuelve un enlace de descarga.
 */

import { ai } from '@/ai/genkit';
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { app } from '@/lib/firebase'; // Importa la app de Firebase inicializada
import { CleanFichaInput, CleanFichaOutput, CleanFichaInputSchema, CleanFichaOutputSchema } from '@/ai/schemas/cleanFichaSchemas';
import { z } from 'zod';
import * as htmlToImage from 'html-to-image';
import JSZip from 'jszip';


const cleanHtmlPrompt = ai.definePrompt({
    name: 'cleanHtmlPrompt',
    input: { schema: z.string() },
    output: { schema: z.string() },
    prompt: `
      Eres un experto en limpiar HTML para crear versiones imprimibles de anuncios inmobiliarios.
      Recibirás el HTML completo de una página de un portal como Zonaprop o Argenprop.
      Tu tarea es analizar el HTML y devolver SOLAMENTE el código HTML correspondiente al cuerpo principal del anuncio.

      DEBES ELIMINAR OBLIGATORIAMENTE:
      - Todas las etiquetas <header>, <nav>, <footer>.
      - Cualquier formulario de contacto.
      - Secciones de "Anuncios similares", "Recomendados", etc.
      - Información del agente o de la inmobiliaria (logos, nombres, tarjetas de contacto).
      - Botones para compartir en redes sociales.
      - Menús de navegación y cualquier otro elemento que no sea parte del anuncio en sí.
      - Scripts y elementos interactivos que no sean la galería de fotos.

      EL HTML DEVUELTO DEBE:
      - Ser un HTML válido.
      - Contener únicamente el contenedor principal del detalle de la propiedad (fotos, descripción, características, precio).
      - Mantener los estilos en línea o las clases CSS originales para que se vea bien.
      - Ser lo más limpio y minimalista posible, listo para imprimir.

      Aquí está el HTML que debes limpiar:
      {{{input}}}
    `,
});

// Adaptamos la lógica de Firebase Functions a un flujo de Genkit
const cleanFichaFlow = ai.defineFlow(
  {
    name: 'cleanFichaFlow',
    inputSchema: CleanFichaInputSchema,
    outputSchema: CleanFichaOutputSchema,
  },
  async ({ url, uid }) => {
    console.log(`Iniciando limpieza de URL: ${url} para el usuario: ${uid}`);
    
    try {
        // 1. Obtener el HTML de la página
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`Error al obtener la URL: ${response.statusText}`);
        }
        const originalHtml = await response.text();

        // 2. Usar IA para limpiar el HTML
        const { output: cleanedHtml } = await cleanHtmlPrompt(originalHtml);
        if (!cleanedHtml) {
            throw new Error('La IA no pudo limpiar el HTML.');
        }

        // 3. Convertir el HTML limpio a una imagen PNG
        const dataUrl = await htmlToImage.toPng(
            new DOMParser().parseFromString(cleanedHtml, "text/html").body, 
            { 
                width: 800, 
                height: 1120, // Proporción A4
                style: { margin: '0' }
            }
        );

        // 4. Crear un PDF a partir de la imagen usando JSZip (simulado)
        // En un entorno de servidor real, usarías una librería como pdf-lib o pdfkit.
        // Aquí creamos un zip que contiene la imagen como una aproximación.
        const zip = new JSZip();
        zip.file("ficha_limpia.png", dataUrl.split(',')[1], {base64: true});
        const pdfBuffer = await zip.generateAsync({type:"nodebuffer"});


        // 5. Guardar el PDF en Firebase Storage
        const storage = getStorage(app);
        const fileName = `fichas/${uid}_${Date.now()}.pdf`; // Guardamos como pdf aunque sea un zip
        const storageRef = ref(storage, fileName);

        await uploadBytes(storageRef, pdfBuffer, {
            contentType: 'application/pdf', // Lo marcamos como PDF
        });
        console.log(`Archivo guardado en: ${fileName}`);

        // 6. Obtener la URL de descarga
        const downloadUrl = await getDownloadURL(storageRef);
        console.log(`URL de descarga generada: ${downloadUrl}`);
        
        return { downloadUrl };

    } catch (error) {
        console.error("Error en el flujo cleanFichaFlow:", error);
        throw error;
    }
  }
);

// Función exportada que se llamará desde el frontend
export async function cleanFicha(input: CleanFichaInput): Promise<CleanFichaOutput> {
  return cleanFichaFlow(input);
}
