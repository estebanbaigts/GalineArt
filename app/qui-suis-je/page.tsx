import type { Metadata } from 'next';
import Link from 'next/link';
import { Apparition } from '@/components/oeuvre/Apparition';
import { Photo } from '@/components/oeuvre/Photo';
import { artiste, extraits, matieres, quiSuisJe } from '@/content/artiste';
import { detailsComplets } from '@/content/matiere';
import { oeuvreParSlug, type Oeuvre } from '@/content/oeuvres';
import { site } from '@/content/site';
import { largeurCm, photo } from '@/lib/photos';

export const metadata: Metadata = {
  title: 'Qui suis-je\u00a0?',
  description: `${artiste.nom}, qui signe ${artiste.signature} : la matière, la lumière, les créations sur mesure.`,
  alternates: { canonical: '/qui-suis-je/' },
};

/** Œuvre de la page, tant qu'aucun portrait n'est fourni : un tondo doré, qui ressort sur le mur sombre. */
const OEUVRE = 'tondo-dore-strie';

/** Gros plan de la section « La matière » : la feuille d'or d'Horizon d'or (même détail que la scène de l'accueil). */
const GROS_PLAN = detailsComplets.find((d) => d.oeuvre === 'horizon-d-or')!;
/** Pixels d'écran (CSS) par pixel de la photographie : jamais plus de 2 (voir content/matiere.ts). */
const ECHELLE_GROS_PLAN = 1.45;

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

/** Titre d'une œuvre, en lien dans le fil du texte. */
function Titre({ slug }: { slug: string }) {
  const o = oeuvreParSlug(slug)!;
  return (
    <Link href={`/oeuvres/${o.slug}/`} className="lien-texte titre-cite">
      {o.titre}
    </Link>
  );
}

/**
 * « Qui suis-je ? » : Galine parle d'elle, à la première personne.
 *
 * Le texte est PROVISOIRE (content/artiste.ts, `quiSuisJe.provisoire`) :
 * écrit à la demande de l'utilisateur en attendant les réponses de
 * l'artiste (docs/questionnaire-galine.md), sans aucun fait vérifiable
 * inventé. Ce qui vient des fiches (matériaux, extraits cités mot pour mot,
 * sur mesure) reste. Les œuvres sombres sont montrées sur un mur clair
 * (bande .fiche--clair), comme dans la galerie.
 */
