# Documentation — Visualiseur de transformations matricielles 2D

## 1. Instructions d'utilisation
1. Ouvrir `index.html`.
2. **Le polygone** : modifier les coordonnées x et y des points A, B, C… (« + Ajouter un point » pour en avoir plus, « Retirer » pour en enlever ; minimum 3). Les points sont reliés dans l'ordre. Les nombres peuvent s'écrire `2`, `-1,5` ou `-1.5`.
3. **Les transformations** : chaque carte du menu a son bouton « Appliquer ». Pour les transformations à paramètre, remplir d'abord le champ : `k` pour les échelles et l'homothétie, `a` et `b` pour la translation.
4. **Le repère** montre le polygone original (pointillés orange) et le polygone transformé (bleu). Il s'agrandit tout seul pour que tout reste visible.
5. **L'historique** liste les transformations dans l'ordre où elles ont été appliquées, avec leur matrice. « Annuler la dernière » retire la dernière ; « Revenir au polygone original » vide l'historique.
6. **Matrice totale** et **tableau des sommets** (original → transformé) sont mis à jour en temps réel.
7. Les boutons « Démo » chargent les exemples ci-dessous.

## 2. Implémentation des matrices de transformation
**Conventions** (celles du cours) : un point est un **vecteur-colonne** `(x ; y)`, la matrice se place à **gauche** (`P' = M · P`), les rotations sont **antihoraires** et centrées à l'origine.

**Matrice × vecteur** (`multiplierMatriceVecteur`) : chaque nombre du résultat est « ligne de la matrice × colonne du vecteur », par exemple `x' = m₁₁·x + m₁₂·y`.

| # | Transformation | Matrice | Effet |
|---|---|---|---|
| 1 | Échelle horizontale k | `(k 0 / 0 1)` | x' = k·x, y' = y |
| 2 | Échelle verticale k | `(1 0 / 0 k)` | x' = x, y' = k·y |
| 3 | Translation (a, b) | `(1 0 a / 0 1 b / 0 0 1)` | x' = x + a, y' = y + b |
| 4 | Symétrie axe x | `(1 0 / 0 −1)` | (x, y) → (x, −y) |
| 5 | Symétrie axe y | `(−1 0 / 0 1)` | (x, y) → (−x, y) |
| 6 | Rotation 90° | `(0 −1 / 1 0)` | (x, y) → (−y, x) |
| 7 | Rotation 180° | `(−1 0 / 0 −1)` | (x, y) → (−x, −y) |
| 8 | Rotation 270° | `(0 1 / −1 0)` | (x, y) → (y, −x) |
| 9 | Homothétie k | `(k 0 / 0 k)` | (x, y) → (k·x, k·y) |

**Translation et coordonnées homogènes.** Une matrice 2 × 2 laisse toujours l'origine en place : elle ne peut pas déplacer le plan. On ajoute donc un 1 au point, `(x ; y ; 1)`, et on utilise une matrice 3 × 3. Pour pouvoir composer toutes les transformations ensemble, les matrices 2 × 2 sont agrandies en 3 × 3 (`agrandirEn3x3` : on ajoute `0 0` à droite, `0 0` en bas et un `1` dans le coin).

**Composition.** `T₂ ∘ T₁` signifie « d'abord T₁, puis T₂ » et se calcule `T₂ × T₁` : la dernière transformation est écrite à gauche. La classe `Composition` garde la matrice totale `M_totale = Mₙ × … × M₂ × M₁` (au départ : l'identité) et l'applique à chaque point.

## 3. Exemples de compositions (démonstrations)
Les résultats ci-dessous sont aussi vérifiés par `tests/tests.js`.

### Démo 1 — Triangle quelconque, 3 transformations
Triangle A(1, 1), B(4, 1), C(2, 3) → échelle horizontale k = 2 → rotation 90° → translation (3, −2).
Résultat : A'(2, 0), B'(2, 6), C'(0, 2). Matrice totale `(0 −1 3 / 2 0 −2 / 0 0 1)`.

![démo 1](img/demo1-triangle.png)

### Démo 2 — Quadrilatère, composition de 2 transformations
Quadrilatère A(1, 1), B(4, 1), C(5, 3), D(2, 3) → échelle verticale k = 2 → symétrie par rapport à l'axe y.
Résultat : A'(−1, 2), B'(−4, 2), C'(−5, 6), D'(−2, 6).

![démo 2](img/demo2-quadrilatere.png)

### Démo 3 — Translation combinée avec une rotation
Même triangle A(1, 1), B(4, 1), C(2, 3), deux ordres possibles :
- **rotation 90° puis translation (3, −2)** : A'(2, −1), B'(2, 2), C'(0, 0) ;
- **translation (3, −2) puis rotation 90°** : A'(1, 4), B'(1, 7), C'(−1, 5).

Les résultats sont différents : l'ordre compte, car `T₂ × T₁ ≠ T₁ × T₂` (le produit de matrices n'est pas commutatif).

![démo 3a](img/demo3a-rotation-puis-translation.png)
![démo 3b](img/demo3b-translation-puis-rotation.png)
