'use client';

import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { arrivee, photoDe, photoPrete, rendre, type Source } from './lumiere';
import { CLE_SENS, type Sens } from './NavigationClavier';

gsap.registerPlugin(useGSAP, ScrollTrigger);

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
 * Arrivée d'une œuvre sur sa page : la matière prend forme, la lumière lui
 * donne vie (components/oeuvre/lumiere.ts). L'œuvre est là, éteinte ; sur
 * un mur clair, son ombre se forme sur le mur ; puis la lumière traverse sa
 * surface et se pose sur le mur autour d'elle. La lumière vient d'en haut à
 * gauche, ou, venue d'une œuvre voisine, du côté où l'on avance : par la
 * droite vers la suivante, par la gauche vers la précédente. L'œuvre recule
 * très légèrement, comme une caméra qui se pose (--echelle-arrivee, dont
 * l'état de départ est dans globals.css). La photographie n'est jamais
 * éclaircie et finit intacte. Rien avec « mouvement réduit ».
 *
 * `quandVisible` : pour une œuvre plus bas dans la page, l'arrivée attend
 * qu'elle approche du milieu de l'écran (une seule fois).
 */
export function Apparition({ children, className, quandVisible }: { children: React.ReactNode; className?: string; quandVisible?: boolean }) {
  const racine = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      (window as unknown as { __galine?: boolean }).__galine = true;
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const q = gsap.utils.selector(racine);
        const porteur = q('[data-porteur]')[0] as HTMLElement | undefined;
        if (!porteur) return;
        const sens = lireSens();
        const source: Source = sens === 'suivante' ? 'droite' : sens === 'precedente' ? 'gauche' : 'haut-gauche';
        let vivant = true;

        const tl = gsap.timeline({ paused: true });
        tl.add(arrivee(porteur, { source }).paused(false), 0)
          .fromTo(q('[data-halo]'), { opacity: 0 }, { opacity: 1, duration: 1.8, ease: 'power1.inOut' }, 0.2)
          .fromTo(
            porteur,
            { '--echelle-arrivee': 1.035 },
            {
              '--echelle-arrivee': 1,
              duration: 2.4,
              ease: 'power2.out',
              onComplete: () => porteur.style.removeProperty('--echelle-arrivee'),
            },
            0,
          );
        const jouer = () =>
          void photoPrete(photoDe(porteur)).then(() => {
            if (vivant) tl.play();
          });
        if (quandVisible) ScrollTrigger.create({ trigger: porteur, start: 'top 78%', once: true, onEnter: jouer });
        else jouer();

        return () => {
          vivant = false;
          rendre(porteur);
        };
      });
      return () => mm.revert();
    },
    { scope: racine },
  );

  return (
    <div ref={racine} className={className}>
      <div className="oeuvre-salle">
        <div data-halo aria-hidden="true" className="oeuvre-halo" />
        {/* Le porteur entoure exactement la photographie (largeur ajustée à
            son contenu) : la copie de lumière s'y pose au pixel près. */}
        <div data-porteur className="w-fit max-w-full">
          {children}
        </div>
      </div>
    </div>
  );
}
