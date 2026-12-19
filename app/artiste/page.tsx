import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Qui suis-je\u00a0?',
  robots: { index: false },
  alternates: { canonical: '/qui-suis-je/' },
};

/**
 * Ancienne adresse de la page de l'artiste, devenue « Qui suis-je ? »
 * (19 décembre 2026). L'export statique n'a pas de redirection côté
 * serveur : une balise meta « refresh » (hissée dans l'en-tête par React)
 * y renvoie, avec un lien pour qui l'aurait désactivée.
 */
export default function AncienneAdresse() {
  const cible = `${process.env.NEXT_PUBLIC_BASE_PATH ?? ''}/qui-suis-je/`;
  return (
    <div className="mx-auto max-w-xl px-5 py-40">
      <meta httpEquiv="refresh" content={`0; url=${cible}`} />
      <p className="text-2xl font-light">
        Cette page s’appelle désormais{' '}
        <Link href="/qui-suis-je/" className="lien">
          Qui suis-je&nbsp;?
        </Link>
      </p>
    </div>
  );
}
