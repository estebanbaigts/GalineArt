/**
 * Le mur d'atelier : toutes les œuvres accrochées sur un seul mur, à leur
 * taille réelle, en rangées. Choix de présentation : l'ordre est celui de
 * la galerie (content/galerie.ts), aucune œuvre n'est retaillée.
 *
 * Unités : le centimètre. x = 0 au milieu du mur, y = 0 au sol, vers le
 * haut. Les rangées se lisent en serpentin (la première de gauche à droite,
 * la suivante de droite à gauche…) : la visite passe d'une œuvre à sa
 * voisine sans traverser le mur. Le nombre de rangées suit la forme de
 * l'écran : un mur large au bureau, haut sur un téléphone.
 */

export type Cadre = { slug: string; l: number; h: number };
export type Place = Cadre & { x: number; y: number; rangee: number };
export type Mur = {
  places: Place[];
  /** Bord gauche et droit de l'accrochage, bas et haut (cm). */
  gauche: number;
  droite: number;
  bas: number;
  haut: number;
  /** Hauteur sous plafond (cm). */
  plafond: number;
};

/** Écart entre deux œuvres d'une rangée, entre deux rangées, et hauteur de la rangée basse au-dessus du sol (cm). */
export const ECART = 48;
export const INTERLIGNE = 58;
export const SOCLE = 72;
/** Du haut de l'accrochage au plafond, où courent les projecteurs (cm). */
export const SOUS_PLAFOND = 120;

const largeurRangee = (cadres: Cadre[]) => cadres.reduce((s, c) => s + c.l, 0) + ECART * Math.max(0, cadres.length - 1);

/**
 * Partage d'une suite en k rangées contiguës, la plus large étant la plus
 * étroite possible (partition linéaire, programmation dynamique).
 */
export function rangees(cadres: Cadre[], k: number): Cadre[][] {
  const n = cadres.length;
  k = Math.max(1, Math.min(k, n));
  const somme = (i: number, j: number) => largeurRangee(cadres.slice(i, j));
  // meilleur[r][j] : plus petite largeur maximale pour les j premiers cadres en r rangées.
  const meilleur = Array.from({ length: k + 1 }, () => new Array<number>(n + 1).fill(Infinity));
  const coupe = Array.from({ length: k + 1 }, () => new Array<number>(n + 1).fill(0));
  meilleur[0]![0] = 0;
  for (let r = 1; r <= k; r++) {
    for (let j = r; j <= n; j++) {
      for (let i = r - 1; i < j; i++) {
        const v = Math.max(meilleur[r - 1]![i]!, somme(i, j));
        if (v < meilleur[r]![j]!) {
          meilleur[r]![j] = v;
          coupe[r]![j] = i;
        }
      }
    }
  }
  const out: Cadre[][] = [];
  let j = n;
  for (let r = k; r >= 1; r--) {
    const i = coupe[r]![j]!;
    out.unshift(cadres.slice(i, j));
    j = i;
  }
  return out;
}

function construire(lignes: Cadre[][]): Mur {
  const hauteurs = lignes.map((l) => Math.max(...l.map((c) => c.h)));
  const total = hauteurs.reduce((s, h) => s + h, 0) + INTERLIGNE * (lignes.length - 1);
  const places: Place[] = [];
  let haut = SOCLE + total;
  lignes.forEach((ligne, r) => {
    const centreY = haut - hauteurs[r]! / 2;
    const largeur = largeurRangee(ligne);
    // Serpentin : une rangée sur deux se parcourt de droite à gauche.
    const ordre = r % 2 === 0 ? ligne : [...ligne].reverse();
    let x = -largeur / 2;
    const rangee: Place[] = [];
    for (const c of ordre) {
      rangee.push({ ...c, x: x + c.l / 2, y: centreY, rangee: r });
      x += c.l + ECART;
    }
    places.push(...(r % 2 === 0 ? rangee : rangee.reverse()));
    haut -= hauteurs[r]! + INTERLIGNE;
  });
  const gauche = Math.min(...places.map((p) => p.x - p.l / 2));
  const droite = Math.max(...places.map((p) => p.x + p.l / 2));
  return { places, gauche, droite, bas: SOCLE, haut: SOCLE + total, plafond: SOCLE + total + SOUS_PLAFOND };
}

/**
 * Accroche les œuvres sur un mur dont la forme (largeur / hauteur de
 * l'accrochage) approche `ratio`.
 */
export function accrocher(cadres: Cadre[], ratio: number): Mur {
  let choix: Mur | null = null;
  let ecart = Infinity;
  for (let k = 1; k <= cadres.length; k++) {
    const mur = construire(rangees(cadres, k));
    const e = Math.abs(Math.log((mur.droite - mur.gauche) / (mur.haut - mur.bas) / ratio));
    if (e < ecart) {
      ecart = e;
      choix = mur;
    }
  }
  return choix!;
}
