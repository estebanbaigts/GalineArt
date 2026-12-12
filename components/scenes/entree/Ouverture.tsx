import Link from 'next/link';
import { Cartel } from '@/components/oeuvre/Cartel';
import { Photo } from '@/components/oeuvre/Photo';
import type { Oeuvre } from '@/content/oeuvres';
import { site } from '@/content/site';

/**
 * Ouverture « La cimaise » : la composition au repos de la scène 01.
 *
 * L'œuvre seule au centre du mur, le nom dans la marge gauche, le cartel à
 * droite, l'invitation sous l'œuvre. C'est aussi le rendu sans JavaScript,
 * sans WebGL et avec « mouvement réduit ». Les animations (lumière, caméra,
 * passage vers la matière) sont dans Entree.tsx ; la photographie reste
 * dans la page pour les lecteurs d'écran et le référencement, même quand la
 * scène 3D la dessine.
 */
export function Ouverture({ oeuvre }: { oeuvre: Oeuvre }) {
  const rond = oeuvre.format.type === 'tondo';

  return (
    <div className="ouverture">
      {/* Halo sur le mur (rendu CSS) : la lumière qui déborde de l'œuvre, rien de plus. */}
      <div data-intro="mur" aria-hidden="true" className="ouverture-mur pointer-events-none absolute inset-0" />

      <div className="cimaise relative">
        <figure className="cimaise-oeuvre relative" data-figure>
          <div data-intro="camera">
            <div data-faisceau>
              <Photo
                oeuvre={oeuvre}
                sizes="(min-aspect-ratio: 5/4) min(72svh, 40vw), min(86vw, 54svh)"
                priorite
                imgClassName="h-auto w-full"
              />
            </div>
          </div>
          <div
            data-penombre
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 bg-nuit opacity-0 ${rond ? 'rounded-full' : ''}`}
          />
        </figure>

        <div className="cimaise-nom" data-texte>
          <h1
            id="titre-galine"
            data-intro="nom"
            className="-ml-[0.05em] font-serif leading-[0.9] font-light tracking-[0.16em] whitespace-nowrap"
          >
            GALINE
          </h1>
          {/* Une phrase par ligne : la signature se lit comme deux vers. */}
          <p data-intro="texte" className="cimaise-signature mt-[0.9em] font-serif leading-snug text-ivoire/90 italic">
            {site.signature.split(/(?<=\.) /).map((phrase) => (
              <span key={phrase} className="block">
                {phrase}
              </span>
            ))}
          </p>
          <p data-intro="texte" className="mt-4 max-w-[30ch] text-[14px] leading-relaxed text-pierre">
            {site.sousTitre}
          </p>
        </div>

        {/* data-texte : s'efface quand on s'approche de la matière ;
            data-intro : apparaît avec la lumière. Deux éléments, deux opacités. */}
        <div className="cimaise-cartel" data-texte>
          <div data-intro="texte">
            <Cartel oeuvre={oeuvre} titre="h2" />
            <p className="mt-3">
              <Link href={`/oeuvres/${oeuvre.slug}/`} className="lien text-sm">
                Voir l’œuvre <span aria-hidden="true">→</span>
              </Link>
            </p>
          </div>
        </div>

        <p className="cimaise-entrer" data-texte>
          <span data-intro="texte" className="inline-block">
            <Link href="#matiere" className="lien rubrique !text-ivoire/80">
              Approcher la matière <span aria-hidden="true">↓</span>
            </Link>
          </span>
        </p>
      </div>
    </div>
  );
}
