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
npm run typecheck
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
