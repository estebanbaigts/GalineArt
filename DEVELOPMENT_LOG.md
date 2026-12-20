# Journal de développement

Historique antérieur : `CLAUDE.md` (« Avancement ») et l'historique Git.
Ce journal couvre le brief « Refonte complète de l'expérience digitale ».

## 12 décembre 2026 — phases 1 à 3

### Vérifications préalables (Git)

- Remote `origin` = `estebanbaigts/GalineArt`, branche
  `claude/inspiring-clarke-ux6tvv` (= `a69961e`), arbre propre.
- Identité globale de la machine : celle de l'assistant. Identité du
  propriétaire (celle de tout l'historique, prescrite par `CLAUDE.md`)
  posée en configuration locale avant tout commit.
- État de départ vérifié : lint, types, 12 tests et build verts ; aucune
  erreur console (Chromium, 1440 et 390 px).

### Phase 1 — audit

- Lecture des 16 pages du PDF « nouveaux tarifs », extraction des 22
  images (`pdfimages`), comparaison avec les 12 sources existantes
  (différence au pixel, hautes fréquences, comparaison visuelle avec
  rotation). Résultats : `docs/audit-16-fiches.md`.
- Données intégrées : titres, palette et description de *Soleil noir*,
  4 nouvelles œuvres, prix, mention des diptyques, téléphone, Instagram,
  texte « sur mesure ». Ancien slug → redirection.
- `scripts/prepare-oeuvres.ts` : diptyques (deux photos, intervalle
  transparent), rognage d'un pixel des sources à liseré, proportion d'une
  toile pour l'écart déclaré, pixels par cm d'après la hauteur.

### Phase 2 — conception

- `ART_DIRECTION.md` : « La lumière traverse », règle de lumière, palette,
  typographie, storyboard des 6 scènes, interactions.
- `ARCHITECTURE.md` : choix techniques (Next conservé, Three.js direct,
  pas de Lenis), flux de l'accueil.

### Phase 3 — prototype

- `components/scenes/entree/` : ouverture 3D (mur, sol, lettres gravées
  révélées par la lumière, faisceau volumique, caméra qui pivote de 34° à
  0°), repli CSS (cimaise et masque existants), passage vers la matière
  par un cadrage partagé (`cadrage.ts`, testé).
- `components/scenes/matiere/` + `content/matiere.ts` : quatre gros plans,
  lumière au pointeur (dérive au repos et au toucher), plan de situation,
  révélation circulaire depuis la lumière, rendu statique lisible sans
  JavaScript (unités de conteneur).
- Accessibilité : lien qui reçoit le focus amené à l'écran ; figure de
  l'œuvre conservée dans la page en mode 3D.
- Itérations après captures (Playwright, Chromium, WebGL logiciel) :
  silhouette de l'œuvre avant la lumière, fenêtres de hauteurs inégales,
  débordement pendant le fondu, collisions de classes CSS (voir
  `BUGS_AND_FIXES.md`). Lettres au repos 0,35 → 0,2 et faisceau 0,55 →
  0,4 : moins de concurrence avec le cartel. Biais initial 24° → 34° et
  pivot plus tardif : la profondeur se lit davantage.
- Contrôlé en captures : 1440 × 900 et 390 × 844 en 3D ; 1440 × 900 sans
  WebGL (rendu CSS) et en mouvement réduit (rendu statique) ; pages
  *Résonance*, *Visage dans l'invisible*, *Soleil noir*, Contact, Sur
  mesure ; salles des nouvelles œuvres ; redirection `/oeuvres/l-eclipse/`.

### Vérification et corrections avant livraison

- Images régénérées en qualité finale (`npm run oeuvres`, 72 fichiers,
  16 œuvres) ; lint, types, 20 tests et build verts.
- Mesures (Chromium headless, rendu WebGL logiciel, export servi
  compressé en gzip comme sur GitHub Pages) : voir `PROJECT_REVIEW.md`.
  Premier passage (serveur local sans compression) : 3,5 Mo chargés à
  l'arrivée sur bureau, 3 Mo sur mobile bridé, où la 3D n'était pas prête
  à temps (repli CSS). Le serveur compressé a confirmé les deux causes.
  Causes et corrections :
  - les quatre gros plans de la matière (≈ 1 Mo) se chargeaient dès
    l'arrivée, car ils sont dans l'écran (scène superposée) : seul le
    premier est demandé, les autres une fois l'intro jouée ou dès que l'on
    défile, en priorité basse ;
  - la photo de l'œuvre était téléchargée deux fois (balise `<img>` et
    texture Three.js, requête CORS) : la texture reprend la même adresse,
    sans CORS, dans le format choisi par le navigateur.
  Résultat : 0,9 Mo (bureau) et 0,75 Mo (mobile) au premier affichage ;
  la 3D est prête à temps sur mobile bridé.
