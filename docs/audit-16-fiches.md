# Audit — refonte « expérience digitale » et fiche « 16 fiches, nouveaux tarifs »

État au 12 décembre 2026, avant toute modification du code. Branche de
travail : `claude/inspiring-clarke-ux6tvv`, partie de `a69961e` (phase 4 du
premier brief : rubriques L'artiste, Sur mesure, Contact ; **pas encore dans
`main`**).

## 1. Dépôt et identité Git

| Point | Constat |
|---|---|
| Remote | `origin` → `github.com/estebanbaigts/GalineArt` |
| Branche | `claude/inspiring-clarke-ux6tvv` (= `a69961e`), arbre propre |
| Identité | la configuration **globale** de la machine était celle de l'assistant (`Claude`). Toute l'histoire du dépôt est signée `estebanbaigts <91676362+estebanbaigts@users.noreply.github.com>`, identité prescrite par `CLAUDE.md` : elle a été posée en configuration **locale** du dépôt avant tout commit. |
| `main` | `fe8b192` publié (phase 2). La phase 4 attend l'accord de publication. |

## 2. Architecture existante (conservée)

- Next 16 (App Router, export statique), React 19, TypeScript strict,
  Tailwind 4, GSAP + ScrollTrigger, Three.js chargé à la demande, sharp.
- Le brief cite Vite ; **la pile n'est pas changée** : l'export statique de
  Next donne déjà des pages HTML par œuvre (référencement, partage, chargement
  sans JavaScript), le déploiement GitHub Pages fonctionne et tout le site en
  dépend. Une migration coûterait des jours sans rien apporter au visiteur
  (voir `ARCHITECTURE.md`).
- Pages : accueil (ouverture + galerie), 12 pages d'œuvres, L'artiste, Sur
  mesure, Contact. Build, lint, types et 12 tests : **verts** avant
  modification ; aucune erreur console (Chromium, 1440 et 390 px).

## 3. La nouvelle fiche de l'artiste

