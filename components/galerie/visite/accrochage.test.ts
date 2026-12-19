import { describe, expect, it } from 'vitest';
import { accrocher, ECART, rangees, type Cadre } from './accrochage';
import { cadresDesOeuvres } from './cadres';

const cadres = cadresDesOeuvres();

describe('mur d’atelier', () => {
  it('garde toutes les œuvres, dans l’ordre de la galerie', () => {
    for (const ratio of [0.45, 1, 1.6, 2.2]) {
      const mur = accrocher(cadres, ratio);
      expect(mur.places.map((p) => p.slug)).toEqual(cadres.map((c) => c.slug));
    }
  });

  it('ne fait se toucher aucune œuvre', () => {
    for (const ratio of [0.45, 1.6]) {
      const { places } = accrocher(cadres, ratio);
      for (const a of places)
        for (const b of places) {
          if (a === b) continue;
          const libre = Math.abs(a.x - b.x) >= (a.l + b.l) / 2 + ECART - 0.01 || Math.abs(a.y - b.y) >= (a.h + b.h) / 2;
          expect(libre, `${a.slug} / ${b.slug}`).toBe(true);
        }
    }
  });

  it('garde la taille réelle de chaque œuvre', () => {
    const mur = accrocher(cadres, 1.6);
    mur.places.forEach((p, i) => {
      expect(p.l).toBe(cadres[i]!.l);
      expect(p.h).toBe(cadres[i]!.h);
    });
  });

  it('suit la forme de l’écran : large au bureau, haut sur un téléphone', () => {
    const large = accrocher(cadres, 1.6);
    const haut = accrocher(cadres, 0.45);
    const forme = (m: typeof large) => (m.droite - m.gauche) / (m.haut - m.bas);
    expect(forme(large)).toBeGreaterThan(1.1);
    expect(forme(haut)).toBeLessThan(0.8);
  });

  it('partage une suite en rangées contiguës', () => {
    const c: Cadre[] = [10, 20, 30, 40].map((l, i) => ({ slug: String(i), l, h: 10 }));
    // 10 + 20 + écart = 78 et 30 + 40 + écart = 118 : mieux que 156 et 40.
    expect(rangees(c, 2).map((r) => r.map((x) => x.slug))).toEqual([['0', '1'], ['2', '3']]);
  });
});
