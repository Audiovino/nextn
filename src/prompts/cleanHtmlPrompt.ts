
import { ai } from '@/ai/genkit';
import { z } from 'zod';

export const cleanHtmlPrompt = ai.definePrompt({
    name: 'cleanHtmlPrompt',
    input: { schema: z.object({ htmlContent: z.string() }) },
    output: { schema: z.string().nullable() },
    prompt: `
      You are an expert in cleaning HTML to create printable versions of real estate ads.
      You will receive the full HTML of a page from a portal like Zonaprop or Argenprop.
      Your task is to analyze the HTML and return ONLY the HTML code corresponding to the main body of the ad.

      YOU MUST REMOVE:
      - All <header>, <nav>, <footer> tags.
      - Any contact form.
      - Sections like "Similar Ads", "Recommended", etc.
      - Agent or real estate agency information (logos, names, contact cards).
      - Social media sharing buttons.
      - Navigation menus and any other element that is not part of the ad itself.
      - Scripts and interactive elements that are not the photo gallery.

      THE RETURNED HTML MUST:
      - Be valid HTML.
      - Contain only the main container of the property detail (photos, description, features, price).
      - Keep the original inline styles or CSS classes to look good.
      - Be as clean and minimalist as possible, ready to print.

      Here is the HTML you must clean:
      {{{htmlContent}}}
    `,
    config: {
      temperature: 0.1, // Be very precise
    }
});

