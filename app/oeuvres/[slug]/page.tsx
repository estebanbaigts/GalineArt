import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Cartel } from '@/components/oeuvre/Cartel';
import { Apparition } from '@/components/oeuvre/Apparition';
import { NavigationClavier } from '@/components/oeuvre/NavigationClavier';
import { Photo } from '@/components/oeuvre/Photo';
import { PrechargerSuivante } from '@/components/oeuvre/PrechargerSuivante';
import { Visionneuse } from '@/components/visionneuse/Visionneuse';
import { oeuvreParSlug, oeuvres, voisines } from '@/content/oeuvres';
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

export default async function PageOeuvre({ params }: { params: Promise<Params> }) {
  const o = oeuvreParSlug((await params).slug);
  if (!o) notFound();
  const { precedente, suivante } = voisines(o.slug);
  const p = photo(o);
  const total = oeuvres.length;
  const rond = o.format.type === 'tondo';

  return (
    <article aria-labelledby="titre-oeuvre" className="mx-auto max-w-[1480px] px-5 pt-20 pb-16 sm:px-8">
      <NavigationClavier precedente={`/oeuvres/${precedente.slug}/`} suivante={`/oeuvres/${suivante.slug}/`} />
      <PrechargerSuivante oeuvre={suivante} />

      <div className="flex items-center justify-between gap-6 py-4">
        <Link href="/#galerie" className="lien rubrique !text-ivoire/80">
          <span aria-hidden="true">←</span> Galerie
        </Link>
        <p className="rubrique tabular-nums">
          <span className="sr-only">Œuvre </span>
          {String(o.numero).padStart(2, '0')} <span aria-hidden="true">/</span>
          <span className="sr-only">sur</span> {String(total).padStart(2, '0')}
        </p>
      </div>

      <div className="grid items-center gap-12 lg:min-h-[calc(100svh-9rem)] lg:grid-cols-[minmax(0,1.35fr)_minmax(20rem,1fr)] lg:gap-20">
        <Apparition rond={rond} className="flex justify-center">
          <Photo
            oeuvre={o}
            priorite
            sizes="(min-width: 1024px) 55vw, 92vw"
            imgClassName="h-auto max-h-[78svh] w-auto max-w-full"
          />
        </Apparition>

        <div>
          <Cartel oeuvre={o} complet titre="h1" id="titre-oeuvre" />
          <div className="mt-10">
            <Visionneuse oeuvre={o} photo={p} />
          </div>
        </div>
      </div>

      <nav aria-label="Autres œuvres" className="mt-20 grid grid-cols-2 gap-6 border-t border-trait pt-8">
        <Link href={`/oeuvres/${precedente.slug}/`} rel="prev" className="group">
          <span className="rubrique">
            <span aria-hidden="true">←</span> <span className="max-sm:sr-only">Œuvre </span>précédente
          </span>
          <span className="titre-oeuvre mt-2 block text-[clamp(1.3rem,2vw,1.8rem)] transition-colors duration-500 group-hover:text-champagne">
            {precedente.titre}
          </span>
        </Link>
        <Link href={`/oeuvres/${suivante.slug}/`} rel="next" className="group text-right">
          <span className="rubrique">
            <span className="max-sm:sr-only">Œuvre </span>suivante <span aria-hidden="true">→</span>
          </span>
          <span className="titre-oeuvre mt-2 block text-[clamp(1.3rem,2vw,1.8rem)] transition-colors duration-500 group-hover:text-champagne">
            {suivante.titre}
          </span>
        </Link>
      </nav>
      <p className="mt-6 hidden text-center text-xs text-pierre sm:block">
        Flèches gauche et droite du clavier : œuvre précédente ou suivante.
      </p>
    </article>
  );
}
