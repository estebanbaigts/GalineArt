import { dimensions, type Oeuvre } from '@/content/oeuvres';
import { site } from '@/content/site';

/**
 * Cartel d'une œuvre, comme dans une exposition : titre, artiste, puis les
 * caractéristiques de la fiche. `complet` ajoute la description et les
 * mentions (page de l'œuvre) ; sinon, version courte pour une salle.
 */
export function Cartel({
  oeuvre,
  complet = false,
  titre: Titre = 'h2',
  id,
}: {
  oeuvre: Oeuvre;
  complet?: boolean;
  titre?: 'h1' | 'h2' | 'h3';
  id?: string;
}) {
  const f = oeuvre.format;
  const lignes: [string, string][] = complet
    ? [
        ['Présentation', oeuvre.presentation],
        ['Composition', oeuvre.composition],
        ['Palette', oeuvre.palette],
        [f.type === 'tondo' ? 'Diamètre' : 'Dimensions', f.type === 'tondo' ? `${f.diametre} cm` : `${f.hauteur} × ${f.largeur} cm`],
        ['Matériaux', oeuvre.materiaux],
      ]
    : [];

  return (
    <div>
      <p className="rubrique tabular-nums">
        N° {String(oeuvre.numero).padStart(2, '0')}
      </p>
      <Titre id={id} className={`titre-oeuvre mt-3 ${complet ? 'text-[clamp(2.6rem,4.6vw,4.4rem)]' : 'text-[clamp(1.9rem,2.6vw,2.6rem)]'}`}>
        {oeuvre.titre}
      </Titre>
      <p className="mt-2 text-sm text-pierre">{site.signatureArtiste}</p>

      {complet ? (
        <>
          <p className="mt-8 max-w-[34rem] font-serif text-[1.35rem] leading-snug text-ivoire/90 text-pretty">
            {oeuvre.description}
          </p>
          <dl className="mt-10 grid max-w-[34rem] grid-cols-[8.5rem_1fr] gap-x-6 gap-y-3 border-t border-trait pt-6 text-sm">
            {lignes.map(([terme, valeur]) => (
              <div key={terme} className="contents">
                <dt className="text-pierre">{terme}</dt>
                <dd className="text-ivoire/90">{valeur}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-8 max-w-[34rem] border-t border-trait pt-6 text-sm text-pierre">
            {site.mentionTarif}.
            <br />
            {site.mentionCertificat}
          </p>
        </>
      ) : (
        <p className="mt-5 text-sm text-pierre">
          {oeuvre.composition} · {dimensions(f)}
        </p>
      )}
    </div>
  );
}