- Écrans en hauteur (360 → 768 px de large) : le bas du cartel et
  l'invitation sortaient de l'écran, inaccessibles puisque la scène est
  fixe. La cimaise animée se règle désormais sur la hauteur disponible
  (cartel réduit au titre, aux dimensions et au lien) ; vérifié de
  360 × 640 à 1920 × 1080.
- Clavier : les liens des détails 2 à 4 étaient sautés (masqués par
  `visibility: hidden`). Ils sont désormais seulement effacés ; chaque
  lien atteint amène son détail à l'écran. Vérifié : 14 arrêts de
  tabulation dans l'ordre, tous visibles, contour de focus présent.
- « Approcher la matière » ne faisait pas défiler : il amène au premier
  détail.
- Rendus sans WebGL, mouvement réduit et sans JavaScript revérifiés : les
  quatre gros plans sont chargés et lisibles dans les deux derniers cas.

## 12 décembre 2026 — mise en ligne, validation, police

- Le prototype est publié à la demande de l'utilisateur (avance rapide de
  `main`), vérifié en ligne, puis **validé**, avec une demande : changer
  de police.
- Page de comparaison privée : l'ouverture, une scène de la matière et une
  notice avec trois propositions (Instrument, Syne, Archivo) et l'actuelle.
  **Instrument Serif + Instrument Sans** retenues.
- Mise en place : fichiers woff2 (sous-ensemble latin, 73 Ko contre
  125 Ko), `app/layout.tsx`, jetons `--font-serif` / `--font-sans`.
  GALINE : approche 0,16 em → 0,12 em (cimaise, animation, lettres
  gravées de la 3D) ; Instrument Serif étant étroite, le nom grandit dans
  sa marge (`--marge / 6,4` → `/ 5,3`) sans en sortir (vérifié de 1024 à
  1920 px).
- Problème trouvé en vérifiant : les prix s'affichaient « 1250 € ». L'espace
  fine insécable (U+202F) produite par `Intl.NumberFormat` n'existe ni dans
  Instrument Sans ni dans l'ancienne Inter : elle était déjà rendue sans
  largeur. `prix()` emploie désormais l'espace insécable ordinaire ; test
  ajouté (`content/oeuvres.test.ts`). Inventaire des caractères du site
  contre les polices : il ne manque plus que les flèches, rendues par la
  police de repli comme avant.
- Vérifié : lint, types, 22 tests, build ; captures de toutes les rubriques
  (1440 et 390 px), aucune erreur, aucun débordement ; axe sans violation.


## 12 décembre 2026 — phase 4 (« vasy continue »)

- **Scène 04, L'art dans l'architecture** (`/architecture/`) : aucune
  photo d'œuvre installée n'existe ; visualisation d'ambiance libellée
  comme telle. Pièce de 5,20 × 2,60 m, porte de 2,04 m comme repère,
  œuvre accrochée à l'échelle (centre à 1,45 m), huit couleurs de mur ou
  celle du visiteur, choix gardé dans l'adresse, parallaxe à la souris.
  Liens depuis chaque page d'œuvre et depuis Sur mesure ; rubrique
  « Architecture » dans la navigation et le pied de page.
- Problème principal : la première version, en CSS 3D, s'affichait mal
  dans Chromium (mur du fond rogné sur téléphone, mur de gauche absent,
  puis celui de droite après inversion de la rotation). Une première piste
  (le halo de la fenêtre qui débordait de son mur) ne corrigeait qu'un
  cas. Solution retenue : calculer la perspective en CSS et découper
  chaque face en trapèze (`clip-path`) ; plus aucun contexte 3D, et
  l'œuvre n'est plus qu'une image mise à l'échelle.
