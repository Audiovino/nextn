
'use server';
/**
 * @fileOverview A flow to check if an "encargado" exists by their WhatsApp number.
 * This is a simulation and does not connect to a real database.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

export const CheckEncargadoInputSchema = z.object({
  whatsapp: z.string().describe("The user's WhatsApp number to check."),
});
export type CheckEncargadoInput = z.infer<typeof CheckEncargadoInputSchema>;

export const CheckEncargadoOutputSchema = z.object({
  exists: z.boolean().describe('Whether or not the user exists.'),
});
export type CheckEncargadoOutput = z.infer<typeof CheckEncargadoOutputSchema>;

// This is a list of dummy numbers that will be considered "already registered"
const DUMMY_REGISTERED_NUMBERS = ['+5491111111111', '5491122222222'];

export async function checkEncargadoByWhatsapp(input: CheckEncargadoInput): Promise<CheckEncargadoOutput> {
    console.log(`Simulating check for WhatsApp: ${input.whatsapp}`);

    // Normalize the number for comparison (remove spaces, symbols)
    const normalizedInput = input.whatsapp.replace(/[\s+-]/g, '');
    const normalizedDummyNumbers = DUMMY_REGISTERED_NUMBERS.map(n => n.replace(/[\s+-]/g, ''));

    const exists = normalizedDummyNumbers.includes(normalizedInput);

    // Simulate a network delay
    await new Promise(resolve => setTimeout(resolve, 1000));

    console.log(`Simulation result: ${exists ? 'User exists' : 'User does not exist'}`);
    
    return { exists };
}
