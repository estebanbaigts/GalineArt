'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { Oeuvre } from '@/content/oeuvres';
import { native, url, type Photo } from '@/lib/photos';
import type { Rendu, Vue } from './rendu';
import { creerRenduDom } from './rendu-dom';
import { creerRenduWebgl, webglDisponible } from './rendu-webgl';

/** Marge autour de l'œuvre quand elle est montrée en entier. */
const MARGE = 0.9;
/** Rayon du faisceau, en part du plus petit côté de la scène. */
const RAYON = 0.42;
/** Largeur du plan de situation (vignette de l'œuvre entière), en pixels CSS. */
const PLAN = 112;
/** Délai sans geste avant que la lumière reprenne sa course lente. */
const REPOS_MS = 2600;

type Etat = {
  zoom: number; // 1 : l'œuvre entière
  cx: number; // point de la photo (en pixels de photo) placé au centre de la scène
  cy: number;
};

/**
 * Exploration d'une œuvre en plein écran : zoom sur la matière et lumière
 * qui révèle la surface.
 *
 * - Zoom : molette, pincement, double-clic, boutons, touches + − 0.
 *   Plafonné à la résolution de la photographie (un pixel de photo pour un
 *   pixel CSS) : au-delà, on ne verrait que des pixels agrandis.
 * - Déplacement : glisser, ou flèches du clavier.
 * - Lumière (touche L) : suit le pointeur ; au repos, elle parcourt
 *   lentement l'œuvre. Éteinte, la photographie est montrée intacte.
 * - WebGL (Three.js) si disponible, sinon rendu CSS équivalent.
 * - « Mouvement réduit » : pas d'animation, lumière éteinte au départ.
 * - `clair` (toile en grande partie noire, content/murs.ts) : fond craie, et
 *   lumière éteinte au départ, pour que rien n'assombrisse les noirs ; le
 *   visiteur peut l'allumer.
 */
