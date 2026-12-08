import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Apparition } from '@/components/oeuvre/Apparition';
import { NavigationClavier } from '@/components/oeuvre/NavigationClavier';
import { Photo } from '@/components/oeuvre/Photo';
import { PrechargerSuivante } from '@/components/oeuvre/PrechargerSuivante';
import { Visionneuse } from '@/components/visionneuse/Visionneuse';
import { dimensions, oeuvreParSlug, oeuvres, voisines, type Oeuvre } from '@/content/oeuvres';
import { site } from '@/content/site';
import { photo } from '@/lib/photos';

type Params = { slug: string };

export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return oeuvres.map((o) => ({ slug: o.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const o = oeuvreParSlug((await params).slug);
  if (!o) return {};
  return {
    title: o.titre,
    description: o.description,
    alternates: { canonical: `/oeuvres/${o.slug}/` },
  };
}

const numero = (o: Oeuvre) => String(o.numero).padStart(2, '0');

/**
 * Page d'une œuvre, en trois temps :
 * 1. la salle : l'œuvre aussi grande que l'écran le permet, le titre dans la
 *    marge gauche, l'exploration de la matière à droite (un clic sur la photo
 *    l'ouvre aussi) ;
 * 2. la notice : la description de la fiche, puis les caractéristiques, en
 *    retrait ;
 * 3. les œuvres voisines, avec leur photo.
 */
export default async function PageOeuvre({ params }: { params: Promise<Params> }) {
  const o = oeuvreParSlug((await params).slug);
  if (!o) notFound();
  const { precedente, suivante } = voisines(o.slug);
  const p = photo(o);
  const f = o.format;

  const caracteristiques: [string, string][] = [
    ['Présentation', o.presentation],
    ['Composition', o.composition],
    ['Palette', o.palette],
    [f.type === 'tondo' ? 'Diamètre' : 'Dimensions', f.type === 'tondo' ? `${f.diametre} cm` : `${f.hauteur} × ${f.largeur} cm`],
    ['Matériaux', o.materiaux],
  ];

  return (
    <article aria-labelledby="titre-oeuvre" className="fiche pb-16">
      <NavigationClavier precedente={`/oeuvres/${precedente.slug}/`} suivante={`/oeuvres/${suivante.slug}/`} />
      <PrechargerSuivante oeuvre={suivante} />

      <section className="fiche-salle" aria-label="L’œuvre">
        <div className="fiche-repere">
          <Link href="/#galerie" className="lien rubrique !text-ivoire/80">
            <span aria-hidden="true">←</span> Galerie
          </Link>
          <p className="rubrique tabular-nums">
            <span className="sr-only">Œuvre </span>
            {numero(o)} <span aria-hidden="true">/</span>
            <span className="sr-only">sur</span> {String(oeuvres.length).padStart(2, '0')}
          </p>
        </div>

        <div className="fiche-titre">
          <p className="rubrique tabular-nums">N° {numero(o)}</p>
          <h1 id="titre-oeuvre" className="titre-oeuvre mt-3 text-[clamp(2.4rem,4.2vw,4.4rem)]">
            {o.titre}
          </h1>
          <p className="mt-3 text-sm text-pierre">
            {site.signatureArtiste} · {o.composition} · {dimensions(f)}
          </p>
        </div>

        <Visionneuse
          oeuvre={o}
          photo={p}
          classeApercu="fiche-oeuvre"
          classeBouton="fiche-explorer"
          apercu={
            <Apparition rond={f.type === 'tondo'}>
              <Photo oeuvre={o} priorite sizes="(min-aspect-ratio: 5/4) 46vw, 92vw" imgClassName="fiche-photo" />
            </Apparition>
          }
        />
      </section>

      <section className="fiche-notice" aria-labelledby="notice-titre">
        <h2 id="notice-titre" className="rubrique">
          Notice
        </h2>
        <p className="fiche-description">{o.description}</p>
        <div className="fiche-technique">
          <dl className="grid grid-cols-[8rem_1fr] gap-x-6 text-sm">
            {caracteristiques.map(([terme, valeur]) => (
              <div key={terme} className="contents">
                <dt className="border-t border-trait py-3 text-pierre">{terme}</dt>
                <dd className="border-t border-trait py-3 text-ivoire/90">{valeur}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-8 text-sm leading-relaxed text-pierre">
            {site.mentionTarif}.
            <br />
            {site.mentionCertificat}
          </p>
          <p className="mt-6">
            <Link href={`/contact/?objet=information&oeuvre=${o.slug}`} className="lien text-sm">
              Demander une information sur cette œuvre <span aria-hidden="true">→</span>
            </Link>
          </p>
        </div>
      </section>

      <nav aria-label="Autres œuvres" className="fiche-voisines">
        <Voisine oeuvre={precedente} sens="prev" />
        <Voisine oeuvre={suivante} sens="next" />
      </nav>
      <p className="mt-10 hidden text-center text-xs text-pierre sm:block">
        Flèches gauche et droite du clavier : œuvre précédente ou suivante.
      </p>
    </article>
  );
}

function Voisine({ oeuvre: o, sens }: { oeuvre: Oeuvre; sens: 'prev' | 'next' }) {
  const suivante = sens === 'next';
  return (
    <Link href={`/oeuvres/${o.slug}/`} rel={sens} className={`voisine group ${suivante ? 'voisine--suivante' : ''}`}>
      <Photo oeuvre={o} decorative secondaire sizes="(min-width: 640px) 240px, 40vw" imgClassName="voisine-photo" />
      <span className="mt-6 block">
        <span className="rubrique">
          {!suivante && <span aria-hidden="true">← </span>}
          <span className="max-sm:sr-only">Œuvre </span>
          {suivante ? 'suivante' : 'précédente'}
          {suivante && <span aria-hidden="true"> →</span>}
        </span>
        <span className="titre-oeuvre mt-2 block text-[clamp(1.3rem,2vw,1.9rem)] transition-colors duration-500 group-hover:text-champagne">
          {o.titre}
        </span>
      </span>
    </Link>
  );
}
