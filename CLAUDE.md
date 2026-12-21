# Galine Art Concept — notes de reprise

Site de l'artiste Martine Galhaut, dite **Galine**, sous l'identité
**GALINE ART CONCEPT**. Ce fichier permet de reprendre le travail dans une
nouvelle session : contexte, décisions validées, état d'avancement, suite.
**Le tenir à jour à chaque étape terminée.**

## Règles du projet (non négociables)

- Les œuvres sont les héroïnes : la technique les sert, ne les éclipse pas.
- **Ne rien inventer** : ni biographie, influences, expositions, parcours,
  récompenses, années d'expérience ; ni prix, disponibilité, statut de vente ;
  ni adresse e-mail ou téléphone ; ni texte marketing.
- **Ne jamais déformer les photographies** (proportions), ne jamais modifier
  couleurs ou textures, ne jamais les remplacer par des images générées, ne
  jamais simuler un relief 3D absent des photos (pas de carte de profondeur).
- À éviter : grille de petites cartes, look e-commerce, animations
  tape-à-l'œil, effets dorés artificiels (l'or vient des œuvres), décorations.
- Accessibilité : navigation clavier, `prefers-reduced-motion`, alternative
  sans WebGL, zoom accessible, textes alternatifs.
- Français soigné : apostrophe typographique ’, espaces insécables avant
  : ; ? ! (` `), « guillemets » avec espaces insécables.

## Publication

- GitHub Pages via `.github/workflows/deploy.yml`, à chaque push sur `main` :
  https://estebanbaigts.github.io/GalineArt/ (dépôt public).
- Le site est servi sous `/GalineArt` : `NEXT_PUBLIC_BASE_PATH` (fourni par
  `actions/configure-pages`) alimente `basePath` (next.config.ts) et le
  préfixe des images (`lib/photos.ts`). Tout chemin d'image ou de fichier
  écrit à la main doit passer par ce préfixe ; les `<Link>` et `router.push`
  l'ajoutent seuls.
- La source Pages doit être « GitHub Actions » (réglage du dépôt, non
  modifiable depuis la session : l'API Pages est bloquée par le proxy).

## Git

- Dépôt : `estebanbaigts/GalineArt`. Branches de travail successives :
  `refonte/experience-immersive` (phases 1 à 4 du premier brief), puis
  `claude/inspiring-clarke-ux6tvv` (brief « Refonte complète de
  l'expérience digitale », partie de `a69961e`) ; renommée sur GitHub en
  `refonte/effects-shader-animations` le 18 décembre 2026, à ef13718
  (renommage constaté, pas fait depuis la session). Pousser sur `main` publie
  le site : ne fusionner qu'avec l'accord de l'utilisateur.
- La configuration globale de la machine peut porter une autre identité :
  vérifier `git config user.name` **dans le dépôt** avant chaque commit.
- Commits **au nom de l'utilisateur**, sans mention de Claude :
  `git config user.name "estebanbaigts"` et
  `git config user.email "91676362+estebanbaigts@users.noreply.github.com"`.
  Pas de ligne `Co-Authored-By` ni de lien de session.
- Messages en français, précis et professionnels : un titre court à
  l'impératif, puis un corps qui explique le pourquoi et **les problèmes
  rencontrés** et comment ils ont été résolus.

## Sources

Fournies par l'artiste (PDF, hors dépôt) :

1. *Galine_Fiches_de_presentation_10_visuels.pdf* : 10 fiches, titres
   descriptifs. Ses photos sont les meilleures disponibles (fichiers séparés).
2. *12. Fiche définitive (PDF)* : ancienne source de vérité (12 œuvres),
   remplacée par la fiche 4. Chaque page est une image aplatie ; titres avec
   « d·or » mal encodé (→ « d’or »). Signée « Galine ».
3. Certificat d'authenticité et de vente (modèle vierge pour *L'origine du
   cercle*) : l'utilisateur confirme qu'on peut mentionner qu'un certificat
   d'authenticité accompagne les œuvres.
4. *Galine_16_fiches_nouveaux_tarifs.pdf* (décembre 2026) : **source de
   vérité actuelle** : 16 œuvres, prix (« · » = €), Instagram
   @galine_artconcept, téléphone, texte « sur mesure ». Pages aplaties ;
   sous l'image, des calques de texte d'anciennes versions à **ignorer**.
   Inventaire et décisions : `docs/audit-16-fiches.md`.

## Décisions validées par l'utilisateur

- Titres et liste : **16 fiches** (décembre 2026). *Éclat d'or* → *Éclat*,
  *Feu intérieur* → *Feu d'intérieur*, *L'Éclipse* → *Soleil noir* (même
  photo, version noir et blanc de la fiche) ; nouvelles : *Résonance*,
  *Boule de feu*, *Éclat nocturne* (diptyques), *Visage dans l'invisible*.
  Les anciennes adresses redirigent (`anciensSlugs`).
- *L'origine du cercle* (fiche 10) **vendue** (18 décembre 2026) : retirée
  du site, **15 œuvres publiées**. Son adresse renvoie à la galerie, sans
  mention de la vente (`retirees`, `oeuvreRetiree`). Toute œuvre vendue
  plus tard suit le même chemin.
- **Murs clairs** pour les toiles sombres (18 décembre 2026, « on voit pas
  assez les détails à cause du fond noir ») : règle mesurée, au moins un
  tiers des pixels de luminance < 0,02 (`content/murs.ts`, testé) ; galerie,
  page d'œuvre, exploration et navigation suivent.
- **Numéros** : seulement dans l'index des œuvres (fin de galerie, rang
  01 à 15). Jamais « N° », « 03 / 16 » ni numéro de détail.
