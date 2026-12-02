/**
 * Utilitaires d'affichage : nombres et matrices en tableau HTML.
 */
(function (racine) {
  'use strict';

  function fmt(x) {
    return racine.Matrices.formaterNombre(x).replace('-', '−');
  }

  function htmlMatrice(M, classe) {
    const lignes = M.map(function (ligne) {
      return '<tr>' + ligne.map(function (v) { return '<td>' + fmt(v) + '</td>'; }).join('') + '</tr>';
    }).join('');
    return '<table class="mat ' + (classe || '') + '"><tbody>' + lignes + '</tbody></table>';
  }

  racine.UI = { fmt: fmt, htmlMatrice: htmlMatrice };
})(window);
