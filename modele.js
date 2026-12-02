/**
 * Composition de transformations et historique (sans affichage).
 * T₂ ∘ T₁ : on applique T₁ puis T₂, soit la matrice T₂ × T₁.
 */
(function (racine, fabrique) {
  if (typeof module === 'object' && module.exports) {
    module.exports = fabrique(require('./matrices.js'));
  } else {
    racine.Modele = fabrique(racine.Matrices);
  }
})(typeof self !== 'undefined' ? self : this, function (Matrices) {
  'use strict';

  class Composition {
    constructor() {
      this.etapes = [];
    }

    ajouter(id, parametres) {
      const definition = Matrices.trouverTransformation(id);
      const valeurs = parametres || {};
      for (const p of definition.parametres) {
        if (typeof valeurs[p.cle] !== 'number' || !isFinite(valeurs[p.cle])) {
          throw new Error('Le paramètre ' + p.label + ' doit être un nombre.');
        }
      }
      this.etapes.push({
        id: id,
        nom: definition.etiquette(valeurs),
        parametres: valeurs,
        matrice: definition.creer(valeurs)
      });
    }

    annulerDerniere() {
      this.etapes.pop();
    }

    reinitialiser() {
      this.etapes = [];
    }

    // M_totale = Mₙ × … × M₁ (la dernière transformation est à gauche)
    matriceTotale() {
      let total = Matrices.identite(3);
      for (const etape of this.etapes) {
        total = Matrices.multiplierMatrices(Matrices.agrandirEn3x3(etape.matrice), total);
      }
      return total;
    }

    // P' = M_totale · (x, y, 1)
    appliquerAuxPoints(points) {
      const M = this.matriceTotale();
      return points.map(function (p) {
        return Matrices.depuisHomogene(Matrices.multiplierMatriceVecteur(M, Matrices.versHomogene(p)));
      });
    }
  }

  // Exemples de démonstration
  const EXEMPLES = {
    triangle: {
      titre: 'Triangle avec 3 transformations',
      points: [[1, 1], [4, 1], [2, 3]],
      etapes: [
        { id: 'echelle-h', parametres: { k: 2 } },
        { id: 'rotation-90', parametres: {} },
        { id: 'translation', parametres: { a: 3, b: -2 } }
      ]
    },
    quadrilatere: {
      titre: 'Quadrilatère avec 2 transformations',
      points: [[1, 1], [4, 1], [5, 3], [2, 3]],
      etapes: [
        { id: 'echelle-v', parametres: { k: 2 } },
        { id: 'symetrie-y', parametres: {} }
      ]
    },
    'rotation-puis-translation': {
      titre: 'Rotation puis translation',
      points: [[1, 1], [4, 1], [2, 3]],
      etapes: [
        { id: 'rotation-90', parametres: {} },
        { id: 'translation', parametres: { a: 3, b: -2 } }
      ]
    },
    'translation-puis-rotation': {
      titre: 'Translation puis rotation (ordre inversé)',
      points: [[1, 1], [4, 1], [2, 3]],
      etapes: [
        { id: 'translation', parametres: { a: 3, b: -2 } },
        { id: 'rotation-90', parametres: {} }
      ]
    }
  };

  return { Composition: Composition, EXEMPLES: EXEMPLES };
});
