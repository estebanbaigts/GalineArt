import { readFileSync } from 'node:fs';
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import { murClair, PART_NOIRE, SEUIL_NOIR } from './murs';
import { oeuvres } from './oeuvres';

const photos = JSON.parse(readFileSync('content/photos.json', 'utf8')) as Record<string, { largeurs: number[] }>;
const lineaire = (c: number) => (c / 255 <= 0.04045 ? c / 255 / 12.92 : ((c / 255 + 0.055) / 1.055) ** 2.4);

/** Part de la surface de l'œuvre (pixels opaques) dont la luminance relative est sous le seuil. */
async function partNoire(slug: string) {
  const largeur = photos[slug]!.largeurs[0];
  const { data } = await sharp(`public/oeuvres/${slug}-${largeur}.webp`).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  let noirs = 0;
  let total = 0;
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3]! < 128) continue;
    total++;
    const l = 0.2126 * lineaire(data[i]!) + 0.7152 * lineaire(data[i + 1]!) + 0.0722 * lineaire(data[i + 2]!);
    if (l < SEUIL_NOIR) noirs++;
  }
  return noirs / total;
}

describe('murs', () => {
  it('met sur un mur clair exactement les œuvres en grande partie noires', async () => {
    for (const o of oeuvres) {
      const part = await partNoire(o.slug);
      expect(murClair(o.slug), `${o.titre} : ${Math.round(part * 100)} % presque noir`).toBe(part >= PART_NOIRE);
    }
  });
});
