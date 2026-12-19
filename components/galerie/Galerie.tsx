import { Fragment } from 'react';
import Link from 'next/link';
import { Eclairage } from '@/components/galerie/Eclairage';
import { Photo } from '@/components/oeuvre/Photo';
import { sequences, type Mise } from '@/content/galerie';
import { dimensions, oeuvreParSlug, oeuvres, type Oeuvre } from '@/content/oeuvres';
import { largeurCm, photo } from '@/lib/photos';

/**
 * La galerie en salles successives, une ou deux œuvres par salle : depuis le
 * 19 décembre 2026, le repli de la salle d'exposition 3D (galerie/salle/),
 * pour les navigateurs sans WebGL ou sans JavaScript.
 *
 * Toutes les œuvres sont à l'échelle les unes des autres : la largeur
 * affichée vaut `--cm` × la largeur réelle en centimètres (voir globals.css),
 * la hauteur suit la proportion de la photographie. Une toile de 150 cm
 * occupe presque toute la hauteur de l'écran ; un tondo de 80 cm paraît plus
 * petit qu'un tondo de 100 cm.
 *
 * Chaque salle s'éclaire à l'approche du visiteur (Eclairage) : l'œuvre
 * prend forme, puis la lumière la traverse (components/oeuvre/lumiere.ts).
 * Sans JavaScript ou avec « mouvement réduit », tout est éclairé d'emblée.
 * Les toiles en grande partie noires ont un mur clair (content/murs.ts) :
 * on y passe par un fondu, comme d'une pièce sombre à une pièce où entre
 * le jour ; elles y portent leur ombre.
 */
export function Galerie() {
  return (
    <section aria-labelledby="galerie-titre" className="galerie">
      <header className="galerie-entete">
        <p className="rubrique">Galerie</p>
        <h2 id="galerie-titre" className="mt-4 font-serif text-[clamp(1.6rem,2.2vw,2rem)] leading-none font-light">
          Les œuvres
        </h2>
        <p className="mt-6 max-w-[34ch] text-sm text-pierre">
          Œuvres originales, présentées à l’échelle les unes des autres.
        </p>
      </header>

      <Eclairage>
        {sequences().map((sequence) => {
          const salles = sequence.salles.map((salle) => (
            <div key={salle.oeuvres.join('+')} className={`salle salle--${salle.mise}`} data-salle>
              {salle.oeuvres.map((slug) => oeuvreParSlug(slug)!).map((o) => (
                <Accroche key={o.slug} oeuvre={o} mise={salle.mise} />
              ))}
            </div>
          ));
          // Une séquence claire : le jour entre, puis se retire (fondus du bloc Galerie de globals.css).
          return sequence.clair ? (
            <div key={sequence.salles[0]!.oeuvres[0]} className="galerie-clair" data-fond="clair" data-fondu="12">
              {salles}
            </div>
          ) : (
            <Fragment key={sequence.salles[0]!.oeuvres[0]}>{salles}</Fragment>
          );
        })}
      </Eclairage>

      {/* Index : toutes les œuvres d'un coup d'œil, comme la liste remise à
          l'entrée d'une exposition. Seul endroit du site où les œuvres sont
          numérotées (dans l'ordre de la galerie). */}
      <nav aria-labelledby="index-titre" className="galerie-index">
        <h2 id="index-titre" className="rubrique">
          Index des œuvres
        </h2>
        <ol className="mt-8 grid gap-x-12 sm:grid-cols-2 lg:grid-cols-3">
          {oeuvres.map((o, i) => (
            <li key={o.slug} className="border-t border-trait">
              <Link href={`/oeuvres/${o.slug}/`} className="group flex items-baseline gap-4 py-4">
                <span className="rubrique w-6 tabular-nums">{String(i + 1).padStart(2, '0')}</span>
                <span className="titre-oeuvre text-[1.35rem] transition-colors duration-500 group-hover:text-champagne">
                  {o.titre}
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </nav>
    </section>
  );
}

function Accroche({ oeuvre: o, mise }: { oeuvre: Oeuvre; mise: Mise }) {
  const p = photo(o);
  const lien = `/oeuvres/${o.slug}/`;
  const id = `salle-${o.slug}`;
  const editorial = mise === 'gauche' || mise === 'droite';

  return (
    <article
      aria-labelledby={id}
      className="accroche"
      style={{ '--l': largeurCm(o, p), '--px': p.largeur } as React.CSSProperties}
    >
      <figure className="accroche-oeuvre">
        <div data-eclairage="halo" aria-hidden="true" className="accroche-halo" />
        {/* L'image mène aussi à l'œuvre ; le lien accessible est le titre.
            Le lien entoure exactement la photo : c'est le porteur de la
            lumière (data-porteur). */}
        <Link href={lien} tabIndex={-1} aria-hidden="true" className="block" data-porteur>
          <Photo
            oeuvre={o}
            decorative
            sizes={mise === 'duo' ? '(min-aspect-ratio: 5/4) 34vw, 90vw' : '(min-aspect-ratio: 5/4) 46vw, 90vw'}
            imgClassName="h-auto w-full"
          />
        </Link>
      </figure>

      <div data-eclairage="cartel" className="accroche-cartel">
        <h3 id={id} className="titre-oeuvre text-[clamp(1.35rem,1.7vw,1.6rem)]">
          <Link href={lien} className="transition-colors duration-500 hover:text-champagne">
            {o.titre}
          </Link>
        </h3>
        <p className="mt-3 text-sm text-pierre">
          {o.composition} · {dimensions(o.format)}
        </p>
        {editorial && (
          <p className="mt-7 max-w-[30rem] text-[1.25rem] leading-snug font-light text-ivoire/85 text-pretty">
            {o.description}
          </p>
        )}
        {/* Doublon visuel du titre, qui est le lien accessible : un seul arrêt
            de tabulation par œuvre. */}
        <p className="mt-4">
          <Link href={lien} className="lien text-sm" tabIndex={-1} aria-hidden="true">
            Voir l’œuvre <span aria-hidden="true">→</span>
          </Link>
        </p>
      </div>
    </article>
  );
}
