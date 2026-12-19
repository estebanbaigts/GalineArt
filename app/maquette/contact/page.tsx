import type { Metadata } from 'next';
import { Coordonnees } from '@/components/site/Coordonnees';
import { Lettre } from '@/components/contact/Lettre';

export const metadata: Metadata = {
  title: 'Écrire à Galine',
  description: 'Une information sur une œuvre ou sa disponibilité, un projet de création sur mesure ou d’architecture intérieure.',
  robots: { index: false },
};

/**
 * MAQUETTE du contact (19 décembre 2026, « la page contact est basique ») :
 * écrire à Galine comme on écrit une lettre (components/contact/Lettre.tsx).
 * Non indexée, hors navigation, en attendant l'avis de l'utilisateur ; la
 * page Contact actuelle reste en place.
 */
export default function MaquetteContact() {
  return (
    <article aria-labelledby="lettre-titre" className="lettre-page">
      <header className="lettre-entete">
        <div>
          <p className="rubrique">Contact</p>
          <h1 id="lettre-titre" className="mt-5 font-serif text-[clamp(2rem,3vw,2.75rem)] leading-[1.1]">
            Écrire à Galine
          </h1>
          <p className="mt-5 max-w-[46ch] text-pierre">
            Une information sur une œuvre ou sa disponibilité, un projet de création sur mesure ou d’architecture
            intérieure.
          </p>
        </div>
        <Coordonnees className="text-ivoire lg:justify-self-end" />
      </header>
      <Lettre />
    </article>
  );
}
