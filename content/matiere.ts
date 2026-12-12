import { oeuvreParSlug, type Oeuvre } from '@/content/oeuvres';

/**
 * La scène « La matière » : quatre gros plans sur la surface des œuvres.
 *
 * Chaque détail est un parcours sur la photographie : la caméra va de
 * `depart` à `arrivee` (coordonnées relatives, 0 à 1, origine en haut à
 * gauche) pendant que l'on défile. Le nom affiché vient de la fiche de
 * l'œuvre : un de ses matériaux (`source: 'materiaux'`) ou sa palette
 * (`source: 'palette'`) ; il est vérifié par le test content/matiere.test.ts.
 *
 * Échelle : jamais plus de `GROS_PLAN` pixels d'écran (CSS) par pixel de la
 * photographie. Avec les photos actuelles (~ 1000 px), c'est un grossissement
 * modéré ; avec les originaux en haute définition, le même parcours montrera
 * une zone plus petite de l'œuvre, sans changement de code.
 */
export const GROS_PLAN = 2;

/** Largeur d'œuvre (cm) visible dans la fenêtre, au plus près. */
export const CHAMP_CM = 34;

export type Detail = {
  oeuvre: string;
  nom: string;
  source: 'materiaux' | 'palette';
  depart: readonly [number, number];
  arrivee: readonly [number, number];
};

export const details: Detail[] = [
  { oeuvre: 'l-origine-du-cercle', nom: 'Feuille d’or', source: 'materiaux', depart: [0.5, 0.3], arrivee: [0.535, 0.7] },
  { oeuvre: 'feu-d-interieur', nom: 'Cire végétale naturelle', source: 'materiaux', depart: [0.47, 0.22], arrivee: [0.4, 0.68] },
  { oeuvre: 'cercle-bas-relief', nom: 'Noir mat et noir brillant', source: 'palette', depart: [0.28, 0.3], arrivee: [0.62, 0.66] },
  { oeuvre: 'nuit-sombre', nom: 'Bleu, noir et gris', source: 'palette', depart: [0.3, 0.2], arrivee: [0.34, 0.78] },
];

export type DetailComplet = Detail & { o: Oeuvre };

export const detailsComplets: DetailComplet[] = details.map((d) => {
  const o = oeuvreParSlug(d.oeuvre);
  if (!o) throw new Error(`Œuvre inconnue dans la scène Matière : ${d.oeuvre}`);
  return { ...d, o };
});
