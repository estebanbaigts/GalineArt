// Prépare les photographies des œuvres pour le site.
// Usage : npm run oeuvres
//
// Pour chaque œuvre de content/oeuvres.ts :
//   1. lit la photographie d'origine dans assets/oeuvres/source/ ;
//   2. trouve le bord de l'œuvre sur le fond de prise de vue (blanc ou noir) ;
//   3. retire ce fond : recadrage pour les toiles, masque elliptique ajusté
//      au bord pour les tondos (le fond devient transparent) ;
//   Diptyque : les deux photographies sont posées côte à côte, séparées
//   d'un intervalle transparent.
//   4. écrit public/oeuvres/<slug>-<largeur>.{avif,webp} et
//      content/photos.json (taille, variantes, proportion mesurée).
//
// Aucune retouche : ni couleur, ni contraste, ni netteté. Les images ne sont
// jamais agrandies ; la plus grande variante a la taille de l'original.

import { mkdir, readdir, rm, writeFile } from 'node:fs/promises';
import sharp, { type Sharp } from 'sharp';
import { oeuvres, type Oeuvre } from '../content/oeuvres.ts';

const SRC = 'assets/oeuvres/source';
const OUT = 'public/oeuvres';
const LARGEURS = [480, 960];
/** RAPIDE=1 : encodage AVIF peu compressé, pour vérifier un réglage en quelques secondes. */
const EFFORT = process.env.RAPIDE ? 1 : 6;
/** Pixels retirés au bord d'une toile, pour ne garder aucune frange du fond. */
const RETRAIT = 1;

type Cadre = { x: number; y: number; w: number; h: number };

/** Vrai si le pixel appartient à l'œuvre et non au fond de prise de vue. */
function estOeuvre(fond: 'blanc' | 'noir', r: number, g: number, b: number) {
  return fond === 'blanc' ? Math.min(r, g, b) < 215 : Math.max(r, g, b) > 45;
}

/**
 * Bord de l'œuvre : premières et dernières lignes et colonnes où l'œuvre
 * occupe au moins `seuil` de la largeur (ou de la hauteur) de l'image.
 * Toile : seuil élevé, le bord est franc. Tondo : seuil bas, pour atteindre
 * le sommet et la base du cercle.
 */
function cadre(data: Buffer, w: number, h: number, fond: 'blanc' | 'noir', seuil: number): Cadre {
  const lignes = new Uint32Array(h);
  const colonnes = new Uint32Array(w);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 3;
      if (estOeuvre(fond, data[i]!, data[i + 1]!, data[i + 2]!)) {
        lignes[y]!++;
        colonnes[x]!++;
      }
    }
  }
  const premier = (t: Uint32Array, n: number) => t.findIndex((v) => v / n >= seuil);
  const dernier = (t: Uint32Array, n: number) => t.findLastIndex((v) => v / n >= seuil);
  const y0 = premier(lignes, w), y1 = dernier(lignes, w);
  const x0 = premier(colonnes, h), x1 = dernier(colonnes, h);
  if (y0 < 0 || x0 < 0) throw new Error('bord de l’œuvre introuvable');
  return { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
}

function retrait(c: Cadre, n: number): Cadre {
  return { x: c.x + n, y: c.y + n, w: c.w - 2 * n, h: c.h - 2 * n };
}

/**
 * Cadre intérieur d'une toile : à l'intérieur du cadre extérieur, premières et
 * dernières lignes et colonnes occupées par l'œuvre sur au moins 97 % de leur
 * longueur. Une toile photographiée légèrement de biais n'est pas un rectangle
 * parfait : sans cela, un coin de fond resterait visible le long d'un bord.
 */
