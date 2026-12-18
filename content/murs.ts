/**
 * Le mur de chaque œuvre : sombre (le noir chaud du site) ou clair (craie).
 *
 * Les toiles en grande partie noires se perdaient sur le fond noir : on n'en
 * distinguait ni les bords ni les détails (retour de l'utilisateur, 18
 * décembre 2026). Elles sont donc accrochées sur un mur clair, dans la
 * galerie, sur leur page et dans l'exploration ; les œuvres dorées gardent
 * le mur sombre, sur lequel l'or ressort.
 *
 * Règle, mesurée sur les photographies publiées (test content/murs.test.ts) :
 * mur clair dès qu'au moins un tiers de la surface de l'œuvre est presque
 * noire, c'est-à-dire de luminance relative inférieure à 0,02 (le fond du
 * site est à 0,004). Avec de nouvelles photographies, le test dira si la
 * liste doit changer.
 */
export const SEUIL_NOIR = 0.02;
export const PART_NOIRE = 1 / 3;

export const mursClairs: ReadonlySet<string> = new Set([
  'feu-d-interieur',
  'horizon-d-or',
  'tondo-noir-en-bas-relief',
  'nuit-sombre',
  'nuit-d-hiver',
  'cercle-bas-relief',
  'soleil-noir',
  'resonance',
  'eclat-nocturne',
  'visage-dans-l-invisible',
]);

export const murClair = (slug: string) => mursClairs.has(slug);
