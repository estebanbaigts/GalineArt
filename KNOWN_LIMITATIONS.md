# Limites connues

## Contenu manquant (à fournir par l'artiste)

- **Photographies haute définition** : les œuvres font 830 à 1150 px de
  large ; les diptyques 225 à 234 px par toile. C'est la limite principale :
  gros plans à × 2 au plus, exploration à 1 pixel CSS par pixel de photo,
  diptyques plafonnés à 1,5 × leur taille dans la galerie. Déposer les
  originaux dans `assets/oeuvres/source/` (même nom) puis `npm run oeuvres` :
  aucun changement de code.
- **Descriptions** de *Visage dans l'invisible*, *Résonance*, *Boule de
  feu*, *Éclat nocturne* : absentes des fiches, donc absentes du site.
- **Biographie, portrait, démarche** : la page « Qui suis-je ? » porte un
  texte **provisoire**, à la première personne, autorisé par
  l'utilisateur en attendant les vraies réponses de l'artiste
  (`docs/questionnaire-galine.md`) ; il n'avance aucun fait vérifiable
  (dates, lieux, formation, expositions). Les phrases des fiches y sont
  citées mot pour mot. Aucun portrait.
- **Adresse e-mail et domaine Cloudflare** : formulaire en mode « fermé »
  (avis explicite) ; téléphone et Instagram sont affichés.
- **Photographies d'œuvres installées** (scène 04) : aucune. La scène est
  une visualisation d'ambiance (pièce dessinée), présentée comme telle ;
  des photos réelles passeraient avant.
- **Disponibilité** des œuvres : non indiquée sur les fiches (« sur
  demande »).

## Fidélité des photographies

- Proportions mesurées ≠ dimensions déclarées pour plusieurs toiles (− 8 %
  à + 9,5 %) : prise de vue de biais ou recadrage. Rien n'est étiré.
- *Soleil noir* : la fiche montre une version en noir et blanc de la photo
  (l'ancienne *L'Éclipse*, en couleur, avait des reflets jaunes). Le site
  suit la fiche ; à confirmer.
- Diptyques : rendu très lissé, peut-être retouché ; on ne sait pas si leurs
  toiles sont les œuvres seules du même style (à confirmer).

## Visualisation d'ambiance (`/architecture/`)

- La pièce est **dessinée** : ses mesures sont des conventions affichées au
  visiteur (mur de 5,20 m, plafond à 2,60 m, porte de 2,04 m, centre de
  l'œuvre à 1,45 m), pas un lieu réel. Le sol, la fenêtre et la lumière du
  jour sont neutres et identiques pour toutes les couleurs de mur.
- Les **couleurs** dépendent de l'écran du visiteur (le texte d'aide le
  dit) ; une couleur choisie à l'écran ne garantit pas une teinte de
  peinture.
- L'œuvre est à l'échelle d'après la hauteur déclarée et la proportion de
  la photographie : les écarts de proportion des photos (voir plus bas) se
  retrouvent donc ici.
- Les dégradés de lumière sont posés à plat sur chaque face (ils ne suivent
  pas exactement la perspective) : un choix de simplicité, invisible à
  cette douceur.
- Sur téléphone, la pièce est cadrée sur l'œuvre et la porte : les murs
  latéraux sortent du cadre. La parallaxe ne répond qu'à la souris.
