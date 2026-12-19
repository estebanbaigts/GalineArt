import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Galerie',
  robots: { index: false },
};

const cible = `${process.env.NEXT_PUBLIC_BASE_PATH ?? ''}/#galerie`;

/**
 * Ancienne adresse de la maquette de la salle (19 décembre 2026), devenue
 * la galerie de l'accueil. L'export statique n'a pas de redirection côté
 * serveur : une balise meta « refresh », et un lien pour qui l'aurait
 * désactivée.
 */
export default function AncienneMaquette() {
  return (
    <div className="mx-auto max-w-xl px-5 py-40">
      <meta httpEquiv="refresh" content={`0; url=${cible}`} />
      <p className="text-2xl font-light">
        La salle est désormais la galerie.{' '}
        <Link href="/#galerie" className="lien">
          Entrer dans la galerie
        </Link>
      </p>
    </div>
  );
}
