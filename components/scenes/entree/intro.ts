import type { EtatScene } from './scene-3d';
import type { Cadrage } from './cadrage';

/**
 * Chorégraphie de l'ouverture 3D, en fonction du temps (secondes).
 *
 *   0,0 s  le noir ;
 *   0,2 s  le faisceau entre par la gauche et traverse le mur : les lettres
 *          gravées de GALINE apparaissent sur son passage ;
 *   0,3 → 3,4 s  la caméra, d'abord de biais (34°), pivote pour faire face au mur ;
 *   2,0 s  la tache se pose sur l'œuvre et s'ouvre ;
 *   3,0 s  l'œuvre est entièrement découverte (facteur 1 partout).
 */
export const DUREE_INTRO = 3.5;

const borne = (x: number) => Math.min(1, Math.max(0, x));
/** Progression de 0 à 1 entre a et b. */
const entre = (t: number, a: number, b: number) => borne((t - a) / (b - a));
const doux = (x: number) => x * x * (3 - 2 * x);
const sortie = (x: number) => 1 - Math.pow(1 - x, 3);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** État de la salle à l'instant t, la caméra de face visant `cadrage` au repos. */
export function etatIntro(t: number, cadrage: Cadrage, largeurCm: number): EtatScene {
  const course = doux(entre(t, 0.15, 2.5));
  const ouverture = doux(entre(t, 2.0, 3.0));
  const pivot = doux(entre(t, 0.3, 3.4));
  return {
    cadrage,
    orbite: { lacet: lerp(0.6, 0, pivot), tangage: lerp(0.07, 0, pivot), recul: lerp(0.72, 1, sortie(entre(t, 0, 3.4))) },
    lumiere: {
      x: lerp(-330, 0, course),
      y: lerp(28, 0, course),
      rayon: lerp(lerp(36, largeurCm * 0.62, doux(entre(t, 0.15, 2.0))), largeurCm * 1.5, ouverture),
    },
    revele: doux(entre(t, 2.3, 3.0)),
    faisceau: lerp(sortie(entre(t, 0.1, 0.9)), 0.4, doux(entre(t, 2.6, 3.4))),
    lettres: lerp(1, 0.2, doux(entre(t, 2.2, 3.4))),
    halo: sortie(entre(t, 0.2, 1.0)),
  };
}

/** État de repos, intro terminée : utile au premier geste et au retour sur la page. */
export const etatRepos = (cadrage: Cadrage, largeurCm: number) => etatIntro(DUREE_INTRO, cadrage, largeurCm);
