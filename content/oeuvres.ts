/**
 * Les œuvres de Galine.
 *
 * Source de vérité : « Galine — 16 fiches, nouveaux tarifs » (PDF fourni par
 * l'artiste, décembre 2026), qui remplace la « Fiche définitive » (12 fiches).
 * Les textes sont repris tels quels, d'après ce qui est **visible** sur les
 * pages (le PDF garde, sous les images, des calques de texte d'anciennes
 * versions : ils sont ignorés). Seuls sont rétablis l'apostrophe mal encodée
 * des titres (« d·or » → « d’or ») et le symbole euro des prix (« 1 250 · » ;
 * les anciens calques portent « 1 500 euros »).
 *
 * Volontairement absents : disponibilité, statut de vente, année. Ils ne
 * figurent pas sur les fiches.
 *
 * `numero` est celui de la fiche : il sert de référence aux sources et n'est
 * affiché que dans l'index de la galerie. Une œuvre retirée (voir `retirees`)
 * laisse donc un numéro manquant.
 *
 * Les photographies sont dans assets/oeuvres/source/ (fichiers extraits des
 * PDF, non retouchés). `npm run oeuvres` en tire les versions du site.
 * Inventaire et constats : docs/audit-16-fiches.md.
 */

export type Format =
  | {
      type: 'rectangle';
      hauteur: number;
      largeur: number;
      /** Libellé exact de la fiche, quand il ne suit pas l'ordre hauteur × largeur. */
      libelle?: string;
    }
  | { type: 'tondo'; diametre: number }
  /** Deux toiles de même format, vendues ensemble ; dimensions d'une toile. */
  | { type: 'diptyque'; hauteur: number; largeur: number };

/**
 * Traitement appliqué à la photographie pour l'afficher sur le fond du site :
 * - `recadrage` : on retire le fond de prise de vue autour de la toile ;
 * - `detourage-rond` : on retire le fond autour du tondo (masque elliptique
 *   ajusté au bord de l'œuvre) ;
 * - `aucun` : la photographie est montrée telle quelle (au plus `rogner`
 *   pixels retirés au bord, quand l'extraction du PDF y a laissé un liseré).
 * Les couleurs et la matière ne sont jamais modifiées.
 */
export type Traitement = 'recadrage' | 'detourage-rond' | 'aucun';

export type Oeuvre = {
  numero: number;
  slug: string;
  /** Adresses des versions précédentes du site : elles redirigent ici. */
  anciensSlugs?: string[];
  titre: string;
  presentation: 'Œuvre originale' | 'Œuvres originales';
  composition: string;
  palette: string;
  format: Format;
  materiaux: string;
  /** Texte de la fiche ; vide quand la fiche n'en donne pas. */
  description: string;
  /** Mention particulière de la fiche (vente en diptyque). */
  mention?: string;
  /** Prix en euros, tel qu'indiqué sur la fiche. */
  prix: number;
  /** Texte alternatif : ce que montre la photographie. */
  alt: string;
  photo: {
    /** Un fichier, ou deux pour un diptyque (toile de gauche, puis de droite). */
    source: string | [string, string];
    /** Couleur du fond de prise de vue, pour détecter le bord de l'œuvre. */
    fond: 'blanc' | 'noir' | 'aucun';
    traitement: Traitement;
    rogner?: number;
  };
};

