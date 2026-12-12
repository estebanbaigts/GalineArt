'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Photo } from '@/components/oeuvre/Photo';
import {
  ACCROCHE,
  COULEURS_MUR,
  couleurValide,
  FENETRE,
  largeurVue,
  luminance,
  metres,
  MUR_PAR_DEFAUT,
  nomCouleur,
  PIECE,
  PORTE,
  tailleSurMur,
} from '@/content/ambiance';
import { dimensions, oeuvreParSlug, oeuvres } from '@/content/oeuvres';

const VUE = largeurVue(oeuvres);

/** Mesures de la pièce, passées au CSS (bloc « L'art dans l'architecture » de globals.css). */
const geometrie = {
  '--pl': PIECE.largeur,
  '--ph': PIECE.hauteur,
  '--pp': PIECE.profondeur,
  '--recul': PIECE.recul,
  '--oeil': PIECE.oeil,
  '--plinthe': PIECE.plinthe,
  '--vue': VUE,
  '--ax': ACCROCHE.x,
  '--ay': ACCROCHE.y,
  '--porte-x': PORTE.x,
  '--porte-l': PORTE.largeur,
  '--porte-h': PORTE.hauteur,
  '--f-de': FENETRE.de,
  '--f-a': FENETRE.a,
  '--f-bas': FENETRE.bas,
  '--f-haut': FENETRE.haut,
} as React.CSSProperties;

/** Écart maximal du regard au survol (cm) : la pièce bouge, l'œuvre reste de face. */
const PARALLAXE = { x: 34, y: 12 };

/**
 * Visualisation d'ambiance : une pièce dessinée en perspective, où l'œuvre
 * choisie est accrochée à l'échelle sur un mur de la couleur choisie.
 *
 * Le mur du fond est parallèle à l'écran : la photographie n'y subit aucune
 * perspective, seulement une mise à l'échelle (proportions et pixels
 * intacts). La lumière du jour ne touche que les murs, le sol et le plafond.
 * Au survol, c'est le regard qui se déplace : la pièce glisse, ses murs
 * latéraux changent de fuite, l'œuvre reste de face.
 *
 * L'adresse garde le choix (?oeuvre=…&mur=rrggbb), pour le partager ; les
 * pages d'œuvre y renvoient avec leur œuvre présélectionnée.
 */
