# Architecture

## Pile technique et choix

| Choix | Raison |
|---|---|
| **Next 16, export statique** (et non Vite, cité par le brief) | une page HTML par œuvre (partage, référencement, lecture sans JavaScript), GitHub Pages déjà en place ; migrer n'apporterait rien au visiteur |
| React 19, TypeScript strict | — |
| Tailwind 4 + `app/globals.css` | jetons de couleur et de police dans `@theme` ; les compositions de scène sont en CSS écrit à la main, par blocs commentés |
| GSAP + ScrollTrigger | chorégraphies datées (intro), déclencheurs de défilement |
| **Three.js direct** (et non React Three Fiber) | trois scènes seulement (ouverture, salle d'exposition, exploration), impératives, chargées à la demande : R3F ajouterait une dépendance et une couche de réconciliation sans bénéfice ici |
| **Pas de Lenis** | le défilement natif reste fluide ; la scène lisse elle-même sa position (interpolation dans la boucle de rendu). Lenis aurait modifié le comportement du défilement au clavier et des lecteurs d'écran |
| sharp | préparation des photos (recadrage, détourage, AVIF/WebP) |

## Arborescence

```
app/                     pages (App Router) et styles
  page.tsx               accueil : <Entree> (scènes 01-02) puis <Salle> (galerie, repli <Galerie>)
  oeuvres/[slug]/        page d'une œuvre (+ redirection des anciens titres)
  architecture/          scène 04 : visualisation d'ambiance
  qui-suis-je/ sur-mesure/ contact/
  artiste/ maquette/      redirections des anciennes adresses (maquettes de la galerie et du contact)
  globals.css            jetons, puis un bloc par scène ou composant
components/
  scenes/                entrée de l'accueil
    entree/
      Entree.tsx         orchestrateur client : scène fixe, intro, passage, glissé vers la galerie
      Ouverture.tsx      le nom, la signature, le sous-titre (DOM, repos et repli)
      scene-3d.ts        salle Three.js : un shader plein écran (projecteur, brume, plâtre, lettres taillées ; aucune œuvre)
      intro.ts           chorégraphie de l'ouverture (fonction pure du temps)
      cadrage.ts         caméra de face sur un cadrage mesuré dans la page (testée)
  galerie/
    salle/               la galerie : salle d'exposition 3D (plan, rendu, interface)
    Galerie.tsx …        galerie en salles, éclairage au défilement (repli de la salle)
  ambiance/              pièce dessinée de « L'art dans l'architecture »
  oeuvre/                photo, lumière des œuvres (lumiere.ts), apparition, navigation entre œuvres
  visionneuse/           exploration plein écran (WebGL + repli DOM)
  site/                  navigation, pied de page (une ligne, sans liens), coordonnées
  contact/               « Écrire à Galine » : Lettre.tsx, lettre.ts (testé), envoi.ts
content/                 données : œuvres, accrochage, murs clairs, gros plans, ambiance, artiste, site
lib/                     photos (srcset, échelle), schéma du formulaire
scripts/prepare-oeuvres.ts   images des œuvres
scripts/icones.ts            icônes (app/icon1.png, icon2.png, apple-icon.png) d'après le monogramme
assets/logo/                 monogramme « Ga » (SVG, contours de Marcellus)
worker/                  Worker Cloudflare du formulaire
docs/                    audits
```

## Flux de l'accueil

```
<section.scenes-accueil>             hauteur : 100 svh (repos) ou (1 + 0,9) × 100 svh
  <div.entree-scene>                 sticky quand [data-anime]
    <canvas>                         visible si [data-mode="3d"]
    <Ouverture>                      nom, signature, sous-titre (le nom est mesuré : la 3D s'y cale)
<Salle>                              #galerie, juste après (components/galerie/salle/)
```

1. **Montage** : si `prefers-reduced-motion`, rien n'est animé (rendu
   statique : le nom, puis la galerie à la suite). Sinon `data-anime`,
   puis tentative 3D : WebGL présent, ni
   économie de données ni connexion déclarée lente, `three` et la police
   du titre prêts en moins de 1,6 s. Sinon rendu CSS : la même
   chorégraphie (`etatIntro`, mesurée en em du titre) pilote les variables
   `--tache-*` de `.ouverture-centre` : un dégradé radial dans un très
   grand calque centré sur la case du nom (`.ouverture-mur`, `grid-area`
   aux lignes de fin explicites) et un masque sur le titre qui n'en laisse
   voir que la partie éclairée ; à la fin, les valeurs par défaut de la
   feuille de style (l'ovale final), qui sont aussi le rendu statique.
   Les lettres gravées sont dessinées dans une texture avec la police du
   titre, à la même ligne de base que le texte HTML (centre de la boîte de
   la police), et la caméra (`cameraDeFace`) vise le centre du `<span>`
   mesuré : au relais (2,75 → 3,5 s), le titre HTML se superpose aux
   lettres gravées au pixel près. Mesure reprise quand la police arrive
   (`document.fonts.ready`) et au redimensionnement.
2. **Boucle** (`requestAnimationFrame`, suspendue hors écran) : position de
   défilement lissée → `passage` (0 à 1, sur 0,9 hauteur d'écran).
3. **Passage** : le texte s'efface (premier tiers), la caméra 3D s'avance
   vers le mur et le faisceau se calme, puis la salle s'éteint (canvas et
   ouverture en fondu au noir, de 0,25 à 0,85). La scène fixe remonte
   ensuite avec la page et la salle d'exposition arrive par le bas, encore
   sombre.
4. **Glissé** : quand le défilement s'arrête (140 ms sans mouvement)
   entre le haut de l'accueil et le haut de la salle, la page glisse
   (GSAP ScrollToPlugin, 0,6 s + 0,7 s par hauteur d'écran, au plus
   2,0 s) vers la galerie si le dernier geste descendait, vers l'ouverture
   sinon. Un geste pendant le glissé l'interrompt (`autoKill`). Le lien
   « Entrer dans la galerie » lance le même glissé. Le premier geste
   termine aussi l'intro.
5. **Galerie** : la salle se prépare (Three.js, photos) une hauteur
   d'écran avant d'arriver, mais jamais pendant l'intro : elle attend
   `galine:intro-finie` (`window.__galineIntro`). Elle s'allume
   (`data-allumee`) quand elle occupe 90 % de l'écran : ambiance qui
   monte en 3,2 s, projecteurs un à un, puis l'entête et l'aide en fondu
   (1,4 s, après 1,6 s). En retour d'une page d'œuvre
   (`/?oeuvre=…#galerie`), l'intro est sautée et la salle se prépare
   tout de suite.
6. **Résolution** : si la moyenne de 40 images dépasse 25 ms (moins de
   40 images par seconde), la 3D baisse sa densité de pixels de 20 %, par
   paliers, jusqu'à 0,6.

## Chargement de l'accueil

- À l'arrivée : les polices, puis Three.js (183 Ko compressés). Aucune
  photo d'œuvre n'est attendue par l'ouverture.
- La salle d'exposition et ses photos se chargent à la fin de l'intro (le
  haut de la salle est alors à moins d'une hauteur d'écran sous l'écran) :
  elles sont prêtes quand on y arrive. Sans JavaScript ou sans WebGL, la
  galerie en salles (repli) charge ses photos en différé.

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

## Galerie : la salle d'exposition

- `components/galerie/salle/plan.ts` : salle de 9 × 14 m, plafond à
  4,20 m, porte au milieu du mur d'entrée ; les quinze œuvres réparties
  sur les quatre murs, à leur taille réelle, centre à 1,50 m, espacées
  également (`accrocherSalle`, testé : chaque œuvre une fois, taille et
  proportion de la photo, écarts aux angles et à la porte).
- `rendu-salle.ts` : un `ShaderMaterial` par famille de surfaces (murs,
  sol, plafond) éclairées par calcul : quinze projecteurs (cône, n·l/d²,
  normalisés à 1 au centre de chaque œuvre), ombre de chaque toile sur
  son mur, occlusion dessinée, reflet des murs dans le sol. Les photos
  sont des plaques qui écrivent la texture telle quelle (jamais
  éclairées) ; leur apparition est un balayage qui laisse le facteur
  exactement à 1. Projection décentrée (`makePerspective`) pour laisser
  la place au cartel ; dessin à la demande.
- `Salle.tsx` : préparation quand la salle arrive à un écran de distance
  (test WebGL, import de Three.js et du rendu ; sur l'accueil, après
  l'intro), allumage quand elle entre à 90 % (œuvres éclairées dans
  l'ordre où le regard les rencontre). Entière à l'écran, elle porte
  `data-fixe` : au toucher (`pointer: coarse`), `touch-action: pinch-zoom`
  lui laisse tous les glissés (la page ne défile plus, le pincement reste
  au navigateur) ; on en sort par « Index des œuvres ↓ » (montré
  seulement au toucher) ou la navigation. Trois mises en page, lues sur
  `matchMedia` : large (≥ 900 px et paysage : cartel à gauche, complet),
  téléphone à l'horizontale (cartel en bas à gauche, œuvre à sa droite)
  et portrait (cartel en bande basse, œuvre centrée au-dessus) ; hors
  « large », le cartel est réduit (titre, dimensions, ×, zoom, voisines,
  « Voir l'œuvre ») et la description reste sur la page de l'œuvre.
  Boutons transparents posés sur chaque œuvre projetée (clavier, lecteurs
  d'écran), approche par une courbe, cartel, zoom plafonné à un pixel de
  la photo par pixel CSS. `?oeuvre=<slug>` : entrée face à l'œuvre.
- **Repli** : `<Galerie>` est rendue dans la salle (`.expo-repli`) et
  affichée par CSS sans JavaScript (`html:not(.js)`) ou sans WebGL
  (`[data-rendu="aucun"]`), la scène et l'index étant alors masqués. Un
  seul `id="galerie"`, sur la salle.

## Galerie en salles (repli) : salles claires, passage entre voisines

- `content/murs.ts` : les œuvres accrochées sur un mur clair (toiles
  sombres). `murs.test.ts` recalcule la règle sur les photos : au moins un
  tiers des pixels opaques de luminance relative < 0,02. Toute nouvelle
  photo (originaux HD) est donc revérifiée par `npm test`.
- `content/galerie.ts` : `salleClaire()` (une salle est claire si l'une de
  ses œuvres l'est) ; `sequences()` regroupe les salles claires
  consécutives dans un bloc `.galerie-clair` (fondu de 24 svh à l'entrée
  et à la sortie).
- Page d'une œuvre sur mur clair : `.fiche--clair` (bloc de `globals.css`)
  et `data-fond="clair"` ; exploration plein écran claire (`clair` de
  `Visionneuse`, couleur de fond passée au rendu WebGL).
- La navigation (`useSousClair`, `Nav.tsx`), sur toutes les pages, passe
  en clair quand elle survole un `[data-fond="clair"]` (au milieu de son
  fondu s'il en a un, `data-fondu`).
- `NavigationClavier.tsx` note le sens du passage (flèches, liens
  `rel="next"` / `rel="prev"`) dans `sessionStorage`, avec l'heure ;
  `Apparition.tsx` le lit une fois (moins de 5 s) : la lumière vient de ce
  côté (source `droite` ou `gauche` de `lumiere.ts`).

## Lumière des œuvres (`components/oeuvre/lumiere.ts`)

« La matière prend forme. La lumière lui donne vie. » (voir
`ART_DIRECTION.md`). Un module pour toutes les arrivées d'œuvres :

- **Le porteur** (`[data-porteur]`) entoure exactement la photographie :
  dans la galerie, le lien autour de la photo ; sur la page d'une œuvre,
  la page L'artiste et Sur mesure, un bloc à la largeur de son contenu
  dans `Apparition`. Vérifié à quatre tailles d'écran, sur huit pages
  d'œuvres, la page L'artiste, Sur mesure et toute la galerie : boîte du
  porteur = boîte de la photo.
- **États de départ en CSS** (bloc « Lumière des œuvres » de
  `globals.css`), pour le premier affichage, seulement avec JavaScript et
  sans « mouvement réduit » : photo assombrie (`brightness(0.1)`), ombre à
  zéro (`--ombre: 0`), et pour `Apparition`, l'échelle de départ
  (`--echelle-arrivee: 1.035`). Levés par `data-eclaire` (posé par
  `rendre()`) ou par `.intro-off` si le script ne démarre pas.
- **`arrivee(porteur, { source })`** rend une timeline en pause : l'ombre
  se forme (`--ombre` 0 → 1, 1,1 s) ; à 0,15 s, une copie de la photo
  (`img.lumiere-copie`, même fichier que `currentSrc`, donc servie par le
  cache ; texte alternatif vide, `aria-hidden`) se pose sur elle ; un
  masque radial, centré sur la source (`SOURCES`, hors de l'œuvre), la
  découvre par un bord doux de 38 % du rayon (`BORD`) ; son rayon `--r`
  va, à vitesse constante en 2 s, du coin le plus proche de la source à
  au-delà du plus éloigné (`rayons()`, testé). À la fin, `rendre()` retire
  la copie : la photo est rendue telle quelle.
- Pourquoi une copie : la zone éclairée est faite des pixels de la photo
  eux-mêmes, découverts par un masque ; la zone éteinte est la photo
  multipliée par 0,1. Rien n'est jamais éclairci.
- **`photoPrete()`** : la timeline ne part qu'une fois la photo chargée et
  décodée ; sinon la lumière traverserait un cadre vide.
- **Ombre** : deux `drop-shadow` sur le porteur des murs clairs
  (`.galerie-clair`, `.fiche--clair`, `.mineral`), pilotées par `--ombre` et
  `--unite-ombre` (un centimètre à l'écran : `--cm` dans la galerie). Elles
  suivent le canal alpha de la photo (tondo, diptyque).
- **Utilisateurs** : `galerie/Eclairage.tsx` (une timeline par salle,
  ScrollTrigger à 72 % de l'écran, une fois ; la seconde œuvre d'un duo
  0,35 s après ; halo et cartel) et `oeuvre/Apparition.tsx` (page d'une
  œuvre, page L'artiste, Sur mesure : source selon le sens du passage,
  halo, recul de la caméra 1,035 → 1 en 2,4 s). Le halo déborde de
  l'œuvre de 30 % : `.entree` (le contenu de chaque page) coupe tout
  débordement horizontal (`overflow-x: clip`), sans quoi un téléphone
  élargirait toute la page.
- **Visualisation d'ambiance** : animation CSS seule (`ambiance-accroche`,
  `brightness` et `drop-shadow` dans les deux listes de filtres, pour
  qu'elles s'interpolent).
- **Pages claires** : `html:has(main :is(.fiche--clair, .mineral))` donne
  la couleur craie au fond du document, pour que le fondu d'entrée de page
  parte du mur et non du noir ; la page d'une œuvre, Sur mesure et
  Architecture n'ont plus de fondu d'ensemble (seuls leurs textes du
  premier écran montent) ; les vignettes voisines sont assombries
  (`brightness`), pas rendues transparentes.
- **Noms globaux** : `--recul` appartient à la visualisation d'ambiance ;
  `[data-lumiere]` et `--u` appartenaient à la scène « La matière »,
  retirée (`BUGS_AND_FIXES.md`, n° 38).

## Le projecteur (`scene-3d.ts`)

Un seul maillage, un rectangle plein écran ; tout est calculé pixel par
pixel dans son shader, comme le ferait la lumière :

- **Rayon de la caméra** (matrice inverse projection × vue) jusqu'au mur
  (plan z = 0) ou au sol (y = −155 cm).
- **Le projecteur** (−640, 430, 520 cm) pose un ovale sur le mur : pour
  un point, on suit le rayon de la lampe qui y passe jusqu'au plan du mur
  et on mesure la distance signée de ce point au bord de l'ovale
  (approximation d'Inigo Quilez), en cm ; bord adouci sur `flou` cm,
  champ un peu plus faible vers le bord, halo de 2,8 % hors de la tache.
  Éclairement : cosinus d'incidence × 1/d² × albédo.
- **Plâtre** : relief très faible tiré d'un bruit 3D périodique (texture
  64³ générée au chargement, poids d'interpolation précalculés par axe :
  ~10 ms) ; effacé quand son grain deviendrait plus fin que les pixels.
- **Lettres taillées en V** : la texture des lettres porte le trait net
  (vert) et le trait flouté (rouge, filtre `blur()` du canvas, ou trois
  flous en boîte s'il manque) ; le creux vaut 0 au bord du trait et
  3,2 cm en son cœur, la normale vient de sa pente. Même police, même
  approche, même ligne de base que le titre HTML.
- **Brume** : diffusion simple de la lumière vers la caméra, intégrée
  seulement sur la portion du rayon qui traverse le faisceau (inéquation
  du second degré contre l'ovale qui contient la tache), 14 à 22 pas au
  départ tramé, phase de Henyey-Greenstein (g = 0,3), densité tirée du
  même bruit, qui dérive lentement.
- **Composition** : noir du site + (1 − e^−lumière), encodage sRGB, tramage
  de ±0,5/255 contre les paliers dans les dégradés sombres.

La chorégraphie (`intro.ts`) est une fonction pure du temps, dans
l'unité de la salle : cm pour la 3D, em du titre pour le repli CSS.

## Règle de lumière, côté code

- `scene-3d.ts` : aucune photo d'œuvre depuis le 18 décembre 2026 ; seuls
  le mur, le sol et l'air reçoivent la lumière, et le seul relief dessiné
  (plâtre, lettres taillées) est celui de cette salle.
- `lumiere.ts` : la copie intacte n'est que découverte (masque) ; ailleurs,
  la photo est assombrie (multipliée), jamais éclaircie ; l'ombre et la
  flaque de lumière sont sur le mur.
- `visionneuse/` : un voile sombre transparent au centre.
  Sur mur clair, l'exploration s'ouvre lumière éteinte : la photo est
  affichée telle quelle sur la craie.
- `ambiance/` : rien n'est posé sur la photographie ; seules les faces de
  la pièce portent la lumière du jour (dégradés), et l'ombre portée de
  l'œuvre tombe sur le mur (`drop-shadow`, hors de l'image).

## Contact : « Écrire à Galine » (`/contact/`)

Maquette du 19 décembre 2026, devenue la page Contact le même jour ;
l'ancien formulaire (`Formulaire.tsx`, classes `.contact` et
`.formulaire-`) a été retiré.

- `components/contact/envoi.ts` : valeurs, lecture de `?objet=&oeuvre=`,
  envoi au Worker avec ses codes d'erreur, `mailto`. Le mode se lit au build,
  comme avant : `NEXT_PUBLIC_CONTACT_ENDPOINT` (envoi), sinon
  `NEXT_PUBLIC_CONTACT_EMAIL` (messagerie), sinon fermé.
- `components/contact/lettre.ts` (fonctions pures, testées) : la phrase
  de chaque objet, les dimensions saisies en deux nombres (1 à 1000 cm),
  le texte de la lettre, et le mur : largeur et hauteur calculées pour
  que la porte (204 × 83 cm), l'œuvre et la toile demandée y tiennent à
  l'échelle, centrées à 150 cm du sol.
- `components/contact/Lettre.tsx` : la feuille (objet en mots, frise
  d'œuvres en boutons radio, champs soulignés, signature) et le mur. Le
  mur est un `role="img"` décrit en mots ; l'œuvre y arrive par la
  lumière des œuvres (`arrivee`), sur mur clair si sa photo est sombre
  (`murClair`). Fermé, la lettre se copie (presse-papiers, ou une zone
  de texte à sélectionner si la copie échoue) ; elle n'est jamais dite
  « envoyée ». Après un envoi réussi, la feuille cède la place à la
  confirmation dans le même `<form>`, pour que le mur ne soit pas
  remonté (l'œuvre resterait sinon éteinte).
- CSS : bloc « Écrire à Galine » de globals.css, préfixe `lettre-`.

## Images

`npm run oeuvres` lit `assets/oeuvres/source/` (photos extraites des PDF,
non retouchées) et écrit `public/oeuvres/<slug>-<l>.{avif,webp}` et
`content/photos.json`. Diptyques : les deux photos côte à côte, séparées
d'un intervalle transparent (6 % de la largeur d'une toile, choix de
présentation). Jamais d'agrandissement ni de retouche.

## Tests

`npm test` (vitest) : schéma et Worker du formulaire, matières et
citations de la page L'artiste (mot pour mot dans les fiches), murs
clairs mesurés sur les photos (`murs.test.ts`), caméra de face
(`cadrage.test.ts`), gros plans fidèles aux fiches
(`matiere.test.ts`), prix, accrochage de la galerie (`galerie.test.ts`)
et de la salle d'exposition (`plan.test.ts`),
pièce de la visualisation d'ambiance (`ambiance.test.ts`), course de la
lumière des œuvres et bord du masque identique en CSS et en TypeScript
(`lumiere.test.ts`), lettre de contact et mur à l'échelle
(`lettre.test.ts`). Les rendus sont vérifiés à la main dans Chromium
(Playwright) : voir `DEVELOPMENT_LOG.md`.
