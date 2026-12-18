/* 7.97 : fenêtre « Mise à jour disponible » qui bloquait l'écran.
   Après « Télécharger », files721.js cherchait une rubrique « Mises à jour » qui n'existe plus à cet endroit :
   setCat = -1, erreur, et même « Plus tard » plantait (l'écran restait figé sous la fenêtre). Maintenant : la page
   des mises à jour est retrouvée là où elle est, la fenêtre a un bouton ✕ et se ferme en touchant le fond, et
   elle ne revient pas tant qu'un téléchargement est en cours ou prêt à installer. */
(() => {
 'use strict';
 const safe = (f, d) => { try { const v = f(); return v === undefined ? d : v; } catch (e) { return d; } };
 const busy = () => safe(() => ['downloading', 'verifying', 'ready'].includes(Files721.state.phase), false);
 // Page qui montre le téléchargement suivi, où qu'elle soit rangée.
 function openDownloads() {
  let ci = SETCATS.findIndex(c => c[0] === 'Mises à jour'), si = 0;
  if (ci < 0) SETCATS.some((c, i) => { const j = c[1].findIndex(s => s[0] === 'Mises à jour'); if (j >= 0) { ci = i; si = j; return true; } return false; });
  if (ci < 0) { ci = 0; si = 0; }
  setCat = ci; setSub = si; safe(() => { Settings720.query = ''; Settings720.filter = ''; }); tab = 'settings';
 }
 if (window.Update720) {
  const show0 = Update720.show.bind(Update720);
  Update720.show = function () { if (busy()) { this.pending = null; openDownloads(); render(); return; } return show0(); };
  const markup0 = Update720.markup.bind(Update720);
  Update720.markup = function (p) {
   const h = markup0(p); if (!h) return h;
   return h.replace('<div data-update720 style="', '<div data-update720 data-act="update720:later" style="')
    .replace(/(<div data-update720[^>]*>)<div style="/, `$1<div data-act="ge:noop" style="position:relative;`)
    .replace(/(<b style="font-size:23px">)/, `<button data-act="update720:later" aria-label="Fermer" style="position:absolute;top:12px;right:12px;width:44px;height:44px;border-radius:50%;background:${p.card2};color:${p.txt};font-size:22px;font-weight:700;line-height:44px">✕</button>$1`);
  };
 }
 const act0 = window.act;
 window.act = function (a) {
  if (a === 'update720:download') {
   const info = safe(() => Update720.pending, null);
   if (busy()) { Update720.pending = null; openDownloads(); render(); return; }
   const ok = safe(() => Files721.start(info), false);
   // Repli : si le pont natif refuse (ancienne validation), le navigateur de
   // l'autoradio télécharge le fichier, Android propose ensuite Installer.
   if (!ok && info && Update720.valid(info.apk) && typeof A !== 'undefined' && A && A.openUrl) {
    saveBackup(true); A.openUrl(info.apk);
    toast('Téléchargement ouvert sur l\'autoradio : touche le fichier téléchargé, puis Installer.');
   }
   Update720.pending = null;        // la fenêtre se ferme toujours, même si le téléchargement n'a pas pu partir
   if (ok) openDownloads();
   render(); return;
  }
  if (a === 'update720:later') { if (window.Update720) Update720.pending = null; render(); return; }
  return act0.apply(this, arguments);
 };
 // ---------- Mise à jour automatique (demande de Hakan, 18 décembre) ----------
 // Vérification auto déjà au démarrage + toutes les 6 h (updAuto). Ici :
 // téléchargement automatique dès qu'une version est disponible et que la
 // voiture est à l'arrêt, puis proposition claire d'installation.
 // Android demandera toujours « Installer » : pas d'installation silencieuse.
 let autoTried = '';
 function autoUpdate() {
  try {
   if (store.get('updAuto', true) === false || busy()) return;
   const info = safe(() => updInfo, null);
   if (!info || verNum(info.version) <= verNum(APP_VERSION)) return;
   if (typeof moving === 'function' && moving()) return; // à l'arrêt seulement
   const key = info.version + '@' + new Date().toDateString();
   if (autoTried === key) return;
   autoTried = key;
   if (safe(() => Files721.start(info), false)) toast('Mise à jour ' + info.version + ' : téléchargement automatique…');
  } catch (e) { /* jamais bloquant */ }
 }
 let readyShown = '';
 function proposeInstall() {
  try {
   const st = safe(() => Files721.state, null);
   if (!st || st.phase !== 'ready') return;
   const key = String(safe(() => updInfo && updInfo.version, ''));
   if (readyShown === key) return;
   if (typeof moving === 'function' && moving()) return;
   readyShown = key;
   toast('Mise à jour prête : Réglages › Mises à jour › Installer.');
   openDownloads(); render();
  } catch (e) { /* jamais bloquant */ }
 }
 setInterval(() => { autoUpdate(); proposeInstall(); }, 15000);
 setTimeout(autoUpdate, 45000);
 window.Maj797 = { busy, openDownloads, autoUpdate };
})();
