'use client';

import { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { arrivee, photoDe, photoPrete, rendre } from '@/components/oeuvre/lumiere';

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * Les salles s'éclairent à l'approche du visiteur. L'œuvre attend éteinte
 * (sur un mur clair : sa silhouette sombre) ; son ombre se forme sur le mur,
 * la lumière traverse sa surface depuis le haut à gauche, la flaque de
 * lumière se pose sur le mur, puis le cartel paraît
 * (components/oeuvre/lumiere.ts). La photographie n'est jamais éclaircie et
 * finit intacte. Une seule fois par salle : on ne rallume pas une pièce
 * déjà visitée.
 *
 * Sans « mouvement réduit » uniquement ; les états de départ sont dans
 * globals.css (œuvres : bloc « Lumière des œuvres » ; halos et cartels :
 * états de départ de l'ouverture).
 */
export function Eclairage({ children }: { children: React.ReactNode }) {
  const racine = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        let vivant = true;
        const porteursTous: HTMLElement[] = [];
        gsap.utils.toArray<HTMLElement>('[data-salle]', racine.current).forEach((salle) => {
          const q = gsap.utils.selector(salle);
          const porteurs = q('[data-porteur]') as HTMLElement[];
          porteursTous.push(...porteurs);
          const tl = gsap.timeline({ paused: true });
          // Deux œuvres dans la salle (duo) : la seconde s'allume un peu après.
          porteurs.forEach((porteur, i) => tl.add(arrivee(porteur).paused(false), i * 0.35));
          tl.fromTo(q('[data-eclairage="halo"]'), { opacity: 0 }, { opacity: 1, duration: 1.8, ease: 'power1.inOut', stagger: 0.35 }, 0.15)
            .fromTo(q('[data-eclairage="cartel"]'), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 1, ease: 'power2.out', stagger: 0.35 }, 1);
          ScrollTrigger.create({
            trigger: salle,
            start: 'top 72%',
            once: true,
            // La lumière attend que les photographies soient là : sinon elle
            // traverserait une œuvre encore vide.
            onEnter: () => {
              void Promise.all(porteurs.map((p) => photoPrete(photoDe(p)))).then(() => {
                if (vivant) tl.play();
              });
            },
          });
        });
        // « Mouvement réduit » activé en cours de route, ou départ de la page :
        // les œuvres sont rendues telles quelles.
        return () => {
          vivant = false;
          porteursTous.forEach(rendre);
        };
      });
      return () => mm.revert();
    },
    { scope: racine },
  );

  return <div ref={racine}>{children}</div>;
}