- Diptyques : l'intervalle entre les deux toiles est celui de la photo
  composée (6 % de la largeur d'une toile, choix de présentation), pas
  l'écart réel d'un accrochage. Sur la page « Sur mesure », il est dessiné
  à 6 cm.

## Murs clairs

- La règle (au moins un tiers de la surface presque noire, luminance
  relative < 0,02) est mesurée sur les photos actuelles. *Nuit d'hiver*
  (34 %) est juste au-dessus du seuil, *Boule de feu* (21 %) en dessous
  et reste sur mur sombre. Avec les originaux HD, une œuvre proche du
  seuil peut changer de côté : `murs.test.ts` échoue alors, et la liste
  de `content/murs.ts` est à mettre à jour (décision visuelle à confirmer).
- Une salle « duo » est claire si l'une de ses deux œuvres l'est : le
  *Tondo doré aux arcs striés* est accroché sur mur clair à côté du
  *Tondo noir en bas-relief*.
- Le contraste entre la craie et les toiles noires dépend de la
  luminosité de l'écran du visiteur.

## Œuvres retirées

- *L'origine du cercle* (vendue) n'apparaît plus nulle part ; son adresse
  mène à la galerie, sans mention de la vente, et n'est pas indexée. Sa
  photo source reste dans `assets/oeuvres/source/` (archive), sans image
  publiée. Pour retirer une autre œuvre : l'enlever de `oeuvres`, de
  l'accrochage et de `photos.json`, l'ajouter à `retirees`.

## Galerie : la salle d'exposition (accueil, `#galerie`)

- **Coût sur un vrai processeur graphique : non mesuré.** La salle est
  calculée pixel par pixel (15 projecteurs, ombres, reflets du sol) ; en
  rendu logiciel, une image prend environ 0,7 s, ce qui ne dit rien d'un
  téléphone réel. La surface dessinée est plafonnée à 2,2 millions de
  pixels ; le dessin s'arrête quand rien ne bouge.
- **Zoom limité par les photographies** : un pixel de la photo pour un
  pixel de l'écran, jamais au-delà. Les diptyques (338 px de haut au
  plus) ne s'agrandissent presque pas : le cartel l'indique.
- **Accrochage** (quel mur, quel ordre) : choix de mise en scène, non
  validé par l'artiste. Les œuvres sont à leur taille réelle, centre à
  1,50 m.
- **Sans WebGL ou sans JavaScript** : la galerie en salles (l'ancienne
  galerie) prend la place de la salle et de son index. Elle est dans la
  page dans tous les cas (masquée par CSS quand la salle s'affiche) : le
  HTML de l'accueil est plus lourd d'autant.
- **Préparation à l'approche** : Three.js et les photos ne se chargent
  que lorsque la salle arrive à un écran de distance ; un visiteur qui
  descend très vite peut la voir s'allumer après coup (fond sombre le
  temps de la préparation).
- **Téléphone** : en portrait, on voit peu de murs à la fois. Au toucher,
  la salle en place ne laisse plus défiler la page (demande de
  l'utilisateur) : on en sort par « Index des œuvres ↓ », sous le titre,
  ou par la navigation ; un visiteur qui ne voit pas ce lien peut se
  croire bloqué. Le pincement est laissé au navigateur
  (`touch-action: pinch-zoom`) : vérifié dans Chromium émulé, **pas sur
  un iPhone ni un Android réels**.
- **Cartel réduit** sous 900 px : titre, dimensions, boutons et « Voir
  l'œuvre » ; la description et la mention (« vendues en diptyque »…)
  ne sont plus que sur la page de l'œuvre.

## Contact : « Écrire à Galine » (`/contact/`)

- Le site publié est en mode **fermé** (ni adresse ni Worker) : la
  lettre ne part pas, elle se copie, à coller dans un message Instagram.
  C'est un pas de plus pour le visiteur, en attendant l'adresse de
  l'artiste.
- L'envoi direct n'a été essayé qu'avec un faux Worker local (réponses
  « envoyé » et « trop de demandes ») : le vrai Worker et Email Routing
  restent à mettre en service.
- Le mur est une indication d'échelle (porte de 2,04 m dessinée au
  trait), pas une visualisation : celle-ci est sur `/architecture/`.

## Site allégé (19 décembre 2026)

À la demande de l'utilisateur (« trop rempli d'infos », « trop gros »),
plusieurs textes ont été retirés des pages ; ils ne sont pas perdus :

- « Qui suis-je ? » : les textes de « Mes matières », « Comment naît une
  toile » et du second paragraphe du sur-mesure restent dans
  `content/artiste.ts` (non affichés) ; la ligne « Mon travail sur
  Instagram » et la grande signature « Galine » sont retirées de la page
  (Instagram reste au pied de page) ;
