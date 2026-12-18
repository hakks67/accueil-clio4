/* 1.0.8 points 22/23 de Hakan (18/12) : plus de raccourci Stations sur
   l'accueil ; Clio 3D tournable au doigt en bas de la tuile route.
   Modèle : « 2013 Renault Clio RS 200 » par Ddiaz Design (Sketchfab),
   licence CC-BY-NC-SA-4.0, pré-rendu en images légères (clio3d.webp,
   24 vues) pour ne pas alourdir le démarrage sur WebView 74. */
(function () {
  'use strict';
  var FRAME = 0; /* vue 3/4 avant par défaut */
  function fit(e) {
    var par = e.parentNode; if (!par || !par.clientHeight) return;
    var h = par.clientHeight * 0.52, w = h * 480 / 270;
    if (w > par.clientWidth * 0.86) { w = par.clientWidth * 0.86; h = w * 270 / 480; }
    e.style.width = Math.round(w) + 'px'; e.style.height = Math.round(h) + 'px';
  }
  function paint() {
    var pos = (FRAME / 23 * 100).toFixed(3) + '% 0';
    document.querySelectorAll('[data-clio3d]').forEach(function (e) {
      fit(e);
      if (e.style.backgroundPosition !== pos) e.style.backgroundPosition = pos;
    });
  }
  /* Chargement différé : l'image ne bloque pas le démarrage. */
  function arm() {
    document.querySelectorAll('[data-clio3d]').forEach(function (e) {
      if (!e.dataset.clio3dArmed) {
        e.dataset.clio3dArmed = '1';
        e.style.backgroundImage = 'url(clio3d.webp)';
      }
    });
    paint();
  }
  if (document.readyState === 'complete') setTimeout(arm, 600);
  else window.addEventListener('load', function () { setTimeout(arm, 600); });
  var renderBefore = window.render;
  if (renderBefore) window.render = function () {
    var out = renderBefore.apply(this, arguments);
    setTimeout(arm, 60);
    return out;
  };
  /* Rotation au doigt (glisser horizontal). */
  var drag = null;
  document.addEventListener('pointerdown', function (e) {
    var el = e.target.closest && e.target.closest('[data-clio3d]');
    if (!el) return;
    drag = { x: e.clientX, frame: FRAME };
    e.preventDefault(); e.stopPropagation();
  }, true);
  document.addEventListener('pointermove', function (e) {
    if (!drag) return;
    var d = Math.round((e.clientX - drag.x) / 14);
    FRAME = ((drag.frame + d) % 24 + 24) % 24;
    paint();
  }, true);
  document.addEventListener('pointerup', function () { drag = null; }, true);
  document.addEventListener('pointercancel', function () { drag = null; }, true);
  /* Point 22 : retirer un éventuel widget Stations déjà posé sur l'accueil
     (le programme reste dans l'onglet Route). Une seule fois. */
  try {
    if (!store.get('stationsHomeOff108', false)) {
      for (var i = 0; i < 8; i++) {
        var cfg = store.get('home_v2_' + i, null);
        if (cfg && cfg.pages) {
          cfg.pages.forEach(function (page) {
            for (var k = page.length - 1; k >= 0; k--) {
              var it = page[k];
              if (it && it.b && it.b.indexOf('stations') >= 0) {
                it.b = it.b.filter(function (x) { return x !== 'stations'; });
                if (!it.b.length) page.splice(k, 1);
              }
            }
          });
          store.set('home_v2_' + i, cfg);
        }
      }
      store.set('stationsHomeOff108', true);
    }
  } catch (e) { /* accueil inchangé si lecture impossible */ }
  window.Clio3d108 = { paint: paint, frame: function () { return FRAME; } };
})();
