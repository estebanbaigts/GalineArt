import type { EtatScene } from './scene-3d';
import type { Cadrage } from './cadrage';

/**
 * Chorégraphie de l'ouverture 3D, en fonction du temps (secondes). Aucune
 * œuvre : le faisceau révèle le nom gravé sur le mur, lettre après lettre.
 *
 *   0,0 s  le noir ;
 *   0,15 → 2,3 s  la tache de lumière entre par la gauche et parcourt le mot
 *          G-A-L-I-N-E ; la caméra, d'abord de biais (34°), pivote pour
 *          faire face au mur (jusqu'à 3,0 s) ;
 *   2,1 → 3,1 s  la tache revient au centre et s'élargit sur tout le nom ;
 *   2,75 → 3,5 s  le titre HTML (même police, même place) remplace les
 *          lettres gravées ; la signature apparaît dessous (Entree.tsx).
 *
 * `motCm` : largeur du mot gravé, en cm (Scene3D.motCm).
 */
export const DUREE_INTRO = 3.5;

/** Début du relais : le titre HTML paraît pendant que les lettres gravées s'effacent. */
export const RELAIS = 2.75;

const borne = (x: number) => Math.min(1, Math.max(0, x));
/** Progression de 0 à 1 entre a et b. */
const entre = (t: number, a: number, b: number) => borne((t - a) / (b - a));
const doux = (x: number) => x * x * (3 - 2 * x);
const sortie = (x: number) => 1 - Math.pow(1 - x, 3);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** État de la salle à l'instant t, la caméra de face visant `cadrage` au repos. */
export function etatIntro(t: number, cadrage: Cadrage, motCm: number): EtatScene {
  const course = doux(entre(t, 0.15, 2.3));
  const retour = doux(entre(t, 2.1, 3.1));
  const pivot = doux(entre(t, 0.3, 3.0));
  // La tache traverse le mot de gauche à droite, puis revient au centre.
  const x = lerp(lerp(-0.95 * motCm, 0.42 * motCm, course), 0, retour);
  return {
    cadrage,
    orbite: { lacet: lerp(0.6, 0, pivot), tangage: lerp(0.07, 0, pivot), recul: lerp(0.72, 1, sortie(entre(t, 0, 3.2))) },
    lumiere: {
      x,
      y: lerp(lerp(24, 0, course), 0, retour),
      // Une à deux lettres pendant la traversée, puis tout le nom.
      rayon: lerp(lerp(34, 0.17 * motCm, doux(entre(t, 0.15, 1.2))), 0.78 * motCm, retour),
    },
    faisceau: lerp(sortie(entre(t, 0.1, 0.9)), 0.4, doux(entre(t, 2.6, 3.4))),
    lettres: 1 - doux(entre(t, RELAIS, DUREE_INTRO)),
    halo: sortie(entre(t, 0.2, 1.0)),
  };
}
