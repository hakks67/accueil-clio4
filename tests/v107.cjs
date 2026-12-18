'use strict';
// 1.0.7 partie A : AutoLink (CarPlay) = com.suding.speedplay confirmé, et boutons du cadre
// fiables sur l'autoradio. Simulation de touches à 854x480 CSS, DPR 1,5 (1280x720 physiques,
// WebView 74) : appui court, appui long, doigt qui roule, pointercancel, re-rendu sous le doigt.
const assert = require('node:assert/strict');
const fs = require('fs');
const { make } = require('./regression.cjs');
const extra = eval(fs.readFileSync(__dirname + '/v761.cjs', 'utf8').match(/const extra=(\[.*?\]);/)[1]);
extra.splice(extra.indexOf('v737.js'), 1);
extra.splice(extra.indexOf('games761.js') + 1, 0, 'settings764.js', 'settings765.js', 'decor766.js');
extra.push('lim795.js', 'speed795.js', 'settings796.js', 'signaux799.js', 'recup806.js', 'aide106.js');
const t = make({ canvas: true, extraScripts: extra }), { run, w } = t;
assert.equal(t.errors.length, 0, t.errors.join('\n'));

// Écran autoradio : 854x480 CSS, DPR 1,5
Object.defineProperty(w, 'innerWidth', { value: 854, configurable: true });
Object.defineProperty(w, 'innerHeight', { value: 480, configurable: true });
Object.defineProperty(w, 'devicePixelRatio', { value: 1.5, configurable: true });
run("store.set('onboard760',1);tab='home';editing=false;fit();render();");
assert(Math.abs(run('window.__scale830') - 480 / 720) < 0.01, 'échelle 854x480 : ' + run('window.__scale830'));
assert.equal(run('window.__logical830.h'), 720, 'hauteur logique 720');

// 1) AutoLink partout, cadre par défaut, migration gbCarPlay106 respectée
assert.equal(run('gbPk()'), 'com.suding.speedplay', 'cadre par défaut : AutoLink');
assert.equal(run('gbName(gbPk())'), 'AutoLink (CarPlay)', 'nom affiché AutoLink (CarPlay)');
assert.equal(run("store.get('gbCarPlay106')"), true, 'migration 1.0.6 marquée faite');
run("store.set('gbApp','com.waze')");
assert.equal(run('gbPk()'), 'com.waze', 'choix manuel ultérieur respecté (pas re-forcé)');
run("store.set('gbApp','com.suding.speedplay');store.set('gpsLast','com.suding.speedplay');render();");
assert.equal(run("NAVI_PK.find(x=>x[0]==='com.suding.speedplay')[1]"), 'AutoLink (CarPlay)');
assert.equal(run("DOCK.find(d=>d.id==='carplay').label"), 'AutoLink', 'raccourci barre du bas renommé');
assert(run("DOCK.find(d=>d.id==='carplay').pk.startsWith('com.suding.speedplay')"), 'raccourci ouvre AutoLink en premier');
assert(run("DOCK.find(d=>d.id==='carplay').re.test('AutoLink')"), 'raccourci retrouve l’appli AutoLink par son nom');
assert.equal(run('AR_FIX.carplay'), 'AutoLink', 'rangée d’applis renommée');
for (const f of ['v4.js', 'app.js', 'v47.js', 'aide106.js', 'tour760.js'])
  assert(!fs.readFileSync(__dirname + '/../sources_assets/' + f, 'utf8').includes('CarPlay / AA (SpeedPlay)'), f + ' : plus aucun « CarPlay / AA (SpeedPlay) »');
run("openSet('Système','Aide pas à pas');render();");
const aide = run("document.getElementById('screen').textContent");
assert(aide.includes('AutoLink (CarPlay)') && !aide.includes('avec Waze'), 'aide pas à pas : cadre AutoLink');
run("tab='home';render();");

// 2) Cadre : boutons grands, marges explicites, pas de clip-path, touch-action none
const box = () => w.document.querySelector('.gpsbox');
const btn = (a) => w.document.querySelector(`.gpsbox [data-act="${a}"]`);
assert(box() && box().textContent.includes('AutoLink (CarPlay)'), 'cadre affiche AutoLink (CarPlay)');
assert(!/clip-path/.test(box().getAttribute('style')), 'plus de clip-path inset (suspect WebView 74)');
assert(/touch-action:none/.test(box().getAttribute('style')), 'cadre touch-action none');
for (const a of ['gb:open', 'gb:full', 'gb:menu']) {
  const st = btn(a).getAttribute('style');
  assert(/height:58px/.test(st) && /margin:5px/.test(st) && /touch-action:none/.test(st), a + ' grand + marge explicite : ' + st);
  const phys = 58 * run('window.__scale830') * 1.5;
  assert(phys >= 56, a + ' hauteur physique ' + phys.toFixed(0) + ' px sur 720');
}

// --- simulation de touches ---
run('setupPress();fSetupLongPress();');
run("window.__acts=[];{const a0=window.act;window.act=function(a,l){__acts.push(a+(l?':long':''));return a0.apply(this,arguments);}}");
// jsdom ne calcule aucune géométrie : le cadre occupe la moitié droite de l'écran
// (380..830 x 60..330 CSS), et ce rectangle survit aux re-rendus comme dans un vrai navigateur.
const origRect = w.Element.prototype.getBoundingClientRect;
w.Element.prototype.getBoundingClientRect = function () {
  return this.classList && this.classList.contains('gpsbox')
    ? { left: 380, top: 60, right: 830, bottom: 330, width: 450, height: 270, x: 380, y: 60 }
    : origRect.call(this);
};
const stubRect = () => {};
function touch(el, type, x, y) {
  const ev = new w.Event(type, { bubbles: true, cancelable: true });
  ev.clientX = x; ev.clientY = y; ev.pointerId = 7; ev.isPrimary = true;
  el.dispatchEvent(ev);
}
const tap = (el, x = 600, y = 300) => { touch(el, 'pointerdown', x, y); touch(el, 'pointerup', x, y); };
const acts = () => run('__acts.join("|")');

