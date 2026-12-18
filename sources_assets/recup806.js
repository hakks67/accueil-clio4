/* Récupération véhicule (1.0.6, demande Hakan 2026-12-18) — Réglages › Véhicule › Données CAN.
   Programme pas à pas pour récupérer toutes les informations accessibles du véhicule :
   1) écran Infos voiture du poste (vraies données CAN du décodeur, photo à envoyer à Perle),
   2) lecture de tout ce que l'application reçoit (signaux, GPS, pont),
   3) OBD Bluetooth via l'application OBD installée (régime, température, tension, défauts),
   4) rapport complet à copier/envoyer à Perle. Aucune donnée inventée : ce que le poste
   garde pour lui (CAN direct) est dit honnêtement. */
(() => {
 'use strict';
 const safe = (f, d) => { try { const v = f(); return v === undefined ? d : v; } catch (e) { return d; } };
 const done = () => safe(() => store.get('recup806', {}), {}) || {};
 let report = '';
 function rapport() {
  const L = [];
  L.push('RÉCUPÉRATION VÉHICULE — Lanceur Hakan v' + safe(() => APP_VERSION, '?') + ' — ' + new Date().toLocaleString('fr-FR'));
  L.push('Voiture : Renault Clio IV 1,5 dCi 90 (DB060FK)');
  L.push('');
  L.push('== Signaux reçus par l’application ==');
  const S = safe(() => window.Signaux799, null);
  if (S && S.SIG) S.SIG.forEach(([n], i) => { const s = S.state(i); L.push((s.ok ? '✓ ' : '✗ ') + n + ' : ' + s.t); });
  else L.push('Module signaux indisponible.');
  const vd = safe(() => S.verdicts(), {});
  const tested = Object.keys(vd || {});
  if (tested.length) { L.push(''); L.push('== Test CAN guidé (retours de Hakan) =='); tested.forEach(n => L.push((vd[n].ok ? '✓ ' : '✗ ') + n + (vd[n].val ? ' · ' + vd[n].val : ''))); }
  L.push('');
  L.push('== GPS ==');
  const sp = safe(() => curSpeed(), null);
  L.push(sp ? 'Vitesse : ' + Math.round(sp.v) + ' km/h (source ' + sp.src + ')' : 'Vitesse : pas reçue');
  const gp = safe(() => window.gpsFix || window.lastFix, null);
  if (gp) L.push('Position reçue' + (gp.acc ? ', précision ' + Math.round(gp.acc) + ' m' : ''));
  L.push('');
  L.push('== Pont autoradio ==');
  L.push(safe(() => A && A.qfStatus ? 'Service CAN : ' + A.qfStatus() : 'Pont CAN : indisponible', 'Pont CAN : indisponible'));
  L.push(safe(() => A && A.sysStatus ? 'Système : ' + A.sysStatus() : '', ''));
  L.push('');
  L.push('== Étapes faites par Hakan ==');
  const d = done();
  [['carinfo', 'Écran Infos voiture du poste ouvert'], ['photo', 'Photo de l’écran Infos voiture envoyée à Perle'], ['obd', 'Application OBD ouverte (régime/température/tension/défauts)']].forEach(([k, n]) => L.push((d[k] ? '✓ ' : '○ ') + n));
  L.push('');
  L.push('Limite honnête : sur ce poste, les données CAN directes restent dans l’écran d’origine ; l’application lit le GPS et, avec un boîtier OBD Bluetooth, le régime, la température, la tension et les codes défaut.');
  return L.filter(x => x !== '').join('\n');
 }
 function stepBtn(p, act, label, sub, ok) {
  return `<button data-act="${act}" style="display:block;width:100%;min-height:60px;padding:12px 18px;margin:0 0 10px;border-radius:14px;background:${ok ? '#1E9E4A' : p.card2};color:${ok ? '#fff' : p.txt};font-size:18px;font-weight:800;text-align:left">${ok ? '✓ ' : ''}${label}<span style="display:block;font-size:13px;font-weight:600;opacity:.85;margin-top:2px">${sub}</span></button>`;
 }
 function block(p) {
  const d = done();
  return `<div data-recup806 style="background:${p.card2};border-radius:16px;padding:20px;margin-bottom:14px">
   <div style="font-size:24px;font-weight:800">🔎 Récupération véhicule</div>
   <div style="font-size:15px;color:${p.mut};margin:8px 0 14px">On récupère toutes les informations de ta Clio, étape par étape. Fais-les à l’arrêt, moteur démarré si possible.</div>
   ${stepBtn(p, 'recup806:carinfo', '1. Ouvrir les Infos voiture du poste', 'Les vraies données du boîtier CAN, dans l’écran d’origine de l’autoradio', d.carinfo)}
   ${stepBtn(p, 'recup806:photo', '2. Photographier cet écran et l’envoyer à Perle', 'Touche ici quand la photo est envoyée : Perle lira toutes les valeurs', d.photo)}
   ${stepBtn(p, 'recup806:obd', '3. Ouvrir l’application OBD', 'Avec ton boîtier OBD Bluetooth : régime, température, tension, codes défaut. Photographie aussi cet écran', d.obd)}
   <button data-act="recup806:report" style="display:block;width:100%;min-height:60px;padding:12px 18px;border-radius:14px;background:${p.acc};color:${p.onAcc};font-size:19px;font-weight:800;text-align:left">4. Créer le rapport complet<span style="display:block;font-size:13px;font-weight:700;opacity:.92;margin-top:2px">Tout ce que l’application reçoit : signaux, GPS, test CAN, étapes faites</span></button>
   ${report ? `<textarea readonly style="width:100%;height:220px;margin-top:12px;border-radius:12px;padding:12px;font-size:13px;background:${p.light ? '#fff' : '#111'};color:${p.txt}">${esc(report)}</textarea>
   <div style="display:flex;margin-top:10px">
    <button data-act="recup806:copy" style="flex:1;min-height:52px;margin-right:10px;border-radius:12px;background:#1E9E4A;color:#fff;font-size:17px;font-weight:800">📋 Copier le rapport</button>
    <button data-act="recup806:share" style="flex:1;min-height:52px;border-radius:12px;background:${p.card};color:${p.txt};font-size:17px;font-weight:800">Partager</button>
   </div>
   <div style="font-size:13px;color:${p.mut};margin-top:8px">Colle le rapport dans ton message à Perle, avec les photos des étapes 2 et 3.</div>` : ''}
  </div>`;
 }
 function mark(k) { const d = done(); d[k] = Date.now(); safe(() => store.set('recup806', d)); }
 document.addEventListener('click', ev => {
  const b = ev.target && ev.target.closest ? ev.target.closest('[data-act^="recup806:"]') : null;
  if (!b) return;
  const act = b.getAttribute('data-act');
  ev.preventDefault(); ev.stopPropagation();
  if (act === 'recup806:carinfo') {
   let ok = false;
   try { ok = !!(typeof A !== 'undefined' && A && A.openAction && A.openAction('component:com.ts.MainUI/com.ts.can.CanBaseCarInfoActivity')); } catch (e) {}
   if (ok) { mark('carinfo'); safe(() => toast('Photographie cet écran et envoie la photo à Perle 📷')); }
   else safe(() => toast('Écran Infos voiture introuvable sur ce poste : envoie une photo à Perle.'));
   safe(() => render()); return;
  }
  if (act === 'recup806:photo') { mark('photo'); safe(() => toast('Photo notée ✓')); safe(() => render()); return; }
  if (act === 'recup806:obd') {
   let ok = false;
   try { ok = !!(typeof A !== 'undefined' && A && A.launch && A.launch('org.eobdfacile.android')); } catch (e) {}
   if (ok) mark('obd'); else safe(() => toast('Application OBD introuvable : branche ton boîtier OBD Bluetooth et dis-le à Perle.'));
   safe(() => render()); return;
  }
  if (act === 'recup806:report') { report = rapport(); safe(() => render()); return; }
  if (act === 'recup806:copy') {
   const t = report || rapport();
   if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(() => safe(() => toast('Rapport copié ✓ colle-le dans ton message à Perle')), () => safe(() => toast('Copie impossible : photographie le rapport')));
   else safe(() => toast('Copie impossible : photographie le rapport'));
   return;
  }
  if (act === 'recup806:share') {
   const t = report || rapport();
   if (navigator.share) navigator.share({ title: 'Récupération véhicule — Lanceur Hakan', text: t }).catch(() => {});
   else safe(() => toast('Partage indisponible : utilise Copier'));
   return;
  }
 }, true);
 const cat = SETCATS.find(x => x[0] === 'Véhicule'), i = cat ? cat[1].findIndex(s => s[0] === 'Données CAN') : -1;
 if (i >= 0) { const f0 = cat[1][i][1]; cat[1][i] = [cat[1][i][0], p => block(p) + safe(() => f0(p), '')]; }
 window.Recup806 = { block, rapport };
})();
