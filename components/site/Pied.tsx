import { Coordonnees } from '@/components/site/Coordonnees';
import { site } from '@/content/site';

/**
 * Pied de page : une ligne discrète, le nom de l'artiste et ses
 * coordonnées. Plus de liens vers les rubriques (« les boutons du site »,
 * retirés à la demande de l'utilisateur le 19 décembre 2026) : la
 * navigation, en haut, suffit.
 */
export function Pied() {
  return (
    <footer className="pied border-t border-trait">
      <div className="mx-auto flex max-w-[1480px] flex-wrap items-baseline justify-between gap-x-8 gap-y-3 px-5 py-8 text-sm text-pierre sm:px-8">
        <p>
          {site.artiste} — {site.signatureArtiste}
        </p>
        <Coordonnees enLigne />
      </div>
    </footer>
  );
}
