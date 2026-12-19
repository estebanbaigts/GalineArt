# Direction artistique — « La lumière traverse »

Phase 2 du brief « Refonte complète de l'expérience digitale ». Elle
prolonge « La salle privée » et « La cimaise », validées par l'utilisateur,
au lieu de les remplacer : ce qui a été validé reste l'état d'arrivée de
chaque scène ; ce qui change, c'est le chemin pour y arriver.

## Idée directrice

> La matière prend forme. La lumière lui donne vie.

Le site est une **seule source de lumière qui traverse une galerie
obscure**. Elle entre (ouverture), s'approche jusqu'à raser la surface
(matière), éclaire les salles une à une (œuvres), passe dans un intérieur
clair (architecture, sur mesure), puis s'adoucit (contact). Chaque
animation est un mouvement de cette lumière ou de la caméra qui la suit :
jamais un effet pour lui-même.

Ce que l'on reconnaît sans logo : **un noir chaud, une lumière blanche et
douce qui ne colore rien, l'or qui ne vient que des œuvres, un grand nom
espacé en capitales**.

## Règle de lumière (non négociable)

La lumière **n'ajoute rien aux œuvres** : dans la zone éclairée, les pixels
de la photographie sont rendus intacts (facteur 1) ; hors de la zone, ils
sont assombris. Le seul éclairage additif touche le **mur**, le **sol** et
**l'air** de la salle d'ouverture, où il n'y a aucune œuvre. Aucun relief
n'est simulé sur une œuvre (pas de carte de normales, pas de carte de
profondeur) ; le seul relief dessiné est celui de cette salle : le grain
du plâtre et les lettres de GALINE taillées en V.

Le projecteur de l'ouverture (18 décembre 2026, « fais un vrai effet de
projecteur, là c'est cheap ») : une lampe en haut à gauche, devant le mur,
dont on voit le faisceau dans une brume légère. Lumière chaude qui
s'établit en une seconde (le filament chauffe), tache au bord net mais
adouci, un peu plus lumineuse au centre, entourée d'un halo à peine
visible. Au repos, la tache sur le nom a une luminance de 0,046 au
centre (`rgb(64 60 54)`, sur le noir `#0c0b0a`) et de 0,059 au plus clair,
du côté de la lampe : le nom reste à 7,8:1 au moins, et le sous-titre
gris, hors de la lumière, à 5,5:1.

## Arrivée d'une œuvre : « La matière prend forme. La lumière lui donne vie. »

Le langage de toutes les animations d'œuvres (19 décembre 2026), d'après
la signature, donnée par l'utilisateur comme inspiration, et sa demande :
mieux montrer « les toiles en noir sur un fond où l'on voit bien les bords
et les reliefs ». Galerie, page d'une œuvre, page L'artiste, Sur mesure :