- **Sur mesure** : publics nommés devenus des entrées vers le formulaire
  pré-rempli (particuliers : création sur mesure ; architectes
  d'intérieur, décorateurs, professionnels de l'aménagement : projet
  d'architecture intérieure) ; diptyques dessinés en deux toiles ; lien
  vers la visualisation. Lien raccourci : sur deux lignes, son filet
  barrait le texte.
- **Galerie** : séquence de salles claires (les trois salles des tondos)
  avec fondu de lumière ; navigation inversée au-dessus. Le voile des
  salles prend la couleur du mur.
- **Page d'une œuvre** : la lumière entre du côté où l'on avance. En
  vérifiant, défaut ancien corrigé : les bords de la photo, agrandie de
  3,5 % au départ, dépassaient du voile.
- Navigation : six rubriques ne tenaient plus sur une ligne à 900 px ;
  menu plein écran jusqu'à 1023 px.
- Typographie : un parcours de tout le HTML construit a trouvé des espaces
  ordinaires avant « : » (neuf dans des textes déjà publiés, deux dans
  les nouveaux), remplacées par des espaces insécables
  (`BUGS_AND_FIXES.md`, n° 22).
- Non faits, expliqués dans `ROADMAP.md` : salle « diptyque » à deux
  toiles séparées, comparaison de détails.
- Vérifié : voir `PROJECT_REVIEW.md`, « Phase 4 — contrôles ».

## 18 décembre 2026 — retours de l'utilisateur

Demande : « les toiles en noir, on ne voit pas assez les détails à cause
du fond noir ; change de police ; enlève tous les numéros sauf pour le
récapitulatif des toiles ; construis la page artiste, il n'y a rien
d'écrit ; *L'origine du cercle* a été vendue, l'enlever ; pas de tableau
au lancement, laisser l'animation de chargement avec GALINE écrit ».

- **Murs clairs** : plutôt qu'une liste choisie à l'œil, une mesure sur
  les photos (part des pixels opaques de luminance relative < 0,02 ; le
  fond du site est à 0,004). De 0 % (*Éclat*, tondos dorés) à 100 %
  (*Tondo noir en bas-relief*) ; seuil fixé à un tiers : 10 œuvres sur 15.
  Liste dans `content/murs.ts`, recalculée par `murs.test.ts`. Elle
  commande la galerie (quatre séquences claires), la page de l'œuvre
  (thème `.fiche--clair`), l'exploration plein écran (fond craie, lumière
  éteinte au départ) et la navigation (en clair au-dessus, sur toutes les
  pages). Premier essai de la mesure : script lancé hors du dépôt, sharp
  introuvable ; la mesure est devenue le test.
- **Police** : page de comparaison privée (Bodoni Moda + Jost, Jost seule,
  Playfair Display + Josefin Sans, Instrument) ; **Bodoni Moda + Jost**
  appliquées (fontsource 5.3.1, sous-ensemble latin, 127 Ko pour les trois
  fichiers). Nom, navigation (une ligne à 1024 px) et pages vérifiés.
- **Numéros** : « N° » des cartels de la galerie et des pages, « 03 / 16 »,
  numéros de détail de la matière, numéros des œuvres dans la liste du
  formulaire : retirés. L'index en fin de galerie numérote par rang
  (01 à 15). `Cartel.tsx` (utilisé seulement par l'ancienne ouverture)
  supprimé.
- **Page L'artiste** : chaque phrase a sa source en commentaire (champs
  des fiches, mention des diptyques, signature, certificat validé) ;
  trois phrases de descriptions citées mot pour mot (testé). Biographie et
  portrait : toujours vides.
- ***L'origine du cercle*** : retirée des œuvres, de l'accrochage, de
  `photos.json` et de `public/oeuvres/` ; la source reste dans `assets/`.
  Son adresse reste servie (page qui renvoie à la galerie, non indexée).
  Elle était le premier gros plan de la matière et l'œuvre d'arrivée de la
  visualisation : remplacée par *Horizon d'or* (bande de feuille d'or).
- **Ouverture sans œuvre** : la photo, son cadrage et le raccord avec le
  premier gros plan sont retirés (`cadrage.ts` ne garde que la caméra de
  face). Nouvelle chorégraphie (`intro.ts`, 3,5 s) : la tache de lumière
  parcourt les lettres gravées de gauche à droite, revient au centre et
  couvre le nom ; le titre HTML prend le relais à 2,75 s. Repli CSS : un
  masque en dégradé balaie le nom.
- Problèmes : lettres gravées 20 px au-dessus du titre HTML au relais
  (ligne de base du canvas), cône du faisceau démesuré à la fin
  (`BUGS_AND_FIXES.md`, n° 24 et 25). Captures dans le défilement : les
  vignettes voisines manquaient dans les captures pleine page (chargement
  différé), présentes une fois la page défilée : pas un défaut.
- Vérifié : voir `PROJECT_REVIEW.md`, « Retours du 18 décembre 2026 ».
- **Publication** (« Publier en ligne ») : avance rapide de `main`
  jusqu'à 8a7abc6, sans réécriture, phase 4 comprise ; déploiement GitHub
  Actions réussi. Vérifié en ligne à 1440 et 390 px : ouverture 3D sans
  œuvre, nom en Bodoni Moda, quatre séquences claires, index de
  15 œuvres, aucun « N° », page d'*Horizon d'or* sur mur clair, page
  L'artiste rédigée, adresse de *L'origine du cercle* renvoyée vers la
  galerie, aucune erreur ni requête en échec.

