import type { Metadata } from 'next';
import { Formulaire } from '@/components/contact/Formulaire';
import { site } from '@/content/site';

export const metadata: Metadata = {
  title: 'Contact',
  description: 'Imaginons une œuvre pour votre espace. Information, disponibilité, création sur mesure, architecture intérieure.',
  alternates: { canonical: '/contact/' },
};

/**
 * Contact. L'adresse e-mail de l'artiste n'apparaît que lorsqu'elle est
 * confirmée (site.contactEmail) ; aucune coordonnée n'est inventée.
 */
export default function PageContact() {
  return (
    <article aria-labelledby="titre-contact" className="contact">
      <header className="contact-entete">
        <p className="rubrique">Contact</p>
        <h1 id="titre-contact" className="mt-6 max-w-[16ch] font-serif text-[clamp(2.8rem,6vw,6rem)] leading-[1] font-light">
          Imaginons une œuvre pour votre espace.
        </h1>
        <ul className="mt-10 grid gap-2 text-pierre">
          <li>Une information sur une œuvre ou sa disponibilité.</li>
          <li>Un projet de création sur mesure ou d’architecture intérieure.</li>
        </ul>
        <div className="mt-10 grid gap-2 text-sm text-pierre">
          <p>{site.mentionTarif}.</p>
          <p>{site.mentionCertificat}</p>
          {site.contactEmail && (
            <p className="mt-4">
              <a href={`mailto:${site.contactEmail}`} className="lien text-ivoire">
                {site.contactEmail}
              </a>
            </p>
          )}
        </div>
      </header>
      <div className="contact-formulaire">
        <Formulaire />
      </div>
    </article>
  );
}
