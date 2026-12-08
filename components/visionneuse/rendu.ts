/**
 * Ce que la visionneuse demande à un moteur de rendu de dessiner.
 * Coordonnées en pixels CSS de la scène, origine en haut à gauche.
 */
export type Vue = {
  /** Taille de la scène. */
  largeur: number;
  hauteur: number;
  dpr: number;
  /** Position du coin haut gauche de la photographie et pixels CSS par pixel de photo. */
  gauche: number;
  haut: number;
  echelle: number;
  /** Lumière : centre, rayon, et force de 0 (éteinte, photo intacte) à 1. */
  lumiere: { x: number; y: number; rayon: number; force: number };
};

/**
 * Luminosité hors du faisceau, lumière allumée. Dans le faisceau, le facteur
 * vaut exactement 1 : les pixels de la photographie sont rendus intacts.
 * La lumière ne fait qu'assombrir ce qui l'entoure ; elle n'ajoute rien.
 * 0,72 : une pénombre légère (− 28 %), qui guide le regard sans cacher le
 * reste de l'œuvre.
 */
export const PENOMBRE = 0.72;
/** Part du rayon éclairée pleinement, avant un long dégradé vers la pénombre. */
export const COEUR = 0.25;

export interface Rendu {
  dessiner(v: Vue): void;
  detruire(): void;
}
