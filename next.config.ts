import type { NextConfig } from 'next';

// Export statique : le site est un ensemble de pages HTML pré-générées,
// hébergeable sur n'importe quel serveur de fichiers.
const nextConfig: NextConfig = {
  output: 'export',
  images: { unoptimized: true },
  trailingSlash: true,
  reactStrictMode: true,
};

export default nextConfig;
