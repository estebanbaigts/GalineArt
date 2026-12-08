'use client';

import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(useGSAP);

/**
 * Arrivée d'une œuvre : la lumière monte sur la photographie.
 * Un voile noir se lève (la photo n'est jamais filtrée) et l'œuvre recule
 * très légèrement, comme une caméra qui se pose. Rien avec « mouvement
 * réduit ».
 */
export function Apparition({
  children,
  rond,
  className,
}: {
  children: React.ReactNode;
  rond: boolean;
  className?: string;
}) {
  const racine = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      (window as unknown as { __galine?: boolean }).__galine = true;
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const q = gsap.utils.selector(racine);
        gsap.fromTo(q('[data-voile]'), { opacity: 1 }, { opacity: 0, duration: 1.6, ease: 'power1.inOut' });
        gsap.fromTo(q('[data-camera]'), { scale: 1.035 }, { scale: 1, duration: 2.4, ease: 'power2.out' });
      });
      return () => mm.revert();
    },
    { scope: racine },
  );

  return (
    <div ref={racine} className={className}>
      <div className="relative">
        <div data-camera>{children}</div>
        <div
          data-voile
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 bg-nuit opacity-0 ${rond ? 'rounded-full' : ''}`}
        />
      </div>
    </div>
  );
}
