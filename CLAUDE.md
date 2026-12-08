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

## Git

- Dépôt : `estebanbaigts/GalineArt`. Branche de travail :
  `refonte/experience-immersive` (ne pas pousser sur `main` sans accord).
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
2. *12. Fiche définitive (PDF)* : **source de vérité retenue** pour les titres
   et la liste (12 œuvres). Chaque page est une image aplatie ; titres avec
   « d·or » mal encodé (→ « d’or »). Signée « Galine ».
3. Certificat d'authenticité et de vente (modèle vierge pour *L'origine du
   cercle*) : l'utilisateur confirme qu'on peut mentionner qu'un certificat
   d'authenticité accompagne les œuvres.

## Décisions validées par l'utilisateur

- Titres et liste : **fiche définitive**, 12 œuvres (dont *Cercle
  bas-relief* et *L'Éclipse*).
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
- Hero : obscurité → fente de lumière verticale qui révèle la vraie photo de
  *L'origine du cercle* → GALINE → signature et sous-titre → transition vers
  la première œuvre.
  Signature : « La matière prend forme. La lumière lui donne vie. »
  Sous-titre : « Œuvres originales et créations texturées de Martine Galhaut. »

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
Cormorant Garamond (titres, italique pour les œuvres) et Inter (textes).
Architecture inspirée du site du studio (dépôt `estebanbaigts/elixyre`,
même auteur) : formulaire via Worker Cloudflare, schéma de validation
partagé — à reprendre en phase 4 pour le contact.

## Fichiers clés

- `content/oeuvres.ts` : les 12 œuvres (textes exacts de la fiche
  définitive), format, traitement photo, voisines, dimensions.
- `assets/oeuvres/source/` : photos extraites des PDF, **non retouchées**
  (11 découpée de sa page aplatie ; 12 = photo telle quelle).
- `scripts/prepare-oeuvres.ts` (`npm run oeuvres`) : détecte le bord de
  l'œuvre, retire le fond (recadrage / détourage elliptique transparent),
  écrit `public/oeuvres/<slug>-<l>.{avif,webp}` et `content/photos.json`.
  Lent (AVIF effort 6 : plusieurs minutes) : le lancer en arrière-plan.

## Avancement

- [x] Phase 1 — audit des ressources, extraction, données structurées.
- [x] Phase 2 — trois pistes présentées, piste A retenue.
- [ ] Phase 3 — prototype : hero, présentation d'une œuvre, zoom (avec
      lumière Three.js + repli CSS), transition vers la galerie.
      **Faire valider le rendu par l'utilisateur avant la phase 4.**
- [ ] Phase 4 — galerie complète (12 salles, échelle relative), pages
      détaillées, l'artiste (section éditoriale vide à compléter, aucune bio
      inventée), créations sur mesure (« Une œuvre pensée pour votre
      espace. »), contact (« Imaginons une œuvre pour votre espace. »,
      objets : information, disponibilité, sur mesure, architecture
      intérieure ; champs : nom, e-mail, objet, œuvre, dimensions, message).
- [ ] Phase 5 — validation : fidélité, proportions, responsive,
      performances, accessibilité, interactions, formulaire.

## Commandes

```bash
npm install
npm run oeuvres    # régénère les images des œuvres (long)
npm run dev        # http://localhost:3000
npm run build      # export statique dans out/
npm run lint && npm run typecheck
```