function cadreInterieur(data: Buffer, w: number, fond: 'blanc' | 'noir', c: Cadre): Cadre {
  const pleine = (n: number, total: number) => n / total >= 0.97;
  const occupee = (x: number, y: number) => {
    const i = (y * w + x) * 3;
    return estOeuvre(fond, data[i]!, data[i + 1]!, data[i + 2]!);
  };
  const ligne = (y: number) => {
    let n = 0;
    for (let x = c.x; x < c.x + c.w; x++) if (occupee(x, y)) n++;
    return pleine(n, c.w);
  };
  const colonne = (x: number) => {
    let n = 0;
    for (let y = c.y; y < c.y + c.h; y++) if (occupee(x, y)) n++;
    return pleine(n, c.h);
  };
  let y0 = c.y, y1 = c.y + c.h - 1, x0 = c.x, x1 = c.x + c.w - 1;
  while (y0 < y1 && !ligne(y0)) y0++;
  while (y1 > y0 && !ligne(y1)) y1--;
  while (x0 < x1 && !colonne(x0)) x0++;
  while (x1 > x0 && !colonne(x1)) x1--;
  return { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
}

/** Largeur, en pixels, de la bande du bord où l'on efface ce qui a la couleur du fond. */
const BANDE = 8;

/**
 * Masque elliptique inscrit dans l'image, bord adouci sur un pixel.
 * Un tondo photographié n'est jamais une ellipse parfaite : dans une bande de
 * quelques pixels le long du bord, les pixels qui ont la couleur du fond de
 * prise de vue (blanc ou noir) sont aussi rendus transparents. Enfin, le
 * masque est érodé d'un pixel dans cette bande : le tout dernier pixel du
 * bord, mélange de l'œuvre et du fond, dessinerait sinon un fin liseré gris
 * autour des tondos noirs. L'intérieur de l'œuvre n'est jamais touché.
 */
function detourageRond(rgb: Buffer, w: number, h: number, fond: 'blanc' | 'noir'): Buffer {
  const rgba = Buffer.alloc(w * h * 4);
  const bande = new Uint8Array(w * h);
  const cx = w / 2, cy = h / 2, rx = w / 2, ry = h / 2;
  const rayon = Math.min(rx, ry);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry;
      // Distance au bord, en pixels (approximation valable pour une ellipse presque ronde).
      const dist = (1 - Math.sqrt(dx * dx + dy * dy)) * rayon;
      let a = Math.max(0, Math.min(1, dist + 0.5));
      const i = (y * w + x) * 3, j = (y * w + x) * 4;
      if (a > 0 && dist < BANDE) {
        const r = rgb[i]!, g = rgb[i + 1]!, b = rgb[i + 2]!;
        // 1 = couleur de l'œuvre, 0 = couleur du fond, transition sur 40 niveaux.
        const net = fond === 'blanc' ? (225 - Math.min(r, g, b)) / 40 : (Math.max(r, g, b) - 30) / 40;
        a *= Math.max(0, Math.min(1, net));
      }
      rgba[j] = rgb[i]!;
      rgba[j + 1] = rgb[i + 1]!;
      rgba[j + 2] = rgb[i + 2]!;
      rgba[j + 3] = Math.round(a * 255);
      bande[y * w + x] = dist < BANDE + 1 ? 1 : 0;
    }
  }
  // Érosion d'un pixel (minimum sur le voisinage 3 × 3), limitée à la bande du bord.
  const alpha = Uint8Array.from({ length: w * h }, (_, k) => rgba[k * 4 + 3]!);
  const erode = Uint8Array.from(alpha);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (!bande[y * w + x]) continue;
      let m = 255;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const yy = y + dy, xx = x + dx;
          m = yy < 0 || yy >= h || xx < 0 || xx >= w ? 0 : Math.min(m, alpha[yy * w + xx]!);
          if (m === 0) break;
        }
        if (m === 0) break;
      }
      erode[y * w + x] = m;
    }
  }
  // Adoucissement du bord érodé (moyenne 3 × 3), pour garder un contour net
  // mais sans escalier.
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (!bande[y * w + x]) continue;
      let somme = 0;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const yy = y + dy, xx = x + dx;
          somme += yy < 0 || yy >= h || xx < 0 || xx >= w ? 0 : erode[yy * w + xx]!;
        }
      }
      // Jamais plus opaque que le masque érodé : le liseré ne revient pas.
      rgba[(y * w + x) * 4 + 3] = Math.min(erode[y * w + x]!, Math.round(somme / 9));
    }
  }
  return rgba;
}

/**
 * Intervalle entre les deux toiles d'un diptyque, en part de la largeur d'une
 * toile. Choix de présentation (les fiches montrent les toiles séparées d'un
 * intervalle de cet ordre) : l'accrochage réel n'est pas documenté.
 */
const INTERVALLE_DIPTYQUE = 0.06;

/** Lit une photographie en RVB, rognée de `n` pixels sur chaque bord. */
async function lire(fichier: string, n = 0) {
  let img = sharp(`${SRC}/${fichier}`).removeAlpha().toColourspace('srgb');
  if (n > 0) {
    const m = await sharp(`${SRC}/${fichier}`).metadata();
    img = img.extract({ left: n, top: n, width: m.width - 2 * n, height: m.height - 2 * n });
  }
  const { data, info } = await img.raw().toBuffer({ resolveWithObject: true });
  return { data, w: info.width, h: info.height };
}

/**
 * Diptyque : les deux photographies côte à côte, à la même hauteur (la plus
 * petite des deux : jamais d'agrandissement), séparées par un intervalle
 * transparent. Chaque toile garde ses proportions et ses pixels.
 */
