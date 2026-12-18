/* Test CAN guidé pas à pas (1.0.5, demandes Hakan 2026-12-18) dans Réglages › Véhicule › Données CAN.
   Assistant : une étape à la fois, grande consigne (« Allume les feux »…), état en direct
   détecté / pas encore, « C'est fait, suivant » / « Ça marche pas », progression X/17, résumé final.
   Chaque signal : valeur en direct quand une vraie source existe (pont CAN QF via onCar/onDoors,
   vitesse GPS), sinon « pas reçu » honnête. Consigne de test par signal + boutons
   « Ça marche / Ça marche pas » enregistrés localement (store canTest799) pour le retour de Hakan.
   Aucune donnée inventée. */
(() => {
 'use strict';
 const safe = (f, d) => { try { const v = f(); return v === undefined ? d : v; } catch (e) { return d; } };
 const fresh = o => !!(o && Date.now() - (o.ts || 0) < 5000);
 const num = v => typeof v === 'number' && Number.isFinite(v);
 const fr = (v, d = 0) => Number(v).toLocaleString('fr-FR', { maximumFractionDigits: d });
 const oo = (v, a = 'allumé', b = 'éteint') => v === 1 ? a : v === 0 ? b : null;
 const c = () => fresh(safe(() => car, null)) ? car : null, d = () => fresh(safe(() => doors, null)) ? doors : null;
 const bt = () => safe(() => beltTrunk(), {});
 const SIG = [
  ['Contact', () => { const x = c(); return x ? oo(x.ign, 'mis', 'coupé') : null; }, 'Mets puis coupe le contact : la valeur doit changer.'],
  ['Tours/minute (régime)', () => { const x = c(); return x && num(x.rpm) ? fr(x.rpm) + ' tr/min' : null; }, 'Démarre le moteur, donne un petit coup d’accélérateur à l’arrêt.'],
  ['Vitesse', () => { const s = safe(() => curSpeed(), null); return s && num(s.v) ? fr(s.v) + ' km/h (' + s.src + ')' : null; }, 'Roule quelques mètres : compare avec le compteur. Source indiquée entre parenthèses.'],
  ['Carburant', () => { const x = c(); return x && num(x.fuel) ? fr(x.fuel, 1) + ' L' : null; }, 'Compare avec la jauge du tableau de bord.'],
  ['Autonomie', () => { const x = c(); return x && num(x.range) ? fr(x.range) + ' km' : null; }, 'Compare avec l’autonomie affichée au tableau de bord.'],
  ['Kilométrage', () => { const x = c(); return x && num(x.odo) && x.odo > 0 ? fr(x.odo) + ' km' : null; }, 'Compare avec le compteur kilométrique.'],
  ['Tension batterie', () => { const x = c(); return x && num(x.batt) ? fr(x.batt, 1) + ' V' : null; }, 'Moteur arrêté puis démarré : la tension doit monter.'],
  ['Frein à main', () => { const x = c(); return x ? oo(x.handbrake, 'serré', 'desserré') : null; }, 'Serre puis desserre le frein à main.'],
  ['Feux de croisement', () => { const x = c(); return x ? oo(x.lo) : null; }, 'Allume puis éteins les feux de croisement.'],
  ['Pleins phares', () => { const x = c(); return x ? oo(x.hi) : null; }, 'Mets puis enlève les pleins phares.'],
  ['Clignotants et warning', () => { const x = c(); if (!x || ![x.turnL, x.turnR, x.hazard].some(num)) return null; return x.hazard === 1 ? 'warning' : x.turnL === 1 ? 'gauche' : x.turnR === 1 ? 'droite' : 'éteints'; }, 'Clignotant gauche, droit, puis warning.'],
  ['Ceintures', () => { const b = bt(); return num(b.belt) ? (b.belt ? 'non bouclée' : 'bouclée') : null; }, 'Boucle puis déboucle ta ceinture, contact mis.'],
  ['Portes', () => { const x = d(); if (!x || ![x.lf, x.rf, x.lb, x.rb].some(num)) return null; const o = [['lf', 'av. G'], ['rf', 'av. D'], ['lb', 'arr. G'], ['rb', 'arr. D']].filter(([k]) => x[k] === 1).map(([, n]) => n); return o.length ? 'ouverte : ' + o.join(', ') : 'fermées'; }, 'Ouvre chaque porte une par une, puis referme.'],
  ['Coffre', () => { const b = bt(); return num(b.trunk) ? (b.trunk ? 'ouvert' : 'fermé') : null; }, 'Ouvre puis ferme le coffre.'],
  ['Capot', () => { const x = d(); return x && num(x.bonnet) ? (x.bonnet ? 'ouvert' : 'fermé') : null; }, 'Ouvre puis ferme le capot.'],
  ['Vitres', () => { const x = c(); if (!x || ![x.wFL, x.wFR, x.wBL, x.wBR].some(num)) return null; return [x.wFL, x.wFR, x.wBL, x.wBR].some(v => v === 1) ? 'une vitre ouverte' : 'fermées'; }, 'Ouvre une vitre, puis referme-la.'],
  ['Climatisation / température', () => { const x = c(); if (!x) return null; if (num(x.tempIn)) return fr(x.tempIn, 1) + ' °C dans l’habitacle'; if (num(x.clim)) return oo(x.clim); if (num(x.ac)) return oo(x.ac); return null; }, 'Allume puis éteins la climatisation.']
 ];
 const state = (i) => { const v = safe(() => SIG[i][1](), null); return v == null ? { ok: false, t: 'pas reçu' } : { ok: true, t: v }; };
 const verdicts = () => safe(() => store.get('canTest799', {}), {}) || {};
 let step = -1; // -1 accueil, 0..16 étapes, 17 résumé
 function btn(p, act, label, on, col) {
  return `<button data-act="${act}" style="min-height:44px;padding:8px 14px;margin-left:8px;border-radius:12px;border:2px solid ${on ? col : (p.light ? '#0000002a' : '#ffffff2a')};background:${on ? col : 'transparent'};color:${on ? '#fff' : p.txt};font-size:14px;font-weight:700">${label}</button>`;
 }

 function guided(p) {
  const vd = verdicts();
  if (step < 0) {
   const tested = SIG.filter(([nm]) => vd[nm]).length;
   return `<div data-sig799-guide style="background:${p.card2};border-radius:16px;padding:20px;margin-bottom:14px;text-align:center">
    <div style="font-size:24px;font-weight:800">Test CAN guidé</div>
    <div style="font-size:16px;color:${p.mut};margin:10px 0 16px">Je te demande une chose à la fois : allume les feux, ouvre une porte, boucle ta ceinture… L'écran te dit tout de suite si c'est détecté. ${tested ? tested + ' signal(aux) déjà testé(s).' : ''}</div>
    <button data-act="sig799:start" style="min-height:60px;padding:12px 28px;border-radius:14px;background:${p.acc};color:${p.onAcc};font-size:20px;font-weight:800">▶ Commencer le test (${SIG.length} étapes)</button></div>`;
  }
  if (step >= SIG.length) {
   const rows = SIG.map(([n], i) => { const v = vd[n]; return `<div style="display:flex;justify-content:space-between;padding:9px 0;border-bottom:1px solid ${p.light ? '#0000001a' : '#ffffff1a'};font-size:15px"><span>${esc(n)}</span><b style="color:${v ? (v.ok ? '#34C759' : '#FF6B6B') : p.mut}">${v ? (v.ok ? '✓ détecté' : '✕ pas détecté') + (v.val ? ' · ' + esc(v.val) : '') : 'non testé'}</b></div>`; }).join('');
   const okN = SIG.filter(([n]) => vd[n] && vd[n].ok).length;
   return `<div data-sig799-guide style="background:${p.card2};border-radius:16px;padding:20px;margin-bottom:14px">
    <div style="font-size:24px;font-weight:800">Test terminé : ${okN} détecté(s) sur ${SIG.length}</div>
    <div style="font-size:15px;color:${p.mut};margin:8px 0 12px">Résumé enregistré dans l'application. Envoie une photo de cet écran à Perle.</div>${rows}
    <button data-act="sig799:start" style="min-height:52px;padding:10px 22px;margin-top:14px;border-radius:12px;background:${p.acc};color:${p.onAcc};font-size:17px;font-weight:800">↻ Refaire le test</button></div>`;
  }
  const [n, , tip] = SIG[step], s = state(step), pct = Math.round(step / SIG.length * 100);
  return `<div data-sig799-guide style="background:${p.card2};border-radius:16px;padding:20px;margin-bottom:14px">
   <div style="display:flex;justify-content:space-between;font-size:15px;font-weight:700;color:${p.mut}"><span>Étape ${step + 1} / ${SIG.length}</span><span>${esc(n)}</span></div>
   <div style="height:10px;border-radius:5px;background:${p.light ? '#0000001a' : '#ffffff1a'};margin:10px 0 16px"><div style="height:10px;border-radius:5px;background:${p.acc};width:${pct}%"></div></div>
   <div style="font-size:27px;font-weight:800;line-height:1.25;text-align:center">${esc(tip)}</div>
   <div data-sig799-live style="text-align:center;font-size:22px;font-weight:800;margin:18px 0;color:${s.ok ? '#34C759' : p.mut}">${s.ok ? '✓ Détecté : ' + esc(s.t) : '… pas encore détecté'}</div>
   <div style="display:flex;justify-content:center">
    <button data-act="sig799:next" style="min-height:60px;padding:12px 24px;margin-right:12px;border-radius:14px;background:#1E9E4A;color:#fff;font-size:19px;font-weight:800">C'est fait, suivant ▶</button>
    <button data-act="sig799:ko-step" style="min-height:60px;padding:12px 24px;border-radius:14px;background:#D64545;color:#fff;font-size:19px;font-weight:800">✕ Ça marche pas</button>
   </div>
   <div style="text-align:center;margin-top:12px"><button data-act="sig799:quit" style="min-height:44px;padding:8px 16px;border-radius:12px;background:transparent;color:${p.mut};font-size:15px;font-weight:700">Arrêter le test</button></div>
  </div>`;
 }
 function block(p) {
  const vd = verdicts();
  const rows = SIG.map(([n, , tip], i) => {
   const s = state(i), v = vd[n];
   return `<div data-sig799="${i}" style="padding:12px 0;${i < SIG.length - 1 ? `border-bottom:1px solid ${p.light ? '#0000001a' : '#ffffff1a'}` : ''}">
    <div style="display:flex;align-items:center;justify-content:space-between">
     <div style="display:flex;align-items:center;font-size:16px;font-weight:700"><i data-sig799-dot style="display:block;width:11px;height:11px;border-radius:50%;margin-right:10px;background:${s.ok ? '#34C759' : '#8E8E93'}"></i>${esc(n)}</div>
     <div data-sig799-val style="font-size:16px;font-weight:700;color:${s.ok ? p.txt : p.mut}">${esc(s.t)}</div>
    </div>
    <div style="display:flex;align-items:center;justify-content:space-between;margin-top:6px">
     <div style="font-size:13px;color:${p.mut};flex:1">${esc(tip)}${v ? ` <b style="color:${v.ok ? '#34C759' : '#FF6B6B'}">Ton retour : ${v.ok ? 'ça marche' : 'ça marche pas'}</b>` : ''}</div>
     <div style="flex:none">${btn(p, 'sig799:ok:' + i, '✓ Ça marche', !!(v && v.ok), '#1E9E4A')}${btn(p, 'sig799:ko:' + i, '✕ Ça marche pas', !!(v && !v.ok), '#D64545')}</div>
    </div></div>`;
  }).join('');
  const n = SIG.filter((x, i) => state(i).ok).length, tested = SIG.filter(([nm]) => vd[nm]).length;
  return `<div data-sig799-block style="margin-bottom:18px">
   <button data-act="sig799:carinfo" style="display:block;width:100%;min-height:64px;padding:12px 18px;margin:0 0 14px;border-radius:16px;background:${p.acc};color:${p.onAcc};font-size:20px;font-weight:800;text-align:left">🚗 Infos voiture du poste<span style="display:block;font-size:14px;font-weight:700;opacity:.92;margin-top:2px">Ouvre l'écran d'origine de l'autoradio avec les vraies données du boîtier CAN</span></button>
   ${guided(p)}
   <div style="font-size:19px;font-weight:800;margin:4px 2px 2px">Tous les signaux en direct</div>
   <div data-sig799-sum style="font-size:13px;color:${p.mut};margin:0 2px 8px">${n} ${n > 1 ? 'signaux' : 'signal'} sur ${SIG.length} reçu${n > 1 ? 's' : ''} en ce moment · ${tested} testé${tested > 1 ? 's' : ''} par toi. Pour chaque ligne : fais l’essai indiqué, regarde la valeur, puis touche « Ça marche » ou « Ça marche pas ». « Pas reçu » veut dire que rien n’arrive à l’application pour ce signal — sur ton autoradio, les données du boîtier CAN restent dans l’écran d’origine ci-dessus ; la vitesse vient du GPS.</div>
   <div style="background:${p.card2};border-radius:14px;padding:0 16px">${rows}</div>
   <button data-act="sig799:reset" style="min-height:44px;padding:8px 16px;margin-top:12px;border-radius:12px;background:${p.card2};color:${p.txt};font-size:14px;font-weight:700">Effacer mes retours du test</button>
  </div>`;
 }
 setInterval(() => {
  const b = document.querySelector('#screen [data-sig799-block]'); if (!b) return;
  const p = safe(() => curP || palette(), { txt: '#fff', mut: '#999' }); let n = 0;
  const live=b.querySelector('[data-sig799-live]'); if(live&&step>=0&&step<SIG.length){const s=state(step);const t=s.ok?'✓ Détecté : '+s.t:'… pas encore détecté';if(live.textContent!==t){live.textContent=t;live.style.color=s.ok?'#34C759':p.mut;}}
  b.querySelectorAll('[data-sig799]').forEach(r => { const s = state(Number(r.dataset.sig799)); if (s.ok) n++; const dot = r.querySelector('[data-sig799-dot]'), val = r.querySelector('[data-sig799-val]'); if (dot) dot.style.background = s.ok ? '#34C759' : '#8E8E93'; if (val && val.textContent !== s.t) { val.textContent = s.t; val.style.color = s.ok ? p.txt : p.mut; } });
 }, 1000);
 function openCarInfo() {
  const targets = ['component:com.ts.MainUI/com.ts.can.CanBaseCarInfoActivity'];
  try { if (typeof A !== 'undefined' && A && A.openAction) { for (const t of targets) if (A.openAction(t)) return true; } } catch (e) { /* écran absent */ }
  try { toast('Écran Infos voiture introuvable sur ce poste : envoie une photo à Perle.'); } catch (e) {}
  return false;
 }
 document.addEventListener('click', ev => {
  const b = ev.target && ev.target.closest ? ev.target.closest('[data-act^="sig799:"]') : null;
  if (!b) return;
  const act = b.getAttribute('data-act');
  ev.preventDefault(); ev.stopPropagation();
  if (act === 'sig799:carinfo') { openCarInfo(); return; }
  if (act === 'sig799:start') { step = 0; safe(() => render()); return; }
  if (act === 'sig799:quit') { step = -1; safe(() => render()); return; }
  if (act === 'sig799:next' || act === 'sig799:ko-step') {
   if (step >= 0 && step < SIG.length) { const vd = verdicts(), s = state(step); vd[SIG[step][0]] = { ok: act === 'sig799:next' && s.ok, ts: Date.now(), val: s.t }; safe(() => store.set('canTest799', vd)); step++; }
   safe(() => render()); return;
  }
  if (act === 'sig799:reset') { safe(() => store.set('canTest799', {})); safe(() => render()); return; }
  const m = act.match(/^sig799:(ok|ko):(\d+)$/); if (!m) return;
  const i = Number(m[2]), name = SIG[i] && SIG[i][0]; if (!name) return;
  const vd = verdicts(); vd[name] = { ok: m[1] === 'ok', ts: Date.now(), val: state(i).t };
  safe(() => store.set('canTest799', vd));
  try { toast(name + ' : ' + (m[1] === 'ok' ? 'ça marche, noté ✓' : 'ça marche pas, noté')); } catch (e) {}
  safe(() => render());
 }, true);
 const cat = SETCATS.find(x => x[0] === 'Véhicule'), i = cat ? cat[1].findIndex(s => s[0] === 'Données CAN') : -1;
 if (i >= 0) { const f0 = cat[1][i][1]; cat[1][i] = [cat[1][i][0], p => block(p) + safe(() => f0(p), '')]; }
 window.Signaux799 = { SIG, state, block, guided, verdicts, setStep: v => { step = v; } };
})();
