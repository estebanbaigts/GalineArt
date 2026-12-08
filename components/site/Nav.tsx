import Link from 'next/link';

/**
 * Navigation discrète : le nom à gauche, les rubriques à droite.
 * Prototype : seules les rubriques déjà construites sont listées ;
 * L'artiste, Créations sur mesure et Contact arrivent en phase 4.
 */
const rubriques = [
  { href: '/', label: 'Accueil' },
  { href: '/#galerie', label: 'Galerie' },
];

export function Nav() {
  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-40">
      {/* Fondu vers le noir derrière la navigation : elle reste lisible au-dessus
          du contenu qui défile, sans barre opaque. */}
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-nuit via-nuit/85 to-transparent" />
      <nav
        aria-label="Navigation principale"
        className="pointer-events-auto relative flex items-center justify-between gap-6 px-5 py-4 sm:px-8"
      >
        <Link href="/" className="rubrique !text-ivoire/80 transition-colors hover:!text-ivoire">
          Galine Art Concept
        </Link>
        <ul className="flex items-center gap-6">
          {rubriques.map((r) => (
            <li key={r.href}>
              <Link href={r.href} className="rubrique transition-colors hover:text-ivoire">
                {r.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
