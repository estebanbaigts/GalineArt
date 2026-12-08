import { COEUR, PENOMBRE, type Rendu, type Vue } from './rendu';

/**
 * Rendu sans WebGL : la photographie dans une balise <img> déplacée et mise à
 * l'échelle par transformation CSS, la lumière par un voile en dégradé radial.
 * Un voile noir d'opacité (1 − f) équivaut à un facteur f appliqué aux
 * pixels : même principe que le rendu WebGL (seul le profil du dégradé, ici
 * linéaire, diffère légèrement). Dans le faisceau, la photo est intacte.
 */
export function creerRenduDom(scene: HTMLElement, source: string, largeurPhoto: number, hauteurPhoto: number): Rendu {
  const img = document.createElement('img');
  img.src = source;
  img.alt = '';
  img.draggable = false;
  img.decoding = 'async';
  Object.assign(img.style, {
    position: 'absolute',
    left: '0',
    top: '0',
    width: `${largeurPhoto}px`,
    height: `${hauteurPhoto}px`,
    maxWidth: 'none',
    transformOrigin: '0 0',
    userSelect: 'none',
    pointerEvents: 'none',
  });

  const voile = document.createElement('div');
  Object.assign(voile.style, { position: 'absolute', inset: '0', pointerEvents: 'none' });

  scene.append(img, voile);

  return {
    dessiner(v: Vue) {
      img.style.transform = `translate3d(${v.gauche}px, ${v.haut}px, 0) scale(${v.echelle})`;
      const l = v.lumiere;
      if (l.force <= 0.001) {
        voile.style.background = 'none';
        return;
      }
      const opacite = (1 - PENOMBRE) * l.force;
      voile.style.background = `radial-gradient(circle ${l.rayon}px at ${l.x}px ${l.y}px, transparent ${COEUR * 100}%, rgb(12 11 10 / ${opacite}) 100%)`;
    },
    detruire() {
      img.remove();
      voile.remove();
    },
  };
}
