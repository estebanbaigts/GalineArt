/**
 * Plan de la salle d'exposition (la galerie) : dimensions, murs, accrochage.
 *
 * Unités : centimètres. Repère : x vers la droite de qui entre, y vers le
 * haut (0 au sol), z vers l'entrée. On entre par une porte au milieu du mur
 * de devant (z = +PROFONDEUR / 2) et l'on regarde vers le fond (z négatif).
 *
 * L'accrochage suit le tour de la salle, dans le sens des aiguilles d'une
 * montre vu d'en haut : le mur de gauche de l'entrée vers le fond, le mur du
 * fond, le mur de droite vers l'entrée, puis le mur d'entrée de part et
 * d'autre de la porte. La salle est plus profonde que large : dès l'entrée,
 * on voit les deux longs murs fuir vers le fond, où deux diptyques se font
 * face à l'entrée.
 *
 * Chaque œuvre est à sa taille réelle (largeur d'après sa hauteur déclarée
 * et la proportion de sa photographie : voir lib/photos.ts), son centre à
 * hauteur de regard, comme dans un musée.
 */

export const LARGEUR = 900;
export const PROFONDEUR = 1400;
export const HAUTEUR = 420;
/** Porte d'entrée, au milieu du mur de devant. */
export const PORTE = { largeur: 200, hauteur: 260 };
/** Hauteur du centre des œuvres (cm), usage des musées. */
export const CENTRE_OEUVRES = 150;
/** Épaisseur d'une toile : distance de la photographie au mur (cm). */
export const EPAISSEUR = 3.5;
/** Rail des projecteurs : distance au mur et hauteur (cm). */
export const RAIL = { recul: 120, hauteur: HAUTEUR - 14 };
/** Hauteur des yeux du visiteur (cm). */
export const REGARD = 160;

export type Vec3 = [number, number, number];

export type Mur = {
  nom: 'gauche' | 'fond' | 'droite' | 'devant';
  /** Normale, tournée vers l'intérieur de la salle. */
  normale: Vec3;
  /** Direction du parcours le long du mur (la droite de qui lui fait face). */
  droite: Vec3;
  /** Point du mur au sol, au début du parcours. */
  origine: Vec3;
  /** Tronçons accrochés : [début, fin] le long du mur (cm), et leurs œuvres. */
  troncons: { debut: number; fin: number; oeuvres: string[] }[];
};

const W = LARGEUR / 2;
const D = PROFONDEUR / 2;
const P = PORTE.largeur / 2;
/** Recul aux angles : les œuvres ne touchent pas un mur voisin. */
const ANGLE = 40;

export const MURS: Mur[] = [
  {
    nom: 'gauche',
    normale: [1, 0, 0],
    droite: [0, 0, -1],
    origine: [-W, 0, D],
    troncons: [
      {
        debut: ANGLE,
        fin: PROFONDEUR - ANGLE,
        oeuvres: [
          'eclat',
          'feu-d-interieur',
          'horizon-d-or',
          'tondo-bas-relief-dore',
          'tondo-noir-en-bas-relief',
          'tondo-dore-aux-arcs-stries',
        ],
      },
    ],
  },
  {
    nom: 'fond',
    normale: [0, 0, 1],
    droite: [1, 0, 0],
    origine: [-W, 0, -D],
    troncons: [{ debut: ANGLE, fin: LARGEUR - ANGLE, oeuvres: ['boule-de-feu', 'eclat-nocturne'] }],
  },
  {
    nom: 'droite',
    normale: [-1, 0, 0],
    droite: [0, 0, 1],
    origine: [W, 0, -D],
    troncons: [
      {
        debut: ANGLE,
        fin: PROFONDEUR - ANGLE,
        oeuvres: ['resonance', 'tondo-dore-strie', 'nuit-sombre', 'nuit-d-hiver', 'cercle-bas-relief'],
      },
    ],
  },
  {
    nom: 'devant',
    normale: [0, 0, -1],
    droite: [-1, 0, 0],
    origine: [W, 0, D],
    troncons: [
      { debut: ANGLE, fin: W - P - 30, oeuvres: ['visage-dans-l-invisible'] },
      { debut: W + P + 30, fin: LARGEUR - ANGLE, oeuvres: ['soleil-noir'] },
    ],
  },
];

/** Une œuvre accrochée : centre de sa photographie, taille réelle, orientation. */
export type Place = {
  slug: string;
  /** Largeur et hauteur (cm). */
  l: number;
  h: number;
  rond: boolean;
  centre: Vec3;
  normale: Vec3;
  droite: Vec3;
  mur: Mur['nom'];
};

export type Taille = { slug: string; l: number; h: number; rond: boolean };

/**
 * Accroche les œuvres : sur chaque tronçon, des intervalles égaux entre
 * elles et aux extrémités. Les œuvres sont dans l'ordre du parcours.
 */
export function accrocherSalle(tailles: Taille[]): Place[] {
  const parSlug = new Map(tailles.map((t) => [t.slug, t]));
  const places: Place[] = [];
  for (const mur of MURS) {
    for (const t of mur.troncons) {
      const oeuvres = t.oeuvres.map((s) => {
        const taille = parSlug.get(s);
        if (!taille) throw new Error(`Œuvre absente de la salle : ${s}`);
        return taille;
      });
      const total = oeuvres.reduce((a, o) => a + o.l, 0);
      const ecart = (t.fin - t.debut - total) / (oeuvres.length + 1);
      let s = t.debut + ecart;
      for (const o of oeuvres) {
        const u = s + o.l / 2;
        const [ox, , oz] = mur.origine;
        const [dx, , dz] = mur.droite;
        const [nx, , nz] = mur.normale;
        places.push({
          slug: o.slug,
          l: o.l,
          h: o.h,
          rond: o.rond,
          centre: [ox + dx * u + nx * EPAISSEUR, CENTRE_OEUVRES, oz + dz * u + nz * EPAISSEUR],
          normale: mur.normale,
          droite: mur.droite,
          mur: mur.nom,
        });
        s += o.l + ecart;
      }
    }
  }
  return places;
}

/** Les slugs accrochés, dans l'ordre du parcours. */
export const ordreSalle = () => MURS.flatMap((m) => m.troncons.flatMap((t) => t.oeuvres));
