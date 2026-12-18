import { oeuvreParSlug, oeuvres, type Oeuvre } from '@/content/oeuvres';

/**
 * L'artiste.
 *
 * Rien n'est inventé : ni biographie, ni parcours, ni influences, ni
 * expositions. La biographie et le portrait restent vides tant que
 * l'artiste ne les a pas fournis et validés ; vides, ils ne s'affichent pas.
 * Pour les ajouter : un paragraphe par entrée de `biographie`, et la photo du
 * portrait dans public/artiste/ (chemin sans le sous-chemin du site).
 */
export const artiste = {
  nom: 'Martine Galhaut',
  signature: 'Galine',
  biographie: [] as string[],
  portrait: null as null | { src: string; alt: string; largeur: number; hauteur: number },
};

/**
 * Les matières, telles qu'elles figurent dans les fiches des œuvres
 * (champ « Matériaux »). Chaque matière liste les œuvres où elle apparaît.
 * Le châssis entoilé, support de toutes les œuvres, n'est pas une matière
 * travaillée : il est mentionné à part.
 */
const MATIERES: { nom: string; motif: RegExp }[] = [
  { nom: 'Feuille d’or', motif: /feuille d’or/i },
  { nom: 'Cire végétale', motif: /cire végétale/i },
  { nom: 'Matière naturelle', motif: /matières? naturelles?/i },
  { nom: 'Matière végétale', motif: /matière végétale/i },
  { nom: 'Matière en relief', motif: /matière en relief/i },
  { nom: 'Texture béton', motif: /texture béton/i },
  { nom: 'Peinture acrylique', motif: /acrylique/i },
];

export type Matiere = { nom: string; oeuvres: Oeuvre[] };

export const matieres: Matiere[] = MATIERES.map(({ nom, motif }) => ({
  nom,
  oeuvres: oeuvres.filter((o) => motif.test(o.materiaux)),
})).filter((m) => m.oeuvres.length > 0);

/**
 * Extraits des fiches, cités mot pour mot (test : content/artiste.test.ts) :
 * des phrases où la lumière et la matière se répondent, comme dans la
 * signature de l'artiste. Les fiches ne disent pas qui les a rédigées : la
 * page les présente comme « les fiches de ses œuvres ».
 */
const EXTRAITS: { oeuvre: string; phrase: string }[] = [
  { oeuvre: 'horizon-d-or', phrase: 'La lumière souligne les ondulations du relief.' },
  { oeuvre: 'cercle-bas-relief', phrase: 'Le contraste des finitions révèle la profondeur des stries.' },
  { oeuvre: 'tondo-noir-en-bas-relief', phrase: 'Les ombres fines au bord de chaque forme laissent apparaître le mouvement de la matière.' },
];

export const extraits = EXTRAITS.map(({ oeuvre, phrase }) => {
  const o = oeuvreParSlug(oeuvre);
  if (!o) throw new Error(`Œuvre inconnue dans les extraits : ${oeuvre}`);
  return { o, phrase };
});