## 18 décembre 2026 — une police plus calme

Retour de l'utilisateur, sur une capture de la signature en grand
italique de la page L'artiste : « casse la tête la typo là ».

- Cause : Bodoni Moda est un didone ; en grand, ses déliés deviennent
  presque invisibles à côté des pleins, et l'italique accentue l'effet.
- Première planche (page privée et captures du vrai site) : Newsreader,
  EB Garamond, Bodoni réglé en taille optique « texte », Bodoni en ligne.
  Réponse : « aucune des deux » (Newsreader, EB Garamond) : elles
  restaient des italiques à empattements.
- Seconde planche, trois pistes droites sur les mêmes passages
  (ouverture, signature, notice) : Jost seule, Tenor Sans, Marcellus.
  Tenor Sans signalée à l'utilisateur avant son choix : elle a bien le
  caractère ’ mais le dessine droit. Choix de l'utilisateur : « la C »,
  **Marcellus**.
- Appliquée : Marcellus (fontsource 5.3.1, 14,5 Ko) pour titres, noms,
  signature et GALINE, toujours droite ; descriptions et extraits en Jost
  léger ; italique de Jost (30,7 Ko) embarquée pour les titres d'œuvres
  cités dans une phrase (`.titre-cite`) ; menu plein écran : rubrique en
  cours soulignée d'un filet champagne au lieu d'être en italique ; pied
  de page sans italique. Fichiers de Bodoni retirés : 72 Ko de polices au
  lieu de 127. Caractères du site tous présents dans les deux polices
  (hors U+202F et flèches, comme avant).
- Problèmes : l'approche de GALINE (0,12 em) était recopiée dans la
  texture 3D et dans l'animation du repli CSS ; elle n'est plus écrite
  que dans la feuille de style (0,22 em) et lue par les deux. Le titre de
  *Résonance* débordait de l'écran à 1024 px (déjà avec Bodoni) : colonne
  du cartel élargie à son plus long mot (`BUGS_AND_FIXES.md`, n° 26 à 28).
- Vérifié : voir `PROJECT_REVIEW.md`, « Police plus calme ».
- **Publication** (« la C », en réponse à « quelle police mettre en
  ligne ? ») : avance rapide de `main` jusqu'à 87b3a6b, sans réécriture ;
  déploiement GitHub Actions réussi. Vérifié en ligne à 1440 et 390 px :
  ouverture 3D, polices chargées (Marcellus, Jost romain et italique ;
  plus aucun fichier de Bodoni), signature droite, quatre séquences
  claires, index de 15 œuvres, page d'*Horizon d'or* sur mur clair,
  extraits de la page L'artiste, adresse de *L'origine du cercle*
  renvoyée vers la galerie, aucune erreur ni requête en échec.

## 18 décembre 2026 — un vrai projecteur

Retour de l'utilisateur sur l'ouverture : « fais un vrai effet de
projecteur la c'est cheap ».

- Diagnostic sur un banc d'essai (les vrais modules de la scène, rendus à
  des instants fixés) : le faisceau était un cylindre pâle à bord dur qui
  finissait sur le mur par une tache sombre arrondie ; la tache, un halo
  gaussien à 5 % d'ivoire ; le reflet du sol dessinait une courbe claire
  comme un horizon ; les lettres « gravées » étaient plates.
- Réécriture de `scene-3d.ts` : un seul shader plein écran qui suit chaque
  rayon de la caméra (voir `ARCHITECTURE.md`, « Le projecteur ») : ovale
  projeté sur le mur, bord net mais adouci, halo, éclairement en 1/d²,
  plâtre et lettres taillées en V sous la lumière rasante, brume intégrée
  dans le faisceau seulement, lampe qui chauffe en s'allumant.
- Itérations, sur captures : tache d'abord trop claire et uniforme, grain
  du plâtre comme du papier froissé (atténué, effacé quand il devient plus
  fin que les pixels) ; au repos, un rectangle de lumière qui cadrait le
  nom (projecteur à découpe), abandonné : il faisait une étiquette grise
  derrière le titre. Quatre ovales comparés ; retenu : large et doux, le
  bas éteint avant le sous-titre.
- Téléphone : la lampe s'allumait hors de l'écran ; le départ de la tache
  est limité à 80 % de la distance au bord.
- Repli CSS refait sur la même chorégraphie (`etatIntro` en em du titre) ;
  l'état final est aussi le rendu statique (mouvement réduit, sans
  JavaScript). Baisse automatique de résolution si l'appareil ne suit pas.
- Problèmes : la lumière CSS tombait sous le nom (case de grille d'un
  élément positionné), le LCP avait reculé (préparation de la scène trop
  lente) : `BUGS_AND_FIXES.md`, n° 29 à 32.
