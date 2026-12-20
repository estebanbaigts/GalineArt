'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from 'react';
import { webglDisponible } from '@/components/visionneuse/rendu-webgl';
import { dimensions, oeuvreParSlug } from '@/content/oeuvres';
import { largeurCm, native, photo, url } from '@/lib/photos';
import { accrocherSalle, LARGEUR, ordreSalle, PROFONDEUR, REGARD, type Vec3 } from './plan';
import type { EtatSalle, Pose, Salle as Rendu } from './rendu-salle';

const OEUVRES = ordreSalle().map((slug) => oeuvreParSlug(slug)!);
const PHOTOS = OEUVRES.map((o) => photo(o));
const PLACES = accrocherSalle(
  OEUVRES.map((o, i) => {
    const p = PHOTOS[i]!;
    const l = largeurCm(o, p);
    return { slug: o.slug, l, h: Math.round(((l * p.hauteur) / p.largeur) * 10) / 10, rond: o.format.type === 'tondo' };
  }),
);
const N = OEUVRES.length;
/** Dans la salle, la plus petite version suffit ; de près, la photographie entière. */
const SOURCES = OEUVRES.map((o, i) => url(o.slug, PHOTOS[i]!.largeurs[0]!, 'webp'));

/** Marge de circulation le long des murs (cm). */
const MARGE = 95;
const ENTREE: Pose = { x: 0, y: REGARD, z: PROFONDEUR / 2 - 70, lacet: 0, tangage: -0.03 };
const AMBIANCE = 0.2;
/** Écran large (même requête que le bloc Salle d'exposition de globals.css) : le cartel à gauche. Sinon, en bas, réduit. */
const LARGE = '(min-width: 900px) and (min-aspect-ratio: 1/1)';
/** Téléphone à l'horizontale : le cartel réduit en bas à gauche, l'œuvre à sa droite (globals.css). */
const COUCHE = '(max-width: 899px) and (min-aspect-ratio: 1/1)';
/** Écran étroit : hauteur gardée sous l'œuvre pour le cartel réduit (px), et au-dessus pour la navigation. */
const SOUS_OEUVRE = 156;
const SUR_OEUVRE = 64;
/** Largeur du cartel réduit, téléphone à l'horizontale (18rem, au plus 42 % de l'écran). */
const largeurCartelCouche = (W: number) => Math.min(288, W * 0.42);

const suivreLarge = (f: () => void) => {
  const m = matchMedia(LARGE);
  m.addEventListener('change', f);
  return () => m.removeEventListener('change', f);
};

type Vue = Pose & { decX: number; decY: number };
type Vol = { de: Vue; vers: Vue; debut: number; duree: number; controle: [number, number] | null };
type Mode = 'salle' | 'oeuvre';
type Commandes = { revenir(): void; voisine(sens: 1 | -1): void; zoomer(facteur: number): void };

const borne = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
const doux = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const sortie = (t: number) => 1 - (1 - t) ** 3;
/** Écart d'angle le plus court, dans ]-π, π]. */
const ecartAngle = (a: number, b: number) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
const dansLaSalle = (x: number, z: number): [number, number] => [
  borne(x, -LARGEUR / 2 + MARGE, LARGEUR / 2 - MARGE),
  borne(z, -PROFONDEUR / 2 + MARGE, PROFONDEUR / 2 - MARGE),
];
/** Lacet qui fait face à un mur de normale n. */
const faceA = (n: Vec3) => Math.atan2(n[0], n[2]);

/**
 * La galerie : une vraie salle d'exposition (accueil, `#galerie`).
 *
 * On entre dans une pièce : murs clairs, sol ciré, un projecteur par œuvre.
 * Les lumières s'allument une à une ; chaque œuvre est à sa taille réelle,
 * à hauteur de regard (plan.ts). On fait glisser pour regarder autour de
 * soi ; toucher le sol ou un mur y emmène ; toucher une œuvre en approche,
 * de face, avec son cartel. De près, la molette, le pincement ou les
 * boutons approchent la matière, jusqu'à la résolution de la photographie
 * (un pixel de la photo pour un pixel de l'écran), jamais au-delà.
 *
 * Les photographies ne sont ni éclairées, ni recolorées, ni déformées par
 * la salle (rendu-salle.ts). Clavier : une œuvre par arrêt de tabulation,
 * Entrée pour s'approcher, flèches pour passer à la voisine, Échap pour
 * revenir dans la salle. Mouvement réduit : pas de trajets, tout est
 * allumé.
 *
 * La salle ne se prépare qu'à l'approche (une hauteur d'écran avant, après
 * l'intro de l'ouverture) et ne s'allume qu'une fois en place : on y arrive
 * dans le noir du passage (Entree.tsx), puis l'ambiance monte, les
 * projecteurs s'allument un à un, le titre paraît. `?oeuvre=<slug>` (lien
 * « Galerie » d'une page d'œuvre) place le visiteur face à cette œuvre. Sans WebGL ou
 * sans JavaScript, `repli` (la galerie en salles successives) prend sa
 * place.
 */
