
import { z } from 'genkit';

/**
 * @fileOverview Schemas for the cleanFicha flow.
 */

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
