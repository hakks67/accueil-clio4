/* 1.0.8 points 22/23 de Hakan (18/12) : plus de raccourci Stations sur
   l'accueil ; Clio 3D tournable au doigt en bas de la tuile route.
   Modèle : « 2013 Renault Clio RS 200 » par Ddiaz Design (Sketchfab),
   licence CC-BY-NC-SA-4.0, pré-rendu en images légères (clio3d.webp,
   24 vues) pour ne pas alourdir le démarrage sur WebView 74. */
(function () {
  'use strict';
  var FRAME = 10; /* 1.0.9 : vue arrière bien droite, centrée dans l'axe de la route (180°, demande Hakan 19/12) */
  var YAW = 0, manualUntil = 0; /* angle de la route ; après un glisser au doigt, retour à l'alignement */
  function roadYaw(e) {
    var cv = e.parentNode && e.parentNode.querySelector('canvas[data-road]');
    if (cv && isFinite(cv.driverYaw789)) return Math.max(-30, Math.min(30, cv.driverYaw789));
    /* Décor classique : la route se courbe (bend du décor 721), la voiture suit. */
    try {
      if (window.store && store.get('on_14', true) === false) return 0;
      var d = window.RoadMotion734 && RoadMotion734.metres;
      if (!isFinite(d)) return 0;
      var par = e.parentNode, W = (par && par.clientWidth) || 500, H = (par && par.clientHeight) || 340;
      return Math.atan2(Math.sin(d * 0.0015) * W * 0.065, H * 0.64) * 180 / Math.PI;
    } catch (err) { return 0; }
  }
  function fit(e) {
    var par = e.parentNode; if (!par || !par.clientHeight) return;
    /* 1.0.9 : taille par rapport à la route (demande Hakan 19/12, pas plus grande que la voie) */
    var h = par.clientHeight * 0.36, w = h * 480 / 270;
    if (w > par.clientWidth * 0.60) { w = par.clientWidth * 0.60; h = w * 270 / 480; }
    e.style.width = Math.round(w) + 'px'; e.style.height = Math.round(h) + 'px';
  }
  function paint() {
    document.querySelectorAll('[data-clio3d]').forEach(function (e) {
      fit(e);
      var manual = Date.now() < manualUntil, frame = FRAME, tilt = 0;
      if (!manual) {
        var target = roadYaw(e);
        YAW += (target - YAW) * 0.35; if (Math.abs(target - YAW) < 0.05) YAW = target;
        var step = Math.round(YAW / 15);
        frame = ((10 + step) % 24 + 24) % 24;
        tilt = Math.max(-7.5, Math.min(7.5, YAW - step * 15));
        FRAME = frame;
      }
      var pos = (frame / 23 * 100).toFixed(3) + '% 0';
      if (e.style.backgroundPosition !== pos) e.style.backgroundPosition = pos;
      var cv = e.parentNode && e.parentNode.querySelector('canvas[data-road]');
      /* roadCar731.x est le centre de la voie de droite fourni par le décor
         (demande Hakan 19/12 : centrée à droite de la route, sans inversion) */
      var cx = cv && cv.roadCar731 && isFinite(cv.roadCar731.x) ? Math.max(30, Math.min(70, cv.roadCar731.x * 100)) : 57;
      e.style.left = cx + '%';
      e.style.transform = 'translateX(-50%) rotate(' + tilt.toFixed(2) + 'deg)';
      e.dataset.clioYaw = YAW.toFixed(1);
    });
  }
  setInterval(function () { if (document.querySelector('[data-clio3d]')) paint(); }, 120);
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
    drag = { x: e.clientX, frame: FRAME }; manualUntil = Date.now() + 60000;
    e.preventDefault(); e.stopPropagation();
  }, true);
  document.addEventListener('pointermove', function (e) {
    if (!drag) return;
    var d = Math.round((e.clientX - drag.x) / 14);
    FRAME = ((drag.frame + d) % 24 + 24) % 24;
    paint();
  }, true);
  document.addEventListener('pointerup', function () { if (drag) manualUntil = Date.now() + 2500; drag = null; }, true);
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
  window.Clio3d108 = { paint: paint, frame: function () { return FRAME; }, yaw: function () { return YAW; } };
})();
