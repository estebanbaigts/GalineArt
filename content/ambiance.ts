import { largeurCm, photo } from '@/lib/photos';
import type { Oeuvre } from './oeuvres';

/**
 * Visualisation d'ambiance (scène 04, « L'art dans l'architecture »).
 *
 * Aucune photographie d'œuvre installée n'a été fournie : la pièce est
 * dessinée, l'œuvre est sa photographie réelle, accrochée à l'échelle. Les
 * mesures de la pièce sont des conventions, affichées au visiteur ; elles ne
 * décrivent aucun lieu réel. Unités : le centimètre.
 */
export const PIECE = {
  /** Largeur du mur du fond. */
  largeur: 520,
  /** Hauteur sous plafond. */
  hauteur: 260,
  /** Profondeur dessinée des murs latéraux et du sol (moins que le recul). */
  profondeur: 400,
  /** Distance du regard au mur du fond. */
  recul: 470,
  /** Hauteur du regard. */
  oeil: 160,
  /** Hauteur de la plinthe. */
  plinthe: 8,
} as const;

/** Centre de l'œuvre : à 2,10 m du coin gauche, à 1,45 m du sol (usage des musées). */
export const ACCROCHE = { x: 210, y: 145 } as const;

/** Porte de référence, pour l'échelle : 83 × 204 cm, à 45 cm de l'œuvre la plus large. */
export const PORTE = { x: 360, largeur: 83, hauteur: 204 } as const;

/** Fenêtre du mur de gauche (profondeur comptée depuis le mur du fond). */
export const FENETRE = { de: 110, a: 300, bas: 70, haut: 230 } as const;

/** Couleurs de mur proposées ; le visiteur peut aussi choisir la sienne. */
export const COULEURS_MUR = [
  { nom: 'Blanc chaud', hex: '#ece8e1' },
  { nom: 'Lin', hex: '#d9cfbf' },
  { nom: 'Grège', hex: '#b5aa9a' },
  { nom: 'Gris perle', hex: '#c6c8c5' },
  { nom: 'Vert sauge', hex: '#99a291' },
  { nom: 'Terre cuite', hex: '#b06f57' },
  { nom: 'Bleu nuit', hex: '#28323f' },
  { nom: 'Noir', hex: '#1d1c1a' },
] as const;

export const MUR_PAR_DEFAUT = COULEURS_MUR[0].hex;

/** Couleur reçue dans l'adresse (« ece8e1 » ou « #ece8e1 ») : #rrggbb en minuscules, ou null. */
export function couleurValide(valeur: string | null | undefined): string | null {
  const m = /^#?([0-9a-f]{6})$/i.exec(valeur?.trim() ?? '');
  return m ? `#${m[1]!.toLowerCase()}` : null;
}

/** Nom de la couleur proposée, ou null pour une couleur choisie par le visiteur. */
export const nomCouleur = (hex: string) => COULEURS_MUR.find((c) => c.hex === hex)?.nom ?? null;

/** Luminance relative (WCAG) d'une couleur #rrggbb : sert à choisir l'encre des étiquettes. */
export function luminance(hex: string) {
  const v = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * v[0]! + 0.7152 * v[1]! + 0.0722 * v[2]!;
}

/**
 * Taille de l'œuvre sur le mur, en cm : largeur d'après lib/photos
 * (largeurCm), hauteur d'après la proportion de la photographie, jamais
 * étirée.
 */
export function tailleSurMur(o: Oeuvre) {
  const p = photo(o);
  const l = largeurCm(o, p);
  return { l, h: Math.round(((l * p.hauteur) / p.largeur) * 10) / 10 };
}

/**
 * Largeur du mur qu'il faut voir, centrée sur le mur : l'œuvre la plus
 * large et la porte, avec 20 cm de marge. Sur un écran étroit, la vue se
 * cadre sur elle plutôt que sur la pièce entière.
 */
export function largeurVue(liste: Oeuvre[]) {
  const demi = Math.max(...liste.map((o) => tailleSurMur(o).l / 2));
  const milieu = PIECE.largeur / 2;
  return 2 * Math.max(milieu - (ACCROCHE.x - demi - 20), PORTE.x + PORTE.largeur + 20 - milieu);
}

/** Mesure en mètres, à la française : « 2,04 m » (espace insécable). */
export const metres = (cm: number) => `${(cm / 100).toFixed(2).replace('.', ',')} m`;
