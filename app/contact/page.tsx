import type { Metadata } from 'next';
import { Coordonnees } from '@/components/site/Coordonnees';
import { Lettre } from '@/components/contact/Lettre';

export const metadata: Metadata = {
  title: 'Contact',
  description: 'Écrire à Galine : une information sur une œuvre ou sa disponibilité, un projet de création sur mesure ou d’architecture intérieure.',
  alternates: { canonical: '/contact/' },
};

/**
 * Contact : écrire à Galine comme on écrit une lettre
 * (components/contact/Lettre.tsx). Maquette du 19 décembre 2026, choisie
 * par l'utilisateur le même jour (« remplace la page contact par la
 * maquette »). Téléphone et Instagram viennent des fiches de l'artiste ;
 * l'adresse e-mail n'apparaît que lorsqu'elle est confirmée
 * (site.contactEmail). Aucune coordonnée n'est inventée.
 */
export default function PageContact() {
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
