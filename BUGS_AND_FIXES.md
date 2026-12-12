# Problèmes rencontrés et corrections

Problèmes réels de cette refonte (décembre 2026), avec leur cause et leur
correction. Les pièges plus anciens sont dans `CLAUDE.md` (« Pièges
connus »).

| # | Problème | Cause | Correction |
|---|---|---|---|
| 1 | Identité Git de la machine = celle de l'assistant | configuration globale du conteneur | identité du propriétaire posée en configuration locale du dépôt avant tout commit |
| 2 | Le script de mise à jour des données a échoué (« substring not found ») | recherche de « `];` » : le nouveau type `[string, string];` en contenait une occurrence plus haut | recherche de « `\n];` » ; le fichier n'avait pas été modifié (échec avant écriture) |
| 3 | 4 tests du Worker en échec (422) après le renommage | le test utilisait l'identifiant `feu-interieur` et le titre « Feu intérieur » | test aligné sur `feu-d-interieur` / « Feu d'intérieur » |
| 4 | Anciennes adresses (`/oeuvres/l-eclipse/`) sans redirection sans JavaScript | `permanentRedirect()` en export statique n'écrit qu'une redirection dans les données React, pas de `<meta refresh>` | page dédiée : `<meta http-equiv="refresh">` (hissée dans l'en-tête par React 19) + lien ; vérifiée dans le HTML exporté et dans Chromium |
| 5 | Ouverture 3D : silhouette noire de l'œuvre visible avant la lumière | facteur 0 = noir absolu, plus sombre que le mur (#0c0b0a) | hors lumière, l'œuvre tend vers le noir du mur ; à facteur 1, pixels intacts |
| 6 | Matière : le détail précédent dépassait au-dessus et au-dessous du suivant | hauteur de fenêtre `min(80svh, 100%)` dépendant de la hauteur du texte de chaque détail | hauteur fixe `min(80svh, 100svh − 8rem)` : toutes les fenêtres se superposent |
| 7 | Fin du passage : l'œuvre en 3D débordait de la fenêtre de la matière pendant le fondu | la 3D occupe tout l'écran, la matière une fenêtre | le cadre se resserre (`clip-path: inset`) sur la fenêtre pendant la seconde moitié du passage |
| 8 | Mouvement réduit : colonne de texte de la matière large de 0 px | la classe `.matiere` existait déjà (page L'artiste, liste des matières) | section renommée `.scene-matiere` |
| 9 | Animation d'entrée de page appliquée à la scène d'accueil | la classe `.entree` existait déjà (`app/template.tsx`) | section renommée `.scenes-accueil` |
| 10 | Photo d'*Éclat* de la nouvelle fiche plus grande (940 px) mais plus floue | agrandissement probable lors de la mise en page de la fiche | mesure des hautes fréquences (3,9 contre 7,6) : la source actuelle, plus nette, est gardée |
| 11 | Accueil : 3,5 Mo chargés à l'arrivée (bureau), 3D abandonnée sur mobile bridé | les quatre gros plans de la matière, superposés à l'ouverture, sont « dans l'écran » : le chargement différé ne s'appliquait pas ; ils disputaient le réseau à Three.js | seul le premier gros plan est demandé à l'arrivée ; les autres après l'intro ou dès le premier défilement, en priorité basse (`data-proche`) |
| 12 | Photo de l'œuvre téléchargée deux fois | le `TextureLoader` de Three.js fait une requête CORS (`crossOrigin = "anonymous"`) que le navigateur ne confond pas avec celle de la balise `<img>` | image chargée sans CORS (même domaine), à la même adresse et dans le même format (AVIF ou WebP) que celle choisie par la page |
| 13 | Téléphone : « Voir l'œuvre » et « Approcher la matière » hors de l'écran | la cimaise empilée dépasse un écran ; la scène étant fixe, on ne peut plus la faire défiler | en scène animée, l'œuvre prend la hauteur restante et le cartel se réduit (bloc « Scènes 01 et 02 » de globals.css) |
| 14 | Clavier et lecteurs d'écran : détails 2 à 4 de la matière inaccessibles | `visibility: hidden` sur les détails pas encore révélés | détails effacés (fenêtre fermée par `clip-path`, texte transparent, `pointer-events: none`) mais présents ; le focus amène le détail à l'écran |
| 15 | Après la correction 14, un détail révélé montrait le précédent à travers sa fenêtre | `clipPath = ''` retirait le style en ligne et rendait la main à la règle CSS qui ferme la fenêtre | `clipPath = 'none'` |
| 16 | « Approcher la matière » ne faisait rien | ancre vers une section superposée à l'ouverture : déjà « à l'écran » | le lien fait défiler jusqu'au premier détail |
| 17 | Prix affichés « 1250 € » au lieu de « 1 250 € » | `Intl.NumberFormat('fr-FR')` sépare les milliers par l'espace fine U+202F, absente des polices du site (Inter puis Instrument Sans) : rendue sans largeur | espace insécable ordinaire dans `prix()`, test dans `content/oeuvres.test.ts` |

