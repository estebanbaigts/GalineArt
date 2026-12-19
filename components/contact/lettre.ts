import type { Objet } from '@/lib/contact-schema';
import type { Valeurs } from './envoi';

/**
 * La lettre à Galine (maquette du contact) : les mots de la lettre, les
 * dimensions souhaitées et le mur où l'œuvre et la toile demandée sont
 * dessinées à l'échelle d'une porte. Fonctions pures, testées.
 */

/** « Je vous écris pour … » : la suite de la phrase, pour chaque objet du formulaire. */
export const POUR: Record<Objet, string> = {
  information: 'une information sur une œuvre',
  disponibilite: 'connaître la disponibilité d’une œuvre',
  'sur-mesure': 'une création sur mesure',
  architecture: 'un projet d’architecture intérieure',
};

/** Nombre entier de centimètres (1 à 1 000), ou rien. */
export function centimetres(saisie: string): number | null {
  const n = Number.parseInt(saisie.replace(/\D/g, ''), 10);
  return Number.isFinite(n) && n >= 1 && n <= 1000 ? n : null;
}

/**
 * Dimensions souhaitées, telles qu'elles partent dans la demande (champ
 * `dimensions` du schéma). Deux champs séparés, hauteur et largeur : la
 * demande n'est pas ambiguë et la toile se dessine sur le mur.
 */
export function composerDimensions(hauteur: string, largeur: string): string {
  const h = centimetres(hauteur);
  const l = centimetres(largeur);
  if (h && l) return `${h} × ${l} cm (hauteur × largeur)`;
  if (h) return `${h} cm de haut`;
  if (l) return `${l} cm de large`;
  return '';
}

/** La lettre en texte, pour la copier et l'envoyer par un autre moyen (Instagram). */
export function texteLettre(v: Valeurs, titreOeuvre?: string): string {
  const sujet = titreOeuvre ? `au sujet de « ${titreOeuvre} »` : '';
  const phrase = v.objet
    ? `Je vous écris pour ${POUR[v.objet]}${sujet ? `, ${sujet}` : ''}.`
    : sujet
      ? `Je vous écris ${sujet}.`
      : '';
  const blocs = [
    'Bonjour Galine,',
    [phrase, v.dimensions && `Dimensions souhaitées : ${v.dimensions}.`].filter(Boolean).join('\n'),
    v.message.trim(),
    [v.nom.trim(), v.email.trim()].filter(Boolean).join('\n'),
  ];
  return blocs.filter(Boolean).join('\n\n');
}

/** Un rectangle sur le mur, en centimètres : x depuis la gauche, y depuis le sol. */
export type Place = { x: number; y: number; largeur: number; hauteur: number };
export type Taille = { largeur: number; hauteur: number };

/** Porte de référence (la même que la visualisation d'ambiance) : 2,04 m sur 0,83 m. */
export const PORTE: Taille = { hauteur: 204, largeur: 83 };
/** Centre des œuvres à 1,50 m du sol, comme dans la salle d'exposition. */
export const CENTRE = 150;
const MARGE = 45;
const ECART = 70;
const AU_SOL = 20;
const PLAFOND = 30;
const MUR_MIN: Taille = { largeur: 380, hauteur: 260 };

/**
 * Le mur : la porte à gauche, puis l'œuvre choisie, puis la toile demandée,
 * accrochées centre à 1,50 m (plus haut si elles touchaient le sol). Le mur
 * s'élargit et s'élève pour tout contenir : l'échelle commune vient de là.
 */
export function composerMur({ oeuvre, toile }: { oeuvre?: Taille; toile?: Taille }) {
  let x = MARGE;
  const porte: Place = { x, y: 0, ...PORTE };
  x += PORTE.largeur;
  const accrocher = (t: Taille): Place => {
    x += ECART;
    const centre = Math.max(CENTRE, t.hauteur / 2 + AU_SOL);
    const place = { x, y: centre - t.hauteur / 2, largeur: t.largeur, hauteur: t.hauteur };
    x += t.largeur;
    return place;
  };
  const placeOeuvre = oeuvre ? accrocher(oeuvre) : undefined;
  const placeToile = toile ? accrocher(toile) : undefined;
  const haut = Math.max(porte.hauteur, ...[placeOeuvre, placeToile].map((p) => (p ? p.y + p.hauteur : 0)));
  return {
    largeur: Math.max(MUR_MIN.largeur, x + MARGE),
    hauteur: Math.max(MUR_MIN.hauteur, haut + PLAFOND),
    porte,
    oeuvre: placeOeuvre,
    toile: placeToile,
  };
}
