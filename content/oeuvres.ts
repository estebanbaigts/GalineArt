/**
 * Les œuvres de Galine.
 *
 * Source : « Fiche définitive » (12 fiches) fournie par l'artiste. Les textes
 * sont repris tels quels ; seule l'apostrophe mal encodée des titres
 * (« d·or », « d·hiver ») est rétablie.
 *
 * Volontairement absents : prix, disponibilité, statut de vente, année.
 * Ces informations sont communiquées sur demande.
 *
 * Les photographies sont dans assets/oeuvres/source/ (fichiers extraits des
 * PDF, non retouchés). `npm run oeuvres` en tire les versions du site.
 */

export type Format =
  | { type: 'rectangle'; hauteur: number; largeur: number }
  | { type: 'tondo'; diametre: number };

/**
 * Traitement appliqué à la photographie pour l'afficher sur le fond du site :
 * - `recadrage` : on retire le fond de prise de vue autour de la toile ;
 * - `detourage-rond` : on retire le fond autour du tondo (masque elliptique
 *   ajusté au bord de l'œuvre) ;
 * - `aucun` : la photographie est montrée telle quelle.
 * Les couleurs et la matière ne sont jamais modifiées.
 */
export type Traitement = 'recadrage' | 'detourage-rond' | 'aucun';

export type Oeuvre = {
  numero: number;
  slug: string;
  titre: string;
  presentation: 'Œuvre originale';
  composition: string;
  palette: string;
  format: Format;
  materiaux: string;
  description: string;
  /** Texte alternatif : ce que montre la photographie. */
  alt: string;
  photo: {
    source: string;
    /** Couleur du fond de prise de vue, pour détecter le bord de l'œuvre. */
    fond: 'blanc' | 'noir' | 'aucun';
    traitement: Traitement;
  };
};

