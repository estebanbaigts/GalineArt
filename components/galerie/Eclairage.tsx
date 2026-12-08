'use client';

import { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * Les salles s'éclairent à l'approche du visiteur : le voile noir posé sur
 * l'œuvre se lève (la photographie n'est jamais filtrée), le halo se pose
 * sur le mur, puis le cartel apparaît. Une seule fois par salle : on ne
 * rallume pas une pièce déjà visitée.
 *
 * Sans « mouvement réduit » uniquement ; les états de départ sont dans
 * globals.css (bloc Galerie).
 */
export function Eclairage({ children }: { children: React.ReactNode }) {
  const racine = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.utils.toArray<HTMLElement>('[data-salle]', racine.current).forEach((salle) => {
          const q = gsap.utils.selector(salle);
          gsap
            .timeline({ scrollTrigger: { trigger: salle, start: 'top 72%', once: true } })
            .fromTo(q('[data-eclairage="voile"]'), { opacity: 1 }, { opacity: 0, duration: 1.6, ease: 'power1.inOut', stagger: 0.35 }, 0)
            .fromTo(q('[data-eclairage="halo"]'), { opacity: 0 }, { opacity: 1, duration: 1.8, ease: 'power1.inOut', stagger: 0.35 }, 0.1)
            .fromTo(q('[data-eclairage="cartel"]'), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 1, ease: 'power2.out', stagger: 0.35 }, 0.7);
        });
      });
      return () => mm.revert();
    },
    { scope: racine },
  );

  return <div ref={racine}>{children}</div>;
}
