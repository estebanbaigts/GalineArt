'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { Photo } from '@/components/oeuvre/Photo';
import { arrivee, photoDe, photoPrete, rendre } from '@/components/oeuvre/lumiere';
import { webglDisponible } from '@/components/visionneuse/rendu-webgl';
import { dimensions, oeuvreParSlug } from '@/content/oeuvres';
import { accrocher, type Mur } from './accrochage';
import { cadresDesOeuvres } from './cadres';
import type { Piece } from './piece-3d';

const CADRES = cadresDesOeuvres();
const OEUVRES = CADRES.map((c) => oeuvreParSlug(c.slug)!);
const N = CADRES.length;

/** Longueurs de défilement, en hauteurs d'écran. */
const DEBUT = 0.8;
const TRAJET = 0.55;
const ARRET = 0.5;
const RETOUR = 1;
const FIN = 0.9;
const TOTAL = DEBUT + N * (TRAJET + ARRET) + RETOUR + FIN;
/** Début de l'arrêt devant l'œuvre i, et de la vue d'ensemble finale. */
const arretOeuvre = (i: number) => DEBUT + i * (TRAJET + ARRET) + TRAJET;
const ARRET_FINAL = DEBUT + N * (TRAJET + ARRET) + RETOUR;

/** Ce que montre l'écran : le point du mur au centre (cm) et l'échelle (px par cm). */
type Vue = { x: number; y: number; s: number };
type Arret = { debut: number; fin: number; vue: Vue; oeuvre: number | null };

const borne = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const doux = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

/**
 * MAQUETTE — la galerie comme une visite, sur le mur d'atelier.
 *
 * Toutes les œuvres sont accrochées sur un seul mur, à leur taille réelle
 * (accrochage.ts). Au départ, on voit le mur entier dans la pénombre : tout
 * son travail d'un regard. En défilant, on s'approche de la première œuvre :
 * son projecteur s'allume, la lumière la traverse, son ombre se forme sur le
 * mur (components/oeuvre/lumiere.ts) ; puis on glisse vers la suivante.
 * À la fin, on recule : le mur entier, toutes les œuvres éclairées. Toucher
 * une œuvre y emmène ; toucher celle qu'on regarde ouvre sa page.
 *
 * La caméra regarde toujours le mur de face : une œuvre n'est jamais vue de
 * biais, seulement plus ou moins grande, et toutes gardent leurs tailles
 * relatives. Les photographies sont des img posées par-dessus la salle
 * (piece-3d.ts), à la place que leur donne la même caméra : la salle
 * n'éclaire jamais une œuvre ; éteinte, une œuvre est seulement assombrie.
 */