PDF de 16 pages, une œuvre par page. Chaque page est une **image aplatie** ;
sous l'image, le PDF garde des calques de texte de versions antérieures
(anciens titres « Rectangle doré », anciens prix « 1 500 € », une mention
« Collaboration régulière avec les décorateurs et architectes d'intérieur »
qui **n'apparaît plus** sur la page). Seul le contenu **visible** est retenu.

### Écarts avec la « Fiche définitive » (12 œuvres)

| N° | Avant | Maintenant | Changement |
|---|---|---|---|
| 01 | *Éclat d'or* | *Éclat* | titre |
| 02 | *Feu intérieur* | *Feu d'intérieur* | titre |
| 03–11 | — | — | textes identiques |
| 12 | *L'Éclipse*, « Noir mat et doré », « Les nuances dorées… » | *Soleil noir*, « Noir mat et noir brillant », « Le contraste des finitions souligne… » | titre, palette, description, photo en noir et blanc |
| 13 | — | *Résonance* | nouvelle : diptyque 2 × 100 × 100 cm |
| 14 | — | *Boule de feu* | nouvelle : diptyque 2 × 150 × 100 cm |
| 15 | — | *Éclat nocturne* | nouvelle : diptyque 2 × 150 × 100 cm |
| 16 | — | *Visage dans l'invisible* | nouvelle : 126 × 89 cm, sans description |

Nouvelles informations, toutes au pied des fiches :

- **Prix** pour chaque œuvre (850 à 2 600). Le symbole s'affiche « · » :
  même défaut d'encodage que « d·or ». Les calques antérieurs portent
  « 1 500 euros » : il s'agit d'euros.
- **Instagram** : @galine_artconcept. **Téléphone** : 06 63 17 25 37.
- « Création sur mesure pour les acheteurs. Possibilité de commander des
  toiles uniques sur mesure, dans la couleur de votre intérieur et de votre
  choix. » (remplace « Créations sur mesure pour les architectes
  d'intérieur / Tarif et disponibilité sur demande »).
- Diptyques : « Œuvres uniques – vendues en diptyque. »
- Aucune disponibilité, aucune année, aucune biographie.

## 4. Photographies

### Inventaire des images du PDF

| Page | Image | Constat | Décision |
|---|---|---|---|
| 1 | 940 × 1492 (*Éclat*) | même prise de vue que la source actuelle, mais **plus douce** : deux fois moins de détail fin (mesure des hautes fréquences : 3,9 contre 7,6) ; un agrandissement probable | **source actuelle conservée** (830 px, plus nette) |
| 1–11 | pages entières 1786 × 2526 | anciennes fiches aplaties, photos à ~500 px | inutilisées |
| 7 | 1225 × 1225 (*Tondo doré strié* sur blanc) | équivalente à la source actuelle (sur noir) | source actuelle conservée |
| 12 | 1100 × 1100 couleur | **identique au pixel près** à l'ancienne *L'Éclipse* | gardée en référence (`12-soleil-noir-couleur.jpg`) |
| 12 | 1100 × 1100 niveaux de gris | la version que montre la fiche | **utilisée** (`12-soleil-noir.jpg`) |
| 13–15 | 6 toiles de 225 à 234 px de large | **très basse définition** ; liseré d'un pixel au bord | utilisées, rognées d'un pixel, affichage plafonné |
| 16 | 986 × 645 | liseré blanc en bas et à droite | utilisée, recadrée (984 × 643) |

### Doublons

- *Soleil noir* = *L'Éclipse* (même photographie, renommée).
- Les toiles des diptyques ressemblent à des œuvres seules (*Résonance* à
  *Soleil noir* + *Cercle bas-relief* ; *Boule de feu* à *Feu d'intérieur* +
  *Éclat* ; *Éclat nocturne* à *Nuit d'hiver* + *Nuit sombre*), mais
  **ce ne sont pas les mêmes photographies** (comparaison visuelle côte à
  côte, y compris après rotation d'un demi-tour : compositions différentes). Ce sont donc d'autres toiles, ou d'autres
  prises de vue : **à confirmer avec l'artiste**.

### Qualité

- Diptyques : 230 px par toile, soit moins de 2 pixels par centimètre. Leur
  rendu est très lissé, « facetté » : agrandissement ou retouche logicielle
  probable. Affichés en grand, ils seraient flous : leur taille à l'écran
  est plafonnée (galerie) et l'exploration ne zoome pas au-delà.
- *Visage dans l'invisible* : proportion de la photo 1,53, déclarée 1,42
  (écart − 7,5 %, comme les autres toiles : prise de vue ou recadrage).
- *Résonance* : toiles déclarées carrées, photos à + 9,5 %.
- Rappel (audits précédents) : *Nuit sombre*, *Nuit d'hiver*, *Éclat*
  semblent retouchées. Les originaux (≥ 4000 px) restent la première demande
  à l'artiste.

## 5. Ce qui fonctionne (à garder)

Fidélité des photos (ni étirées ni recolorées), échelle relative des œuvres,
cartels, exploration plafonnée à la résolution réelle avec repli sans WebGL,
navigation entre œuvres, accessibilité (axe sans violation à la phase 2),
formulaire en trois modes sans faux succès, LCP accueil 0,65 s.

## 6. Écarts avec le nouveau brief

| Scène du brief | Existant | Écart |
|---|---|---|
| 01 Entrée | « La cimaise » (validée) : faisceau en masque 2D | pas de **profondeur** ni de caméra ; GALINE présent mais discret |
| 02 Matière | seulement dans l'exploration d'une œuvre | **aucune section dédiée** |
| 03 Œuvres | salles à l'échelle, 4 accrochages | pas de diptyques ; 4 nouvelles œuvres |
| 04 Architecture | rien | **aucun visuel d'intérieur réel** fourni |
| 05 Artiste | matières ; biographie vide | aucune information nouvelle |
| 06 Sur mesure | page claire, repères, formulaire | texte de l'artiste à reprendre ; téléphone et Instagram |

## 7. Points à faire confirmer par l'artiste

1. Afficher les **prix** sur le site (fait par défaut, sur la page de
   chaque œuvre seulement, réglable en une ligne).
2. Les toiles des **diptyques** : mêmes œuvres que les toiles seules, ou
   d'autres ? Photos en meilleure définition ?
3. *Soleil noir* : version noir et blanc (celle de la fiche) ou couleur ?
4. Publier le **numéro de téléphone** (il figure sur les fiches destinées
   aux acheteurs).
5. Une description pour *Visage dans l'invisible* et les diptyques.
6. Toujours : adresse e-mail, domaine Cloudflare, biographie, portrait,
   photographies d'œuvres installées chez des clients (scène 04).

## 8. Mise à jour du 18 décembre 2026

L'utilisateur signale que *L'origine du cercle* (fiche n° 10) a été
vendue : elle est retirée du site (15 œuvres publiées). Les fiches et la
photo source sont conservées ; les numéros de fiche ne sont plus affichés
(seul l'index des œuvres numérote, par rang dans la galerie).
