# Galine Art Concept

Site de l'artiste Martine Galhaut, dite Galine : œuvres originales et
créations texturées, créations sur mesure pour l'architecture intérieure.

Une galerie numérique sombre et contemplative : une lumière traverse une
salle obscure et révèle le nom GALINE gravé sur le mur ; un geste vers le
bas, et la salle s'éteint pour laisser place à la galerie, une salle
d'exposition en 3D où les œuvres s'allument une à une. Chaque œuvre peut
être explorée en plein écran. Direction artistique : `ART_DIRECTION.md` ; architecture :
`ARCHITECTURE.md`.

## Commandes

```bash
npm install
npm run dev        # développement sur http://localhost:3000
npm run build      # export statique dans out/
npm run lint
npm run typecheck  # site + Worker du formulaire
npm test           # formulaire, Worker, matières, murs, cadrage, gros plans, extraits, salle 3D
npm run oeuvres    # régénère les images des œuvres (plusieurs minutes)
npm run icones     # icônes de l'onglet et de l'écran d'accueil (après oeuvres)
```

Nom dans l'onglet et les résultats de recherche : « Galine Art »
(`site.nomCourt`) ; la navigation garde « Galine Art Concept ». Icône : le
monogramme « Ga », un grand G et un petit a en Marcellus, ivoire sur noir
(`assets/logo/monogramme-ga.svg`, rendu par `scripts/icones.ts`).

## Publication

Le site est publié sur GitHub Pages par GitHub Actions
(`.github/workflows/deploy.yml`) à chaque push sur `main` :
https://estebanbaigts.github.io/GalineArt/

Prérequis, une seule fois : *Settings › Pages › Build and deployment ›
Source : GitHub Actions*. Le workflow vérifie le code (lint, types), exporte
le site sous le sous-chemin `/GalineArt` puis le publie. Pour un nom de
domaine propre plus tard, `NEXT_PUBLIC_BASE_PATH` reste vide.

## Pages

- **Accueil** (`/`) : l'entrée (le nom GALINE révélé par la lumière, en 3D
  ou en CSS ; aucune œuvre), puis la galerie (`/#galerie`), où l'on
  arrive d'un geste (fondu au noir, la page glisse jusqu'à la salle) : une salle d'exposition en 3D où les quinze
  œuvres sont accrochées à leur taille réelle ; on y regarde autour de
  soi, on s'approche d'une œuvre en la touchant (cartel, zoom jusqu'à la
  résolution de la photographie). Index des œuvres à la fin (seul endroit
  numéroté). Sans WebGL ni JavaScript, la galerie en salles prend sa
  place (murs clairs pour les toiles sombres, œuvres éclairées une à
  une). `/?oeuvre=<slug>#galerie` entre dans la salle face à l'œuvre :
  c'est le retour des pages d'œuvre.
- **Œuvres** (`/oeuvres/<slug>/`) : une page par œuvre (claire pour les
  toiles sombres), exploration plein écran, lien vers le formulaire avec
  l'œuvre déjà choisie et vers la visualisation d'ambiance. L'adresse d'une
  œuvre retirée (vendue) mène à la galerie.
- **L'art dans l'architecture** (`/architecture/`) : visualisation
  d'ambiance, non contractuelle. Une pièce dessinée en perspective où la
  photographie de l'œuvre choisie est accrochée à l'échelle, sur un mur de
  la couleur choisie. `?oeuvre=<slug>&mur=<rrggbb>` présélectionne.
- **Qui suis-je ?** (`/qui-suis-je/`, anciennement `/artiste/`, qui y
  redirige) : texte provisoire à la première personne, en attendant les
  réponses de l'artiste : son histoire, la matière, la lumière (avec la
  signature), trois œuvres et les phrases citées de leurs fiches, une
  phrase sur le sur-mesure. Le texte provisoire (`quiSuisJe` dans
  `content/artiste.ts`) n'avance aucun fait vérifiable ; les questions à
  poser à l'artiste sont dans `docs/questionnaire-galine.md`. Portrait :
  aucun pour l'instant.
- `/maquette/galerie/` (ancienne maquette de la salle) renvoie à
  `/#galerie`.
- **Créations sur mesure** (`/sur-mesure/`) : le texte des fiches sur le
  sur-mesure, les formats des œuvres à l'échelle les uns des autres
  (diptyques à deux toiles), puis deux liens : décrire son projet
  (formulaire pré-rempli) et voir une œuvre sur son mur.