- Sur mesure : l'entrée par public et la section « Les repères »
  (formes, palettes, matières, compositions) sont retirées du code,
  récupérables dans l'historique Git (avant ce changement) ;
- cartel de la salle et page d'une œuvre : présentation et composition
  ne sont plus affichées (toujours dans `content/oeuvres.ts`) ; matière :
  la ligne des matériaux et de la palette ;
- pied de page : plus de liens vers les rubriques.

## Nom et icône du site

- Google n'affiche le nom d'un site (« Galine Art », déclaré sur
  l'accueil) que pour un site à la racine d'un domaine ou d'un
  sous-domaine : sous `estebanbaigts.github.io/GalineArt`, il montrera
  l'adresse. Avec le domaine de l'artiste, rien à changer.
- L'icône n'apparaît dans les résultats de Google qu'une fois le site
  exploré de nouveau ; les navigateurs la prennent tout de suite.
- Pas de `favicon.ico` : la racine de `github.io` n'est pas au site ; les
  navigateurs suivent les balises `<link rel="icon">` des pages.
- Icône à 16 px : le petit a du monogramme n'y fait que quelques pixels ;
  il se lit à partir de 32 px (écrans haute densité, écran d'accueil).
- Le nom de l'artiste reste dans la description de la page pour les
  moteurs de recherche et dans la balise d'auteur (invisibles sur le
  site), pour qu'une recherche « Martine Galhaut » trouve le site.

## Technique

- **Ouverture 3D** : si Three.js et la police du titre ne sont pas prêts en 1,6 s,
  l'ouverture CSS prend le relais (pas de 3D pour cette visite). Sur une
  connexion qui se déclare lente (2G, 3G) ou en économie de données, le
  rendu CSS est choisi d'emblée.
- **Plus grand élément affiché (LCP)** : c'est le nom GALINE, qui n'apparaît
  en HTML qu'à la fin de l'intro (2,75 s après son départ) : 3,1 s au
  bureau, 4,8 s sur mobile bridé, contre 0,65 s pour la cimaise validée
  au début (voir `PROJECT_REVIEW.md`). C'est la contrepartie d'une
  ouverture sans œuvre, réduite à l'animation du nom.
- **Changement de « mouvement réduit » pendant la visite** : pris en compte
  au rechargement seulement.
- **Glissé de l'accueil** : la page glisse seule vers la galerie (ou
  vers l'ouverture) quand le défilement s'arrête entre les deux. Avec
  une molette ou un pavé à inertie, il part après la fin de l'inertie
  (140 ms sans mouvement) ; un nouveau geste l'interrompt. En
  mouvement réduit, pas de glissé ni de fondu : le nom, puis la galerie
  à la suite, comme une page ordinaire.
- **Galerie préparée après l'intro** : la salle 3D ne se prépare qu'une
  fois l'intro de l'ouverture finie (3,5 s, ou dès le premier geste, qui
  la termine), pour ne pas la saccader. Sur une connexion lente, un
  visiteur qui descend aussitôt peut arriver avant que la salle soit
  prête : elle reste sombre jusqu'à ce que Three.js et les photos soient
  là.
- **Galerie, salles claires** : la navigation passe en clair au milieu du
  fondu, calculé sur 12 % de la hauteur de la fenêtre ; sur un téléphone
  dont la barre d'adresse se replie, ce point peut glisser de quelques
  pixels.
- **Passage entre œuvres voisines** : le sens est noté dans le stockage de
  session ; s'il est indisponible (navigation privée stricte), l'œuvre
  apparaît sans direction, comme avant.
- **Lumière des œuvres** : pendant l'arrivée d'une œuvre (2,2 s), le
  masque de la copie et, sur mur clair, les deux ombres sont redessinés à
  chaque image. 58 à 60 images par seconde mesurées en rendu logiciel
  dans les derniers passages, mais 35 à 50 dans deux premiers passages au
  bureau, non reproduits ; aucune mesure sur un appareil réel bas de
  gamme.
- **La lumière attend la photographie** (chargée et décodée) : sur une
  connexion lente, une salle de la galerie peut rester éteinte un moment
  après son arrivée à l'écran, la silhouette et le cartel en attente.
- **Si le script de la galerie échouait** alors que celui de l'ouverture
  a démarré, ses œuvres resteraient éteintes : la sécurité `.intro-off` ne
  joue que si l'ouverture elle-même ne démarre pas (même limite qu'avec
  l'ancien voile).
- **Page L'artiste** : la copie de lumière est parfois comptée comme plus
  grand élément affiché (LCP 0,29 s au lieu de 0,10 s au bureau, un
  passage sur trois).
- **Navigateurs sans `:has()`** (Firefox avant 121, Safari avant 15.4) : le
  fond des pages claires n'est pas posé en craie, et la page d'une œuvre,
  Sur mesure et Architecture gardent le fondu d'entrée de toute la page :
  sur un mur clair, l'œuvre repasse par le gris au changement de page.
  L'arrivée des œuvres elle-même ne dépend pas de `:has()`.
- **LCP des pages claires** : sur Architecture (et sur Sur mesure au
  téléphone), le plus grand élément est le titre, qui monte en 0,7 s :
  0,8 s au bureau, 1,2 s sur mobile bridé. Avec l'ancien fondu de toute la
  page, Chrome ne comptait que de petits éléments (la marque, une
  mention), le contenu étant d'abord peint transparent : les chiffres ne
  sont pas comparables.
- **Navigation** : six rubriques ; le menu plein écran est utilisé jusqu'à
  1023 px de large.
- **Gros plan de « Qui suis-je ? »** : à × 1,45, les photos actuelles
  sont un peu douces sur écran Retina.
- **Lettres gravées** : dessinées avec la police du site (attendue avant
  la création de la scène) ; si elle n'arrive pas, la police de repli est
  utilisée pour la texture et le relais vers le titre HTML se verrait.
- **Projecteur** : la brume est calculée pas à pas dans le faisceau
  (jusqu'à 22 pas par pixel) ; plus coûteux que l'ancien faisceau. Une
  baisse automatique de résolution protège les appareils lents, sans
  mesure sur un vrai téléphone bas de gamme. En rendu logiciel
  (SwiftShader, mesures de ce dépôt), une image prend 200 à 400 ms, ce qui
  retarde aussi la peinture du titre : LCP mesuré 3,5 s au bureau et
  5,0 s sur mobile bridé, contre 3,0 et 4,7 s avec l'ancien faisceau.
- **Repli CSS du projecteur** : un dégradé radial adoucit son bord en
  proportion de sa taille ; l'ovale est allongé pour retrouver le bord
  mesuré sur la 3D, sans l'égaler partout. La tache y est symétrique (la
  3D est un peu plus claire du côté de la lampe), et le faisceau, fixe,
  ne paraît qu'une fois la tache posée sur le nom.
- **Anciens Safari** (sans filtre de canvas) : le flou des lettres est
  calculé en JavaScript, ~150 ms de plus à la création de la scène (plus
  sur un téléphone lent).
- **Polices** : Marcellus et Jost n'ont ni l'espace fine U+202F ni les
  flèches ← → ↓ (police de repli). Marcellus n'a ni italique ni autre
  graisse que 400 : aucun texte en Marcellus n'est mis en italique
  (vérifié dans le code), et les classes `font-light` qui restent sur des
  titres sont sans effet (rendus en 400). L'italique de Jost est
  embarquée (titres d'œuvres cités dans une phrase) : trois fichiers,
  72 Ko, tous préchargés sur chaque page.
- Tests automatiques : logique pure (cadrages, données, formulaire). Les
  rendus 3D et CSS sont vérifiés par captures, pas par des tests
  automatisés.
- Performance mesurée dans Chromium headless avec rendu WebGL logiciel
  (SwiftShader) : pas de mesure sur appareil réel bas de gamme.
