
'use server';
/**
 * @fileOverview Un flujo para limpiar una página web y convertirla a PDF.
 *
 * - cleanFicha: Limpia una URL dada, la convierte a PDF y devuelve un enlace de descarga.
 * - CleanFichaInput: El tipo de entrada para la función cleanFicha.
 * - CleanFichaOutput: El tipo de retorno para la función cleanFicha.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import puppeteer from 'puppeteer';
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { app } from '@/lib/firebase'; // Importa la app de Firebase inicializada

// Define el schema de entrada
export const CleanFichaInputSchema = z.object({
  url: z.string().url({ message: 'Por favor, proporciona una URL válida.' }),
  uid: z.string().min(1, { message: 'UID de usuario es requerido.' }),
});
export type CleanFichaInput = z.infer<typeof CleanFichaInputSchema>;

// Define el schema de salida
export const CleanFichaOutputSchema = z.object({
  downloadUrl: z.string().url(),
});
export type CleanFichaOutput = z.infer<typeof CleanFichaOutputSchema>;

// Adaptamos la lógica de Firebase Functions a un flujo de Genkit
const cleanFichaFlow = ai.defineFlow(
  {
    name: 'cleanFichaFlow',
    inputSchema: CleanFichaInputSchema,
    outputSchema: CleanFichaOutputSchema,
  },
  async ({ url, uid }) => {
    console.log(`Iniciando limpieza de URL: ${url} para el usuario: ${uid}`);

    const browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });
    const page = await browser.newPage();

    try {
      await page.goto(url, { waitUntil: 'networkidle2' });

      // 1. Limpiar elementos no deseados de la página
      await page.evaluate(() => {
        const selectorsToRemove = [
          '.header-component', // Header de Zonaprop
          '.layout-header', // Otro posible header
          '.publisher-logo', // Logo de la inmobiliaria
          '.agent-card', // Tarjeta del agente
          '.contact-form-container', // Formulario de contacto
          '.floating-cta-container', // CTA flotante
          'footer',
          '.share-buttons',
          '.similar-ads-container',
          '#user-navigation',
          '.post-navigation',
          '.similar-posts-component',
          '.development-contact-container',
          // Selectores más genéricos
          '[class*="header"]',
          '[class*="footer"]',
          '[class*="contact"]',
          '[class*="agent"]',
          '[class*="share"]',
          'nav'
        ];
        selectorsToRemove.forEach(sel => {
          document.querySelectorAll(sel).forEach(el => el.remove());
        });
        
        // Ocultar cuerpos para evitar que se impriman en el PDF
        const body = document.querySelector('body');
        if (body) {
            body.style.padding = '0';
            body.style.margin = '0';
        }
      });

      // 2. Generar el PDF
      const pdfBuffer = await page.pdf({
        format: 'A4',
        printBackground: true,
        margin: {
          top: '1cm',
          right: '1cm',
          bottom: '1cm',
          left: '1cm',
        },
      });

      // 3. Guardar el PDF en Firebase Storage
      const storage = getStorage(app);
      const fileName = `fichas/${uid}_${Date.now()}.pdf`;
      const storageRef = ref(storage, fileName);

      await uploadBytes(storageRef, pdfBuffer, {
        contentType: 'application/pdf',
      });
      console.log(`PDF guardado en: ${fileName}`);

      // 4. Obtener la URL de descarga
      const downloadUrl = await getDownloadURL(storageRef);
      console.log(`URL de descarga generada: ${downloadUrl}`);
      
      return { downloadUrl };

    } finally {
      await browser.close();
    }
  }
);

// Función exportada que se llamará desde el frontend
export async function cleanFicha(input: CleanFichaInput): Promise<CleanFichaOutput> {
  return cleanFichaFlow(input);
}

    