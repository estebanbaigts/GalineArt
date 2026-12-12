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

