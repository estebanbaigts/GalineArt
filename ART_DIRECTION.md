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
sont assombris. Le seul éclairage additif touche le **mur** (≤ 5 %) et
**l'air** (le volume du faisceau, ≤ 6 %), jamais une œuvre : dans la scène
3D, l'œuvre est dessinée en dernier, par-dessus le faisceau. Aucun relief
n'est simulé (pas de carte de normales, pas de carte de profondeur).

## Palette

| Rôle | Couleur | Usage |
|---|---|---|
| Nuit | `#0c0b0a` | fond, salles, faisceau éteint |
| Ombre | `#16130f` | surfaces secondaires |
| Ivoire | `#ece7de` | textes, lumière du mur (à 5 %) |
| Pierre | `#8b877f` | informations (5,4:1 sur nuit) |
| Champagne | `#cdb68a` | filets et focus uniquement : **l'or vient des œuvres** |
| Craie / encre / schiste | `#e7e2d9` / `#1a1714` / `#5e5a53` | espaces clairs (sur mesure, architecture) |

Le bleu profond et les nuances froides ne sont pas une couleur de
l'interface : ils arrivent avec *Nuit sombre*, *Nuit d'hiver*, *Éclat
nocturne*. Aucun dégradé décoratif : les seuls dégradés sont des lumières
(halo du mur, bord du faisceau).

## Typographie

Choisie par l'utilisateur le 12 décembre 2026 parmi trois propositions
(Instrument, Syne, Archivo), à la place de Cormorant Garamond et Inter.

- **Instrument Serif** (une graisse, romain et italique) : titres et noms
  d'œuvres. Une serif étroite et contemporaine, à l'italique vive : le nom
  se dresse comme sur une affiche d'exposition, sans le « luxe générique »
  des Garamond et des Didot.
- **Instrument Sans** (variable 400–700) : informations, cartels,
  formulaires, rubriques en capitales espacées ; même famille, elle doit se
  faire oublier.
- **GALINE** : Instrument Serif, capitales, approche 0,12 em (au repos). C'est
  le seul élément typographique monumental : il est d'abord **gravé sur le
  mur**, très grand, visible seulement là où passe la lumière, puis se pose
  à la taille de la cimaise.
- Titres d'œuvres en italique (comme sur les fiches) ; rubriques en petites
  capitales espacées 0,28 em.
- Animations typographiques : apparition à la lumière (opacité), approche
  qui se resserre (0,3 em → 0,12 em) ; jamais lettre par lettre.
- Français : apostrophe ’, espaces insécables avant « : ; ? ! », prix
  « 1 250 € » avec espace insécable ordinaire : les polices du site n'ont
  pas l'espace fine (U+202F), qui s'afficherait sans largeur.

## Composition

- Une œuvre à la fois, grande, dans beaucoup d'espace négatif.
- Asymétrie : le texte vit dans les marges de l'œuvre (cimaise : nom à
  gauche, cartel en bas à droite), jamais en colonnes égales.
- Chaque scène a sa propre grille (voir storyboard) ; aucune grille de
  cartes.
- Échelle réelle : les œuvres de la galerie sont à l'échelle les unes des
  autres (1 cm = `--cm`). Les gros plans de la matière sont l'unique
  changement d'échelle volontaire, annoncé (« × 2 ») et situé (plan de
  situation).

## Storyboard

### Scène 01 — L'entrée (accueil, 100 svh + 100 svh de passage)

1. **0 s** — noir. Rien que le mur, invisible.
2. **0,2 → 2,6 s** — un faisceau entre par la gauche, rasant le mur ; on
   voit son volume dans l'air. En passant, il révèle des lettres gravées
   très grandes : **GALINE**.
3. **0,6 → 3,2 s** — la caméra, d'abord de biais et un peu basse, pivote et
   recule jusqu'à faire face au mur : sensation de profondeur (parallaxe
   réelle entre le mur, les lettres et l'œuvre accrochée à 4 cm du mur).
4. **1,4 → 3 s** — le faisceau se pose sur *L'origine du cercle* et s'ouvre
   jusqu'à la couvrir entièrement : l'œuvre est intacte.
5. **2,2 → 3,6 s** — le nom lisible et la signature (en deux vers)
   apparaissent à gauche, le cartel à droite : on retrouve « La cimaise »
   validée.
