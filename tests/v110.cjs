'use strict';
// 1.0.10 : guide « Petite fenêtre GPS » complété pour le Junsun de Hakan.
// Avertissement codes usine 8888/8878, chemin À propos, noms FR/EN des options,
// test d'abord avec Waze, risques et retour en arrière. Rien de publié ici.
const assert=require('node:assert/strict');const fs=require('fs');
const {make}=require('./regression.cjs');
const extra=eval(fs.readFileSync(__dirname+'/v761.cjs','utf8').match(/const extra=(\[.*?\]);/)[1]);
extra.splice(extra.indexOf('v737.js'),1);extra.splice(extra.indexOf('games761.js')+1,0,'settings764.js','settings765.js','decor766.js');
extra.push('lim795.js','speed795.js','settings796.js','signaux799.js','recup806.js','aide106.js','clio3d108.js');
const t=make({canvas:true,extraScripts:extra}),{run,w}=t;
assert.equal(t.errors.length,0,t.errors.join('\n'));
assert.equal(run("APP_VERSION"),'1.0.10','version 1.0.10');
assert(run("CHANGELOG[0][0]==='1.0.10' && CHANGELOG[0][2].join(' ').includes('8888')"),'journal 1.0.10 avec avertissement codes usine');
run("store.set('onboard760',1);tab='home';editing=false;render();");
run("openSet('Navigation','Petite fenêtre GPS')");
const txt=w.document.body.textContent.replace(/\s+/g,' ').replace(/'/g,'’');
// avertissement codes usine : ne pas utiliser, ne rien changer, 5678 = logo seulement
assert(txt.includes('Ne tape aucun code usine'),'avertissement codes usine');
assert(txt.includes('8888')&&txt.includes('menu restreint'),'8888 menu restreint');
assert(txt.includes('8878')&&txt.includes('menu complet'),'8878 menu complet');
assert(txt.includes('ne les utilise pas pour la petite fenêtre'),'8888/8878 interdits pour ça');
assert(txt.includes('casser le boîtier CAN'),'risque CAN');
assert(txt.includes('5678')&&txt.includes('logo de démarrage'),'5678 logo seulement');
// étape 1 : chemin Junsun + 7 appuis + photo si introuvable, aucun code au hasard
assert(txt.includes('Réglages du poste › Infos appareil / À propos'),'chemin Junsun FR');
assert(txt.includes('Car infotainment › About device'),'chemin Junsun EN');
assert(txt.includes('Numéro de build')&&txt.includes('7 fois'),'7 appuis build');
assert(txt.includes('photo de l’écran à Perle'),'photo à Perle si introuvable');
assert(txt.includes('aucun code tapé au hasard'),'pas de code au hasard');
// étape 2 : noms exacts FR/EN + débogage USB seulement si ADB
assert(txt.includes('Activer les fenêtres en mode libre')&&txt.includes('Enable freeform windows'),'option fenêtres libres FR/EN');
assert(txt.includes('Forcer possibilité de redimensionner')&&txt.includes('Force activities to be resizable'),'option redimensionner FR/EN');
assert(txt.includes('Débogage USB')&&txt.includes('seulement si'),'débogage USB conditionnel');
// étape 4 : Waze d'abord, AutoLink/CarPlay peut refuser, fermer avant test
assert(txt.includes('Tester — d\'abord avec Waze')||txt.includes('Tester — d’abord avec Waze'),'tester d’abord avec Waze');
assert(txt.includes('AutoLink / CarPlay peut refuser de se redimensionner'),'AutoLink peut refuser');
assert(txt.includes('Ferme d’abord l’appli'),'fermer l’appli avant test');
// firmware bloque : pas de root/flash
assert(txt.includes('firmware du poste qui bloque'),'firmware bloque');
assert(txt.includes('pas de root ni de flash'),'pas de root/flash');
// risques / réversible
assert(txt.includes('réversible'),'réversible');
assert(txt.includes('s’afficher bizarrement'),'applis bizarrement');
assert(txt.includes('désactive les 2 options'),'retour en arrière options');
assert(txt.includes('avec 0 à la place de 1'),'retour en arrière commandes 0');
// commandes ADB conservées + boutons vers les bons écrans
assert(txt.includes('settings put global enable_freeform_support 1'),'commande freeform');
assert(txt.includes('settings put global force_resizable_activities 1'),'commande resizable');
assert(w.document.querySelector('[data-act="fw:about"]'),'bouton À propos');
assert(w.document.querySelector('[data-act="fw:dev"]'),'bouton options développeur');
assert(w.document.querySelector('[data-act="fw:copy"]'),'bouton copier commandes');
assert(w.document.querySelector('[data-act="fw:test"]'),'bouton tester');
console.log('v110 OK');
