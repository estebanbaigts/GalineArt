import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Contact',
  robots: { index: false },
};

const cible = `${process.env.NEXT_PUBLIC_BASE_PATH ?? ''}/contact/`;

/**
 * Ancienne adresse de la maquette « Écrire à Galine » (19 décembre 2026),
 * devenue la page Contact. L'export statique n'a pas de redirection côté
 * serveur : une balise meta « refresh », et un lien pour qui l'aurait
 * désactivée.
 */
export default function AncienneMaquette() {
  return (
    <div className="mx-auto max-w-xl px-5 py-40">
      <meta httpEquiv="refresh" content={`0; url=${cible}`} />
      <p className="text-2xl font-light">
        La lettre est désormais la page Contact.{' '}
        <Link href="/contact/" className="lien">
          Écrire à Galine
        </Link>
      </p>
    </div>
  );
}
