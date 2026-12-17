/* Compatibilité WebView 74 (autoradio de Hakan : Android 10, Chrome 74).
   Chargé en tout premier, en syntaxe ancienne volontairement :
   - polyfills des API postérieures à Chrome 74 utilisées par l'app ;
   - journal de démarrage visible : si l'écran reste vide, on affiche
     l'erreur au lieu d'un fond muet (photo de Hakan = diagnostic).
   Aucune fonction supprimée : dégradation propre seulement. */
(function () {
  'use strict';
  var erreurs = [];
  window.__boot74Erreurs = erreurs;
  function noter(msg) {
    try {
      var s = String(msg || 'erreur inconnue').slice(0, 300);
      if (erreurs.indexOf(s) < 0 && erreurs.length < 12) erreurs.push(s);
    } catch (e) { /* rien */ }
  }
  window.addEventListener('error', function (ev) {
    if (ev && ev.target && ev.target !== window && ev.target.src) noter('Chargement impossible : ' + ev.target.src);
    else noter((ev && ev.message ? ev.message : 'erreur') + (ev && ev.filename ? ' (' + String(ev.filename).split('/').pop() + ':' + ev.lineno + ')' : ''));
  }, true);
  window.addEventListener('unhandledrejection', function (ev) {
    noter('Promesse rejetée : ' + (ev && ev.reason && ev.reason.message ? ev.reason.message : ev && ev.reason));
  });

  /* ---- Polyfills post-Chrome 74 ---- */
  if (!Array.prototype.at) {
    Object.defineProperty(Array.prototype, 'at', { writable: true, configurable: true, value: function (n) {
      n = Math.trunc(n) || 0; if (n < 0) n += this.length;
      return n < 0 || n >= this.length ? undefined : this[n];
    } });
  }
  if (!String.prototype.at) {
    Object.defineProperty(String.prototype, 'at', { writable: true, configurable: true, value: function (n) {
      n = Math.trunc(n) || 0; if (n < 0) n += this.length;
      return n < 0 || n >= this.length ? undefined : this.charAt(n);
    } });
  }
  if (!String.prototype.replaceAll) {
    Object.defineProperty(String.prototype, 'replaceAll', { writable: true, configurable: true, value: function (chercher, remplacer) {
      if (chercher instanceof RegExp) {
        if (!chercher.global) throw new TypeError('replaceAll : expression régulière sans drapeau g');
        return this.replace(chercher, remplacer);
      }
      return this.split(String(chercher)).join(String(remplacer));
    } });
  }
  if (!String.prototype.matchAll) {
    Object.defineProperty(String.prototype, 'matchAll', { writable: true, configurable: true, value: function (re) {
      var s = String(this), out = [], m;
      var rx = new RegExp(re.source, re.flags.indexOf('g') >= 0 ? re.flags : re.flags + 'g');
      while ((m = rx.exec(s)) !== null) { out.push(m); if (m.index === rx.lastIndex) rx.lastIndex++; }
      return out[Symbol.iterator] ? out[Symbol.iterator]() : out;
    } });
  }
  if (typeof Promise !== 'undefined' && !Promise.allSettled) {
    Promise.allSettled = function (items) {
      return Promise.all(Array.prototype.map.call(items, function (p) {
        return Promise.resolve(p).then(
          function (v) { return { status: 'fulfilled', value: v }; },
          function (r) { return { status: 'rejected', reason: r }; });
      }));
    };
  }
  if (!Object.hasOwn) {
    Object.hasOwn = function (o, k) { return Object.prototype.hasOwnProperty.call(Object(o), k); };
  }
  if (typeof window.structuredClone !== 'function') {
    window.structuredClone = function (v) { return v === undefined ? v : JSON.parse(JSON.stringify(v)); };
  }
  /* Version Chrome du WebView, pour dégrader proprement les bibliothèques
     trop récentes (Mapbox GL, pdf.js) au lieu de les charger en vain. */
  var mChrome = /Chrome\/(\d+)/.exec(navigator.userAgent || '');
  window.__chromeMajeur = mChrome ? parseInt(mChrome[1], 10) : 0;

  /* ---- Écran de démarrage / diagnostic ---- */
  function ecranPlein() {
    var scr = document.getElementById('screen');
    return !!(scr && scr.innerHTML.replace(/\s+/g, '').length > 40);
  }
  function boite() {
    var b = document.getElementById('boot74');
    if (b) return b;
    b = document.createElement('div');
    b.id = 'boot74';
    b.style.cssText = 'position:fixed;left:0;right:0;top:0;z-index:99999;background:#0b2547;color:#fff;' +
      'font:600 20px/1.45 Inter,system-ui,sans-serif;padding:22px 28px;pointer-events:none';
    (document.body || document.documentElement).appendChild(b);
    return b;
  }
  function afficher(titre, detail) {
    try {
      var b = boite();
      b.innerHTML = '';
      var t = document.createElement('div'); t.textContent = titre; b.appendChild(t);
      if (detail) {
        var d = document.createElement('div');
        d.style.cssText = 'font-size:15px;font-weight:400;margin-top:10px;white-space:pre-wrap;word-break:break-word';
        d.textContent = detail; b.appendChild(d);
      }
    } catch (e) { /* rien */ }
  }
  function retirer() {
    var b = document.getElementById('boot74');
    if (b && b.parentNode) b.parentNode.removeChild(b);
  }
  function demarrer() {
    afficher('Lanceur Hakan démarre…', '');
    var debut = Date.now();
    var timer = setInterval(function () {
      if (ecranPlein()) { clearInterval(timer); retirer(); return; }
      if (Date.now() - debut > 8000) {
        clearInterval(timer);
        afficher('Lanceur Hakan n’a pas réussi à afficher son écran.',
          'Envoie une photo de cet écran à Perle.\n' +
          'WebView : ' + (navigator.userAgent || '?') + '\n' +
          (erreurs.length ? 'Erreurs :\n- ' + erreurs.join('\n- ') : 'Aucune erreur JavaScript captée : le blocage est avant ou hors des écrans.'));
      }
    }, 250);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', demarrer);
  else demarrer();
})();
