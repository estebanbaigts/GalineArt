import { murClair } from './murs';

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
 * Mur clair : une salle l'est dès qu'une de ses œuvres l'est (content/murs.ts,
 * les toiles en grande partie noires). Les salles claires qui se suivent
 * forment une seule séquence ; on y entre et on en sort par un fondu de
 * lumière, comme d'une pièce sombre à une pièce où entre le jour.
 */
export type Mise = 'centre' | 'gauche' | 'droite' | 'duo';

export type Salle = { mise: Mise; oeuvres: [string] | [string, string] };

export const accrochage: Salle[] = [
  { mise: 'centre', oeuvres: ['eclat'] },
  { mise: 'gauche', oeuvres: ['feu-d-interieur'] },
  { mise: 'droite', oeuvres: ['horizon-d-or'] },
  { mise: 'centre', oeuvres: ['tondo-bas-relief-dore'] },
  { mise: 'duo', oeuvres: ['tondo-noir-en-bas-relief', 'tondo-dore-aux-arcs-stries'] },
  { mise: 'gauche', oeuvres: ['tondo-dore-strie'] },
  { mise: 'centre', oeuvres: ['nuit-sombre'] },
  { mise: 'droite', oeuvres: ['nuit-d-hiver'] },
  { mise: 'duo', oeuvres: ['cercle-bas-relief', 'soleil-noir'] },
  { mise: 'centre', oeuvres: ['resonance'] },
  { mise: 'droite', oeuvres: ['boule-de-feu'] },
  { mise: 'centre', oeuvres: ['eclat-nocturne'] },
  { mise: 'gauche', oeuvres: ['visage-dans-l-invisible'] },
];

export const salleClaire = (salle: Salle) => salle.oeuvres.some(murClair);

/** Salles regroupées en séquences de même fond (claires ou sombres), dans l'ordre. */
export function sequences(salles: Salle[] = accrochage) {
  const out: { clair: boolean; salles: Salle[] }[] = [];
  for (const salle of salles) {
    const clair = salleClaire(salle);
    const derniere = out[out.length - 1];
    if (derniere && derniere.clair === clair) derniere.salles.push(salle);
    else out.push({ clair, salles: [salle] });
  }
  return out;
}