1. **La matière prend forme** : l'œuvre est déjà là, éteinte (sa photo
   assombrie à 10 %, jamais éclaircie). Sur un mur clair, sa silhouette se
   détache et son **ombre se forme sur le mur** en 1,1 s : une ombre de
   contact serrée, puis l'ombre portée d'une lumière venue d'en haut à
   gauche (celle de l'ouverture). On lit les bords et l'épaisseur de la
   toile avant sa surface ; l'ombre suit la forme exacte de la photo
   (disque d'un tondo, deux toiles d'un diptyque).
2. **La lumière lui donne vie** : une lumière traverse la surface, à
   vitesse constante, en 2 s, par un bord doux. Là où elle est passée, la
   photo est intacte ; devant elle, encore éteinte. Elle vient d'en haut à
   gauche ou, d'une œuvre voisine, du côté où l'on avance.
3. **État final** : la photographie telle quelle (ni filtre ni masque),
   son ombre sur le mur clair, et autour d'elle une flaque de lumière **sur
   le mur** (à peine plus claire que la craie, ou 4,5 % d'ivoire sur le mur
   sombre). Jamais de lumière sur l'œuvre.

Plus aucun fondu d'opacité sur une photo d'œuvre : sur un mur clair, une
toile noire à demi transparente se mélange à la craie, donc s'éclaircit
(du gris) ; c'est une lumière ajoutée. Les apparitions assombrissent ou
découvrent, elles n'éclaircissent jamais. Mouvement réduit et sans
JavaScript : l'état final d'emblée.

## Palette

| Rôle | Couleur | Usage |
|---|---|---|
| Nuit | `#0c0b0a` | fond, salles, faisceau éteint |
| Ombre | `#16130f` | surfaces secondaires |
| Ivoire | `#ece7de` | textes, titres |
| Pierre | `#8b877f` | informations (5,4:1 sur nuit) |
| Champagne | `#cdb68a` | filets et focus uniquement : **l'or vient des œuvres** |
| Craie / encre / schiste | `#e7e2d9` / `#1a1714` / `#5e5a53` | espaces clairs (sur mesure, architecture) |

Le bleu profond et les nuances froides ne sont pas une couleur de
l'interface : ils arrivent avec *Nuit sombre*, *Nuit d'hiver*, *Éclat
nocturne*. Aucun dégradé décoratif : les seuls dégradés sont des lumières
(tache du projecteur, faisceau dans la brume, bord de la lumière qui
traverse les œuvres, flaques de lumière sur les murs).

## Typographie

Troisième changement demandé par l'utilisateur, le 18 décembre 2026 :
le grand italique de Bodoni Moda (page L'artiste) « casse la tête ». En
grand, ses déliés presque invisibles à côté des pleins fatiguent l'œil.
Deux premières propositions, encore des italiques à empattements
(Newsreader, EB Garamond), refusées ; trois pistes droites ensuite (Jost
seule, Tenor Sans, Marcellus), sur les vrais passages du site :
**Marcellus + Jost** retenues. Elles remplacent Bodoni Moda + Jost (le
même jour), qui avaient remplacé Instrument Serif et Instrument Sans
(12 décembre 2026), elles-mêmes à la place de Cormorant Garamond et
Inter.

- **Marcellus** (une seule graisse, romain seul) : titres, noms d'œuvres,
  signature, GALINE. Des capitales romaines comme gravées dans la pierre,
  aux empattements très doux et au contraste faible : elle se lit sans
  effort en très grand et rappelle le nom gravé de l'ouverture. Elle n'a
  **pas d'italique** : rien n'est penché en Marcellus.
- **Jost** (variable 100–900, romain et italique) : textes, descriptions
  (en léger, 300), cartels, formulaires, rubriques en capitales espacées.
  Une linéale géométrique, sobre, qui se fait oublier.
- **GALINE** : Marcellus, capitales, approche 0,22 em. C'est le seul
  élément typographique monumental, et **le seul sujet de l'ouverture** :
  gravé sur le mur, révélé lettre après lettre par la lumière, puis le
  titre HTML prend le relais à la même place. L'approche n'est écrite
  qu'une fois (globals.css) : la 3D et le repli CSS la lisent sur le titre.
- Titres d'œuvres : droits en Marcellus quand ils sont titres, cartels ou
  légendes ; en italique de Jost quand ils sont cités dans une phrase
  (« Détail de *Nuit sombre* », sources des extraits de la page
  L'artiste), comme le veut l'usage. Rubriques en petites capitales
  espacées 0,28 em.
- Animations typographiques : apparition à la lumière (opacité) ; en
  rendu CSS, seule la partie du nom sous la tache de lumière est visible
  (masque qui suit la tache) ; jamais
  lettre par lettre en HTML (en 3D, c'est la lumière qui passe d'une
  lettre à l'autre).
- Français : apostrophe ’ (Tenor Sans, écartée, la dessinait droite),
  espaces insécables avant « : ; ? ! », prix « 1 250 € » avec espace
  insécable ordinaire : les polices du site n'ont pas l'espace fine
  (U+202F), qui s'afficherait sans largeur. Les flèches ← → ↓ viennent de
  la police de repli (absentes de Marcellus et de Jost).

## Composition

- Une œuvre à la fois, grande, dans beaucoup d'espace négatif.
- Asymétrie : le texte vit dans les marges de l'œuvre (page d'une œuvre :
  titre à gauche, exploration à droite), jamais en colonnes égales.
- Numéros : seulement dans l'index des œuvres, en fin de galerie (rang
  dans l'accrochage). Ni « N° » sur les cartels, ni « 03 / 16 », ni
  numéros de détail dans la matière (demande du 18 décembre 2026).
- Chaque scène a sa propre grille (voir storyboard) ; aucune grille de
  cartes.
- Échelle réelle : les œuvres de la galerie sont à l'échelle les unes des
  autres (1 cm = `--cm`). Les gros plans de la matière sont l'unique
  changement d'échelle volontaire, annoncé (« × 2 ») et situé (plan de
  situation).

## Storyboard

### Scène 01 — L'entrée (accueil, 100 svh + 100 svh de passage)

Depuis le 18 décembre 2026, **aucune œuvre à l'ouverture** (demande de
l'utilisateur : « laisser l'animation de chargement du site avec le
galine écrit ») : la lumière, le nom, la signature.

1. **0 s** — noir. Rien que le mur, invisible.
2. **0,08 → 0,5 s** — le projecteur s'allume, à gauche du nom : une petite
   tache orangée qui blanchit en une seconde (le filament chauffe), et
   son faisceau dans la brume, venu du haut à gauche.
3. **0,15 → 2,3 s** — la tache parcourt les lettres taillées dans le
   plâtre : G, A, L, I, N, E apparaissent tour à tour, la lumière rasante
   montrant le creux de chaque trait.
4. **0,3 → 3 s** — la caméra, d'abord de biais (34°) et un peu basse,
   pivote et recule jusqu'à faire face au mur.
5. **2,1 → 3,1 s** — la tache revient au centre et s'ouvre en un ovale
   large et doux sur tout le nom (le projecteur ouvert et un peu
   défocalisé) ; la brume se fait plus légère.
6. **2,75 → 3,5 s** — le titre HTML (même police, même place, au pixel
   près) remplace les lettres gravées ; la signature (en deux vers) et le
   sous-titre apparaissent dessous, « Approcher la matière » en bas.
7. **Au repos** — la brume dérive lentement dans le faisceau ; le pointeur
   déplace légèrement la caméra.
8. **Défilement (passage)** — le texte s'efface, la caméra s'avance, la
   salle s'éteint ; le premier détail de la matière (la feuille d'or
   d'*Horizon d'or*) s'ouvre à la lumière. **Le premier geste** (molette,
   touche, toucher) termine l'intro : on n'attend jamais.

