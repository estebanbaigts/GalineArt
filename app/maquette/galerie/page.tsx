import type { Metadata } from 'next';
import Link from 'next/link';
import { Visite } from '@/components/galerie/visite/Visite';

export const metadata: Metadata = {
  title: 'Maquette : la visite',
  robots: { index: false, follow: false },
};

/**
 * MAQUETTE, à montrer avant de construire (19 décembre 2026) : la galerie
 * comme une visite du mur d'atelier, pistes « La visite » et « Le mur
 * d'atelier » retenues par l'utilisateur. Hors navigation, non indexée.
 */
export default function MaquetteGalerie() {
  return (
    <>
      <Visite />
      <div className="visite-suite">
        <p className="rubrique">Maquette</p>
        <p className="mt-6 max-w-[40ch] text-pierre">Fin de la visite.</p>
        <p className="mt-8">
          <Link href="/#galerie" className="lien">
            Galerie actuelle <span aria-hidden="true">→</span>
          </Link>
        </p>
      </div>
    </>
  );
}
