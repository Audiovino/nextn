
'use server';
import { cleanHtmlPrompt } from '@/prompts/cleanHtmlPrompt';
import * as cheerio from 'cheerio';

export async function cleanFicha(originalHtml: string): Promise<string> {
  try {
    // Intento con IA
    const result = await cleanHtmlPrompt({ htmlContent: originalHtml });
    const cleanedHtml = result;

    if (cleanedHtml && cleanedHtml.trim().length > 100) {
      console.log("Limpieza con IA exitosa.");
      return cleanedHtml; // 👍 vino bien
    }
  } catch (error) {
    console.warn("Fallo en la limpieza con IA, usando fallback.", error);
  }
  
  // Fallback CSS: borramos selectores conocidos
  console.log("Usando fallback de limpieza con Cheerio.");
  const $ = cheerio.load(originalHtml);
  [
    '.Header__logo', '.AgentCard', '.ContactForm', '.FloatingCTA',
    'header', 'footer', '.social-share', '.share-buttons',
    'nav', '#header', '#footer', '.navbar', '.sidebar',
    '#contact-form', '.similar-properties', '.recommended-properties',
    'script', 'iframe', 'noscript', 'style'
  ].forEach(sel => $(sel).remove());
  return $.html(); // 👍 siempre devuelve string
}
