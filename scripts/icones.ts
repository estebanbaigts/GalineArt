/**
 * Icônes du site (onglet du navigateur, écran d'accueil d'un téléphone) :
 * le monogramme « Ga » (assets/logo/monogramme-ga.svg : un grand G et un
 * petit a en Marcellus, ivoire sur le noir du site), choisi par
 * l'utilisateur le 19 décembre 2026.
 *
 * `npm run icones` réécrit app/icon1.png (32 px), app/icon2.png (192 px) et
 * app/apple-icon.png (180 px, carré plein : iOS arrondit lui-même les
 * coins). Next les déclare dans chaque page (convention de fichiers de
 * l'App Router). À relancer après toute retouche du monogramme.
 */
import sharp from 'sharp';
import { readFile } from 'node:fs/promises';

const SOURCE = 'assets/logo/monogramme-ga.svg';
const svg = await readFile(SOURCE, 'utf8');

// Dessiné sur 128 unités : rendu à 4 fois la taille voulue, puis réduit.
const rendu = (texte: string, cote: number) =>
  sharp(Buffer.from(texte), { density: (72 * cote * 4) / 128 })
    .resize(cote, cote, { kernel: 'lanczos3' })
    .png({ compressionLevel: 9 });

await rendu(svg, 32).toFile('app/icon1.png');
await rendu(svg, 192).toFile('app/icon2.png');

const carre = svg.replace(/<rect([^>]*) rx="[\d.]+"/, '<rect$1');
if (carre === svg) throw new Error(`Fond arrondi introuvable dans ${SOURCE}`);
await rendu(carre, 180).toFile('app/apple-icon.png');

console.log(`Icônes écrites depuis ${SOURCE}.`);
