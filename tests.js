/**
 * Tests de la partie mathématique (aucun navigateur nécessaire).
 * Lancer :  node tests/tests.js
 */
const assert = require('assert');
const M = require('../js/matrices.js');
const { Composition, EXEMPLES } = require('../js/modele.js');

let reussis = 0;
function test(nom, f) {
  try { f(); reussis++; console.log('  ok  ' + nom); }
  catch (e) { console.error('  ÉCHEC  ' + nom + '\n        ' + e.message); process.exitCode = 1; }
}
const egal = (a, b) => assert.deepStrictEqual(a, b);
const appliquer = (mat, p) => M.depuisHomogene(M.multiplierMatriceVecteur(M.agrandirEn3x3(mat), M.versHomogene(p)));

console.log('Les 9 transformations, sur le point P(2, 1)');
test('1. Échelle horizontale k=3 : (6, 1)', () => egal(appliquer(M.echelleHorizontale(3), [2, 1]), [6, 1]));
test('2. Échelle verticale k=3 : (2, 3)', () => egal(appliquer(M.echelleVerticale(3), [2, 1]), [2, 3]));
test('3. Translation (3, −2) : (5, −1)', () => egal(appliquer(M.translation(3, -2), [2, 1]), [5, -1]));
test('4. Symétrie axe x : (2, −1)', () => egal(appliquer(M.symetrieAxeX(), [2, 1]), [2, -1]));
test('5. Symétrie axe y : (−2, 1)', () => egal(appliquer(M.symetrieAxeY(), [2, 1]), [-2, 1]));
test('6. Rotation 90° antihoraire : (−1, 2)', () => egal(appliquer(M.rotation90(), [2, 1]), [-1, 2]));
test('7. Rotation 180° : (−2, −1)', () => egal(appliquer(M.rotation180(), [2, 1]), [-2, -1]));
test('8. Rotation 270° antihoraire : (1, −2)', () => egal(appliquer(M.rotation270(), [2, 1]), [1, -2]));
test('9. Homothétie k=3 : (6, 3)', () => egal(appliquer(M.homothetie(3), [2, 1]), [6, 3]));

console.log('\nCalcul matriciel');
test('Matrice × vecteur', () => egal(M.multiplierMatriceVecteur([[1, 2], [3, 4]], [5, 6]), [17, 39]));
test('Produit de matrices (non commutatif)', () => {
  const A = [[1, 2], [3, 4]], B = [[0, 1], [1, 0]];
  egal(M.multiplierMatrices(A, B), [[2, 1], [4, 3]]);
  egal(M.multiplierMatrices(B, A), [[3, 4], [1, 2]]);
});
test('Quatre rotations de 90° = identité', () => {
  let R = M.identite(2);
  for (let i = 0; i < 4; i++) { R = M.multiplierMatrices(M.rotation90(), R); }
  egal(R, M.identite(2));
});
test('Rotation 90° puis rotation 90° = rotation 180°', () => egal(M.multiplierMatrices(M.rotation90(), M.rotation90()), M.rotation180()));
test('La translation est bien en coordonnées homogènes (3×3)', () => egal(M.translation(3, -2), [[1, 0, 3], [0, 1, -2], [0, 0, 1]]));

console.log('\nComposition : T₂ ∘ T₁ = T₂ × T₁ (T₁ agit en premier)');
test('Rotation puis translation ≠ translation puis rotation', () => {
  const pts = [[1, 1], [4, 1], [2, 3]];
  const a = new Composition(); a.ajouter('rotation-90', {}); a.ajouter('translation', { a: 3, b: -2 });
  const b = new Composition(); b.ajouter('translation', { a: 3, b: -2 }); b.ajouter('rotation-90', {});
  egal(a.appliquerAuxPoints(pts), [[2, -1], [2, 2], [0, 0]]);
  egal(b.appliquerAuxPoints(pts), [[1, 4], [1, 7], [-1, 5]]);
});
test('La matrice totale appliquée d\'un coup donne le même résultat que pas à pas', () => {
  const pts = [[1, 1], [4, 1], [2, 3]];
  const c = new Composition();
  c.ajouter('echelle-h', { k: 2 }); c.ajouter('rotation-90', {}); c.ajouter('translation', { a: 3, b: -2 });
  let pas = pts;
  c.etapes.forEach(e => { pas = pas.map(p => appliquer(e.matrice, p)); });
  egal(c.appliquerAuxPoints(pts), pas);
});
test('Annuler et réinitialiser', () => {
  const c = new Composition(); c.ajouter('rotation-180', {}); c.ajouter('homothetie', { k: 2 });
  c.annulerDerniere(); egal(c.etapes.length, 1);
  c.reinitialiser(); egal(c.matriceTotale(), M.identite(3));
});
test('Un paramètre manquant est refusé', () => assert.throws(() => new Composition().ajouter('translation', { a: 1 })));

console.log('\nLes démonstrations du livrable');
function jouer(nom) { const e = EXEMPLES[nom], c = new Composition(); e.etapes.forEach(s => c.ajouter(s.id, s.parametres)); return c.appliquerAuxPoints(e.points); }
test('Démo 1 : triangle, 3 transformations', () => egal(jouer('triangle'), [[2, 0], [2, 6], [0, 2]]));
test('Démo 2 : quadrilatère, 2 transformations', () => egal(jouer('quadrilatere'), [[-1, 2], [-4, 2], [-5, 6], [-2, 6]]));
test('Démo 3 : rotation puis translation', () => egal(jouer('rotation-puis-translation'), [[2, -1], [2, 2], [0, 0]]));
test('Démo 3 (comparaison) : translation puis rotation', () => egal(jouer('translation-puis-rotation'), [[1, 4], [1, 7], [-1, 5]]));

console.log('\n' + reussis + ' tests réussis' + (process.exitCode ? ', avec des échecs.' : ', aucun échec.'));
