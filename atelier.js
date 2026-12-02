/**
 * Interface : relie la saisie, la composition (modele.js) et le dessin (affichage.js).
 */
(function (racine) {
  'use strict';

  const Matrices = racine.Matrices;
  const Modele = racine.Modele;
  const Affichage = racine.Affichage;
  const UI = racine.UI;

  const LETTRES = 'ABCDEFGHIJKL';
  const MAX_POINTS = 12;
  const MIN_POINTS = 3;

  let champs = [];
  const composition = new Modele.Composition();

  const el = {};

  function demarrer() {
    ['liste-points', 'btn-ajouter-point', 'msg-points', 'menu-transformations', 'msg-transfo',
      'canvas', 'historique', 'btn-annuler', 'btn-reinitialiser', 'matrice-totale',
      'explication-ordre', 'tableau-sommets', 'exemples'].forEach(function (id) {
      el[id] = document.getElementById(id);
    });

    construireMenu();
    chargerPoints(Modele.EXEMPLES.triangle.points);

    el['btn-ajouter-point'].addEventListener('click', function () {
      if (champs.length < MAX_POINTS) {
        champs.push({ x: '0', y: '0' });
        afficherChamps();
        rafraichir();
      }
    });
    el['btn-annuler'].addEventListener('click', function () {
      composition.annulerDerniere();
      rafraichir();
    });
    el['btn-reinitialiser'].addEventListener('click', function () {
      composition.reinitialiser();
      rafraichir();
    });
    el['exemples'].addEventListener('click', function (evenement) {
      const bouton = evenement.target.closest('button[data-exemple]');
      if (bouton) {
        jouerExemple(bouton.getAttribute('data-exemple'));
      }
    });
    rafraichir();
  }

  function chargerPoints(points) {
    champs = points.map(function (p) {
      return { x: Matrices.formaterNombre(p[0]), y: Matrices.formaterNombre(p[1]) };
    });
    afficherChamps();
  }

  function afficherChamps() {
    el['liste-points'].innerHTML = '';
    champs.forEach(function (champ, i) {
      const ligne = document.createElement('div');
      ligne.className = 'ligne-point';
      ligne.innerHTML =
        '<span class="nom-point">' + LETTRES[i] + '</span>' +
        '<label>x <input type="text" inputmode="text" autocomplete="off" value="' + champ.x + '" aria-label="x du point ' + LETTRES[i] + '"></label>' +
        '<label>y <input type="text" inputmode="text" autocomplete="off" value="' + champ.y + '" aria-label="y du point ' + LETTRES[i] + '"></label>' +
        '<button type="button" class="petit" aria-label="Supprimer le point ' + LETTRES[i] + '"' + (champs.length <= MIN_POINTS ? ' disabled' : '') + '>Retirer</button>';
      const entrees = ligne.querySelectorAll('input');
      entrees[0].addEventListener('input', function () { champ.x = entrees[0].value; rafraichir(); });
      entrees[1].addEventListener('input', function () { champ.y = entrees[1].value; rafraichir(); });
      ligne.querySelector('button').addEventListener('click', function () {
        if (champs.length > MIN_POINTS) {
          champs.splice(i, 1);
          afficherChamps();
          rafraichir();
        }
      });
      el['liste-points'].appendChild(ligne);
    });
    el['btn-ajouter-point'].disabled = champs.length >= MAX_POINTS;
  }

  function lirePoints() {
    const points = [];
    let probleme = '';
    champs.forEach(function (champ, i) {
      const x = Matrices.lireNombre(champ.x);
      const y = Matrices.lireNombre(champ.y);
      if (isNaN(x) || isNaN(y)) {
        probleme = probleme || 'Le point ' + LETTRES[i] + ' doit avoir deux nombres (par exemple 2 ou -1,5).';
      }
      points.push([x, y]);
    });
    if (champs.length < MIN_POINTS) {
      probleme = 'Il faut au moins ' + MIN_POINTS + ' points.';
    }
    el['msg-points'].textContent = probleme;
    return probleme ? null : points;
  }

  function construireMenu() {
    el['menu-transformations'].innerHTML = '';
    Matrices.CATALOGUE.forEach(function (definition, numero) {
      const carte = document.createElement('div');
      carte.className = 'carte-transfo';
      let champsParametres = '';
      definition.parametres.forEach(function (p) {
        champsParametres += '<label>' + p.label + ' <input type="text" inputmode="text" autocomplete="off" data-cle="' + p.cle +
          '" value="' + Matrices.formaterNombre(p.defaut) + '" aria-label="' + p.label + ' pour ' + definition.libelle + '"></label>';
      });
      carte.innerHTML =
        '<div class="nom-transfo"><span class="numero">' + (numero + 1) + '</span> ' + definition.libelle + '</div>' +
        '<div class="resume-transfo">' + definition.resume + '</div>' +
        '<div class="ligne-params">' + champsParametres +
        '<button type="button" class="appliquer">Appliquer</button></div>';
      carte.querySelector('button.appliquer').addEventListener('click', function () {
        appliquerTransformation(definition, carte);
      });
      el['menu-transformations'].appendChild(carte);
    });
  }

  function appliquerTransformation(definition, carte) {
    const parametres = {};
    let probleme = '';
    carte.querySelectorAll('input[data-cle]').forEach(function (champ) {
      const valeur = Matrices.lireNombre(champ.value);
      if (isNaN(valeur)) {
        probleme = 'Entrez un nombre pour ' + champ.getAttribute('data-cle') + ' (par exemple 2 ou -1,5).';
      }
      parametres[champ.getAttribute('data-cle')] = valeur;
    });
    el['msg-transfo'].textContent = probleme;
    if (probleme) {
      return;
    }
    composition.ajouter(definition.id, parametres);
    rafraichir();
  }

  function jouerExemple(nom) {
    const exemple = Modele.EXEMPLES[nom];
    chargerPoints(exemple.points);
    composition.reinitialiser();
    exemple.etapes.forEach(function (etape) {
      composition.ajouter(etape.id, etape.parametres);
    });
    rafraichir();
  }

  // Recalcule et met à jour tout l'affichage
  function rafraichir() {
    const originaux = lirePoints();
    const total = composition.matriceTotale();

    el['historique'].innerHTML = '';
    if (composition.etapes.length === 0) {
      el['historique'].innerHTML = '<li class="vide">Aucune transformation appliquée.</li>';
    }
    composition.etapes.forEach(function (etape) {
      const li = document.createElement('li');
      li.innerHTML = '<span>' + etape.nom + '</span>' + UI.htmlMatrice(etape.matrice, 'petite');
      el['historique'].appendChild(li);
    });
    el['btn-annuler'].disabled = composition.etapes.length === 0;
    el['btn-reinitialiser'].disabled = composition.etapes.length === 0;

    el['matrice-totale'].innerHTML = UI.htmlMatrice(total);
    const n = composition.etapes.length;
    if (n === 0) {
      el['explication-ordre'].textContent = 'Aucune transformation : la matrice totale est la matrice identité I.';
    } else if (n === 1) {
      el['explication-ordre'].textContent = 'Matrice totale = M₁ (la matrice de la transformation, passée en 3×3).';
    } else {
      const facteurs = [];
      for (let i = n; i >= 1; i--) { facteurs.push('M' + indice(i)); }
      el['explication-ordre'].textContent = 'Matrice totale = ' + facteurs.join(' × ') +
        '. La dernière transformation est écrite à gauche : la première agit en premier.';
    }

    if (!originaux) {
      el['tableau-sommets'].innerHTML = '';
      Affichage.dessiner(el['canvas'], { originaux: [], transformes: [] });
      return;
    }
    const transformes = composition.appliquerAuxPoints(originaux);
    Affichage.dessiner(el['canvas'], { originaux: originaux, transformes: transformes });

    let lignes = '<thead><tr><th>Sommet</th><th>Original</th><th>Transformé</th></tr></thead><tbody>';
    originaux.forEach(function (p, i) {
      lignes += '<tr><td>' + LETTRES[i] + '</td><td>(' + coord(p) + ')</td><td>' + LETTRES[i] + "' (" + coord(transformes[i]) + ')</td></tr>';
    });
    el['tableau-sommets'].innerHTML = lignes + '</tbody>';
  }

  function coord(p) {
    return UI.fmt(p[0]) + ' ; ' + UI.fmt(p[1]);
  }

  function indice(i) {
    return String(i).split('').map(function (chiffre) {
      return String.fromCharCode(0x2080 + Number(chiffre));
    }).join('');
  }

  racine.Atelier = { demarrer: demarrer, rafraichir: rafraichir, jouerExemple: jouerExemple };
})(window);
