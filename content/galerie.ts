/**
 * Accrochage de la galerie : l'ordre des salles et la mise en scène de
 * chacune. Choix de présentation uniquement : aucun texte, aucun
 * regroupement nommé, les œuvres gardent leur numéro et leur ordre.
 *
 * - `centre` : l'œuvre seule au milieu du mur, presque à pleine hauteur ;
 * - `gauche` / `droite` : l'œuvre d'un côté, le cartel et la description de
 *   l'autre, comme une double page ;
 * - `duo` : deux œuvres de même format côte à côte, décalées en hauteur.
 *
 * Les diptyques (deux toiles vendues ensemble) sont une seule œuvre : une
 * seule photographie composée des deux toiles, accrochée seule.
 *
 * `clair` : salle au mur clair, comme une pièce où entre le jour. Les salles
 * claires qui se suivent forment une seule séquence ; on y entre et on en
 * sort par un fondu de lumière.
 */
export type Mise = 'centre' | 'gauche' | 'droite' | 'duo';

export type Salle = { mise: Mise; oeuvres: [string] | [string, string]; clair?: true };

export const accrochage: Salle[] = [
  { mise: 'centre', oeuvres: ['eclat'] },
  { mise: 'gauche', oeuvres: ['feu-d-interieur'] },
  { mise: 'droite', oeuvres: ['horizon-d-or'] },
  { mise: 'centre', oeuvres: ['tondo-bas-relief-dore'], clair: true },
  { mise: 'duo', oeuvres: ['tondo-noir-en-bas-relief', 'tondo-dore-aux-arcs-stries'], clair: true },
  { mise: 'gauche', oeuvres: ['tondo-dore-strie'], clair: true },
  { mise: 'centre', oeuvres: ['nuit-sombre'] },
  { mise: 'droite', oeuvres: ['nuit-d-hiver'] },
  { mise: 'gauche', oeuvres: ['l-origine-du-cercle'] },
  { mise: 'duo', oeuvres: ['cercle-bas-relief', 'soleil-noir'] },
  { mise: 'centre', oeuvres: ['resonance'] },
  { mise: 'droite', oeuvres: ['boule-de-feu'] },
  { mise: 'centre', oeuvres: ['eclat-nocturne'] },
  { mise: 'gauche', oeuvres: ['visage-dans-l-invisible'] },
];

/** Salles regroupées en séquences de même fond (claires ou sombres), dans l'ordre. */
export function sequences(salles: Salle[] = accrochage) {
  const out: { clair: boolean; salles: Salle[] }[] = [];
  for (const salle of salles) {
    const clair = Boolean(salle.clair);
    const derniere = out[out.length - 1];
    if (derniere && derniere.clair === clair) derniere.salles.push(salle);
    else out.push({ clair, salles: [salle] });
  }
  return out;
}
