import { oeuvreParSlug, type Oeuvre } from '@/content/oeuvres';

/**
 * Gros plans sur la surface des œuvres.
 *
 * Ils servaient à la scène « La matière » de l'accueil, retirée le
 * 19 décembre 2026 (l'ouverture mène désormais droit à la galerie) ; la page
 * « Qui suis-je ? » garde celui d'*Horizon d'or*. Chaque détail est un
 * parcours sur la photographie, de `depart` à `arrivee` (coordonnées
 * relatives, 0 à 1, origine en haut à gauche) ; « Qui suis-je ? » se place
 * sur `depart`. Le nom affiché vient de la fiche de l'œuvre : un de ses
 * matériaux (`source: 'materiaux'`) ou sa palette (`source: 'palette'`) ; il
 * est vérifié par le test content/matiere.test.ts.
 *
 * Échelle : jamais plus de `GROS_PLAN` pixels d'écran (CSS) par pixel de la
 * photographie. Avec les originaux en haute définition, le même gros plan
 * montrera une zone plus petite de l'œuvre, sans changement de code.
 */
export const GROS_PLAN = 2;

export type Detail = {
  oeuvre: string;
  nom: string;
  source: 'materiaux' | 'palette';
  depart: readonly [number, number];
  arrivee: readonly [number, number];
};

export const details: Detail[] = [
  { oeuvre: 'horizon-d-or', nom: 'Feuille d’or', source: 'materiaux', depart: [0.24, 0.52], arrivee: [0.74, 0.5] },
  { oeuvre: 'feu-d-interieur', nom: 'Cire végétale naturelle', source: 'materiaux', depart: [0.47, 0.22], arrivee: [0.4, 0.68] },
  { oeuvre: 'cercle-bas-relief', nom: 'Noir mat et noir brillant', source: 'palette', depart: [0.28, 0.3], arrivee: [0.62, 0.66] },
  { oeuvre: 'nuit-sombre', nom: 'Bleu, noir et gris', source: 'palette', depart: [0.3, 0.2], arrivee: [0.34, 0.78] },
];

export type DetailComplet = Detail & { o: Oeuvre };

export const detailsComplets: DetailComplet[] = details.map((d) => {
  const o = oeuvreParSlug(d.oeuvre);
  if (!o) throw new Error(`Œuvre inconnue dans les gros plans : ${d.oeuvre}`);
  return { ...d, o };
});