export function Visionneuse({
  oeuvre,
  photo,
  apercu,
  classeApercu,
  classeBouton,
  clair = false,
}: {
  oeuvre: Oeuvre;
  photo: Photo;
  clair?: boolean;
  /** Photo de la page : un clic dessus ouvre aussi l'exploration. */
  apercu?: React.ReactNode;
  classeApercu?: string;
  classeBouton?: string;
}) {
  const dialogue = useRef<HTMLDialogElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  const plan = useRef<HTMLDivElement>(null);
  const cadre = useRef<HTMLDivElement>(null);
  const [ouverte, setOuverte] = useState(false);
  const [zoomAffiche, setZoomAffiche] = useState(1);
  const [zoomMax, setZoomMax] = useState(1);
  const [lumiere, setLumiere] = useState(true);
  const [annonce, setAnnonce] = useState('');
  const [moteur, setMoteur] = useState<'webgl' | 'css' | null>(null);

  // État courant (animé) et cible, hors de React pour l'animation image par image.
  const etat = useRef<Etat>({ zoom: 1, cx: photo.largeur / 2, cy: photo.hauteur / 2 });
  const cible = useRef<Etat>({ zoom: 1, cx: photo.largeur / 2, cy: photo.hauteur / 2 });
  const pointeur = useRef<{ x: number; y: number } | null>(null);
  const dernierGeste = useRef(0);
  const forceLumiere = useRef(0);
  const lumiereRef = useRef(lumiere);
  const relancer = useRef<() => void>(() => {});
  const commandes = useRef<{ zoomer: (facteur: number) => void; ajuster: () => void }>({
    zoomer: () => {},
    ajuster: () => {},
  });

  const ouvrir = () => {
    const reduit = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setLumiere(!reduit && !clair);
    setOuverte(true);
  };

  useEffect(() => {
    if (ouverte) dialogue.current?.showModal();
  }, [ouverte]);

  const fermer = useCallback(() => {
    dialogue.current?.close();
  }, []);

  // Scène : moteur de rendu, gestes, boucle d'animation.
  useEffect(() => {
    if (!ouverte || !scene.current) return;
    const el = scene.current;
    const reduit = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const source = native(oeuvre.slug, photo);
    let rendu: Rendu | null = null;
    let annule = false;
    let raf = 0;
    const debut = performance.now();

    document.documentElement.style.overflow = 'hidden';
    etat.current = { zoom: 1, cx: photo.largeur / 2, cy: photo.hauteur / 2 };
    cible.current = { ...etat.current };
    forceLumiere.current = 0;
    dernierGeste.current = 0;

    const taille = () => ({ l: el.clientWidth, h: el.clientHeight });
    /** Pixels CSS par pixel de photo quand l'œuvre est montrée en entier. */
    const echelleAjustee = () => {
      const { l, h } = taille();
      return Math.min((l * MARGE) / photo.largeur, (h * MARGE) / photo.hauteur);
    };
    const maxZoom = () => Math.max(1, 1 / echelleAjustee());

    /** Garde la photo dans la scène : centrée si plus petite, sans bord vide sinon. */
    const borner = (e: Etat): Etat => {
      const { l, h } = taille();
      const s = echelleAjustee() * e.zoom;
      const zoom = Math.min(Math.max(e.zoom, 1), maxZoom());
      const borne = (c: number, dim: number, vue: number) => {
        const demi = vue / (2 * s);
        return dim * s <= vue ? dim / 2 : Math.min(Math.max(c, demi), dim - demi);
      };
      return { zoom, cx: borne(e.cx, photo.largeur, l), cy: borne(e.cy, photo.hauteur, h) };
    };

    /** Zoom autour d'un point de la scène, qui reste sous le pointeur. */
    const zoomerVers = (facteur: number, mx?: number, my?: number) => {
      const { l, h } = taille();
      const c = cible.current;
      const s = echelleAjustee() * c.zoom;
      const px = mx ?? l / 2, py = my ?? h / 2;
      const ix = c.cx + (px - l / 2) / s, iy = c.cy + (py - h / 2) / s;
      const zoom = Math.min(Math.max(c.zoom * facteur, 1), maxZoom());
      const s2 = echelleAjustee() * zoom;
      cible.current = borner({ zoom, cx: ix - (px - l / 2) / s2, cy: iy - (py - h / 2) / s2 });
      if (reduit) etat.current = { ...cible.current };
      relancer.current();
    };

    const vue = (t: number): Vue => {
      const { l, h } = taille();
      const e = etat.current;
      const s = echelleAjustee() * e.zoom;
      const gauche = l / 2 - e.cx * s, haut = h / 2 - e.cy * s;
      const rayon = Math.min(l, h) * RAYON;
      // Position de la lumière : le pointeur, ou au repos une course lente
      // (courbe de Lissajous, environ 40 s par cycle) sur la surface de l'œuvre.
      let x: number, y: number;
      const auRepos = !pointeur.current || t - dernierGeste.current > REPOS_MS;
      if (!auRepos && pointeur.current) {
        ({ x, y } = pointeur.current);
      } else {
        const k = (t - debut) / 1000;
        const pl = Math.min(photo.largeur * s, l), ph = Math.min(photo.hauteur * s, h);
        x = l / 2 + Math.sin(k * 0.16) * pl * 0.32;
        y = h / 2 + Math.sin(k * 0.23 + 1.1) * ph * 0.32;
        if (reduit) ({ x, y } = pointeur.current ?? { x: l / 2, y: h / 2 });
      }
      return {
        largeur: l,
        hauteur: h,
        dpr: Math.min(window.devicePixelRatio || 1, 2),
        gauche,
        haut,
        echelle: s,
        lumiere: { x, y, rayon, force: forceLumiere.current },
      };
    };

    // Plan de situation : la vignette de l'œuvre entière et le cadre de la
    // partie visible. Il n'apparaît qu'une fois zoomé.
    const situer = (v: Vue) => {
      const pl = plan.current, cd = cadre.current;
      if (!pl || !cd) return;
      const visible = etat.current.zoom > 1.02;
      pl.style.opacity = visible ? '1' : '0';
      pl.style.pointerEvents = visible ? 'auto' : 'none';
      if (!visible) return;
      const k = PLAN / photo.largeur;
      const x0 = Math.max(0, -v.gauche / v.echelle), y0 = Math.max(0, -v.haut / v.echelle);
      const x1 = Math.min(photo.largeur, (v.largeur - v.gauche) / v.echelle);
      const y1 = Math.min(photo.hauteur, (v.hauteur - v.haut) / v.echelle);
      Object.assign(cd.style, {
        transform: `translate(${x0 * k}px, ${y0 * k}px)`,
        width: `${(x1 - x0) * k}px`,
        height: `${(y1 - y0) * k}px`,
      });
    };

    // Boucle : tourne tant que quelque chose bouge, s'arrête sinon.
    let lisse: { x: number; y: number } | null = null;
    const image = (t: number) => {
      raf = 0;
      if (!rendu) return;
      const e = etat.current, c = cible.current;
      const k = reduit ? 1 : 0.18;
      e.zoom += (c.zoom - e.zoom) * k;
      e.cx += (c.cx - e.cx) * k;
      e.cy += (c.cy - e.cy) * k;
      const fCible = lumiereRef.current ? 1 : 0;
      forceLumiere.current += (fCible - forceLumiere.current) * (reduit ? 1 : 0.08);

      const v = vue(t);
      // La lumière glisse vers sa position plutôt que d'y sauter.
      if (!lisse || reduit) lisse = { x: v.lumiere.x, y: v.lumiere.y };
      else {
        lisse.x += (v.lumiere.x - lisse.x) * 0.14;
        lisse.y += (v.lumiere.y - lisse.y) * 0.14;
      }
      v.lumiere.x = lisse.x;
      v.lumiere.y = lisse.y;
      rendu.dessiner(v);
      situer(v);

      const bouge =
        Math.abs(c.zoom - e.zoom) > 1e-4 ||
        Math.abs(c.cx - e.cx) > 0.05 ||
        Math.abs(c.cy - e.cy) > 0.05 ||
        Math.abs(fCible - forceLumiere.current) > 1e-3;
      const lumiereAnimee = lumiereRef.current && !reduit;
      if (!bouge) Object.assign(e, c);
      setZoomAffiche((z) => (Math.abs(z - c.zoom) > 0.005 ? c.zoom : z));
      if (bouge || lumiereAnimee) raf = requestAnimationFrame(image);
    };
    relancer.current = () => {
      if (!raf) raf = requestAnimationFrame(image);
    };

    const demarrer = async () => {
      setZoomMax(maxZoom());
      if (webglDisponible()) {
        try {
          const r = await creerRenduWebgl(el, source, photo.largeur, photo.hauteur, clair ? 0xe7e2d9 : 0x0c0b0a, () => {
            // Contexte WebGL perdu (mémoire, pilote) : bascule sur le rendu CSS.
            rendu?.detruire();
            rendu = creerRenduDom(el, source, photo.largeur, photo.hauteur);
            setMoteur('css');
            relancer.current();
          });
          if (annule) return r.detruire();
          rendu = r;
          setMoteur('webgl');
        } catch {
          // Échec de WebGL (texture, contexte) : rendu CSS.
        }
      }
      if (!rendu && !annule) {
        rendu = creerRenduDom(el, source, photo.largeur, photo.hauteur);
        setMoteur('css');
      }
      relancer.current();
    };
    void demarrer();

    // Gestes : glisser, pincer, molette, double-clic.
    const contacts = new Map<number, { x: number; y: number }>();
    let pincement: { d: number } | null = null;
    const local = (e: PointerEvent | WheelEvent | MouseEvent) => {
      const r = el.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const bas = (e: PointerEvent) => {
      el.setPointerCapture(e.pointerId);
      contacts.set(e.pointerId, local(e));
      el.style.cursor = 'grabbing';
    };
    const deplace = (e: PointerEvent) => {
      const p = local(e);
      pointeur.current = p;
      dernierGeste.current = performance.now();
      const avant = contacts.get(e.pointerId);
      if (avant) {
        contacts.set(e.pointerId, p);
        if (contacts.size === 2) {
          const [a, b] = [...contacts.values()] as [{ x: number; y: number }, { x: number; y: number }];
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (pincement) zoomerVers(d / pincement.d, (a.x + b.x) / 2, (a.y + b.y) / 2);
          pincement = { d };
        } else if (contacts.size === 1) {
          const s = echelleAjustee() * cible.current.zoom;
          const c = cible.current;
          cible.current = borner({ ...c, cx: c.cx - (p.x - avant.x) / s, cy: c.cy - (p.y - avant.y) / s });
          etat.current = { ...cible.current };
        }
      }
      relancer.current();
    };
    const haut = (e: PointerEvent) => {
      contacts.delete(e.pointerId);
      if (contacts.size < 2) pincement = null;
      if (contacts.size === 0) el.style.cursor = '';
      // Au toucher, la lumière n'a pas de pointeur à suivre une fois le doigt levé.
      if (e.pointerType === 'touch') pointeur.current = null;
    };
    const molette = (e: WheelEvent) => {
      e.preventDefault();
      const p = local(e);
      // ctrlKey : pincement du pavé tactile, plus fin que la molette.
      zoomerVers(Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0015)), p.x, p.y);
    };
    const doubleClic = (e: MouseEvent) => {
      const p = local(e);
      zoomerVers(cible.current.zoom > 1.01 ? 0 : maxZoom(), p.x, p.y);
    };
    // Un clic ou un glissé sur le plan amène cette partie de l'œuvre au centre.
    const pl = plan.current!;
    const viser = (e: PointerEvent) => {
      const r = pl.getBoundingClientRect();
      const k = photo.largeur / r.width;
      cible.current = borner({ ...cible.current, cx: (e.clientX - r.left) * k, cy: (e.clientY - r.top) * k });
      if (reduit) etat.current = { ...cible.current };
      relancer.current();
    };
    const planBas = (e: PointerEvent) => {
      pl.setPointerCapture(e.pointerId);
      viser(e);
    };
    const planDeplace = (e: PointerEvent) => {
      if (pl.hasPointerCapture(e.pointerId)) viser(e);
    };
    pl.addEventListener('pointerdown', planBas);
    pl.addEventListener('pointermove', planDeplace);

    const redimension = () => {
      setZoomMax(maxZoom());
      cible.current = borner(cible.current);
      etat.current = borner(etat.current);
      relancer.current();
    };
    el.addEventListener('pointerdown', bas);
    el.addEventListener('pointermove', deplace);
    el.addEventListener('pointerup', haut);
    el.addEventListener('pointercancel', haut);
    el.addEventListener('wheel', molette, { passive: false });
    el.addEventListener('dblclick', doubleClic);
    const ro = new ResizeObserver(redimension);
    ro.observe(el);

    // Clavier (dans la fenêtre seulement).
    const clavier = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      const pas = 60 / (echelleAjustee() * cible.current.zoom);
      const c = cible.current;
      const deplacer = (dx: number, dy: number) => {
        cible.current = borner({ ...c, cx: c.cx + dx * pas, cy: c.cy + dy * pas });
        if (reduit) etat.current = { ...cible.current };
        relancer.current();
      };
      switch (e.key) {
        case '+':
        case '=':
          zoomerVers(1.4);
          break;
        case '-':
        case '_':
          zoomerVers(1 / 1.4);
          break;
        case '0':
          zoomerVers(0);
          break;
        case 'ArrowLeft':
          deplacer(-1, 0);
          break;
        case 'ArrowRight':
          deplacer(1, 0);
          break;
        case 'ArrowUp':
          deplacer(0, -1);
          break;
        case 'ArrowDown':
          deplacer(0, 1);
          break;
        case 'l':
        case 'L':
          setLumiere((v) => !v);
          break;
        default:
          return;
      }
      e.preventDefault();
    };
    const dlg = dialogue.current!;
    dlg.addEventListener('keydown', clavier);

    // Commandes des boutons.
    commandes.current = {
      zoomer: (f: number) => zoomerVers(f),
      ajuster: () => zoomerVers(0),
    };

    return () => {
      annule = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      el.removeEventListener('pointerdown', bas);
      el.removeEventListener('pointermove', deplace);
      el.removeEventListener('pointerup', haut);
      el.removeEventListener('pointercancel', haut);
      el.removeEventListener('wheel', molette);
      el.removeEventListener('dblclick', doubleClic);
      pl.removeEventListener('pointerdown', planBas);
      pl.removeEventListener('pointermove', planDeplace);
      dlg.removeEventListener('keydown', clavier);
      rendu?.detruire();
      rendu = null;
      setMoteur(null);
      document.documentElement.style.overflow = '';
    };
  }, [ouverte, oeuvre.slug, photo, clair]);

  // Lumière basculée : relancer la boucle pour animer le changement.
  useEffect(() => {
    lumiereRef.current = lumiere;
    relancer.current();
  }, [lumiere]);

  // Annonce du niveau de zoom aux lecteurs d'écran, une fois le geste fini.
  const auMax = zoomAffiche >= zoomMax - 0.01 && zoomMax > 1;
  useEffect(() => {
    if (!ouverte) return;
    const t = setTimeout(() => {
      setAnnonce(
        `Zoom ${Math.round(zoomAffiche * 100)} %` + (auMax ? ', résolution maximale de la photographie.' : '.'),
      );
    }, 400);
    return () => clearTimeout(t);
  }, [zoomAffiche, auMax, ouverte]);

  const rondeur = (z: number) => `${Math.round(z * 100)} %`;

  return (
    <>
      {/* Raccourci à la souris ou au doigt. Au clavier et pour les lecteurs
          d'écran, le bouton suffit ; la photo garde son texte alternatif. */}
      {apercu && (
        <div className={`${classeApercu ?? ''} cursor-zoom-in`} onClick={ouvrir}>
          {apercu}
        </div>
      )}

      <div className={classeBouton}>
        <button type="button" className="bouton" onClick={ouvrir} aria-haspopup="dialog">
          Explorer la matière
          <span aria-hidden="true">+</span>
        </button>
      </div>

      {ouverte && (
        <dialog
          ref={dialogue}
          aria-label={`Exploration : ${oeuvre.titre}`}
          onClose={() => setOuverte(false)}
          className={`visionneuse fixed inset-0 m-0 h-[100dvh] max-h-none w-screen max-w-none p-0 ${
            clair ? 'bg-craie text-encre backdrop:bg-craie' : 'bg-nuit text-ivoire backdrop:bg-nuit'
          }`}
        >
          <div className="flex h-full flex-col">
            <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-3 sm:px-6">
              <p className="min-w-0">
                <span className="titre-oeuvre block truncate text-xl">{oeuvre.titre}</span>
                <span className="text-xs text-pierre">
                  {moteur === 'css' ? 'Rendu simplifié' : 'Exploration à la lumière'}
                </span>
              </p>
              <div className="flex flex-wrap items-center gap-2" role="toolbar" aria-label="Commandes de l’exploration">
                <button type="button" className="bouton" aria-pressed={lumiere} onClick={() => setLumiere((v) => !v)}>
                  Lumière <span className="text-pierre">{lumiere ? 'allumée' : 'éteinte'}</span>
                </button>
                <button type="button" className="bouton !px-0 w-11" aria-label="Dézoomer" onClick={() => commandes.current.zoomer(1 / 1.4)} disabled={zoomAffiche <= 1.001}>
                  −
                </button>
                <span className="w-14 text-center text-xs tabular-nums text-pierre" aria-hidden="true">
                  {rondeur(zoomAffiche)}
                </span>
                <button type="button" className="bouton !px-0 w-11" aria-label="Zoomer" onClick={() => commandes.current.zoomer(1.4)} disabled={auMax || zoomMax <= 1}>
                  +
                </button>
                <button type="button" className="bouton" onClick={() => commandes.current.ajuster()} disabled={zoomAffiche <= 1.001}>
                  Œuvre entière
                </button>
                <button type="button" className="bouton" onClick={fermer}>
                  Fermer <span aria-hidden="true">×</span>
                </button>
              </div>
            </div>

            <div className="relative min-h-0 flex-1">
              <div
                ref={scene}
                className="absolute inset-0 cursor-grab touch-none overflow-hidden select-none"
                aria-hidden="true"
              />
              {/* Plan de situation (souris et toucher ; au clavier, les flèches). */}
              <div
                ref={plan}
                aria-hidden="true"
                className="visionneuse-plan absolute right-4 bottom-4 cursor-crosshair touch-none opacity-0 sm:right-6 sm:bottom-6"
                style={{ width: PLAN }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={url(oeuvre.slug, photo.largeurs[0]!, 'webp')}
                  alt=""
                  width={photo.largeur}
                  height={photo.hauteur}
                  draggable={false}
                  className="block h-auto w-full opacity-80"
                />
                <div ref={cadre} className={`absolute top-0 left-0 border ${clair ? 'border-encre/80' : 'border-ivoire/80'}`} />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 px-4 py-3 text-xs text-pierre sm:px-6">
              <p>
                <span className="hidden sm:inline">
                  Glisser pour se déplacer · molette ou double-clic pour zoomer · plan en bas à droite · clavier : + − 0, flèches, L pour la lumière
                </span>
                <span className="sm:hidden">Glisser pour se déplacer · pincer pour zoomer</span>
              </p>
              <p className={auMax ? (clair ? 'text-encre' : 'text-champagne') : ''}>
                {auMax
                  ? 'Résolution maximale de la photographie'
                  : zoomMax <= 1.01
                    ? 'Photographie déjà montrée à sa pleine résolution'
                    : `Zoom jusqu’à ${rondeur(zoomMax)}`}
              </p>
            </div>
          </div>
          <p className="sr-only" aria-live="polite">
            {annonce}
          </p>
        </dialog>
      )}
    </>
  );
}
