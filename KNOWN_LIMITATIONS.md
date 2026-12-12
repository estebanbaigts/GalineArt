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
- **Biographie, portrait, démarche, citations** : rien n'est publié tant que
  l'artiste ne les a pas validés (page L'artiste réduite aux matières).
- **Adresse e-mail et domaine Cloudflare** : formulaire en mode « fermé »
  (avis explicite) ; téléphone et Instagram sont affichés.
- **Photographies d'œuvres installées** (scène 04) : aucune ; la scène
  n'est pas construite (voir `ROADMAP.md`).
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

## Technique

- **Ouverture 3D** : si Three.js et la photo ne sont pas prêts en 1,6 s,
  l'ouverture CSS prend le relais (pas de 3D pour cette visite). Sur une
  connexion qui se déclare lente (2G, 3G) ou en économie de données, le
  rendu CSS est choisi d'emblée.
- **Plus grand élément affiché (LCP)** : c'est le nom GALINE, qui n'apparaît
  qu'avec la lumière ; 3,0 à 3,6 s sur mobile bridé selon les passages,
  contre 0,65 s pour la cimaise validée précédemment (voir
  `PROJECT_REVIEW.md`).
- **Petits téléphones** : à 360 × 640, l'œuvre de l'ouverture ne fait
  qu'environ 190 px de haut, pour que le nom, la signature et le cartel
  tiennent dans l'écran (la scène est fixe).
- **Changement de « mouvement réduit » pendant la visite** : pris en compte
  au rechargement seulement.
- **Scène fixe de l'accueil** : environ 3,5 écrans de défilement avant la
  galerie (ouverture + matière). Le lien « Galerie » de la navigation (et,
  sur écran large, « Entrer dans la galerie ») permet de passer.
- **Gros plans de la matière** : à × 2, les photos actuelles sont un peu
  douces sur écran Retina.
- **Lettres gravées** : dessinées avec la police du site ; si elle n'est pas
  encore chargée, la police de repli est utilisée pour la texture.
- Tests automatiques : logique pure (cadrages, données, formulaire). Les
  rendus 3D et CSS sont vérifiés par captures, pas par des tests
  automatisés.
- Performance mesurée dans Chromium headless avec rendu WebGL logiciel
  (SwiftShader) : pas de mesure sur appareil réel bas de gamme.
