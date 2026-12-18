import { describe, expect, it } from 'vitest';
import { cameraDeFace } from './cadrage';

describe('cameraDeFace', () => {
  it('place la caméra pour que l’objet occupe la largeur demandée', () => {
    const vue = { l: 1440, h: 900 };
    const cam = cameraDeFace({ cx: 720, cy: 450, largeur: 450 }, 100, vue, 30);
    // 4,5 px par cm ; hauteur visible à la distance de la caméra : 900 / 4,5 = 200 cm.
    expect(2 * cam.z * Math.tan(Math.PI / 12)).toBeCloseTo(200);
    expect(cam.x).toBeCloseTo(0);
    expect(cam.y).toBeCloseTo(0);
  });

  it('décale la caméra à l’opposé de l’objet', () => {
    const cam = cameraDeFace({ cx: 820, cy: 450, largeur: 500 }, 100, { l: 1440, h: 900 }, 30);
    expect(cam.x).toBeCloseTo(-20);
  });
});
