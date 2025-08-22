
import { z } from 'genkit';

/**
 * @fileOverview Schemas for the checkEncargadoByWhatsapp flow.
 */

export const CheckEncargadoInputSchema = z.object({
  whatsapp: z.string().describe("The user's WhatsApp number to check."),
});
export type CheckEncargadoInput = z.infer<typeof CheckEncargadoInputSchema>;

export const CheckEncargadoOutputSchema = z.object({
  exists: z.boolean().describe('Whether or not the user exists.'),
});
export type CheckEncargadoOutput = z.infer<typeof CheckEncargadoOutputSchema>;
