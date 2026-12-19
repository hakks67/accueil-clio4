'use strict';
// 1.0.12 : Voiture > Schéma de la voiture, vraie Clio de Hakan (fond retiré,
// schema-clio.webp), 9 cases validées en maquette le 19/12/2026.
// Gardée en attente : rien publié avant son « lance la mise à jour ».
const assert=require('node:assert/strict');const fs=require('fs');
const {make}=require('./regression.cjs');
const extra=eval(fs.readFileSync(__dirname+'/v761.cjs','utf8').match(/const extra=(\[.*?\]);/)[1]);
extra.splice(extra.indexOf('games761.js')+1,0,'settings764.js','settings765.js','decor766.js','view3d793.js');
extra.push('lim795.js','speed795.js','settings796.js','maj797.js','ciel799.js','resume799.js','musique799.js','signaux799.js','jeux800-data.js','jeux800.js','phares800.js','nouveau805.js','voyage805.js','distant805.js','design806.js','forme807.js','menage809.js','raccourcis811.js','barre813.js','ameliorations816.js','trajets817.js','applis818.js','stats818.js','divers818.js','outils820.js','jeux820-data.js','jeux820.js','radio820.js','iptv820.js','trajets820.js','reglages820.js','accueil820.js','recup806.js','aide106.js','clio3d108.js');
const t=make({canvas:true,extraScripts:extra}),{run,w}=t;
assert.equal(t.errors.length,0,t.errors.join('\n'));
assert.equal(run("APP_VERSION"),'1.0.12','version 1.0.12');
assert(run("CHANGELOG[0][0]==='1.0.12' && CHANGELOG[0][2].join(' ').includes('plein écran')"),'journal 1.0.12 plein écran');
assert(fs.existsSync(__dirname+'/../sources_assets/schema-clio.webp'),'image schema-clio.webp présente');
run("store.set('onboard760',1);tab='home';editing=false;render();");
run("act('asub818:schema');");
assert(w.document.body.innerHTML.includes('height:515px')&&w.document.body.innerHTML.includes('left:3.5%'),'schéma plein écran marges propres');
const img=w.document.querySelector('img[src="schema-clio.webp"]');
assert(img,'image Clio détourée affichée');
assert(!w.document.body.innerHTML.includes('viewBox="0 0 900 360"'),'ancien dessin retiré');
const boxes=[...w.document.querySelectorAll('[data-act^="ot820:sc:"]')];
assert.equal(boxes.length,9,'9 cases');
const labels=boxes.map(b=>b.textContent.trim());
for(const l of ['Avant','Moteur','Batterie','Vitres','Habitacle','Freins','Roues','Arrière','CT'])assert(labels.includes(l),'étiquette '+l);
for(const b of boxes){assert(/left:[\d.]+%/.test(b.getAttribute('style'))&&/top:[\d.]+%/.test(b.getAttribute('style')),'case positionnée en %');}
run("act('ot820:sc:moteur');");
assert(w.document.body.textContent.includes('Moteur'),'sélection Moteur');
assert.equal(t.errors.length,0,t.errors.join('\n'));
// point 24 : salutation + prénom du profil à côté du logo Renault
run("tab='home';render();");
const hello=w.document.querySelector('.hdr830-hello');
assert(hello,'salutation en-tête présente');
assert(hello.style.display!=='none','salutation visible');
assert(/^(Bonjour|Bon après-midi|Bonsoir) /.test(hello.textContent.trim()),'salutation selon l\'heure : '+hello.textContent);
assert(hello.textContent.includes(run("profiles()[profIdx()]")),'prénom du profil : '+hello.textContent);
assert(run("typeof greet760==='function' && ['Bonjour','Bon après-midi','Bonsoir'].includes(greet760())"),'greet760 matin/après-midi/soir');
console.log('v112 OK');
