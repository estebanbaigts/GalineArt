/**
 * Icônes du site (onglet du navigateur, écran d'accueil d'un téléphone) :
 * la photographie de *Tondo doré aux arcs striés*, telle que la prépare
 * `npm run oeuvres` (détourée en cercle, fond transparent), seulement
 * réduite. Ni recadrage, ni retouche des couleurs ; le cercle garde ses
 * proportions (`fit: 'contain'`).
 *
 * `npm run icones` réécrit app/icon1.png (32 px), app/icon2.png (192 px) et
 * app/apple-icon.png (180 px, sur le noir du site : iOS remplirait la
 * transparence de noir de toute façon, et arrondit lui-même les coins).
 * Next les déclare dans chaque page (convention de fichiers de l'App Router).
 * À relancer après `npm run oeuvres` si la photo change.
 */
import sharp from 'sharp';
import { readdir } from 'node:fs/promises';

const OEUVRE = 'tondo-dore-aux-arcs-stries';
const NUIT = { r: 0x0c, g: 0x0b, b: 0x0a, alpha: 1 };
const VIDE = { r: 0, g: 0, b: 0, alpha: 0 };

// La plus grande image WebP de l'œuvre (le nom finit par sa largeur).
const fichiers = (await readdir('public/oeuvres')).filter((f) => f.startsWith(`${OEUVRE}-`) && f.endsWith('.webp'));
const largeur = (f: string) => Number(f.slice(OEUVRE.length + 1, -'.webp'.length));
const source = `public/oeuvres/${fichiers.sort((a, b) => largeur(b) - largeur(a))[0]}`;

const reduite = (cote: number) =>
  sharp(source).resize(cote, cote, { fit: 'contain', background: VIDE, kernel: 'lanczos3' }).png().toBuffer();

for (const [nom, cote] of [['icon1', 32], ['icon2', 192]] as const) {
  await sharp(await reduite(cote)).png({ compressionLevel: 9 }).toFile(`app/${nom}.png`);
}

// Écran d'accueil iOS : l'œuvre au centre, une marge pour l'arrondi des coins.
const COTE = 180;
const DISQUE = 148;
await sharp({ create: { width: COTE, height: COTE, channels: 4, background: NUIT } })
  .composite([{ input: await reduite(DISQUE), left: (COTE - DISQUE) / 2, top: (COTE - DISQUE) / 2 }])
  .png({ compressionLevel: 9 })
  .toFile('app/apple-icon.png');

console.log(`Icônes écrites depuis ${source}.`);