// appui court « Ouvrir ici » : launchIn AutoLink dans le cadre
stubRect();
const moves0 = t.moves.length;
tap(btn('gb:open'));
assert.equal(t.moves.length, moves0 + 1, 'Ouvrir ici : launchIn appelé');
assert.equal(t.moves.at(-1)[0], 'com.suding.speedplay', 'Ouvrir ici ouvre AutoLink');
assert.equal(run('editing'), false, 'pas de mode modification après un appui court');

// appui long « Ouvrir ici » (650 ms) : ouvre aussi, et ne bascule PAS en modification
stubRect();
let mark = t.timers.length;
touch(btn('gb:open'), 'pointerdown', 600, 300);
const longTimers = t.timers.slice(mark);
assert(!longTimers.some(x => x.ms === 950), 'aucun minuteur modification sur un bouton du cadre');
longTimers.filter(x => x.ms === 650).forEach(x => x.fn());
assert.equal(t.moves.length, moves0 + 2, 'appui long Ouvrir ici : ouvre quand même');
touch(btn('gb:open'), 'pointerup', 600, 300);
assert.equal(t.moves.length, moves0 + 2, 'pas de double ouverture au relâcher');
assert.equal(run('editing'), false, 'appui long bouton : toujours pas de modification');

// doigt qui roule de 30 px CSS pendant l’appui « Changer d’appli » : l’appui survit
run('__acts.length=0;render();'); stubRect();
touch(btn('gb:menu'), 'pointerdown', 600, 300);
touch(btn('gb:menu'), 'pointermove', 630, 300);
touch(btn('gb:menu'), 'pointerup', 630, 300);
assert(acts().includes('gb:menu'), 'glissement 30 px toléré : ' + acts());
let picker = [...w.document.querySelectorAll('#stage > div')].find(d => d.textContent.includes('Appli affichée dans le cadre'));
assert(picker, 'picker ouvert');
const panel = picker.firstElementChild;
assert.equal(panel.style.maxWidth, '94%', 'picker tient en largeur');
assert.equal(panel.style.maxHeight, '92%', 'picker tient en hauteur');
assert.equal(panel.style.width, '560px', 'picker moins énorme (560 au lieu de 620)');
const rows = [...picker.querySelectorAll('[data-act^="gb:pick:"]')];
assert(rows.length >= 2 && rows[0].textContent.includes('AutoLink (CarPlay)'), 'picker : AutoLink en premier, renommé');
assert(/min-height:60px/.test(rows[0].getAttribute('style')) && /margin-bottom:6px/.test(rows[0].getAttribute('style')), 'lignes du picker grandes, marges explicites');
// choix dans le picker au doigt, puis retour à AutoLink
tap(rows[1], 500, 200);
assert.equal(run('gbPk()'), 'com.zjinnova.zlink', 'picker : choix pris en compte');
run("store.set('gbApp','com.suding.speedplay');store.set('gpsLast','com.suding.speedplay');render();"); stubRect();

// pointercancel (geste repris par la WebView) sans bouger : « Plein écran » part quand même
run('__acts.length=0;');
touch(btn('gb:full'), 'pointerdown', 600, 300);
touch(btn('gb:full'), 'pointercancel', 602, 301);
assert(acts().includes('gb:full'), 'pointercancel sur bouton du cadre : action exécutée : ' + acts());
// pointercancel après un vrai glissement : rien ne part
run('__acts.length=0;render();'); stubRect();
touch(btn('gb:full'), 'pointerdown', 600, 300);
touch(btn('gb:full'), 'pointercancel', 760, 300);
assert(!acts().includes('gb:full'), 'pointercancel après glissement : pas d’action parasite');

// re-rendu entre le poser et le lever du doigt : l’appui n’est pas perdu
run('__acts.length=0;render();'); stubRect();
touch(btn('gb:menu'), 'pointerdown', 600, 300);
run('render();'); stubRect();
touch(btn('gb:menu'), 'pointerup', 600, 300);
assert(acts().includes('gb:menu'), 're-rendu sous le doigt : appui conservé : ' + acts());
picker = [...w.document.querySelectorAll('#stage > div')].find(d => d.textContent.includes('Appli affichée dans le cadre'));
assert(picker, 'picker rouvert après re-rendu');
tap(picker.querySelector('[data-act="gb:menux"]'), 500, 430);
assert(![...w.document.querySelectorAll('#stage > div')].some(d => d.textContent.includes('Appli affichée dans le cadre')), 'picker fermé au doigt');

// appui long sur le cadre lui-même : le mode modification reste possible
run('render();'); stubRect();
mark = t.timers.length;
touch(box(), 'pointerdown', 500, 150);
t.timers.slice(mark).filter(x => x.ms === 950).forEach(x => x.fn());
assert.equal(run('editing'), true, 'appui long sur le cadre : modification toujours possible');
run('editing=false;render();');

// le blind test garde ses actions gb:* (collision de préfixe corrigée sans le casser)
run("act('gb:start')");
assert.equal(run('Games751.G.blind.on'), true, 'blind test démarre toujours');
run("act('gb:stop')");
assert.equal(run('Games751.G.blind.on'), false, 'blind test s’arrête toujours');

assert.equal(t.errors.length, 0, t.errors.join('\n'));
console.log('OK 1.0.7 A : AutoLink (CarPlay) partout, boutons du cadre fiables (854x480 DPR 1,5), picker dans l’écran');
process.exit(0);
