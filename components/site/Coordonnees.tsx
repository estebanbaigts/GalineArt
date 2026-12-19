import { site } from '@/content/site';

/**
 * Téléphone et Instagram de l'artiste, tels qu'ils figurent au pied de ses
 * fiches. L'adresse e-mail ne s'affiche que lorsqu'elle est confirmée.
 */
export function Coordonnees({ className = '', enLigne }: { className?: string; enLigne?: boolean }) {
  return (
    <ul className={`${enLigne ? 'flex flex-wrap gap-x-6 gap-y-1' : 'grid gap-1'} ${className}`}>
      <li>
        <a href={site.telephone.lien} className="lien">
          <span className="sr-only">Téléphone : </span>
          {site.telephone.affiche}
        </a>
      </li>
      <li>
        <a href={site.instagram.lien} className="lien" rel="noopener" target="_blank">
          <span className="sr-only">Instagram : </span>
          {site.instagram.compte}
          <span className="sr-only"> (nouvel onglet)</span>
        </a>
      </li>
      {site.contactEmail && (
        <li>
          <a href={`mailto:${site.contactEmail}`} className="lien">
            {site.contactEmail}
          </a>
        </li>
      )}
    </ul>
  );
}
