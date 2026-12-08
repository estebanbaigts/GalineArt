# Audit des ressources — Galine Art Concept

État au 8 décembre 2026, avant le prototype.

## Documents fournis

| Document | Contenu | Usage |
|---|---|---|
| Fiches de présentation, 10 visuels | 10 fiches, titres descriptifs, signées « Martine Galhaut (Galine) » | Photographies : ce sont des fichiers séparés, les meilleurs disponibles |
| Fiche définitive, 12 pages | Mêmes 10 photos sous leurs titres définitifs, plus *Cercle bas-relief* et *L'Éclipse* ; signées « Galine » | **Source de vérité** pour les titres et les textes |
| Certificat d'authenticité et de vente | Modèle vierge pour *L'origine du cercle* (année, technique, acquéreur et prix non remplis) | Confirme qu'un certificat accompagne les œuvres ; aucune donnée reprise |

Défauts relevés dans la fiche définitive :

- l'apostrophe des titres est mal encodée (« Éclat d·or », « Nuit d·hiver ») :
  rétablie en « Éclat d’or », « Nuit d’hiver » ;
- chaque page est une image aplatie (texte compris) : la photo de *Cercle
  bas-relief* a été découpée dans sa page (1082 × 1082 px utiles) ;
- la numérotation des images extraites est décalée d'un rang à partir de la
  page 7, qui contient deux images (*Tondo doré strié* sur fond noir et sur
  fond blanc). Une première extraction de *Cercle bas-relief* a ainsi pris la
  page de *L'origine du cercle* ; corrigé en vérifiant visuellement chaque
  découpe.

## Correspondance des titres

| N° | Fiches 10 visuels | Titre retenu (fiche définitive) |
|---|---|---|
| 01 | Rectangle doré | Éclat d’or |
| 02 | Tableau noir et or | Feu intérieur |
| 03 | Rectangle noir à bande dorée | Horizon d’or |
| 04 | Disque doré au relief central | Tondo bas-relief doré |
| 05 | Cercle noir en relief | Tondo noir en bas-relief |
| 06 | Disque doré aux arcs striés | Tondo doré aux arcs striés |
| 07 | Cercle doré strié | Tondo doré strié |
| 08 | Composition bleu intense et noir | Nuit sombre |
| 09 | Composition noire aux éclats clairs | Nuit d’hiver |
| 10 | L’origine du cercle | L’origine du cercle |
| 11 | — | Cercle bas-relief |
| 12 | — | L’Éclipse |

## Photographies

JPEG qualité 95, sRGB. Mesures faites par `npm run oeuvres` sur l'œuvre
seule, fond de prise de vue retiré (le détail est dans `content/photos.json`).

| N° | Œuvre (px) | Proportion h/l mesurée | Déclarée | Écart |
|---|---|---|---|---|
| 01 | 830 × 1317 | 1,587 | 1,500 (150 × 100) | +5,8 % |
| 02 | 959 × 1324 | 1,381 | 1,500 (150 × 100) | −8,0 % |
| 03 | 850 × 1321 | 1,554 | 1,449 (129 × 89) | +7,2 % |
| 04 | 1112 × 1124 | 1,011 | 1 (⌀ 100) | +1,1 % |
| 05 | 1113 × 1128 | 1,013 | 1 (⌀ 80) | +1,3 % |
| 06 | 1105 × 1121 | 1,014 | 1 (⌀ 80) | +1,4 % |
| 07 | 1109 × 1124 | 1,014 | 1 (⌀ 100) | +1,4 % |
| 08 | 947 × 1330 | 1,404 | 1,500 (150 × 100) | −6,4 % |
| 09 | 957 × 1367 | 1,428 | 1,500 (150 × 100) | −4,8 % |
| 10 | 1151 × 1164 | 1,011 | 1 (⌀ 100) | +1,1 % |
| 11 | 1082 × 1082 | 1,000 | 1,000 (100 × 100) | 0 |
| 12 | 1100 × 1100 (photo entière) | 1,000 | 1,000 (100 × 100) | — |

### Constats

1. **Résolution insuffisante pour le zoom.** 850 à 1150 px sur le petit côté,
   soit environ 9 px par centimètre de toile pour les grands formats. Une
   œuvre affichée en hauteur d'écran est déjà sous la résolution d'un écran
   Retina ; le zoom est donc plafonné à la résolution native (un pixel de
   photo pour un pixel d'écran) et l'interface l'indique. **Demandé à
   l'artiste : les fichiers d'origine, idéalement ≥ 4000 px.**
2. **Proportions des toiles rectangulaires non conformes** aux dimensions
   annoncées (de −8 % à +7 %). Les tondos sont presque ronds (+1 à 1,5 %).
   Cause probable : prise de vue de biais ou recadrage lors de la mise en
   page des fiches. Corriger demanderait d'étirer l'image, c'est-à-dire de la
   déformer : les photos sont donc affichées **telles quelles**, sans étirement.
3. **Retouche apparente.** Sur *Nuit sombre*, *Nuit d’hiver* et *Éclat d’or*,
   la matière a l'aspect lissé et accentué d'un agrandissement ou d'un
   débruitage. Fidélité à vérifier sur les originaux.
4. **L'Éclipse** est une photo prise au téléphone, avec le cadre et un bout
   de mur. Pas de meilleure photo à ce jour : elle est montrée telle quelle.

## Traitement appliqué pour le site

`scripts/prepare-oeuvres.ts` :

- **toiles** sur fond blanc ou noir : recadrage au bord de l'œuvre ;
- **tondos** : détourage elliptique ajusté au bord, fond rendu transparent
  pour que le disque repose sur le fond du site ;
- **L'Éclipse** : aucun traitement.

Couleurs, contraste et netteté ne sont jamais modifiés ; aucune image n'est
agrandie. Variantes AVIF (qualité 72) et WebP (qualité 90) en 480, 960 px et
taille native.

Problèmes rencontrés et résolus :

- *liseré clair autour des tondos* photographiés sur fond blanc (visible sur
  fond noir) : un tondo photographié n'est pas une ellipse parfaite. Dans une
  bande de 8 px le long du bord, les pixels de la couleur du fond sont rendus
  transparents ; l'intérieur de l'œuvre n'est pas touché ;
- *fin liseré gris autour des tondos noirs*, visible dans le prototype : le
  tout dernier pixel du bord mêle l'œuvre et le fond blanc (gris moyen) et
  passait le filtre de couleur. Le masque est érodé d'un pixel dans la bande
  du bord, puis adouci (moyenne 3 × 3, jamais plus opaque que le masque
  érodé) pour garder un contour sans escalier ;
- *filet de fond sur le bord d'une toile* : le recadrage s'arrête désormais
  aux lignes et colonnes occupées par l'œuvre sur au moins 97 % de leur
  longueur, et plus seulement à la moitié.
