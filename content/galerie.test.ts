import { describe, expect, it } from 'vitest';
import { accrochage, sequences } from './galerie';
import { oeuvres } from './oeuvres';

describe('accrochage de la galerie', () => {
  it('accroche chaque œuvre une fois, dans l’ordre des fiches', () => {
    expect(accrochage.flatMap((s) => s.oeuvres)).toEqual(oeuvres.map((o) => o.slug));
  });

  it('regroupe les salles claires consécutives sans changer l’ordre', () => {
    const s = sequences();
    expect(s.flatMap((q) => q.salles)).toEqual(accrochage);
    for (let i = 1; i < s.length; i++) expect(s[i]!.clair).not.toBe(s[i - 1]!.clair);
  });
});