export default function PageQuiSuisJe() {
  const o = oeuvreParSlug(OEUVRE)!;
  const { portrait } = artiste;
  const q = quiSuisJe;

  return (
    <article aria-labelledby="titre-qui" className="artiste" data-provisoire={q.provisoire ? '' : undefined}>
      <header className="artiste-entete">
        <div className="artiste-nom">
          <p className="rubrique">Qui suis-je&nbsp;?</p>
          <h1 id="titre-qui" className="mt-6 font-serif text-[clamp(2.2rem,4.2vw,4.4rem)] leading-[1.06] text-balance">
            {q.accroche.map((ligne) => (
              <span key={ligne} className="block">
                {ligne}
              </span>
            ))}
          </h1>
          <p className="mt-10 max-w-[38ch] text-[clamp(1.15rem,1.5vw,1.45rem)] leading-snug font-light text-ivoire/85">
            {q.chapeau}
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
              <Apparition>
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

      <section aria-labelledby="histoire-titre" className="qui-section qui-section--texte">
        <h2 id="histoire-titre" className="qui-titre">
          {q.histoire.titre}
        </h2>
        <div className="qui-texte">
          {q.histoire.paragraphes.map((p, i) => (
            <p key={p} className={i === 0 ? 'qui-chapeau' : undefined}>
              {p}
            </p>
          ))}
        </div>
      </section>

      <section aria-labelledby="matiere-titre" className="qui-section qui-matiere">
        <GrosPlan />
        <div>
          <h2 id="matiere-titre" className="qui-titre">
            {q.matiere.titre}
          </h2>
          <div className="qui-texte">
            <p className="qui-chapeau">{q.matiere.chapeau}</p>
            {q.matiere.paragraphes.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
          <h3 className="rubrique mt-14">Mes matières</h3>
          <ul className="mt-6 border-t border-trait">
            {matieres.map((m) => (
              <li key={m.nom} className="matiere">
                <p className="font-serif text-[clamp(1.4rem,2vw,1.9rem)] leading-tight">{m.nom}</p>
                <ul className="matiere-oeuvres">
                  {m.oeuvres.map((x) => (
                    <li key={x.slug}>
                      <Link
                        href={`/oeuvres/${x.slug}/`}
                        className="titre-oeuvre text-[1.05rem] text-ivoire/75 transition-colors duration-500 hover:text-champagne"
                      >
                        {x.titre}
                      </Link>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="lumiere-titre" className="qui-section qui-lumiere">
        <h2 id="lumiere-titre" className="qui-titre">
          {q.lumiere.titre}
        </h2>
        <blockquote className="artiste-signature">
          {site.signature.split(/(?<=\.) /).map((phrase) => (
            <span key={phrase} className="block">
              {phrase}
            </span>
          ))}
        </blockquote>
        <div className="qui-texte">
          {q.lumiere.paragraphes.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
      </section>

      {/* Mur clair : les toiles sombres y montrent leurs bords et leur relief. */}
      <section aria-label="Sur les fiches de mes œuvres" className="fiche--clair qui-mur" data-fond="clair">
        <p className="rubrique qui-mur-tete">Sur les fiches de mes œuvres</p>
        <ul className="qui-oeuvres" style={{ '--hmax': Math.max(...extraits.map(({ o: x }) => hauteurCm(x))) } as React.CSSProperties}>
          {extraits.map(({ o: x, phrase }) => (
            <li key={x.slug}>
              <ExtraitOeuvre oeuvre={x} phrase={phrase} />
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="geste-titre" className="qui-section">
        <h2 id="geste-titre" className="qui-titre">
          {q.geste.titre}
        </h2>
        <ol className="qui-etapes">
          {q.geste.etapes.map((e) => (
            <li key={e.titre}>
              <p className="font-serif text-[clamp(1.6rem,2.2vw,2.1rem)] leading-tight">{e.titre}</p>
              <p className="mt-4 text-[1.05rem] leading-relaxed font-light text-ivoire/80">{e.texte}</p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="mesure-titre" className="qui-section artiste-fin">
        <h2 id="mesure-titre" className="qui-titre">
          {q.surMesure.titre}
        </h2>
        <div className="qui-texte">
          {q.surMesure.paragraphes.map((p, i) => (
            <p key={p} className={i === 0 ? 'qui-chapeau' : undefined}>
              {p}
            </p>
          ))}
          <p className="text-sm text-pierre">
            Mon travail sur Instagram&nbsp;:{' '}
            <a href={site.instagram.lien} className="lien-texte text-ivoire" rel="noopener" target="_blank">
              {site.instagram.compte}
            </a>
          </p>
        </div>
        <p className="mt-14 flex flex-wrap gap-x-10 gap-y-3">
          <Link href="/#galerie" className="lien">
            Voir mes œuvres <span aria-hidden="true">→</span>
          </Link>
          <Link href="/sur-mesure/" className="lien">
            Une création sur mesure <span aria-hidden="true">→</span>
          </Link>
          <Link href="/contact/" className="lien">
            M’écrire <span aria-hidden="true">→</span>
          </Link>
        </p>
        <p className="qui-signature">
          {artiste.signature}
        </p>
      </section>
    </article>
  );
}

/** Gros plan sur la matière d'une œuvre : une fenêtre sur sa photographie, à au plus 2 pixels d'écran par pixel. */
function GrosPlan() {
  const { o, nom, depart } = GROS_PLAN;
  const p = photo(o);
  const l = p.largeur * ECHELLE_GROS_PLAN;
  const h = p.hauteur * ECHELLE_GROS_PLAN;
  return (
    <figure className="qui-gros-plan">
      <div
        className="qui-gros-plan-fenetre"
        style={{ '--gl': `${l}px`, '--gh': `${h}px`, '--fx': depart[0], '--fy': depart[1] } as React.CSSProperties}
      >
        <Photo oeuvre={o} decorative sizes={`${Math.round(l)}px`} imgClassName="qui-gros-plan-photo" />
      </div>
      <figcaption className="mt-5 text-sm text-pierre">
        {nom}, sur <Titre slug={o.slug} />
      </figcaption>
    </figure>
  );
}

/** Une œuvre à l'échelle des autres, accrochée sur la même ligne (centre à la même hauteur), avec la phrase de sa fiche. */
function ExtraitOeuvre({ oeuvre: o, phrase }: { oeuvre: Oeuvre; phrase: string }) {
  return (
    <figure className="qui-oeuvre" style={{ '--l': largeurCm(o, photo(o)) } as React.CSSProperties}>
      <div className="qui-oeuvre-cimaise">
        <Apparition quandVisible className="qui-oeuvre-photo">
          <Link href={`/oeuvres/${o.slug}/`} tabIndex={-1} aria-hidden="true" className="block">
            <Photo oeuvre={o} decorative sizes="(min-width: 900px) 22vw, 76vw" imgClassName="h-auto w-full" />
          </Link>
        </Apparition>
      </div>
      <figcaption className="mt-8">
        <blockquote className="text-[clamp(1.15rem,1.5vw,1.4rem)] leading-snug font-light text-pretty">
          «&nbsp;{phrase}&nbsp;»
        </blockquote>
        <p className="mt-3 text-sm">
          <Link href={`/oeuvres/${o.slug}/`} className="lien-texte titre-cite">
            {o.titre}
          </Link>
        </p>
      </figcaption>
    </figure>
  );
}

/** Hauteur réelle d'une œuvre, en cm. */
const hauteurCm = (o: Oeuvre) => (o.format.type === 'tondo' ? o.format.diametre : o.format.hauteur);
