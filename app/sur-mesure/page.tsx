import type { Metadata } from 'next';
import Link from 'next/link';
import { Apparition } from '@/components/oeuvre/Apparition';
import { Photo } from '@/components/oeuvre/Photo';
import { dimensions, oeuvreParSlug, oeuvres, type Format } from '@/content/oeuvres';
import { site } from '@/content/site';

export const metadata: Metadata = {
  title: 'Créations sur mesure',
  description: 'Une œuvre pensée pour votre espace. Créations sur mesure pour les projets d’architecture intérieure.',
  alternates: { canonical: '/sur-mesure/' },
};

/** Une œuvre sur le mur clair : à quoi ressemble l'or dans un intérieur lumineux. */
const OEUVRE = 'tondo-dore-aux-arcs-stries';

/** Intervalle dessiné entre les deux toiles d'un diptyque (dessin seulement : les fiches ne le donnent pas). */
const INTERVALLE_DIPTYQUE = 6;

/** Formats distincts des œuvres présentées, avec le nombre d'œuvres de chacun. */
function formats() {
  const parCle = new Map<string, { format: Format; nombre: number }>();
  for (const o of oeuvres) {
    const cle = dimensions(o.format);
    const f = parCle.get(cle);
    if (f) f.nombre += 1;
    else parCle.set(cle, { format: o.format, nombre: 1 });
  }
  return [...parCle.entries()].map(([libelle, v]) => ({ libelle, ...v }));
}

/**
 * Créations sur mesure. Ce que la page montre vient des œuvres existantes
 * (les formats) : des repères pour ouvrir la discussion, pas un catalogue
 * de possibilités. Rien n'est promis qui n'ait été confirmé avec l'artiste.
 *
 * Allégée le 19 décembre 2026 (« trop rempli d'infos ») : plus de liste
 * des publics (un seul lien vers le formulaire), plus de « repères »
 * (formes, palettes, matières, compositions), titres plus petits.
 */
export default function PageSurMesure() {
  const o = oeuvreParSlug(OEUVRE)!;

  return (
    <div className="mineral">
      <article aria-labelledby="titre-sur-mesure">
        <header className="mesure-entete">
          <div>
            <p className="rubrique">Créations sur mesure</p>
            <h1 id="titre-sur-mesure" className="mt-5 max-w-[18ch] font-serif text-[clamp(2rem,3vw,2.75rem)] leading-[1.1]">
              Une œuvre pensée pour votre espace.
            </h1>
            <p className="mt-8 max-w-[42ch] leading-relaxed">{site.texteSurMesure}</p>
            <p className="mt-10 flex flex-wrap gap-x-10 gap-y-3">
              <Link href="/contact/?objet=sur-mesure" className="lien">
                Décrire votre projet <span aria-hidden="true">→</span>
              </Link>
              <Link href="/architecture/" className="lien">
                Voir une œuvre sur votre mur <span aria-hidden="true">→</span>
              </Link>
            </p>
          </div>
          <figure className="mesure-figure">
            <Apparition>
              <Photo oeuvre={o} priorite sizes="(min-width: 900px) 34vw, 80vw" imgClassName="h-auto w-full" />
            </Apparition>
            <figcaption className="mt-5 text-sm">
              <Link href={`/oeuvres/${o.slug}/`} className="lien">
                <span className="titre-oeuvre text-base">{o.titre}</span>
                <span className="text-[var(--mineral-doux)]">{dimensions(o.format)}</span>
              </Link>
            </figcaption>
          </figure>
        </header>

        <section aria-labelledby="formats-titre" className="mesure-section">
          <div className="mesure-section-tete">
            <h2 id="formats-titre" className="font-serif text-[clamp(1.5rem,2vw,1.9rem)] leading-none">
              Les formats
            </h2>
            <p className="max-w-[42ch] text-sm">Ceux des œuvres présentées, à l’échelle les uns des autres.</p>
          </div>
          <ul className="formats" aria-label="Formats des œuvres présentées">
            {formats().map((f) => {
              const l = f.format.type === 'tondo' ? f.format.diametre : f.format.largeur;
              const h = f.format.type === 'tondo' ? f.format.diametre : f.format.hauteur;
              const toiles = f.format.type === 'diptyque' ? 2 : 1;
              return (
                <li key={f.libelle} className="format">
                  <span
                    aria-hidden="true"
                    className="format-toiles"
                    style={{ '--intervalle': INTERVALLE_DIPTYQUE } as React.CSSProperties}
                  >
                    {Array.from({ length: toiles }, (_, i) => (
                      <span
                        key={i}
                        className={`format-trace ${f.format.type === 'tondo' ? 'rounded-full' : ''}`}
                        style={{ '--l': l, '--h': h } as React.CSSProperties}
                      />
                    ))}
                  </span>
                  <span className="mt-4 block text-sm">
                    {toiles > 1 && 'Diptyque, '}
                    {f.libelle}
                  </span>
                  <span className="block text-xs text-[var(--mineral-doux)]">
                    {f.nombre} {f.nombre > 1 ? 'œuvres' : 'œuvre'}
                  </span>
                </li>
              );
            })}
          </ul>
        </section>

        <section aria-labelledby="projet-titre" className="mesure-section mesure-fin">
          <h2 id="projet-titre" className="font-serif text-[clamp(1.5rem,2vw,1.9rem)] leading-tight">
            Votre projet
          </h2>
          <p className="mt-8 flex flex-wrap gap-x-10 gap-y-3">
            <Link href="/contact/?objet=sur-mesure" className="lien">
              Une création sur mesure <span aria-hidden="true">→</span>
            </Link>
            <Link href="/contact/?objet=architecture" className="lien">
              Un projet d’architecture intérieure <span aria-hidden="true">→</span>
            </Link>
          </p>
        </section>
      </article>
    </div>
  );
}
