import type { PointUV } from '@/components/scenes/entree/cadrage';

/**
 * Animation de la scène « La matière » (DOM et CSS seulement : légère,
 * identique sur tous les appareils).
 *
 * La lumière ne fait qu'assombrir autour du pointeur : au centre du
 * faisceau, la photographie est intacte.
 */

/** Luminosité hors du faisceau : − 38 %, assez pour sentir la lumière glisser. */
export const PENOMBRE = 0.62;
/** Part du rayon pleinement éclairée. */
export const COEUR = 0.3;

export type MesureDetail = {
  racine: HTMLElement;
  fenetre: HTMLElement;
  surface: HTMLElement;
  lumiere: HTMLElement;
  texte: HTMLElement;
  cadre: HTMLElement | null;
  depart: PointUV;
  arrivee: PointUV;
  /** Taille de la photographie à l'écran (pixels CSS). */
  l: number;
  h: number;
  /** Taille de la fenêtre. */
  fl: number;
  fh: number;
};

const borne = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const doux = (x: number) => {
  const t = borne(x);
  return t * t * (3 - 2 * t);
};

/** Mesure un détail : taille de sa fenêtre et de la photo au gros plan. */
export function mesurer(racine: HTMLElement): MesureDetail {
  const q = <E extends HTMLElement>(s: string) => racine.querySelector<E>(s)!;
  const fenetre = q('[data-fenetre]');
  const style = getComputedStyle(racine);
  const nombre = (v: string) => parseFloat(style.getPropertyValue(v));
  const fl = fenetre.clientWidth;
  const fh = fenetre.clientHeight;
  // Même règle que le CSS (bloc Matière) : au plus --max pixels par pixel
  // de photo, et pas plus serré que le champ voulu.
  const l = Math.min(nombre('--px') * nombre('--max'), fl * nombre('--champ'));
  return {
    racine,
    fenetre,
    surface: q('[data-surface]'),
    lumiere: q('[data-lumiere]'),
    texte: q('[data-texte-detail]'),
    cadre: racine.querySelector<HTMLElement>('[data-cadre]'),
    depart: [nombre('--u'), nombre('--v')],
    arrivee: JSON.parse(racine.dataset.arrivee ?? 'null') ?? [nombre('--u'), nombre('--v')],
    l,
    h: l * nombre('--proportion'),
    fl,
    fh,
  };
}

/** Point visé, contenu pour que la fenêtre ne sorte pas de la photographie. */
function contenir(m: MesureDetail, [u, v]: PointUV): PointUV {
  const mu = m.l > m.fl ? m.fl / (2 * m.l) : 0.5;
  const mv = m.h > m.fh ? m.fh / (2 * m.h) : 0.5;
  return [borne(u, mu, 1 - mu), borne(v, mv, 1 - mv)];
}

/**
 * Place la caméra sur la surface (q : 0 au départ, 1 à l'arrivée) et la
 * lumière (en pixels de la fenêtre).
 */
export function placer(m: MesureDetail, q: number, lumiere: { x: number; y: number }) {
  const t = doux(q);
  const [u, v] = contenir(m, [m.depart[0] + (m.arrivee[0] - m.depart[0]) * t, m.depart[1] + (m.arrivee[1] - m.depart[1]) * t]);
  const x = m.fl / 2 - u * m.l;
  const y = m.fh / 2 - v * m.h;
  m.surface.style.width = `${m.l}px`;
  m.surface.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;

  const rayon = 0.48 * Math.max(m.fl, m.fh);
  m.lumiere.style.background = `radial-gradient(circle ${rayon.toFixed(0)}px at ${lumiere.x.toFixed(1)}px ${lumiere.y.toFixed(1)}px, transparent ${COEUR * 100}%, rgb(12 11 10 / ${1 - PENOMBRE}) 100%)`;

  // Plan de situation : la part de l'œuvre que montre la fenêtre.
  if (m.cadre) {
    const gauche = borne(-x / m.l), haut = borne(-y / m.h);
    const droite = borne((m.fl - x) / m.l), bas = borne((m.fh - y) / m.h);
    Object.assign(m.cadre.style, {
      left: `${gauche * 100}%`,
      top: `${haut * 100}%`,
      width: `${(droite - gauche) * 100}%`,
      height: `${(bas - haut) * 100}%`,
    });
  }
}

/** Largeur du bord de la lumière qui révèle un détail, en part de la diagonale de la fenêtre. */
export const BORD_LUMIERE = 0.45;

/**
 * Révélation d'un détail par la lumière (r de 0 à 1) : depuis le faisceau,
 * une lumière au bord doux s'étend sur la fenêtre, et le détail précédent
 * s'efface sous elle (avant : un cercle net qui s'ouvrait, comme un trou
 * découpé dans la photo). À 1, plus aucun masque : le détail est intact.
 */
export function reveler(m: MesureDetail, r: number, lumiere: { x: number; y: number }) {
  const f = m.fenetre.style;
  // Et non '' : le CSS ferme la fenêtre par défaut (clip-path).
  f.clipPath = 'none';
  if (r >= 1) {
    f.setProperty('-webkit-mask-image', 'none');
    f.setProperty('mask-image', 'none');
  } else {
    const diagonale = Math.hypot(m.fl, m.fh);
    const bord = BORD_LUMIERE * diagonale;
    // À r = 1, la partie pleinement éclairée couvre la fenêtre depuis
    // n'importe quel point de la fenêtre (au plus une diagonale du coin opposé).
    const rayon = doux(r) * (diagonale + bord);
    const a = (v: number) => `${v.toFixed(1)}px`;
    const masque = `radial-gradient(circle farthest-corner at ${a(lumiere.x)} ${a(lumiere.y)}, #000 ${a(rayon - bord)}, rgb(0 0 0 / 0.55) ${a(rayon - bord / 2)}, transparent ${a(rayon)})`;
    f.setProperty('-webkit-mask-image', masque);
    f.setProperty('mask-image', masque);
  }
  // Pas de visibility: hidden : un détail pas encore révélé reste dans la
  // page pour le clavier et les lecteurs d'écran ; il est seulement effacé.
  m.racine.style.pointerEvents = r > 0 ? 'inherit' : 'none';
  if (r <= 0) m.texte.style.opacity = '0';
}
