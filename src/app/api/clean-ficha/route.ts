'use server';

import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { url } = await request.json();
    
    if (!url) {
      return NextResponse.json({ error: 'URL requerida' }, { status: 400 });
    }

    // 1. Obtener el HTML de la página
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    });

    if (!response.ok) {
      throw new Error('No se pudo obtener la página');
    }

    const html = await response.text();

    // 2. Limpiar el HTML usando RegEx (sin cheerio)
    let cleanHtml = html
      // Remover scripts y styles
      .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
      .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, '')
      // Remover elementos específicos de inmobiliarias
      .replace(/<header[^>]*>[\s\S]*?<\/header>/gi, '')
      .replace(/<footer[^>]*>[\s\S]*?<\/footer>/gi, '')
      .replace(/<nav[^>]*>[\s\S]*?<\/nav>/gi, '')
      .replace(/class="[^"]*(?:contact|agent|share|social|cta|footer|header)[^"]*"/gi, '')
      // Remover formularios de contacto
      .replace(/<form[^>]*contact[^>]*>[\s\S]*?<\/form>/gi, '')
      .replace(/<div[^>]*contact[^>]*>[\s\S]*?<\/div>/gi, '')
      // Limpiar comentarios y espacios
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/\s+/g, ' ')
      .trim();

    // 3. Crear HTML limpio con estilos básicos
    const cleanDocument = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <title>Ficha Limpia</title>
      <style>
        body { 
          font-family: Arial, sans-serif; 
          max-width: 800px; 
          margin: 0 auto; 
          padding: 20px; 
          line-height: 1.6;
          color: #333;
        }
        img { max-width: 100%; height: auto; }
        .contact, .agent, .share, .social, .cta { display: none !important; }
        .header, .footer, .nav { display: none !important; }
      </style>
    </head>
    <body>
      ${cleanHtml}
    </body>
    </html>`;

    // 4. Usar una API externa para generar PDF (sin Puppeteer)
    const pdfResponse = await fetch('https://api.htmlcsstoimage.com/v1/image', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + process.env.HTML_CSS_TO_IMAGE_API_KEY
      },
      body: JSON.stringify({
        html: cleanDocument,
        format: 'pdf',
        quality: 100,
        device_scale_factor: 1,
        viewport_width: 1200,
        viewport_height: 800
      })
    });

    if (!pdfResponse.ok) {
      // Fallback: devolver el HTML limpio
      return new NextResponse(cleanDocument, {
        headers: {
          'Content-Type': 'text/html',
          'Content-Disposition': 'attachment; filename="ficha-limpia.html"'
        }
      });
    }

    const pdfBuffer = await pdfResponse.arrayBuffer();

    return new NextResponse(pdfBuffer, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': 'attachment; filename="ficha-limpia.pdf"'
      }
    });

  } catch (error) {
    console.error('Error:', error);
    return NextResponse.json(
      { error: 'Error al procesar la página' }, 
      { status: 500 }
    );
  }
}

// Alternativa SIMPLE sin APIs externas
export async function GET() {
  return NextResponse.json({ 
    message: 'Endpoint para limpiar fichas inmobiliarias',
    usage: 'POST con { "url": "https://..." }'
  });
}