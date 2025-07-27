
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  /* config options here */
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: { // <-- Sección de imágenes (única)
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'placehold.co',
        port: '',
        pathname: '/**',
      },
      { // <-- Patrón para i.ibb.co
        protocol: 'https',
        hostname: 'i.ibb.co',
        port: '',
        pathname: '/**',
      },

      // <-- ¡Este bloque ya no está comentado y está activo!
      {
        protocol: 'https',
        hostname: 'firebasestorage.googleapis.com', // <--- Este hostname ahora será leído por Next.js
        port: '',
        pathname: '/**',
      },
    ],
  },
  experimental: {
  },

}; // <-- Asegúrate de que la llave de cierre del objeto nextConfig esté aquí

export default nextConfig;
