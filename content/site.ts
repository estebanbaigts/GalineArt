/**
 * Informations générales du site.
 *
 * Les coordonnées de contact ne sont pas encore confirmées par l'artiste :
 * elles se règlent par variables d'environnement au moment du build, et le
 * site n'affiche rien tant qu'elles sont vides (aucune adresse inventée).
 */
export const site = {
  nom: 'Galine Art Concept',
  artiste: 'Martine Galhaut',
  signatureArtiste: 'Galine',
  signature: 'La matière prend forme. La lumière lui donne vie.',
  sousTitre: 'Œuvres originales et créations texturées de Martine Galhaut.',
  description:
    'Œuvres originales et créations texturées de Martine Galhaut, dite Galine. Créations sur mesure pour les projets d’architecture intérieure.',
  /** Adresse publique du site, pour les liens de partage. */
  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000',
  mentionTarif: 'Tarif et disponibilité sur demande',
  mentionCertificat: 'Œuvre accompagnée d’un certificat d’authenticité signé par l’artiste.',
  mentionSurMesure: 'Créations sur mesure pour les architectes d’intérieur',
} as const;
