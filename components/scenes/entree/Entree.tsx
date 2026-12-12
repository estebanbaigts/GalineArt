'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Matiere } from '@/components/scenes/matiere/Matiere';
import { doux, mesurer, placer, reveler, type MesureDetail } from '@/components/scenes/matiere/moteur';
import { webglDisponible } from '@/components/visionneuse/rendu-webgl';
import type { Oeuvre } from '@/content/oeuvres';
import { native, photo as photoDe } from '@/lib/photos';
import { approche, cadrageDuRect, transformCss, type Cadrage, type Rect } from './cadrage';
import { DUREE_INTRO, etatIntro } from './intro';
import { Ouverture } from './Ouverture';
import type { Scene3D } from './scene-3d';

gsap.registerPlugin(ScrollTrigger);

/** Longueurs de défilement, en hauteurs d'écran. */
const PASSAGE = 0.9;
const PAR_DETAIL = 0.65;
/** Part de la fin d'un détail pendant laquelle le suivant se révèle. */
const REVELATION = 0.32;
/** Délai maximal pour préparer la scène 3D ; au-delà, l'ouverture CSS prend le relais. */
const ATTENTE_3D = 1600;

const borne = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));

declare global {
  interface Window {
    __galine?: boolean;
  }
}

/**
 * Scènes 01 et 02 de l'accueil : l'entrée dans la galerie, puis la matière.
 *
 * Une seule scène fixe à l'écran pendant le défilement :
 * 1. l'ouverture — en 3D quand c'est possible (scene-3d.ts : la lumière
 *    traverse la salle, la caméra pivote face au mur), sinon la cimaise CSS ;
 * 2. le passage — la caméra s'avance vers la feuille d'or de l'œuvre jusqu'au
 *    gros plan ; la scène « La matière » prend le relais exactement sur ce
 *    cadrage ;
 * 3. la matière — quatre détails, la caméra glisse sur la surface, la
 *    lumière suit le pointeur, chaque détail est révélé par la lumière.
 *
 * Avec « mouvement réduit » (ou sans JavaScript), rien de tout cela : la
 * cimaise, puis les détails à la suite dans la page.
 */
