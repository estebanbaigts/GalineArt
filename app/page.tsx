import Link from 'next/link';
import { Ouverture } from '@/components/accueil/Ouverture';
import { dimensions, oeuvreParSlug, oeuvres } from '@/content/oeuvres';

/** Œuvre de l'ouverture : sa bande d'or verticale guide la fente de lumière. */
const OUVERTURE = 'l-origine-du-cercle';

export default function Accueil() {
  const premiere = oeuvreParSlug(OUVERTURE)!;
  return (
    <>
      <Ouverture oeuvre={premiere} />

      {/* Prototype : la galerie complète (une salle par œuvre, à l'échelle
          relative) arrive en phase 4. En attendant, la liste des œuvres,
          comme celle qu'on remet à l'entrée d'une exposition. */}
      <section id="galerie" aria-labelledby="galerie-titre" className="mx-auto max-w-[1480px] px-5 py-32 sm:px-8">
        <p className="rubrique">Galerie</p>
        <h2 id="galerie-titre" className="mt-4 font-serif text-[clamp(2.4rem,4vw,3.6rem)] font-light">
          Les œuvres
        </h2>
        <ol className="mt-14 border-t border-trait">
          {oeuvres.map((o) => (
            <li key={o.slug} className="border-b border-trait">
              <Link
                href={`/oeuvres/${o.slug}/`}
                className="group grid grid-cols-[3rem_1fr] items-baseline gap-x-4 py-6 sm:grid-cols-[4rem_1fr_auto] sm:py-7"
              >
                <span className="rubrique tabular-nums">{String(o.numero).padStart(2, '0')}</span>
                <span className="titre-oeuvre text-[clamp(1.6rem,2.4vw,2.2rem)] transition-colors duration-500 group-hover:text-champagne">
                  {o.titre}
                </span>
                <span className="col-start-2 mt-1 text-sm text-pierre sm:col-start-3 sm:mt-0">
                  {o.composition} · {dimensions(o.format)}
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
