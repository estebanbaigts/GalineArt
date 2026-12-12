import { describe, expect, it } from 'vitest';
import { ACCROCHE, COULEURS_MUR, couleurValide, largeurVue, luminance, PIECE, PORTE, tailleSurMur } from './ambiance';
import { oeuvres } from './oeuvres';

describe('visualisation d’ambiance', () => {
  it('accroche chaque œuvre entière sur le mur, sans toucher la porte', () => {
    for (const o of oeuvres) {
      const { l, h } = tailleSurMur(o);
      const gauche = ACCROCHE.x - l / 2;
      const droite = ACCROCHE.x + l / 2;
      expect(gauche, o.titre).toBeGreaterThanOrEqual(60);
      expect(droite, o.titre).toBeLessThanOrEqual(PORTE.x - 30);
      expect(ACCROCHE.y + h / 2, o.titre).toBeLessThanOrEqual(PIECE.hauteur - 20);
      expect(ACCROCHE.y - h / 2, o.titre).toBeGreaterThanOrEqual(PIECE.plinthe + 40);
    }
    expect(PORTE.x + PORTE.largeur).toBeLessThan(PIECE.largeur);
    expect(PIECE.profondeur).toBeLessThan(PIECE.recul);
  });

  it('garde les proportions de la photographie', () => {
    for (const o of oeuvres) {
      const { l, h } = tailleSurMur(o);
      if (o.format.type === 'rectangle') expect(h, o.titre).toBeCloseTo(o.format.hauteur, 0);
      if (o.format.type === 'tondo') expect(l, o.titre).toBe(o.format.diametre);
    }
  });

  it('n’accepte dans l’adresse qu’une couleur #rrggbb', () => {
    expect(couleurValide('ECE8E1')).toBe('#ece8e1');
    expect(couleurValide('#28323f')).toBe('#28323f');
    for (const v of ['', null, 'red', '#fff', 'url(x)', '12345g']) expect(couleurValide(v)).toBeNull();
  });

  it('propose des couleurs distinctes, claires et sombres', () => {
    expect(new Set(COULEURS_MUR.map((c) => c.hex)).size).toBe(COULEURS_MUR.length);
    const l = COULEURS_MUR.map((c) => luminance(c.hex));
    expect(Math.max(...l)).toBeGreaterThan(0.7);
    expect(Math.min(...l)).toBeLessThan(0.05);
  });
});

describe('cadrage de la visualisation', () => {
  it('montre toujours l’œuvre la plus large et la porte', () => {
    const v = largeurVue(oeuvres);
    expect(v).toBeGreaterThan(PORTE.x + PORTE.largeur - PIECE.largeur / 2);
    expect(v).toBeLessThanOrEqual(PIECE.largeur);
  });
});
