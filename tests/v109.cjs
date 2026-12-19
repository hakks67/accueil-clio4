'use strict';
// 1.0.9 : Clio de dos par défaut ; case GPS, un appui ouvre l'appli, plus de bouton mort.
const assert=require('node:assert/strict');const fs=require('fs');
const {make}=require('./regression.cjs');
const extra=eval(fs.readFileSync(__dirname+'/v761.cjs','utf8').match(/const extra=(\[.*?\]);/)[1]);
extra.splice(extra.indexOf('v737.js'),1);extra.splice(extra.indexOf('games761.js')+1,0,'settings764.js','settings765.js','decor766.js');
extra.push('lim795.js','speed795.js','settings796.js','signaux799.js','recup806.js','aide106.js','clio3d108.js');
const t=make({canvas:true,extraScripts:extra}),{run,w}=t;
assert.equal(t.errors.length,0,t.errors.join('\n'));
run("store.set('onboard760',1);tab='home';editing=false;render();");
assert.equal(run("Clio3d108.frame()"),10,'vue arrière droite par défaut');
const car=w.document.querySelector('[data-clio3d]');
assert(car&&car.style.backgroundPosition.includes('43.478'),'position sprite arrière droite');
assert.equal(car.style.height,'36%','Clio à proportion de la voie, pas plus grande');
assert.equal(car.style.width,'54%','largeur Clio dans la voie');
// voie de droite : le décor fournit le centre (~57 %), sans inversion (demande Hakan 19/12)
run("document.querySelector('canvas[data-road]').roadCar731={x:0.568,y:0.92,laneWidth:0.216};Clio3d108.paint();");
assert(Math.abs(parseFloat(car.style.left)-56.8)<0.01,'Clio centrée sur la voie de droite : '+car.style.left);
// virage : la voiture tourne avec la route (cap du rendu conducteur)
run("document.querySelector('canvas[data-road]').driverYaw789=30;for(let i=0;i<12;i++)Clio3d108.paint();");
assert.equal(run("Clio3d108.frame()"),12,'virage à droite : vue tournée de 30°');
assert(car.style.backgroundPosition.includes('52.17'),'sprite virage');
run("document.querySelector('canvas[data-road]').driverYaw789=-15;for(let i=0;i<12;i++)Clio3d108.paint();");
assert.equal(run("Clio3d108.frame()"),9,'virage à gauche : vue tournée de -15°');
run("document.querySelector('canvas[data-road]').driverYaw789=0;for(let i=0;i<12;i++)Clio3d108.paint();");
assert.equal(run("Clio3d108.frame()"),10,'retour bien droite');
// mode inconnu : bouton principal = ouvrir l'appli, essai case en secondaire, guide accessible via plein
run("store.set('gbMode','');store.set('gbFlip',null);render();");
let box=w.document.querySelector('.gpsbox');
assert(box.querySelector('[data-act="gb:full"]'),'bouton Ouvrir direct');
assert(box.textContent.includes('Un appui ouvre'),'texte clair');
assert(box.querySelector('[data-act="gb:open"]'),'essai dans la case conservé');
// échec déjà vu -> plein + carte + guide, sans boucle
run("store.set('gbFlip',{t:Date.now(),n:1});render();");
box=w.document.querySelector('.gpsbox');
assert.equal(run("gbMode()"),'plein','repli dès 1 échec');
assert(box.querySelector('#gbmap108'),'carte intégrée');
assert(box.querySelector('[data-act="gb:help"]'),'guide petite fenêtre');
assert(box.querySelector('#gbaddr109'),'saisie adresse sur la carte');
assert(box.querySelector('#gbkb109'),'gros clavier tactile');
assert(box.querySelector('#gbmap108').style.position==='absolute','carte pleine case');
assert(box.querySelector('[data-act="gb:full"]').style.height==='48px','bulle appli en haut de la case');
assert(box.querySelector('[data-act="gb:full"]').style.borderRadius==='50%','bulle ronde');
assert(!box.textContent.includes('AutoLink'),'nom AutoLink non écrit dans la case');
assert(box.querySelector('[data-act="gb:menu"]').textContent.includes('⇄'),'bulle changer d\'application avec flèches');
assert(box.querySelector('[data-act="gb:help"]').textContent.trim()==='!','bulle point d\'exclamation aide');
assert(box.querySelector('#gbaddr109'),'barre de recherche en haut');
console.log('v109 OK');