- Vérifié : voir `PROJECT_REVIEW.md`, « Projecteur de l'ouverture ».
- Montré à l'utilisateur en vidéo (images rendues une à une sur le banc
  d'essai : le conteneur n'a pas de GPU, une capture en temps réel
  aurait saccadé). Réponse : « ok geniale mets en ligne que je le vois
  vrmt ». Publié : avance rapide de `main` jusqu'à ef13718 ; vérifié en
  ligne.
- Même jour, deux retours pour la suite : « pour tout ce qui est
  animations dans le site je pense qu'on peut faire mieux, surtout pour
  les toiles en noir sur un fond où l'on voit bien les bords et les
  reliefs », puis l'inspiration : « La matière prend forme. La lumière lui
  donne vie. » (la signature du site).

## 19 décembre 2026 — la matière prend forme, la lumière lui donne vie

Demande de l'utilisateur : « pour tout ce qui est animations dans le site
je pense qu'on peut faire mieux, surtout pour les toiles en noir sur un
fond où l'on voit bien les bords et les reliefs » ; inspiration donnée :
la signature, « La matière prend forme. La lumière lui donne vie. »

- Relevé des animations existantes, sur captures à des instants fixés :
  dans la galerie, un voile de la couleur du mur s'effaçait en fondu ;
  sur la page d'une œuvre, un voile balayé et le fondu d'entrée de toute
  la page ; dans la visualisation d'ambiance, un fondu d'opacité ; les
  vignettes voisines à 85 % d'opacité. Sur un mur clair, chacun de ces
  fondus faisait passer les toiles noires par le gris : une lumière
  ajoutée, et des bords qui ne se lisaient qu'à la fin. Dans la matière,
  un cercle à bord net découpait le détail suivant, et les deux noms se
  superposaient pendant le changement.
- Un module commun, `components/oeuvre/lumiere.ts` (voir
  `ARCHITECTURE.md`, « Lumière des œuvres ») : l'œuvre est là, éteinte ;
  sur un mur clair, son ombre se forme sur le mur ; puis une lumière
  traverse sa surface (copie intacte de la photo découverte par un
  masque au bord doux) ; à la fin, la photo telle quelle. Employé par la
  galerie (chaque salle, une fois, à l'approche) et par la page d'une
  œuvre et la page L'artiste (lumière venue du côté où l'on avance).
- Matière : révélation par un masque au bord doux depuis la lumière ; le
  nom précédent s'efface avant que le suivant paraisse. Visualisation
  d'ambiance : l'œuvre accrochée paraît éteinte, son ombre se forme, puis
  la lumière monte sur elle (animation CSS). Sur mesure : le tondo doré
  arrive comme dans la galerie. Pages claires : fond du document en craie,
  plus de fondu d'ensemble sur la page d'une œuvre, Sur mesure et
  Architecture (seuls leurs textes montent), vignettes voisines assombries
  au lieu d'être transparentes.