export function Salle({ niveau = 'h2', repli }: { niveau?: 'h1' | 'h2'; repli?: ReactNode }) {
  const Titre = niveau;
  const racine = useRef<HTMLElement>(null);
  const titreCartel = useRef<HTMLHeadingElement>(null);
  const [mode, setMode] = useState<Mode>('salle');
  const [courante, setCourante] = useState<number | null>(null);
  const [rendu, setRendu] = useState<'attente' | '3d' | 'aucun'>('attente');
  const [zoom, setZoom] = useState({ possible: false, auMin: true, auMax: false });
  const commandes = useRef<Commandes | null>(null);
  // Écran étroit : cartel réduit au titre, aux mesures et aux commandes.
  const large = useSyncExternalStore(suivreLarge, () => matchMedia(LARGE).matches, () => true);

  useEffect(() => {
    const el = racine.current!;
    const scene = el.querySelector<HTMLElement>('[data-scene]')!;
    const canvas = scene.querySelector('canvas')!;
    const boutons = [...el.querySelectorAll<HTMLButtonElement>('[data-oeuvre]')];
    const mouvement = matchMedia('(prefers-reduced-motion: no-preference)').matches;

    let salle: Rendu | null = null;
    let detruit = false;
    let visible = true;
    let sale = true;
    let raf = 0;
    let W = 1;
    let H = 1;
    let paysage = true;
    let couche = false;
    let champ = 0.9;
    let dpr = 1;

    let vue: Vue = { ...ENTREE, decX: 0, decY: 0 };
    let vol: Vol | null = null;
    let modeCourant: Mode = 'salle';
    let oeuvre: number | null = null;
    // De près : distance à l'œuvre et décalage parallèle à elle (cm).
    let pres = { d: 1, u: 0, v: 0 };
    let retour: Vue | null = null;
    let vitesse = { lacet: 0, tangage: 0 };
    let focusRendu = false;

    const etat: EtatSalle = {
      pose: vue,
      champ,
      decalageX: 0,
      decalageY: 0,
      ambiance: mouvement ? 0.02 : AMBIANCE,
      projecteurs: new Float32Array(N),
      reveles: new Float32Array(N),
    };
    // Allumage : instant de départ de chaque projecteur (s), null tant qu'il attend.
    const allumage: (number | null)[] = new Array(N).fill(null);
    let debutIntro = 0;

    const mesurer = () => {
      const r = scene.getBoundingClientRect();
      W = Math.max(1, r.width);
      H = Math.max(1, r.height);
      paysage = matchMedia(LARGE).matches;
      couche = matchMedia(COUCHE).matches;
      champ = ((W >= H ? 50 : 64) * Math.PI) / 180;
      // Au plus ~2,2 millions de pixels dessinés : la salle est calculée par pixel.
      dpr = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(2.2e6 / (W * H)));
      if (modeCourant === 'oeuvre' && oeuvre !== null && !vol) {
        const rapport = pres.d / ajuste(oeuvre);
        pres = { ...pres, d: borne(ajuste(oeuvre) * rapport, distanceMin(oeuvre), ajuste(oeuvre)) };
        vue = vuePres(oeuvre);
      }
      sale = true;
    };

    /** Pixels de l'écran par centimètre, à 1 cm de distance. */
    const focale = () => H / 2 / Math.tan(champ / 2);
    /** Zone libre pour l'œuvre, hors du cartel : largeur, hauteur et centre (px). */
    const zone = () => {
      if (paysage) return { l: W - Math.min(W * 0.36, 460) - W * 0.08, h: H * 0.7, cx: (Math.min(W * 0.36, 460) + W) / 2, cy: H * 0.53 };
      if (couche) {
        const lc = largeurCartelCouche(W);
        return { l: (W - lc) * 0.86, h: (H - SUR_OEUVRE) * 0.86, cx: lc + (W - lc) / 2, cy: SUR_OEUVRE + (H - SUR_OEUVRE) / 2 };
      }
      // Écran étroit : entre la navigation et le cartel réduit.
      const libre = Math.max(H * 0.4, H - SUR_OEUVRE - SOUS_OEUVRE);
      return { l: W * 0.88, h: libre * 0.9, cx: W / 2, cy: SUR_OEUVRE + libre / 2 };
    };
    /** Distance où l'œuvre tient dans la zone libre. */
    const ajuste = (i: number) => {
      const p = PLACES[i]!;
      const z = zone();
      return Math.max((p.h * focale()) / z.h, (p.l * focale()) / z.l);
    };
    /** Distance la plus courte : un pixel de la photographie pour un pixel de l'écran. */
    const distanceMin = (i: number) => Math.min(ajuste(i), (PLACES[i]!.h * focale()) / PHOTOS[i]!.hauteur);
    const vuePres = (i: number): Vue => {
      const p = PLACES[i]!;
      const [cx, cy, cz] = p.centre;
      const [nx, , nz] = p.normale;
      const [rx, , rz] = p.droite;
      const z = zone();
      return {
        x: cx + nx * pres.d + rx * pres.u,
        y: cy + pres.v,
        z: cz + nz * pres.d + rz * pres.u,
        lacet: faceA(p.normale),
        tangage: 0,
        decX: z.cx - W / 2,
        decY: z.cy - H / 2,
      };
    };
    const majZoom = () => {
      if (oeuvre === null) return;
      const min = distanceMin(oeuvre);
      const max = ajuste(oeuvre);
      setZoom({ possible: max - min > 1, auMin: pres.d >= max - 0.5, auMax: pres.d <= min + 0.5 });
    };

    const voler = (vers: Vue, duree?: number, detour = true) => {
      const de = { ...vue };
      const distance = Math.hypot(vers.x - de.x, vers.z - de.z);
      const tour = Math.abs(ecartAngle(de.lacet, vers.lacet));
      const d = mouvement ? (duree ?? borne(0.7 + distance / 520 + tour * 0.35, 0.8, 2.4)) : 0;
      // Un trajet le long d'un mur s'écarte vers le centre de la salle, comme un pas de recul.
      let controle: [number, number] | null = null;
      if (detour && distance > 150) {
        const mx = (de.x + vers.x) / 2;
        const mz = (de.z + vers.z) / 2;
        controle = [mx * 0.65, mz * 0.65];
      }
      vol = { de, vers, debut: performance.now(), duree: d * 1000, controle };
      if (!d) {
        vue = vers;
        vol = null;
      }
      sale = true;
    };

    const approcher = (i: number) => {
      // De près, la salle occupe tout l'écran (cartel compris).
      if (Math.abs(scene.getBoundingClientRect().top) > 2) scene.scrollIntoView({ behavior: mouvement ? 'smooth' : 'auto', block: 'start' });
      if (modeCourant === 'salle') retour = { ...vue };
      modeCourant = 'oeuvre';
      oeuvre = i;
      pres = { d: ajuste(i), u: 0, v: 0 };
      voler(vuePres(i));
      setMode('oeuvre');
      setCourante(i);
      majZoom();
      // De près, la photographie entière (une fois chargée, elle remplace la petite).
      if (PHOTOS[i]!.largeurs.length > 1) void salle?.affiner(i, native(OEUVRES[i]!.slug, PHOTOS[i]!)).then(() => (sale = true));
    };
    const revenir = () => {
      if (modeCourant !== 'oeuvre' || oeuvre === null) return;
      const p = PLACES[oeuvre]!;
      const i = oeuvre;
      let vers = retour;
      if (!vers) {
        const [x, z] = dansLaSalle(p.centre[0] + p.normale[0] * 420, p.centre[2] + p.normale[2] * 420);
        vers = { x, y: REGARD, z, lacet: faceA(p.normale), tangage: -0.02, decX: 0, decY: 0 };
      }
      modeCourant = 'salle';
      oeuvre = null;
      retour = null;
      voler({ ...vers, decX: 0, decY: 0 });
      setMode('salle');
      setCourante(null);
      // Le focus revient sur l'œuvre quittée, sans que la caméra se retourne vers elle.
      requestAnimationFrame(() => {
        focusRendu = true;
        boutons[i]?.focus({ preventScroll: true });
        focusRendu = false;
      });
    };
    const voisine = (sens: 1 | -1) => {
      if (oeuvre === null) return;
      approcher((oeuvre + sens + N) % N);
    };
    const zoomer = (facteur: number, ecranX = W / 2 + vue.decX, ecranY = H / 2 + vue.decY) => {
      if (oeuvre === null || vol) return;
      const p = PLACES[oeuvre]!;
      const avant = pres.d;
      const d = borne(avant * facteur, distanceMin(oeuvre), ajuste(oeuvre));
      if (Math.abs(d - avant) < 0.01) return;
      // Le point sous le pointeur reste sous le pointeur.
      const f = focale();
      const zx = (ecranX - (W / 2 + vue.decX)) / f;
      const zy = -(ecranY - (H / 2 + vue.decY)) / f;
      let u = pres.u + zx * (avant - d);
      let v = pres.v + zy * (avant - d);
      // Au plus loin, l'œuvre revient au centre ; de près, on ne sort pas de la toile.
      const t = (ajuste(oeuvre) - d) / Math.max(1, ajuste(oeuvre) - distanceMin(oeuvre));
      u = borne(u, (-p.l / 2) * t, (p.l / 2) * t);
      v = borne(v, (-p.h / 2) * t, (p.h / 2) * t);
      pres = { d, u, v };
      vue = vuePres(oeuvre);
      sale = true;
      majZoom();
    };
    const deplacer = (dx: number, dy: number) => {
      if (oeuvre === null) return;
      const p = PLACES[oeuvre]!;
      const k = pres.d / focale();
      const t = (ajuste(oeuvre) - pres.d) / Math.max(1, ajuste(oeuvre) - distanceMin(oeuvre));
      pres = {
        d: pres.d,
        u: borne(pres.u - dx * k, (-p.l / 2) * t, (p.l / 2) * t),
        v: borne(pres.v + dy * k, (-p.h / 2) * t, (p.h / 2) * t),
      };
      vue = vuePres(oeuvre);
      sale = true;
    };
    const regarder = (i: number) => {
      const [cx, cy, cz] = PLACES[i]!.centre;
      const lacet = Math.atan2(-(cx - vue.x), -(cz - vue.z));
      const tangage = borne(Math.atan2(cy - vue.y, Math.hypot(cx - vue.x, cz - vue.z)), -0.3, 0.3);
      voler({ ...vue, lacet: vue.lacet + ecartAngle(vue.lacet, lacet), tangage }, undefined, false);
    };
    commandes.current = { revenir, voisine, zoomer: (f) => zoomer(f) };

    // Les boutons des œuvres suivent leur place à l'écran.
    const placerBoutons = () => {
      if (!salle) return;
      boutons.forEach((b, i) => {
        const c = salle!.cadre(i);
        if (!c) {
          delete b.dataset.vue;
          return;
        }
        b.dataset.vue = '';
        b.style.transform = `translate3d(${c.x.toFixed(1)}px, ${c.y.toFixed(1)}px, 0)`;
        b.style.width = `${c.l.toFixed(1)}px`;
        b.style.height = `${c.h.toFixed(1)}px`;
      });
    };

    const image = (maintenant: number) => {
      raf = requestAnimationFrame(image);
      if (!visible || !salle) return;

      if (vol) {
        const t = vol.duree ? borne((maintenant - vol.debut) / vol.duree, 0, 1) : 1;
        const e = doux(t);
        const { de, vers, controle } = vol;
        let x = de.x + (vers.x - de.x) * e;
        let z = de.z + (vers.z - de.z) * e;
        if (controle) {
          const a = (1 - e) ** 2;
          const b = 2 * (1 - e) * e;
          const c = e * e;
          x = a * de.x + b * controle[0] + c * vers.x;
          z = a * de.z + b * controle[1] + c * vers.z;
        }
        vue = {
          x,
          z,
          y: de.y + (vers.y - de.y) * e,
          lacet: de.lacet + ecartAngle(de.lacet, vers.lacet) * e,
          tangage: de.tangage + (vers.tangage - de.tangage) * e,
          decX: de.decX + (vers.decX - de.decX) * e,
          decY: de.decY + (vers.decY - de.decY) * e,
        };
        if (t >= 1) vol = null;
        sale = true;
      } else if (modeCourant === 'salle' && (Math.abs(vitesse.lacet) > 1e-4 || Math.abs(vitesse.tangage) > 1e-4)) {
        // Élan du regard après un glissé.
        vue = { ...vue, lacet: vue.lacet + vitesse.lacet, tangage: borne(vue.tangage + vitesse.tangage, -0.38, 0.32) };
        vitesse = { lacet: vitesse.lacet * 0.9, tangage: vitesse.tangage * 0.9 };
        sale = true;
      }

      // La salle s'allume : l'ambiance, puis chaque projecteur, puis la lumière traverse l'œuvre.
      const s = (maintenant - debutIntro) / 1000;
      if (entre && mouvement && etat.ambiance < AMBIANCE) {
        etat.ambiance = 0.02 + (AMBIANCE - 0.02) * sortie(borne(s / 3.2, 0, 1));
        sale = true;
      }
      for (let i = 0; i < N; i++) {
        const a = allumage[i];
        if (a === null || a === undefined) continue;
        if (!mouvement) {
          if (etat.projecteurs[i] !== 1) {
            etat.projecteurs[i] = 1;
            etat.reveles[i] = 1;
            sale = true;
          }
          continue;
        }
        if (etat.reveles[i]! >= 1) continue;
        etat.projecteurs[i] = sortie(borne((s - a) / 1.1, 0, 1));
        etat.reveles[i] = borne((s - a - 0.45) / 1.7, 0, 1);
        sale = true;
      }

      if (sale) {
        sale = false;
        etat.pose = vue;
        etat.champ = champ;
        etat.decalageX = vue.decX;
        etat.decalageY = vue.decY;
        salle.dessiner(etat, { l: W, h: H, dpr });
        placerBoutons();
      }
    };

    // Retour depuis la page d'une œuvre : face à elle, à quatre mètres.
    const depuis = PLACES.findIndex((p) => p.slug === new URLSearchParams(window.location.search).get('oeuvre'));
    if (depuis >= 0) {
      const p = PLACES[depuis]!;
      const [x, z] = dansLaSalle(p.centre[0] + p.normale[0] * 400, p.centre[2] + p.normale[2] * 400);
      vue = { x, y: REGARD, z, lacet: faceA(p.normale), tangage: -0.02, decX: 0, decY: 0 };
    }

    // Ordre d'allumage : ce que l'on voit d'abord, puis le reste.
    const rangs = PLACES.map((p, i) => {
      const angle = Math.abs(ecartAngle(vue.lacet, Math.atan2(-(p.centre[0] - vue.x), -(p.centre[2] - vue.z))));
      return { i, angle };
    })
      .sort((a, b) => a.angle - b.angle)
      .map((r) => r.i);
    let entre = false;
    const pretes: number[] = [];
    const programmer = (i: number) => {
      const s = (performance.now() - debutIntro) / 1000;
      allumage[i] = Math.max(s, 0.9 + rangs.indexOf(i) * 0.2);
      sale = true;
    };
    const surPhoto = (i: number) => {
      if (entre) programmer(i);
      else pretes.push(i);
    };
    const entrer = () => {
      if (entre) return;
      entre = true;
      // Titre et aide paraissent avec la lumière (bloc Salle d'exposition de globals.css).
      el.dataset.allumee = '';
      debutIntro = performance.now();
      pretes.forEach(programmer);
    };

    mesurer();
    let prepare = false;
    const preparer = () => {
      if (prepare) return;
      prepare = true;
      if (!webglDisponible()) {
        setRendu('aucun');
        return;
      }
      void import('./rendu-salle')
        .then(({ creerSalle }) => {
          return creerSalle(
            canvas,
            PLACES,
            SOURCES,
            () => {
              salle?.detruire();
              salle = null;
              setRendu('aucun');
            },
            (i) => surPhoto(i),
          );
        })
        .then((s) => {
          if (detruit) return s.detruire();
          salle = s;
          setRendu('3d');
          sale = true;
        })
        .catch(() => setRendu('aucun'));
    };
    raf = requestAnimationFrame(image);
    // Préparée une hauteur d'écran avant d'y arriver, mais pas pendant l'intro
    // de l'ouverture (la compilation de la salle saccaderait son animation) :
    // à la fin de l'intro (Entree.tsx), ou tout de suite si la salle est déjà
    // à l'écran (retour depuis une œuvre). Allumée une fois en place.
    let proche = false;
    const peutPreparer = () => window.__galineIntro !== 'en cours';
    const surFinIntro = () => proche && preparer();
    window.addEventListener('galine:intro-finie', surFinIntro);
    const approche = new IntersectionObserver(
      ([e]) => {
        proche = Boolean(e?.isIntersecting);
        if (proche && peutPreparer()) preparer();
      },
      { rootMargin: '100% 0px' },
    );
    approche.observe(scene);
    // Salle en place (entière à l'écran) : au toucher, elle garde les gestes,
    // la page ne défile plus (data-fixe, bloc Salle d'exposition de globals.css).
    const entree = new IntersectionObserver(
      ([e]) => {
        el.toggleAttribute('data-fixe', Boolean(e?.isIntersecting) && e!.intersectionRatio >= 0.99);
        if (!e?.isIntersecting) return;
        preparer();
        if (e.intersectionRatio >= 0.9) entrer();
      },
      { threshold: [0, 0.9, 0.99] },
    );
    entree.observe(scene);

    // Glisser : regarder autour de soi (dans la salle) ou parcourir la toile (de près).
    const pointeurs = new Map<number, { x: number; y: number }>();
    let depart: { x: number; y: number; t: number } | null = null;
    let glisse = false;
    let pincement = 0;
    const surBas = (e: PointerEvent) => {
      if (e.button !== 0 || (e.target as HTMLElement).closest('.expo-cartel, .expo-commandes')) return;
      pointeurs.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pointeurs.size === 1) {
        depart = { x: e.clientX, y: e.clientY, t: performance.now() };
        glisse = false;
        vitesse = { lacet: 0, tangage: 0 };
      } else if (pointeurs.size === 2) {
        const [a, b] = [...pointeurs.values()] as [{ x: number; y: number }, { x: number; y: number }];
        pincement = Math.hypot(a.x - b.x, a.y - b.y);
        glisse = true;
      }
    };
    const surMouvement = (e: PointerEvent) => {
      const avant = pointeurs.get(e.pointerId);
      if (!avant || !depart) return;
      const dx = e.clientX - avant.x;
      const dy = e.clientY - avant.y;
      pointeurs.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (!glisse && Math.hypot(e.clientX - depart.x, e.clientY - depart.y) > 7) glisse = true;
      if (!glisse || vol) return;
      if (pointeurs.size === 2 && modeCourant === 'oeuvre') {
        const [a, b] = [...pointeurs.values()] as [{ x: number; y: number }, { x: number; y: number }];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (pincement > 0) zoomer(pincement / d, (a.x + b.x) / 2 - scene.getBoundingClientRect().left, (a.y + b.y) / 2 - scene.getBoundingClientRect().top);
        pincement = d;
        return;
      }
      if (modeCourant === 'salle') {
        const k = champ / H;
        vitesse = { lacet: dx * k, tangage: -dy * k * 0.7 };
        vue = { ...vue, lacet: vue.lacet + dx * k, tangage: borne(vue.tangage - dy * k * 0.7, -0.38, 0.32) };
        sale = true;
      } else if (oeuvre !== null && pres.d < ajuste(oeuvre) - 0.5) deplacer(dx, dy);
    };
    const surHaut = (e: PointerEvent) => {
      if (!pointeurs.has(e.pointerId)) return;
      pointeurs.delete(e.pointerId);
      if (pointeurs.size > 0 || !depart) return;
      const r = scene.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      const ecart = e.clientX - depart.x;
      // De près, sans zoom : un glissé franc passe à l'œuvre voisine.
      if (glisse && modeCourant === 'oeuvre' && oeuvre !== null && pres.d >= ajuste(oeuvre) - 0.5 && Math.abs(ecart) > 70) {
        voisine(ecart < 0 ? 1 : -1);
      }
      if (!mouvement) vitesse = { lacet: 0, tangage: 0 };
      depart = null;
      if (glisse || e.type === 'pointercancel') return;
      // Un toucher : sur une œuvre, le bouton s'en charge (clic).
      if ((e.target as HTMLElement).closest('[data-oeuvre]')) return;
      if (modeCourant === 'oeuvre') {
        revenir();
        return;
      }
      const cible = salle?.viser(x, y);
      if (!cible) return;
      const [px, , pz] = cible.point;
      if (cible.normale[1] === 1) {
        const [cx, cz] = dansLaSalle(px, pz);
        voler({ ...vue, x: cx, z: cz });
      } else {
        // Un mur : s'arrêter à trois mètres, face à lui.
        const [cx, cz] = dansLaSalle(px + cible.normale[0] * 300, pz + cible.normale[2] * 300);
        voler({ ...vue, x: cx, z: cz, lacet: vue.lacet + ecartAngle(vue.lacet, faceA(cible.normale)), tangage: -0.02 });
      }
    };
    const surMolette = (e: WheelEvent) => {
      if (modeCourant !== 'oeuvre') return;
      e.preventDefault();
      const r = scene.getBoundingClientRect();
      zoomer(Math.exp(e.deltaY * 0.0016), e.clientX - r.left, e.clientY - r.top);
    };
    const surDoubleClic = (e: MouseEvent) => {
      if (modeCourant !== 'oeuvre' || oeuvre === null) return;
      const r = scene.getBoundingClientRect();
      zoomer(pres.d <= distanceMin(oeuvre) + 0.5 ? 1e3 : 0.4, e.clientX - r.left, e.clientY - r.top);
    };
    const surClic = (e: MouseEvent) => {
      const bouton = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-oeuvre]');
      if (!bouton) return;
      if (glisse && e.detail > 0) {
        e.preventDefault();
        return;
      }
      const i = Number(bouton.dataset.oeuvre);
      if (modeCourant === 'oeuvre' && oeuvre === i) {
        // Toucher l'œuvre regardée : s'approcher de la matière à cet endroit.
        const r = scene.getBoundingClientRect();
        if (e.detail > 0) zoomer(pres.d <= distanceMin(i) + 0.5 ? 1e3 : 0.5, e.clientX - r.left, e.clientY - r.top);
        return;
      }
      approcher(i);
      if (e.detail === 0) requestAnimationFrame(() => titreCartel.current?.focus({ preventScroll: true }));
    };
    // Au clavier, une œuvre qui reçoit le focus se tourne vers le visiteur.
    let pointeurRecent = 0;
    const surFocus = (e: FocusEvent) => {
      const bouton = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-oeuvre]');
      if (!bouton || focusRendu || modeCourant !== 'salle' || performance.now() - pointeurRecent < 600) return;
      regarder(Number(bouton.dataset.oeuvre));
    };
    const surPointeur = () => (pointeurRecent = performance.now());
    const surTouche = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && modeCourant === 'oeuvre') {
        e.preventDefault();
        revenir();
      } else if (modeCourant === 'oeuvre' && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
        e.preventDefault();
        voisine(e.key === 'ArrowRight' ? 1 : -1);
      } else if (modeCourant === 'oeuvre' && (e.key === '+' || e.key === '=' || e.key === '-')) {
        e.preventDefault();
        zoomer(e.key === '-' ? 1.5 : 1 / 1.5);
      } else if (modeCourant === 'salle' && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
        e.preventDefault();
        voler({ ...vue, lacet: vue.lacet + (e.key === 'ArrowLeft' ? 0.35 : -0.35) }, 0.5, false);
      } else if (modeCourant === 'salle' && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
        e.preventDefault();
        const pas = e.key === 'ArrowUp' ? 140 : -140;
        const [x, z] = dansLaSalle(vue.x - Math.sin(vue.lacet) * pas, vue.z - Math.cos(vue.lacet) * pas);
        voler({ ...vue, x, z }, 0.6, false);
      }
    };

    scene.addEventListener('pointerdown', surBas);
    scene.addEventListener('pointerdown', surPointeur, { capture: true });
    window.addEventListener('pointermove', surMouvement);
    window.addEventListener('pointerup', surHaut);
    window.addEventListener('pointercancel', surHaut);
    scene.addEventListener('wheel', surMolette, { passive: false });
    scene.addEventListener('dblclick', surDoubleClic);
    scene.addEventListener('click', surClic);
    el.addEventListener('focusin', surFocus);
    // Au clavier, sur la page : le focus peut être resté sur le corps du document.
    const surToucheGlobale = (e: KeyboardEvent) => {
      if (e.defaultPrevented) return;
      const dedans = el.contains(e.target as Node);
      // Hors de la salle, seulement de près (Échap, flèches) : sinon les flèches font défiler la page.
      if (!dedans && (e.target !== document.body || modeCourant !== 'oeuvre')) return;
      surTouche(e);
    };
    window.addEventListener('keydown', surToucheGlobale);

    const observateur = new ResizeObserver(() => {
      mesurer();
      majZoom();
    });
    observateur.observe(scene);
    const io = new IntersectionObserver(([e]) => {
      visible = Boolean(e?.isIntersecting);
      sale = true;
    });
    io.observe(scene);

    return () => {
      detruit = true;
      cancelAnimationFrame(raf);
      scene.removeEventListener('pointerdown', surBas);
      scene.removeEventListener('pointerdown', surPointeur, { capture: true });
      window.removeEventListener('pointermove', surMouvement);
      window.removeEventListener('pointerup', surHaut);
      window.removeEventListener('pointercancel', surHaut);
      scene.removeEventListener('wheel', surMolette);
      scene.removeEventListener('dblclick', surDoubleClic);
      scene.removeEventListener('click', surClic);
      el.removeEventListener('focusin', surFocus);
      window.removeEventListener('keydown', surToucheGlobale);
      observateur.disconnect();
      io.disconnect();
      approche.disconnect();
      entree.disconnect();
      window.removeEventListener('galine:intro-finie', surFinIntro);
      salle?.detruire();
    };
  }, []);

  const o = courante !== null ? OEUVRES[courante]! : null;

  // La galerie de repli vient de paraître : ses déclencheurs se recalculent.
  useEffect(() => {
    if (rendu === 'aucun') window.dispatchEvent(new Event('resize'));
  }, [rendu]);

  return (
    <section ref={racine} id="galerie" aria-labelledby="expo-titre" className="expo" data-mode={mode} data-rendu={rendu}>
      <div className="expo-scene" data-scene>
        <canvas aria-hidden="true" className="expo-canvas" />

        <div className="expo-oeuvres">
          {OEUVRES.map((oe, i) => (
            <button
              key={oe.slug}
              type="button"
              className="expo-oeuvre"
              data-oeuvre={i}
              data-courante={courante === i || undefined}
              aria-label={`S’approcher de « ${oe.titre} »`}
              style={{ '--expo-l': PLACES[i]!.l } as CSSProperties}
            >
              <span aria-hidden="true" className="expo-etiquette">
                {oe.titre}
              </span>
            </button>
          ))}
        </div>

        <header className="expo-entete" inert={mode === 'oeuvre'}>
          <p className="rubrique">Galerie</p>
          <Titre id="expo-titre" className="mt-3 font-serif text-[clamp(1.6rem,2.2vw,2rem)] leading-none">
            La salle
          </Titre>
          <p className="mt-4 max-w-[30ch] text-sm text-pierre">
            Quinze œuvres originales, à leur taille réelle.
          </p>
          {/* La sortie vers le bas : au toucher, la salle en place ne laisse plus défiler la page. */}
          <p className="expo-sortie mt-4">
            <a
              href="#index-des-oeuvres"
              className="lien rubrique !text-ivoire/80"
              onClick={(e) => {
                e.preventDefault();
                const reduit = matchMedia('(prefers-reduced-motion: reduce)').matches;
                document.getElementById('index-des-oeuvres')?.scrollIntoView({ behavior: reduit ? 'auto' : 'smooth' });
              }}
            >
              Index des œuvres <span aria-hidden="true">↓</span>
            </a>
          </p>
        </header>

        <p className="expo-aide" aria-hidden={mode === 'oeuvre'}>
          Glissez pour regarder autour de vous. Touchez une œuvre pour vous en approcher.
        </p>

        {o && courante !== null && (
          <aside className="expo-cartel" aria-labelledby="expo-cartel-titre">
            <div className="expo-cartel-tete">
              <div>
                <h2
                  id="expo-cartel-titre"
                  ref={titreCartel}
                  tabIndex={-1}
                  className={`titre-oeuvre leading-tight outline-none ${large ? 'text-[clamp(1.35rem,1.7vw,1.6rem)]' : 'text-[1.15rem]'}`}
                >
                  {o.titre}
                </h2>
                <p className={`text-sm text-pierre ${large ? 'mt-2' : 'mt-1'}`}>{dimensions(o.format)}</p>
              </div>
              {!large && (
                <button type="button" className="bouton !px-0 w-11 shrink-0 text-base" aria-label="Revenir dans la salle" onClick={() => commandes.current?.revenir()}>
                  ×
                </button>
              )}
            </div>
            {/* Écran étroit : la description reste sur la page de l'œuvre (« Voir l'œuvre »). */}
            {large && o.description && <p className="expo-description mt-5 text-[0.95rem] leading-relaxed">{o.description}</p>}
            {large && o.mention && <p className="mt-3 text-sm text-pierre">{o.mention}</p>}
            {large && (
              <p className="mt-5">
                <Link href={`/oeuvres/${o.slug}/`} className="lien">
                  Voir l’œuvre <span aria-hidden="true">→</span>
                </Link>
              </p>
            )}
            <div className="expo-commandes">
              <div className="flex gap-2">
                <button type="button" className="bouton !px-0 w-11" aria-label="Éloigner" onClick={() => commandes.current?.zoomer(1.5)} disabled={!zoom.possible || zoom.auMin}>
                  −
                </button>
                <button type="button" className="bouton !px-0 w-11" aria-label="Approcher la matière" onClick={() => commandes.current?.zoomer(1 / 1.5)} disabled={!zoom.possible || zoom.auMax}>
                  +
                </button>
              </div>
              <div className="flex gap-2">
                <button type="button" className="bouton !px-0 w-11" aria-label="Œuvre précédente" onClick={() => commandes.current?.voisine(-1)}>
                  ←
                </button>
                <button type="button" className="bouton !px-0 w-11" aria-label="Œuvre suivante" onClick={() => commandes.current?.voisine(1)}>
                  →
                </button>
              </div>
              {large ? (
                <button type="button" className="bouton" onClick={() => commandes.current?.revenir()}>
                  Revenir dans la salle
                </button>
              ) : (
                <Link href={`/oeuvres/${o.slug}/`} className="lien ml-auto text-sm">
                  Voir l’œuvre <span aria-hidden="true">→</span>
                </Link>
              )}
            </div>
            {large && zoom.possible && <p className="mt-4 text-xs text-pierre">Pour voir la matière de près : +, molette ou pincement.</p>}
          </aside>
        )}
      </div>

      {/* Index : toutes les œuvres d'un coup d'œil, dans l'ordre de la visite.
          Seul endroit du site où les œuvres sont numérotées. */}
      <nav id="index-des-oeuvres" aria-labelledby="expo-index-titre" className="galerie-index expo-index">
        <h2 id="expo-index-titre" className="rubrique">
          Index des œuvres
        </h2>
        <ol className="mt-8 grid gap-x-12 sm:grid-cols-2 lg:grid-cols-3">
          {OEUVRES.map((oe, i) => (
            <li key={oe.slug} className="border-t border-trait">
              <Link href={`/oeuvres/${oe.slug}/`} className="group flex items-baseline gap-4 py-3">
                <span className="rubrique w-6 tabular-nums">{String(i + 1).padStart(2, '0')}</span>
                <span className="titre-oeuvre text-[1.05rem] transition-colors duration-500 group-hover:text-champagne">
                  {oe.titre}
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </nav>

      {/* Sans WebGL ni JavaScript : la galerie en salles successives. */}
      {repli && <div className="expo-repli">{repli}</div>}
    </section>
  );
}
