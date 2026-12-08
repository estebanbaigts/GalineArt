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
/** La transition épinglée vers la première salle demande un écran large. */
const SALLE = '(prefers-reduced-motion: no-preference) and (min-width: 900px) and (min-height: 560px)';

/**
 * Ouverture du site.
 *
 * 1. Introduction (≈ 3,5 s, interrompue au premier geste) : l'obscurité, une
 *    fente de lumière verticale qui s'ouvre sur la vraie photographie de
 *    « L'origine du cercle », puis le nom, la signature et l'invitation.
 * 2. Au défilement (écran large) : le texte s'efface, l'œuvre glisse au
 *    centre et son cartel apparaît. L'ouverture devient la première salle.
 *
 * La lumière est un voile noir qui se lève : la photographie elle-même n'est
 * jamais filtrée. Avec « mouvement réduit », tout est visible d'emblée.
 */
export function Ouverture({ oeuvre }: { oeuvre: Oeuvre }) {
  const racine = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      (window as unknown as { __galine?: boolean }).__galine = true;
      const q = gsap.utils.selector(racine);
      const mm = gsap.matchMedia();

      mm.add(MOUVEMENT, () => {
        const intro = gsap.timeline({ defaults: { ease: 'power2.out' } });
        intro
          // La fente : une ligne verticale qui naît au centre de la bande d'or…
          .fromTo(q('[data-intro="fente"]'), { clipPath: 'inset(50% 45% 50% 51%)' }, { clipPath: 'inset(0% 45% 0% 51%)', duration: 1.1, ease: 'power3.inOut' }, 0.25)
          .fromTo(q('[data-intro="voile"]'), { opacity: 1 }, { opacity: 0.55, duration: 1.1 }, 0.25)
          // …puis s'ouvre sur toute l'œuvre pendant que la lumière monte.
          .to(q('[data-intro="fente"]'), { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.5, ease: 'power3.inOut' }, 1.35)
          .to(q('[data-intro="voile"]'), { opacity: 0, duration: 1.8, ease: 'power1.inOut' }, 1.35)
          // Mouvement lent de caméra : un très léger recul, sans déformation.
          .fromTo(q('[data-intro="camera"]'), { scale: 1.06 }, { scale: 1, duration: 5, ease: 'power2.out' }, 0)
          // Le nom, lettre par lettre.
          .fromTo(q('[data-lettre]'), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 1.1, stagger: 0.07 }, 1.5)
          .fromTo(q('[data-intro="texte"]'), { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 1, stagger: 0.18 }, 2.3);

        // Le visiteur ne doit jamais attendre : le premier geste termine l'intro.
        const finir = () => intro.progress(1);
        const evenements = ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const;
        evenements.forEach((e) => window.addEventListener(e, finir, { once: true, passive: true }));
        return () => evenements.forEach((e) => window.removeEventListener(e, finir));
      });

      mm.add(SALLE, () => {
        const figure = q('[data-salle="figure"]')[0] as HTMLElement;
        // Décalage horizontal qui amène le centre de l'œuvre au centre de l'écran.
        const versCentre = () => {
          const r = figure.getBoundingClientRect();
          const actuel = Number(gsap.getProperty(figure, 'x')) || 0;
          return window.innerWidth / 2 - (r.left - actuel + r.width / 2);
        };
        gsap
          .timeline({
            scrollTrigger: {
              trigger: racine.current,
              start: 'top top',
              end: '+=90%',
              pin: true,
              scrub: 0.8,
              invalidateOnRefresh: true,
            },
          })
          .to(q('[data-salle="texte"]'), { opacity: 0, y: -40, duration: 0.45, ease: 'power1.in' }, 0)
          .to(figure, { x: versCentre, duration: 1, ease: 'power2.inOut' }, 0)
          .fromTo(q('[data-salle="cartel"]'), { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.4, ease: 'power1.out' }, 0.6);
      });

      return () => mm.revert();
    },
    { scope: racine },
  );

  // « Entrer dans la galerie » : avec la salle épinglée, on va à la fin de la
  // transition ; sinon le lien d'ancre suffit.
  const entrer = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const st = ScrollTrigger.getAll().find((t) => t.trigger === racine.current && t.pin);
    if (!st) return;
    e.preventDefault();
    const reduit = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: st.end, behavior: reduit ? 'auto' : 'smooth' });
  };

  const lettres = 'GALINE'.split('');

  return (
    <section
      ref={racine}
      id="accueil"
      aria-labelledby="titre-galine"
      className="ouverture relative flex min-h-[100svh] items-center overflow-hidden"
    >
      {/* --tondo : diamètre de l'œuvre, partagé avec le placement du cartel (globals.css). */}
      <div className="relative mx-auto grid w-full max-w-[1480px] items-center gap-8 px-5 pt-20 pb-16 [--tondo:min(78vw,42svh)] sm:px-8 min-[900px]:grid-cols-[minmax(0,1fr)_auto] min-[900px]:gap-x-16 min-[900px]:gap-y-10 min-[900px]:pt-24 min-[900px]:[--tondo:min(42vw,66svh)]">
        {/* Mobile : l'œuvre d'abord, pour que la lumière se lève sous les yeux
            du visiteur ; écran large : le texte à gauche, l'œuvre à droite. */}
        <div data-salle="texte" className="order-2 min-[900px]:order-1">
          <p data-intro="texte" className="rubrique">Galine Art Concept</p>
          <h1
            id="titre-galine"
            aria-label="Galine"
            className="mt-4 -ml-[0.04em] font-serif text-[clamp(3.4rem,15vw,5.5rem)] leading-[0.86] font-light tracking-[0.14em] whitespace-nowrap min-[900px]:mt-5 min-[900px]:text-[clamp(4.5rem,7.2vw,8.5rem)]"
          >
            {lettres.map((l, i) => (
              <span key={i} data-lettre aria-hidden="true" className="inline-block">
                {l}
              </span>
            ))}
          </h1>
          {/* Une phrase par ligne : la signature se lit comme deux vers. */}
          <p data-intro="texte" className="mt-6 font-serif text-[clamp(1.35rem,2.2vw,2.1rem)] leading-snug text-ivoire/90 italic min-[900px]:mt-8">
            {site.signature.split(/(?<=\.) /).map((phrase) => (
              <span key={phrase} className="block">
                {phrase}
              </span>
            ))}
          </p>
          <p data-intro="texte" className="mt-4 max-w-[42ch] text-[15px] text-pierre min-[900px]:mt-5">
            {site.sousTitre}
          </p>
          <p data-intro="texte" className="mt-6 min-[900px]:mt-10">
            <Link href="#galerie" onClick={entrer} className="lien rubrique !text-ivoire">
              Entrer dans la galerie
              <span aria-hidden="true">↓</span>
            </Link>
          </p>
        </div>

        <figure data-salle="figure" className="relative order-1 mx-auto w-(--tondo) min-[900px]:order-2">
          <div data-intro="fente" className="relative">
            <div data-intro="camera" className="will-change-transform">
              <Photo oeuvre={oeuvre} sizes="(min-width: 900px) min(42vw, 66svh), min(78vw, 42svh)" priorite imgClassName="h-auto w-full" />
            </div>
            <div data-intro="voile" aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-full bg-nuit opacity-0" />
          </div>
        </figure>

        {/* Cartel de la première salle. Écran large avec animation : il attend
            à droite de l'œuvre, qui glisse au centre (voir globals.css). */}
        <div data-salle="cartel" className="order-3 mt-4 min-[900px]:col-start-2 min-[900px]:mt-0">
          <Cartel oeuvre={oeuvre} titre="h2" />
          <p className="mt-6">
            <Link href={`/oeuvres/${oeuvre.slug}/`} className="lien text-sm">
              Voir l’œuvre <span aria-hidden="true">→</span>
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}
