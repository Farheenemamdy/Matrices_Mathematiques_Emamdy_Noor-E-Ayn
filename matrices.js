/**
 * Calculs matriciels et matrices de transformation (sans affichage).
 * Conventions : points en vecteurs-colonnes, P' = M · P, rotations antihoraires.
 */
(function (racine, fabrique) {
  if (typeof module === 'object' && module.exports) {
    module.exports = fabrique();
  } else {
    racine.Matrices = fabrique();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // (x, y) devient (x, y, 1)
  function versHomogene(point) {
    return [point[0], point[1], 1];
  }

  function depuisHomogene(vecteur) {
    return [vecteur[0], vecteur[1]];
  }

  // Évite « -0 » et les erreurs d'arrondi
  function nettoyer(nombre) {
    const arrondi = Math.round(nombre * 1e10) / 1e10;
    return arrondi === 0 ? 0 : arrondi;
  }

  // Produit matrice × vecteur, ligne par colonne
  function multiplierMatriceVecteur(M, v) {
    if (M[0].length !== v.length) {
      throw new Error('Dimensions incompatibles : ' + M[0].length + ' colonnes mais ' + v.length + ' composantes.');
    }
    const resultat = [];
    for (let i = 0; i < M.length; i++) {
      let somme = 0;
      for (let k = 0; k < v.length; k++) {
        somme += M[i][k] * v[k];
      }
      resultat.push(nettoyer(somme));
    }
    return resultat;
  }

  // Produit A × B (colonnes de A = lignes de B)
  function multiplierMatrices(A, B) {
    const m = A.length;
    const p = A[0].length;
    const n = B[0].length;
    if (p !== B.length) {
      throw new Error('Produit impossible : A a ' + p + ' colonnes, B a ' + B.length + ' lignes.');
    }
    const C = [];
    for (let i = 0; i < m; i++) {
      const ligne = [];
      for (let j = 0; j < n; j++) {
        let somme = 0;
        for (let k = 0; k < p; k++) {
          somme += A[i][k] * B[k][j];
        }
        ligne.push(nettoyer(somme));
      }
      C.push(ligne);
    }
    return C;
  }

  function identite(n) {
    const I = [];
    for (let i = 0; i < n; i++) {
      const ligne = [];
      for (let j = 0; j < n; j++) {
        ligne.push(i === j ? 1 : 0);
      }
      I.push(ligne);
    }
    return I;
  }

  // Complète une matrice 2×2 en 3×3 pour la composer avec la translation
  function agrandirEn3x3(M) {
    if (M.length === 3) {
      return M;
    }
    return [
      [M[0][0], M[0][1], 0],
      [M[1][0], M[1][1], 0],
      [0, 0, 1]
    ];
  }

  // x' = k·x, y' = y
  function echelleHorizontale(k) {
    return [[k, 0], [0, 1]];
  }

  // x' = x, y' = k·y
  function echelleVerticale(k) {
    return [[1, 0], [0, k]];
  }

  // Coordonnées homogènes : x' = x + a, y' = y + b
  function translation(a, b) {
    return [[1, 0, a], [0, 1, b], [0, 0, 1]];
  }

  // y' = −y
  function symetrieAxeX() {
    return [[1, 0], [0, -1]];
  }

  // x' = −x
  function symetrieAxeY() {
    return [[-1, 0], [0, 1]];
  }

  // (x, y) devient (−y, x)
  function rotation90() {
    return [[0, -1], [1, 0]];
  }

  // (x, y) devient (−x, −y)
  function rotation180() {
    return [[-1, 0], [0, -1]];
  }

  // (x, y) devient (y, −x)
  function rotation270() {
    return [[0, 1], [-1, 0]];
  }

  // (x, y) devient (k·x, k·y)
  function homothetie(k) {
    return [[k, 0], [0, k]];
  }

  function fmt(x) {
    return formaterNombre(x);
  }

  const CATALOGUE = [
    {
      id: 'echelle-h',
      libelle: "Changement d'échelle horizontal",
      resume: 'x devient k·x',
      parametres: [{ cle: 'k', label: 'k', defaut: 2 }],
      creer: function (p) { return echelleHorizontale(p.k); },
      etiquette: function (p) { return 'Échelle horizontale (k = ' + fmt(p.k) + ')'; }
    },
    {
      id: 'echelle-v',
      libelle: "Changement d'échelle vertical",
      resume: 'y devient k·y',
      parametres: [{ cle: 'k', label: 'k', defaut: 2 }],
      creer: function (p) { return echelleVerticale(p.k); },
      etiquette: function (p) { return 'Échelle verticale (k = ' + fmt(p.k) + ')'; }
    },
    {
      id: 'translation',
      libelle: 'Translation',
      resume: 'on glisse de (a, b)',
      parametres: [{ cle: 'a', label: 'a', defaut: 3 }, { cle: 'b', label: 'b', defaut: -2 }],
      creer: function (p) { return translation(p.a, p.b); },
      etiquette: function (p) { return 'Translation (' + fmt(p.a) + ', ' + fmt(p.b) + ')'; }
    },
    {
      id: 'symetrie-x',
      libelle: "Symétrie par rapport à l'axe x",
      resume: 'y change de signe',
      parametres: [],
      creer: function () { return symetrieAxeX(); },
      etiquette: function () { return "Symétrie par rapport à l'axe x"; }
    },
    {
      id: 'symetrie-y',
      libelle: "Symétrie par rapport à l'axe y",
      resume: 'x change de signe',
      parametres: [],
      creer: function () { return symetrieAxeY(); },
      etiquette: function () { return "Symétrie par rapport à l'axe y"; }
    },
    {
      id: 'rotation-90',
      libelle: 'Rotation de 90°',
      resume: 'quart de tour antihoraire',
      parametres: [],
      creer: function () { return rotation90(); },
      etiquette: function () { return 'Rotation de 90°'; }
    },
    {
      id: 'rotation-180',
      libelle: 'Rotation de 180°',
      resume: 'demi-tour',
      parametres: [],
      creer: function () { return rotation180(); },
      etiquette: function () { return 'Rotation de 180°'; }
    },
    {
      id: 'rotation-270',
      libelle: 'Rotation de 270°',
      resume: 'trois quarts de tour antihoraire',
      parametres: [],
      creer: function () { return rotation270(); },
      etiquette: function () { return 'Rotation de 270°'; }
    },
    {
      id: 'homothetie',
      libelle: 'Homothétie',
      resume: 'x et y multipliés par k',
      parametres: [{ cle: 'k', label: 'k', defaut: 2 }],
      creer: function (p) { return homothetie(p.k); },
      etiquette: function (p) { return 'Homothétie (k = ' + fmt(p.k) + ')'; }
    }
  ];

  function trouverTransformation(id) {
    for (let i = 0; i < CATALOGUE.length; i++) {
      if (CATALOGUE[i].id === id) {
        return CATALOGUE[i];
      }
    }
    throw new Error('Transformation inconnue : ' + id);
  }

  // Accepte la virgule décimale ; NaN si ce n'est pas un nombre
  function lireNombre(texte) {
    const propre = String(texte).trim().replace(',', '.');
    if (!/^[-+]?(\d+(\.\d*)?|\.\d+)$/.test(propre)) {
      return NaN;
    }
    return Number(propre);
  }

  function formaterNombre(x) {
    if (Number.isInteger(x)) {
      return String(x);
    }
    return String(parseFloat(x.toFixed(3))).replace('.', ',');
  }

  return {
    versHomogene: versHomogene,
    depuisHomogene: depuisHomogene,
    nettoyer: nettoyer,
    multiplierMatriceVecteur: multiplierMatriceVecteur,
    multiplierMatrices: multiplierMatrices,
    identite: identite,
    agrandirEn3x3: agrandirEn3x3,
    echelleHorizontale: echelleHorizontale,
    echelleVerticale: echelleVerticale,
    translation: translation,
    symetrieAxeX: symetrieAxeX,
    symetrieAxeY: symetrieAxeY,
    rotation90: rotation90,
    rotation180: rotation180,
    rotation270: rotation270,
    homothetie: homothetie,
    CATALOGUE: CATALOGUE,
    trouverTransformation: trouverTransformation,
    lireNombre: lireNombre,
    formaterNombre: formaterNombre
  };
});
