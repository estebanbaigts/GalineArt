import type { Metadata } from 'next';
import Link from 'next/link';
import { Ambiance } from '@/components/ambiance/Ambiance';
import { metres, PORTE } from '@/content/ambiance';

export const metadata: Metadata = {
  title: 'L’art dans l’architecture',
  description:
    'Visualisation d’ambiance : une œuvre de Galine accrochée à l’échelle, sur un mur de la couleur de votre choix.',
  alternates: { canonical: '/architecture/' },
};

/** Œuvre présentée à l'arrivée (celle du premier gros plan de « La matière »). */
const INITIALE = 'horizon-d-or';

/**
 * Scène 04, « L'art dans l'architecture ». Aucune photographie d'œuvre
 * installée n'a été fournie : la page le dit, et propose à la place une
 * visualisation d'ambiance, présentée comme telle partout où elle apparaît.
 * Si l'artiste fournit des photos d'intérieurs réels, elles passeront avant.
 */
export default function PageArchitecture() {
  return (
    <div className="mineral">
      <article aria-labelledby="titre-architecture" className="architecture">
        <header className="architecture-entete">
          <h1 id="titre-architecture" className="font-serif text-[clamp(2rem,3vw,2.75rem)] leading-[1.1]">
            L’art dans l’architecture
          </h1>
          <p className="max-w-[46ch] text-[15px] leading-relaxed">
            Choisissez une œuvre et la couleur de votre mur : elle s’y accroche à l’échelle, près d’une porte de{' '}
            {metres(PORTE.hauteur)}. Visualisation non contractuelle.
          </p>
        </header>

        <Ambiance initiale={INITIALE} />

        <section aria-labelledby="architecture-projet" className="architecture-fin">
          <h2 id="architecture-projet" className="font-serif text-[clamp(1.5rem,2vw,1.9rem)] leading-tight">
            Votre projet
          </h2>
          <p className="mt-8 flex flex-wrap gap-x-10 gap-y-3">
            <Link href="/sur-mesure/" className="lien">
              Créations sur mesure <span aria-hidden="true">→</span>
            </Link>
            <Link href="/contact/?objet=architecture" className="lien">
              Un projet d’architecture intérieure <span aria-hidden="true">→</span>
            </Link>
          </p>
        </section>
      </article>
    </div>
  );
}
