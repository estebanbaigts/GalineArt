import { describe, expect, it } from 'vitest';
import { detailsComplets } from './matiere';

describe('gros plans de la matière', () => {
  it('ne nomme que des matériaux ou des palettes écrits sur les fiches', () => {
    for (const d of detailsComplets) {
      const texte = d.source === 'materiaux' ? d.o.materiaux : d.o.palette;
      expect(texte.toLowerCase(), `${d.o.titre} : « ${d.nom} »`).toContain(d.nom.toLowerCase());
    }
  });

  it('reste à l’intérieur des photographies', () => {
    for (const d of detailsComplets) {
      for (const v of [...d.depart, ...d.arrivee]) {
        expect(v).toBeGreaterThanOrEqual(0);
        expect(v).toBeLessThanOrEqual(1);
      }
    }
  });
});
