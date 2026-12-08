import type { Metadata } from 'next';
import Link from 'next/link';
import { Apparition } from '@/components/oeuvre/Apparition';
import { Photo } from '@/components/oeuvre/Photo';
import { artiste, matieres } from '@/content/artiste';
import { oeuvreParSlug } from '@/content/oeuvres';
import { site } from '@/content/site';

export const metadata: Metadata = {
  title: 'L’artiste',
  description: `${artiste.nom}, connue sous le nom de ${artiste.signature}. ${site.sousTitre}`,
  alternates: { canonical: '/artiste/' },
};

/** Œuvre de la page, tant qu'aucun portrait n'est fourni : de larges gestes dans la matière. */
const OEUVRE = 'tondo-noir-en-bas-relief';

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

/**
 * L'artiste : son nom, sa signature, et ce que montrent ses œuvres (les
 * matières des fiches). La biographie et le portrait ne paraissent que
 * lorsque l'artiste les a fournis (content/artiste.ts).
 */
export default function PageArtiste() {
  const o = oeuvreParSlug(OEUVRE)!;
  const { portrait, biographie } = artiste;

  return (
    <article aria-labelledby="titre-artiste" className="artiste">
      <header className="artiste-entete">
        <div className="artiste-nom">
          <p className="rubrique">L’artiste</p>
          <h1 id="titre-artiste" className="mt-6 font-serif text-[clamp(3rem,7vw,7rem)] leading-[0.95] font-light">
            {artiste.nom}
          </h1>
          <p className="mt-4 font-serif text-[clamp(2rem,4vw,3.6rem)] leading-none font-light text-ivoire/85 italic">
            — {artiste.signature}
          </p>
          <p className="mt-10 max-w-[34ch] text-pierre">{site.sousTitre}</p>
          <p className="mt-8 font-serif text-[clamp(1.3rem,2vw,1.8rem)] leading-snug text-ivoire/90 italic">
            {site.signature.split(/(?<=\.) /).map((phrase) => (
              <span key={phrase} className="block">
                {phrase}
              </span>
            ))}
          </p>
        </div>

        <figure className="artiste-figure">
          {portrait ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={`${BASE}${portrait.src}`}
              alt={portrait.alt}
              width={portrait.largeur}
              height={portrait.hauteur}
              className="h-auto w-full"
            />
          ) : (
            <>
              <Apparition rond={o.format.type === 'tondo'}>
                <Photo oeuvre={o} priorite sizes="(min-width: 900px) 38vw, 86vw" imgClassName="h-auto w-full" />
              </Apparition>
              <figcaption className="mt-6 text-sm text-pierre">
                <Link href={`/oeuvres/${o.slug}/`} className="lien">
                  <span className="titre-oeuvre text-base text-ivoire">{o.titre}</span>
                  <span aria-hidden="true">→</span>
                </Link>
              </figcaption>
            </>
          )}
        </figure>
      </header>

      {biographie.length > 0 && (
        <section aria-labelledby="bio-titre" className="artiste-section">
          <h2 id="bio-titre" className="rubrique">
            Biographie
          </h2>
          <div className="mt-10 grid max-w-[62ch] gap-6 font-serif text-[1.35rem] leading-relaxed text-ivoire/90">
            {biographie.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </section>
      )}

      <section aria-labelledby="matieres-titre" className="artiste-section">
        <div className="artiste-section-tete">
          <h2 id="matieres-titre" className="font-serif text-[clamp(2.2rem,3.6vw,3.4rem)] leading-none font-light">
            Les matières
          </h2>
          <p className="max-w-[40ch] text-sm text-pierre">
            Telles qu’elles figurent sur les fiches des œuvres. Toutes sont réalisées sur châssis entoilé.
          </p>
        </div>
        <ul className="mt-14 border-t border-trait">
          {matieres.map((m) => (
            <li key={m.nom} className="matiere">
              <p className="font-serif text-[clamp(1.7rem,2.6vw,2.4rem)] leading-tight font-light">{m.nom}</p>
              <p className="rubrique tabular-nums">
                {m.oeuvres.length} {m.oeuvres.length > 1 ? 'œuvres' : 'œuvre'}
              </p>
              <ul className="matiere-oeuvres">
                {m.oeuvres.map((x) => (
                  <li key={x.slug}>
                    <Link href={`/oeuvres/${x.slug}/`} className="titre-oeuvre text-[1.1rem] text-ivoire/80 transition-colors duration-500 hover:text-champagne">
                      {x.titre}
                    </Link>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </section>

      <section aria-label="Authenticité" className="artiste-section artiste-fin">
        <p className="max-w-[30ch] font-serif text-[clamp(1.6rem,2.6vw,2.4rem)] leading-snug font-light">
          {site.mentionCertificat}
        </p>
        <p className="mt-10 flex flex-wrap gap-x-10 gap-y-2">
          <Link href="/#galerie" className="lien">
            Voir la galerie <span aria-hidden="true">→</span>
          </Link>
          <Link href="/sur-mesure/" className="lien">
            Créations sur mesure <span aria-hidden="true">→</span>
          </Link>
        </p>
      </section>
    </article>
  );
}
