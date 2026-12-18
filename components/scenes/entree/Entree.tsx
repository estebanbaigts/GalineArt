'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Matiere } from '@/components/scenes/matiere/Matiere';
import { doux, mesurer, placer, reveler, type MesureDetail } from '@/components/scenes/matiere/moteur';
import { webglDisponible } from '@/components/visionneuse/rendu-webgl';
import type { Cadrage } from './cadrage';
import { DUREE_INTRO, etatIntro, RELAIS } from './intro';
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

/** Approche des lettres du nom, en em, telle que la fixe la feuille de style (bloc Ouverture). */
const approcheEm = (e: Element) => {
  const style = getComputedStyle(e);
  return (parseFloat(style.letterSpacing) || 0) / (parseFloat(style.fontSize) || 1);
};

declare global {
  interface Window {
    __galine?: boolean;
  }
}

/**
 * Scènes 01 et 02 de l'accueil : l'entrée dans la galerie, puis la matière.
 *
 * Une seule scène fixe à l'écran pendant le défilement :
 * 1. l'ouverture, sans œuvre — en 3D quand c'est possible (scene-3d.ts : la
 *    lumière traverse la salle et révèle le nom gravé, la caméra pivote face
 *    au mur, puis le titre HTML prend le relais), sinon en CSS (la lumière
 *    balaie le nom) ;
 * 2. le passage — le texte s'efface, la caméra s'avance vers le mur et la
 *    salle s'éteint ; le premier détail de la matière s'ouvre à la lumière ;
 * 3. la matière — quatre détails, la caméra glisse sur la surface, la
 *    lumière suit le pointeur, chaque détail est révélé par la lumière.
 *
 * Avec « mouvement réduit » (ou sans JavaScript), rien de tout cela : le
 * nom, puis les détails à la suite dans la page.
 */
