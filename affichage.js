/**
 * Dessin du repère gradué et des polygones (Canvas).
 */
(function (racine) {
  'use strict';

  const COULEURS = {
    fond: '#ffffff',
    grille: '#e6e6e6',
    axe: '#333333',
    texte: '#333333',
    original: '#d97706',
    originalFond: 'rgba(217, 119, 6, 0.12)',
    transforme: '#1d4ed8',
    transformeFond: 'rgba(29, 78, 216, 0.14)',
    point: '#111111'
  };

  function formater(x) {
    return racine.Matrices.formaterNombre(x);
  }

  // Limites du repère : tous les points restent visibles
  function calculerVue(scene) {
    const tous = [[0, 0]]
      .concat(scene.originaux || [])
      .concat(scene.transformes || [])
      .concat((scene.points || []).map(function (p) { return [p.x, p.y]; }));
    let xmin = Infinity, xmax = -Infinity, ymin = Infinity, ymax = -Infinity;
    tous.forEach(function (p) {
      xmin = Math.min(xmin, p[0]);
      xmax = Math.max(xmax, p[0]);
      ymin = Math.min(ymin, p[1]);
      ymax = Math.max(ymax, p[1]);
    });
    const marge = Math.max(1, 0.15 * Math.max(xmax - xmin, ymax - ymin));
    return { xmin: xmin - marge, xmax: xmax + marge, ymin: ymin - marge, ymax: ymax + marge };
  }

  function pasGraduation(etendue) {
    const cible = etendue / 8;
    const puissance = Math.pow(10, Math.floor(Math.log10(cible)));
    const candidats = [1, 2, 5, 10];
    for (let i = 0; i < candidats.length; i++) {
      if (candidats[i] * puissance >= cible) {
        return candidats[i] * puissance;
      }
    }
    return 10 * puissance;
  }

  function dessinerPolygone(ctx, pixels, couleurTrait, couleurFond, pointille) {
    if (pixels.length === 0) {
      return;
    }
    ctx.beginPath();
    pixels.forEach(function (p, i) {
      if (i === 0) { ctx.moveTo(p[0], p[1]); } else { ctx.lineTo(p[0], p[1]); }
    });
    ctx.closePath();
    ctx.fillStyle = couleurFond;
    ctx.fill();
    ctx.setLineDash(pointille ? [7, 5] : []);
    ctx.strokeStyle = couleurTrait;
    ctx.lineWidth = pointille ? 2 : 2.6;
    ctx.stroke();
    ctx.setLineDash([]);
  }

  function etiquetteSommets(ctx, pixels, noms, couleur) {
    let cx = 0, cy = 0;
    pixels.forEach(function (p) { cx += p[0]; cy += p[1]; });
    cx /= pixels.length;
    cy /= pixels.length;
    ctx.fillStyle = couleur;
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    pixels.forEach(function (p, i) {
      let dx = p[0] - cx, dy = p[1] - cy;
      const longueur = Math.hypot(dx, dy) || 1;
      dx = dx / longueur * 15;
      dy = dy / longueur * 15;
      ctx.beginPath();
      ctx.arc(p[0], p[1], 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillText(noms[i], p[0] + dx, p[1] + dy);
    });
  }

  // Redessine dès que la taille du canvas change (premier affichage compris).
  function surveiller(canvas) {
    if (canvas._surveille || typeof racine.ResizeObserver !== 'function') {
      return;
    }
    canvas._surveille = true;
    new racine.ResizeObserver(function () {
      if (canvas._scene) {
        dessiner(canvas, canvas._scene);
      }
    }).observe(canvas);
  }

  function dessiner(canvas, scene) {
    canvas._scene = scene;
    canvas.setAttribute('data-plan', '1');
    surveiller(canvas);
    const dpr = racine.devicePixelRatio || 1;
    const largeur = canvas.clientWidth;
    const hauteur = canvas.clientHeight;
    if (!largeur || !hauteur) {
      return; // la zone est cachée : on redessinera quand elle sera visible
    }
    canvas.width = Math.round(largeur * dpr);
    canvas.height = Math.round(hauteur * dpr);
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = COULEURS.fond;
    ctx.fillRect(0, 0, largeur, hauteur);

    const vue = scene.vue || calculerVue(scene);
    // Conversion maths → pixels : l'axe y du canvas est orienté vers le bas
    const echelle = Math.min(largeur / (vue.xmax - vue.xmin), hauteur / (vue.ymax - vue.ymin));
    const centreX = (vue.xmin + vue.xmax) / 2;
    const centreY = (vue.ymin + vue.ymax) / 2;
    function versPixel(x, y) {
      return [largeur / 2 + (x - centreX) * echelle, hauteur / 2 - (y - centreY) * echelle];
    }

    const visibleX = largeur / (2 * echelle);
    const visibleY = hauteur / (2 * echelle);
    const x0 = centreX - visibleX, x1 = centreX + visibleX;
    const y0 = centreY - visibleY, y1 = centreY + visibleY;
    const pas = pasGraduation(Math.max(x1 - x0, y1 - y0) * (scene.petit ? 0.9 : 1));

    ctx.lineWidth = 1;
    ctx.strokeStyle = COULEURS.grille;
    ctx.fillStyle = COULEURS.texte;
    ctx.font = '12px system-ui, sans-serif';
    const origine = versPixel(0, 0);
    const axeY = Math.min(Math.max(origine[1], 14), hauteur - 14);
    const axeX = Math.min(Math.max(origine[0], 22), largeur - 6);
    for (let i = Math.ceil(x0 / pas); i <= Math.floor(x1 / pas); i++) {
      const p = versPixel(i * pas, 0);
      ctx.beginPath();
      ctx.moveTo(p[0], 0);
      ctx.lineTo(p[0], hauteur);
      ctx.stroke();
      if (i !== 0) {
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillText(formater(i * pas), Math.min(Math.max(p[0], 14), largeur - 14), Math.min(axeY + 4, hauteur - 16));
      }
    }
    for (let j = Math.ceil(y0 / pas); j <= Math.floor(y1 / pas); j++) {
      const p = versPixel(0, j * pas);
      ctx.beginPath();
      ctx.moveTo(0, p[1]);
      ctx.lineTo(largeur, p[1]);
      ctx.stroke();
      if (j !== 0) {
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';
        ctx.fillText(formater(j * pas), axeX - 5, p[1]);
      }
    }
    ctx.textAlign = 'right';
    ctx.textBaseline = 'top';
    ctx.fillText('0', axeX - 5, axeY + 4);

    ctx.strokeStyle = COULEURS.axe;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, origine[1]);
    ctx.lineTo(largeur, origine[1]);
    ctx.moveTo(origine[0], 0);
    ctx.lineTo(origine[0], hauteur);
    ctx.stroke();
    ctx.fillStyle = COULEURS.axe;
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'bottom';
    ctx.fillText('x', largeur - 6, Math.min(Math.max(origine[1], 20), hauteur - 4) - 4);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText('y', Math.min(Math.max(origine[0], 4), largeur - 16) + 6, 4);

    const originaux = (scene.originaux || []).map(function (p) { return versPixel(p[0], p[1]); });
    const transformes = (scene.transformes || []).map(function (p) { return versPixel(p[0], p[1]); });
    const lettres = 'ABCDEFGHIJKL';
    dessinerPolygone(ctx, transformes, COULEURS.transforme, COULEURS.transformeFond, false);
    dessinerPolygone(ctx, originaux, COULEURS.original, COULEURS.originalFond, true);
    if (originaux.length) {
      etiquetteSommets(ctx, originaux, originaux.map(function (_, i) { return lettres[i % 12]; }), COULEURS.original);
    }
    const confondus = transformes.every(function (p, i) { return originaux[i] && p[0] === originaux[i][0] && p[1] === originaux[i][1]; });
    if (transformes.length && !confondus) {
      etiquetteSommets(ctx, transformes, transformes.map(function (_, i) { return lettres[i % 12] + "'"; }), COULEURS.transforme);
    }

    (scene.points || []).forEach(function (pt) {
      const p = versPixel(pt.x, pt.y);
      ctx.fillStyle = pt.couleur || COULEURS.point;
      ctx.beginPath();
      ctx.arc(p[0], p[1], 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = 'bold 14px system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'bottom';
      ctx.fillText(pt.nom || '', p[0] + 8, p[1] - 6);
    });
  }

  function redessinerTout() {
    document.querySelectorAll('canvas[data-plan]').forEach(function (canvas) {
      if (canvas._scene) {
        dessiner(canvas, canvas._scene);
      }
    });
  }
  racine.addEventListener('resize', redessinerTout);
  racine.addEventListener('load', redessinerTout);

  racine.Affichage = { dessiner: dessiner, redessinerTout: redessinerTout };
})(window);
