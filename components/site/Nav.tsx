'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { site } from '@/content/site';

type Rubrique = { href: string; label: string; cle: Cle };
type Cle = 'accueil' | 'galerie' | 'architecture' | 'qui-suis-je' | 'sur-mesure' | 'contact';

const rubriques: Rubrique[] = [
  { href: '/', label: 'Accueil', cle: 'accueil' },
  { href: '/#galerie', label: 'Galerie', cle: 'galerie' },
  { href: '/architecture/', label: 'Architecture', cle: 'architecture' },
  { href: '/qui-suis-je/', label: 'Qui suis-je\u00a0?', cle: 'qui-suis-je' },
  { href: '/sur-mesure/', label: 'Sur mesure', cle: 'sur-mesure' },
  { href: '/contact/', label: 'Contact', cle: 'contact' },
];

/**
 * Vrai quand la navigation passe au-dessus d'une zone au fond clair
 * ([data-fond="clair"] : séquence claire de la galerie, page d'une toile
 * noire), au milieu de son fondu s'il y en a un (data-fondu, en svh).
 */
function useSousClair(chemin: string) {
  const [clair, setClair] = useState(false);

  useEffect(() => {
    const zones = [...document.querySelectorAll<HTMLElement>('[data-fond="clair"]')];
    let raf = 0;
    const mesurer = () => {
      raf = 0;
      const ligne = 32; // milieu de la barre de navigation
      setClair(zones.some((z) => {
        const fondu = (window.innerHeight * Number(z.dataset.fondu ?? 0)) / 100;
        const r = z.getBoundingClientRect();
        return r.top + fondu < ligne && r.bottom - fondu > ligne;
      }));
    };
    const demander = () => {
      if (!raf) raf = requestAnimationFrame(mesurer);
    };
    mesurer();
    window.addEventListener('scroll', demander, { passive: true });
    window.addEventListener('resize', demander);
    return () => {
      window.removeEventListener('scroll', demander);
      window.removeEventListener('resize', demander);
      cancelAnimationFrame(raf);
    };
  }, [chemin]);

  return clair;
}

/** Rubrique de la page affichée ; sur l'accueil, « galerie » dès que la galerie occupe l'écran. */
function useRubrique(): Cle {
  const chemin = (usePathname() ?? '/').replace(/\/$/, '') || '/';
  const [dansGalerie, setDansGalerie] = useState(false);

  useEffect(() => {
    if (chemin !== '/') return;
    const galerie = document.getElementById('galerie');
    if (!galerie) return;
    // La galerie est « le lieu » dès qu'elle croise le milieu de l'écran.
    const obs = new IntersectionObserver(([e]) => setDansGalerie(Boolean(e?.isIntersecting)), {
      rootMargin: '-50% 0px -50% 0px',
    });
    obs.observe(galerie);
    return () => obs.disconnect();
  }, [chemin]);

  if (chemin === '/') return dansGalerie ? 'galerie' : 'accueil';
  if (chemin.startsWith('/oeuvres')) return 'galerie';
  if (chemin.startsWith('/architecture')) return 'architecture';
  if (chemin.startsWith('/qui-suis-je') || chemin.startsWith('/artiste')) return 'qui-suis-je';
  if (chemin.startsWith('/sur-mesure')) return 'sur-mesure';
  if (chemin.startsWith('/contact') || chemin.startsWith('/maquette/contact')) return 'contact';
  return 'accueil';
}

/**
 * Navigation discrète : le nom à gauche, les six rubriques à droite, la
 * rubrique en cours soulignée d'un filet. Sous 1024 px, un bouton « Menu »
 * ouvre les rubriques en plein écran (dialog natif : focus piégé, Échap).
 * Sur les pages au fond clair (« Architecture », « Sur mesure ») et au-dessus
 * des zones claires (salles et pages des toiles noires), les couleurs
 * s'inversent.
 */
export function Nav() {
  const actuelle = useRubrique();
  const sousClair = useSousClair((usePathname() ?? '/').replace(/\/$/, '') || '/');
  const clair = actuelle === 'sur-mesure' || actuelle === 'architecture' || sousClair;
  const menu = useRef<HTMLDialogElement>(null);
  const [ouvert, setOuvert] = useState(false);

  const ouvrir = () => {
    menu.current?.showModal();
    setOuvert(true);
  };
  const fermer = () => menu.current?.close();

  // Défilement de la page bloqué tant que le menu est ouvert.
  useEffect(() => {
    document.documentElement.style.overflow = ouvert ? 'hidden' : '';
    return () => {
      document.documentElement.style.overflow = '';
    };
  }, [ouvert]);

  const courant = (r: Rubrique) => (r.cle === actuelle ? ('page' as const) : undefined);

  return (
    <header className="nav pointer-events-none fixed inset-x-0 top-0 z-40" data-clair={clair || undefined}>
      {/* Fondu derrière la navigation : lisible au-dessus du contenu qui
          défile, sans barre opaque. */}
      <div aria-hidden="true" className="nav-fondu absolute inset-x-0 top-0 h-20" />
      <nav
        aria-label="Navigation principale"
        className="pointer-events-auto relative flex items-center justify-between gap-6 px-5 py-4 sm:px-8"
      >
        <Link href="/" className="nav-marque rubrique">
          {site.nomCourt}
        </Link>

        <ul className="hidden items-center gap-7 min-[1024px]:flex">
          {rubriques.map((r) => (
            <li key={r.cle}>
              <Link href={r.href} aria-current={courant(r)} className="nav-lien rubrique">
                {r.label}
              </Link>
            </li>
          ))}
        </ul>

        <button
          type="button"
          className="nav-lien rubrique min-h-11 min-[1024px]:hidden"
          aria-haspopup="dialog"
          aria-expanded={ouvert}
          onClick={ouvrir}
        >
          Menu
        </button>
      </nav>

      <dialog
        ref={menu}
        aria-label="Menu"
        onClose={() => setOuvert(false)}
        className="nav-menu pointer-events-auto fixed inset-0 m-0 h-[100dvh] max-h-none w-screen max-w-none bg-nuit p-0 text-ivoire backdrop:bg-nuit"
      >
        <div className="flex h-full flex-col px-5 py-4">
          <div className="flex items-center justify-between">
            <span className="rubrique !text-ivoire/80">{site.nomCourt}</span>
            <button type="button" className="rubrique min-h-11 !text-ivoire" onClick={fermer}>
              Fermer
            </button>
          </div>
          <ul className="mt-[12svh] grid gap-2">
            {rubriques.map((r) => (
              <li key={r.cle}>
                <Link
                  href={r.href}
                  aria-current={courant(r)}
                  onClick={fermer}
                  className="nav-menu-lien block py-2 font-serif text-[clamp(1.6rem,7vw,2.2rem)] leading-tight font-light"
                >
                  {r.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </dialog>
    </header>
  );
}