6. **Au repos** — le pointeur déplace légèrement la caméra (± 1,5°) : le
   mur et l'œuvre bougent l'un par rapport à l'autre.
7. **Défilement (passage)** — la caméra s'avance vers la bande de feuille
   d'or jusqu'au gros plan, le texte s'efface ; on arrive exactement sur le
   premier détail de la scène 02. **Le premier geste** (molette, touche,
   toucher) termine l'intro : on n'attend jamais.

Repli : sans WebGL ou sur appareil modeste, la cimaise CSS existante
(faisceau en masque radial) et le même passage par un zoom CSS de la
photo. Mouvement réduit : tout est posé d'emblée, pas de passage.

### Scène 02 — La matière (accueil, une étape par détail)

Une scène fixe à l'écran pendant que l'on défile. À droite, une grande
**fenêtre** sur la surface d'une œuvre, en gros plan (× 2 au plus : jamais
plus de 2 pixels d'écran par pixel de photo, voir limites). À gauche, le
nom de la matière en grand italique, l'œuvre d'où vient le détail, et un
**plan de situation** (l'œuvre entière, le cadre du gros plan).

- Le défilement fait glisser la caméra sur la surface (exploration).
- Le pointeur porte la lumière : là où il est, la photo est intacte ;
  autour, une pénombre légère (− 38 %). Au repos, la lumière dérive
  lentement ; sur écran tactile, elle suit le défilement.
- Passage d'un détail à l'autre : le suivant est **révélé par la lumière**
  (cercle qui s'ouvre depuis la position du faisceau).
- Quatre détails, quatre palettes : feuille d'or (*L'origine du cercle*),
  noir et or (*Feu d'intérieur*), noir brillant sur noir mat (*Cercle
  bas-relief*), bleu (*Nuit sombre*). Les noms de matière viennent des
  champs « Matériaux » des fiches.
- Sortie : la lumière baisse, la première salle de la galerie s'éclaire.

### Scène 03 — Les œuvres (galerie, enrichie en phase 4)

Salles successives à l'échelle (centre, gauche, droite, duo) ; les
diptyques accrochés seuls. Phase 4 : les trois salles des tondos ont un
**mur clair** (craie) : on passe du noir au jour par un fondu, et l'on
revient au noir après ; le voile qui attend la lumière prend la couleur du
mur, la navigation s'inverse au-dessus. Au clic : page de l'œuvre (photo,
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
d'une installation réalisée.

### Scène 05 — L'artiste (existante)

Éditoriale, sans invention : les matières tirées des fiches, la signature,
Instagram. Biographie et portrait apparaîtront quand l'artiste les aura
fournis.

### Scène 06 — Le sur-mesure (existante, enrichie)

Espace clair et minéral (la lumière est sortie de la galerie). Texte exact
des fiches : « Création sur mesure pour les acheteurs. Possibilité de
commander des toiles uniques sur mesure, dans la couleur de votre intérieur
et de votre choix. » Publics nommés, chacun menant au formulaire avec
l'objet qui lui correspond ; formats à l'échelle, les diptyques dessinés en
deux toiles ; lien vers la visualisation d'ambiance ; téléphone,
Instagram.

## Interactions et transitions (résumé)

| Geste | Effet |
|---|---|
| Arrivée | lumière qui traverse, caméra qui pivote (3,6 s au plus, interrompable) |
| Pointeur | parallaxe de caméra (ouverture), lumière sur la matière |
| Défilement | caméra qui avance (passage), exploration (matière), salles qui s'éclairent (galerie) |
| Clic sur une œuvre | page de l'œuvre ; clic sur la photo : exploration plein écran |
| Œuvre voisine | la lumière entre par la droite (suivante) ou par la gauche (précédente) |
| Salles claires | fondu du noir au jour sur 24 svh, et retour |
| Visualisation d'ambiance | pointeur : le regard se déplace, la pièce fuit autrement, l'œuvre reste de face |
| Clavier | tous les liens, flèches entre œuvres, exploration complète |

Durées : 0,6 à 1,6 s pour une révélation, 3,6 s pour l'ouverture complète ;
courbes douces (`power2`), jamais de rebond.