async function diptyque(sources: [string, string], n: number) {
  const [a, b] = await Promise.all(sources.map((f) => lire(f, n)));
  const h = Math.min(a!.h, b!.h);
  const toiles = await Promise.all(
    [a!, b!].map(async (t) => {
      const img = sharp(t.data, { raw: { width: t.w, height: t.h, channels: 3 } });
      const r = t.h === h ? img : img.resize({ height: h });
      const { data, info } = await r.ensureAlpha().raw().toBuffer({ resolveWithObject: true });
      return { data, w: info.width };
    }),
  );
  const [g, d] = toiles as [{ data: Buffer; w: number }, { data: Buffer; w: number }];
  const ecart = Math.round(((g.w + d.w) / 2) * INTERVALLE_DIPTYQUE);
  const w = g.w + ecart + d.w;
  const image = sharp({ create: { width: w, height: h, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } }).composite([
    { input: g.data, raw: { width: g.w, height: h, channels: 4 }, left: 0, top: 0 },
    { input: d.data, raw: { width: d.w, height: h, channels: 4 }, left: g.w + ecart, top: 0 },
  ]);
  // Une seule toile par image intermédiaire : on repart d'un tampon brut.
  const { data } = await image.raw().toBuffer({ resolveWithObject: true });
  return { image: sharp(data, { raw: { width: w, height: h, channels: 4 } }), w, h, toile: (g.w + d.w) / 2 };
}

async function preparer(o: Oeuvre) {
  let image: Sharp;
  let w: number, h: number;
  let transparent = false;
  /** Largeur, en pixels, d'une toile (diptyque) ou de l'œuvre. */
  let largeurToile: number;

  if (Array.isArray(o.photo.source)) {
    const d = await diptyque(o.photo.source, o.photo.rogner ?? 0);
    ({ image, w, h } = d);
    largeurToile = d.toile;
    transparent = true;
  } else {
    const { data, w: W, h: H } = await lire(o.photo.source, o.photo.rogner ?? 0);
    w = W;
    h = H;
    if (o.photo.traitement === 'aucun' || o.photo.fond === 'aucun') {
      image = sharp(data, { raw: { width: W, height: H, channels: 3 } });
    } else {
      const rond = o.photo.traitement === 'detourage-rond';
      const exterieur = cadre(data, W, H, o.photo.fond, rond ? 0.02 : 0.5);
      const c = rond ? exterieur : retrait(cadreInterieur(data, W, o.photo.fond, exterieur), RETRAIT);
      if (!rond) {
        const perte = Math.max(c.x - exterieur.x, c.y - exterieur.y, exterieur.x + exterieur.w - c.x - c.w, exterieur.y + exterieur.h - c.y - c.h);
        if (perte > 12) console.warn(`  ⚠ ${o.slug} : ${perte} px retirés sur un bord, à vérifier`);
      }
      w = c.w;
      h = c.h;
      const recadre = await sharp(data, { raw: { width: W, height: H, channels: 3 } })
        .extract({ left: c.x, top: c.y, width: c.w, height: c.h })
        .raw()
        .toBuffer();
      if (rond) {
        image = sharp(detourageRond(recadre, w, h, o.photo.fond), { raw: { width: w, height: h, channels: 4 } });
        transparent = true;
      } else {
        image = sharp(recadre, { raw: { width: w, height: h, channels: 3 } });
      }
    }
    largeurToile = w;
  }

  const largeurs = [...LARGEURS.filter((l) => l < w * 0.9), w];
  for (const l of largeurs) {
    const v = image.clone().resize({ width: l, withoutEnlargement: true }).withIccProfile('srgb');
    await v.clone().avif({ quality: 72, effort: EFFORT }).toFile(`${OUT}/${o.slug}-${l}.avif`);
    await v.clone().webp({ quality: 90, effort: Math.min(EFFORT, 4), alphaQuality: 100 }).toFile(`${OUT}/${o.slug}-${l}.webp`);
  }

  // Proportion mesurée sur la photographie, comparée aux dimensions déclarées.
  const f = o.format;
  // Diptyque : proportion d'une toile.
  const declaree = f.type === 'tondo' ? 1 : f.hauteur / f.largeur;
  const mesuree = h / largeurToile;
  const ecart = (mesuree / declaree - 1) * 100;
  console.log(
    `${String(o.numero).padStart(2, '0')} ${o.slug.padEnd(28)} ${w}×${h}  h/l mesurée ${mesuree.toFixed(3)}  déclarée ${declaree.toFixed(3)}  écart ${ecart >= 0 ? '+' : ''}${ecart.toFixed(1)} %`,
  );

  return {
    largeur: w,
    hauteur: h,
    largeurs,
    transparent,
    ecartProportion: Math.round(ecart * 10) / 10,
    /** Pixels de la photographie par centimètre d'œuvre : limite utile du zoom. */
    pixelsParCm: Math.round(((f.type === 'tondo' ? w / f.diametre : h / f.hauteur)) * 10) / 10,
  };
}

await rm(OUT, { recursive: true, force: true });
await mkdir(OUT, { recursive: true });
const photos: Record<string, Awaited<ReturnType<typeof preparer>>> = {};
for (const o of oeuvres) photos[o.slug] = await preparer(o);
await writeFile('content/photos.json', JSON.stringify(photos, null, 2) + '\n');
const fichiers = await readdir(OUT);
console.log(`${fichiers.length} fichiers écrits dans ${OUT}/`);
