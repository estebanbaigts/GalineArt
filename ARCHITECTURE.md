# Architecture

## Pile technique et choix

| Choix | Raison |
|---|---|
| **Next 16, export statique** (et non Vite, cité par le brief) | une page HTML par œuvre (partage, référencement, lecture sans JavaScript), GitHub Pages déjà en place ; migrer n'apporterait rien au visiteur |
| React 19, TypeScript strict | — |
| Tailwind 4 + `app/globals.css` | jetons de couleur et de police dans `@theme` ; les compositions de scène sont en CSS écrit à la main, par blocs commentés |
| GSAP + ScrollTrigger | chorégraphies datées (intro), déclencheurs de défilement |
| **Three.js direct** (et non React Three Fiber) | deux scènes seulement, impératives, chargées à la demande : R3F ajouterait une dépendance et une couche de réconciliation sans bénéfice ici |
| **Pas de Lenis** | le défilement natif reste fluide ; la scène lisse elle-même sa position (interpolation dans la boucle de rendu). Lenis aurait modifié le comportement du défilement au clavier et des lecteurs d'écran |
| sharp | préparation des photos (recadrage, détourage, AVIF/WebP) |

## Arborescence

```
app/                     pages (App Router) et styles
  page.tsx               accueil : <Entree> (scènes 01-02) puis <Galerie>
  oeuvres/[slug]/        page d'une œuvre (+ redirection des anciens titres)
  architecture/          scène 04 : visualisation d'ambiance
  artiste/ sur-mesure/ contact/
  globals.css            jetons, puis un bloc par scène ou composant
components/
  scenes/                scènes immersives
    entree/
      Entree.tsx         orchestrateur client : scène fixe, intro, passage, défilement
      Ouverture.tsx      composition « La cimaise » (DOM, état de repos et repli)
      scene-3d.ts        salle Three.js : mur, sol, lettres gravées, faisceau, œuvre
      intro.ts           chorégraphie de l'ouverture (fonction pure du temps)
      cadrage.ts         cadrages partagés 3D / CSS (fonctions pures, testées)
    matiere/
      Matiere.tsx        scène 02 (DOM), lisible sans JavaScript
      moteur.ts          caméra sur la surface, lumière, révélation, plan de situation
  galerie/               salles de la galerie, éclairage au défilement
  ambiance/              pièce dessinée de « L'art dans l'architecture »
  oeuvre/                photo, cartel, apparition, navigation entre œuvres
  visionneuse/           exploration plein écran (WebGL + repli DOM)
  site/                  navigation, pied de page, coordonnées
  contact/               formulaire
content/                 données : œuvres, accrochage, matière, ambiance, artiste, site
lib/                     photos (srcset, échelle), schéma du formulaire
scripts/prepare-oeuvres.ts   images des œuvres
worker/                  Worker Cloudflare du formulaire
docs/                    audits
```

## Flux de l'accueil

```
<section.scenes-accueil>             hauteur : 100 svh (repos) ou (1 + 0,9 + 4 × 0,65) × 100 svh
  <div.entree-scene>                 sticky quand [data-anime]
    <canvas>                         visible si [data-mode="3d"]
    <Ouverture>                      cimaise : texte + figure (invisible en 3D, mais mesurée)
    <Matiere>                        superposée, opacité pilotée
```

1. **Montage** : si `prefers-reduced-motion`, rien n'est animé (rendu
   statique). Sinon `data-anime`, puis tentative 3D : WebGL présent, ni
   économie de données ni connexion déclarée lente, `three` + texture
   prêts en moins de 1,6 s. Sinon rendu CSS (masque radial existant).
2. **Boucle** (`requestAnimationFrame`, suspendue hors écran) : position de
   défilement lissée → `passage` (0 à 1) puis `m` (0 à 4 détails).
3. **Passage** : `approche()` calcule un cadrage (centre + largeur) ; la
   caméra 3D (`cameraDeFace`) ou la transformation CSS (`transformCss`) en
   découlent : les deux rendus montrent la même chose. Le cadre se resserre
   (`clip-path: inset`) sur la fenêtre du premier détail, dont le cadrage
   est identique ; la matière prend le relais en fondu.
4. **Matière** : `placer()` déplace la photo sous la fenêtre, pose la
   lumière (dégradé radial qui n'assombrit que l'extérieur) et le cadre du
   plan de situation ; `reveler()` ouvre le détail suivant en cercle depuis
   la lumière. Un détail pas encore révélé est effacé, pas masqué : ses
   liens restent atteignables au clavier, et le focus l'amène à l'écran.

## Chargement de l'accueil

