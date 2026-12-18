/**
 * Cadrage de la scène 3D de l'ouverture : où se trouve le nom à l'écran
 * (son centre, en pixels CSS de la fenêtre) et une largeur de référence, la
 * taille de corps du titre HTML. La caméra en découle : les lettres gravées
 * tombent exactement à la place du titre.
 */
export type Cadrage = { cx: number; cy: number; largeur: number };

/** Point d'une photographie, en coordonnées relatives (0 à 1, origine en haut à gauche). */
export type PointUV = readonly [number, number];

/**
 * Caméra perspective qui montre un objet plan du mur (centré à l'origine,
 * de `largeurCm` de large) selon le cadrage, en regardant le mur de face.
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
