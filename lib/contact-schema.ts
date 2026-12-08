import { z } from 'zod';
import { oeuvres } from '../content/oeuvres';

/** Objets de demande proposés (valeur envoyée → libellé), repris du brief. */
export const objets = {
  information: 'Information sur une œuvre',
  disponibilite: 'Disponibilité d’une œuvre',
  'sur-mesure': 'Création sur mesure',
  architecture: 'Projet d’architecture intérieure',
} as const;

export type Objet = keyof typeof objets;

/** Objets pour lesquels on peut préciser des dimensions souhaitées. */
export const objetsAvecDimensions: Objet[] = ['sur-mesure', 'architecture'];

const slugs = oeuvres.map((o) => o.slug) as [string, ...string[]];

/** Délai minimal entre l'affichage du formulaire et l'envoi : en deçà, c'est un robot. */
export const DELAI_MIN_MS = 3000;

const texte = (min: number, max: number, quoi: string) =>
  z
    .string()
    .trim()
    .min(min, min <= 1 ? `Indiquez ${quoi}.` : `Écrivez au moins ${min} caractères.`)
    .max(max, `${max} caractères au maximum.`);

/** Schéma partagé par le formulaire (validation immédiate) et par le Worker (validation qui fait foi). */
export const contactSchema = z.object({
  objet: z.enum(Object.keys(objets) as [Objet, ...Objet[]], { error: 'Choisissez l’objet de votre demande.' }),
  nom: texte(1, 120, 'votre nom'),
  email: z.email({ error: 'Indiquez une adresse e-mail valide.' }).max(200, '200 caractères au maximum.'),
  /** Œuvre concernée, si applicable : le slug d'une œuvre du site, ou vide. */
  oeuvre: z.union([z.enum(slugs), z.literal('')]).optional().default(''),
  /** Dimensions souhaitées, en texte libre (création sur mesure). */
  dimensions: z.string().trim().max(120, '120 caractères au maximum.').optional().default(''),
  message: texte(10, 5000, 'votre message'),
});

export type ContactSaisie = z.input<typeof contactSchema>;
export type Contact = z.output<typeof contactSchema>;

/** Champs techniques, ajoutés par le formulaire à côté des réponses. */
export const enveloppeSchema = z.object({
  /** Piège à robots : doit rester vide. */
  site_web: z.string().max(0).optional().default(''),
  /** Horodatage de l'affichage du formulaire (ms). */
  t: z.number().int().positive(),
});

/** Première erreur de chaque champ, prête à afficher. */
export function erreursParChamp(error: z.ZodError) {
  const out: Partial<Record<keyof ContactSaisie, string>> = {};
  for (const issue of error.issues) {
    const cle = issue.path[0] as keyof ContactSaisie;
    if (cle && !out[cle]) out[cle] = issue.message;
  }
  return out;
}
