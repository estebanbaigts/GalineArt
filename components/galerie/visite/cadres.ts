import { accrochage } from '@/content/galerie';
import { oeuvreParSlug } from '@/content/oeuvres';
import { largeurCm, photo } from '@/lib/photos';
import type { Cadre } from './accrochage';

/**
 * Les œuvres dans l'ordre de la galerie, avec leur taille réelle (cm) :
 * largeur d'après la hauteur déclarée et la proportion de la photographie
 * (jamais d'étirement, voir lib/photos.ts), hauteur d'après la photographie.
 */
export function cadresDesOeuvres(): Cadre[] {
  return accrochage
    .flatMap((s) => s.oeuvres)
    .map((slug) => {
      const o = oeuvreParSlug(slug)!;
      const p = photo(o);
      const l = largeurCm(o, p);
      return { slug, l, h: Math.round(((l * p.hauteur) / p.largeur) * 10) / 10 };
    });
}
