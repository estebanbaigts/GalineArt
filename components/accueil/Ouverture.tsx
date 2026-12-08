'use client';

import { useRef } from 'react';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { Cartel } from '@/components/oeuvre/Cartel';
import { Photo } from '@/components/oeuvre/Photo';
import type { Oeuvre } from '@/content/oeuvres';
import { site } from '@/content/site';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const MOUVEMENT = '(prefers-reduced-motion: no-preference)';

/** Faisceau entièrement ouvert : le masque couvre toute l'œuvre (voir globals.css). */
const OUVERT = '170%';

/**
 * Ouverture « La cimaise » : on entre dans la salle.
 *
 * L'œuvre est seule au centre du mur. Un faisceau venu d'en haut s'élargit
 * sur elle et la révèle (≈ 2,2 s) ; un halo à peine perceptible se pose sur le
 * mur. Puis, comme sur la cimaise d'une exposition, le nom à gauche et le
 * cartel de l'œuvre à droite. Au défilement, la lumière baisse derrière le
 * visiteur qui avance vers la galerie.
 *
 * Le faisceau est un masque : dans la zone éclairée, la photographie est
 * affichée telle quelle ; hors de la zone, elle est cachée par l'obscurité.
 * Aucune couleur n'est ajoutée à l'œuvre. Une fois ouvert, le masque est
 * retiré : l'œuvre reste intacte. Avec « mouvement réduit » ou sans
 * JavaScript, tout est visible d'emblée.
 */
export function Ouverture({ oeuvre }: { oeuvre: Oeuvre }) {
  const racine = useRef<HTMLElement>(null);
  const rond = oeuvre.format.type === 'tondo';

  useGSAP(
    () => {
      (window as unknown as { __galine?: boolean }).__galine = true;
      const q = gsap.utils.selector(racine);
      const faisceau = q('[data-faisceau]')[0] as HTMLElement;
      const mm = gsap.matchMedia();

      mm.add(MOUVEMENT, () => {
        // Le masque n'a plus de raison d'être une fois la lumière posée.
        const retirerMasque = () => gsap.set(faisceau, { maskImage: 'none', webkitMaskImage: 'none' });

        const intro = gsap.timeline({ defaults: { ease: 'power2.out' }, onComplete: retirerMasque });
        intro
          .fromTo(faisceau, { '--faisceau': '0%' }, { '--faisceau': OUVERT, duration: 2.2, ease: 'power2.inOut' }, 0.2)
          .fromTo(q('[data-intro="mur"]'), { opacity: 0 }, { opacity: 1, duration: 2, ease: 'power1.inOut' }, 0.3)
          .fromTo(q('[data-intro="camera"]'), { scale: 1.025 }, { scale: 1, duration: 2.8, ease: 'power2.out' }, 0)
          .fromTo(q('[data-intro="nom"]'), { opacity: 0 }, { opacity: 1, duration: 1.2 }, 1.1)
          .fromTo(q('[data-intro="texte"]'), { opacity: 0 }, { opacity: 1, duration: 1, stagger: 0.2 }, 1.5);

        // Le visiteur n'attend jamais : le premier geste pose la lumière.
        const finir = () => intro.progress(1);
        const evenements = ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const;
        evenements.forEach((e) => window.addEventListener(e, finir, { once: true, passive: true }));

        // En quittant la salle, la lumière baisse : la pénombre gagne l'œuvre et le mur.
        gsap
          .timeline({
            scrollTrigger: { trigger: racine.current, start: 'top top', end: 'bottom top', scrub: 0.6 },
          })
          .to(q('[data-penombre]'), { opacity: 0.7, ease: 'none' }, 0)
          .to(q('[data-intro="mur"]'), { opacity: 0, ease: 'none' }, 0);

        return () => {
          evenements.forEach((e) => window.removeEventListener(e, finir));
          gsap.set(faisceau, { clearProps: 'maskImage,webkitMaskImage,--faisceau' });
        };
      });

      return () => mm.revert();
    },
    { scope: racine },
  );

  return (
    <section ref={racine} id="accueil" aria-labelledby="titre-galine" className="ouverture relative overflow-hidden">
      {/* Halo sur le mur : la lumière qui déborde de l'œuvre, rien de plus. */}
      <div data-intro="mur" aria-hidden="true" className="ouverture-mur pointer-events-none absolute inset-0" />

      <div className="cimaise relative">
        <figure className="cimaise-oeuvre relative">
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

        <div className="cimaise-nom">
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

        <div data-intro="texte" className="cimaise-cartel">
          <Cartel oeuvre={oeuvre} titre="h2" />
          <p className="mt-3">
            <Link href={`/oeuvres/${oeuvre.slug}/`} className="lien text-sm">
              Voir l’œuvre <span aria-hidden="true">→</span>
            </Link>
          </p>
        </div>

        <p data-intro="texte" className="cimaise-entrer">
          <Link href="#galerie" className="lien rubrique !text-ivoire/80">
            Entrer dans la galerie <span aria-hidden="true">↓</span>
          </Link>
        </p>
      </div>
    </section>
  );
}