- Itérations : la traversée, d'abord adoucie au départ et à l'arrivée, ne
  se voyait que 0,6 s ; elle va désormais à vitesse constante (2 s), du
  coin le plus proche de la source au plus éloigné. Les premières
  captures trompaient (l'horloge de Playwright continuait de tourner) :
  horloge arrêtée puis avancée par pas de 16 ms.
- Problèmes : la nouvelle règle de position touchait le calque de lumière
  de la matière (même nom d'attribut) ; la copie de lumière était comptée
  comme plus grand élément affiché ; le halo autour de l'œuvre élargissait
  la page sur téléphone : `BUGS_AND_FIXES.md`, n° 33 à 40.
- Vidéos (images rendues une à une, horloge arrêtée) de la galerie et des
  pages d'œuvres, au bureau et sur téléphone, montrées à l'utilisateur ;
  pas de retour à ce jour.
- Vérifié : voir `PROJECT_REVIEW.md`, « Lumière des œuvres ». Publié
  ensuite à la demande de l'utilisateur (7b878d6), vérifié en ligne ;
  sur téléphone : « ça marche très bien ».

## 19 décembre 2026 — « Qui suis-je ? » et une vraie salle

- Demande : galerie « qui manque d'innovation », contact « basique »,
  « L'artiste » à renommer « Qui suis-je ? », un site qui présente
  l'univers, le travail et la personne. Réponses à nos questions : texte
  provisoire accepté (« on remplacera une fois qu'on a les vraies
  réponses »), aucune image pour l'instant, domaine à confirmer avec
  l'artiste, galerie « la visite » et « le mur d'atelier » en maquette.
- « Qui suis-je ? » : page à la première personne (son histoire, la
  matière, la lumière, trois œuvres et les phrases de leurs fiches,
  comment naît une toile, sur mesure) ; texte marqué `provisoire` ;
  questionnaire de 35 questions pour l'artiste. Problème : la bande
  claire passait toute la page en craie (`BUGS_AND_FIXES.md`, n° 41).
- Maquette « visite au défilement » (toutes les œuvres sur un mur, la
  caméra de l'une à l'autre), puis, sur la demande « fais vraiment une
  pièce comme dans une galerie d'art », une **salle en 3D** :
  `components/galerie/salle/` (plan testé, rendu Three.js, composant).
  Salle de 9 × 14 m, murs de plâtre clair, sol ciré, rail et un
  projecteur par œuvre ; les photos sont des plaques à leur taille
  réelle, jamais éclairées par la salle. Toucher une œuvre : la caméra
  s'en approche de face, le cartel paraît ; molette, pincement ou
  boutons : zoom plafonné à la résolution de la photo.
- Itérations : une salle de 12 × 9 m ne montrait que le mur du fond
  depuis l'entrée (salle rendue plus profonde que large) ; reflets des
  toiles trop nets sur le sol (adoucis, flou croissant avec la
  distance) ; au retour par Échap, le focus rendu à l'œuvre retournait
  la caméra vers elle ; après « œuvre suivante » au clavier, le cartel
  remonté perdait le focus et Échap ne répondait plus (n° 42 et 43).
- Vérifié en rendu logiciel (bureau 1280 × 800, iPhone 13) : intro,
  approche, zoom, retour, clavier, mouvement réduit, repli sans WebGL,
  aucun débordement, aucune erreur. Publié à la demande de l'utilisateur
  pour le juger en ligne.
- Retenue par l'utilisateur (« Remplacer la galerie ») : la salle est la
  galerie de l'accueil, après l'ouverture et la matière. Préparée quand
  elle arrive à un écran de distance (Three.js et photos ne pèsent pas
  sur l'ouverture), allumée quand elle entre. L'ancienne galerie en
  salles devient son repli (sans WebGL, sans JavaScript), affiché par
  CSS. Le lien « ← Galerie » d'une page d'œuvre entre dans la salle face
  à l'œuvre (`?oeuvre=`) ; `/maquette/galerie/` renvoie à `/#galerie`.
  Points de vigilance : la salle et son repli sont tous deux dans la
  page, l'identifiant `galerie` ne reste que sur la salle (sans quoi
  l'ancre et la navigation viseraient deux sections) ; l'abandon de la
  3D (pas de WebGL) se décide dans le rappel de l'observateur, pas au
  montage (règle des effets de React) ; quand le repli paraît après
  coup, un `resize` est émis pour que ScrollTrigger reprenne ses mesures
  (l'éclairage des salles du repli en dépend).

## 19 décembre 2026 — « Écrire à Galine » et un site plus léger

- Maquette du contact (« Maquette contact ») : `/maquette/contact/`, hors
  navigation. La demande s'écrit comme une lettre sur une feuille
  claire : « Bonjour Galine, je vous écris pour… » (l'objet en mots à
  choisir), l'œuvre choisie sur une frise de vignettes, le message sur
  des lignes, l'adresse de réponse, la signature. À côté, un mur : la
  porte de 2,04 m au trait, l'œuvre choisie à l'échelle, arrivée par la
  lumière des œuvres (mur clair pour les toiles sombres), ou, pour un
  sur-mesure, la toile aux dimensions saisies en pointillés. La page
  Contact actuelle reste en place.
- Ce que le formulaire et la maquette partagent est sorti de
  `Formulaire.tsx` dans `envoi.ts` (comportement du formulaire
  inchangé) ; la lettre et le mur sont des fonctions pures testées
  (`lettre.ts`, 7 tests).
- Problèmes : vignette qui ne se choisissait pas au clic, feuille de
  1503 px sur téléphone, œuvre posée hors du mur, confirmation d'envoi
  cachée sous la navigation et œuvre éteinte à nouveau
  (`BUGS_AND_FIXES.md`, n° 44 à 47).
- Retour de l'utilisateur pendant ce travail : « enlève les boutons du
  site tout en bas », « ça fait trop bouffi, trop gros, pas aéré, trop
  rempli d'infos ; faut que n'importe qui puisse l'utiliser ». Mesures
  avant de toucher à quoi que ce soit (nombre de mots et tailles de
  texte de chaque page) : « Qui suis-je ? » faisait 557 mots sur
  7 écrans au bureau (12 sur téléphone), les titres montaient à 77 px,
  la grande signature à 154 px.
- Pied de page réduit à une ligne (nom, téléphone, Instagram), sans liens
  vers les rubriques. Titres de page ramenés à 2–2,75 rem, sous-titres à
  1,5–2 rem. Textes retirés : liste des publics et « Les repères » (Sur
  mesure), « Mes matières », « Comment naît une toile », ligne Instagram
  et grande signature (Qui suis-je ?), présentation et composition
  (cartel de la salle, page d'œuvre), ligne des matériaux (matière),
  légende longue (visualisation), aide clavier (page d'œuvre). Les
  textes de `content/` sont gardés ; la liste est dans
  `KNOWN_LIMITATIONS.md`.
- Après : 367 mots et 4,8 écrans pour « Qui suis-je ? », 122 mots pour
  Sur mesure (223), 123 pour la visualisation (196), 94 pour une page
  d'œuvre (116) ; plus grand texte hors ouverture : 41 px (noms de la matière).
- Au passage, espaces ordinaires devant « : » (un deux-points se
  retrouvait en début de ligne, n° 48) remplacés par des espaces
  insécables.

## 19 décembre 2026 — nom et icône de l'onglet

- Demande, avant la mise en ligne : « une photo ou un logo pour le site
  dans la barre de recherche », et le nom « juste Galine Art ».
- Onglet : « Galine Art » sur l'accueil (« Galine Art Concept · Galine »
  avant), « Contact · Galine Art » ailleurs, pour qu'on reconnaisse
  encore la page ; même nom pour le partage (`og:site_name`), le nom
  d'application et, sur l'accueil, la déclaration aux moteurs de
  recherche (schema.org `WebSite`). La navigation garde le nom complet.
- Icône : cinq tondos et un monogramme « G » en Marcellus comparés dans
  de fausses barres d'onglets, claire et sombre. Les tondos noirs
  disparaissent sur fond sombre ; le monogramme est net mais générique.
  Retenu : *Tondo doré aux arcs striés*, lisible sur les deux fonds et
  tiré d'une œuvre. La photo détourée est seulement réduite (32, 192 et
  180 px, cette dernière sur le noir du site pour l'iPhone) par
  `npm run icones`.
- Vérifié sur un export construit avec le chemin `/GalineArt` : liens
  des icônes préfixés, trois icônes servies (200, image/png), titres
  des pages, aucune erreur.

## 19 décembre 2026 — la lettre devient le Contact, monogramme « Ga »

- « Remplace la page contact par la maquette » : `/contact/` est la
  lettre « Écrire à Galine » ; l'ancien formulaire (`Formulaire.tsx` et
  ses styles `.contact`, `.formulaire-`) est retiré ; le champ piège
  passe en `.lettre-piege` ; `/maquette/contact/` renvoie à `/contact/`.
  Les liens « Demander une information sur cette œuvre » et ceux de Sur
  mesure pré-remplissent la lettre comme ils pré-remplissaient le
  formulaire (`?objet=&oeuvre=`).
- « Mets le logo monogramme avec un grand G et un petit a » : les
  contours du G et du a sont tirés de Marcellus (fontTools), posés dans un
  SVG de 128 unités (a à la moitié du G, même ligne de base, ivoire sur
  nuit, coins arrondis). Quatre proportions comparées dans de fausses
  barres d'onglets : un a plus petit que la moitié devient une tache à
  16 px. `npm run icones` rend le SVG en PNG (carré plein pour l'iPhone,
  qui arrondit lui-même).
- « Enlève Martine Galhaut — Galine et mets juste Galine Art » (pied de
  page), puis « on utilise Martine Galhaut que dans Qui suis-je ? » : le
  pied de page affiche « Galine Art » ; le sous-titre de l'ouverture
  devient « Œuvres originales et créations texturées. ». Le nom reste
  dans la description pour les moteurs de recherche (invisible), pour
  qu'on trouve le site en cherchant l'artiste.

## 19 décembre 2026 — de l'ouverture à la galerie, sans la matière

- « Quand on scrolle dans l'accueil, enlève les matières et mets juste la
  salle de présentation de la galerie […] on scrolle vers le bas et on
  arrive sur la galerie, avec un effet, un fade, une animation propre » :
  la scène « La matière » (`components/scenes/matiere/`, son bloc de
  globals.css) est retirée. `content/matiere.ts` reste pour le gros plan
  d'*Horizon d'or* de « Qui suis-je ? ».
- L'entrée ne dure plus que 1,9 écran : 0,9 écran de passage (le texte
  s'efface, la caméra s'avance, la salle s'éteint au noir), puis la scène
  fixe remonte et la salle d'exposition arrive par le bas, encore
  sombre.
- Un geste suffit : quand le défilement s'arrête entre le haut de
  l'accueil et le haut de la salle, la page glisse (GSAP ScrollToPlugin)
  vers la galerie si l'on descendait, vers l'ouverture sinon ; un geste
  l'interrompt. Le lien « Entrer dans la galerie » (auparavant
  « Approcher la matière ») lance le même glissé. Le passage étant lié au
  défilement, le fondu se joue pendant le glissé, sans seconde animation
  à synchroniser.
- La salle se prépare toujours une hauteur d'écran avant d'arriver, ce
  qui, avec une entrée plus courte, tombe dès le haut de la page : elle
  attend donc la fin de l'intro (`galine:intro-finie`) pour ne pas
  saccader l'animation du nom. Elle s'allume à 90 % de l'écran (au lieu
  de 35 %), c'est-à-dire à la fin du glissé ; son titre
  et son aide paraissent ensuite en fondu (`data-allumee`).
- Point vérifié en chemin : en rendu logiciel, « Page suivante » et
  l'espace ne font pas défiler l'accueil (le défilement doux n'avance
  pas, le processeur graphique simulé étant saturé) ; le site publié fait
  de même dans ces conditions. Avec `--disable-smooth-scrolling`, ou
  sans WebGL, la touche fait défiler et le glissé mène à la galerie :
  pas un défaut du site.

## 19 décembre 2026 — « Galine Art » dans la navigation

- « Enlève juste ça, Galine Art Concept, et mets Galine Art à la place »
  (le lien vers l'accueil, en haut à gauche) : la navigation et l'en-tête
  du menu sur téléphone affichent `site.nomCourt`, comme l'onglet et le
  pied de page. Le nom complet reste en nom alternatif pour les moteurs
  de recherche (schema.org, accueil) et dans une phrase du texte
  provisoire de « Qui suis-je ? », que la demande ne visait pas.

## 20 décembre 2026 — la galerie sur téléphone

- Demande : « La version mobile pour la galerie, c'est une grosse
  galère : il faut qu'elle soit fixe sur l'écran pour qu'on puisse être
  libre de bouger sans avoir à scroller vers le haut ou vers le bas ; les
  cartes des explications des toiles sont beaucoup trop grandes, ça cache
  presque tout ; uniquement la version mobile. »
- Cause : la scène était en `touch-action: pan-y` ; tout glissé vertical
  faisait défiler la page (et, une fois sorti de la salle, pouvait
  ramener à l'ouverture). Le cartel, pensé pour le bureau, occupait 312
  px sur 664 sur un iPhone 13 (47 % de l'écran) ; l'œuvre était calée en
  haut (zone fixe de 44 % de la hauteur).
- Salle fixe : l'observateur d'entrée pose `data-fixe` quand la salle
  est entière à l'écran (99 %) ; au toucher seulement (`pointer:
  coarse`), elle passe alors en `touch-action: pinch-zoom` : les glissés
  vont à la salle (le gestionnaire tournait déjà le regard dans les deux
  axes), le pincement reste au navigateur (zoom de la page, pour
  l'accessibilité). Pour sortir sans geste de défilement : un lien
  « Index des œuvres ↓ » sous le titre (montré seulement au toucher) et
  la navigation. Le titre et ce lien sont inertes quand on est devant
  une œuvre.
- Remontée depuis l'index (cas prévu à la lecture du code, puisque
  l'index devient la sortie) : si l'élan du défilement dépasse le haut
  de la salle et s'arrête dans le passage, le glissé, lisant « vers le
  haut », ramenait à l'ouverture. Il compare maintenant au point
  d'arrêt précédent : parti d'en dessous de la salle, on y revient
  (vérifié : page posée 250 px au-dessus de la salle depuis l'index →
  retour à la salle).
- Cartel : sous 900 px (et en dehors du paysage large), titre et
  dimensions sur une ligne avec un bouton × (« Revenir dans la salle »),
  puis zoom, voisines et « Voir l'œuvre → » sur une ligne ; la
  description, la mention et l'aide au zoom restent au bureau
  (`useSyncExternalStore` sur la même requête que le rendu, pour éviter
  un état posé dans un effet). 130 px au lieu de 312 ; l'œuvre se centre
  dans l'espace qui reste. Téléphone à l'horizontale : cartel de 18 rem
  en bas à gauche, l'œuvre à sa droite.
- Les mises en page se lisent sur `matchMedia` (mêmes requêtes que la
  feuille de style) au lieu de `W >= 900 && W > H`, pour que le cadrage
  de la 3D et la place du cartel ne se contredisent pas.
- Rien ne change à la souris : la règle de toucher et le lien sont dans
  `@media (pointer: coarse)` ; au bureau, la molette fait toujours
  défiler la page et le cartel garde son contenu.