- Prix affichés dans la notice de chaque œuvre (`site.afficherPrix`),
  jamais dans la galerie ; **à faire confirmer** (voir audit, § 7).
- *L'Éclipse* : pas de meilleure photo pour l'instant (photo au téléphone,
  avec cadre). Photos haute résolution d'origine : l'artiste essaiera d'en
  obtenir ; le site doit les accepter sans refonte (déposer dans
  `assets/oeuvres/source/` puis `npm run oeuvres`).
- Contact : destinataire et domaine **inconnus** → paramètres configurables ;
  pas de faux succès d'envoi.
- Direction artistique **A « La salle privée »** : fond noir chaud, chaque
  œuvre seule dans sa « salle », cartel muséal, lumière qui *révèle* (zone
  éclairée = photo intacte, le reste légèrement assombri ; aucune lumière
  ajoutée sur les couleurs). Emprunts : échelle relative réelle des œuvres
  (piste B), ambiance claire/minérale pour « Sur mesure » ; gros plans
  réservés au zoom (piste C), plafonné à la résolution native.
- Prototype « La lumière traverse » (ouverture 3D, passage, scène « La
  matière ») **validé** le 12 décembre 2026, après mise en ligne. Police
  changée à sa demande : Instrument Serif + Instrument Sans, puis le
  18 décembre (« change de police stp ») Bodoni Moda + Jost, puis le
  même jour (« casse la tête la typo là », sur le grand italique de la
  page L'artiste) **Marcellus + Jost**, choisie par l'utilisateur (« la
  C ») parmi Jost seule, Tenor Sans et Marcellus, après avoir refusé
  Newsreader et EB Garamond (« aucune des deux »). Plus de grand
  italique : titres et signature droits ; descriptions en Jost léger ;
  titres d'œuvres cités dans une phrase en italique de Jost.
- **Inspiration des animations et des effets** (18 décembre 2026, donnée
  par l'utilisateur) : la signature, « La matière prend forme. La lumière
  lui donne vie. »
- **Ouverture sans œuvre** (18 décembre 2026, « pas mettre de tableau au
  lancement ») : la lumière révèle GALINE gravé, lettre après lettre, puis
  le titre HTML, la signature et le sous-titre. Ne pas y remettre de
  photo sans son accord.
  Signature : « La matière prend forme. La lumière lui donne vie. »
  Sous-titre : « Œuvres originales et créations texturées. » (sans le nom
  de l'artiste depuis le 19 décembre 2026, voir plus bas).
- **« Qui suis-je ? »** remplace « L'artiste » (19 décembre 2026) : page
  `/qui-suis-je/`, à la première personne ; `/artiste/` y redirige.
  **Texte provisoire autorisé** par l'utilisateur (« mets du bullshit pour
  le moment, on remplacera une fois qu'on a les vraies réponses ») : seule
  exception à « ne rien inventer », limitée à `quiSuisJe` dans
  `content/artiste.ts` (`provisoire: true`) ; même là, aucun fait
  vérifiable inventé (dates, lieux, formation, expositions, récompenses,
  clients). Les vraies réponses viendront du questionnaire
  `docs/questionnaire-galine.md`. **Rappeler à l'utilisateur que le texte
  est provisoire avant toute publication.**
- Le site doit présenter l'univers, le travail et la personne de l'artiste,
  pas faire « démonstration » : il sera vraiment mis en ligne (19 décembre
  2026). Galerie jugée peu innovante : pistes « La visite » + « Le mur
  d'atelier » retenues pour une maquette, puis (même jour) « fais
  vraiment une pièce comme dans une galerie d'art ; quand on touche une
  toile on se rapproche, il y a les infos et on peut zoomer » : **salle
  d'exposition en 3D**, `/maquette/galerie/`, publiée pour être jugée
  (« mets à jour main […] que je vois le rendu »), puis **choisie comme
  galerie** (« Remplacer la galerie », même jour) : la salle est sur
  l'accueil (`#galerie`), la galerie en salles n'est plus que son repli
  (sans WebGL ni JavaScript). Page Contact jugée basique : maquette
  « Écrire à Galine » (la demande comme une lettre, l'œuvre sur un mur à
  l'échelle d'une porte), **devenue la page Contact** (« remplace la page
  contact par la maquette », même jour) ; l'ancien formulaire est
  retiré, `/maquette/contact/` renvoie à `/contact/`.
  Domaine : l'artiste en aurait un, **à confirmer avec elle**.
- **Site simple et aéré** (19 décembre 2026, « trop bouffi, trop gros,
  pas aéré, trop rempli d'infos […] faut que n'importe qui puisse
  l'utiliser ») : pied de page sur une ligne, **sans liens** vers les
  rubriques (« enlève-les ») ; titres de page de 2 à 2,75 rem, sous-titres
  de 1,5 à 2 rem ; peu de texte par page. Avant d'ajouter un texte, une
  rubrique ou une aide, se demander si un visiteur quelconque en a
  besoin. Textes retirés listés dans `KNOWN_LIMITATIONS.md` (« Site
  allégé »).
- **Nom dans l'onglet : « Galine Art »** (19 décembre 2026, « ça doit
  juste être Galine Art ») : `site.nomCourt` ; « Page · Galine Art » hors
  de l'accueil. Navigation aussi en « Galine Art » depuis le même jour
  (« enlève juste ça, Galine Art Concept, mets Galine Art à la place ») ;
  le nom complet ne reste qu'en nom alternatif pour les moteurs de
  recherche et dans une phrase du texte provisoire de « Qui suis-je ? ».
  **Icône** :
  le monogramme « Ga », « un grand G et un petit a » (demande de
  l'utilisateur, après un premier essai avec la photo d'un tondo) :
  contours de Marcellus, ivoire sur nuit, a à la moitié du G sur la même
  ligne de base (`assets/logo/monogramme-ga.svg` ; `npm run icones` →
  `app/icon1.png`, `icon2.png`, `apple-icon.png`).
- **Nom de l'artiste seulement dans « Qui suis-je ? »** (19 décembre
  2026, « enlève Martine Galhaut — Galine et mets juste Galine Art » au
  pied de page, puis « on utilise Martine Galhaut que dans Qui suis-je
  ? ») : pied de page « Galine Art », sous-titre de l'ouverture sans le
  nom. Il reste, invisible, dans la description pour les moteurs de
  recherche et la balise d'auteur.
- **Accueil : l'ouverture, puis la galerie** (19 décembre 2026, « enlève
  les matières et mets juste la salle de présentation de la galerie […]
  on scrolle vers le bas et on arrive sur la galerie, avec un effet, un
  fade ») : la scène « La matière » est retirée de l'accueil. Un geste
  vers le bas suffit : le texte s'efface, la salle de l'ouverture
  s'éteint (fondu au noir) et la page glisse jusqu'à la galerie, qui
  s'allume ; un geste vers le haut ramène l'ouverture. Validé sur vidéo
  (« ok parfait continue »).
- **Galerie au toucher : salle fixe, cartel réduit** (20 décembre 2026,
  « il faut qu'elle soit fixe sur l'écran […] les cartes des
  explications des toiles sont beaucoup trop grandes […] uniquement la
  version mobile ») : au toucher, la salle entière à l'écran garde tous
  les glissés (la page ne défile plus) ; sortie par « Index des œuvres
  ↓ » (montré seulement au toucher) ou la navigation. Sous 900 px, le
  cartel n'a plus que titre, dimensions, ×, zoom, voisines et « Voir
  l'œuvre ». **Rien ne change à la souris** (bureau).

## Audit des photographies (résumé)

- Résolution faible : œuvre ≈ 850–1150 px de large. Sous le Retina en plein
  écran ; zoom limité à ~1:1 pixel. Demander les originaux (≥ 4000 px).
- Proportions des rectangles ≠ dimensions déclarées (jusqu'à −8 % / +7 %) :
  prise de vue de biais ou recadrage lors de la mise en page. On **n'étire
  pas** pour corriger ; écarts mesurés dans `content/photos.json`.
- Plusieurs photos semblent très retouchées (lissage/accentuation, surtout
  *Nuit sombre*, *Nuit d'hiver*, *Éclat d'or*) : fidélité à vérifier avec les
  originaux.
- Les fiches 10 visuels et la fiche définitive utilisent les mêmes photos
  (07 existe détourée sur noir et sur blanc).

## Stack

Next 16 (App Router, `output: 'export'`), React 19, TypeScript strict,
Tailwind 4 (jetons dans `app/globals.css`), GSAP, Three.js (chargé à la
demande), sharp pour les images. Polices auto-hébergées (OFL) :
Marcellus (titres, noms, titres d'œuvres ; une graisse, **pas
d'italique**) et Jost (textes, variable, romain et italique), depuis
le 18 décembre 2026 (paquets fontsource, sous-ensemble latin ;
`app/fonts/`, `app/layout.tsx`). Avant : Bodoni Moda (quelques heures),
Instrument, et à l'origine Cormorant Garamond et Inter.
Architecture inspirée du site du studio (dépôt `estebanbaigts/elixyre`,
même auteur) : formulaire via Worker Cloudflare, schéma de validation
partagé (repris en phase 4 : `worker/mime.ts` copié de là-bas).

## Fichiers clés

- `content/oeuvres.ts` : les 15 œuvres publiées (textes exacts des
  16 fiches ; `numero` = numéro de fiche, affiché nulle part), format
  (rectangle, tondo, diptyque), prix, traitement photo, voisines ;
  `retirees` (œuvres vendues).
- `content/murs.ts` : œuvres sur mur clair (règle mesurée, `murs.test.ts`).
- `content/artiste.ts` : texte **provisoire** de « Qui suis-je ? »
  (`quiSuisJe`), portrait (vide), extraits cités des fiches (testés mot
  pour mot), matières.
- `components/galerie/salle/` : **la galerie**, une salle d'exposition
  en 3D, sur l'accueil après l'ouverture (`app/page.tsx`, `#galerie`) :
  `plan.ts` (salle de 9 × 14 m, murs, accrochage à taille réelle,
  testé), `rendu-salle.ts` (Three.js : salle éclairée par calcul, photos
  en plaques jamais éclairées), `Salle.tsx` (préparée à l'approche,
  allumée à l'entrée ; regard, approche, cartel, zoom plafonné à la
  résolution, clavier, index des œuvres ; `?oeuvre=<slug>` y entre face
  à l'œuvre, c'est le retour des pages d'œuvre ; `data-fixe` et cartel
  réduit au toucher). `/maquette/galerie/` renvoie à `/#galerie`.
- `components/contact/` : la page Contact « Écrire à Galine » :
  `Lettre.tsx` + `lettre.ts` (lettre et mur testés), `envoi.ts`
  (valeurs, préremplissage, envoi au Worker, `mailto`).
- `assets/logo/monogramme-ga.svg` : le monogramme (icônes du site).
- `components/galerie/Galerie.tsx` : l'ancienne galerie en salles,
  devenue le **repli** de la salle (sans WebGL, sans JavaScript).
- `content/matiere.ts` : gros plans sur la matière ; seul celui
  d'*Horizon d'or* sert encore (page « Qui suis-je ? »).
- `content/ambiance.ts` + `components/ambiance/Ambiance.tsx` : la pièce de
  « L'art dans l'architecture » (mesures, couleurs, cadrage ; testé).
- `content/galerie.ts` : accrochage, salles claires (`salleClaire`,
  `sequences`, d'après `murs.ts`).
- `components/oeuvre/lumiere.ts` : arrivée des œuvres (« la matière prend
  forme, la lumière lui donne vie ») ; utilisée par
  `galerie/Eclairage.tsx` et `oeuvre/Apparition.tsx` ; états de départ et
  ombre dans le bloc « Lumière des œuvres » de globals.css.
- `components/scenes/entree/` : l'entrée de l'accueil (ouverture 3D ou
  CSS, passage et glissé vers la galerie ; voir `ARCHITECTURE.md`).
- `assets/oeuvres/source/` : photos extraites des PDF, **non retouchées**
  (11 découpée de sa page aplatie ; 12 = photo telle quelle).
- `scripts/prepare-oeuvres.ts` (`npm run oeuvres`) : détecte le bord de
  l'œuvre, retire le fond (recadrage / détourage elliptique transparent),
  écrit `public/oeuvres/<slug>-<l>.{avif,webp}` et `content/photos.json`.
  Lent (AVIF effort 6 : plusieurs minutes) : le lancer en arrière-plan.

## Avancement

- [x] Phase 1 — audit des ressources, extraction, données structurées
      (`docs/audit-ressources.md`).
- [x] Phase 2 — trois pistes présentées, piste A retenue.
- [x] Phase 3 — prototype construit, **en attente de validation** :
      - `components/accueil/Ouverture.tsx` : intro (fente de lumière,
        GALINE, signature) puis transition épinglée (GSAP ScrollTrigger,
        écran ≥ 900 px) où l'œuvre glisse au centre avec son cartel ;
      - `app/page.tsx` : ouverture + liste des œuvres (provisoire, la vraie
        galerie est en phase 4) ;
      - `app/oeuvres/[slug]/page.tsx` : page d'une œuvre (12 pages
        statiques), cartel complet, précédente/suivante (+ flèches du
        clavier), préchargement de la suivante, apparition à la lumière ;
      - `components/visionneuse/` : exploration plein écran (dialog natif),
        zoom plafonné à la résolution de la photo, lumière qui suit le
        pointeur puis dérive au repos ; Three.js (shader, facteur 1 dans le
        faisceau = pixels intacts) avec repli CSS sans WebGL.
      Ne pas développer la phase 4 avant le retour de l'utilisateur.
- [ ] **Brief « Phase 2 : direction artistique et expérience immersive »**
      (reçu après la mise en ligne ; méthode imposée en 8 étapes) :
      - [x] 1. audit du site publié → `docs/audit-phase-2.md` (mesures,
            captures 360 → 1920 px, photos à 400 %, œuvres 11-12 conformes) ;
      - [x] 2. trois pistes pour l'ouverture ; **piste 1 « La cimaise »**
            retenue pour le prototype ;
      - [x] 3. prototype : `components/accueil/Ouverture.tsx` + bloc
            « Ouverture » de `app/globals.css`. L'œuvre seule au centre,
            faisceau = masque radial (`--faisceau` 0 → 170 %, retiré ensuite),
            nom à gauche, cartel à droite, plus d'épinglage. Empilé sous le
            ratio 5:4. LCP mobile 3,8 s → 0,64 s (l'image) ;
      - [x] 4. ouverture **validée par l'utilisateur** ;
      - [x] 5. galerie-musée : `components/galerie/` + `content/galerie.ts`
            (accrochage : centre, gauche, droite, duo) + bloc « Galerie » de
            globals.css. Œuvres à l'échelle (`--cm` × `largeurCm`), chaque
            salle s'éclaire une fois à l'approche, index en fin de galerie ;
      - [x] 6. pages éditoriales : `app/oeuvres/[slug]/page.tsx` + bloc
            « Page d'une œuvre » de globals.css. Salle (œuvre au plus grand,
            titre à gauche, exploration à droite, clic sur la photo = ouvre
            l'exploration via `apercu` de Visionneuse), notice (description
            puis caractéristiques), voisines avec photo. `Cartel` réduit à
            la version courte ;
      - [x] 7. exploration : pénombre 0,38 → 0,72, cœur 0,42 → 0,25,
            rayon 0,30 → 0,42 (lumière très douce) ; plan de situation
            (vignette + cadre, clic/glissé pour se déplacer) dès qu'on
            zoome ; ouverture en fondu. Les originaux HD passeront par
            `npm run oeuvres` sans changement de code ;
      - [x] 8. tests finaux (`docs/audit-phase-2.md`, fin) : LCP accueil
            0,65 s, CLS 0, axe sans violation, un arrêt de tabulation par
            œuvre, vignettes voisines en priorité basse.
      - [x] fusionnée dans `main` (pull request n° 1, bcba908) et
            publiée le 8 décembre 2026 ; vérifiée en ligne (10 salles,
            12 images, exploration WebGL, aucune requête en échec).
- [x] Phase 4 — rubriques restantes (« ok top avance sur le reste »),
      sur la branche `refonte/experience-immersive`, publiée depuis dans
      `main` (a69961e) :
      - navigation (`components/site/Nav.tsx`) : Accueil, Galerie,
        L'artiste, Sur mesure, Contact ; rubrique en cours en
        `aria-current` + filet (l'accueil passe à « Galerie » quand la
        galerie croise le milieu de l'écran, les pages d'œuvre = Galerie) ;
        menu plein écran (dialog) sous 900 px (1024 px depuis la phase 4,
        six rubriques) ; couleurs inversées sur Sur mesure. Pied de page `Pied.tsx`, fondu d'entrée `app/template.tsx` ;
      - L'artiste (`app/artiste/`, `content/artiste.ts`) : biographie et
        portrait **vides** (sections masquées) en attendant un texte
        validé ; matières dérivées des fiches (`matieres`, testé) ;
      - Sur mesure (`app/sur-mesure/`, thème clair `.mineral`) : formats à
        l'échelle, repères (formes, palettes, matières, compositions),
        tous tirés des œuvres ; aucune promesse (« se définissent avec
        l'artiste ») ;
      - Contact (`app/contact/`, `components/contact/Formulaire.tsx`) :
        schéma zod partagé `lib/contact-schema.ts`, Worker Cloudflare
        `worker/` + `wrangler.jsonc` (CORS, piège, délai, débit, Email
        Routing). Trois modes selon les variables de dépôt
        `CONTACT_ENDPOINT` / `CONTACT_EMAIL` : fermé (défaut, avis
        explicite), mailto, envoi direct. Testés de bout en bout ;
      - `npm test` (vitest, 12 tests) ajouté au workflow.
      Reste à fournir par l'artiste : adresse de contact, domaine
      Cloudflare, biographie, portrait.
- [ ] Phase 5 — validation : fidélité, proportions, responsive,
      performances, accessibilité, interactions, formulaire.
- [ ] **Brief « Refonte complète de l'expérience digitale »** (6 scènes,
      méthode en 5 phases, 8 documents à la racine) :
      - [x] phase 1 — audit : `docs/audit-16-fiches.md` ; données des 16
            fiches intégrées (prix, diptyques, coordonnées) ;
      - [x] phase 2 — conception : `ART_DIRECTION.md` (« La lumière
            traverse », storyboard des 6 scènes), `ARCHITECTURE.md` ;
      - [x] phase 3 — prototype : `components/scenes/` (ouverture 3D +
            repli CSS, passage, scène « La matière ») ; vérifié et mesuré
            (`PROJECT_REVIEW.md`, `DEVELOPMENT_LOG.md`) ; **en attente de
            validation** : ne pas développer la phase 4 avant le retour de
            l'utilisateur (`ROADMAP.md`). Point à trancher avec lui : LCP
            mobile 3,4–3,6 s (le nom paraît avec la lumière).
            **Publié** le 12 décembre 2026 (avance rapide de `main` jusqu'à
            1f04238), à la demande de l'utilisateur, pour le juger en
            ligne ; vérifié en ligne (3D au bureau et sur mobile, aucune
            erreur). **Validé** par l'utilisateur le même jour ; police
            changée pour Instrument Serif + Instrument Sans, publiée.
      - [x] phase 4 — développée le 12 décembre 2026 (« vasy continue »),
            publiée le 18 décembre avec les retours ci-dessous :
            - scène 04 `/architecture/` : visualisation d'ambiance (pièce
              dessinée, perspective calculée en CSS par `clip-path`, œuvre
              à l'échelle près d'une porte de 2,04 m, mur au choix),
              libellée « non contractuelle » partout ;
            - Sur mesure : entrée par public vers le formulaire, diptyques
              à deux toiles, lien vers la visualisation ;
            - galerie : séquence de salles claires (tondos), navigation en
              clair au-dessus ; page d'œuvre : lumière qui entre du côté
              où l'on avance ;
            - non faits (expliqués dans `ROADMAP.md`) : salle « diptyque »
              à deux toiles séparées, comparaison de détails.
      - [x] retours du 18 décembre 2026 (six demandes), **publiés** le
            même jour à la demande de l'utilisateur (avance rapide de
            `main` jusqu'à 8a7abc6, phase 4 comprise ; vérifiés en ligne,
            bureau et mobile, aucune erreur) : murs clairs, Bodoni Moda + Jost
            (remplacées depuis par Marcellus + Jost), numéros seulement
            dans l'index, page L'artiste rédigée d'après les fiches,
            *L'origine du cercle* retirée (vendue ; *Horizon d'or* la
            remplace dans la matière et la visualisation), ouverture sans
            œuvre. Point à trancher : LCP de l'accueil 3,1 s (bureau),
            4,8 s (mobile bridé), le nom paraissant à la fin de l'intro.
      - [x] police plus calme (18 décembre 2026, « casse la tête la typo
            là ») : **Marcellus + Jost**, choisie par l'utilisateur sur
            planches comparatives ; approche du nom lue sur la feuille de
            style par la 3D et le repli CSS ; cartel de *Résonance* qui
            débordait à 1024 px corrigé. **Publiée** le même jour (« la
            C », réponse à « quelle police mettre en ligne ? ») : avance
            rapide de `main` jusqu'à 87b3a6b ; vérifiée en ligne, bureau
            et mobile, aucune erreur.
      - [x] projecteur de l'ouverture (18 décembre 2026, « fais un vrai
            effet de projecteur la c'est cheap ») : `scene-3d.ts` réécrit
            en un shader plein écran (ovale projeté au bord net, brume dans
            le faisceau, plâtre, lettres taillées en V, lampe qui chauffe),
            repli CSS sur la même chorégraphie (`etatIntro` en em), état
            final = rendu statique ; vérifié (`PROJECT_REVIEW.md`).
            **Publié** le même jour (« ok geniale mets en ligne que je le
            vois vrmt », après la vidéo) : avance rapide de `main` jusqu'à
            ef13718 ; vérifié en ligne (3D bureau et mobile, repli sans
            WebGL, mouvement réduit, aucune erreur). La branche de travail
            a été renommée sur GitHub en `refonte/effects-shader-animations`
            (même commit) : nom à confirmer avec l'utilisateur.
      - [x] animations du site (même jour) : « on peut faire mieux,
            surtout pour les toiles en noir sur un fond où l'on voit bien
            les bords et les reliefs », d'après la signature (ci-dessus).
            Faites le 19 décembre 2026 (`components/oeuvre/lumiere.ts`) :
            l'œuvre arrive éteinte, son ombre se forme sur le mur clair,
            puis la lumière la traverse (copie intacte de la photo
            découverte par un masque) ; galerie, pages d'œuvres,
            L'artiste, Sur mesure ; visualisation d'ambiance en CSS ;
            matière révélée au bord doux ; pages claires sans passage par
            le gris. Vérifiées (`PROJECT_REVIEW.md`) ; vidéos montrées ;
            **publiées** à la demande de l'utilisateur (avance rapide de
            `main` jusqu'à 7b878d6) ; vérifiées en ligne. Sur téléphone :
            « ça marche très bien ».
      - [ ] retours du 19 décembre 2026 (galerie peu innovante, contact
            basique, « Qui suis-je ? », site qui doit présenter l'artiste) :
            - [x] « Qui suis-je ? » (texte provisoire, voir Décisions),
                  redirection de `/artiste/`, questionnaire pour Galine ;
            - [x] galerie : salle d'exposition en 3D (maquette),
                  vérifiée en rendu logiciel (bureau, iPhone 13, clavier,
                  mouvement réduit, sans WebGL) et **publiée** avec
                  « Qui suis-je ? » à la demande de l'utilisateur (avance
                  rapide de `main` jusqu'à a982583) ; vérifiée en ligne
                  (3D au bureau et sur mobile, `/artiste/` redirige,
                  aucune erreur ni requête en échec) ;
            - [x] la salle devient la galerie de l'accueil
                  (« Remplacer la galerie ») : préparée à l'approche,
                  repli = ancienne galerie, retour des pages d'œuvre face
                  à l'œuvre, `/maquette/galerie/` redirigée ;
                  **publiée** (avance rapide de `main` jusqu'à 91c2eba) et
                  vérifiée en ligne (salle non préparée en haut de
                  l'accueil, 3D en y descendant, retour face à l'œuvre,
                  repli sans JS et sans WebGL, mobile sans débordement,
                  aucune erreur ni requête en échec) ;
            - [x] maquette du contact « Écrire à Galine »
                  (`/maquette/contact/`), vérifiée en mode fermé et en
                  envoi direct (faux Worker local) ; **à faire juger** ;
            - [x] site allégé et pied de page sans liens (demande faite
                  pendant la maquette du contact) ; vérifié (captures
                  de toutes les pages, mots et tailles mesurés).
                  Proposition en attente : simplifier la navigation.
            - [x] onglet « Galine Art » et icône (tondo doré) ;
                  **publiés** avec la maquette du contact et le site
                  allégé (« Mettre en ligne » ; avance rapide de `main`
                  jusqu'à c09a456) ; vérifiés en ligne (titres, icônes
                  servies, pied de page, salle 3D, repli sans JS et sans
                  WebGL, mobile sans débordement, aucune erreur ni
                  requête en échec).
            - [x] la lettre devient la page Contact (ancien formulaire
                  retiré) ; icône remplacée par le monogramme « Ga » ;
                  pied de page « Galine Art » ; nom de l'artiste
                  seulement dans « Qui suis-je ? ». Vérifiés en local
                  (lettre sur `/contact/` : axe, clavier, copie,
                  préremplissage, mobile, mouvement réduit ; redirection
                  de la maquette ; « Galhaut » absent des autres pages).
                  **Publiés** avec l'accueil ci-dessous.
            - [x] accueil sans la matière : de l'ouverture à la galerie
                  par un fondu au noir et un glissé ; vérifié en local
                  (bureau, mobile, clavier, mouvement réduit, sans
                  WebGL, sans JS, retour d'une œuvre) ; vidéos montrées
                  (« ok parfait continue »). **Publié** (« Mettre en
                  ligne » ; avance rapide de `main` jusqu'à 3546796) et
                  vérifié en ligne (mêmes contrôles qu'en local, lettre
                  sur `/contact/`, icônes « Ga » servies, « Galhaut »
                  seulement dans « Qui suis-je ? », aucune erreur ni
                  requête en échec).
            - [x] navigation : « Galine Art » au lieu de « Galine Art
                  Concept » (barre et menu du téléphone) ; vérifiée en
                  local (bureau, page claire, téléphone, menu) ;
                  **publiée** (« Oui » ; avance rapide de `main` jusqu'à
                  9a72f0f) et vérifiée en ligne, sans erreur.
            - [x] galerie au toucher (20 décembre 2026) : salle fixe
                  (`data-fixe`, `touch-action: pinch-zoom` sous
                  `pointer: coarse`), lien « Index des œuvres ↓ »,
                  cartel réduit sous 900 px (130 px au lieu de 312 sur
                  iPhone 13), retour à la salle en remontant de l'index ;
                  vérifié en local (gestes de toucher réels, iPhone 13
                  portrait et paysage, iPad, bureau inchangé, mouvement
                  réduit, sans WebGL, sans JS). **Publié** (« Mettre en
                  ligne » ; avance rapide de `main` jusqu'à 231c295) et
                  vérifié en ligne avec les mêmes contrôles, sans
                  erreur.
      - [ ] phase 5 — validation (`ROADMAP.md`).

## Pièges connus

- `npm run oeuvres` vide puis réécrit `public/oeuvres/` : ne pas lancer de
  build ou de test d'affichage pendant qu'il tourne. `RAPIDE=1` pour un
  essai en quelques secondes (ne pas committer ces images-là).
- Extraction des PDF (`pdfimages`) : la page 7 de la fiche définitive
  contient deux images, la numérotation des fichiers est décalée ensuite.
- Le commit « Pose le socle technique… » (f6cdebc) affirme à tort que
  Cormorant Garamond n'existe pas en police variable chez Google Fonts :
  affirmation non vérifiée, la vraie raison est d'éviter un service tiers.
  Réécriture refusée (branche déjà poussée) ; laissé tel quel.
- Règle react-hooks/refs : ne jamais lire `ref.current` pendant le rendu.
- Noms de classes CSS globaux : `.entree` (template), `.matiere` (page
  L'artiste) existaient déjà ; l'accueil utilise `.scenes-accueil`.
  Chercher un nom dans globals.css avant de le créer.
  **Même chose pour les attributs et les variables CSS** (globaux aussi) :
  `--recul` est à la visualisation d'ambiance ; une règle
  `[data-lumiere]` ajoutée pour les œuvres avait aplati le calque de
  lumière de l'ancienne scène « La matière » (BUGS n° 38).
  Chercher d'abord, et ne pas lancer de `sed` dans la même commande que la
  recherche.
- Les trois scènes Three.js sont l'ouverture, la salle d'exposition et
  la visionneuse ; la visualisation d'ambiance n'en a pas besoin (voir
  ARCHITECTURE.md).
- Le projecteur de l'ouverture est **un seul shader plein écran**
  (`scene-3d.ts`, rien d'autre dans la scène) : son coût suit le nombre
  de pas de brume (14 à 22) ; ne pas l'augmenter sans mesurer. En rendu
  logiciel (captures, LCP headless), une image prend 200 à 400 ms.
- Le relief dessiné (grain du plâtre, lettres taillées) n'existe que dans
  la salle d'ouverture, sans œuvre : jamais sur une photo.
- Élément positionné dans une grille (`.ouverture-mur`) : `grid-area`
  avec ses lignes de fin (`1 / 1 / 2 / 2`) ; en « auto », sa case s'étend
  jusqu'au bord du conteneur.
- La chorégraphie de l'ouverture (`intro.ts`) sert la 3D (cm) et le repli
  CSS (em du titre) : y exprimer toute longueur en fonction de `motCm` ou
  de `corpsCm`, jamais en cm écrits en dur.
- Captures de la scène 3D en headless : lancer Chromium avec
  `--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader`.
- Mesures de performance : `python3 -m http.server` ne compresse pas
  (Three.js pèse alors 726 Ko au lieu de 183) ; servir `out/` avec gzip
  pour des chiffres proches de GitHub Pages.
- Entrée de l'accueil fixée à l'écran (sticky) : tout ce qu'elle
  contient est « dans l'écran », le chargement différé n'y joue pas.
  Le glissé vers la galerie (`Entree.tsx`) part quand le défilement
  s'arrête **entre** le haut de l'accueil et le haut de la salle ; il
  passe par `window` (ScrollToPlugin, `autoKill`) : pas de
  `scroll-behavior: smooth` sur la page, qui le contrarierait. La salle
  attend la fin de l'intro pour se préparer (`window.__galineIntro`,
  évènement `galine:intro-finie`).
- Clavier en headless avec la 3D : en rendu logiciel, le défilement doux
  de « Page suivante » ou de l'espace n'avance pas (même chose sur le
  site en ligne) ; lancer Chromium avec `--disable-smooth-scrolling`
  pour tester ces touches.
- Ne pas masquer un contenu avec `visibility: hidden` pour l'animer : il
  sort du clavier et des lecteurs d'écran. Effacer (opacité, `clip-path`).
  Pour lever un style en ligne qui contredit une règle CSS, écrire la
  valeur (`'none'`), pas `''`.
- Polices : vérifier qu'elles contiennent les caractères du site, et
  les **voir** en grand : Tenor Sans a bien le caractère ’ mais le dessine
  droit, comme une apostrophe de machine à écrire (écartée pour cela).
  Marcellus et Jost (comme Bodoni Moda, Instrument et Inter avant elles)
  n'ont pas l'espace fine U+202F, qui
  s'affiche alors sans largeur : `prix()` emploie l'espace insécable
  ordinaire (testé). Les flèches ← → viennent de la police de repli.
- Texture Three.js d'une image déjà dans la page : pas de `TextureLoader`
  (requête CORS = second téléchargement) ; `new Image()` sans
  `crossOrigin` puis `new THREE.Texture(image)`.
- Tests Playwright : Next ajoute son propre `role="alert"` (annonce des
  changements de page) ; cibler `.lettre-alerte`. Les mots d'objet et
  les vignettes de la lettre sont des radios invisibles :
  `getByRole('radio').check()`.
- `worker/` est exclu du tsconfig du site (types Workers séparés,
  `worker/tsconfig.json`) ; `npm run typecheck` vérifie les deux.
- `[data-porteur] { position: relative }` (lumière des œuvres) est loin
  dans globals.css : un porteur à placer en `absolute` a besoin d'un
  sélecteur plus précis (BUGS n° 46).
- Grille qui contient un élément à défilement horizontal (frise) :
  colonnes en `minmax(0, 1fr)`, sinon sa largeur minimale élargit la
  page sur téléphone (BUGS n° 45).
- Les sources contiennent des espaces insécables (U+00A0) : un
  remplacement par script qui cherche « mot : » avec une espace
  ordinaire échoue ; écrire `\u00a0`. Et taper soi-même U+00A0 devant
  « : ; ? ! » et dans « » (BUGS n° 48).
- **Pas de CSS 3D pour des plans tournés à 90°** (`preserve-3d`) :
  Chromium rognait ou omettait des faces de la pièce selon leur position
  et leur sens de rotation. La visualisation calcule la perspective et
  découpe les faces par `clip-path` (voir BUGS_AND_FIXES n° 18).
- Navigation : six rubriques, menu plein écran sous 1024 px. Toute
  rubrique ajoutée : vérifier qu'elles tiennent sur une ligne à 1024 px.
- `.lien` est fait pour une ligne : sur deux lignes, son filet barre le
  texte. Garder ces liens courts.
- Le commit « Remplace Instrument par Bodoni Moda et Jost » (8f52e72)
  affirme que Jost n'a pas d'italique : faux, elle en a une ; seul le
  romain était embarqué alors (l'italique l'est depuis Marcellus). Commit
  déjà poussé : laissé tel quel, corrigé dans les documents.
- **Marcellus n'a pas d'italique** : ne jamais mettre `italic` sur du
  `font-serif` ou `.titre-oeuvre` (le navigateur pencherait le romain).
  Un titre d'œuvre cité dans une phrase prend `.titre-cite` (italique de
  Jost) ; un titre, un cartel, une légende gardent `.titre-oeuvre`, droit.
- L'approche de GALINE (0,22 em) n'est écrite qu'une fois, dans le bloc
  Ouverture de globals.css : la 3D (`texteGrave`) et le repli CSS la
  lisent sur le titre (`approcheEm`). Ne pas la recopier en dur.
- Texte dessiné dans un canvas pour se superposer à du texte HTML : pas
  de `textBaseline = 'middle'` (décalé de la boîte CSS) ; ligne de base
  alphabétique placée avec `fontBoundingBoxAscent/Descent`, et remesurer
  après `document.fonts.ready` (voir BUGS_AND_FIXES n° 24).
- Captures pleine page (`fullPage`) : les images en chargement différé
  sous l'écran n'y figurent pas (vignettes voisines vides) ; faire
  défiler la page avant de conclure à un défaut.
- **Jamais de fondu d'opacité sur une photo d'œuvre** posée sur un mur
  clair : à demi transparente, une toile noire se mélange à la craie et
  passe par le gris (lumière ajoutée). Assombrir (`brightness`) ou
  découvrir (masque) ; pour la page, le fond du document est en craie
  (`:has()`) et les pages à œuvre n'ont pas de fondu d'ensemble.
- Lumière des œuvres : le porteur (`[data-porteur]`) doit entourer
  exactement la photo (la copie s'y pose en `inset: 0`) ; vérifier les
  boîtes après toute retouche de mise en page. Un état de départ qui
  change la taille de l'œuvre (échelle) se pose en CSS, pas à
  l'hydratation : sinon la copie, peinte plus tard et plus grande, devient
  le LCP (BUGS n° 39).
- Halos et débordements : `.entree` et `.galerie` coupent le débordement
  horizontal (`overflow-x: clip`) ; celui de `body` n'empêche pas un
  téléphone d'élargir la page. Tester les débordements avec `isMobile`.
- Animations CSS de `filter` : les deux listes de fonctions doivent être
  les mêmes, dans le même ordre (`brightness(…) drop-shadow(…)` des deux
  côtés), sinon pas d'interpolation.
- Captures d'animation : `page.clock.install()` laisse le temps s'écouler ;
  `clock.pauseAt()` puis `clock.runFor(16)` image par image. Les
  animations CSS n'obéissent pas à cette horloge : les figer par
  `document.getAnimations()` (pause, `currentTime`). Les images par
  seconde en rendu logiciel varient d'un passage à l'autre : répéter.
- LCP et fondus : un élément peint d'abord à l'opacité 0 n'est pas compté
  par Chrome ; comparer les chiffres d'une version à l'autre en regardant
  quel élément est compté.
- Couleurs claires : `.lien`, `.rubrique`, `.bouton` sont dans
  `@layer components` ; une utilitaire `!important` (`!text-ivoire/80`)
  l'emporte sur toute règle non `!important`, même hors couche : rendre la
  classe conditionnelle dans le TSX plutôt que la surcharger en CSS.
- Fond craie des pages claires : la règle `html:has(main …)` vise
  `.fiche.fiche--clair` et `.mineral`, pas un simple `.fiche--clair` : une
  bande claire dans une page sombre (« Qui suis-je ? ») passait sinon toute
  la page en craie, texte ivoire compris.
- Salle d'exposition : préfixe `expo-` (`.salle` et `[data-salle]` sont à
  la galerie en salles, son repli). Le repli s'affiche par CSS
  (`html:not(.js)` ou `[data-rendu="aucun"]`) : la salle et le repli sont
  tous deux dans la page, un seul `id="galerie"` (sur la salle). Les photos y sont des `ShaderMaterial` qui
  écrivent la texture telle quelle (`NoColorSpace`, alpha prémultiplié) :
  ne pas les passer en matériau éclairé. Projection décentrée faite à la
  main (`makePerspective`) pour laisser la place au cartel sans incliner
  le regard. En rendu logiciel, une image coûte ~0,7 s : capturer en
  avançant l'horloge de Playwright pas à pas (`clock.fastForward`).
- Clavier dans la salle : un focus rendu par le script ne doit pas
  retourner la caméra (`focusRendu`) ; un élément qui a le focus ne doit
  pas être remonté (pas de `key` sur le cartel).
- Salle au toucher : la page ne défile plus quand la salle est en place
  (`data-fixe`) ; toute sortie doit rester atteignable sans défiler
  (lien « Index des œuvres ↓ », navigation). Les mises en page de la
  salle (large, téléphone à l'horizontale, portrait) se lisent sur
  `matchMedia` avec **les mêmes requêtes** que globals.css (`LARGE`,
  `COUCHE` de `Salle.tsx`) : en changer une, changer l'autre. Pour
  tester un glissé au doigt, envoyer de vrais touchers
  (`Input.dispatchTouchEvent` par CDP) : `page.mouse` ne passe pas par
  `touch-action`.

## Commandes

```bash
npm install
npm run oeuvres    # régénère les images des œuvres (long)
npm run icones     # icônes du site, d'après le monogramme « Ga »
npm run dev        # http://localhost:3000
npm run build      # export statique dans out/
npm run lint && npm run typecheck && npm test
```
