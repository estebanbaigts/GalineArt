import photos from '@/content/photos.json';
import type { Oeuvre } from '@/content/oeuvres';

export type Photo = {
  largeur: number;
  hauteur: number;
  largeurs: number[];
  transparent: boolean;
  ecartProportion: number;
  pixelsParCm: number;
};

export function photo(o: Pick<Oeuvre, 'slug'>): Photo {
  const p = (photos as Record<string, Photo>)[o.slug];
  if (!p) throw new Error(`Photo manquante pour « ${o.slug} » : lancer npm run oeuvres`);
  return p;
}

/**
 * Sous-chemin du site (voir next.config.ts). Next.js l'ajoute seul aux liens
 * et aux scripts, mais pas aux adresses d'images écrites à la main.
 */
const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

export const url = (slug: string, largeur: number, ext: 'avif' | 'webp') => `${BASE}/oeuvres/${slug}-${largeur}.${ext}`;

export const srcSet = (slug: string, p: Photo, ext: 'avif' | 'webp') =>
  p.largeurs.map((l) => `${url(slug, l, ext)} ${l}w`).join(', ');

/** Variante native : la plus grande, utilisée par la visionneuse. */
export const native = (slug: string, p: Photo, ext: 'avif' | 'webp' = 'webp') => url(slug, p.largeur, ext);
