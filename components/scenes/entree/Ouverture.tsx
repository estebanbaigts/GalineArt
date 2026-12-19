import Link from 'next/link';
import { site } from '@/content/site';

/**
 * Ouverture : le nom seul, sans œuvre (demande de l'utilisateur, 18 décembre
 * 2026 : « pas de tableau au lancement »). GALINE au centre de la salle, la
 * signature et le sous-titre dessous, l'invitation en bas de l'écran.
 *
 * C'est aussi le rendu sans JavaScript, sans WebGL et avec « mouvement
 * réduit ». Les animations (le faisceau qui révèle le nom, puis le passage
 * vers la galerie) sont dans Entree.tsx.
 */
export function Ouverture() {
  return (
    <div className="ouverture">
      <div className="ouverture-centre" data-texte>
        {/* La lumière du projecteur (rendu CSS) : l'ovale sur le nom et le
            faisceau, placés d'après le nom quelle que soit la mise en page. */}
        <div data-intro="mur" aria-hidden="true" className="ouverture-mur" />
        <h1 id="titre-galine" data-intro="nom" className="ouverture-nom font-serif">
          {/* Le mot seul, mesuré par la scène 3D pour graver les mêmes lettres au même endroit. */}
          <span data-mot>GALINE</span>
        </h1>
        {/* Une phrase par ligne : la signature se lit comme deux vers. */}
        <p data-intro="texte" className="ouverture-signature font-serif">
          {site.signature.split(/(?<=\.) /).map((phrase) => (
            <span key={phrase} className="block">
              {phrase}
            </span>
          ))}
        </p>
        <p data-intro="texte" className="ouverture-sous">
          {site.sousTitre}
        </p>
      </div>

      {/* data-texte : s'efface pendant le passage vers la galerie ;
          data-intro : apparaît avec la lumière. Deux éléments, deux opacités. */}
      <p className="ouverture-entrer" data-texte>
        <span data-intro="texte" className="inline-block">
          <Link href="#galerie" className="lien rubrique !text-ivoire/80">
            Entrer dans la galerie <span aria-hidden="true">↓</span>
          </Link>
        </span>
      </p>
    </div>
  );
}
