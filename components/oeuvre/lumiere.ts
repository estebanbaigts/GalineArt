import gsap from 'gsap';

/**
 * Arrivée d'une œuvre, d'après la signature du site, donnée par
 * l'utilisateur comme inspiration des animations (18 décembre 2026) :
 * « La matière prend forme. La lumière lui donne vie. »
 *
 * 1. La matière prend forme : l'œuvre est déjà là, éteinte (sa photographie
 *    assombrie, jamais éclaircie). Sur un mur clair, sa silhouette sombre se
 *    détache et son ombre portée se forme sur le mur : on lit ses bords et
 *    son épaisseur avant sa surface.
 * 2. La lumière lui donne vie : une lumière venue d'un côté traverse la
 *    surface. C'est une copie de la photographie, intacte, découverte par un
 *    dégradé radial qui part de la source ; sous elle, la photo éteinte.
 *    À la fin, la copie est retirée et la photographie est rendue telle
 *    quelle : ni filtre, ni masque.
 *
 * L'ombre et la flaque de lumière sont sur le mur, jamais sur l'œuvre. Les
 * états de départ (photo éteinte, ombre à zéro) sont posés en CSS (bloc
 * « Lumière des œuvres » de globals.css), pour le premier affichage ; ils
 * ne valent qu'avec JavaScript et sans « mouvement réduit ». Sans eux,
 * l'œuvre est montrée dans son état final.
 *
 * Le porteur ([data-porteur]) entoure exactement la photographie : la copie
 * s'y pose à la même place (inset 0).
 */

export type Source = 'haut-gauche' | 'droite' | 'gauche';

/** Position de la source, relative à la boîte de l'œuvre (fractions de sa largeur et de sa hauteur). */
export const SOURCES: Record<Source, [number, number]> = {
  // La lumière de l'ouverture : en haut à gauche.
  'haut-gauche': [-0.25, -0.35],
  // Venue d'une œuvre voisine : du côté où l'on avance.
  droite: [1.25, 0.35],
  gauche: [-0.25, 0.35],
};

/** Largeur du bord de lumière, en part du rayon (voir .lumiere-copie). */
export const BORD = 0.38;

const distance = (x: number, y: number) => Math.hypot(x, y);

/**
 * Rayons du dégradé (en % du rayon « farthest-corner ») au début et à la fin
 * de la traversée : au début, le bord de lumière touche le coin le plus
 * proche de la source ; à la fin, la partie pleinement éclairée couvre le
 * coin le plus éloigné. Pas de temps mort hors de l'œuvre.
 */
export function rayons(source: Source, largeur: number, hauteur: number): [number, number] {
  const [sx, sy] = SOURCES[source];
  const x = sx * largeur;
  const y = sy * hauteur;
  const coins = [
    [0, 0],
    [largeur, 0],
    [0, hauteur],
    [largeur, hauteur],
  ].map(([cx, cy]) => distance(cx! - x, cy! - y));
  const loin = Math.max(...coins);
  // Source dans la boîte (cas qui n'arrive pas ici) : la lumière part du centre du faisceau.
  const pres = x >= 0 && x <= largeur && y >= 0 && y <= hauteur ? 0 : Math.min(...coins);
  return [(pres / loin) * 100, (1 + BORD) * 100];
}

/** La photographie du porteur (pas la copie de lumière). */
export const photoDe = (porteur: HTMLElement) => porteur.querySelector<HTMLImageElement>('picture img, img:not(.lumiere-copie)');

/** Attend que la photographie soit chargée et décodée (sans jamais bloquer : erreur = on continue). */
export function photoPrete(img: HTMLImageElement | null): Promise<void> {
  if (!img) return Promise.resolve();
  const decoder = () => img.decode().catch(() => undefined);
  if (img.complete) return img.naturalWidth ? decoder() : Promise.resolve();
  return new Promise<void>((fin) => {
    const suite = () => {
      img.removeEventListener('load', suite);
      img.removeEventListener('error', suite);
      void decoder().then(fin);
    };
    img.addEventListener('load', suite);
    img.addEventListener('error', suite);
  });
}

/** L'œuvre est rendue telle quelle : plus de copie, plus d'état de départ. */
export function rendre(porteur: HTMLElement) {
  porteur.querySelector('.lumiere-copie')?.remove();
  porteur.dataset.eclaire = '';
  porteur.style.removeProperty('--ombre');
}

/**
 * Timeline (en pause) de l'arrivée de l'œuvre : l'ombre se forme sur le mur
 * (0 → 1,1 s), la lumière traverse la surface (0,2 → 2,2 s), à vitesse
 * constante : avec un départ et une arrivée adoucis, la partie visible de
 * la traversée ne durait que 0,6 s. À lancer une fois la photographie
 * prête (photoPrete) ; à la fin, rendre().
 */
export function arrivee(porteur: HTMLElement, { source = 'haut-gauche' as Source, duree = 2 } = {}) {
  const tl = gsap.timeline({ paused: true, onComplete: () => rendre(porteur) });
  const img = photoDe(porteur);
  if (!img) return tl;

  let copie: HTMLImageElement | null = null;
  let course: [number, number] = [0, (1 + BORD) * 100];
  const [sx, sy] = SOURCES[source];

  tl.fromTo(porteur, { '--ombre': 0 }, { '--ombre': 1, duration: 1.1, ease: 'power2.out' }, 0);
  tl.add(() => {
    // Copie intacte de la photographie, à la même place : même fichier
    // (currentSrc), servi par le cache, rien de plus à télécharger.
    if (copie || !img.currentSrc) return;
    course = rayons(source, img.offsetWidth || 1, img.offsetHeight || 1);
    copie = document.createElement('img');
    copie.className = 'lumiere-copie';
    copie.alt = '';
    copie.setAttribute('aria-hidden', 'true');
    copie.draggable = false;
    copie.decoding = 'sync';
    copie.src = img.currentSrc;
    copie.style.setProperty('--sx', `${sx * 100}%`);
    copie.style.setProperty('--sy', `${sy * 100}%`);
    copie.style.setProperty('--r', `${course[0]}%`);
    porteur.appendChild(copie);
  }, 0.15);
  // Le bord de lumière traverse l'œuvre : le rayon du dégradé passe du coin
  // le plus proche de la source au-delà du plus éloigné.
  const etat = { r: 0 };
  tl.fromTo(
    etat,
    { r: 0 },
    {
      r: 1,
      duration: duree,
      ease: 'none',
      onUpdate: () => {
        const [debut, fin] = course;
        copie?.style.setProperty('--r', `${(debut + (fin - debut) * etat.r).toFixed(2)}%`);
      },
    },
    0.2,
  );
  return tl;
}
