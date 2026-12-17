'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),{make}=require('./regression.cjs');
const extra=eval(fs.readFileSync(__dirname+'/v761.cjs','utf8').match(/const extra=(\[.*?\]);/)[1]);extra.splice(extra.indexOf('games761.js')+1,0,'settings764.js','settings765.js','decor766.js');extra.push('tomtom767.js');extra.splice(extra.indexOf('v740.js'),0,'tomtom-config781.js');
const t=make({canvas:true,extraScripts:extra}),{w,run}=t,C=w.TomTomConfig781;
// Aucune clé fournie : démarrage sans clé, fonctions TomTom inactives.
assert.equal(run("store.get('tomtomKey740','')"),'','aucune clé préconfigurée au premier démarrage');
assert.equal(C.isDefault(),false);assert.equal(C.hasKey(),false);assert.equal(C.defaultKey,'');
assert.equal(w.TomTom767.enabled(),false,'TomTom inactif sans clé personnelle');
const src=fs.readFileSync(__dirname+'/../sources_assets/tomtom-config781.js','utf8');
assert(!/DEFAULT_KEY\s*=\s*['"][^'"]+['"]/.test(src),'aucune clé par défaut dans les sources');
// Migration : une ancienne clé stockée est effacée une seule fois.
run("store.set('tomtomKey740','ancienne-cle-stockee');store.set('tomtomKeyClioMigrated1',false);");
run(src);assert.equal(run("store.get('tomtomKey740')"),'','ancienne clé stockée effacée par la migration');
// Clé personnelle : conservée aux redémarrages, jamais écrasée.
const fake='cle-personnelle-de-test-123456';C.remember(fake);run(src);
assert.equal(run("store.get('tomtomKey740')"),fake,'clé personnelle conservée');
assert.equal(C.hasKey(),true);assert.equal(w.TomTom767.enabled(),true);
// Effacement volontaire respecté, pas de restauration d'une clé fournie.
C.remember('');run(src);assert.equal(run("store.get('tomtomKey740')"),'','effacement volontaire respecté');
assert.equal(w.TomTom767.enabled(),false);
assert.equal(C.restore(),false,'plus de clé préconfigurée à restaurer');
assert.equal(run("store.get('tomtomKey740')"),'','restore ne réinstalle rien');
// Réglages : texte honnête, champ masqué, pas de bouton de restauration.
run("render();");const p=run('palette()'),html=w.V740.settingsTraffic(p);
assert(html.includes('Aucune clé TomTom n\'est fournie'));
assert(html.includes('developer.tomtom.com'));
assert(!html.includes('Rétablir la clé préconfigurée'));
assert(html.includes('type="password"'));
const index=fs.readFileSync(__dirname+'/../sources_assets/index.html','utf8');assert(index.indexOf('tomtom-config781.js')>index.indexOf('v4.js'));assert(index.indexOf('tomtom-config781.js')<index.indexOf('v740.js'),'migration avant le démarrage des services TomTom');
assert.equal(t.errors.length,0,t.errors.join('\n'));t.dom.window.close();console.log('OK TomTom Accueil Clio : aucune clé fournie, migration, clé personnelle, effacement volontaire');
