import type { EtatScene } from './scene-3d';
import type { Cadrage } from './cadrage';

/**
 * Chorégraphie de l'ouverture 3D, en fonction du temps (secondes). Aucune
 * œuvre : le projecteur révèle le nom gravé sur le mur, lettre après lettre.
 *
 *   0,0 s  le noir ;
 *   0,08 → 0,5 s  la lampe s'allume (son filament chauffe : la lumière,
 *          d'abord orangée, se fait blanche en une seconde) ; la tache, de
 *          l'iris presque fermé, se pose à gauche du nom ;
 *   0,15 → 2,3 s  elle parcourt le mot G-A-L-I-N-E ; la caméra, d'abord de
 *          biais (34°), pivote pour faire face au mur (jusqu'à 3,0 s) ;
 *   2,1 → 3,1 s  elle revient au centre et s'ouvre en un ovale large et
 *          doux sur tout le nom ; la brume se fait plus légère ;
 *   2,75 → 3,5 s  le titre HTML (même police, même place) remplace les
 *          lettres gravées ; la signature apparaît dessous (Entree.tsx).
 *
 * `salle` : largeur du mot gravé et taille de corps des lettres (Scene3D),
 * en cm ; ou, pour l'ouverture CSS, en em du titre (corps = 1) : toutes les
 * mesures de l'état en découlent, dans la même unité. `temps` : horloge de
 * la brume, qui continue de dériver une fois l'intro finie.
 */
export const DUREE_INTRO = 3.5;

/** Début du relais : le titre HTML paraît pendant que les lettres gravées s'effacent. */
export const RELAIS = 2.75;

/**
 * La lumière au repos : un ovale large et doux sur le nom (le projecteur
 * ouvert et un peu défocalisé). Dimensions rapportées à la largeur du mot ;
 * le bas s'éteint avant le sous-titre, gris sur noir, qui doit rester lisible.
 */
export const TACHE_FINALE = { y: 0.03, rx: 0.8, ry: 0.22, flou: 0.07 };

const borne = (x: number) => Math.min(1, Math.max(0, x));
/** Progression de 0 à 1 entre a et b. */
const entre = (t: number, a: number, b: number) => borne((t - a) / (b - a));
const doux = (x: number) => x * x * (3 - 2 * x);
const sortie = (x: number) => 1 - Math.pow(1 - x, 3);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** État de la salle à l'instant t, la caméra de face visant `cadrage` au repos. */
export function etatIntro(t: number, cadrage: Cadrage, salle: { motCm: number; corpsCm: number }, temps = t): EtatScene {
  const { motCm, corpsCm: corps } = salle;
  const course = doux(entre(t, 0.15, 2.3));
  const retour = doux(entre(t, 2.1, 3.1));
  const pivot = doux(entre(t, 0.3, 3.0));
  // La tache s'allume à gauche du nom, dans l'écran (sur un téléphone, le
  // bord de l'écran est plus près du nom), le traverse de gauche à droite,
  // puis revient au centre.
  const bordGauche = (cadrage.cx * corps) / cadrage.largeur;
  const depart = -Math.min(0.9 * motCm, 0.8 * bordGauche);
  const x = lerp(lerp(depart, 0.42 * motCm, course), 0, retour);
  // L'iris : une lettre et demie pendant la traversée.
  const iris = lerp(0.29 * corps, 0.13 * motCm, doux(entre(t, 0.1, 1.2)));
  return {
    cadrage,
    orbite: { lacet: lerp(0.6, 0, pivot), tangage: lerp(0.07, 0, pivot), recul: lerp(0.72, 1, sortie(entre(t, 0, 3.2))) },
    lumiere: {
      x,
      y: lerp(lerp(0.18 * corps, 0, course), TACHE_FINALE.y * motCm, retour),
      rx: lerp(iris, TACHE_FINALE.rx * motCm, retour),
      ry: lerp(iris, TACHE_FINALE.ry * motCm, retour),
    },
    flou: lerp(0.033 * corps, TACHE_FINALE.flou * motCm, retour),
    intensite: doux(entre(t, 0.08, 0.5)),
    chaleur: 1 - sortie(entre(t, 0.08, 1.2)),
    faisceau: lerp(1, 0.6, doux(entre(t, 2.4, 3.4))),
    lettres: 1 - doux(entre(t, RELAIS, DUREE_INTRO)),
    temps,
  };
}