export const oeuvres: Oeuvre[] = [
  {
    numero: 1,
    slug: 'eclat-d-or',
    titre: 'Éclat d’or',
    presentation: 'Œuvre originale',
    composition: 'Rectangulaire',
    palette: 'Doré',
    format: { type: 'rectangle', hauteur: 150, largeur: 100 },
    materiaux: 'Châssis entoilé, cire végétale naturelle et acrylique',
    description:
      'La lumière se concentre par endroits sur cette surface dorée. Deux zones lumineuses en haut de l’image révèlent les plis et les creux du relief.',
    alt: 'Toile rectangulaire entièrement dorée, au relief froissé, éclairée par deux zones de lumière en haut.',
    photo: { source: '01-eclat-d-or.jpg', fond: 'noir', traitement: 'recadrage' },
  },
  {
    numero: 2,
    slug: 'feu-interieur',
    titre: 'Feu intérieur',
    presentation: 'Œuvre originale',
    composition: 'Rectangulaire',
    palette: 'Noir et or',
    format: { type: 'rectangle', hauteur: 150, largeur: 100 },
    materiaux: 'Châssis entoilé, cire végétale naturelle, peinture acrylique et feuille d’or',
    description: 'La partie dorée se détache du noir par une bordure irrégulière.',
    alt: 'Toile rectangulaire noire à gauche et dorée à droite, séparées par une bordure irrégulière.',
    photo: { source: '02-feu-interieur.jpg', fond: 'blanc', traitement: 'recadrage' },
  },
  {
    numero: 3,
    slug: 'horizon-d-or',
    titre: 'Horizon d’or',
    presentation: 'Œuvre originale',
    composition: 'Rectangulaire',
    palette: 'Noir et or',
    format: { type: 'rectangle', hauteur: 129, largeur: 89 },
    materiaux: 'Châssis entoilé, texture béton, acrylique et feuille d’or',
    description:
      'Une bande de feuille d’or traverse le rectangle noir à l’horizontale. La lumière souligne les ondulations du relief.',
    alt: 'Toile rectangulaire noire traversée en son milieu par une bande horizontale de feuille d’or.',
    photo: { source: '03-horizon-d-or.jpg', fond: 'blanc', traitement: 'recadrage' },
  },
  {
    numero: 4,
    slug: 'tondo-bas-relief-dore',
    titre: 'Tondo bas-relief doré',
    presentation: 'Œuvre originale',
    composition: 'Tondo',
    palette: 'Doré',
    format: { type: 'tondo', diametre: 100 },
    materiaux: 'Châssis entoilé, texture en matière naturelle et feuille d’or',
    description:
      'Au centre d’un disque doré lisse, les reliefs s’accumulent en une surface irrégulière. Une forme ronde s’en détache et attire le regard vers le haut de la composition.',
    alt: 'Disque doré lisse portant en son centre un bas-relief doré, d’où se détache une forme ronde.',
    photo: { source: '04-tondo-bas-relief-dore.jpg', fond: 'blanc', traitement: 'detourage-rond' },
  },
  {
    numero: 5,
    slug: 'tondo-noir-en-bas-relief',
    titre: 'Tondo noir en bas-relief',
    presentation: 'Œuvre originale',
    composition: 'Tondo',
    palette: 'Noir',
    format: { type: 'tondo', diametre: 80 },
    materiaux: 'Châssis entoilé rond, texture en matière naturelle et peinture acrylique',
    description:
      'De larges gestes en relief se dessinent sur une surface noire. Les ombres fines au bord de chaque forme laissent apparaître le mouvement de la matière.',
    alt: 'Tondo noir couvert de larges gestes en relief, noir sur noir.',
    photo: { source: '05-tondo-noir-en-bas-relief.jpg', fond: 'blanc', traitement: 'detourage-rond' },
  },
  {
    numero: 6,
    slug: 'tondo-dore-aux-arcs-stries',
    titre: 'Tondo doré aux arcs striés',
    presentation: 'Œuvre originale',
    composition: 'Tondo',
    palette: 'Doré',
    format: { type: 'tondo', diametre: 80 },
    materiaux: 'Châssis entoilé, texture en matière naturelle, peinture acrylique et feuille d’or',
    description:
      'Des arcs striés se croisent et changent de direction à l’intérieur du cercle. Leurs crêtes dorées accrochent la lumière et donnent son rythme à la composition.',
    alt: 'Tondo doré parcouru d’arcs striés en relief qui se croisent.',
    photo: { source: '06-tondo-dore-aux-arcs-stries.jpg', fond: 'blanc', traitement: 'detourage-rond' },
  },
  {
    numero: 7,
    slug: 'tondo-dore-strie',
    titre: 'Tondo doré strié',
    presentation: 'Œuvre originale',
    composition: 'Tondo',
    palette: 'Doré',
    format: { type: 'tondo', diametre: 100 },
    materiaux: 'Texture en matière naturelle sur châssis entoilé, avec feuille d’or',
    description:
      'Des stries verticales parcourent la surface du cercle. Les reflets dorés se mêlent à des nuances plus sourdes au creux du relief.',
    alt: 'Tondo doré entièrement parcouru de stries verticales en relief.',
    photo: { source: '07-tondo-dore-strie.jpg', fond: 'noir', traitement: 'detourage-rond' },
  },
  {
    numero: 8,
    slug: 'nuit-sombre',
    titre: 'Nuit sombre',
    presentation: 'Œuvre originale',
    composition: 'Rectangulaire',
    palette: 'Bleu, noir et gris',
    format: { type: 'rectangle', hauteur: 150, largeur: 100 },
    materiaux: 'Châssis entoilé, cire végétale et acrylique',
    description:
      'Des zones de bleu intense émergent d’une matière sombre et épaisse. Des touches plus claires soulignent les aspérités et relient les plages de couleur.',
    alt: 'Toile rectangulaire à la matière épaisse, noire et grise, d’où émergent des zones de bleu intense.',
    photo: { source: '08-nuit-sombre.jpg', fond: 'blanc', traitement: 'recadrage' },
  },
  {
    numero: 9,
    slug: 'nuit-d-hiver',
    titre: 'Nuit d’hiver',
    presentation: 'Œuvre originale',
    composition: 'Rectangulaire',
    palette: 'Noir, blanc et bleu',
    format: { type: 'rectangle', hauteur: 150, largeur: 100 },
    materiaux: 'Châssis entoilé, cire végétale et acrylique',
    description:
      'Une zone claire se déploie dans la partie supérieure de la toile. Les nuances de gris et les touches de bleu se dispersent dans le relief noir.',
    alt: 'Toile rectangulaire au relief noir, éclaircie en haut par une zone blanche, avec des touches grises et bleues.',
    photo: { source: '09-nuit-d-hiver.jpg', fond: 'blanc', traitement: 'recadrage' },
  },
  {
    numero: 10,
    slug: 'l-origine-du-cercle',
    titre: 'L’origine du cercle',
    presentation: 'Œuvre originale',
    composition: 'Tondo',
    palette: 'Noir et or',
    format: { type: 'tondo', diametre: 100 },
    materiaux: 'Châssis entoilé, texture en matière naturelle, peinture acrylique et feuille d’or',
    description:
      'Une bande verticale de feuille d’or traverse le cercle noir. La lumière souligne les stries de la matière et fait varier les reflets.',
    alt: 'Tondo noir strié traversé de haut en bas par une bande verticale de feuille d’or.',
    photo: { source: '10-l-origine-du-cercle.jpg', fond: 'blanc', traitement: 'detourage-rond' },
  },
  {
    numero: 11,
    slug: 'cercle-bas-relief',
    titre: 'Cercle bas-relief',
    presentation: 'Œuvre originale',
    composition: 'Bas-relief en 3D',
    palette: 'Noir mat et noir brillant',
    format: { type: 'rectangle', hauteur: 100, largeur: 100 },
    materiaux: 'Châssis entoilé, matière végétale et peinture acrylique',
    description:
      'Les arcs en relief captent la lumière sur le fond noir mat. Le contraste des finitions révèle la profondeur des stries.',
    alt: 'Toile carrée noire mat portant des arcs striés en relief, d’un noir brillant.',
    photo: { source: '11-cercle-bas-relief.png', fond: 'blanc', traitement: 'recadrage' },
  },
  {
    numero: 12,
    slug: 'l-eclipse',
    titre: 'L’Éclipse',
    presentation: 'Œuvre originale',
    composition: 'Bas-relief radial',
    palette: 'Noir mat et doré',
    format: { type: 'rectangle', hauteur: 100, largeur: 100 },
    materiaux: 'Châssis entoilé, matière en relief et peinture acrylique',
    description:
      'Le relief radial capte la lumière sur le fond noir mat. Les nuances dorées soulignent la profondeur de la matière.',
    alt: 'Toile carrée noire mat d’où rayonne depuis le centre un relief noir brillant aux nuances dorées.',
    photo: { source: '12-l-eclipse.jpg', fond: 'aucun', traitement: 'aucun' },
  },
];

export const oeuvreParSlug = (slug: string) => oeuvres.find((o) => o.slug === slug);

/** Œuvres voisines, en boucle : la dernière mène à la première. */
export function voisines(slug: string) {
  const i = oeuvres.findIndex((o) => o.slug === slug);
  const n = oeuvres.length;
  return { precedente: oeuvres[(i - 1 + n) % n]!, suivante: oeuvres[(i + 1) % n]! };
}

export function dimensions(f: Format) {
  return f.type === 'tondo' ? `Diamètre ${f.diametre} cm` : `${f.hauteur} × ${f.largeur} cm`;
}

/** Plus grande dimension en centimètres : sert à montrer les œuvres à leur échelle relative. */
export function grandCote(f: Format) {
  return f.type === 'tondo' ? f.diametre : Math.max(f.hauteur, f.largeur);
}
