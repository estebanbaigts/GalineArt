/**
 * Accrochage de la galerie : l'ordre des salles et la mise en scène de
 * chacune. Choix de présentation uniquement : aucun texte, aucun
 * regroupement nommé, les œuvres gardent leur numéro et leur ordre.
 *
 * - `centre` : l'œuvre seule au milieu du mur, presque à pleine hauteur ;
 * - `gauche` / `droite` : l'œuvre d'un côté, le cartel et la description de
 *   l'autre, comme une double page ;
 * - `duo` : deux œuvres de même format côte à côte, décalées en hauteur.
 */
export type Mise = 'centre' | 'gauche' | 'droite' | 'duo';

export type Salle = { mise: Mise; oeuvres: [string] | [string, string] };

export const accrochage: Salle[] = [
  { mise: 'centre', oeuvres: ['eclat-d-or'] },
  { mise: 'gauche', oeuvres: ['feu-interieur'] },
  { mise: 'droite', oeuvres: ['horizon-d-or'] },
  { mise: 'centre', oeuvres: ['tondo-bas-relief-dore'] },
  { mise: 'duo', oeuvres: ['tondo-noir-en-bas-relief', 'tondo-dore-aux-arcs-stries'] },
  { mise: 'gauche', oeuvres: ['tondo-dore-strie'] },
  { mise: 'centre', oeuvres: ['nuit-sombre'] },
  { mise: 'droite', oeuvres: ['nuit-d-hiver'] },
  { mise: 'gauche', oeuvres: ['l-origine-du-cercle'] },
  { mise: 'duo', oeuvres: ['cercle-bas-relief', 'l-eclipse'] },
];
