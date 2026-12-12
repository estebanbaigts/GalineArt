import { describe, expect, it, vi } from 'vitest';
import { handleContact, type ContactEnv, type Deps } from './contact';
import { encodeWord } from './mime';

const NOW = Date.UTC(2026, 11, 8, 10, 0, 0);
const SITE = 'https://estebanbaigts.github.io';
const env: ContactEnv = {
  ALLOWED_ORIGINS: SITE,
  CONTACT_FROM: 'formulaire@exemple.test',
  CONTACT_TO: 'artiste@exemple.test',
};
const valide = {
  objet: 'disponibilite',
  nom: 'Camille Martin',
  email: 'camille@example.com',
  oeuvre: 'feu-d-interieur',
  dimensions: '',
  message: 'Bonjour, cette œuvre est-elle encore disponible ?',
  site_web: '',
  t: NOW - 60_000,
};

function req(body: unknown, init: { origin?: string | null; type?: string; method?: string } = {}) {
  const headers = new Headers({ 'content-type': init.type ?? 'application/json', 'cf-connecting-ip': '203.0.113.7' });
  if (init.origin !== null) headers.set('origin', init.origin ?? SITE);
  const sansCorps = init.method === 'GET' || init.method === 'OPTIONS';
  return new Request('https://galine-contact.exemple.workers.dev/', {
    method: init.method ?? 'POST',
    headers,
    body: sansCorps ? undefined : typeof body === 'string' ? body : JSON.stringify(body),
  });
}

function deps(over: { send?: Deps['send']; allow?: Deps['allow'] } = {}) {
  return { send: vi.fn<Deps['send']>(over.send ?? (async () => {})), allow: over.allow, now: () => NOW };
}

async function appel(request: Request, d = deps(), e = env) {
  const res = await handleContact(request, e, d);
  const body = res.headers.get('content-type')?.includes('json') ? ((await res.json()) as { ok: boolean; error?: string }) : null;
  return { res, body, d };
}

function decoder(raw: string) {
  const [head = '', b64 = ''] = raw.split('\r\n\r\n');
  const bytes = Uint8Array.from(atob(b64.replace(/\r\n/g, '')), (c) => c.charCodeAt(0));
  return { head, text: new TextDecoder().decode(bytes) };
}

describe('handleContact', () => {
  it('envoie la demande à l’artiste et ne confirme qu’après l’envoi', async () => {
    const { res, body, d } = await appel(req(valide));
    expect(res.status).toBe(200);
    expect(body).toEqual({ ok: true });
    expect(res.headers.get('access-control-allow-origin')).toBe(SITE);
    const [from, to, raw] = d.send.mock.calls[0]!;
    expect(from).toBe('formulaire@exemple.test');
    expect(to).toBe('artiste@exemple.test');
    const { head, text } = decoder(raw);
    expect(head).toContain('Reply-To: camille@example.com');
    expect(head).toContain(`Subject: ${encodeWord('Disponibilité d’une œuvre : Feu d’intérieur · Camille Martin')}`);
    expect(text).toContain('Œuvre concernée : Feu d’intérieur');
    expect(text).toContain('Bonjour, cette œuvre est-elle encore disponible ?');
  });

  it('répond au contrôle CORS du navigateur pour le site seulement', async () => {
    const ok = await handleContact(req(null, { method: 'OPTIONS' }), env, deps());
    expect(ok.status).toBe(204);
    expect(ok.headers.get('access-control-allow-methods')).toContain('POST');
    const ko = await handleContact(req(null, { method: 'OPTIONS', origin: 'https://ailleurs.test' }), env, deps());
    expect(ko.status).toBe(403);
    expect(ko.headers.get('access-control-allow-origin')).toBeNull();
  });

  it('refuse une autre origine, un autre format, une autre méthode', async () => {
    expect((await appel(req(valide, { origin: 'https://ailleurs.test' }))).res.status).toBe(403);
    expect((await appel(req(valide, { origin: null }))).res.status).toBe(403);
    expect((await appel(req(valide, { type: 'text/plain' }))).res.status).toBe(415);
    expect((await appel(req('{pas du json'))).res.status).toBe(400);
    expect((await appel(req(null, { method: 'GET' }))).res.status).toBe(405);
  });

  it('écarte les robots : piège rempli, envoi trop rapide ou trop ancien', async () => {
    for (const corps of [{ ...valide, site_web: 'http://spam.test' }, { ...valide, t: NOW - 500 }, { ...valide, t: NOW - 2 * 86_400_000 }]) {
      const { res, body, d } = await appel(req(corps));
      expect(res.status).toBe(400);
      expect(body?.error).toBe('spam');
      expect(d.send).not.toHaveBeenCalled();
    }
  });

  it('valide les champs comme le formulaire', async () => {
    for (const corps of [{ ...valide, objet: 'vente' }, { ...valide, email: 'pas-une-adresse' }, { ...valide, oeuvre: 'oeuvre-inventee' }, { ...valide, message: 'court' }]) {
      const { res, body } = await appel(req(corps));
      expect(res.status).toBe(422);
      expect(body?.error).toBe('invalid');
    }
  });

  it('accepte une demande sans œuvre ni dimensions', async () => {
    const { res } = await appel(req({ ...valide, objet: 'sur-mesure', oeuvre: '', dimensions: '' }));
    expect(res.status).toBe(200);
  });

  it('applique la limite de débit', async () => {
    const { res, d } = await appel(req(valide), deps({ allow: async () => false }));
    expect(res.status).toBe(429);
    expect(d.send).not.toHaveBeenCalled();
  });

  it('dit « indisponible » tant que les adresses ne sont pas configurées', async () => {
    const { res, body, d } = await appel(req(valide), deps(), { ALLOWED_ORIGINS: SITE, CONTACT_FROM: '', CONTACT_TO: '' });
    expect(res.status).toBe(503);
    expect(body?.error).toBe('unavailable');
    expect(d.send).not.toHaveBeenCalled();
  });

  it('signale l’échec de l’envoi au lieu de le taire', async () => {
    const { res, body } = await appel(req(valide), deps({ send: async () => { throw new Error('panne'); } }));
    expect(res.status).toBe(502);
    expect(body?.error).toBe('send');
  });

  it('n’injecte rien dans les en-têtes', async () => {
    const { d } = await appel(req({ ...valide, nom: 'Camille\r\nBcc: tous@exemple.test' }));
    const raw = d.send.mock.calls[0]?.[2] ?? '';
    expect(raw.split('\r\n\r\n')[0]).not.toMatch(/^Bcc:/m);
  });
});
