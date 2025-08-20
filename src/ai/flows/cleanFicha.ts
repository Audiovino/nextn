'use server';
import { cleanHtmlPrompt } from '@/prompts/cleanHtmlPrompt';
import * as cheerio from 'cheerio';

export async function cleanFicha(originalHtml: string): Promise<string> {
  try {
    // Intento con IA
    const { output } = await cleanHtmlPrompt({ htmlContent: originalHtml });

    if (output && output.trim().length > 100) {
        console.log('Limpieza con IA exitosa.');
        return output;
    } else {
        console.warn('La salida de la IA no es válida, usando fallback de Cheerio.');
    }
  } catch (aiError) {
      console.warn('Fallo en la limpieza con IA, usando fallback de Cheerio.', aiError);
  }
  
  // Fallback con Cheerio si la IA falla o devuelve un resultado pobre
  const $ = cheerio.load(originalHtml);
  [
    'header', 'footer', 'nav', 'script', 'style', 'iframe', 'noscript',
    '.header', '.footer', '.navbar', '.sidebar', '.agent-card', '.contact-form',
    '.share-buttons', '.similar-properties', '.recommended-properties',
    '#header', '#footer', '#sidebar', '#contact-form',
    '[class*="contact"]', '[id*="contact"]',
    '[class*="share"]', '[id*="share"]',
    '[class*="agent"]', '[id*="agent"]',
    '[class*="social"]', '[id*="social"]',
    '.Header__logo', '.AgentCard', '.ContactForm', '.FloatingCTA',
  ].forEach(sel => $(sel).remove());

  return $.html();
}
