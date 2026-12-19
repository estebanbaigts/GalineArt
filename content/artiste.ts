import { oeuvreParSlug, oeuvres, type Oeuvre } from '@/content/oeuvres';

/**
 * L'artiste.
 *
 * Le portrait reste vide tant que l'artiste ne l'a pas fourni ; vide, il ne
 * s'affiche pas (une de ses œuvres en tient la place). Pour l'ajouter : la
 * photo dans public/artiste/ (chemin sans le sous-chemin du site).
 */
export const artiste = {
  nom: 'Martine Galhaut',
  signature: 'Galine',
  portrait: null as null | { src: string; alt: string; largeur: number; hauteur: number },
};

/**
 * « Qui suis-je ? » : Galine parle d'elle, à la première personne.
 *
 * TEXTE PROVISOIRE (`provisoire: true`). L'utilisateur l'a demandé ainsi le
 * 19 décembre 2026, en attendant les vraies réponses de l'artiste : « Mets
 * du bullshit pour le moment, on remplacera une fois qu'on a les vraies
 * réponses ». Les questions à lui poser sont dans
 * docs/questionnaire-galine.md, une partie par section de cette page.
 *
 * Il n'avance aucun fait vérifiable : ni date, ni lieu, ni formation, ni
 * exposition, ni récompense, ni durée, ni client. Ce qui est factuel vient
 * des fiches (matériaux, compositions, palettes, sur mesure), de la
 * signature et du certificat (mention validée par l'utilisateur) ; le reste
 * (son histoire, sa façon de travailler, ce qu'elle cherche) est à
 * remplacer par ses mots avant la vraie mise en ligne. Puis passer
 * `provisoire` à false.
 */
export const quiSuisJe = {
  provisoire: true,
  /** Factuel : son nom, sa signature (fiches). */
  accroche: ['Je m’appelle Martine Galhaut.', 'Je signe mes toiles Galine.'],
  /** Factuel : sous-titre du site et champ « Composition » des fiches. */
  chapeau: 'Je crée des œuvres originales et des créations texturées : des toiles où la matière se travaille en relief.',
  histoire: {
    titre: 'Mon histoire',
    // Provisoire.
    paragraphes: [
      'Avant la couleur, il y a eu la matière : le besoin de toucher, de sentir une surface résister sous la main, de la creuser jusqu’à ce qu’elle accroche la lumière.',
      'Peindre, pour moi, c’est construire. Une toile se monte couche après couche, comme un mur que l’on enduit, que l’on gratte, que l’on reprend. Je ne sais jamais tout à fait où elle va ; je sais quand elle est finie : quand la lumière y trouve sa place.',
      'Galine Art Concept est né de là : des œuvres originales, faites pour vivre dans un lieu, et des créations sur mesure pour celles et ceux qui cherchent une toile qui leur ressemble.',
    ],
  },
  matiere: {
    titre: 'La matière',
    // Factuel : champ « Matériaux » des fiches.
    chapeau: 'Je travaille sur châssis entoilé, avec des matières qui ont du corps.',
    paragraphes: [
      // Factuel : matériaux et compositions des fiches.
      'La cire végétale naturelle, les matières naturelles et végétales, la texture béton, la peinture acrylique, la feuille d’or. Certaines restent lisses, d’autres se soulèvent en bas-relief ; les toiles sont rectangulaires, rondes, ou réunies en diptyque.',
      // Provisoire.
      'Chaque matière a son tempérament : la cire adoucit, le béton résiste, l’or attend la lumière.',
    ],
  },
  lumiere: {
    titre: 'La lumière',
    paragraphes: [
      // Provisoire.
      'Une toile n’est jamais tout à fait la même d’une heure à l’autre. Sous une lumière rasante, un relief que l’on ne voyait pas se met à vivre ; l’or s’éteint, puis s’allume.',
      // Factuel pour la palette (fiches) ; provisoire pour la raison.
      'C’est pour cela que le noir et l’or dominent mon travail : l’un absorbe la lumière, l’autre la renvoie.',
    ],
  },
  geste: {
    titre: 'Comment naît une toile',
    // Provisoire : à remplacer par sa façon de travailler, étape par étape.
    etapes: [
      { titre: 'Préparer', texte: 'Le châssis, la toile tendue, une première couche : elle donne sa température à tout le reste.' },
      { titre: 'Construire', texte: 'Cire, matières naturelles, béton : je pose, je creuse, je strie. Le relief se cherche longtemps.' },
      { titre: 'Attendre', texte: 'La matière bouge en séchant. Je la laisse faire, puis je reprends.' },
      { titre: 'Révéler', texte: 'Les noirs mats et brillants, la feuille d’or : je choisis où la lumière accrochera.' },
    ],
  },
  surMesure: {
    titre: 'Sur mesure',
    // Factuel : mentions « sur mesure » des fiches ; certificat (mention validée par l'utilisateur).
    paragraphes: [
      'Je crée aussi sur mesure : des toiles uniques, dans la couleur de votre intérieur et de votre choix.',
      'Chaque œuvre est originale et accompagnée d’un certificat d’authenticité que je signe.',
    ],
  },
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
