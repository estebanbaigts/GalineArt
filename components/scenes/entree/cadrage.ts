/**
 * Cadrage d'une œuvre à l'écran, partagé par la scène 3D et son repli CSS.
 *
 * Un cadrage dit où se trouve l'œuvre (son centre, en pixels CSS de la
 * fenêtre) et quelle largeur elle occupe. La caméra 3D comme la transformation
 * CSS en découlent : les deux rendus montrent exactement la même chose.
 */
export type Cadrage = { cx: number; cy: number; largeur: number };

export type Rect = { x: number; y: number; l: number; h: number };

/** Point de l'œuvre, en coordonnées relatives (0 à 1, origine en haut à gauche). */
export type PointUV = readonly [number, number];

export const cadrageDuRect = (r: Rect): Cadrage => ({ cx: r.x + r.l / 2, cy: r.y + r.h / 2, largeur: r.l });

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/**
 * Approche d'un point de l'œuvre : de `depart` (l'œuvre entière) jusqu'à un
 * gros plan où le point `cible` se trouve en `arrivee` (pixels de la
 * fenêtre) et où l'œuvre mesure `largeurFin` pixels.
 *
 * La largeur croît géométriquement (un zoom régulier pour l'œil) et le point
 * visé glisse en ligne droite vers sa place : il ne sort jamais du cadre.
 */
export function approche(
  depart: Cadrage,
  cible: PointUV,
  arrivee: { x: number; y: number },
  largeurFin: number,
  proportion: number,
  t: number,
): Cadrage {
  const largeur = depart.largeur * Math.pow(largeurFin / depart.largeur, t);
  const hauteur = (h: number) => h * proportion;
  const [u, v] = cible;
  // Position du point visé au départ, puis à l'instant t.
  const px0 = depart.cx + (u - 0.5) * depart.largeur;
  const py0 = depart.cy + (v - 0.5) * hauteur(depart.largeur);
  const px = lerp(px0, arrivee.x, t);
  const py = lerp(py0, arrivee.y, t);
  return { cx: px - (u - 0.5) * largeur, cy: py - (v - 0.5) * hauteur(largeur), largeur };
}

/**
 * Caméra perspective qui montre l'œuvre (plane, centrée à l'origine, de
 * `largeurCm` de large) selon le cadrage, en regardant le mur de face.
 * Renvoie la position de la caméra en centimètres.
 */
export function cameraDeFace(c: Cadrage, largeurCm: number, vue: { l: number; h: number }, fovDegres: number) {
  const pixelsParCm = c.largeur / largeurCm;
  const distance = vue.h / (pixelsParCm * 2 * Math.tan((fovDegres * Math.PI) / 360));
  return {
    x: -(c.cx - vue.l / 2) / pixelsParCm,
    y: (c.cy - vue.h / 2) / pixelsParCm,
    z: distance,
  };
}

/**
 * Transformation CSS (origine en haut à gauche) qui amène un élément posé au
 * cadrage `depart` sur le cadrage `c`.
 */
export function transformCss(depart: Rect, c: Cadrage) {
  const k = c.largeur / depart.l;
  const x = c.cx - (depart.l * k) / 2 - depart.x;
  const y = c.cy - (depart.h * k) / 2 - depart.y;
  return `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${k.toFixed(5)})`;
}
