import type { Metadata } from 'next';
import Link from 'next/link';
import { Photo } from '@/components/oeuvre/Photo';
import { matieres } from '@/content/artiste';
import { dimensions, oeuvreParSlug, oeuvres, type Format } from '@/content/oeuvres';
import { site } from '@/content/site';

export const metadata: Metadata = {
  title: 'Créations sur mesure',
  description: 'Une œuvre pensée pour votre espace. Créations sur mesure pour les projets d’architecture intérieure.',
  alternates: { canonical: '/sur-mesure/' },
};

/** Une œuvre sur le mur clair : à quoi ressemble l'or dans un intérieur lumineux. */
const OEUVRE = 'tondo-dore-aux-arcs-stries';

const publics = ['Architectes d’intérieur', 'Décorateurs', 'Professionnels de l’aménagement', 'Particuliers'];

function forme(f: Format) {
  if (f.type === 'tondo') return 'Tondo (cercle)';
  if (f.type === 'diptyque') return 'Diptyque';
  return f.hauteur === f.largeur ? 'Carré' : 'Rectangle';
}

/** Valeurs distinctes, dans l'ordre des œuvres. */
const distinct = (valeurs: string[]) => [...new Set(valeurs)];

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
 * (formats, formes, palettes, matières, compositions) : ce sont des repères
 * pour ouvrir la discussion, pas un catalogue de possibilités. Rien n'est
 * promis qui n'ait été confirmé avec l'artiste.
 */
export default function PageSurMesure() {
  const o = oeuvreParSlug(OEUVRE)!;
  const reperes: [string, string[]][] = [
    ['Formes', distinct(oeuvres.map((x) => forme(x.format)))],
    ['Palettes', distinct(oeuvres.map((x) => x.palette))],
    ['Matières', matieres.map((m) => m.nom)],
    ['Compositions', distinct(oeuvres.map((x) => x.composition))],
  ];

  return (
    <div className="mineral">
      <article aria-labelledby="titre-sur-mesure">
        <header className="mesure-entete">
          <div>
            <p className="rubrique">Créations sur mesure</p>
            <h1 id="titre-sur-mesure" className="mt-6 max-w-[14ch] font-serif text-[clamp(2.8rem,6vw,6rem)] leading-[1] font-light">
              Une œuvre pensée pour votre espace.
            </h1>
            <p className="mt-10 max-w-[44ch] text-[17px] leading-relaxed">
              {site.mentionSurMesure} {site.texteSurMesure}
            </p>
            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2" aria-label="Pour qui">
              {publics.map((p) => (
                <li key={p} className="rubrique">
                  {p}
                </li>
              ))}
            </ul>
          </div>
          <figure className="mesure-figure">
            <Photo oeuvre={o} priorite sizes="(min-width: 900px) 34vw, 80vw" imgClassName="h-auto w-full" />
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
            <h2 id="formats-titre" className="font-serif text-[clamp(2.2rem,3.6vw,3.4rem)] leading-none font-light">
              Les formats
            </h2>
            <p className="max-w-[42ch] text-sm">
              Ceux des {oeuvres.length} œuvres présentées sur ce site, dessinés à l’échelle les uns des autres.
            </p>
          </div>
          <ul className="formats" aria-label="Formats des œuvres présentées">
            {formats().map((f) => {
              const l = f.format.type === 'tondo' ? f.format.diametre : f.format.largeur;
              const h = f.format.type === 'tondo' ? f.format.diametre : f.format.hauteur;
              return (
                <li key={f.libelle} className="format">
                  <span
                    aria-hidden="true"
                    className={`format-trace ${f.format.type === 'tondo' ? 'rounded-full' : ''}`}
                    style={{ '--l': l, '--h': h } as React.CSSProperties}
                  />
                  <span className="mt-4 block text-sm">{f.libelle}</span>
                  <span className="block text-xs text-[var(--mineral-doux)]">
                    {f.nombre} {f.nombre > 1 ? 'œuvres' : 'œuvre'}
                  </span>
                </li>
              );
            })}
          </ul>
        </section>

        <section aria-labelledby="reperes-titre" className="mesure-section">
          <div className="mesure-section-tete">
            <h2 id="reperes-titre" className="font-serif text-[clamp(2.2rem,3.6vw,3.4rem)] leading-none font-light">
              Les repères
            </h2>
            <p className="max-w-[42ch] text-sm">
              Tirés des œuvres existantes. Les possibilités d’un projet — formats, matières, délais — se définissent
              avec l’artiste.
            </p>
          </div>
          <div className="reperes">
            {reperes.map(([titre, valeurs]) => (
              <div key={titre}>
                <h3 className="rubrique">{titre}</h3>
                <ul className="mt-5 grid gap-2 font-serif text-[1.35rem] leading-snug">
                  {valeurs.map((v) => (
                    <li key={v}>{v}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <section aria-labelledby="projet-titre" className="mesure-section mesure-fin">
          <h2 id="projet-titre" className="max-w-[18ch] font-serif text-[clamp(2.2rem,4vw,3.8rem)] leading-[1.05] font-light">
            Imaginons une œuvre pour votre espace.
          </h2>
          <p className="mt-10 flex flex-wrap gap-x-10 gap-y-3">
            <Link href="/contact/?objet=sur-mesure" className="lien">
              Décrire un projet de création sur mesure <span aria-hidden="true">→</span>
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
