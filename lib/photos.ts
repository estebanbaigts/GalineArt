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

/**
 * Largeur de l'œuvre en centimètres, pour la galerie à l'échelle.
 *
 * Toile : sa hauteur déclarée, et la largeur qui en découle d'après la
 * proportion de la photographie (jamais d'étirement pour coller à la largeur
 * déclarée ; voir docs/audit-ressources.md). Tondo : son diamètre.
 */
export function largeurCm(o: Oeuvre, p: Photo): number {
  const f = o.format;
  if (f.type === 'tondo') return f.diametre;
  return Math.round(((f.hauteur * p.largeur) / p.hauteur) * 10) / 10;
}
