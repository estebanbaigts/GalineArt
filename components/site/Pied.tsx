import Link from 'next/link';
import { Coordonnees } from '@/components/site/Coordonnees';
import { site } from '@/content/site';

/**
 * Pied de page : le nom, l'artiste et les rubriques, pour ne jamais être
 * perdu en bas d'une page. Aucune mention inventée.
 */
export function Pied() {
  return (
    <footer className="pied border-t border-trait">
      <div className="mx-auto grid max-w-[1480px] gap-10 px-5 py-14 sm:px-8 md:grid-cols-[1fr_auto] md:items-end">
        <div>
          <p className="rubrique !text-ivoire/80">{site.nom}</p>
          <p className="mt-4 font-serif text-2xl font-light">
            {site.artiste} <span className="italic">— {site.signatureArtiste}</span>
          </p>
          <Coordonnees className="mt-4 text-sm text-pierre" />
        </div>
        <nav aria-label="Pied de page">
          <ul className="flex flex-wrap gap-x-7 gap-y-2">
            {[
              ['/#galerie', 'Galerie'],
              ['/architecture/', 'Architecture'],
              ['/artiste/', 'L’artiste'],
              ['/sur-mesure/', 'Sur mesure'],
              ['/contact/', 'Contact'],
            ].map(([href, label]) => (
              <li key={href}>
                <Link href={href!} className="lien rubrique !text-pierre hover:!text-ivoire">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  );
}