Repli : sans WebGL ou sur connexion lente, la même chorégraphie en CSS
(la même fonction, mesurée en em du titre) : la tache parcourt le nom,
dont seule la partie éclairée est visible, puis s'ouvre en ovale ; le
faisceau paraît quand elle se pose. Mouvement réduit et sans JavaScript :
l'état final (ovale et faisceau) est posé d'emblée, pas de passage.

### Scène 02 — La matière (accueil, une étape par détail)

Une scène fixe à l'écran pendant que l'on défile. À droite, une grande
**fenêtre** sur la surface d'une œuvre, en gros plan (× 2 au plus : jamais
plus de 2 pixels d'écran par pixel de photo, voir limites). À gauche, le
nom de la matière en grand, l'œuvre d'où vient le détail, et un
**plan de situation** (l'œuvre entière, le cadre du gros plan).

- Le défilement fait glisser la caméra sur la surface (exploration).
- Le pointeur porte la lumière : là où il est, la photo est intacte ;
  autour, une pénombre légère (− 38 %). Au repos, la lumière dérive
  lentement ; sur écran tactile, elle suit le défilement.
- Passage d'un détail à l'autre : le suivant est **révélé par la lumière**,
  qui s'étend depuis la position du faisceau par un bord doux (jusqu'au
  19 décembre 2026, un cercle à bord net, comme un emporte-pièce). Le nom
  du détail précédent s'efface avant que le suivant paraisse.
- Quatre détails, quatre palettes : feuille d'or (*Horizon d'or*, à la
  place de *L'origine du cercle*, vendue),
  noir et or (*Feu d'intérieur*), noir brillant sur noir mat (*Cercle
  bas-relief*), bleu (*Nuit sombre*). Les noms de matière viennent des
  champs « Matériaux » des fiches.
- Sortie : la lumière baisse, la première salle de la galerie s'éclaire.

### Scène 03 — Les œuvres (galerie, enrichie en phase 4)

