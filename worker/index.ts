// Worker Cloudflare du formulaire de contact (API seule ; le site reste sur
// GitHub Pages). Mise en service : README, section « Formulaire de contact ».
import { EmailMessage } from 'cloudflare:email';
import { handleContact, type ContactEnv } from './contact';

type Env = ContactEnv & {
  /** Liaison Email Routing (send_email) vers l'adresse de destination vérifiée. */
  CONTACT_EMAIL?: SendEmail;
  /** Limite de débit (facultative) : 5 demandes par minute et par adresse IP. */
  CONTACT_LIMITER?: RateLimit;
};

export default {
  async fetch(request, env): Promise<Response> {
    return handleContact(request, env, {
      send: async (from, to, raw) => {
        if (!env.CONTACT_EMAIL) throw new Error('Liaison CONTACT_EMAIL absente');
        await env.CONTACT_EMAIL.send(new EmailMessage(from, to, raw));
      },
      allow: env.CONTACT_LIMITER ? async (key) => (await env.CONTACT_LIMITER!.limit({ key })).success : undefined,
    });
  },
} satisfies ExportedHandler<Env>;