export function Ambiance({ initiale }: { initiale: string }) {
  const [slug, setSlug] = useState(initiale);
  const [mur, setMur] = useState<string>(MUR_PAR_DEFAUT);
  const touche = useRef(false);
  const scene = useRef<HTMLDivElement>(null);

  const o = oeuvreParSlug(slug) ?? oeuvreParSlug(initiale)!;
  const { l, h } = tailleSurMur(o);
  const nom = nomCouleur(mur);
  const sombre = luminance(mur) < 0.08;
  const i = oeuvres.indexOf(o);

  // Choix reçu dans l'adresse (lien depuis une page d'œuvre, ou partagé).
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const s = q.get('oeuvre');
    const m = couleurValide(q.get('mur'));
    /* eslint-disable react-hooks/set-state-in-effect -- lecture unique de l'adresse au montage */
    if (s && oeuvreParSlug(s)) setSlug(s);
    if (m) setMur(m);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  // L'adresse suit le choix, une fois que le visiteur a choisi.
  useEffect(() => {
    if (!touche.current) return;
    const t = window.setTimeout(() => {
      window.history.replaceState(null, '', `?oeuvre=${slug}&mur=${mur.slice(1)}`);
    }, 400);
    return () => window.clearTimeout(t);
  }, [slug, mur]);

  // Parallaxe au pointeur (souris seulement ; aucune en mouvement réduit).
  useEffect(() => {
    const el = scene.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let cible = { x: 0, y: 0 };
    const pos = { x: 0, y: 0 };
    let raf = 0;
    const boucle = () => {
      pos.x += (cible.x - pos.x) * 0.07;
      pos.y += (cible.y - pos.y) * 0.07;
      el.style.setProperty('--dx', pos.x.toFixed(2));
      el.style.setProperty('--dy', pos.y.toFixed(2));
      raf = Math.abs(cible.x - pos.x) + Math.abs(cible.y - pos.y) > 0.02 ? requestAnimationFrame(boucle) : 0;
    };
    const relancer = () => {
      if (!raf) raf = requestAnimationFrame(boucle);
    };
    const bouger = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const r = el.getBoundingClientRect();
      cible = {
        x: ((e.clientX - r.left) / r.width - 0.5) * 2 * PARALLAXE.x,
        y: ((e.clientY - r.top) / r.height - 0.5) * 2 * PARALLAXE.y,
      };
      relancer();
    };
    const quitter = () => {
      cible = { x: 0, y: 0 };
      relancer();
    };
    el.addEventListener('pointermove', bouger);
    el.addEventListener('pointerleave', quitter);
    return () => {
      el.removeEventListener('pointermove', bouger);
      el.removeEventListener('pointerleave', quitter);
      cancelAnimationFrame(raf);
    };
  }, []);

  const choisirOeuvre = (s: string) => {
    touche.current = true;
    setSlug(s);
  };
  const choisirMur = (hex: string) => {
    touche.current = true;
    setMur(hex);
  };
  const decaler = (d: number) => choisirOeuvre(oeuvres[(i + d + oeuvres.length) % oeuvres.length]!.slug);

  const description =
    `Visualisation d’ambiance, non contractuelle : ${o.titre}, ${dimensions(o.format)}, ` +
    `accrochée sur un mur ${nom ? `couleur ${nom.toLowerCase()}` : 'de la couleur choisie'}, ` +
    `à côté d’une porte de ${metres(PORTE.hauteur)}. ${o.alt}`;

  return (
    <div className="ambiance-cadre">
      <figure className="ambiance-figure">
        <div
          ref={scene}
          className="ambiance"
          role="img"
          aria-label={description}
          data-sombre={sombre || undefined}
          style={{ ...geometrie, '--mur': mur, '--l': l, '--h': h } as React.CSSProperties}
        >
          {/* Faces de la pièce, en perspective (bloc « L'art dans l'architecture » de globals.css). */}
          <div className="ambiance-plafond" />
          <div className="ambiance-sol" />
          <div className="ambiance-gauche" />
          <div className="ambiance-fenetre" />
          <div className="ambiance-vitre" />
          <div className="ambiance-droite" />
          <div className="ambiance-fond">
            <div className="ambiance-porte" />
            <Photo
              key={o.slug}
              oeuvre={o}
              decorative
              sizes="(min-width: 900px) 24vw, 50vw"
              className="ambiance-oeuvre"
              imgClassName="block h-auto w-full"
            />
          </div>
          <p className="ambiance-mention" aria-hidden="true">
            Visualisation d’ambiance, non contractuelle
          </p>
        </div>
        <figcaption className="ambiance-legende">
          <span>
            <span className="titre-oeuvre text-[1.35rem]">{o.titre}</span>{' '}
            <span className="text-[var(--mineral-doux)]">{dimensions(o.format)}</span>
          </span>
          <span className="text-xs text-[var(--mineral-doux)]">
            Pièce dessinée, non une installation réalisée : mur de {metres(PIECE.largeur)}, hauteur sous plafond{' '}
            {metres(PIECE.hauteur)}, porte de {metres(PORTE.hauteur)}, centre de l’œuvre à {metres(ACCROCHE.y)} du sol.
            L’œuvre est sa photographie, à l’échelle.
          </span>
        </figcaption>
      </figure>

      <div className="ambiance-reglages">
        <div className="ambiance-reglage">
          <label htmlFor="ambiance-oeuvre" className="rubrique">
            Œuvre
          </label>
          <div className="mt-3 flex items-center gap-2">
            <button type="button" className="ambiance-fleche" onClick={() => decaler(-1)} aria-label="Œuvre précédente">
              <span aria-hidden="true">←</span>
            </button>
            <select
              id="ambiance-oeuvre"
              className="ambiance-select titre-oeuvre"
              value={o.slug}
              onChange={(e) => choisirOeuvre(e.target.value)}
            >
              {oeuvres.map((x) => (
                <option key={x.slug} value={x.slug}>
                  {x.titre}
                </option>
              ))}
            </select>
            <button type="button" className="ambiance-fleche" onClick={() => decaler(1)} aria-label="Œuvre suivante">
              <span aria-hidden="true">→</span>
            </button>
          </div>
          <p className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm">
            <Link href={`/oeuvres/${o.slug}/`} className="lien">
              Voir l’œuvre <span aria-hidden="true">→</span>
            </Link>
            <Link href={`/contact/?objet=architecture&oeuvre=${o.slug}`} className="lien">
              Un projet d’architecture intérieure <span aria-hidden="true">→</span>
            </Link>
          </p>
        </div>

        <fieldset className="ambiance-reglage">
          <legend className="rubrique">
            Couleur du mur <span className="ambiance-nom-couleur">· {nom ?? 'votre couleur'}</span>
          </legend>
          <div className="ambiance-pastilles">
            {COULEURS_MUR.map((c) => (
              <label key={c.hex} className="ambiance-pastille" title={c.nom}>
                <input
                  type="radio"
                  name="ambiance-mur"
                  value={c.hex}
                  checked={mur === c.hex}
                  onChange={() => choisirMur(c.hex)}
                  className="sr-only"
                />
                <span aria-hidden="true" className="ambiance-teinte" style={{ background: c.hex }} />
                <span className="sr-only">{c.nom}</span>
              </label>
            ))}
            <label className="ambiance-pastille ambiance-pastille--libre" title="Votre couleur">
              <input
                type="color"
                value={mur}
                onChange={(e) => choisirMur(e.target.value)}
                className="ambiance-couleur"
                aria-describedby="ambiance-couleur-aide"
              />
              <span className="sr-only">Votre couleur</span>
            </label>
          </div>
          <p id="ambiance-couleur-aide" className="mt-3 text-xs text-[var(--mineral-doux)]">
            Ou la couleur de votre intérieur. Les teintes affichées dépendent de votre écran.
          </p>
        </fieldset>
      </div>
    </div>
  );
}