Salles successives à l'échelle (centre, gauche, droite, duo) ; les
diptyques accrochés seuls. **Murs clairs** (craie) pour les toiles
sombres : sur fond noir, leurs détails se perdaient (retour de
l'utilisateur, 18 décembre 2026). La règle est mesurée sur les photos, pas
choisie à l'œil : une œuvre a un mur clair si au moins un tiers de sa
surface est presque noir (luminance relative < 0,02 ; le fond du site est
à 0,004), soit 10 œuvres sur 15 (`content/murs.ts`, testé). Une salle est
claire si l'une de ses œuvres l'est ; des salles claires consécutives
forment une séquence : fondu du noir au jour, retour au noir après ; la
navigation s'inverse au-dessus. Chaque salle s'éclaire une fois, à
l'approche : l'œuvre éteinte, son ombre qui se forme, la lumière qui la
traverse (voir « Arrivée d'une œuvre »), la flaque sur le mur, puis le
cartel ; dans une salle à deux œuvres, la seconde un tiers de seconde
après la première. La page de ces œuvres et leur exploration plein
écran sont claires aussi (lumière d'exploration éteinte au départ : la
pénombre assombrirait le mur). Au clic : page de l'œuvre (photo,
dimensions, matériaux, description, prix, contact) ; d'une œuvre à sa
voisine, **la lumière entre du côté où l'on avance**. Non faits : salle
« diptyque » à deux toiles séparées (photo unique, écart réel inconnu),
comparaison de détails.

### Scène 04 — L'art dans l'architecture (phase 4)

Aucune photo d'intérieur réel n'a été fournie. À la place, une
**visualisation d'ambiance** : une pièce claire et minérale dessinée en
perspective (mur, sol, plafond, fenêtre à gauche, lumière du jour qui
éclaire le mur d'en face et assombrit celui de la fenêtre), où la
photographie réelle de l'œuvre est accrochée **à l'échelle**, centre à
1,45 m du sol, à côté d'une porte de 2,04 m (repère d'échelle). Le mur est
de la couleur choisie par le visiteur — en écho à « dans la couleur de
votre intérieur » — parmi huit teintes ou librement. Le mur du fond reste
face au regard : l'œuvre n'est jamais vue de biais. Au survol, c'est le
regard qui bouge (± 34 cm) : les murs fuient autrement, l'œuvre reste de
face. Libellée partout « Visualisation d'ambiance, non contractuelle » ;
la légende donne les mesures de la pièce et précise qu'il ne s'agit pas
d'une installation réalisée. Une œuvre que l'on accroche paraît éteinte,
son ombre se forme sur le mur, puis la lumière de la pièce monte sur elle
(1,2 s ; avant, un fondu d'opacité qui la faisait passer par le gris du
mur).

### Scène 05 — L'artiste (construite le 18 décembre 2026)

Éditoriale, sans invention : chaque phrase est tirée des fiches (champs
Matériaux, Composition, Palette, mention des diptyques, texte « sur
mesure »), de la signature, ou d'une mention validée (certificat
d'authenticité). « La lumière et la matière » cite mot pour mot trois
phrases de descriptions d'œuvres, avec leur titre (testé). Puis les
matières, l'invitation au sur-mesure et Instagram. Biographie et portrait
apparaîtront quand l'artiste les aura fournis.

### Scène 06 — Le sur-mesure (existante, enrichie)

Espace clair et minéral (la lumière est sortie de la galerie). Texte exact
des fiches : « Création sur mesure pour les acheteurs. Possibilité de
commander des toiles uniques sur mesure, dans la couleur de votre intérieur
et de votre choix. » Publics nommés, chacun menant au formulaire avec
l'objet qui lui correspond ; formats à l'échelle, les diptyques dessinés en
deux toiles ; lien vers la visualisation d'ambiance ; téléphone,
Instagram. Le *Tondo doré aux arcs striés* arrive comme dans la galerie :
éteint, son ombre sur le mur, puis la lumière fait paraître l'or.

## Interactions et transitions (résumé)

| Geste | Effet |
|---|---|
| Arrivée | lumière qui passe sur les lettres de GALINE, caméra qui pivote (3,5 s au plus, interrompable) |
| Pointeur | parallaxe de caméra (ouverture), lumière sur la matière |
| Défilement | caméra qui avance (passage), exploration (matière), salles qui s'éclairent (galerie) |
| Clic sur une œuvre | page de l'œuvre ; clic sur la photo : exploration plein écran |
| Arrivée d'une œuvre | éteinte ; sur mur clair, son ombre se forme ; puis la lumière la traverse (2,2 s) |
| Œuvre voisine | la lumière entre par la droite (suivante) ou par la gauche (précédente) |
| Salles claires | fondu du noir au jour sur 24 svh, et retour |
| Visualisation d'ambiance | pointeur : le regard se déplace, la pièce fuit autrement, l'œuvre reste de face |
| Clavier | tous les liens, flèches entre œuvres, exploration complète |

Durées : 2,2 s pour l'arrivée d'une œuvre (ombre en 1,1 s, traversée de
la lumière en 2 s), 1,2 s pour une œuvre accrochée dans la visualisation,
3,5 s pour l'ouverture complète ; courbes douces (`power2`), lumière à
vitesse constante, jamais de rebond.
