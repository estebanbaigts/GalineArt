import type { Metadata } from 'next';
import Link from 'next/link';
import { Apparition } from '@/components/oeuvre/Apparition';
import { Photo } from '@/components/oeuvre/Photo';
import { artiste, extraits, matieres } from '@/content/artiste';
import { oeuvreParSlug } from '@/content/oeuvres';
import { site } from '@/content/site';

export const metadata: Metadata = {
  title: 'L’artiste',
  description: `${artiste.nom}, connue sous le nom de ${artiste.signature}. ${site.sousTitre}`,
  alternates: { canonical: '/artiste/' },
};

/** Œuvre de la page, tant qu'aucun portrait n'est fourni : un tondo doré, qui ressort sur le mur sombre. */
const OEUVRE = 'tondo-dore-strie';

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

/** Titre d'une œuvre, en lien dans le fil du texte. */
function Titre({ slug }: { slug: string }) {
  const o = oeuvreParSlug(slug)!;
  return (
    <Link href={`/oeuvres/${o.slug}/`} className="lien-texte titre-oeuvre">
      {o.titre}
    </Link>
  );
}

/**
 * L'artiste. Rien n'est inventé : la présentation ne dit que ce que
 * montrent les fiches de ses œuvres (signature, matériaux, compositions,
 * palettes, mentions « sur mesure » et certificat), chaque phrase avec sa
 * source en commentaire ; les extraits des fiches sont cités mot pour mot
 * (content/artiste.ts, testé). La biographie et le portrait ne paraissent
 * que lorsque l'artiste les a fournis.
 */
export default function PageArtiste() {
  const o = oeuvreParSlug(OEUVRE)!;
  const { portrait, biographie } = artiste;

  return (
    <article aria-labelledby="titre-artiste" className="artiste">
      <header className="artiste-entete">
        <div className="artiste-nom">
          <p className="rubrique">L’artiste</p>
          <h1 id="titre-artiste" className="mt-6 font-serif text-[clamp(2.8rem,6.4vw,6.4rem)] leading-[0.95]">
            {artiste.nom}
          </h1>
          <p className="mt-4 font-serif text-[clamp(2rem,4vw,3.6rem)] leading-none text-ivoire/85 italic">
            — {artiste.signature}
          </p>
          <p className="mt-10 max-w-[34ch] text-pierre">{site.sousTitre}</p>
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

      <section aria-labelledby="travail-titre" className="artiste-section artiste-texte">
        <h2 id="travail-titre" className="rubrique">
          Son travail
        </h2>
        <div className="artiste-paragraphes">
          {/* Nom, signature des fiches et sous-titre du site. */}
          <p className="artiste-chapeau">
            Martine Galhaut signe ses œuvres Galine. Sous le nom Galine Art Concept, elle crée des œuvres originales et des
            créations texturées : des toiles où la matière se travaille en relief.
          </p>
          {/* Champ « Matériaux » des fiches. */}
          <p>
            Sur châssis entoilé, elle travaille la cire végétale naturelle, les matières naturelles et végétales, la
            texture béton, la peinture acrylique et la feuille d’or.
          </p>
          {/* Champ « Composition » des fiches ; mention des diptyques. */}
          <p>
            Ses compositions sont rectangulaires, rondes (les tondos), en bas-relief, ou réunies en diptyque : deux
            toiles uniques, vendues ensemble.
          </p>
          {/* Champ « Palette » des fiches. */}
          <p>
            Le noir et l’or dominent : noir mat et noir brillant, feuille d’or. Le bleu, le gris et le blanc traversent{' '}
            <Titre slug="nuit-sombre" />, <Titre slug="nuit-d-hiver" /> et <Titre slug="eclat-nocturne" />.
          </p>
          {/* Mention validée par l'utilisateur (certificat d'authenticité). */}
          <p>Chaque œuvre est originale et accompagnée d’un certificat d’authenticité signé par l’artiste.</p>
        </div>
      </section>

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

      <section aria-labelledby="lumiere-titre" className="artiste-section">
        <h2 id="lumiere-titre" className="rubrique">
          La lumière et la matière
        </h2>
        <blockquote className="artiste-signature">
          {site.signature.split(/(?<=\.) /).map((phrase) => (
            <span key={phrase} className="block">
              {phrase}
            </span>
          ))}
        </blockquote>
        <p className="mt-6 text-sm text-pierre">Sa signature. Et, sur les fiches de ses œuvres :</p>
        <ul className="artiste-extraits">
          {extraits.map(({ o: x, phrase }) => (
            <li key={x.slug}>
              <figure>
                <blockquote className="font-serif text-[clamp(1.35rem,2vw,1.8rem)] leading-snug text-ivoire/90">
                  « {phrase} »
                </blockquote>
                <figcaption className="mt-3 text-sm text-pierre">
                  <Titre slug={x.slug} />
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="matieres-titre" className="artiste-section">
        <div className="artiste-section-tete">
          <h2 id="matieres-titre" className="font-serif text-[clamp(2.2rem,3.6vw,3.4rem)] leading-none">
            Les matières
          </h2>
          <p className="max-w-[40ch] text-sm text-pierre">
            Telles qu’elles figurent sur les fiches des œuvres. Toutes sont réalisées sur châssis entoilé.
          </p>
        </div>
        <ul className="mt-14 border-t border-trait">
          {matieres.map((m) => (
            <li key={m.nom} className="matiere">
              <p className="font-serif text-[clamp(1.7rem,2.6vw,2.4rem)] leading-tight">{m.nom}</p>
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

      <section aria-labelledby="mesure-titre" className="artiste-section artiste-fin">
        <h2 id="mesure-titre" className="max-w-[24ch] font-serif text-[clamp(1.8rem,2.8vw,2.6rem)] leading-snug">
          {site.mentionSurMesure}
        </h2>
        <p className="mt-6 max-w-[48ch] text-ivoire/85">{site.texteSurMesure}</p>
        <p className="mt-8 text-sm text-pierre">
          Son travail sur Instagram :{' '}
          <a href={site.instagram.lien} className="lien-texte text-ivoire" rel="noopener" target="_blank">
            {site.instagram.compte}
          </a>
        </p>
        <p className="mt-10 flex flex-wrap gap-x-10 gap-y-2">
          <Link href="/#galerie" className="lien">
            Voir la galerie <span aria-hidden="true">→</span>
          </Link>
          <Link href="/sur-mesure/" className="lien">
            Créations sur mesure <span aria-hidden="true">→</span>
          </Link>
          <Link href="/contact/" className="lien">
            Contact <span aria-hidden="true">→</span>
          </Link>
        </p>
      </section>
    </article>
  );
}