export const oeuvres: Oeuvre[] = [
  {
    numero: 1,
    slug: 'eclat',
    anciensSlugs: ['eclat-d-or'],
    titre: 'Éclat',
    presentation: 'Œuvre originale',
    composition: 'Rectangulaire',
    palette: 'Doré',
    format: { type: 'rectangle', hauteur: 150, largeur: 100 },
    materiaux: 'Châssis entoilé, cire végétale naturelle et acrylique',
    description:
      'La lumière se concentre par endroits sur cette surface dorée. Deux zones lumineuses en haut de l’image révèlent les plis et les creux du relief.',
    prix: 1250,
    alt: 'Toile rectangulaire entièrement dorée, au relief froissé, éclairée par deux zones de lumière en haut.',
    photo: { source: '01-eclat-d-or.jpg', fond: 'noir', traitement: 'recadrage' },
  },
  {
    numero: 2,
    slug: 'feu-d-interieur',
    anciensSlugs: ['feu-interieur'],
    titre: 'Feu d’intérieur',
    presentation: 'Œuvre originale',
    composition: 'Rectangulaire',
    palette: 'Noir et or',
    format: { type: 'rectangle', hauteur: 150, largeur: 100 },
    materiaux: 'Châssis entoilé, cire végétale naturelle, peinture acrylique et feuille d’or',
    description: 'La partie dorée se détache du noir par une bordure irrégulière.',
    prix: 1250,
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
    prix: 1250,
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
    prix: 950,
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
    prix: 850,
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
    prix: 950,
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
    prix: 1100,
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
    prix: 1250,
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
    prix: 1250,
    alt: 'Toile rectangulaire au relief noir, éclaircie en haut par une zone blanche, avec des touches grises et bleues.',
    photo: { source: '09-nuit-d-hiver.jpg', fond: 'blanc', traitement: 'recadrage' },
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
    prix: 1350,
    alt: 'Toile carrée noire mat portant des arcs striés en relief, d’un noir brillant.',
    photo: { source: '11-cercle-bas-relief.png', fond: 'blanc', traitement: 'recadrage' },
  },
  {
    numero: 12,
    slug: 'soleil-noir',
    anciensSlugs: ['l-eclipse'],
    titre: 'Soleil noir',
    presentation: 'Œuvre originale',
    composition: 'Bas-relief radial',
    palette: 'Noir mat et noir brillant',
    format: { type: 'rectangle', hauteur: 100, largeur: 100 },
    materiaux: 'Châssis entoilé, matière en relief et peinture acrylique',
    description:
      'Le relief radial capte la lumière sur le fond noir mat. Le contraste des finitions souligne la profondeur de la matière.',
    prix: 1350,
    alt: 'Toile carrée noire mat, dans son cadre, d’où rayonne depuis le centre un relief noir brillant.',
    // Photographie en noir et blanc, telle que la fiche la présente. La
    // version en couleur (reflets jaunes) reste dans les sources :
    // 12-soleil-noir-couleur.jpg (l'ancienne « L’Éclipse », même prise de vue).
    photo: { source: '12-soleil-noir.jpg', fond: 'aucun', traitement: 'aucun' },
  },
  {
    numero: 13,
    slug: 'resonance',
    titre: 'Résonance',
    presentation: 'Œuvres originales',
    composition: 'Diptyque',
    palette: 'Noir',
    format: { type: 'diptyque', hauteur: 100, largeur: 100 },
    materiaux: 'Matières naturelles, acrylique, relief',
    description: '',
    mention: 'Œuvres uniques – vendues en diptyque.',
    prix: 2350,
    alt: 'Diptyque de deux toiles carrées noires : à gauche un relief qui rayonne depuis le centre, à droite des arcs striés en relief.',
    photo: { source: ['13-resonance-1.png', '13-resonance-2.png'], fond: 'aucun', traitement: 'aucun', rogner: 1 },
  },
  {
    numero: 14,
    slug: 'boule-de-feu',
    titre: 'Boule de feu',
    presentation: 'Œuvres originales',
    composition: 'Diptyque',
    palette: 'Noir et doré',
    format: { type: 'diptyque', hauteur: 150, largeur: 100 },
    materiaux: 'Matières naturelles, cire végétale, feuille d’or',
    description: '',
    mention: 'Œuvres uniques – vendues en diptyque.',
    prix: 2500,
    alt: 'Diptyque de deux toiles verticales : à gauche le noir cède à l’or par une bordure irrégulière, à droite une surface entièrement dorée, plus claire en son centre.',
    photo: { source: ['14-boule-de-feu-1.png', '14-boule-de-feu-2.png'], fond: 'aucun', traitement: 'aucun', rogner: 1 },
  },
  {
    numero: 15,
    slug: 'eclat-nocturne',
    titre: 'Éclat nocturne',
    presentation: 'Œuvres originales',
    composition: 'Diptyque',
    palette: 'Noir, blanc et bleu',
    format: { type: 'diptyque', hauteur: 150, largeur: 100 },
    materiaux: 'Matières naturelles, acrylique, relief',
    description: '',
    mention: 'Œuvres uniques – vendues en diptyque.',
    prix: 2600,
    alt: 'Diptyque de deux toiles verticales : à gauche une matière grise et noire éclaircie de blanc et de bleu vers le bas, à droite un fond noir d’où monte un bleu intense.',
    photo: { source: ['15-eclat-nocturne-1.png', '15-eclat-nocturne-2.png'], fond: 'aucun', traitement: 'aucun', rogner: 1 },
  },
  {
    numero: 16,
    slug: 'visage-dans-l-invisible',
    titre: 'Visage dans l’invisible',
    presentation: 'Œuvre originale',
    composition: 'Rectangulaire',
    palette: 'Noir et doré',
    // La fiche indique « 126 × 89 cm » ; la photographie est à l'horizontale.
    format: { type: 'rectangle', hauteur: 89, largeur: 126, libelle: '126 × 89 cm' },
    materiaux: 'Matières naturelles, texture, feuille d’or',
    description: '',
    prix: 1250,
    alt: 'Toile horizontale noire : un profil de visage tourné vers la droite, formé d’éclats de feuille d’or.',
    photo: { source: '16-visage-dans-l-invisible.jpg', fond: 'blanc', traitement: 'recadrage' },
  },
];

