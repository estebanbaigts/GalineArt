// Traitement d'une demande de contact. Aucun message n'est stocké : il est
// validé, puis transmis par e-mail à l'artiste ; la réponse ne dit « envoyé »
// que si l'envoi a réussi.
import { contactSchema, DELAI_MIN_MS, enveloppeSchema, objets, type Contact } from '../lib/contact-schema';
import { oeuvreParSlug } from '../content/oeuvres';
import { buildMessage } from './mime';

export type ContactEnv = {
  /** Origines autorisées (le site), séparées par des virgules. Obligatoire : le site est servi ailleurs. */
  ALLOWED_ORIGINS?: string;
  /** Adresse d'expédition, sur le domaine géré par Cloudflare (Email Routing l'exige). */
  CONTACT_FROM?: string;
  /** Destinataire des demandes : l'adresse de l'artiste, vérifiée dans Email Routing. */
  CONTACT_TO?: string;
};

export type Deps = {
  /** Envoie le message MIME brut ; lève une erreur en cas d'échec. */
  send: (from: string, to: string, raw: string) => Promise<void>;
  /** Limite de débit par adresse IP ; renvoie false si la limite est atteinte. */
  allow?: (key: string) => Promise<boolean>;
  now?: () => number;
};

const MAX_CORPS = 20_000;
const AGE_MAX_MS = 24 * 60 * 60 * 1000;

type CodeErreur = 'origin' | 'format' | 'invalid' | 'spam' | 'rate' | 'unavailable' | 'send';

const origines = (env: ContactEnv) =>
  (env.ALLOWED_ORIGINS ?? '')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

/** En-têtes CORS : le site (GitHub Pages) et le Worker n'ont pas la même origine. */
function cors(origin: string | null, env: ContactEnv): Record<string, string> {
  if (!origin || !origines(env).includes(origin)) return {};
  return {
    'access-control-allow-origin': origin,
    'access-control-allow-methods': 'POST, OPTIONS',
    'access-control-allow-headers': 'content-type',
    'access-control-max-age': '86400',
    vary: 'origin',
  };
}

export async function handleContact(request: Request, env: ContactEnv, deps: Deps): Promise<Response> {
  const origin = request.headers.get('origin');
  const entetes = cors(origin, env);
  const json = (status: number, body: Record<string, unknown>) =>
    new Response(JSON.stringify(body), {
      status,
      headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...entetes },
    });
  const echec = (status: number, error: CodeErreur) => json(status, { ok: false, error });

  if (request.method === 'OPTIONS') return new Response(null, { status: entetes['access-control-allow-origin'] ? 204 : 403, headers: entetes });
  if (request.method !== 'POST') return new Response(null, { status: 405, headers: { allow: 'POST, OPTIONS' } });

  // Seules les requêtes émises depuis le site sont acceptées.
  if (!origin || !origines(env).includes(origin)) return echec(403, 'origin');

  if (!(request.headers.get('content-type') ?? '').includes('application/json')) return echec(415, 'format');
  const brut = await request.text();
  if (brut.length > MAX_CORPS) return echec(413, 'format');

  let corps: unknown;
  try {
    corps = JSON.parse(brut);
  } catch {
    return echec(400, 'format');
  }

  const enveloppe = enveloppeSchema.safeParse(corps);
  if (!enveloppe.success) return echec(400, 'spam');
  const maintenant = (deps.now ?? Date.now)();
  const ecoule = maintenant - enveloppe.data.t;
  if (enveloppe.data.site_web || ecoule < DELAI_MIN_MS || ecoule > AGE_MAX_MS) return echec(400, 'spam');

  const demande = contactSchema.safeParse(corps);
  if (!demande.success) return echec(422, 'invalid');

  const ip = request.headers.get('cf-connecting-ip');
  if (deps.allow && !(await deps.allow(ip ?? 'inconnu'))) return echec(429, 'rate');

  if (!env.CONTACT_FROM || !env.CONTACT_TO) return echec(503, 'unavailable');

  const message = buildMessage({
    from: { name: 'Site Galine Art Concept', address: env.CONTACT_FROM },
    to: env.CONTACT_TO,
    replyTo: demande.data.email,
    subject: objetMessage(demande.data),
    text: corpsMessage(demande.data, new Date(maintenant)),
    date: new Date(maintenant),
  });

  try {
    await deps.send(env.CONTACT_FROM, env.CONTACT_TO, message);
  } catch {
    return echec(502, 'send');
  }
  return json(200, { ok: true });
}

const titreOeuvre = (slug: string) => (slug ? (oeuvreParSlug(slug)?.titre ?? slug) : '');

function objetMessage(c: Contact) {
  const oeuvre = titreOeuvre(c.oeuvre);
  return `${objets[c.objet]}${oeuvre ? ` : ${oeuvre}` : ''} · ${c.nom}`;
}

function corpsMessage(c: Contact, date: Date) {
  const quand = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'full', timeStyle: 'short', timeZone: 'Europe/Paris' }).format(date);
  return [
    `Demande reçue le ${quand} depuis le formulaire du site Galine Art Concept.`,
    '',
    `Objet : ${objets[c.objet]}`,
    `Œuvre concernée : ${titreOeuvre(c.oeuvre) || '(aucune)'}`,
    `Dimensions souhaitées : ${c.dimensions || '(non précisées)'}`,
    `Nom : ${c.nom}`,
    `E-mail : ${c.email}`,
    '',
    'Message :',
    '',
    c.message,
    '',
    '--',
    'Répondre à ce message écrit directement à la personne.',
  ].join('\n');
}
