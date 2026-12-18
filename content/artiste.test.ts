import { describe, expect, it } from 'vitest';
import { extraits, matieres } from './artiste';
import { oeuvres } from './oeuvres';

const numeros = (nom: string) => matieres.find((m) => m.nom === nom)?.oeuvres.map((o) => o.numero);

describe('matières', () => {
  it('reprend les matériaux des fiches, œuvre par œuvre', () => {
    expect(numeros('Feuille d’or')).toEqual([2, 3, 4, 6, 7, 14, 16]);
    expect(numeros('Cire végétale')).toEqual([1, 2, 8, 9, 14]);
    expect(numeros('Matière naturelle')).toEqual([4, 5, 6, 7, 13, 14, 15, 16]);
    expect(numeros('Texture béton')).toEqual([3]);
    expect(numeros('Matière végétale')).toEqual([11]);
    expect(numeros('Matière en relief')).toEqual([12]);
    expect(numeros('Peinture acrylique')).toEqual([1, 2, 3, 5, 6, 8, 9, 11, 12, 13, 15]);
  });

  it('rattache chaque œuvre à au moins une matière', () => {
    const vues = new Set(matieres.flatMap((m) => m.oeuvres.map((o) => o.numero)));
    expect(vues.size).toBe(oeuvres.length);
  });
});

describe('extraits des fiches', () => {
  it('cite les descriptions mot pour mot', () => {
    for (const { o, phrase } of extraits) expect(o.description, o.titre).toContain(phrase);
  });
});
