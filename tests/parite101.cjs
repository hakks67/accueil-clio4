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
// Barre du bas de l'accueil (demande de Hakan le 17 décembre 2026, prochaine version 1.0.2) :
// l'ancien raccourci « Réglages » devient « Réglages voiture » (d:settings, réglages du poste, inchangé)
// et « Réglages appli » juste à côté ouvre les réglages internes de Lanceur Hakan via act('gear').
// Pas de bouton pilule à côté du micro (choix abandonné au profit de la barre du bas).
assert(!doc.querySelector('[data-reglages102]'), 'pas de pilule Réglages à côté du micro');
const bar = doc.querySelector('#screen [data-arapps]');
console.log('barre du bas', bar && bar.textContent.replace(/\s+/g, ' ').trim(), run("JSON.stringify(arApps())"));
assert(bar, 'barre du bas présente sur l’accueil');
assert(/Réglages voiture/.test(bar.textContent), 'libellé Réglages voiture dans la barre du bas');
assert(/Réglages appli/.test(bar.textContent), 'libellé Réglages appli dans la barre du bas');
assert.deepEqual(JSON.parse(run('JSON.stringify(arApps())')), ['d:radio', 'd:settings', 'x:reglagesappli', 'd:music', 'd:carplay', 'd:car'], 'Réglages appli juste après Réglages voiture (d:settings inchangé)');
assert.equal(run("arTile('d:settings', 64, palette())[1]"), 'Réglages voiture', 'd:settings renommé Réglages voiture');
assert.equal(run("arTile('x:reglagesappli', 64, palette())[1]"), 'Réglages appli', 'x:reglagesappli libellé Réglages appli');
assert(doc.querySelector('#screen [data-roadbox] [data-mic805]'), 'micro toujours là');
assert(doc.querySelector('#screen [data-roadbox] [data-star805]'), 'étoile toujours là');
assert(doc.querySelector('#screen [data-roadbox] [data-place805]'), 'encadré lieu toujours là');
// Réglages voiture : ouvre les réglages du poste, pas l’écran Réglages de l’appli.
run("tab='home'; render(); act('arapp:open:1');");
assert.notEqual(run('tab'), 'settings', 'Réglages voiture n’ouvre pas les réglages de l’appli');
run("closeOverlays(); tab='home'; render();");
// Réglages appli : même action que l’engrenage du haut, code PIN respecté.
run("store.set('lockSet820','1234'); act('arapp:open:2');");
assert(doc.querySelector('#pin820'), 'code PIN demandé avant les réglages de l’appli');
assert.notEqual(run('tab'), 'settings', 'réglages de l’appli fermés tant que le code n’est pas saisi');
run("act('rg820:pinx'); store.set('lockSet820',''); tab='home'; render(); act('arapp:open:2');");
assert.equal(run('tab'), 'settings', 'Réglages appli ouvre l’écran Réglages de Lanceur Hakan');
// Réglages : deux colonnes 380px + bouton Mise à jour dans le rendu settings796
run("tab='settings'; render();");
const grid = doc.querySelector('[data-ipad798]');
console.log('settings flex', grid && grid.style.display, grid && grid.style.flexDirection);
assert(grid, 'réglages settings796 rendus');
// Deux colonnes réelles à 853x480 (photo Hakan 17/12/2026 : la grille
// 380px + 1fr retombait en une colonne sur WebView 74) : flex explicite,
// liste 380px fixe, détail flexible, défilements indépendants.
assert.equal(grid.style.display, 'flex', 'réglages en flex, pas en grille');
assert.equal(grid.style.flexDirection, 'row', 'réglages en ligne : deux colonnes');
const sideCol = grid.querySelector('[data-settings-scroll="side"]');
const mainCol = grid.querySelector('[data-settings-main]');
assert(sideCol && mainCol, 'colonne liste + colonne détail présentes');
assert.equal(sideCol.style.width, '380px', 'liste de gauche 380px');
assert.equal(sideCol.style.flexBasis, '380px', 'liste de gauche flex-basis 380px');
assert.equal(sideCol.style.flexShrink, '0', 'liste de gauche ne rétrécit pas');
assert.equal(mainCol.style.flexGrow, '1', 'détail prend le reste de la largeur');
assert.equal(mainCol.style.minWidth, '0px', 'détail peut rétrécir sans pousser la liste');
assert(sideCol.nextElementSibling === mainCol, 'détail juste à droite de la liste');
assert(grid.querySelector('[data-settings-scroll="body"]'), 'défilement du détail indépendant');
const idxCss = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
assert(/\[data-ipad798\]\{display:flex!important;flex-direction:row!important\}/.test(idxCss), 'CSS prioritaire deux colonnes dans index.html');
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
// Migration unique « Réglages appli » : inséré après d:settings dans la barre enregistrée de chaque profil,
// sans rien retirer ni déplacer ; barre pleine laissée intacte ; retrait ensuite respecté ; remise via ✎ possible.
const src811 = fs.readFileSync(path.join(dir, 'raccourcis811.js'), 'utf8');
run("store.set('arApps_0',['d:radio','d:settings','d:music']);store.set('arApps_1',['d:car','d:radio']);" +
    "store.set('arApps_2',['d:settings','d:radio','d:music','d:carplay','d:car','d:phone','d:gps','x:nuit','x:cherche','x:soleil','a:com.exemple.a','a:com.exemple.b']);" +
    "store.set('reglagesAppliBarre',false);");
