# Visualiseur de transformations matricielles 2D

Deuxième livrable — Bachelier Informatique de gestion (IETCPS Charleroi), à remettre le 18 décembre 2026.

Application web (HTML5, CSS3, JavaScript, Canvas) qui montre l'effet de transformations matricielles sur un polygone dans un repère cartésien 2D.

## Lancer l'application
Ouvrir `index.html` dans un navigateur. Aucune installation, aucune bibliothèque.

## Ce que fait le programme
- saisie d'un polygone (**au moins 3 points**, reliés dans l'ordre de saisie) ;
- repère cartésien gradué avec le polygone **original** (pointillés orange) et le polygone **transformé** (bleu), qui reste toujours visible ;
- **9 transformations** : échelle horizontale (k), échelle verticale (k), translation (a, b), symétrie axe x, symétrie axe y, rotations 90°/180°/270° antihoraires, homothétie (k) ;
- **composition** : chaque transformation s'ajoute aux précédentes ; **historique** avec la matrice de chaque étape et **matrice totale** ;
- « Annuler la dernière » et « Revenir au polygone original » ;
- mise à jour **en temps réel** (aussi quand on modifie un point).

## Organisation du code
| Fichier | Rôle |
|---|---|
| `js/matrices.js` | **Calcul** : points, multiplication matrice × vecteur et matrice × matrice, les 9 matrices, catalogue |
| `js/modele.js` | **Composition** et historique (classe `Composition`), exemples de démonstration |
| `js/affichage.js` | **Dessin** Canvas (repère, graduations, polygones). Aucun calcul de matrice |
| `js/atelier.js`, `js/ui.js` | Interface : champs de saisie, menu, historique, tableau des sommets |
| `tests/tests.js` | 22 tests de la partie mathématique (`node tests/tests.js`) |
| `docs/DOCUMENTATION.md` | Documentation complète et démonstrations |

La logique (calculs) est séparée de l'affichage : `matrices.js` et `modele.js` fonctionnent sans navigateur.