export function Visite() {
  const racine = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = racine.current!;
    const scene = el.querySelector<HTMLElement>('[data-scene]')!;
    const canvas = el.querySelector<HTMLCanvasElement>('canvas')!;
    const liens = [...el.querySelectorAll<HTMLAnchorElement>('[data-oeuvre]')];
    const porteurs = liens.map((l) => l.querySelector<HTMLElement>('.visite-porteur')!);
    const cartels = [...el.querySelectorAll<HTMLElement>('[data-cartel]')];
    const mouvement = matchMedia('(prefers-reduced-motion: no-preference)').matches;

    let detruit = false;
    let piece: Piece | null = null;
    let W = 0;
    let H = 0;
    let focale = 1;
    let R = 1;
    let mur: Mur | null = null;
    let arrets: Arret[] = [];

    // Mise en page : le mur suit la forme de l'écran ; chaque œuvre est
    // posée à sa taille la plus grande (R px par cm), puis réduite par la caméra.
    const mesurer = () => {
      const r = scene.getBoundingClientRect();
      W = r.width;
      H = r.height;
      focale = 0.62 * (W + H);
      const paysage = W >= 900 && W > H;
      mur = accrocher(CADRES, (W * 0.84) / (H * 0.6));
      const proche = Math.min((H * 0.62) / 150, (W * 0.8) / 110);
      R = proche;
      // Le mur entier, posé sur le sol : le sol au bas de l'écran (sous les
      // cartels), le haut de l'accrochage sous la navigation.
      const sEnsemble = Math.min((W * 0.84) / (mur.droite - mur.gauche), (H * 0.64) / mur.haut);
      const ensemble: Vue = { x: (mur.gauche + mur.droite) / 2, y: (H * 0.34) / sEnsemble, s: sEnsemble };
      const devant = (i: number): Vue => {
        const p = mur!.places[i]!;
        const s = Math.min(proche, (W * 0.78) / p.l, (H * 0.64) / p.h);
        // Au bureau, l'œuvre un peu à droite (le cartel est à gauche) ; au téléphone, un peu haute (cartel dessous).
        return paysage ? { x: p.x - (W * 0.09) / s, y: p.y, s } : { x: p.x, y: p.y - (H * 0.07) / s, s };
      };
      arrets = [
        { debut: 0, fin: DEBUT, vue: ensemble, oeuvre: null },
        ...CADRES.map((_, i) => ({ debut: arretOeuvre(i), fin: arretOeuvre(i) + ARRET, vue: devant(i), oeuvre: i })),
        { debut: ARRET_FINAL, fin: TOTAL, vue: ensemble, oeuvre: null },
      ];
      mur.places.forEach((p, i) => {
        liens[i]!.style.width = `${p.l * R}px`;
        liens[i]!.style.height = `${p.h * R}px`;
      });
      scene.style.setProperty('--visite-cm', String(R));
    };

    /** La vue à une position du défilement (en hauteurs d'écran). */
    const vueA = (pos: number): { vue: Vue; courant: number | null; dansArret: boolean } => {
      for (let k = 0; k < arrets.length; k++) {
        const a = arrets[k]!;
        if (pos <= a.fin) {
          if (pos >= a.debut || k === 0) return { vue: a.vue, courant: a.oeuvre, dansArret: true };
          const avant = arrets[k - 1]!;
          const t = doux((pos - avant.fin) / (a.debut - avant.fin));
          const marche = avant.oeuvre !== null && a.oeuvre !== null;
          let s = Math.exp(Math.log(avant.vue.s) + (Math.log(a.vue.s) - Math.log(avant.vue.s)) * t);
          // D'une œuvre à la suivante, on recule d'un pas, puis on revient.
          if (marche) s *= 1 - 0.16 * Math.sin(Math.PI * t);
          return {
            vue: { x: avant.vue.x + (a.vue.x - avant.vue.x) * t, y: avant.vue.y + (a.vue.y - avant.vue.y) * t, s },
            courant: t < 0.5 ? avant.oeuvre : a.oeuvre,
            dansArret: false,
          };
        }
      }
      const a = arrets[arrets.length - 1]!;
      return { vue: a.vue, courant: null, dansArret: true };
    };

    // Lumière des œuvres : une fois allumée, une œuvre le reste.
    const allume = new Float32Array(N);
    const demande = new Uint8Array(N);
    const allumer = (i: number, retard = 0) => {
      if (demande[i]) return;
      demande[i] = 1;
      const porteur = porteurs[i]!;
      if (!mouvement) {
        allume[i] = 1;
        rendre(porteur);
        return;
      }
      void photoPrete(photoDe(porteur)).then(() => {
        if (detruit) return;
        window.setTimeout(() => {
          if (detruit) return;
          demande[i] = 2;
          arrivee(porteur, { source: 'haut-gauche', duree: 1.8 }).play();
        }, retard);
      });
    };

    let defilement = 0;
    let position = 0;
    let visible = true;
    let raf = 0;
    let avant = performance.now();
    const debut = avant;
    let actif = -2;

    const lireDefilement = () => {
      const haut = el.getBoundingClientRect().top;
      defilement = borne(-haut / (H || 1), 0, TOTAL);
    };

    const image = (maintenant: number) => {
      raf = requestAnimationFrame(image);
      const dt = Math.min(0.1, (maintenant - avant) / 1000);
      avant = maintenant;
      if (!visible || !mur) return;
      lireDefilement();
      position += (defilement - position) * (mouvement ? 0.1 : 1);
      if (Math.abs(defilement - position) < 0.0005) position = defilement;
      const { vue, courant, dansArret } = vueA(mouvement ? position : 0);

      // Les projecteurs s'allument à l'approche ; tous au retour vers le mur entier.
      for (let i = 0; i < N; i++) if (position > arretOeuvre(i) - TRAJET * 0.35) allumer(i);
      if (position > ARRET_FINAL - RETOUR * 0.6) for (let i = 0; i < N; i++) allumer(i, i * 90);
      if (!mouvement) for (let i = 0; i < N; i++) allumer(i);
      let eclairees = 0;
      for (let i = 0; i < N; i++) {
        if (demande[i] === 2 || (!mouvement && demande[i])) allume[i] = Math.min(1, allume[i]! + dt / 1.5);
        eclairees += allume[i]!;
      }

      // Les œuvres, à leur place.
      mur.places.forEach((p, i) => {
        const x = W / 2 + (p.x - p.l / 2 - vue.x) * vue.s;
        const y = H / 2 + (vue.y - p.y - p.h / 2) * vue.s;
        liens[i]!.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${(vue.s / R).toFixed(5)})`;
      });

      // Le cartel de l'œuvre que l'on regarde (ou celui du mur entier).
      const nouveau = dansArret ? (courant ?? (position < DEBUT + 0.01 ? -1 : N)) : -2;
      if (nouveau !== actif) {
        actif = nouveau;
        cartels.forEach((c) => {
          const cle = Number(c.dataset.cartel);
          c.toggleAttribute('data-actif', cle === actif);
        });
        el.dataset.courant = courant === null ? '' : String(courant);
      }

      piece?.dessiner(
        {
          camera: { x: vue.x, y: vue.y, z: focale / vue.s },
          focale,
          plafond: mur.plafond,
          ambiance: 0.17 + 0.33 * (eclairees / N),
          temps: (maintenant - debut) / 1000,
          projecteurs: mur.places.map((p, i) => ({
            x: p.x,
            y: p.y,
            rayon: 0.5 * Math.hypot(p.l, p.h) + 26,
            intensite: 1 - (1 - allume[i]!) ** 2,
          })),
        },
        { l: W, h: H, echelle: W < 700 ? 0.75 : Math.min(window.devicePixelRatio || 1, 1.25) },
      );
    };

    mesurer();
    el.dataset.anime = '';
    if (!mouvement) for (let i = 0; i < N; i++) allumer(i);
    raf = requestAnimationFrame(image);

    if (webglDisponible()) {
      void import('./piece-3d')
        .then(({ creerPiece }) =>
          creerPiece(canvas, () => {
            piece?.detruire();
            piece = null;
            el.dataset.salle = 'css';
          }),
        )
        .then((p) => {
          if (detruit) p.detruire();
          else {
            piece = p;
            el.dataset.salle = '3d';
          }
        })
        .catch(() => {
          el.dataset.salle = 'css';
        });
    } else el.dataset.salle = 'css';

    // Aller à une œuvre : au milieu de son arrêt.
    const versOeuvre = (i: number, comportement: ScrollBehavior) => {
      const haut = el.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({ top: haut + (arretOeuvre(i) + ARRET / 2) * H, behavior: comportement });
    };
    const surClic = (e: MouseEvent) => {
      const lien = (e.target as HTMLElement).closest<HTMLAnchorElement>('[data-oeuvre]');
      if (!lien || !mouvement) return;
      const i = Number(lien.dataset.oeuvre);
      if (el.dataset.courant === String(i)) return;
      e.preventDefault();
      versOeuvre(i, 'smooth');
    };
    const surFocus = (e: FocusEvent) => {
      const lien = (e.target as HTMLElement).closest<HTMLAnchorElement>('[data-oeuvre]');
      if (lien && mouvement) versOeuvre(Number(lien.dataset.oeuvre), 'instant' as ScrollBehavior);
    };
    el.addEventListener('click', surClic);
    el.addEventListener('focusin', surFocus);

    const observateur = new ResizeObserver(() => mesurer());
    observateur.observe(scene);
    const io = new IntersectionObserver(([e]) => {
      visible = Boolean(e?.isIntersecting);
    });
    io.observe(el);

    return () => {
      detruit = true;
      cancelAnimationFrame(raf);
      el.removeEventListener('click', surClic);
      el.removeEventListener('focusin', surFocus);
      observateur.disconnect();
      io.disconnect();
      piece?.detruire();
      porteurs.forEach(rendre);
      delete el.dataset.anime;
    };
  }, []);

  return (
    <section ref={racine} aria-labelledby="visite-titre" className="visite" style={{ '--visite-longueur': TOTAL } as React.CSSProperties}>
      <div className="visite-scene" data-scene>
        <canvas aria-hidden="true" className="visite-canvas" />
        {/* Pénombre en haut (navigation) et en bas (cartels), sous les œuvres : jamais sur elles. */}
        <div aria-hidden="true" className="visite-voile" />
        <div className="visite-mur">
          {OEUVRES.map((o, i) => (
            <Link key={o.slug} href={`/oeuvres/${o.slug}/`} className="visite-oeuvre" data-oeuvre={i} aria-label={o.titre}>
              <div className="visite-porteur">
                <Photo
                  oeuvre={o}
                  decorative
                  sizes={`(min-aspect-ratio: 1/1) ${Math.round(CADRES[i]!.l * 0.3)}vw, ${Math.min(90, Math.round(CADRES[i]!.l * 0.75))}vw`}
                  imgClassName="visite-photo"
                />
              </div>
            </Link>
          ))}
        </div>

        <div className="visite-cartels">
          <div data-cartel="-1" className="visite-cartel" data-actif="">
            <p className="rubrique">Galerie</p>
            <h2 id="visite-titre" className="mt-3 font-serif text-[clamp(2rem,3.4vw,3.2rem)] leading-none">
              Le mur d’atelier
            </h2>
            <p className="mt-4 max-w-[30ch] text-sm text-pierre">Œuvres originales, à l’échelle les unes des autres. Défilez : la visite commence.</p>
          </div>
          {OEUVRES.map((o, i) => (
            <div key={o.slug} data-cartel={i} className="visite-cartel">
              <p className="titre-oeuvre text-[clamp(1.6rem,2.4vw,2.3rem)] leading-tight">{o.titre}</p>
              <p className="mt-2 text-sm text-pierre">
                {o.composition} · {dimensions(o.format)}
              </p>
              <p className="mt-4">
                <Link href={`/oeuvres/${o.slug}/`} className="lien text-sm" tabIndex={-1}>
                  Voir l’œuvre <span aria-hidden="true">→</span>
                </Link>
              </p>
            </div>
          ))}
          <div data-cartel={N} className="visite-cartel">
            <p className="font-serif text-[clamp(1.8rem,3vw,2.8rem)] leading-none">Toutes les œuvres</p>
            <p className="mt-3 max-w-[30ch] text-sm text-pierre">Choisissez une œuvre pour vous en approcher.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
