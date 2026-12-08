# Galine Art Concept

Site de l'artiste Martine Galhaut, dite Galine : œuvres originales et
créations texturées, créations sur mesure pour l'architecture intérieure.

Une galerie numérique sombre et contemplative : chaque œuvre est présentée
seule, comme dans une salle d'exposition privée, et peut être explorée en
plein écran, avec un zoom sur la matière et une lumière qui révèle la
surface.

## Commandes

```bash
npm install
npm run dev        # développement sur http://localhost:3000
npm run build      # export statique dans out/
npm run lint
npm run typecheck  # site + Worker du formulaire
npm test           # schéma du formulaire, Worker, matières de l'artiste
npm run oeuvres    # régénère les images des œuvres (plusieurs minutes)
```

## Publication

Le site est publié sur GitHub Pages par GitHub Actions
(`.github/workflows/deploy.yml`) à chaque push sur `main` :
https://estebanbaigts.github.io/GalineArt/

Prérequis, une seule fois : *Settings › Pages › Build and deployment ›
Source : GitHub Actions*. Le workflow vérifie le code (lint, types), exporte
le site sous le sous-chemin `/GalineArt` puis le publie. Pour un nom de
domaine propre plus tard, `NEXT_PUBLIC_BASE_PATH` reste vide.

## Pages

- **Accueil** (`/`) : l'ouverture, puis la galerie (`/#galerie`).
- **Œuvres** (`/oeuvres/<slug>/`) : une page par œuvre, exploration plein
  écran, lien vers le formulaire avec l'œuvre déjà choisie.
- **L'artiste** (`/artiste/`) : nom, signature, matières tirées des fiches
  des œuvres. La biographie et le portrait s'affichent dès qu'ils sont
  renseignés dans `content/artiste.ts` (vides pour l'instant : rien n'est
  inventé).
- **Créations sur mesure** (`/sur-mesure/`) : formats à l'échelle, formes,
  palettes, matières et compositions, tous tirés des œuvres existantes.
- **Contact** (`/contact/`) : formulaire (voir ci-dessous). Les liens
  `?objet=information|disponibilite|sur-mesure|architecture&oeuvre=<slug>`
  le pré-remplissent.

## Formulaire de contact

Aucune adresse ni numéro n'est écrit dans le code : tout passe par deux
variables de dépôt (*Settings › Secrets and variables › Actions ›
Variables*), lues par le workflow de publication.

| Variable | Effet |
| --- | --- |
| *(aucune)* | Formulaire visible mais fermé : un avis l'explique, rien ne part. |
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

- **Œuvres** : `content/oeuvres.ts`, textes repris de la fiche définitive
  fournie par l'artiste. Aucun prix ni disponibilité : sur demande.
- **Photographies** : originaux dans `assets/oeuvres/source/`, à remplacer
  par des fichiers de meilleure résolution dès qu'ils seront disponibles
  (même nom de fichier), puis `npm run oeuvres`. Le script recadre ou
  détoure l'œuvre sans jamais retoucher couleurs, contraste ou netteté.
- **Audit** des ressources : `docs/audit-ressources.md`.

## Stack

Next.js 16 (export statique), React 19, TypeScript, Tailwind CSS 4, GSAP,
Three.js (chargé seulement pour l'exploration plein écran), sharp.
Polices Cormorant Garamond et Inter auto-hébergées (licence OFL).

## Accessibilité

Navigation au clavier (flèches entre les œuvres ; + − 0, flèches et L dans
l'exploration), `prefers-reduced-motion` respecté (aucune animation, lumière
éteinte au départ), rendu sans WebGL, textes alternatifs décrivant chaque
œuvre.