- À l'arrivée : la photo de l'ouverture (priorité haute), le premier gros
  plan (même œuvre, en priorité basse), puis Three.js (183 Ko compressés).
  La texture 3D reprend l'adresse du premier gros plan, chargée sans CORS
  dans le format choisi par le navigateur : aucun second téléchargement.
- Les autres gros plans sont retirés du rendu (`display: none`, donc non
  demandés) jusqu'à `data-proche`, posé une fois l'intro jouée, au premier
  défilement ou au premier focus dans la matière. Sans JavaScript, s'il
  échoue (`.intro-off`) ou en mouvement réduit, ils se chargent normalement
  (chargement différé du navigateur).

## L'art dans l'architecture (`/architecture/`)

- `content/ambiance.ts` : mesures de la pièce (conventions affichées au
  visiteur : mur de 5,20 m, plafond à 2,60 m, porte de 2,04 m, centre de
  l'œuvre à 1,45 m du sol), couleurs de mur proposées, taille de l'œuvre
  sur le mur (`tailleSurMur`, d'après `largeurCm` et la proportion de la
  photo), cadrage (`largeurVue`). Testé : chaque œuvre tient sur le mur
  sans toucher la porte.
- `components/ambiance/Ambiance.tsx` : choix de l'œuvre (liste,
  précédente / suivante) et du mur (huit pastilles, sélecteur de couleur),
  gardés dans l'adresse (`?oeuvre=…&mur=rrggbb`) ; parallaxe à la souris.
- **Perspective calculée en CSS**, pas par le moteur 3D du navigateur :
  chaque face (plafond, sol, murs latéraux, fenêtre) est un calque de la
  taille du cadre, découpé en trapèze par `clip-path` ; ses sommets sont
  la projection des coins de la pièce (bloc « L'art dans l'architecture »
  de `globals.css`). Le mur du fond est un simple rectangle à l'échelle
  `--k` : la photographie n'y subit aucune perspective ni composition 3D.
  Raison : les plans CSS 3D tournés à 90° étaient omis ou rognés par
  Chromium (`BUGS_AND_FIXES.md`, n° 18). Tout se calcule sans JavaScript ;
  le script ne fait que changer `--mur`, `--dx`, `--dy` et l'œuvre.
- Three.js n'est pas utilisé ici : une pièce frontale n'en a pas besoin, et
  la page reste lisible sans WebGL.

## Galerie : salles claires, passage entre voisines

- `content/galerie.ts` : `clair` sur une salle ; `sequences()` regroupe les
  salles claires consécutives dans un bloc `.galerie-clair` (fondu de
  24 svh à l'entrée et à la sortie, voile de la couleur du mur). La
  navigation (`useSousClair`, `Nav.tsx`) passe en clair quand elle survole
  le milieu du fondu.
- `NavigationClavier.tsx` note le sens du passage (flèches, liens
  `rel="next"` / `rel="prev"`) dans `sessionStorage`, avec l'heure ;
  `Apparition.tsx` le lit une fois (moins de 5 s) et efface le voile par
  un bord doux (`mask-image`, `--balayage`) venu de ce côté.

## Règle de lumière, côté code

- `scene-3d.ts` : texture lue sans conversion (`NoColorSpace`), couleur
  écrite sans conversion ; facteur 1 dans la lumière, mélange vers le noir
  du mur ailleurs. L'œuvre est dessinée en dernier (`depthTest: false`),
  par-dessus le faisceau additif.
- `moteur.ts` et `visionneuse/` : un voile sombre transparent au centre.
- `ambiance/` : rien n'est posé sur la photographie ; seules les faces de
  la pièce portent la lumière du jour (dégradés), et l'ombre portée de
  l'œuvre tombe sur le mur (`drop-shadow`, hors de l'image).

## Images

`npm run oeuvres` lit `assets/oeuvres/source/` (photos extraites des PDF,
non retouchées) et écrit `public/oeuvres/<slug>-<l>.{avif,webp}` et
`content/photos.json`. Diptyques : les deux photos côte à côte, séparées
d'un intervalle transparent (6 % de la largeur d'une toile, choix de
présentation). Jamais d'agrandissement ni de retouche.

## Tests

`npm test` (vitest) : schéma et Worker du formulaire, matières de
l'artiste, cadrages (`cadrage.test.ts`), scène Matière fidèle aux fiches
(`matiere.test.ts`), prix, accrochage de la galerie (`galerie.test.ts`),
pièce de la visualisation d'ambiance (`ambiance.test.ts`). Les rendus sont vérifiés à la main dans Chromium
(Playwright) : voir `DEVELOPMENT_LOG.md`.
