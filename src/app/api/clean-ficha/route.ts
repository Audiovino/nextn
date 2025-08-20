// src/app/api/clean-ficha/route.ts
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { url } = await request.json();
    
    if (!url) {
      return NextResponse.json({ error: 'URL requerida' }, { status: 400 });
    }

    console.log('Procesando URL:', url);

    // 1. Obtener el HTML de la página
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
        'Accept-Language': 'es-ES,es;q=0.8,en;q=0.6',
        'Cache-Control': 'no-cache'
      }
    });

    if (!response.ok) {
      console.error('Error fetching URL:', response.status, response.statusText);
      throw new Error(`No se pudo obtener la página: ${response.status}`);
    }

    const html = await response.text();
    console.log('HTML obtenido, longitud:', html.length);

    // 2. Limpiar el HTML de forma simple y efectiva
    let cleanHtml = html;

    // Remover scripts peligrosos primero
    cleanHtml = cleanHtml.replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '');
    cleanHtml = cleanHtml.replace(/<noscript[^>]*>[\s\S]*?<\/noscript>/gi, '');
    
    // Remover elementos por clase común en inmobiliarias
    const removePatterns = [
      // Headers y navegación
      /<header[^>]*>[\s\S]*?<\/header>/gi,
      /<nav[^>]*>[\s\S]*?<\/nav>/gi,
      /<footer[^>]*>[\s\S]*?<\/footer>/gi,
      
      // Elementos con clases específicas
      /<[^>]*class="[^"]*(?:header|nav|footer|contact|agent|share|social|cta|sidebar)[^"]*"[^>]*>[\s\S]*?<\/[^>]*>/gi,
      
      // Formularios
      /<form[^>]*>[\s\S]*?<\/form>/gi,
      
      // Comentarios HTML
      /<!--[\s\S]*?-->/g,
      
      // iframes y embeds
      /<iframe[^>]*>[\s\S]*?<\/iframe>/gi,
      /<embed[^>]*>/gi,
      /<object[^>]*>[\s\S]*?<\/object>/gi
    ];

    removePatterns.forEach(pattern => {
      cleanHtml = cleanHtml.replace(pattern, '');
    });

    // 3. Crear documento HTML simple
    const cleanDocument = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Ficha Limpia</title>
  <style>
    * { box-sizing: border-box; }
    body { 
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      max-width: 800px;
      margin: 20px auto;
      padding: 20px;
      line-height: 1.6;
      color: #333;
      background: white;
    }
    img { 
      max-width: 100%; 
      height: auto; 
      display: block;
      margin: 10px 0;
    }
    h1, h2, h3 { color: #2c3e50; margin: 20px 0 10px 0; }
    p { margin: 10px 0; }
    .hidden, .contact, .agent, .share, .social, .cta, 
    .header, .footer, .nav, .sidebar { display: none !important; }
    @media print {
      body { margin: 0; padding: 15px; }
      img { max-height: 300px; }
    }
  </style>
</head>
<body>
${cleanHtml}
</body>
</html>`;

    console.log('Documento limpio generado, longitud:', cleanDocument.length);

    // 4. Devolver HTML limpio (funciona siempre)
    return new NextResponse(cleanDocument, {
      status: 200,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Content-Disposition': 'attachment; filename="ficha-limpia.html"',
        'Cache-Control': 'no-cache'
      }
    });

  } catch (error: any) {
    console.error('Error completo:', error);
    return NextResponse.json(
      { error: `Error al procesar la página: ${error.message}` }, 
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json({ 
    status: 'OK',
    message: 'API de Ficha Limpia funcionando',
    usage: 'POST con { "url": "https://ejemplo.com" }'
  });
}
