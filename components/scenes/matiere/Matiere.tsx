import Link from 'next/link';
import { Photo } from '@/components/oeuvre/Photo';
import { CHAMP_CM, detailsComplets, GROS_PLAN } from '@/content/matiere';
import { photo } from '@/lib/photos';

const deux = (n: number) => String(n).padStart(2, '0');

/**
 * Scène 02 « La matière » : des gros plans sur la surface des œuvres.
 *
 * Chaque détail : une grande fenêtre sur la photographie, au plus
 * GROS_PLAN pixels d'écran par pixel de photo ; le nom de la matière, tiré de
 * la fiche ; l'œuvre entière en vignette, avec le cadre de ce que montre la
 * fenêtre (plan de situation).
 *
 * Sans animation, les détails se suivent dans la page, cadrés sur leur point
 * de départ par le seul CSS (unités de conteneur). Animée (Entree.tsx), la
 * scène reste à l'écran : le défilement fait glisser la caméra sur la
 * surface, le pointeur porte la lumière, et chaque détail est révélé par la
 * lumière depuis le précédent.
 */
export function Matiere() {
  const n = detailsComplets.length;
  return (
    <section id="matiere" aria-labelledby="matiere-titre" className="scene-matiere" data-matiere>
      <h2 id="matiere-titre" className="sr-only">
        La matière
      </h2>
      <ol className="matiere-liste">
        {detailsComplets.map((d, i) => {
          const p = photo(d.o);
          // Largeur de l'œuvre en cm sur la photo (toile : d'après sa hauteur déclarée).
          const largeurCm = d.o.format.type === 'tondo' ? d.o.format.diametre : (p.largeur / p.hauteur) * d.o.format.hauteur;
          const style = {
            '--u': d.depart[0],
            '--v': d.depart[1],
            '--px': p.largeur,
            '--proportion': p.hauteur / p.largeur,
            '--max': GROS_PLAN,
            '--champ': largeurCm / CHAMP_CM,
          } as React.CSSProperties;
          return (
            <li
              key={d.oeuvre}
              className="matiere-detail"
              data-detail={i}
              data-arrivee={JSON.stringify(d.arrivee)}
              style={style}
              aria-labelledby={`matiere-${i}`}
            >
              <div className="matiere-fenetre" data-fenetre>
                <div className="matiere-surface" data-surface>
                  <Photo
                    oeuvre={d.o}
                    decorative
                    secondaire
                    sizes={`${Math.round(p.largeur * GROS_PLAN)}px`}
                    imgClassName="matiere-photo"
                  />
                </div>
                <div className="matiere-lumiere" data-lumiere aria-hidden="true" />
              </div>

              <div className="matiere-texte" data-texte-detail>
                <p className="rubrique tabular-nums">
                  La matière <span aria-hidden="true">·</span> {deux(i + 1)}
                  <span className="sr-only"> sur </span>
                  <span aria-hidden="true"> / </span>
                  {deux(n)}
                </p>
                <h3 id={`matiere-${i}`} className="matiere-nom">
                  {d.nom}
                </h3>
                <p className="mt-5 text-sm text-ivoire/85">
                  Détail de{' '}
                  <Link href={`/oeuvres/${d.o.slug}/`} className="lien titre-oeuvre text-[1.15rem]">
                    {d.o.titre}
                  </Link>
                </p>
                <p className="mt-2 max-w-[34ch] text-xs leading-relaxed text-pierre">
                  {d.source === 'materiaux' ? d.o.materiaux : `Palette : ${d.o.palette}`}
                </p>
                <figure className="matiere-plan" aria-hidden="true">
                  <Photo oeuvre={d.o} decorative secondaire sizes="96px" imgClassName="h-auto w-full" />
                  <span className="matiere-cadre" data-cadre />
                </figure>
              </div>
            </li>
          );
        })}
      </ol>
      <p className="matiere-sortie">
        <Link href="#galerie" className="lien rubrique !text-ivoire/80">
          Entrer dans la galerie <span aria-hidden="true">↓</span>
        </Link>
      </p>
    </section>
  );
}
