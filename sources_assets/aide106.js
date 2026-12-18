/* Aide pas à pas (1.0.6, rapport Hakan 18/12) — Réglages › Aide et dépannage › Aide pas à pas.
   Quatre guides en texte simple et grand, un bouton par guide qui ouvre le bon
   écran Android quand le pont le permet (openSettings home/overlay, écran
   Infos voiture du poste), sinon les étapes restent affichées en clair.
   1) Lanceur officiel : Accueil > Lanceur Hakan > Toujours.
   2) Démarrage automatique : autoriser l'affichage par-dessus les autres applis.
   3) Cadre AutoLink (CarPlay) : test à faire à l'arrêt.
   4) Bouton Infos voiture (CAN) : à tester, photo à envoyer à Perle. */
(() => {
 'use strict';
 const safe = (f, d) => { try { const v = f(); return v === undefined ? d : v; } catch (e) { return d; } };
 const only = safe(() => (typeof DEMO !== 'undefined' && DEMO) ? new URLSearchParams(location.search).get('aide106') : null, null);
 function openAndroid(kind, actions, what) {
  try { if (typeof A !== 'undefined' && A && A.openSettings && A.openSettings(kind)) return true; } catch (e) { /* écran absent */ }
  try { if (typeof A !== 'undefined' && A && A.openAction) for (const a of actions) if (A.openAction(a)) return true; } catch (e) { /* écran absent */ }
  try { toast('Écran introuvable sur ce poste : cherche « ' + what + ' » dans les Paramètres de l’autoradio, puis suis les étapes ci-dessus.'); } catch (e) {}
  return false;
 }
 function steps(p, list) {
  return list.map((t, i) => `<div style="display:flex;gap:14px;align-items:flex-start;margin:12px 0">
   <span style="flex:none;width:40px;height:40px;border-radius:50%;background:${p.acc};color:${p.onAcc};display:flex;align-items:center;justify-content:center;font-size:20px;font-weight:800">${i + 1}</span>
   <div style="font-size:20px;line-height:1.4;padding-top:6px">${t}</div></div>`).join('');
 }
 function bigBtn(p, act, label, sub) {
  return `<button data-act="${act}" style="display:block;width:100%;min-height:64px;padding:12px 18px;margin-top:14px;border-radius:16px;background:${p.acc};color:${p.onAcc};font-size:21px;font-weight:800;text-align:left">${label}${sub ? `<span style="display:block;font-size:15px;font-weight:700;opacity:.92;margin-top:2px">${sub}</span>` : ''}</button>`;
 }
 function card(p, n, title, intro, list, btns, state) {
  return `<div data-aide106="${n}" style="background:${p.card2};border-radius:18px;padding:22px;margin-bottom:16px">
   <div style="font-size:27px;font-weight:800;line-height:1.2">${title}</div>
   ${state ? `<div style="font-size:18px;font-weight:700;margin-top:8px;color:${state[0]}">${state[1]}</div>` : ''}
   <div style="font-size:18px;color:${p.mut};line-height:1.45;margin-top:8px">${intro}</div>
   ${steps(p, list)}${btns}</div>`;
 }
 function page(p) {
  const isHome = safe(() => typeof A !== 'undefined' && A && A.isDefaultHome && A.isDefaultHome(), null);
  const auto = safe(() => typeof A !== 'undefined' && A && A.canAutoStart && A.canAutoStart(), null);
  const cards = [
   card(p, 1, '🏠 1. Lanceur Hakan, écran d’accueil officiel',
    'Pour que l’autoradio ouvre toujours Lanceur Hakan quand tu appuies sur Accueil (la maison) et au démarrage.',
    ['Touche le gros bouton ci-dessous : les réglages Android s’ouvrent.',
     'Dans la liste des lanceurs, touche <b>« Lanceur Hakan »</b>. <span style="opacity:.75">(Chemin : Accueil &gt; Lanceur Hakan)</span>',
     'Touche <b>« Toujours »</b>.',
     'Reviens ici avec la touche Retour, puis appuie sur <b>Accueil</b> : c’est Lanceur Hakan qui doit s’afficher.'],
    bigBtn(p, 'aide106:home', 'Ouvrir le choix du lanceur', 'Accueil > Lanceur Hakan > Toujours'),
    isHome === true ? ['#34C759', '✓ C’est déjà fait : Lanceur Hakan est ton écran d’accueil.'] : isHome === false ? ['#FF9F0A', 'Pas encore fait : suis les 4 étapes.'] : null),
   card(p, 2, '🔑 2. Démarrage automatique au contact',
    'Pour que Lanceur Hakan s’affiche tout seul quand tu mets le contact, Android doit l’autoriser à s’afficher par-dessus les autres applications.',
    ['Touche le gros bouton ci-dessous : la liste des applications s’ouvre.',
     'Cherche <b>« Lanceur Hakan »</b> dans la liste et touche-le.',
     'Active l’interrupteur <b>« Autoriser l’affichage par-dessus les autres applications »</b> (le nom peut varier un peu).',
     'Reviens ici avec la touche Retour. Au prochain démarrage, Lanceur Hakan doit apparaître tout seul.'],
    bigBtn(p, 'aide106:overlay', 'Autoriser l’affichage par-dessus', 'Puis : Lanceur Hakan > activer l’interrupteur'),
    auto === true ? ['#34C759', '✓ C’est déjà autorisé : démarrage automatique actif.'] : auto === false ? ['#FF9F0A', 'Pas encore autorisé : suis les 4 étapes.'] : null),
   card(p, 3, '🧭 3. Tester le cadre avec AutoLink (CarPlay)',
    'À faire à l’arrêt, tranquillement. Le cadre, c’est la petite fenêtre AutoLink (CarPlay) sur l’écran d’accueil, sans quitter Lanceur Hakan.',
    ['Vérifie qu’<b>AutoLink</b> s’ouvre normalement sur l’autoradio (icône ^ dans tes applis).',
     'Reviens sur l’<b>écran d’accueil</b> de Lanceur Hakan.',
     'Touche le <b>cadre</b> (ou le bouton de test ci-dessous) : AutoLink doit s’ouvrir <b>dans le cadre</b>, en petite fenêtre.',
     'Si AutoLink s’ouvre en <b>plein écran</b> à la place, ce n’est pas grave : dis-le à Perle, et regarde « Petite fenêtre GPS » dans les réglages GPS.'],
    bigBtn(p, 'aide106:waze', 'Tester le cadre maintenant', 'Retour à l’accueil et ouverture d’AutoLink dans le cadre') +
    `<button data-act="aide106:gpsreg" style="display:block;width:100%;min-height:56px;padding:10px 18px;margin-top:10px;border-radius:14px;background:${p.card};color:${p.txt};font-size:18px;font-weight:800;text-align:left">Ouvrir les réglages du cadre GPS</button>`,
    null),
   card(p, 4, '🚗 4. Tester le bouton « Infos voiture » (CAN)',
    'C’est l’écran d’origine de l’autoradio avec les vraies données de ta Clio (boîtier CAN) : portes, feux, carburant…',
    ['Touche le gros bouton ci-dessous : l’écran <b>Infos voiture</b> du poste doit s’ouvrir.',
     '<b>Photographie l’écran</b> avec ton téléphone et envoie la photo à Perle.',
     'Essaie : ouvre une porte, allume les feux, boucle ta ceinture. Regarde si les valeurs changent à l’écran.',
     'Reviens ici avec la touche Retour, puis fais le <b>Test CAN guidé</b> dans Réglages › Véhicule › Données CAN.'],
    bigBtn(p, 'aide106:carinfo', '🚗 Ouvrir les Infos voiture du poste', 'Photographie l’écran et envoie la photo à Perle') +
    `<button data-act="aide106:can" style="display:block;width:100%;min-height:56px;padding:10px 18px;margin-top:10px;border-radius:14px;background:${p.card};color:${p.txt};font-size:18px;font-weight:800;text-align:left">Ouvrir le Test CAN guidé</button>`,
    null)
  ];
  const show = only ? cards.filter((c, i) => String(i + 1) === String(only)) : cards;
  return `<div data-aide106-page style="max-width:980px">
   <div style="font-size:20px;line-height:1.45;margin:2px 2px 16px">Quatre choses à régler une seule fois, à l’arrêt. Chaque guide est en gros texte, étape par étape, avec un bouton qui t’emmène au bon écran.</div>
   ${show.join('')}</div>`;
 }
 document.addEventListener('click', ev => {
  const b = ev.target && ev.target.closest ? ev.target.closest('[data-act^="aide106:"]') : null;
  if (!b) return;
  const act = b.getAttribute('data-act');
  ev.preventDefault(); ev.stopPropagation();
  if (act === 'aide106:home') { openAndroid('home', ['android.settings.HOME_SETTINGS'], 'Application d’accueil'); return; }
  if (act === 'aide106:overlay') { openAndroid('overlay', ['android.settings.action.MANAGE_OVERLAY_PERMISSION'], 'Affichage par-dessus les autres applications'); return; }
  if (act === 'aide106:carinfo') {
   let ok = false;
   try { ok = !!(typeof A !== 'undefined' && A && A.openAction && A.openAction('component:com.ts.MainUI/com.ts.can.CanBaseCarInfoActivity')); } catch (e) {}
   if (!ok) safe(() => toast('Écran Infos voiture introuvable sur ce poste : envoie une photo à Perle.'));
   return;
  }
  if (act === 'aide106:can') { safe(() => openSet('Véhicule', 'Données CAN')); return; }
  if (act === 'aide106:gpsreg') { safe(() => openSet('GPS et navigation', 'Cadre GPS et alignement')); return; }
  if (act === 'aide106:waze') {
   safe(() => { tab = 'home'; homePage = 0; render(); });
   setTimeout(() => {
    const box = document.querySelector('#screen .gpsbox');
    if (box && safe(() => gbRect(), null)) safe(() => gbLaunch(true));
    else safe(() => toast('Mets le cadre sur la 1re page de l’accueil, puis touche le cadre pour ouvrir AutoLink.'));
   }, 500);
   return;
  }
 }, true);
 const sys = safe(() => SETCATS.find(x => x[0] === 'Système'), null);
 if (sys && !sys[1].some(s => s[0] === 'Aide pas à pas')) sys[1].unshift(['Aide pas à pas', page]);
 if (only) { const st = document.createElement('style'); st.textContent = '#toast{display:none!important}'; document.head.appendChild(st); setTimeout(() => safe(() => openSet('Système', 'Aide pas à pas')), 600); }
 window.Aide106 = { page };
})();
