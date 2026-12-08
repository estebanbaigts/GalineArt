# Audit du site — phase 2 « Direction artistique et expérience immersive »

État au 8 décembre 2026, sur le site publié
(https://estebanbaigts.github.io/GalineArt/, version `e02e3e2`), avant toute
modification.

## Méthode

- Parcours complet du site avec et sans animation (`prefers-reduced-motion`),
  avec et sans WebGL.
- Captures à 360 × 780 (téléphone), 844 × 390 (téléphone à l'horizontale),
  768 × 1024 (tablette), 1024 × 768 et 1920 × 1080.
- Mesures dans Chromium, cache vide : bureau sans bridage ; mobile avec le
  processeur ralenti × 4, un débit d'environ 1 Mo/s et 150 ms de latence.
- Contrôle des 12 photographies à 100 % et à 400 % (centre et bord).
- Relecture des œuvres 11 et 12 face aux pages 11 et 12 de la fiche définitive.

## Mesures

| Page | Bureau FCP / LCP | Mobile FCP / LCP | CLS | Blocage | Poids (cache vide) |
|---|---|---|---|---|---|
| Accueil | 0,75 s / 3,6 s | 0,66 s / 3,8 s | 0 | < 50 ms | 475 Ko |
| *L'origine du cercle* | 0,41 s / 0,48 s | 0,62 s / 0,79 s | 0 | < 60 ms | 640 Ko |
| *Nuit d'hiver* | 0,31 s / 0,43 s | 0,67 s / 1,22 s | 0 | < 60 ms | 815 Ko |

- Le LCP de l'accueil (3,6 s) ne vient pas du réseau : l'élément retenu est
  le sous-titre, qui n'apparaît qu'à 2,3 s dans la chorégraphie de l'intro.
  L'œuvre, elle, est affichée en moins d'une seconde. La nouvelle ouverture
  doit faire de la photographie le premier grand élément peint.
- JavaScript : 150 Ko compressés au premier chargement ; Three.js (180 Ko
  compressés) n'est chargé qu'à l'ouverture de l'exploration. CSS : 20 Ko.
- Aucun décalage de mise en page (CLS 0) : les photos ont leurs dimensions
  réelles réservées.

## Ce qui fonctionne (à garder)

- **Fidélité des œuvres** : photos jamais étirées ni recolorées, tondos
  détourés proprement, proportions mesurées et documentées.
- **Fond noir chaud, ivoire, gris minéral, champagne** réservé aux filets :
  la palette sert les œuvres, l'or vient d'elles.
- **Cartel muséal** (numéro, titre en italique, fiche technique) et textes
  exacts de la fiche définitive.
- **Exploration de la matière** : zoom plafonné à la résolution réelle (pas
  de faux détail), lumière qui ne fait qu'assombrir autour du faisceau
  (pixels intacts dans la zone éclairée), repli sans WebGL, clavier complet.
- **Navigation entre œuvres** : précédente / suivante, flèches du clavier,
  préchargement de l'œuvre suivante.
- **Accessibilité** : lien d'évitement, focus visible, textes alternatifs,
  mouvement réduit respecté, `<dialog>` natif.
- **Performance** des pages d'œuvres : LCP sous 1,3 s même sur mobile bridé.

## Ce qui doit progresser

### Ouverture (hero)

- Composition **classique « texte à gauche, image à droite »** : on lit une
  page d'accueil, pas l'entrée d'une exposition. L'œuvre occupe 42 % de la
  largeur ; elle n'est pas encore l'événement.
- La fente verticale fonctionne avec *L'origine du cercle* mais dure près de
  4 s et anime les lettres une à une : effet plus démonstratif que
  silencieux.
- La transition épinglée (l'œuvre glisse au centre) demande ~ 90 % d'écran
  de défilement pour un déplacement latéral : on « travaille » pour voir ce
  qui aurait pu être là d'emblée.
- **Téléphone à l'horizontale** : le nom GALINE passe sous la ligne de
  flottaison et l'œuvre ne fait que 130 px de haut. **Tablette portrait** :
  l'œuvre ne prend que 42 % de la hauteur.

### Galerie

- Une **liste de titres** sans aucune image : provisoire depuis la phase 1.
  C'est l'écart le plus important avec le brief (« musée numérique »).

### Pages des œuvres

- Fiche en deux colonnes égales : correcte, mais l'image n'a pas assez
  d'espace (55 % de la largeur, 78 % de la hauteur) et la page se lit comme
  une fiche produit bien mise en page.
- À 1024 × 768 et en paysage mobile, l'œuvre démarre sous l'en-tête et le
  cartel prend autant de place qu'elle.
- Pas de transition entre deux œuvres : changement de page sec.

### Navigation

- Seulement « Accueil » et « Galerie », sans indication de l'endroit où l'on
  se trouve. Les rubriques L'artiste, Sur mesure et Contact restent à
  construire (phase 4 du premier brief).

### Images

- Les photos font 850 à 1150 px de large. Une page d'œuvre demande 55 % de
  la largeur d'un écran Retina de 1920 px, soit ~ 2100 px : **l'image est
  agrandie d'un facteur 2**. Seuls les originaux de l'artiste lèveront cette
  limite ; le site les acceptera sans refonte.

### Exploration de la matière

- La pénombre hors du faisceau (62 % d'assombrissement) est **trop
  marquée** pour la « lumière très subtile » demandée : à ramener vers
  25–30 %, avec un faisceau plus large et plus doux.
- Zoom maximal 140 à 220 % selon l'œuvre : limité par la résolution, pas par
  le code.

### Animations

- Bonnes durées sur les pages d'œuvres (1,6 s) ; ouverture trop longue.
- Aucune transition entre les pages.

## Photographies : contrôle à 100 % et 400 %

| N° | Œuvre | Constat |
|---|---|---|
| 01 | *Éclat d'or* | Nette ; matière lissée, reflets accentués (retouche probable). |
| 02 | *Feu intérieur* | Nette, aucun artefact. |
| 03 | *Horizon d'or* | Nette ; léger grain du fond noir, sans gêne. |
| 04–07 | Tondos dorés et noir | Bords propres, sans liseré ; textures franches. |
| 08 | *Nuit sombre* | Aspect « peinture à l'huile » des aplats : débruitage ou agrandissement par logiciel. |
| 09 | *Nuit d'hiver* | Même aspect lissé que 08. |
| 10 | *L'origine du cercle* | Nette ; bord propre. |
| 11 | *Cercle bas-relief* | Découpée d'une page aplatie : légers blocs de compression et halos sur les reflets à 400 % ; invisibles à 100 %. |
| 12 | *L'Éclipse* | Photo de téléphone : accentuation forte (halos clairs sur les arêtes), blocs JPEG, cadre et coin de mur visibles, perspective légèrement fuyante. |

Aucun de ces défauts n'est « réparé » : débruiter, redresser ou recadrer
*L'Éclipse* reviendrait à modifier l'œuvre. Ils sont signalés pour la
demande de fichiers d'origine.

## Œuvres 11 et 12 face à la fiche définitive

Titre, signature, présentation, composition, palette, description,
dimensions et matériaux sont **identiques mot pour mot** aux pages 11 et 12
de la fiche définitive. Seul ajout du site : le texte alternatif, purement
descriptif. Pour *L'Éclipse*, la fiche annonce « Noir mat et doré » ; sur la
photo, les nuances dorées sont à peine perceptibles (lumière de prise de
vue) : texte conservé tel quel.

## Trois pistes pour l'ouverture

Contraintes communes : la vraie photographie, jamais altérée ; la lumière
ne fait que **lever l'obscurité** (aucune couleur ajoutée, aucun faux
relief) ; animation courte (≈ 2,5 s), interrompue au premier geste ;
version immobile complète avec « mouvement réduit » ou sans JavaScript.

### Piste 1 — « La cimaise » (recommandée)

On entre directement dans la salle. *L'origine du cercle* est **au centre,
seule, grande** (jusqu'à 72 % de la hauteur d'écran). Un faisceau venu d'en
haut s'élargit sur elle et la révèle ; un halo à peine perceptible se pose
sur le mur autour. Comme sur la cimaise d'une exposition : le nom de
l'exposition à gauche — **GALINE**, la signature en deux vers — et le cartel
de l'œuvre à droite, plus bas, à hauteur de lecture. Au défilement, la
lumière baisse derrière le visiteur qui avance vers la galerie.

- Pour : l'œuvre est l'événement ; vocabulaire réel des galeries (cimaise,
  cartel) ; pas d'épinglage ; une seule composition qui tient du téléphone
  à l'écran large.
- Contre : demande un équilibre typographique fin entre les deux marges.

### Piste 2 — « L'inscription »

Le nom en très grandes capitales fines sur toute la largeur, comme un titre
d'exposition posé au mur ; l'œuvre accrochée dessous, révélée par une
lumière qui balaie le mur de gauche à droite.

- Pour : signature typographique forte, très éditoriale.
- Contre : le nom rivalise avec l'œuvre, qui doit rétrécir pour tenir sous
  le titre ; le balayage latéral évoque une lumière rasante qu'on ne peut
  pas montrer honnêtement sur une photo à plat.

### Piste 3 — « Le seuil »

D'abord l'obscurité et le nom seul. En défilant, on avance : l'œuvre,
lointaine et petite, grandit jusqu'à remplir l'écran pendant que la lumière
monte.

- Pour : sensation de déplacement physique, très cinématographique.
- Contre : l'œuvre n'est visible qu'après un geste ; épinglage long,
  fragile sur mobile ; un agrandissement au-delà de la taille réelle de la
  photo la rendrait floue.

**Choix retenu pour le prototype : piste 1.** Le prototype garde la
fente de lumière de la phase 1 comme idée (la lumière révèle), mais en
faisceau doux et plus court.

## Suite (méthode du brief)

1. ~~Audit~~ · 2. ~~Trois pistes~~ · 3. Prototype de l'ouverture →
4. **validation du rendu** → 5. galerie-musée → 6. pages éditoriales →
7. exploration de la matière (lumière adoucie) → 8. performances et
responsive.

## Résultats après la refonte (étape 8)

Mesures sur le build local, mobile bridé (Pixel 7, processeur × 4,
~1,1 Mo/s, 150 ms). Le serveur local ne compresse pas le JavaScript : en
ligne (GitHub Pages, gzip), les chiffres seront au moins aussi bons.

| Page | FCP | LCP (élément) | CLS | Blocage |
|---|---|---|---|---|
| Accueil | 0,57 s | 0,65 s (photo de l'ouverture) | 0 | < 100 ms |
| *Feu intérieur* | 0,56 s | 1,42 s (photo, 338 Ko) | 0 | < 60 ms |
| *L'Éclipse* | 0,57 s | 0,81 s (photo) | 0 | < 65 ms |

- LCP de l'accueil : 3,8 s → 0,65 s (c'est désormais la photo).
- CLS nul, y compris en parcourant toute la galerie.
- Chargement différé : 2 images au premier affichage de l'accueil ; les 11
  autres arrivent au fil du défilement. Les vignettes des œuvres voisines
  sont demandées en priorité basse.
- Accessibilité (axe-core, WCAG 2.1 A/AA et bonnes pratiques) : aucune
  violation sur l'accueil, deux pages d'œuvres et la fenêtre
  d'exploration.
- Clavier : un seul arrêt de tabulation par œuvre dans la galerie ;
  flèches gauche/droite entre les œuvres ; exploration entièrement
  pilotable (+ − 0, flèches, L).
- Responsive vérifié à 360, 768, 844 × 390 (paysage), 1024, 1440, 1920
  et 2560 px : aucun débordement horizontal.
