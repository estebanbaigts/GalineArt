// Message e-mail minimal (RFC 5322), en texte brut UTF-8.
// Les valeurs saisies par le visiteur n’entrent dans les en-têtes qu’encodées (objet)
// ou après validation stricte (Reply-To), pour empêcher toute injection d’en-tête.

type Address = { name?: string; address: string };

const CRLF = '\r\n';

function b64(input: string) {
  const bytes = new TextEncoder().encode(input);
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin);
}

/** Encodage des mots non ASCII dans un en-tête (RFC 2047). */
export function encodeWord(value: string) {
  const clean = value.replace(/[\r\n]+/g, ' ');
  return /^[\x20-\x7e]*$/.test(clean) ? clean : `=?UTF-8?B?${b64(clean)}?=`;
}

function formatAddress({ name, address }: Address) {
  if (/[\r\n<>"]/.test(address)) throw new Error('adresse invalide');
  return name ? `${encodeWord(name)} <${address}>` : address;
}

function wrap(s: string, width = 76) {
  const out: string[] = [];
  for (let i = 0; i < s.length; i += width) out.push(s.slice(i, i + width));
  return out.join(CRLF);
}

export function buildMessage(m: {
  from: Address;
  to: string;
  replyTo: string;
  subject: string;
  text: string;
  date: Date;
}) {
  const domain = m.from.address.split('@')[1] ?? 'localhost';
  const id = `${crypto.randomUUID()}@${domain}`;
  const headers = [
    `From: ${formatAddress(m.from)}`,
    `To: ${formatAddress({ address: m.to })}`,
    `Reply-To: ${formatAddress({ address: m.replyTo })}`,
    `Subject: ${encodeWord(m.subject)}`,
    `Date: ${m.date.toUTCString().replace('GMT', '+0000')}`,
    `Message-ID: <${id}>`,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: base64',
  ];
  return headers.join(CRLF) + CRLF + CRLF + wrap(b64(m.text.replace(/\r?\n/g, CRLF))) + CRLF;
}
