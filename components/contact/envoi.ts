import { oeuvres } from '@/content/oeuvres';
import { objets, type Objet } from '@/lib/contact-schema';

/**
 * Ce que partagent le formulaire de contact et la lettre (maquette) : les
 * réponses, le pré-remplissage depuis l'adresse, l'envoi au Worker et
 * l'e-mail préparé. Le succès ne s'annonce que si le Worker confirme.
 */

export type Valeurs = { objet: Objet | ''; nom: string; email: string; oeuvre: string; dimensions: string; message: string };

export const VIDE: Valeurs = { objet: '', nom: '', email: '', oeuvre: '', dimensions: '', message: '' };

/** Au-delà, l'envoi est abandonné (le Worker ne répond pas). */
export const DELAI_MAX_MS = 15_000;

export const ERREURS: Record<string, string> = {
  rate: 'Plusieurs messages viennent de partir depuis votre connexion. Patientez une minute avant de réessayer.',
  spam: 'L’envoi a été bloqué par la protection contre les robots.',
  invalid: 'Certains champs n’ont pas été acceptés. Vérifiez-les, puis réessayez.',
  unavailable: 'L’envoi en ligne est momentanément indisponible.',
  network: 'La connexion n’a pas abouti.',
};

/** Objet et œuvre pré-remplis depuis l'adresse (?objet=…&oeuvre=…), par exemple depuis la page d'une œuvre. */
export function lireAdresse(search: string): Partial<Valeurs> {
  const q = new URLSearchParams(search);
  const objet = q.get('objet');
  const oeuvre = q.get('oeuvre');
  const prerempli: Partial<Valeurs> = {};
  if (objet && objet in objets) prerempli.objet = objet as Objet;
  if (oeuvre && oeuvres.some((o) => o.slug === oeuvre)) prerempli.oeuvre = oeuvre;
  return prerempli;
}

/**
 * Envoi au Worker. Attend au besoin le délai minimal (protection contre les
 * robots, vérifiée aussi par le Worker), abandonne après DELAI_MAX_MS.
 * Renvoie `null` si le Worker confirme l'envoi, sinon le code d'erreur.
 */
export async function envoyerAuWorker(
  endpoint: string,
  valeurs: Valeurs,
  { piege, affichage, delaiMin }: { piege: string; affichage: number; delaiMin: number },
): Promise<string | null> {
  const attente = delaiMin - (Date.now() - affichage);
  if (attente > 0) await new Promise((r) => setTimeout(r, attente));

  const controle = new AbortController();
  const minuterie = setTimeout(() => controle.abort(), DELAI_MAX_MS);
  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ ...valeurs, site_web: piege, t: affichage }),
      signal: controle.signal,
    });
    const data = (await res.json().catch(() => null)) as { ok?: boolean; error?: string } | null;
    if (res.ok && data?.ok === true) return null;
    return data?.error ?? 'unavailable';
  } catch {
    return 'network';
  } finally {
    clearTimeout(minuterie);
  }
}

/** E-mail prêt à partir depuis la messagerie du visiteur, avec ses réponses. */
export function mailto(email: string, v: Valeurs) {
  const oeuvre = oeuvres.find((o) => o.slug === v.oeuvre)?.titre;
  const objet = `${v.objet ? objets[v.objet] : 'Demande'}${oeuvre ? ` : ${oeuvre}` : ''}`;
  const corps = [
    v.nom && `Nom : ${v.nom}`,
    v.dimensions && `Dimensions souhaitées : ${v.dimensions}`,
    v.message && `\n${v.message.slice(0, 1500)}`,
  ]
    .filter(Boolean)
    .join('\n');
  return `mailto:${email}?subject=${encodeURIComponent(objet)}&body=${encodeURIComponent(corps)}`;
}
