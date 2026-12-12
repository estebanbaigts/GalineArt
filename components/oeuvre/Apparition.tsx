'use client';

import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { CLE_SENS, type Sens } from './NavigationClavier';

gsap.registerPlugin(useGSAP);

/** Sens du passage noté par NavigationClavier, lu une seule fois. */
function lireSens(): Sens | null {
  try {
    const [sens, heure] = (sessionStorage.getItem(CLE_SENS) ?? '').split(':');
    sessionStorage.removeItem(CLE_SENS);
    if (Date.now() - Number(heure) > 5000) return null;
    return sens === 'suivante' || sens === 'precedente' ? sens : null;
  } catch {
    return null;
  }
}

/**
 * Arrivée d'une œuvre : la lumière monte sur la photographie.
 * Un voile noir se lève (la photo n'est jamais filtrée) et l'œuvre recule
 * très légèrement, comme une caméra qui se pose. Venue d'une œuvre voisine,
 * la lumière entre du côté où l'on avance : par la droite vers la suivante,
 * par la gauche vers la précédente (le voile s'efface derrière un bord
 * doux qui traverse l'œuvre). Rien avec « mouvement réduit ».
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
        const voile = q('[data-voile]')[0] as HTMLElement | undefined;
        const sens = lireSens();
        if (voile && sens) {
          // Bord de lumière : de -45 % (voile entier) à 100 % (voile effacé).
          voile.dataset.sens = sens;
          gsap.fromTo(
            voile,
            { '--balayage': '-45%' },
            {
              '--balayage': '100%',
              duration: 1.5,
              ease: 'power1.inOut',
              onComplete: () => {
                voile.style.opacity = '0';
                delete voile.dataset.sens;
              },
            },
          );
        } else {
          gsap.fromTo(q('[data-voile]'), { opacity: 1 }, { opacity: 0, duration: 1.6, ease: 'power1.inOut' });
        }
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
        {/* Un peu plus grand que l'œuvre : au départ, la caméra l'agrandit de
            3,5 % ; un voile à sa taille laissait voir ses bords éclairés. */}
        <div
          data-voile
          aria-hidden="true"
          className={`pointer-events-none absolute -inset-[2%] bg-nuit opacity-0 ${rond ? 'rounded-full' : ''}`}
        />
      </div>
    </div>
  );
}
