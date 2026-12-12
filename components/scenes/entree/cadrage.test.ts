import { describe, expect, it } from 'vitest';
import { approche, cameraDeFace, transformCss, type Cadrage } from './cadrage';

const depart: Cadrage = { cx: 720, cy: 450, largeur: 600 };

describe('approche', () => {
  it('part du cadrage de départ', () => {
    expect(approche(depart, [0.3, 0.6], { x: 1000, y: 400 }, 2400, 1, 0)).toEqual(depart);
  });

  it('amène le point visé à sa place, à la largeur voulue', () => {
    const c = approche(depart, [0.3, 0.6], { x: 1000, y: 400 }, 2400, 1, 1);
    expect(c.largeur).toBeCloseTo(2400);
    expect(c.cx + (0.3 - 0.5) * c.largeur).toBeCloseTo(1000);
    expect(c.cy + (0.6 - 0.5) * c.largeur).toBeCloseTo(400);
  });

  it('zoome géométriquement', () => {
    expect(approche(depart, [0.5, 0.5], { x: 720, y: 450 }, 2400, 1, 0.5).largeur).toBeCloseTo(1200);
  });
});

describe('cameraDeFace', () => {
  it('place la caméra pour que l’œuvre occupe la largeur demandée', () => {
    const vue = { l: 1440, h: 900 };
    const cam = cameraDeFace({ cx: 720, cy: 450, largeur: 450 }, 100, vue, 30);
    // 4,5 px par cm ; hauteur visible à la distance de la caméra : 900 / 4,5 = 200 cm.
    expect(2 * cam.z * Math.tan(Math.PI / 12)).toBeCloseTo(200);
    expect(cam.x).toBeCloseTo(0);
    expect(cam.y).toBeCloseTo(0);
  });

  it('décale la caméra à l’opposé de l’œuvre', () => {
    const cam = cameraDeFace({ cx: 820, cy: 450, largeur: 500 }, 100, { l: 1440, h: 900 }, 30);
    expect(cam.x).toBeCloseTo(-20);
  });
});

describe('transformCss', () => {
  it('ne bouge rien quand le cadrage est celui de départ', () => {
    expect(transformCss({ x: 10, y: 20, l: 300, h: 300 }, { cx: 160, cy: 170, largeur: 300 })).toBe(
      'translate3d(0.00px, 0.00px, 0) scale(1.00000)',
    );
  });
});