export function Entree() {
  const racine = useRef<HTMLElement>(null);

  useEffect(() => {
    window.__galine = true;
    const el = racine.current!;
    if (!matchMedia('(prefers-reduced-motion: no-preference)').matches) return;

    const q = <E extends Element = HTMLElement>(s: string) => el.querySelector<E>(s)!;
    const qa = <E extends Element = HTMLElement>(s: string) => [...el.querySelectorAll<E>(s)];
    const scene = q('[data-scene]');
    const canvas = q<HTMLCanvasElement>('[data-canvas]');
    const nom = q('[data-intro="nom"]');
    const mot = q('[data-mot]');
    const matiere = q('[data-matiere]');
    const ouverture = q('.ouverture');
    const textes = qa('.ouverture [data-texte]');
    const textesIntro = qa('[data-intro="texte"]');
    const detailsEl = qa('[data-detail]');
    const n = detailsEl.length;
    const total = PASSAGE + n * PAR_DETAIL;

    el.dataset.anime = '';
    el.style.setProperty('--longueur', `${(1 + total) * 100}svh`);
    // La page vient de s'allonger : les déclencheurs de la galerie, créés
    // avant, recalculent leurs positions.
    ScrollTrigger.refresh();

    // Mesures (refaites au redimensionnement). Le cadrage de la scène 3D :
    // le centre du mot (sans l'approche qui suit sa dernière lettre) et sa
    // taille de corps.
    let vue = { l: 0, h: 0 };
    let cadrage: Cadrage = { cx: 0, cy: 0, largeur: 1 };
    let mesures: MesureDetail[] = [];
    const mesurerTout = () => {
      const s = scene.getBoundingClientRect();
      const r = mot.getBoundingClientRect();
      const style = getComputedStyle(mot);
      const approcheFin = parseFloat(style.letterSpacing) || 0;
      vue = { l: s.width, h: s.height };
      cadrage = { cx: r.left - s.left + (r.width - approcheFin) / 2, cy: r.top - s.top + r.height / 2, largeur: parseFloat(style.fontSize) };
      mesures = detailsEl.map(mesurer);
    };
    mesurerTout();
    // La police du titre arrive après le premier affichage : on remesure.
    void document.fonts.ready.then(() => {
      if (!detruit) mesurerTout();
    });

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

    // Intro. Le premier geste du visiteur la termine d'un coup.
    let intro: gsap.core.Timeline | null = null;
    const finirIntro = () => intro?.progress(1);
    for (const e of ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const) ecouter(e, finirIntro, { once: true, passive: true });

    // Rendu CSS : la lumière balaie le nom de gauche à droite (masque
    // --balayage, bloc Ouverture de globals.css) pendant que les lettres se
    // resserrent ; puis la signature.
    const demarrerCss = () => {
      mode = 'css';
      el.dataset.mode = 'css';
      const approche = approcheEm(nom);
      intro = gsap
        .timeline({ defaults: { ease: 'power2.out' } })
        .fromTo(q('[data-intro="mur"]'), { opacity: 0 }, { opacity: 1, duration: 2, ease: 'power1.inOut' }, 0.2)
        .fromTo(
          nom,
          { opacity: 0, letterSpacing: `${approche + 0.18}em`, '--balayage': '0%' },
          { opacity: 1, letterSpacing: `${approche}em`, '--balayage': '135%', duration: 2.2, ease: 'power2.inOut' },
          0.3,
        )
        .fromTo(textesIntro, { opacity: 0 }, { opacity: 1, duration: 1, stagger: 0.18 }, 1.9);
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

    // Rendu 3D : l'horloge de la chorégraphie (intro.ts) ; le titre HTML
    // prend le relais des lettres gravées, puis la signature paraît.
    const demarrer3d = (s: Scene3D) => {
      scene3d = s;
      mode = '3d';
      el.dataset.mode = '3d';
      intro = gsap
        .timeline()
        .to(horloge, { t: DUREE_INTRO, duration: DUREE_INTRO, ease: 'none' }, 0)
        .fromTo(nom, { opacity: 0 }, { opacity: 1, duration: DUREE_INTRO - RELAIS, ease: 'power1.inOut' }, RELAIS)
        .fromTo(textesIntro, { opacity: 0 }, { opacity: 1, duration: 1, stagger: 0.18, ease: 'power2.out' }, RELAIS + 0.25);
    };

    // Scène 3D : seulement si WebGL existe et si la connexion n'est ni lente
    // ni en mode économie (on n'attendrait la 3D que pour y renoncer).
    const connexion = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    const economie = connexion?.saveData === true || /(^|-)(2g|3g)$/.test(connexion?.effectiveType ?? '');
    if (webglDisponible() && !economie) {
      const police = getComputedStyle(nom).fontFamily;
      // Même approche que le titre HTML, pour graver le mot à l'identique.
      const approche = approcheEm(nom);
      const delai = new Promise<null>((ok) => setTimeout(() => ok(null), ATTENTE_3D));
      const creation = import('./scene-3d')
        .then(({ creerScene3D }) =>
          creerScene3D(canvas, { police, approche }, () => {
            // Contexte WebGL perdu : on repasse au rendu CSS, sans recharger.
            scene3d?.detruire();
            scene3d = null;
            mode = 'css';
            el.dataset.mode = 'css';
            finirIntro();
            gsap.set([nom, ...textesIntro], { opacity: 1 });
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

    const observateur = new ResizeObserver(mesurerTout);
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

      // 1. Passage : le texte s'efface, la salle s'éteint, la matière s'ouvre.
      const effacement = String(1 - doux(passage / 0.35));
      for (const t of textes) t.style.opacity = effacement;
      const extinction = doux((passage - 0.3) / 0.5);
      canvas.style.opacity = String(1 - extinction);
      ouverture.style.opacity = String(1 - extinction);
      const fondu = doux((passage - 0.5) / 0.45);
      matiere.style.opacity = String(fondu);
      matiere.style.pointerEvents = fondu > 0.5 ? '' : 'none';
      scene.dataset.etape = fondu >= 1 ? 'matiere' : 'ouverture';

      if (extinction < 1 && mode === '3d' && scene3d) {
        canvas.style.visibility = '';
        if (survol) {
          parallaxe.x += (pointeur.nx - parallaxe.x) * 0.04;
          parallaxe.y += (pointeur.ny - parallaxe.y) * 0.04;
        }
        const e = etatIntro(horloge.t, cadrage, scene3d.motCm);
        const calme = 1 - passage;
        e.orbite.lacet += parallaxe.x * 0.026 * calme;
        e.orbite.tangage += parallaxe.y * 0.016 * calme;
        // La caméra s'avance vers le mur.
        e.orbite.recul *= 1 - 0.5 * doux(passage);
        e.faisceau *= calme;
        e.halo *= 1 - passage * 0.6;
        scene3d.dessiner(e, { ...vue, dpr: Math.min(window.devicePixelRatio || 1, 1.75) });
      } else if (mode === '3d') {
        canvas.style.visibility = 'hidden';
      }

      // 2. Matière.
      if (fondu > 0) {
        mesures.forEach((d, i) => {
          // Le premier détail s'ouvre pendant le passage ; les suivants, chacun depuis le précédent.
          const r = i === 0 ? fondu : (m - (i - REVELATION)) / REVELATION;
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
      scene3d?.detruire();
      delete el.dataset.anime;
      delete el.dataset.mode;
    };
  }, []);

  return (
    <section ref={racine} id="accueil" aria-labelledby="titre-galine" className="scenes-accueil">
      <div className="entree-scene" data-scene>
        <canvas data-canvas aria-hidden="true" className="entree-canvas" />
        <Ouverture />
        <Matiere />
      </div>
    </section>
  );
}