run(src811);
assert.deepEqual(JSON.parse(run("JSON.stringify(store.get('arApps_0'))")), ['d:radio', 'd:settings', 'x:reglagesappli', 'd:music'], 'migration profil 0 : après d:settings, choix gardés');
assert.deepEqual(JSON.parse(run("JSON.stringify(store.get('arApps_1'))")), ['d:car', 'd:radio', 'x:reglagesappli'], 'migration profil 1 sans d:settings : ajouté en fin, choix gardés');
assert.equal(run("store.get('arApps_2').length"), 12, 'migration profil 2 : barre pleine intacte');
assert(!run("store.get('arApps_2').includes('x:reglagesappli')"), 'migration profil 2 : rien écrasé');
run("store.set('arApps_0',['d:radio','d:settings','d:music']);");
run(src811);
assert.deepEqual(JSON.parse(run("JSON.stringify(store.get('arApps_0'))")), ['d:radio', 'd:settings', 'd:music'], 'migration unique : un retrait ne revient pas tout seul');
// Retirable/remettable comme les autres raccourcis : présent dans le choix ✎ (section Actions), avec Réglages voiture.
run("tab='home'; arPick='new'; render();");
const pick = doc.getElementById('arPickLayer');
console.log('choix raccourci ✎', !!pick, pick && /Réglages appli/.test(pick.textContent), pick && /Réglages voiture/.test(pick.textContent));
assert(pick && pick.querySelector('[data-act="arapp:set:x:reglagesappli"]'), 'Réglages appli remettable via ✎');
assert(pick && pick.querySelector('[data-act="arapp:set:d:settings"]') && /Réglages voiture/.test(pick.textContent), 'Réglages voiture aussi dans le choix ✎');
run("act('arapp:set:x:reglagesappli');");
assert(run("arApps().includes('x:reglagesappli')"), 'Réglages appli remis dans la barre via ✎');
run("arPick=null; tab='home'; render();");
// Fluidité des Réglages (demande Hakan 2026-12-17) : caches sans perte d'option ni d'apparence.
// Liste Widget route ouverte deux fois : mêmes pages, mêmes résumés (cache), aucune page perdue.
run("Settings720.query='';tab='settings';act('set804:cat:3');");
const list1 = doc.querySelector('[data-list804]').textContent;
const nList = doc.querySelectorAll('[data-list804] button').length;
run("act('set804:cat:0');act('set804:cat:3');");
assert.equal(doc.querySelector('[data-list804]').textContent, list1, 'liste Widget route identique au 2e passage (cache résumés)');
assert(nList >= 7, 'toutes les pages Widget route présentes');
assert.equal(doc.querySelectorAll('[data-list804] button').length, nList, 'aucune page perdue par le cache');
// Recherche : index gardé après un aller-retour accueil, résultats toujours là.
run("Settings720.query='vitesse';tab='settings';render();");
assert(/résultat/.test(doc.querySelector('#screen').textContent), 'recherche vitesse : résultats');
run("tab='home';render();tab='settings';render();");
assert(/résultat/.test(doc.querySelector('#screen').textContent), 'recherche conservée après aller-retour (index en cache)');
run("Settings720.query='';tab='settings';render();");
// Cartes en CSS : présentes, variante sombre/claire portée par l'attribut.
run("act('set804:open:2:0:');");
assert(doc.querySelector('[data-card798]'), 'cartes des réglages présentes (CSS)');
assert(['l', 'd'].includes(doc.querySelector('[data-card798]').getAttribute('data-card798')), 'variante de carte l/d');
// paint() indexé met toujours l'horloge des Réglages à jour.
run("paint();");
assert(/\d{2}:\d{2}/.test(doc.querySelector('[data-k="clk2"]').textContent), 'horloge Réglages à jour après paint indexé');
console.log('erreurs', t.errors);
assert.equal(t.errors.length, 0, t.errors.join('\n'));
console.log('Parité ' + appVersion() + ' simulation OK');
