import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { BORD, rayons, SOURCES, type Source } from './lumiere';

const coins = (l: number, h: number) => [
  [0, 0],
  [l, 0],
  [0, h],
  [l, h],
];

describe('lumière des œuvres', () => {
  const formats: [number, number][] = [
    [100, 100], // carré, tondo
    [100, 150], // toile haute
    [200, 100], // diptyque
  ];

  it.each(Object.keys(SOURCES) as Source[])('la traversée part du coin le plus proche de la source (%s)', (source) => {
    for (const [l, h] of formats) {
      const [sx, sy] = SOURCES[source];
      const d = coins(l, h).map(([x, y]) => Math.hypot(x! - sx * l, y! - sy * h));
      const [debut, fin] = rayons(source, l, h);
      // Au début, le bord de la lumière (transparent au rayon r) touche le coin le plus proche :
      // pas de temps mort hors de l'œuvre, rien d'éclairé trop tôt.
      expect((debut / 100) * Math.max(...d)).toBeCloseTo(Math.min(...d), 6);
      // À la fin, la partie pleinement éclairée (r − BORD) atteint le coin le plus éloigné.
      expect(fin - BORD * 100).toBeCloseTo(100, 6);
    }
  });

  it('la source est hors de l\'œuvre, du côté annoncé', () => {
    expect(SOURCES['haut-gauche'][0]).toBeLessThan(0);
    expect(SOURCES['haut-gauche'][1]).toBeLessThan(0);
    expect(SOURCES.droite[0]).toBeGreaterThan(1);
    expect(SOURCES.gauche[0]).toBeLessThan(0);
  });

  it('le bord de lumière du CSS est celui du calcul', () => {
    const css = readFileSync('app/globals.css', 'utf8');
    const bloc = css.slice(css.indexOf('.lumiere-copie {'));
    expect(bloc).toContain(`#000 calc(var(--r) - ${Math.round(BORD * 100)}%)`);
    expect(bloc).toContain(`calc(var(--r) - ${Math.round((BORD * 100) / 2)}%)`);
  });
});