- **Contact** (`/contact/`) : « Écrire à Galine », la demande comme une
  lettre (objet en mots, œuvre choisie sur une frise de vignettes,
  message, signature) ; à côté, un mur où l'œuvre choisie, ou la toile
  aux dimensions demandées, se pose à l'échelle d'une porte. Les liens
  `?objet=information|disponibilite|sur-mesure|architecture&oeuvre=<slug>`
  la pré-remplissent. Fermée (voir ci-dessous), la lettre se copie pour
  l'envoyer sur Instagram. `/maquette/contact/` (l'ancienne maquette) y
  renvoie.

Pied de page : une ligne, « Galine Art », le téléphone et Instagram ; pas
de liens vers les rubriques. Le nom de l'artiste, Martine Galhaut, ne
paraît que dans « Qui suis-je ? » (à la demande de l'utilisateur).
## Formulaire de contact

Le téléphone et le compte Instagram viennent des fiches de l'artiste
(`content/site.ts`) et sont affichés sur la page Contact et en pied de page.
L'adresse e-mail et l'envoi en ligne passent par deux variables de dépôt
(*Settings › Secrets and variables › Actions › Variables*), lues par le
workflow de publication.

| Variable | Effet |
| --- | --- |
| *(aucune)* | Lettre visible mais fermée : un avis l'explique, rien ne part ; la lettre se copie. |
| `CONTACT_EMAIL` | Le bouton prépare l'e-mail dans la messagerie du visiteur (adresse affichée sur la page). |
| `CONTACT_ENDPOINT` | Envoi direct par le Worker Cloudflare ci-dessous (prioritaire). |

Le Worker (`worker/`, `wrangler.jsonc`) valide la demande avec le même
schéma que le site (`lib/contact-schema.ts`), filtre les robots (champ
piège, délai minimum), limite le débit et transmet le message par
Cloudflare Email Routing. En cas d'échec, le visiteur le voit et garde ses
réponses : jamais de faux succès.

Mise en service, une fois l'adresse de l'artiste confirmée :

1. un domaine géré par Cloudflare, avec Email Routing activé et l'adresse
   de l'artiste vérifiée comme destination ;
2. dans `wrangler.jsonc` : `CONTACT_FROM` (adresse d'expédition sur ce
   domaine), `CONTACT_TO` (adresse de l'artiste), décommenter `send_email`
   avec la même adresse, ajuster `ALLOWED_ORIGINS` si le site change
   d'adresse ;
3. `npx wrangler@4 deploy`, puis renseigner la variable `CONTACT_ENDPOINT`
   avec l'URL du Worker et relancer la publication.

## Contenu

- **Œuvres** : `content/oeuvres.ts`, 15 œuvres (16 fiches ; *L'origine du
  cercle*, vendue, est retirée : `retirees`), textes et prix repris des
  fiches « nouveaux tarifs » de l'artiste (décembre 2026). Prix affichés
  dans la notice de chaque œuvre (`site.afficherPrix`) ; disponibilité sur
  demande. Les anciennes adresses des œuvres renommées redirigent.
- **Photographies** : originaux dans `assets/oeuvres/source/`, à remplacer
  par des fichiers de meilleure résolution dès qu'ils seront disponibles
  (même nom de fichier), puis `npm run oeuvres`. Le script recadre ou
  détoure l'œuvre sans jamais retoucher couleurs, contraste ou netteté.
- **Matière** : `content/matiere.ts`, les gros plans sur la matière (celui
  d'*Horizon d'or* sert à « Qui suis-je ? » ; le nom affiché est vérifié
  contre la fiche par un test).
- **Murs clairs** : `content/murs.ts`, liste des œuvres accrochées sur un
  mur clair ; un test la vérifie contre les photos (au moins un tiers de
  la surface presque noire).
- **Audits** : `docs/audit-ressources.md`, `docs/audit-phase-2.md`,
  `docs/audit-16-fiches.md`.
- Suivi : `DEVELOPMENT_LOG.md`, `BUGS_AND_FIXES.md`,
  `KNOWN_LIMITATIONS.md`, `PROJECT_REVIEW.md`, `ROADMAP.md`.

## Stack

Next.js 16 (export statique), React 19, TypeScript, Tailwind CSS 4, GSAP,
Three.js (chargé à la demande : ouverture et exploration plein écran),
sharp. Pas de React Three Fiber ni de Lenis : voir `ARCHITECTURE.md`.
Polices Marcellus et Jost auto-hébergées (licence OFL, `app/fonts/`).

## Accessibilité

Navigation au clavier (flèches entre les œuvres ; + − 0, flèches et L dans
l'exploration), `prefers-reduced-motion` respecté (aucune animation : le
nom et la signature, puis les gros plans à la suite), rendu sans WebGL, textes
alternatifs décrivant chaque œuvre ; un lien de la scène qui reçoit le focus
est amené à l'écran.
