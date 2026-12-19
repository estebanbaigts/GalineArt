/**
 * Informations générales du site.
 *
 * Téléphone, Instagram et mentions « sur mesure » : pied de page des fiches
 * de l'artiste (« 16 fiches, nouveaux tarifs », décembre 2026), repris tels
 * quels. L'adresse e-mail et l'adresse d'envoi du formulaire ne sont pas
 * encore connues : elles se règlent par variables d'environnement au moment
 * du build, et le site n'affiche rien tant qu'elles sont vides.
 */
export const site = {
  nom: 'Galine Art Concept',
  /**
   * Nom affiché : onglet du navigateur, favoris, résultats de recherche,
   * navigation et pied de page : « Galine Art », à la demande de
   * l'utilisateur (19 décembre 2026). Le nom complet ne sert plus qu'aux
   * moteurs de recherche (nom alternatif, sur l'accueil).
   */
  nomCourt: 'Galine Art',
  artiste: 'Martine Galhaut',
  signatureArtiste: 'Galine',
  signature: 'La matière prend forme. La lumière lui donne vie.',
  /** Sans le nom de l'artiste, réservé à « Qui suis-je ? » (19 décembre 2026). */
  sousTitre: 'Œuvres originales et créations texturées.',
  description:
    'Œuvres originales et créations texturées de Martine Galhaut, dite Galine. Créations sur mesure pour les projets d’architecture intérieure.',
  /** Adresse publique du site, pour les liens de partage. */
  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000',
  /**
   * Prix des fiches « nouveaux tarifs », affichés dans la notice de chaque
   * œuvre (jamais dans la galerie). `false` pour les retirer du site.
   */
  afficherPrix: true,
  /** Les fiches donnent le prix, pas la disponibilité. */
  mentionDisponibilite: 'Disponibilité sur demande',
  mentionCertificat: 'Œuvre accompagnée d’un certificat d’authenticité signé par l’artiste.',
  mentionSurMesure: 'Création sur mesure pour les acheteurs.',
  texteSurMesure:
    'Possibilité de commander des toiles uniques sur mesure, dans la couleur de votre intérieur et de votre choix.',
  telephone: { affiche: '06\u00a063\u00a017\u00a025\u00a037', lien: 'tel:+33663172537' },
  instagram: { compte: '@galine_artconcept', lien: 'https://www.instagram.com/galine_artconcept/' },
  /**
   * Formulaire de contact : adresse du Worker qui transmet les demandes par
   * e-mail (voir README). Vide : l'envoi en ligne n'est pas encore ouvert, et
   * le formulaire le dit au lieu de feindre un envoi.
   */
  contactEndpoint: process.env.NEXT_PUBLIC_CONTACT_ENDPOINT ?? '',
  /** Adresse e-mail publique de l'artiste, une fois confirmée. Vide : non affichée. */
  contactEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? '',
} as const;
