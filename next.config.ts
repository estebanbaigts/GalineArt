import type { NextConfig } from 'next';

// Export statique : le site est un ensemble de pages HTML pré-générées,
// hébergeable sur n'importe quel serveur de fichiers.
//
// NEXT_PUBLIC_BASE_PATH : sous-chemin du site quand il n'est pas servi à la
// racine du domaine, par exemple « /GalineArt » sur GitHub Pages
// (estebanbaigts.github.io/GalineArt/). Vide pour un nom de domaine propre.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

const nextConfig: NextConfig = {
  output: 'export',
  basePath,
  images: { unoptimized: true },
  trailingSlash: true,
  reactStrictMode: true,
};

export default nextConfig;
