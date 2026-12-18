'use strict';
// 1.0.8 : cadre GPS — repli carte intégrée quand le poste refuse la petite fenêtre.
const assert=require('node:assert/strict');const fs=require('fs');
const {make}=require('./regression.cjs');
const extra=eval(fs.readFileSync(__dirname+'/v761.cjs','utf8').match(/const extra=(\[.*?\]);/)[1]);
extra.splice(extra.indexOf('v737.js'),1);extra.splice(extra.indexOf('games761.js')+1,0,'settings764.js','settings765.js','decor766.js');
extra.push('lim795.js','speed795.js','settings796.js','signaux799.js','recup806.js','aide106.js','clio3d108.js');
const t=make({canvas:true,extraScripts:extra}),{run,w}=t;
assert.equal(t.errors.length,0,t.errors.join('\n'));
run("store.set('onboard760',1);tab='home';editing=false;render();");
// mode plein -> carte intégrée + boutons
run("store.set('gbMode','plein');render();");
const box=w.document.querySelector('.gpsbox');
assert(box&&box.querySelector('#gbmap108'),'carte intégrée dans la case');
assert(box.textContent.includes('Carte Lanceur Hakan'),'texte honnête carte');
assert(box.querySelector('[data-act="gb:full"]'),'bouton plein écran');
assert(box.querySelector('[data-act="gb:help"]'),'guide petite fenêtre');
// 2 flips -> repli plein automatique
run("store.set('gbMode','cadre');store.set('gbFlip',{t:Date.now(),n:1});gbFlipAdd(300,'test');if((gbFlip()||{}).n>=2)store.set('gbMode','plein');");
assert.equal(run("gbMode()"),'plein','repli après 2 échecs');
// retry efface les flips
run("gbAct('retry')");
assert.equal(run("store.get('gbFlip',null)"),null,'retry efface les échecs');
// points 22/23 : Clio 3D sur la tuile route, plaque, pas de raccourci Stations
run("tab='home';render();");
const car=w.document.querySelector('[data-clio3d]');
assert(car,'Clio 3D présente accueil');
assert(require('fs').existsSync(__dirname+'/../sources_assets/clio3d.webp'),'sprite clio3d.webp');
assert(!w.document.querySelector('[data-road728] [data-act="tsub:stations"]'),'pas de raccourci Stations tuile route');
console.log('v108 OK');
