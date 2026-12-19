import { Coordonnees } from '@/components/site/Coordonnees';
import { site } from '@/content/site';

/**
 * Pied de page : une ligne discrète, « Galine Art » et les coordonnées.
 * À la demande de l'utilisateur (19 décembre 2026) : plus de liens vers les
 * rubriques (« les boutons du site » ; la navigation, en haut, suffit), et
 * le nom de l'artiste n'apparaît que dans « Qui suis-je ? ».
 */
export function Pied() {
  return (
    <footer className="pied border-t border-trait">
      <div className="mx-auto flex max-w-[1480px] flex-wrap items-baseline justify-between gap-x-8 gap-y-3 px-5 py-8 text-sm text-pierre sm:px-8">
        <p>{site.nomCourt}</p>
        <Coordonnees enLigne />
      </div>
    </footer>
  );
}