/**
 * Œuvres retirées du site. *L’origine du cercle* (fiche n° 10) a été vendue :
 * l'utilisateur l'a signalé le 18 décembre 2026 et a demandé de la retirer.
 * Son adresse mène à la galerie, sans mention de vente. Sa photographie
 * d'origine reste dans assets/oeuvres/source/ (archive) ; elle n'est plus
 * publiée.
 */
export const retirees: { slug: string; titre: string }[] = [{ slug: 'l-origine-du-cercle', titre: 'L’origine du cercle' }];

export const oeuvreRetiree = (slug: string) => retirees.find((r) => r.slug === slug);

export const oeuvreParSlug = (slug: string) => oeuvres.find((o) => o.slug === slug);

/** Œuvres voisines, en boucle : la dernière mène à la première. */
export function voisines(slug: string) {
  const i = oeuvres.findIndex((o) => o.slug === slug);
  const n = oeuvres.length;
  return { precedente: oeuvres[(i - 1 + n) % n]!, suivante: oeuvres[(i + 1) % n]! };
}

export function dimensions(f: Format) {
  if (f.type === 'tondo') return `Diamètre ${f.diametre} cm`;
  if (f.type === 'diptyque') return `${f.hauteur} × ${f.largeur} cm par toile`;
  return f.libelle ?? `${f.hauteur} × ${f.largeur} cm`;
}

/** Libellé et valeur des dimensions, comme sur les fiches. */
export function ligneDimensions(f: Format): [string, string] {
  if (f.type === 'tondo') return ['Diamètre', `${f.diametre} cm`];
  return ['Dimensions', dimensions(f)];
}

/**
 * Plus grande dimension en centimètres, pour l'échelle relative des œuvres.
 * Diptyque : les deux toiles côte à côte, sans compter l'intervalle.
 */
export function grandCote(f: Format) {
  if (f.type === 'tondo') return f.diametre;
  if (f.type === 'diptyque') return Math.max(f.hauteur, 2 * f.largeur);
  return Math.max(f.hauteur, f.largeur);
}

/**
 * Prix tel qu'il s'écrit en français : « 1 250 € », espaces insécables.
 * Espace insécable ordinaire et non fine (U+202F, celle d'Intl) : les polices
 * du site n'ont pas l'espace fine, qui s'affichait sans largeur (« 1250 € »).
 */
export function prix(o: Pick<Oeuvre, 'prix'>) {
  return `${new Intl.NumberFormat('fr-FR').format(o.prix).replace(/\s/g, '\u00a0')}\u00a0€`;
}

/** Œuvre d'après une adresse d'une version précédente du site. */
export const oeuvreParAncienSlug = (slug: string) => oeuvres.find((o) => o.anciensSlugs?.includes(slug));
