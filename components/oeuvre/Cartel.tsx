import { dimensions, type Oeuvre } from '@/content/oeuvres';
import { site } from '@/content/site';

/**
 * Cartel court d'une œuvre, comme à côté d'une œuvre accrochée : numéro,
 * titre, artiste, composition et dimensions. La notice complète est sur la
 * page de l'œuvre.
 */
export function Cartel({ oeuvre, titre: Titre = 'h2' }: { oeuvre: Oeuvre; titre?: 'h2' | 'h3' }) {
  return (
    <div>
      <p className="rubrique tabular-nums">N° {String(oeuvre.numero).padStart(2, '0')}</p>
      <Titre className="titre-oeuvre mt-3 text-[clamp(1.9rem,2.6vw,2.6rem)]">{oeuvre.titre}</Titre>
      <p className="mt-2 text-sm text-pierre">{site.signatureArtiste}</p>
      <p className="mt-5 text-sm text-pierre">
        {oeuvre.composition} · {dimensions(oeuvre.format)}
      </p>
    </div>
  );
}
