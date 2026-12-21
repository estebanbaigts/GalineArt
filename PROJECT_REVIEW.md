# Revue du projet

État au 18 décembre 2026, brief « Refonte complète de l'expérience
digitale ». Cette revue dit ce qui est fait, ce qui ne l'est pas, ce qui a
été mesuré et ce qui reste fragile. Elle ne remplace pas la validation de
l'utilisateur et de l'artiste.

## Où en est-on

| Phase du brief | État |
|---|---|
| 1. Audit | fait : `docs/audit-16-fiches.md` (16 fiches, 22 images comparées aux sources) |
| 2. Conception | fait : `ART_DIRECTION.md`, `ARCHITECTURE.md` |
| 3. Prototype | fait, **validé** le 12 décembre 2026 (police changée : Instrument, puis Bodoni Moda + Jost le 18, puis Marcellus + Jost le même jour) |
| 4. Développement complet | développé le 12 décembre 2026 ; retours de l'utilisateur traités le 18 (voir plus bas), **en attente de son avis** (`ROADMAP.md`) |
| 5. Validation | non commencée ; contrôles de la phase 4 ci-dessous |

Les données des 16 fiches (titres, prix, diptyques, coordonnées) sont
intégrées dans tout le site existant, pas seulement dans le prototype.

## Les six scènes

| Scène | État | Commentaire |
|---|---|---|
| 01 L'entrée | revue le 18 décembre (projecteur) | aucune œuvre : un projecteur s'allume, sa tache parcourt GALINE taillé dans le plâtre, lettre après lettre, puis s'ouvre en ovale ; faisceau visible dans la brume ; la caméra pivote, le titre HTML prend le relais au pixel près ; repli CSS (même chorégraphie) et rendu statique (état final) |
| 02 La matière | prototype | quatre gros plans réels (× 2 au plus), lumière au pointeur, plan de situation, révélation circulaire |
| 03 Les œuvres | enrichie (phase 4, revue le 18) | 15 œuvres à l'échelle (*L'origine du cercle*, vendue, retirée), diptyques ; murs clairs pour les 10 toiles sombres (règle mesurée), en quatre séquences ; numéros seulement dans l'index ; pages d'œuvre avec prix et mentions des fiches, lumière qui entre du côté où l'on avance. Non faits : salle « diptyque » à deux toiles séparées, comparaison de détails |
| 04 L'art dans l'architecture | **visualisation d'ambiance** (phase 4) | aucune photo d'intérieur fournie : pièce dessinée, œuvre réelle à l'échelle près d'une porte de 2,04 m, mur de la couleur choisie ; « non contractuelle » sur l'image, la légende et l'en-tête |
| 05 L'artiste | construite le 18 décembre | son travail, la signature, trois phrases citées des fiches, les matières, le sur-mesure ; tout vient des fiches ; biographie et portrait absents (non fournis) |
| 06 Le sur-mesure | enrichie (phase 4) | texte exact des fiches ; entrée par public vers le formulaire pré-rempli ; diptyques dessinés à deux toiles ; lien vers la visualisation ; formulaire en mode « fermé » faute d'adresse |

## Respect des contraintes

- **Rien d'inventé** : chaque texte publié vient d'une fiche ou d'une
  décision de l'utilisateur. Les quatre nouvelles œuvres sans description
  n'en ont pas sur le site. Les noms des gros plans de la matière sont
  vérifiés contre les champs des fiches par un test
  (`content/matiere.test.ts`) ; les citations de la page L'artiste aussi,
  mot pour mot (`content/artiste.test.ts`).
- **Photographies** : aucune retouche, aucun étirement, aucune image
  générée, aucun relief simulé. Dans la lumière, les pixels sont rendus
  tels quels (3D : facteur 1 sans conversion de couleur ; CSS : voile
  transparent au centre). Les écarts de proportion des photos sont
  mesurés et signalés, pas corrigés.
- **Échelle** : gros plans plafonnés à 2 pixels d'écran par pixel de
  photo ; diptyques (225 à 234 px par toile) plafonnés à 1,5 × dans la
  galerie.
- **Git** : identité du propriétaire en configuration locale, aucune
  réécriture d'historique, aucun force push, aucune fusion dans `main`.

## Résultats mesurés

