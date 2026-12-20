# Feuille de route

Méthode imposée par le brief : la suite (phase 4) n'est développée
qu'après validation du prototype de la phase 3.

## Phase 3 — validée (12 décembre 2026)

Validée par l'utilisateur après mise en ligne, avec une demande : changer
de police (Instrument Serif et Instrument Sans retenues, appliquées).

- [x] Ouverture 3D « La lumière traverse » (repli CSS, mouvement réduit).
- [x] Révélation de *L'origine du cercle* (retirée le 18 décembre 2026 :
      œuvre vendue, ouverture désormais sans œuvre).
- [x] Scène « La matière » : quatre gros plans, lumière au pointeur, plan
      de situation, révélation par la lumière.
- [x] Passage continu ouverture → matière → galerie (la matière est
      retirée de l'accueil le 19 décembre 2026 : ouverture → galerie).

## Phase 4 — développée (12 décembre 2026), publiée le 18 décembre

1. **Galerie** (scène 03) :
   - [x] séquence de salles claires (les trois salles des tondos), avec un
         fondu de lumière à l'entrée et à la sortie ; la navigation passe
         en clair au-dessus (le 18 décembre, les tondos ont cédé la place
         à la règle des murs clairs : les toiles sombres) ;
   - [ ] salle « diptyque » mettant face à face les deux toiles : pas
         faite. Les deux toiles ne sont disponibles qu'en une photo
         composée, et l'écart réel entre elles n'est pas connu ;
   - [ ] comparaison de détails entre deux œuvres : pas faite (à décider
         avec l'utilisateur ; la salle d'exposition permet déjà de
         s'approcher et de zoomer).
2. **L'art dans l'architecture** (scène 04) : [x] page `/architecture/`,
   pièce dessinée en perspective (murs, sol, plafond, fenêtre, lumière du
   jour), œuvre réelle à l'échelle à côté d'une porte de 2,04 m, couleur du
   mur au choix (huit teintes ou la sienne), mention « Visualisation
   d'ambiance, non contractuelle » sur l'image, dans la légende et en
   tête de page. Si l'artiste fournit des photos d'œuvres installées,
   elles passent avant.
3. **Sur mesure** (scène 06) : [x] formats des diptyques dessinés à deux
   toiles ; [x] entrée par public (particuliers, architectes d'intérieur,
   décorateurs, professionnels de l'aménagement) vers le formulaire
   pré-rempli ; [x] lien vers la visualisation.
4. **Page d'une œuvre** : [x] la lumière entre du côté où l'on avance
   (suivante : par la droite ; précédente : par la gauche) ; [x] lien
   « Voir à l'échelle dans une pièce ».

## Retours du 18 décembre 2026 — traités et publiés

- [x] Toiles noires : murs clairs (galerie, page, exploration), règle
      mesurée sur les photos (10 œuvres sur 15).
- [x] Police : Bodoni Moda + Jost, puis, le même jour, **Marcellus +
      Jost** (« casse la tête la typo là » : le grand italique fatiguait ;
      choisie par l'utilisateur sur planches comparatives ; publiée,
      87b3a6b).
- [x] Numéros retirés partout sauf dans l'index des œuvres (fin de la
      galerie) ; le téléphone et le pourcentage de zoom de l'exploration
      restent (ce ne sont pas des numéros d'œuvre).
- [x] Page L'artiste rédigée à partir des fiches (rien d'inventé).
- [x] *L'origine du cercle* retirée (vendue) ; son adresse mène à la
      galerie ; *Horizon d'or* la remplace dans la matière et la
      visualisation d'ambiance.
- [x] Ouverture sans œuvre : la lumière révèle GALINE, puis la signature.
- [ ] À trancher : LCP de l'accueil (3,1 s au bureau, 4,8 s sur mobile
      bridé ; 3,5 et 5,0 s en rendu logiciel avec le projecteur) :
      raccourcir l'intro ou faire paraître le nom plus tôt ?

## Retours du 18 décembre 2026 (suite)

- [x] Ouverture : « un vrai effet de projecteur » (« là c'est cheap ») :
      projecteur calculé pixel par pixel, faisceau dans la brume, lettres
      taillées, repli CSS sur la même chorégraphie. **Publié** le même
      jour, à la demande de l'utilisateur, après une vidéo (ef13718) ;
      vérifié en ligne.
- [x] Animations du site : « on peut faire mieux, surtout pour les toiles
      en noir sur un fond où l'on voit bien les bords et les reliefs ».
      Inspiration donnée par l'utilisateur : la signature, « La matière
      prend forme. La lumière lui donne vie. » Faites le 19 décembre
      2026 : chaque œuvre arrive éteinte, son ombre se forme sur le mur
      clair, puis la lumière la traverse (galerie, pages d'œuvres,
      L'artiste, Sur mesure, visualisation d'ambiance) ; matière révélée
      par une lumière au bord doux ; plus de passage par le gris sur les
      pages claires. **Publiées** à la demande de l'utilisateur
      (7b878d6) ; vérifiées en ligne.

## Retours du 19 décembre 2026

« Ça manque d'innovation pour la galerie, la page contact est basique,
la page L'artiste devrait s'appeler “Qui suis-je ?” […] ça doit présenter
son univers, son travail et qui elle est. »

- [x] « Qui suis-je ? » (`/qui-suis-je/`), à la première personne, texte
      **provisoire** autorisé par l'utilisateur ; `/artiste/` y redirige ;
      questionnaire pour Galine (`docs/questionnaire-galine.md`).
- [x] Galerie : d'abord une maquette « visite au défilement » sur un mur
      d'atelier, remplacée à la demande de l'utilisateur (« fais vraiment
      une pièce comme dans une galerie d'art, puis quand on touche une
      toile on se rapproche, il y a les infos et on peut zoomer ») par une
      **salle d'exposition en 3D** (`/maquette/galerie/`, non indexée,
      hors navigation), publiée pour être jugée en ligne, puis **retenue**
      (« Remplacer la galerie ») : elle est la galerie de l'accueil
      (`#galerie`, lien « Galerie »), préparée à l'approche ; la galerie
      en salles reste comme repli sans WebGL ni JavaScript ; le retour
      d'une page d'œuvre entre dans la salle face à l'œuvre ;
      `/maquette/galerie/` renvoie à `/#galerie`. À faire valider par
      l'artiste : l'accrochage (quel mur, quel ordre).
- [x] Contact : maquette « Écrire à Galine » (`/maquette/contact/`) : la
      demande s'écrit comme une lettre, l'œuvre choisie (ou la toile aux
      dimensions demandées) se pose sur un mur à l'échelle d'une porte.
      **Retenue** (« remplace la page contact par la maquette ») : elle
      est la page `/contact/` ; l'ancien formulaire est retiré, l'adresse
      de la maquette y renvoie.
- [x] « Enlève les boutons du site tout en bas », « trop bouffi, trop
      gros, pas aéré, trop rempli d'infos ; il faut que n'importe qui
      puisse l'utiliser » : pied de page sur une ligne sans liens ;
      titres ramenés à 2–2,75 rem ; textes retirés (voir
      `KNOWN_LIMITATIONS.md`, « Site allégé »). Piste non faite, à
      proposer : simplifier la navigation (« Accueil » redondant avec le
      nom du site, « Architecture » peu parlant).

- [x] « Une photo ou un logo pour le site dans la barre de recherche ; le
      site doit juste s'appeler Galine Art » : onglet « Galine Art »
      (« Contact · Galine Art » sur les autres pages), icône tirée de la
      photo de *Tondo doré aux arcs striés*, nom déclaré aux moteurs de
      recherche sur l'accueil. Puis, à sa demande, icône remplacée par le
      monogramme « Ga » (un grand G, un petit a) ; pied de page « Galine
      Art » ; le nom de l'artiste n'est plus affiché que dans « Qui
      suis-je ? » (sous-titre de l'ouverture : « Œuvres originales et
      créations texturées. »).
- [x] « Enlève les matières et mets juste la salle de présentation de la
      galerie […] on scrolle vers le bas et on arrive sur la galerie, avec
      un effet, un fade » : la scène « La matière » est retirée de
      l'accueil ; un geste vers le bas efface le texte, éteint la salle de
      l'ouverture (fondu au noir) et fait glisser la page jusqu'à la
      galerie, qui s'allume ; un geste vers le haut ramène l'ouverture.
      Vidéos montrées (bureau, téléphone) : « ok parfait continue ».
- [x] « Enlève juste ça, Galine Art Concept, et mets Galine Art à la
      place » : la navigation (et l'en-tête du menu sur téléphone)
      affiche « Galine Art ».
- [x] « La version mobile pour la galerie, c'est une grosse galère : il
      faut qu'elle soit fixe sur l'écran […] ; les cartes des explications
      des toiles sont beaucoup trop grandes, ça cache presque tout ;
      uniquement la version mobile » : au toucher (téléphone, tablette),
      la salle en place garde les gestes (glisser dans tous les sens fait
      regarder autour de soi, la page ne défile plus) ; on en sort par
      « Index des œuvres ↓ » ou la navigation. Sous 900 px, le cartel ne
      garde que titre, dimensions, boutons et « Voir l'œuvre » (130 px de
      haut au lieu de 312 sur un iPhone 13), et l'œuvre se centre dans
      l'espace libre. Rien ne change à la souris.

## Phase 5 — validation

Fidélité, proportions, responsive (360 → 2560 px), performances sur
appareil réel, accessibilité (axe, clavier, lecteur d'écran), formulaire
de bout en bout, erreurs console, publication.

## Dépend de l'artiste

Originaux haute définition, descriptions manquantes, confirmation des
prix, des diptyques et de *Soleil noir*, adresse e-mail, domaine,
biographie et portrait (la page L'artiste n'a que des textes tirés des
fiches), liste des œuvres vendues.
