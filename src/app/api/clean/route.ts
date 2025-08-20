
import { NextRequest, NextResponse } from 'next/server';
import { cleanFicha } from '@/ai/flows/cleanFicha';
import puppeteer from 'puppeteer';
import { getAuth } from '@clerk/nextjs/server';

export async function POST(req: NextRequest) {
  // Authentication check can be added here if needed, e.g., using Clerk
  // const { userId } = getAuth(req);
  // if (!userId) {
  //   return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  // }
  
  const { url } = await req.json();
  if (!url) {
    return NextResponse.json({ error: 'URL is required' }, { status: 400 });
  }

  try {
    // 1. Fetch HTML
    const response = await fetch(url, { 
      headers: { 
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
      } 
    });
    if (!response.ok) {
        throw new Error(`Failed to fetch URL: ${response.statusText}`);
    }
    const html = await response.text();

    // 2. Clean HTML (AI with CSS fallback)
    const cleanedHtml = await cleanFicha(html);

    // 3. Generate PDF
    const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox'] });
    const page = await browser.newPage();
    await page.setContent(cleanedHtml, { waitUntil: 'networkidle2' });
    const pdf = await page.pdf({ format: 'A4', margin: { top: '1cm', bottom: '1cm' }, printBackground: true });
    await browser.close();

    // 4. Return PDF as response
    return new NextResponse(pdf, {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': 'attachment; filename="ficha-limpia.pdf"',
      },
    });
  } catch (e: any) {
    console.error('Error generating PDF:', e);
    return NextResponse.json({ error: e.message || 'An unknown error occurred while generating the PDF.' }, { status: 500 });
  }
}