Conditions : export statique servi en local avec compression gzip (comme
GitHub Pages), Chromium sans interface, **WebGL en rendu logiciel**
(SwiftShader, pas de carte graphique). Bureau : 1440 × 900, sans bridage.
Mobile : 390 × 844, processeur ralenti × 4, ~1 Mo/s, 150 ms de latence
(mêmes conditions que `docs/audit-phase-2.md`). Plusieurs passages : les
valeurs données sont les extrêmes observés.

| Accueil | Bureau | Mobile bridé |
|---|---|---|
| Premier affichage (FCP) | 0,10 à 0,11 s | 0,76 à 0,79 s |
| Plus grand élément (LCP) | 1,4 à 2,0 s | 3,4 à 3,6 s |
| Élément retenu | le nom GALINE | le nom GALINE |
| Décalages de mise en page (CLS) | 0 | 0 |
| Rendu de l'ouverture | 3D | 3D (Three.js prêt vers 2,1 s) |
| Chargé au premier affichage | ≈ 0,9 Mo | ≈ 0,75 Mo |

- Three.js : 183 Ko compressés, chargé à la demande. Les trois gros plans
  suivants (≈ 1,2 Mo) arrivent après l'intro, en priorité basse.
- **LCP en recul** par rapport à « La cimaise » validée (0,65 s sur mobile
  bridé, où la photo s'affichait tout de suite) : l'ouverture commence
  désormais dans le noir et le nom n'apparaît qu'avec la lumière (0,9 s
  après le départ de l'intro, qui attend le JavaScript). Sur mobile bridé,
  3,4 à 3,6 s dépasse le seuil « bon » de Google (2,5 s). C'est la
  contrepartie de la mise en scène ; leviers possibles si l'utilisateur le
  souhaite : faire paraître le nom plus tôt, ou lancer l'intro sans
  attendre la 3D.
- Images par seconde pendant le défilement : 12 à 13 en rendu logiciel. Ce
  chiffre ne dit rien d'un appareil réel (aucune carte graphique) ; il
  montre seulement que la boucle ne se bloque pas.
- Accessibilité (axe-core) : aucune violation sur l'accueil, *Résonance*,
  Contact et Sur mesure, au bureau comme sur mobile.
- Console : aucune erreur, aucune requête en échec sur ces pages.
- Clavier, accueil : 14 arrêts de tabulation avant la galerie (navigation,
  cartel, invitation, quatre détails de la matière, sortie), dans l'ordre,
  tous amenés à l'écran, contour de focus visible.
- Mise en page de l'ouverture : tient dans l'écran de 360 × 640 à
  1920 × 1080 (sept tailles contrôlées, dont tablette et téléphone à
  l'horizontale).
- Rendus vérifiés en captures : 3D, sans WebGL (CSS), mouvement réduit et
  sans JavaScript (statiques, quatre gros plans chargés et lisibles).
- `npm test` : 20 tests (formulaire, Worker, matières, cadrages, scène
  Matière fidèle aux fiches) ; lint et types sans erreur ; build de
  25 pages.

## Points faibles et risques

1. **Résolution des photos.** C'est la limite qui pèse le plus sur
   l'expérience : la scène « La matière » et l'exploration plein écran
   promettent la surface des œuvres, et les photos actuelles (830 à
   1150 px, 225 px par toile pour les diptyques) ne la donnent qu'à
   moitié. Les originaux passeront sans changement de code.
2. **LCP de l'accueil après le 18 décembre.** Le nom est désormais le
   seul contenu de l'ouverture et n'apparaît qu'à la fin de l'animation
   demandée : 3,1 s au bureau, 4,8 s sur mobile bridé (seuil « bon » de
   Google : 2,5 s). Les visiteurs voient la lumière passer sur les lettres
   dès le départ (dans le canvas, que la mesure ne compte pas). Leviers
   si l'utilisateur le souhaite : raccourcir l'intro, ou faire paraître le
   titre HTML plus tôt.
3. **Défilement de l'accueil.** La scène fixe demande environ 3,5 écrans
   de défilement avant la galerie. C'est le prix de l'immersion ; si
   l'utilisateur la trouve longue, on peut passer à trois détails ou
   raccourcir chaque étape (deux constantes dans `Entree.tsx`).
4. **Performance réelle inconnue.** Les mesures ont été faites dans
   Chromium sans carte graphique (rendu logiciel) : elles disent que le
   code ne bloque pas, pas comment la 3D se comporte sur un téléphone
   d'entrée de gamme. À vérifier sur appareils réels avant publication.
5. **Données à confirmer** : affichage des prix, version noir et blanc de
   *Soleil noir*, toiles des diptyques (`docs/audit-16-fiches.md`, § 7).
6. **Scène 04 sans photo réelle** et **page L'artiste sans biographie ni
   portrait** : elles dépendent de contenus que seule l'artiste peut
   fournir. La
   visualisation d'ambiance est honnête (libellée, mesures affichées) mais
   reste un dessin ; une photo d'œuvre installée la vaudrait mieux.

## Validation

- 12 décembre 2026 : prototype publié à la demande de l'utilisateur, puis
  **validé** (ouverture, passage, scène « La matière »), avec une demande :
  une autre police. Trois propositions (Instrument, Syne, Archivo) ;
  **Instrument Serif et Instrument Sans** retenues et publiées.
- Après le changement de police (un passage, mêmes conditions) : LCP
  1,4 s au bureau, 3,0 s sur mobile bridé ; CLS 0 ; axe sans violation sur
  les quatre pages ; aucune erreur console.
- Reste à confirmer : l'affichage des prix (notice de chaque œuvre, jamais
  dans la galerie), le téléphone, *Soleil noir*, les diptyques.

## Phase 4 — contrôles (12 décembre 2026)

Mêmes conditions que plus haut (un ou deux passages).

- Lint et types sans erreur ; `npm test` : 29 tests (dont la pièce de la
  visualisation : chaque œuvre tient sur le mur sans toucher la porte,
  proportions de la photo, couleurs reçues dans l'adresse ; et
  l'accrochage de la galerie) ; build de 26 pages.
- Accueil (deux passages) : LCP 1,3 à 1,4 s au bureau, 2,9 s sur mobile
  bridé ; CLS 0 ; rendu 3D dans les deux cas. À 6 s, 2,0 Mo chargés au bureau, dont 1,1 Mo de
  gros plans de la matière demandés en arrière-plan après l'intro
  (comportement de la phase 3, inchangé) ; 0,9 Mo sur mobile bridé.
- `/architecture/` : 0,4 Mo ; LCP 0,9 à 1,1 s sur mobile bridé (la photo
  de l'œuvre), CLS 0.
- axe-core : aucune violation sur l'accueil, *Résonance*, Contact, Sur
  mesure et L'art dans l'architecture, au bureau comme sur mobile.
- Console : aucune erreur ni requête en échec, sur toutes les rubriques
  (1440 et 390 px), aucun débordement horizontal.
- Visualisation : rendue de 390 à 1440 px, murs clairs et sombres, avec la
  parallaxe à gauche et à droite ; clavier complet (précédente, liste,
  suivante, deux liens, pastilles parcourues aux flèches, sélecteur de
  couleur), adresse mise à jour ; mouvement réduit : ni parallaxe ni
  fondu ; sans JavaScript : l'œuvre d'arrivée et la pièce s'affichent, les
  réglages sont masqués.
- Sous le chemin `/GalineArt` (comme GitHub Pages) : images et adresse de
  la visualisation correctes, aucune erreur.
- Galerie : séquence claire contrôlée en six arrêts (bureau et
  téléphone) ; navigation en clair au-dessus. Passage entre voisines :
  lumière par la droite (lien « suivante »), par la gauche (flèche
  gauche), sans bord parasite.

## Retours du 18 décembre 2026 — contrôles

Six demandes de l'utilisateur : murs clairs pour les toiles noires,
nouvelle police, numéros retirés sauf dans l'index, page L'artiste
rédigée, *L'origine du cercle* retirée (vendue), ouverture sans œuvre.
Mêmes conditions de mesure que plus haut (un passage).

- Lint et types sans erreur ; `npm test` : 27 tests, 8 fichiers (les tests
  des cadrages de l'œuvre de l'ouverture sont partis avec elle ; ajoutés :
  murs clairs mesurés sur les photos, citations de la page L'artiste) ;
  build de 26 pages (dont la page de redirection de l'œuvre retirée).
- Accueil : LCP 3,1 s au bureau, 4,8 s sur mobile bridé (élément : le nom
  GALINE, qui paraît à la fin de l'intro) ; FCP 0,07 s et 0,61 s ; CLS 0 ;
  rendu 3D dans les deux cas. 2,0 Mo chargés au bureau à 6 s, 0,9 Mo sur
  mobile bridé.
- axe-core : aucune violation sur l'accueil, *Résonance*, *Éclat*,
  L'artiste, Contact, Sur mesure, L'art dans l'architecture, au bureau
  comme sur mobile ; console sans erreur.
- Clavier, accueil : navigation, « Approcher la matière », quatre détails,
  sortie, dans l'ordre, tous à l'écran, contour visible.
- Mouvement réduit et sans JavaScript : nom, signature et sous-titre
  visibles d'emblée, quatre gros plans chargés.
- Ouverture 3D : lettres révélées une à une, relais vers le titre HTML
  aligné (écart mesuré ≤ 1 px à 1440 et 390 px), passage jusqu'au premier
  détail.
- Murs clairs : pages d'œuvre (*Horizon d'or*, *Soleil noir*), quatre
  séquences de la galerie, exploration plein écran (*Nuit sombre*),
  navigation en clair au-dessus ; captures à 1440 et 390 px.
- Navigation : six rubriques sur une ligne à 1024 px avec la nouvelle
  police ; aucun débordement horizontal (1440 et 390 px).
- Sous le chemin `/GalineArt` : polices et images chargées, l'adresse de
  *L'origine du cercle* mène à `/GalineArt/#galerie`, aucune erreur.

## Police plus calme (18 décembre 2026) — contrôles

Marcellus + Jost à la place de Bodoni Moda + Jost (choix de
l'utilisateur). Mêmes conditions de mesure que plus haut (un passage).

- Lint et types sans erreur ; `npm test` : 27 tests, 8 fichiers ; build
  de 26 pages.
- Accueil : LCP 3,0 s au bureau, 4,7 s sur mobile bridé (élément : le nom
  GALINE, à la fin de l'intro, comme avant) ; FCP 0,07 s et 0,56 s ;
  CLS 0 ; rendu 3D dans les deux cas.
- axe-core : aucune violation sur les sept pages contrôlées plus haut, au
  bureau comme sur mobile ; console sans erreur.
- Ouverture 3D : lettres gravées alignées sur le titre HTML au relais
  (1440 et 390 px, comparaison des captures). Repli CSS (WebGL coupé) :
  l'approche finit à 0,220 em, la valeur de la feuille de style.
- Débordements : aucun sur huit pages (accueil, trois pages d'œuvre,
  L'artiste, Sur mesure, Architecture, Contact) à 320, 360, 390, 768,
  1024 et 1440 px, après correction du cartel de *Résonance* (1024 px).
- Captures relues : accueil, L'artiste, page et notice d'*Horizon d'or*,
  galerie et index, matière (« Détail de *Nuit sombre* » en italique de
  Jost), Sur mesure, pied de page, menu plein écran sur mobile.
- Clavier, mouvement réduit, sans JavaScript : comme avant.
- Sous le chemin `/GalineArt` : les trois polices et les images
  chargées, redirections correctes, aucune erreur.

## Projecteur de l'ouverture (18 décembre 2026) — contrôles

Demande : « fais un vrai effet de projecteur la c'est cheap ». Mêmes
conditions de mesure que plus haut (Chromium headless, WebGL logiciel).

- Lint et types sans erreur ; `npm test` : 27 tests, 8 fichiers ; build
  de 26 pages.
- Banc d'essai (les vrais modules `scene-3d.ts` et `intro.ts`, images à
  des instants fixés) : séquences à 1440 × 900 et 390 × 844, relues.
- Relais : boîtes des lettres taillées (différence entre le mur gravé et
  le mur lisse) et du titre HTML mesurées sur les pixels : écart de 1 px
  au plus à 1440 px, et de 1 pixel d'écran au plus à 390 px (densité 2).
- Contrastes au repos, mesurés sur les captures : sous-titre gris 5,5:1
  (fond inchangé sous lui, en 3D comme en CSS) ; nom ivoire 7,8:1 au
  moins sur la partie la plus claire de la tache.
- Repli CSS (WebGL coupé), images à des instants fixés (horloge de
  Playwright) : la tache parcourt le nom, seule la partie éclairée est
  visible, l'ovale final reprend les valeurs de la feuille de style
  (masque retiré, approche 0,220 em) ; profil comparé à la 3D sur une
  verticale et une horizontale du nom. Aucune erreur.
- Mouvement réduit et sans JavaScript : lumière, nom et textes à
  l'opacité 1 dès 0,3 s ; l'état final (ovale et faisceau) est posé.
- Site réel en 3D, 1440 et 390 px : intro, repos, passage, matière ; aucune
  erreur dans la console.
- Accueil : LCP 3,5 s au bureau, 5,0 s sur mobile bridé (le nom, à la fin
  de l'intro ; 5,6 s avant d'accélérer la préparation de la scène) ;
  FCP 0,12 s et 0,54 s ; CLS 0 ; rendu 3D dans les deux cas. En rendu
  logiciel, une image du nouveau shader prend 200 à 400 ms : la peinture
  du titre en est retardée, ce qui pèse sur ces chiffres.
- axe-core : aucune violation sur les sept pages, au bureau et sur
  mobile.
- Débordements : aucun sur huit pages, de 320 à 1440 px. Ordre du clavier
  inchangé.
- Non fait : mesure sur un appareil réel ; build sous `/GalineArt` (aucun
  chemin nouveau).
- En ligne, après publication (ef13718, déploiement réussi) : le shader
  servi est le nouveau ; 3D à 1440 et 390 px, repli CSS (WebGL coupé),
  mouvement réduit ; au repos, nom à l'opacité 1 sans masque ; aucune
  erreur ni requête en échec.

## Lumière des œuvres (19 décembre 2026) — contrôles

- `npm run lint`, `npm run typecheck`, `npm test` (9 fichiers, 32 tests,
  dont `lumiere.test.ts`) et `npm run build` : sans erreur.
- Porteur = photo, au pixel près, à 1440 × 900, 1024 × 768, 390 × 844 et
  844 × 390 : huit pages d'œuvres (rectangles, tondo, diptyques), la page
  L'artiste, Sur mesure et toute la galerie.
- États, vérifiés dans le DOM : en mouvement réduit et sans JavaScript,
  photos sans filtre, sans masque ni copie, halos visibles ; ombre sur
  les 11 œuvres des murs clairs de la galerie, aucune sur les 4 des murs
  sombres ; Sur mesure de même (ombre, pas d'échelle, fondu de page
  absent). Après l'animation : le même état, `data-eclaire` sur les 15.
- Captures à des instants fixés (horloge de Playwright arrêtée, avancée
  par pas de 16 ms), relues : *Nuit sombre* (silhouette, ombre qui se
  forme, lumière d'en haut à gauche, photo intacte) ; un tondo atteint
  par « œuvre suivante » (lumière par la droite) ; *Résonance* (deux
  toiles, deux ombres) ; salles de la galerie (*Feu d'intérieur*, le duo
  des tondos, *Éclat* sur mur sombre) ; matière au bureau et sur
  téléphone (bord doux, jamais deux noms à la fois) ; visualisation
  d'ambiance (œuvre éteinte avec son ombre, puis éclairée) ; entrée sur
  Sur mesure (fond craie dès la première image, aucun gris), puis le
  tondo doré (éteint, ombre, lumière). Chargement d'Architecture avec
  *Nuit sombre*, animations CSS figées par l'API Web Animations à 0, 300,
  600, 900 et 1200 ms : la pièce et l'œuvre éteinte d'emblée, le titre qui
  monte, l'œuvre éclairée à 1,2 s. Aucune erreur dans la console.
- Mesures comparées à la version publiée (même serveur local compressé,
  Chromium headless, rendu logiciel ; mobile : 390 × 844, réseau et
  processeur bridés) :
  - LCP des pages d'œuvres : 0,05 à 0,16 s au bureau (avant : 0,09 à
    0,14 s), 0,47 à 0,82 s sur mobile (avant : 0,58 à 0,83 s) ; l'élément
    est la photo. Page L'artiste au bureau : 0,10 s, ou 0,29 s dans un
    passage sur trois, où la copie de lumière est comptée ;
  - CLS : 0 partout ;
  - images par seconde pendant l'arrivée : 58 à 60 dans les derniers
    passages (deux passages complets, puis trois par page sur *Nuit
    sombre* et le tondo noir) ; les deux premiers passages, juste après
    une compilation, ont donné 35 à 50 au bureau sur les pages à mur
    clair, chiffres non reproduits depuis. Version publiée : 58 à 60 ;
  - axe-core : aucune violation (cinq pages touchées par la lumière, et
    les sept pages habituelles, au bureau et sur mobile) ;
  - ordre du clavier (14 premiers arrêts) : identique à la version
    publiée sur cinq pages, au bureau et sur mobile ; sur Sur mesure et
    Architecture (18 premiers arrêts), identique au site en ligne ;
  - LCP de Sur mesure : la photo, 0,08 s au bureau ; au téléphone et sur
    Architecture, le titre qui monte (0,8 s au bureau, 1,2 s sur mobile).
    La version publiée ne comptait que de petits éléments (son fondu de
    page peignait d'abord le contenu transparent) ;
  - accueil : LCP 3,5 s au bureau, 5,0 s sur mobile (le nom, à la fin de
    l'intro), inchangé.
- Scène « La matière » : calque de lumière de 835 × 720 px, comme dans la
  version publiée (0 px de haut dans une version intermédiaire,
  `BUGS_AND_FIXES.md`, n° 38).
- Débordements : aucun sur dix pages, de 320 à 1920 px, mobile émulé sous
  600 px (une version intermédiaire élargissait trois pages au téléphone,
  n° 40) ; scène fixe de l'accueil toujours collée en haut de l'écran
  pendant le défilement, au bureau et au téléphone.
- Non fait : mesure sur un appareil réel ; vérification en ligne (non
  publié).

## Salle d'exposition (maquette, 19 décembre 2026)

Vérifié sur l'export statique servi compressé, Chromium en rendu logiciel
(SwiftShader), horloge de Playwright avancée pas à pas :

- bureau 1280 × 800 et iPhone 13 : salle rendue en 3D, quinze œuvres
  accrochées, intro (les projecteurs s'allument, la lumière traverse les
  toiles), approche de *Boule de feu* puis de *Nuit sombre*, zoom à la
  molette (bureau) et aux boutons (téléphone) jusqu'à un pixel de photo
  par pixel d'écran, retour dans la salle ;
- clavier : Tab jusqu'à une œuvre (la caméra se tourne vers elle, titre
  et contour visibles), Entrée (approche, focus sur le titre du cartel),
  flèche droite (œuvre suivante), Échap (retour, focus rendu à l'œuvre) ;
- mouvement réduit : tout est allumé d'emblée, sans trajet ;
- sans WebGL : `data-rendu="aucun"`, liste des quinze œuvres ;
- aucune erreur de page, aucun débordement horizontal (1280 / 1280,
  390 / 390) ; lint, types, 36 tests, build.

Non vérifié : images par seconde sur un vrai processeur graphique
(ordinateur, téléphone), Safari et Firefox, lecteur d'écran.

## La salle devient la galerie de l'accueil (19 décembre 2026)

Vérifié sur l'export statique servi compressé, même méthode :

- en haut de l'accueil, la salle n'est pas préparée (`data-rendu`
  « attente » : ni Three.js ni photos demandés) ; un seul `#galerie` ;
  le repli est masqué ;
- en descendant jusqu'à elle : rendu 3D, rubrique « Galerie » marquée
  dans la navigation, huit œuvres dans le champ depuis l'entrée ;
  approche d'une œuvre : la salle se cale en haut de l'écran ;
- depuis `/oeuvres/nuit-sombre/`, le lien « ← Galerie » mène à
  `/?oeuvre=nuit-sombre#galerie` : la salle en haut de l'écran, face à
  *Nuit sombre* ;
- `/maquette/galerie/` renvoie à `/#galerie` ;
- sans JavaScript : la scène est masquée, la galerie en salles (treize
  salles) s'affiche ; sans WebGL : `data-rendu` « aucun », même repli ;
- iPhone 13 : aucun débordement horizontal (390 / 390) ; aucune erreur
  de page ; lint, types, 36 tests, build.

Non vérifié : les mêmes points que la salle (processeur graphique réel,
Safari, Firefox, lecteur d'écran).

## « Écrire à Galine » et site allégé (19 décembre 2026) — contrôles

Export statique servi compressé, Chromium (rendu logiciel), bureau
1280 × 800 et iPhone 13 :

- maquette du contact, mode fermé (celui du site publié) : rubrique
  « Contact » marquée ; envoi à vide : focus sur le message, erreur
  « Écrivez au moins 10 caractères. » ; mur décrit en mots (porte,
  œuvre, toile demandée) ; « Copier la lettre » : texte copié exact,
  message d'état ; `?objet=information&oeuvre=boule-de-feu` pré-remplit
  (mur sombre pour cette œuvre) ; axe (WCAG 2 A et AA, bonnes
  pratiques) sans violation ; flèches du clavier dans la frise ;
  téléphone sans débordement (390 / 390) ; mouvement réduit : œuvre
  éclairée d'emblée, sans filtre ; aucune erreur ;
- mode envoi direct, avec un faux Worker local : bouton « Envoyer la
  lettre », champs manquants signalés (focus sur le premier), refus
  « trop de demandes » affiché, lettre gardée ; réussite : « Votre
  lettre est partie. », focus sur ce titre, œuvre du mur toujours
  éclairée ; contenu reçu par le Worker conforme ;
- site allégé : captures de toutes les pages au bureau et sur téléphone,
  regardées ; mots par page et tailles de texte mesurés (voir
  `DEVELOPMENT_LOG.md`) ; galerie de l'accueil revérifiée (salle non
  préparée en haut, 3D en y descendant, approche, retour face à
  l'œuvre, repli sans JavaScript et sans WebGL, téléphone sans
  débordement, aucune erreur) ;
- lint, types, 43 tests, build.

Non vérifié : le vrai Worker (non déployé), Safari et Firefox, lecteur
d'écran.

## Publication du 19 décembre 2026 (site allégé, contact, onglet) — en ligne

Avance rapide de `main` jusqu'à c09a456, déploiement réussi. Vérifié sur
https://estebanbaigts.github.io/GalineArt/ (bureau 1280 × 800 et iPhone
13) : titres « Galine Art » et « Page · Galine Art », trois icônes
déclarées, icône servie (200, image/png) ; pied de page d'une ligne (deux
liens : téléphone et Instagram) ; titres de 32 à 38 px hors ouverture ;
maquette du contact servie ; galerie de l'accueil (salle non préparée en
haut, 3D en y descendant, approche, retour face à l'œuvre, repli sans
JavaScript et sans WebGL) ; aucun débordement, aucune erreur, aucune
requête en échec.

## Contact en lettre, monogramme, nom de l'artiste (19 décembre 2026) — contrôles

Export statique servi compressé, Chromium (rendu logiciel) :

- `/contact/` : mêmes contrôles que la maquette (envoi à vide, mur décrit
  en mots, copie exacte de la lettre, préremplissage
  `?objet=information&oeuvre=boule-de-feu`, axe sans violation, flèches
  du clavier dans la frise, iPhone 13 sans débordement, mouvement
  réduit, aucune erreur) ;
- `/maquette/contact/` renvoie à `/contact/` (titre « Contact · Galine
  Art ») ;
- accueil : sous-titre « Œuvres originales et créations texturées. »,
  regardé sur capture à la fin de l'intro ; pied de page « Galine Art » ;
  « Galhaut » présent dans le texte de « Qui suis-je ? » seulement
  (accueil, Sur mesure, Contact, une page d'œuvre et la visualisation
  vérifiés) ;
- icônes rendues depuis le SVG, regardées à 16, 32 et 180 px sur fonds
  clair et sombre ; lint, types, 43 tests, build.

## Accueil sans la matière (19 décembre 2026) — contrôles

Export statique servi compressé, Chromium (rendu logiciel) :

- bureau (1280 × 800) : pendant l'intro, la salle reste en attente
  (`data-rendu="attente"`) ; elle se prépare à la fin de l'intro. Un
  geste de 120 px vers le bas : la page glisse de 120 à 1520 px, le haut
  de la salle au haut de l'écran ; ouverture à l'opacité 0 ; salle
  allumée, titre et aide à l'opacité 1. Un geste vers le haut : retour à
  0, ouverture à 1. Lien « Entrer dans la galerie », lien « Galerie » de
  la navigation, tabulation du lien vers la première œuvre de la salle :
  tous arrivent à 1520 px. Plus bas dans la page, pas de glissé ;
- retour d'une page d'œuvre (`/?oeuvre=nuit-sombre#galerie`) : intro
  sautée, salle préparée et face à l'œuvre ;
- mouvement réduit : entrée d'un écran, pas de glissé (défilement de
  300 px laissé tel quel), salle allumée en y arrivant ;
- sans WebGL : ouverture CSS, même glissé, puis le repli ; sans
  JavaScript : entrée d'un écran, repli affiché, aucun reste de la
  matière ;
- iPhone 13 : un défilement de 80 px glisse jusqu'à la salle (1262 px),
  pas de débordement (390 / 390) ;
- vidéos image par image (bureau et téléphone, horloge de Playwright) :
  le texte s'efface, la salle s'éteint, la galerie arrive sombre puis
  s'allume, projecteur après projecteur ; retour à l'ouverture. Aucune
  erreur ni requête en échec. « Qui suis-je ? » (gros plan) inchangée ;
  lint, types, 43 tests, build.

## Publication du 19 décembre 2026 (accueil, contact, monogramme) — en ligne

Avance rapide de `main` jusqu'à 3546796 ; workflow de publication réussi
(build, deploy). Sur https://estebanbaigts.github.io/GalineArt/ :

- accueil : mêmes contrôles qu'en local, mêmes résultats (glissé de 120
  à 1520 px, retour en haut, lien « Entrer dans la galerie », retour
  d'une œuvre, mouvement réduit, sans WebGL, sans JavaScript, iPhone 13
  sans débordement) ;
- `/contact/` est la lettre ; `/maquette/contact/` y renvoie ; titres
  « Page · Galine Art » ; pied de page « Galine Art » partout ;
  « Galhaut » seulement dans « Qui suis-je ? » ; les trois icônes
  servies sont celles du monogramme (mêmes empreintes que les fichiers
  du dépôt) ;
- aucune erreur, aucune requête en échec ni réponse ≥ 400.

## « Galine Art » dans la navigation (19 décembre 2026) — contrôles

Export statique servi compressé, Chromium : lien « Galine Art » vers
l'accueil sur l'accueil, Sur mesure (page claire), une page d'œuvre et
Contact ; « Galine Art Concept » absent du texte de ces pages ; en-tête
du menu sur iPhone 13 ; captures regardées ; aucune erreur. Lint, types,
43 tests, build.

Publiée le même jour (avance rapide de `main` jusqu'à 9a72f0f, workflow
réussi) ; en ligne, mêmes contrôles et mêmes résultats : lien
« Galine Art » vers `/GalineArt/` sur les quatre pages, menu du
téléphone, aucune erreur.

## Galerie sur téléphone (20 décembre 2026) — contrôles

Export statique servi compressé, Chromium (rendu logiciel), gestes
envoyés comme de vrais touchers (`Input.dispatchTouchEvent`) :

- iPhone 13, arrivée par un défilement de 80 px : glissé jusqu'à la
  salle (1262), `data-fixe`, `touch-action: pinch-zoom` ; glissé
  vertical de 220 px dans la salle : la page ne bouge pas, la vue
  change ; glissé horizontal : la vue tourne ;
- « Index des œuvres ↓ » : la page descend à l'index (salle relâchée,
  `pan-y`) ; remontée arrêtée 250 px au-dessus de la salle : retour à la
  salle, pas à l'ouverture ;
- approche de *Boule de feu* : cartel de 390 × 130 px (au lieu de 312
  de haut), œuvre de 163 à 408 px ; *Nuit sombre* (portrait) : 86 à
  485 px ; boutons ×, −, +, ←, →, « Voir l'œuvre → » ; × ramène dans
  la salle ;
- iPhone 13 à l'horizontale : cartel 288 × 161 en bas à gauche, œuvre de
  352 à 686 px, sans chevauchement ; iPad Pro 11 à l'horizontale : salle
  fixe et lien présents (pointeur grossier) ;
- bureau 1280 × 800 : `touch-action: pan-y`, lien caché, cartel complet
  (mention, « Voir l'œuvre », « Revenir dans la salle »), la molette sur
  la salle fait défiler la page ;
- téléphone en mouvement réduit : salle fixe ; sans WebGL et sans
  JavaScript : repli affiché, la page défile au toucher ;
- aucune erreur de page, aucun débordement (390 / 390) ; lint, types,
  43 tests, build.

Non vérifié : sur un téléphone réel (Safari iOS, Chrome Android), le
pincement de la page et le blocage du défilement.

En ligne (21 décembre 2026, `main` à 231c295, déploiement réussi) :
mêmes contrôles sur https://estebanbaigts.github.io/GalineArt/ ; mêmes
résultats (salle fixe et lien au toucher, cartel de 130 px, retour de
l'index à la salle, bureau inchangé, repli sans WebGL et sans
JavaScript), aucune erreur de page.
