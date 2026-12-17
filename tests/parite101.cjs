'use strict';
// Parité version courante (1.0.1 à sa création) : simulation autoradio 853x480 CSS (240 dpi, DPR 1,5).
// Le numéro est lu dans v4.js (tests/version.cjs), pas figé ici.
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path');
const { make } = require('./regression.cjs');
const { appVersion } = require('./version.cjs');
const dir = path.join(__dirname, '../sources_assets');
const idx = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
const scripts = [...idx.matchAll(/<script src="([^"]+)"/g)].map(m => m[1]);
const base = ['boot74.js','perf725-core.js','app.js','v4.js','home5.js','v47.js','v710.js','v711.js','v712.js','v713.js','v718.js','lib/suncalc-1.9.0.js','v719.js','v720.js','v721.js','decor721.js','files721.js','v723.js','v725.js'];
const extra = scripts.filter(s => !base.includes(s) && !s.startsWith('lib/'));
const t = make({ canvas: true, extraScripts: extra });
const { run, w } = t;
// fenêtre 853x480 CSS
Object.defineProperty(w, 'innerWidth', { value: 853, configurable: true });
Object.defineProperty(w, 'innerHeight', { value: 480, configurable: true });
Object.defineProperty(w, 'devicePixelRatio', { value: 1.5, configurable: true });
run("store.set('onboard760',1); fit(); tab='home'; render();");
const logical = run('window.__logical830');
console.log('logique', logical);
assert.equal(logical.w, 1280); assert.equal(logical.h, 720);
assert(Math.abs(logical.s - 0.666) < 0.01, 'échelle 0,666');
assert.equal(run('APP_VERSION'), appVersion());
assert(run('verNum("1.0.1") < verNum("1.0.2") && verNum("1.0.2") < verNum("1.1")'), 'ordre versions');
// accueil : micro, étoile, encadré lieu, image YouTube Music
run("tab='home'; render();");
const doc = w.document;
console.log('mic', !!doc.querySelector('[data-mic805]'), 'star', !!doc.querySelector('[data-star805]'), 'place', !!doc.querySelector('[data-place805]'));
assert(doc.querySelector('#screen [data-roadbox] [data-mic805]'), 'micro bas gauche widget route');
assert(doc.querySelector('#screen [data-roadbox] [data-star805]'), 'étoile bas droite');
assert(doc.querySelector('#screen [data-roadbox] [data-place805]'), 'encadré lieu');
run("act('pl805:show')");
assert.equal(doc.querySelector('[data-place805]').style.display, 'block', 'encadré lieu affiché');
const mArt = doc.querySelector('#screen [data-img="mArt"]');
console.log('mArt', mArt && mArt.getAttribute('src'), mArt && mArt.style.display);
if (mArt) assert(/ytmusic/.test(mArt.getAttribute('src') || ''), 'image YouTube Music au repos');
// Réglages : deux colonnes 380px + bouton Mise à jour dans le rendu settings796
run("tab='settings'; render();");
const grid = doc.querySelector('[data-ipad798]');
console.log('settings grid', grid && grid.style.gridTemplateColumns);
assert(grid, 'réglages settings796 rendus');
assert(/380px/.test(grid.getAttribute('style')), 'colonne 380px');
const upd = [...doc.querySelectorAll('#screen button')].find(b => /Mise à jour/.test(b.textContent) && b.textContent.includes(appVersion()));
console.log('bouton maj', !!upd, upd && upd.getAttribute('data-act'));
assert(upd, 'bouton Mise à jour présent en haut des Réglages');
assert(['updCheck','updGet'].includes(upd.getAttribute('data-act')));
// bienvenue dans la scène
run("if (window.Tour760) Tour760.welcome('none'); else act('tour760:welcome');");
const tour = doc.querySelector('#tour760');
console.log('tour parent', tour && tour.parentElement && tour.parentElement.id, 'texte', tour && /Lanceur Hakan/.test(tour.textContent));
assert(tour && tour.parentElement.id === 'stage', 'bienvenue dans la scène #stage');
assert(/Lanceur Hakan/.test(tour.textContent), 'nom Lanceur Hakan bienvenue');
console.log('erreurs', t.errors);
assert.equal(t.errors.length, 0, t.errors.join('\n'));
console.log('Parité ' + appVersion() + ' simulation OK');