export function Entree({ oeuvre }: { oeuvre: Oeuvre }) {
  const racine = useRef<HTMLElement>(null);

  useEffect(() => {
    window.__galine = true;
    const el = racine.current!;
    if (!matchMedia('(prefers-reduced-motion: no-preference)').matches) return;

    const q = <E extends Element = HTMLElement>(s: string) => el.querySelector<E>(s)!;
    const qa = <E extends Element = HTMLElement>(s: string) => [...el.querySelectorAll<E>(s)];
    const scene = q('[data-scene]');
    const canvas = q<HTMLCanvasElement>('[data-canvas]');
    const figure = q('[data-figure]');
    const matiere = q('[data-matiere]');
    const textes = qa('.ouverture [data-texte]');
    const detailsEl = qa('[data-detail]');
    const n = detailsEl.length;
    const total = PASSAGE + n * PAR_DETAIL;
    const p = photoDe(oeuvre);
    const proportion = p.hauteur / p.largeur;
    const largeurCm = oeuvre.format.type === 'tondo' ? oeuvre.format.diametre : (p.largeur / p.hauteur) * oeuvre.format.hauteur;

    el.dataset.anime = '';
    el.style.setProperty('--longueur', `${(1 + total) * 100}svh`);
    // La page vient de s'allonger : les déclencheurs de la galerie, créés
    // avant, recalculent leurs positions.
    ScrollTrigger.refresh();

    // Mesures (refaites au redimensionnement).
    let vue = { l: 0, h: 0 };
    let figRect: Rect = { x: 0, y: 0, l: 1, h: 1 };
    let face: Cadrage = { cx: 0, cy: 0, largeur: 1 };
    let mesures: MesureDetail[] = [];
    const mesurerTout = () => {
      figure.style.transform = '';
      const s = scene.getBoundingClientRect();
      const r = figure.getBoundingClientRect();
      vue = { l: s.width, h: s.height };
      figRect = { x: r.left - s.left, y: r.top - s.top, l: r.width, h: r.height };
      face = cadrageDuRect(figRect);
      mesures = detailsEl.map(mesurer);
    };
    mesurerTout();

    // Fenêtre du premier détail : là où le passage amène l'œuvre.
    const mesurerFenetre = (): Rect => {
      const s = scene.getBoundingClientRect();
      const f = mesures[0]!.fenetre.getBoundingClientRect();
      return { x: f.left - s.left, y: f.top - s.top, l: f.width, h: f.height };
    };
    let fenetre = mesurerFenetre();
    let centre = { x: fenetre.x + fenetre.l / 2, y: fenetre.y + fenetre.h / 2 };
    const ouverture = q('.ouverture');

    // État.
    let mode: 'attente' | '3d' | 'css' = 'attente';
    let scene3d: Scene3D | null = null;
    const horloge = { t: 0 };
    let defilement = 0; // cible, en hauteurs d'écran
    let position = 0; // lissée
    const pointeur = { x: 0, y: 0, dedans: false, nx: 0, ny: 0 };
    const parallaxe = { x: 0, y: 0 };
    const lumiere = { x: 0, y: 0 };
    const survol = matchMedia('(hover: hover)').matches;
    let visible = true;
    let raf = 0;
    let detruit = false;

    const nettoyages: (() => void)[] = [];
    const ecouter = <K extends keyof WindowEventMap>(type: K, f: (e: WindowEventMap[K]) => void, o?: AddEventListenerOptions) => {
      window.addEventListener(type, f, o);
      nettoyages.push(() => window.removeEventListener(type, f, o));
    };

    // Intro : la chorégraphie du texte, commune aux deux rendus.
    const introTexte = gsap.timeline({ paused: true, defaults: { ease: 'power2.out' } });
    introTexte
      .fromTo(q('[data-intro="nom"]'), { opacity: 0, letterSpacing: '0.3em' }, { opacity: 1, letterSpacing: '0.12em', duration: 1.6 }, 0.9)
      .fromTo(qa('[data-intro="texte"]'), { opacity: 0 }, { opacity: 1, duration: 1, stagger: 0.18 }, 2.2);

    let intro: gsap.core.Tween | gsap.core.Timeline | null = null;
    const finirIntro = () => {
      intro?.progress(1);
      introTexte.progress(1);
    };
    for (const e of ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const) ecouter(e, finirIntro, { once: true, passive: true });

    const demarrerCss = () => {
      mode = 'css';
      el.dataset.mode = 'css';
      const faisceau = q('[data-faisceau]');
      intro = gsap
        .timeline({
          defaults: { ease: 'power2.out' },
          onComplete: () => gsap.set(faisceau, { maskImage: 'none', webkitMaskImage: 'none' }),
        })
        .fromTo(faisceau, { '--faisceau': '0%' }, { '--faisceau': '170%', duration: 2.2, ease: 'power2.inOut' }, 0.2)
        .fromTo(q('[data-intro="mur"]'), { opacity: 0 }, { opacity: 1, duration: 2, ease: 'power1.inOut' }, 0.3)
        .fromTo(q('[data-intro="camera"]'), { scale: 1.025 }, { scale: 1, duration: 2.8 }, 0);
      introTexte.timeScale(1.4).play(0.4);
    };

    // Gros plans de la matière : à l'arrivée, seul le premier est demandé
    // (bloc Matière de globals.css) ; les autres dès que l'on commence à
    // défiler, ou une fois l'intro jouée.
    let proches = false;
    const rapprocher = () => {
      if (proches) return;
      proches = true;
      for (const d of detailsEl) d.dataset.proche = '';
    };
    const minuterie = setTimeout(rapprocher, (DUREE_INTRO + 1.5) * 1000);
    nettoyages.push(() => clearTimeout(minuterie));

    const demarrer3d = (s: Scene3D) => {
      scene3d = s;
      mode = '3d';
      el.dataset.mode = '3d';
      intro = gsap.to(horloge, { t: DUREE_INTRO, duration: DUREE_INTRO, ease: 'none' });
      introTexte.play(0);
    };

    // Scène 3D : seulement si WebGL existe et si la connexion n'est ni lente
    // ni en mode économie (on n'attendrait la 3D que pour y renoncer).
    const connexion = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    const economie = connexion?.saveData === true || /(^|-)(2g|3g)$/.test(connexion?.effectiveType ?? '');
    if (webglDisponible() && !economie) {
      const police = getComputedStyle(q('[data-intro="nom"]')).fontFamily;
      // Même format que la photo déjà choisie par le navigateur : la texture
      // est alors la photo du premier gros plan, déjà en cours de chargement.
      const format = figure.querySelector('img')?.currentSrc.endsWith('.avif') ? 'avif' : 'webp';
      const delai = new Promise<null>((ok) => setTimeout(() => ok(null), ATTENTE_3D));
      const creation = import('./scene-3d')
        .then(({ creerScene3D }) =>
          creerScene3D(canvas, { photo: native(oeuvre.slug, p, format), largeurCm, proportion, police }, () => {
            // Contexte WebGL perdu : on repasse au rendu CSS, sans recharger.
            scene3d?.detruire();
            scene3d = null;
            mode = 'css';
            el.dataset.mode = 'css';
            finirIntro();
          }),
        )
        .catch(() => null);
      void Promise.race([creation, delai]).then((s) => {
        if (detruit) return;
        if (s) demarrer3d(s);
        else {
          demarrerCss();
          // Arrivée trop tard : on la libère.
          void creation.then((tard) => tard?.detruire());
        }
      });
    } else {
      demarrerCss();
    }

    // Défilement.
    const declencheur = ScrollTrigger.create({
      trigger: el,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (s) => {
        defilement = s.progress * total;
        if (defilement > 0.02) finirIntro();
      },
    });
    nettoyages.push(() => declencheur.kill());

    // Pointeur.
    ecouter(
      'pointermove',
      (e) => {
        pointeur.nx = (e.clientX / window.innerWidth) * 2 - 1;
        pointeur.ny = (e.clientY / window.innerHeight) * 2 - 1;
        const f = mesures[0]?.fenetre.getBoundingClientRect();
        if (f) {
          pointeur.x = e.clientX - f.left;
          pointeur.y = e.clientY - f.top;
          pointeur.dedans = e.clientX >= f.left && e.clientX <= f.right && e.clientY >= f.top && e.clientY <= f.bottom;
        }
      },
      { passive: true },
    );

    // Clavier : un lien qui reçoit le focus est amené à l'écran.
    const versPosition = (pos: number) => {
      const haut = el.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({ top: haut + pos * window.innerHeight, behavior: 'instant' as ScrollBehavior });
    };
    const surFocus = (e: FocusEvent) => {
      const cible = e.target as HTMLElement;
      const detail = cible.closest<HTMLElement>('[data-detail]');
      if (detail) {
        rapprocher();
        versPosition(PASSAGE + Number(detail.dataset.detail) * PAR_DETAIL + 0.05);
      } else if (cible.closest('.ouverture') && position > 0.3) versPosition(0);
    };
    el.addEventListener('focusin', surFocus);
    nettoyages.push(() => el.removeEventListener('focusin', surFocus));

    // « Approcher la matière » : la scène est superposée à l'ouverture, l'ancre
    // seule ne ferait pas défiler ; on va au premier détail.
    const surClic = (e: MouseEvent) => {
      if (!(e.target as HTMLElement).closest('a[href="#matiere"]')) return;
      e.preventDefault();
      const haut = el.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({ top: haut + (PASSAGE + 0.02) * window.innerHeight, behavior: 'smooth' });
    };
    el.addEventListener('click', surClic);
    nettoyages.push(() => el.removeEventListener('click', surClic));

    const observateur = new ResizeObserver(() => {
      mesurerTout();
      fenetre = mesurerFenetre();
      centre = { x: fenetre.x + fenetre.l / 2, y: fenetre.y + fenetre.h / 2 };
    });
    observateur.observe(scene);
    nettoyages.push(() => observateur.disconnect());

    const io = new IntersectionObserver(([e]) => {
      visible = Boolean(e?.isIntersecting);
    });
    io.observe(el);
    nettoyages.push(() => io.disconnect());

    // Boucle de rendu.
    const debut = performance.now();
    const image = (maintenant: number) => {
      raf = requestAnimationFrame(image);
      if (!visible || mode === 'attente') return;
      const temps = (maintenant - debut) / 1000;

      position += (defilement - position) * 0.14;
      if (Math.abs(defilement - position) < 0.0005) position = defilement;
      const passage = borne(position / PASSAGE);
      const m = borne((position - PASSAGE) / PAR_DETAIL, 0, n);

      if (defilement > 0.15) rapprocher();

      // Lumière de la matière : le pointeur, ou une dérive lente.
      const m0 = mesures[0]!;
      const cibleL =
        survol && pointeur.dedans
          ? { x: pointeur.x, y: pointeur.y }
          : { x: m0.fl * (0.5 + 0.2 * Math.sin(temps * 0.31)), y: m0.fh * (0.5 + 0.17 * Math.sin(temps * 0.23 + 1)) };
      lumiere.x += (cibleL.x - lumiere.x) * 0.07;
      lumiere.y += (cibleL.y - lumiere.y) * 0.07;

      // 1. Passage : l'œuvre s'approche jusqu'au cadrage du premier détail.
      const cadrage = approche(face, m0.depart, centre, m0.l, proportion, doux(passage));
      const fondu = doux((passage - 0.78) / 0.22); // la matière prend le relais
      matiere.style.opacity = String(fondu);
      matiere.style.pointerEvents = fondu > 0.5 ? '' : 'none';
      scene.dataset.etape = fondu >= 1 ? 'matiere' : 'ouverture';
      const effacement = String(1 - doux(passage / 0.35));
      for (const t of textes) t.style.opacity = effacement;
      // Le cadre se resserre sur la fenêtre de la matière.
      const k = doux((passage - 0.5) / 0.45);
      const cadre =
        k > 0
          ? `inset(${fenetre.y * k}px ${(vue.l - fenetre.x - fenetre.l) * k}px ${(vue.h - fenetre.y - fenetre.h) * k}px ${fenetre.x * k}px)`
          : '';
      canvas.style.clipPath = cadre;
      ouverture.style.clipPath = cadre;

      if (fondu < 1) {
        if (mode === '3d' && scene3d) {
          canvas.style.visibility = '';
          if (survol) {
            parallaxe.x += (pointeur.nx - parallaxe.x) * 0.04;
            parallaxe.y += (pointeur.ny - parallaxe.y) * 0.04;
          }
          const e = etatIntro(horloge.t, cadrage, largeurCm);
          const calme = 1 - passage;
          e.orbite.lacet += parallaxe.x * 0.026 * calme;
          e.orbite.tangage += parallaxe.y * 0.016 * calme;
          e.faisceau *= calme;
          e.lettres *= calme;
          e.halo *= 1 - passage * 0.7;
          if (passage > 0) e.revele = 1;
          scene3d.dessiner(e, { ...vue, dpr: Math.min(window.devicePixelRatio || 1, 1.75) });
        } else if (mode === 'css') {
          figure.style.transform = passage > 0 ? transformCss(figRect, cadrage) : '';
        }
      } else if (mode === '3d') {
        canvas.style.visibility = 'hidden';
      }

      // 2. Matière.
      if (fondu > 0) {
        mesures.forEach((d, i) => {
          const r = i === 0 ? 1 : (m - (i - REVELATION)) / REVELATION;
          const suivante = i + 1 < n ? borne((m - (i + 1 - REVELATION)) / REVELATION) : 0;
          reveler(d, borne(r), lumiere);
          if (r <= 0) return;
          placer(d, m - i, lumiere);
          d.texte.style.opacity = String(doux(r * 1.6 - 0.6) * (1 - doux(suivante * 1.6)));
        });
      }
    };
    raf = requestAnimationFrame(image);

    return () => {
      detruit = true;
      cancelAnimationFrame(raf);
      nettoyages.forEach((f) => f());
      intro?.kill();
      introTexte.kill();
      scene3d?.detruire();
      delete el.dataset.anime;
      delete el.dataset.mode;
    };
  }, [oeuvre]);

  return (
    <section ref={racine} id="accueil" aria-labelledby="titre-galine" className="scenes-accueil">
      <div className="entree-scene" data-scene>
        <canvas data-canvas aria-hidden="true" className="entree-canvas" />
        <Ouverture oeuvre={oeuvre} />
        <Matiere />
      </div>
    </section>
  );
}
