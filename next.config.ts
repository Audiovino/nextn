
import type {NextConfig} from 'next';

const nextConfig: NextConfig = {
  /* config options here */
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: { 
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'placehold.co',
        port: '', 
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'i.ibb.co',
        port: '', 
        pathname: '/**',
      },
      { 
        protocol: 'https',
        hostname: 'firebasestorage.googleapis.com', 
      },
       {
        protocol: 'https',
        hostname: 'archive.org',
      },
    ],
  },
   experimental: {
    allowedDevOrigins: [
      "https://6000-firebase-studio-1753201281851.cluster-duylic2g3fbzerqpzxxbw6helm.cloudworkstations.dev",
    ],
  },
};

export default nextConfig;
