'use strict';
// 1.0.6 : Overpass apaisé (miroir mort retiré, cooldown, cache), vigilance
// MeteoAlarm en JSON (406 Atom), aide pas à pas.
const assert = require('node:assert/strict');
const { make } = require('./regression.cjs');
const extra = eval(require('fs').readFileSync(__dirname + '/v761.cjs', 'utf8').match(/const extra=(\[.*?\]);/)[1]);
extra.splice(extra.indexOf('v737.js'),1); // file v737 testée par decor737 ; ici osm761 direct sur getJSON
 extra.splice(extra.indexOf('games761.js') + 1, 0, 'settings764.js', 'settings765.js', 'decor766.js');
extra.push('lim795.js', 'speed795.js', 'settings796.js', 'signaux799.js', 'recup806.js', 'aide106.js');
(async () => {
 const t = make({ canvas: true, extraScripts: extra }), { run } = t;
 assert.equal(t.errors.length, 0, t.errors.join('\n'));
 run("store.set('onboard760',1);");

 // 1. Miroir mort retiré
 assert.equal(run("Osm761.MIRRORS.length"), 3);
 assert.equal(run("Osm761.MIRRORS.some(m=>m.includes('nchc'))"), false, 'overpass.nchc.org.tw retiré');

 // 2. Échec complet : 3 miroirs essayés une fois, puis pause sans réseau
 run("window.__h=[];http=async u=>{__h.push(u);return {ok:false,b:'timeout'}};");
 await assert.rejects(run("getJSON('https://overpass-api.de/api/interpreter?data=a')"));
 assert.equal(run("__h.length"), 3, 'un essai par miroir');
 assert.equal(run("__h.some(u=>u.includes('nchc'))"), false);
 assert(run("Osm761.M.coolUntil>Date.now()"), 'pause globale après échec');
 await assert.rejects(run("getJSON('https://overpass-api.de/api/interpreter?data=b')"), /pause/);
 assert.equal(run("__h.length"), 3, 'aucune requête pendant la pause (pas de boucle)');
 t.advance(21000); // pause globale finie, miroirs encore en cooldown (45 s)
 await assert.rejects(run("getJSON('https://overpass-api.de/api/interpreter?data=c')"));
 assert.equal(run("__h.length"), 3, 'miroirs en cooldown non martelés');
 t.advance(60000); // cooldowns expirés : on réessaie
 await assert.rejects(run("getJSON('https://overpass-api.de/api/interpreter?data=d')"));
 assert.equal(run("__h.length"), 6, 'nouvel essai après cooldown');

 // 3. Cache lieux + limitation : frais sans réseau, repli périmé silencieux
 run("Osm761.reset();window.__h=[];http=async u=>{__h.push(u);return {ok:true,b:JSON.stringify({elements:[{id:1,tags:{maxspeed:'50',highway:'residential'}}]})}};");
 const limQ = "getJSON('https://overpass-api.de/api/interpreter?data='+encodeURIComponent('[out:json];way(around:20,48.58000,7.74000)[highway];out tags;maxspeed'))";
 const pLim = run(limQ + ".then(j=>j.elements[0].tags.maxspeed)"); assert.equal(await pLim, '50');
 const n1 = run("__h.length");
 const pLim3 = run(limQ + ".then(j=>j.elements[0].tags.maxspeed)"); assert.equal(await pLim3, '50');
 assert.equal(run("__h.length"), n1, 'cache frais : aucun réseau');
 t.advance(11 * 60000);
 run("http=async u=>{__h.push(u);return {ok:false,b:'timeout'}};");
 const limQ2 = "getJSON('https://overpass-api.de/api/interpreter?data='+encodeURIComponent('[out:json];way(around:20,48.58100,7.74100)[highway];out tags;maxspeed'))";
 const pLim2 = run(limQ2 + ".then(j=>j.elements[0].tags.maxspeed)"); assert.equal(await pLim2, '50', 'limitation du même endroit resservie du cache malgré l’échec réseau');

 // 4. Vigilance : JSON MeteoAlarm accepté, Atom 406 contourné et mémorisé
 const fixture = JSON.stringify({ warnings: [
  { alert: { info: [{ language: 'fr-FR', event: 'Orages', severity: 'Severe', onset: new Date(1800000000000 - 3600000).toISOString(), expires: new Date(1800000000000 + 7200000).toISOString(), area: [{ areaDesc: 'Bas-Rhin' }] }] } },
  { alert: { info: [{ language: 'fr-FR', event: 'Vent violent', severity: 'Extreme', onset: new Date(1800000000000 - 3600000).toISOString(), expires: new Date(1800000000000 + 7200000).toISOString(), area: [{ areaDesc: 'Moselle' }] }] } }
 ] });
 const parsed = run(`vigParseJSON(${JSON.stringify(fixture)},'Bas-Rhin')`);
 assert.equal(parsed.lvl, 1); assert.equal(parsed.typ, 'Orages');
 run(`window.__vig=[];http=async u=>{__vig.push(u);return u.includes('legacy-atom')?{ok:false,b:'406 Not Acceptable'}:{ok:true,b:${JSON.stringify(fixture)}}};geo47.dept='Bas-Rhin';vigAt=0;vig=null;store.set('vigFeed106','');`);
 await run("vigUpdate()");
 assert.equal(run("vig && vig.typ"), 'Orages', 'vigilance lue via le flux JSON après le 406 Atom');
 assert.equal(run("store.get('vigFeed106')"), 'json', 'format qui marche mémorisé');
 t.advance(16 * 60000); run("window.__vig=[];");
 await run("vigUpdate()");
 assert.equal(run("__vig.length"), 1); assert(run("__vig[0].includes('/api/v1/warnings/feeds-france')"), 'plus aucun appel Atom (plus de 406)');

 // 5. Aide pas à pas : 4 guides, boutons vers les bons réglages Android
 run("openSet('Système','Aide pas à pas');render();");
 const txt = run("document.getElementById('screen').textContent");
 for (const s of ['écran d’accueil officiel', 'Toujours', 'Démarrage automatique', 'par-dessus', 'cadre', 'AutoLink (CarPlay)', 'Infos voiture'])
  assert(txt.includes(s), 'aide : ' + s);
 assert(run("!!document.querySelector('[data-act=\"aide106:home\"]')"));
 assert(run("!!document.querySelector('[data-act=\"aide106:overlay\"]')"));
 assert(run("!!document.querySelector('[data-act=\"aide106:waze\"]')"));
 assert(run("!!document.querySelector('[data-act=\"aide106:carinfo\"]')"));
 run("window.__opened=[];A.openSettings=k=>{__opened.push(k);return true};A.openAction=a=>{__opened.push(a);return true};");
 run("document.querySelector('[data-act=\"aide106:home\"]').click()");
 run("document.querySelector('[data-act=\"aide106:overlay\"]').click()");
 run("document.querySelector('[data-act=\"aide106:carinfo\"]').click()");
 assert.equal(run("__opened.join('|')"), 'home|overlay|component:com.ts.MainUI/com.ts.can.CanBaseCarInfoActivity');
 assert(run("Settings796.groups().groups.flat().some(g=>g.label==='Aide et dépannage')"), 'rubrique Aide et dépannage');
 assert.equal(t.errors.length, 0, t.errors.join('\n'));
 // 6. Point 17 : plus de raccourci Stations sur l'accueil, programme conservé
 run("tab='home';render();");
 assert.equal(run("!!document.querySelector('[data-road728] [data-act=\"tsub:stations\"]')"), false, 'raccourci Stations retiré de la tuile route');
 assert(run("musicC(palette()).includes('media730')"), 'musique accueil rendue');
 assert(require('fs').readFileSync(__dirname+'/../sources_assets/v730.js','utf8').includes('.media730 .meta730{flex:1 1 auto;min-width:0;margin-left:14px'), 'musique : texte espacé de la pochette (marge explicite WebView 74)');
 assert.equal(run("gbPk()"), 'com.suding.speedplay', 'point 19 : AutoLink (CarPlay) dans le cadre à la place de Waze');
 assert(run("document.querySelector('.gpsbox') ? document.querySelector('.gpsbox').textContent.includes('AutoLink (CarPlay)') : true"), 'cadre accueil : AutoLink (CarPlay) affiché');
 console.log('OK 1.0.6 : Overpass (miroir mort retiré, cooldown, cache), vigilance JSON, aide pas à pas');
})().catch(e => { console.error(e); process.exitCode = 1; });
