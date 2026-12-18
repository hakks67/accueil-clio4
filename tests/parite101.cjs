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
assert.equal(doc.querySelectorAll('#screen [data-mic805]').length, 0, 'point 18 : un seul micro (doublon retiré)');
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
assert(!/Réglages voiture/.test(bar.textContent), '1.0.3 : Réglages voiture retiré de la barre du bas');
assert(/Réglages appli/.test(bar.textContent), 'libellé Réglages appli dans la barre du bas');
assert.deepEqual(JSON.parse(run('JSON.stringify(arApps())')), ['d:radio', 'x:reglagesappli', 'd:music', 'd:carplay', 'd:car'], '1.0.3 : barre du bas sans d:settings, Réglages appli conservé');
assert.equal(run("arTile('d:settings', 64, palette())[1]"), 'Réglages voiture', 'd:settings renommé Réglages voiture');
assert.equal(run("arTile('x:reglagesappli', 64, palette())[1]"), 'Réglages appli', 'x:reglagesappli libellé Réglages appli');
assert(!doc.querySelector('#screen [data-mic805]'), 'point 18 : micro doublon toujours absent');
assert(doc.querySelector('#screen [data-roadbox] [data-star805]'), 'étoile toujours là');
assert(doc.querySelector('#screen [data-roadbox] [data-place805]'), 'encadré lieu toujours là');
// Points accueil 1.0.3 : pas de batterie en haut, icônes centrées, engrenage plein, pas de case Bonsoir.
run("store.set('voltShow',true); tab='home'; render();");
assert(!doc.querySelector('[data-act="st47:volt"]'), '1.0.3 : indicateur batterie retiré de la barre du haut, même voltShow activé avant');
const sysBox = doc.querySelector('[data-k2="sys"]');
assert(sysBox && sysBox.style.justifyContent === 'center', 'icônes 4G/Bluetooth/Wi-Fi centrées dans leur case');
assert(sysBox.querySelector('[data-act="sys:mobile"]') && sysBox.querySelector('[data-act="sys:bt"]') && sysBox.querySelector('[data-act="sys:wifi"]'), '4G, Bluetooth et Wi-Fi toujours là');
const gearBtn = doc.querySelector('.hdr830-gear');
assert(gearBtn && gearBtn.style.width === '48px' && gearBtn.querySelector('svg path'), 'vrai engrenage réglages en haut à droite, plus grand');
const helloEl = doc.querySelector('[data-k="hello"]');
assert(!helloEl || helloEl.style.display === 'none', 'case « Bonsoir Profil » retirée de l’en-tête');
// Barre de gauche : plus de réglages, même si la liste enregistrée les contient encore.
run("store.set('dockOrder730',['gps','music','radio','phone','settings']); tab='home'; render();");
assert(!doc.querySelector('[data-dock730="settings"]'), '1.0.3 : réglages retirés de la barre de gauche');
// Réglages appli : même action que l’engrenage du haut, code PIN respecté.
run("tab='home'; render(); store.set('lockSet820','1234'); act('arapp:open:1');");
assert(doc.querySelector('#pin820'), 'code PIN demandé avant les réglages de l’appli');
assert.notEqual(run('tab'), 'settings', 'réglages de l’appli fermés tant que le code n’est pas saisi');
run("act('rg820:pinx'); store.set('lockSet820',''); tab='home'; render(); act('arapp:open:1');");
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
// Modèle Bienvenue validé par Hakan le 17 décembre 2026 (future 1.0.3, en attente) :
// plein écran agrandi, textes exacts, profils + Nouveau conducteur + grande touche Continuer.
const wel103 = tour.querySelector('[data-welcome103]');
assert(wel103, 'bienvenue plein écran data-welcome103');
assert.equal(wel103.style.width, '100%', 'bienvenue pleine largeur');
assert.equal(wel103.style.height, '100%', 'bienvenue pleine hauteur');
for (const txt of ['Bienvenue 👋', 'Renault Clio IV - 1,5 dCi 90 - DB060FK', 'Choisissez votre profil ou créez-en un nouveau', 'Nouveau', 'conducteur', 'Continuer ▶'])
  assert(wel103.textContent.includes(txt), 'texte bienvenue : ' + txt);
assert(wel103.querySelector('img[src="logo-renault-blanc.png"]'), 'logo Renault bienvenue');
assert.equal(wel103.querySelectorAll('[data-t^="p"]').length, 3, 'trois profils bienvenue');
assert(wel103.querySelector('[data-t="new"]'), 'case Nouveau conducteur');
assert.equal(wel103.querySelector('[data-t="p0"]').style.width, '238px', 'cartes profils agrandies');
assert.equal(wel103.querySelector('[data-t="next"]').style.height, '66px', 'grande touche Continuer');
assert.equal(wel103.querySelectorAll('input[data-photo760]').length, 3, 'photo par profil');
// Écran de démarrage « Bonsoir Profil » (chaque lancement), modèle validé par Hakan le 17 décembre 2026
// (capture bonsoir-plein-ecran-1.0.3.png) : tout écran, profils élargis, blocs agrandis, Continuer ferme.
run("Tour760.close(); store.set('welcome',true); store.set('dgWelDone',false); welShow();");
const wel = doc.querySelector('#welcome [data-bonsoir103]');
console.log('démarrage bonsoir', !!wel, wel && wel.textContent.replace(/\s+/g, ' ').slice(0, 160));
assert(wel, 'écran Bonsoir de démarrage plein écran');
assert.equal(wel.style.width, '100%', 'Bonsoir pleine largeur');
assert.equal(wel.style.height, '100%', 'Bonsoir pleine hauteur');
for (const txt of ['Profil 1', "touche ton profil si ce n'est pas toi", 'Thème', 'Vérification de l\'autoradio', 'Valider', 'Définir comme lanceur officiel', 'Menu de l\'autoradio', 'Musique de toutes les applis', 'Autoriser', 'Continuer avec Profil 1', 'Pour ne plus afficher cet écran : Paramètres → Profils.'])
  assert(wel.textContent.includes(txt), 'texte Bonsoir : ' + txt);
assert(/(Bonjour|Bon après-midi|Bonsoir) Profil 1/.test(wel.textContent), 'salutation + profil au démarrage');
assert.equal(wel.querySelectorAll('[data-act^="wel:prof:"]').length, 3, 'trois profils Bonsoir');
assert(['150px','188px'].includes(wel.querySelector('[data-act="wel:prof:0"]').style.height), 'cartes profils élargies (188px à 3 blocs comme la capture, 150px si plus d\'alertes)');
assert(['50px','58px'].includes(wel.querySelector('[data-act="wel:go"]').style.height), 'grande touche Continuer avec le profil');
assert.equal(wel.querySelectorAll('input[data-photo760]').length, 3, 'photo par profil au démarrage');
const dgRow = wel.querySelector('[data-dgrow]');
assert(dgRow && dgRow.parentElement.hasAttribute('data-welcheck') && dgRow.parentElement.firstElementChild === dgRow, 'bloc Vérification en premier');
assert(wel.querySelector('[data-act="wel:new"]'), 'Nouveau conducteur au démarrage');
run("act('wel:prof:1');");
assert.equal(run('profIdx()'), 1, 'profil sélectionné au démarrage');
assert(doc.querySelector('#welcome'), 'sélection sans fermer : Continuer valide');
run("act('wel:new');");
assert(doc.querySelector('#welcome #welName'), 'formulaire nouveau conducteur');
run("document.querySelector('#welcome #welName').value='Test103'; act('wel:save');");
assert.equal(run("profiles()[profIdx()]"), 'Test103', 'nouveau conducteur créé et sélectionné');
run("act('wel:go');");
assert(!doc.querySelector('#welcome'), 'Continuer ferme l\'écran Bonsoir de démarrage');
// Variante cinq blocs validée par Hakan le 17 décembre 2026 (capture bonsoir-cinq-blocs-plein-ecran-1.0.3.png) :
// GPS reçu, lanceur/musique/boîtier/démarrage auto à régler + Vérification = cinq blocs, plein écran sans défilement.
run("store.set('profiles',['Profil 1','Profil 2','Profil 3']); store.set('profile',0); store.set('dgWelDone',false);" +
  "window.welState=function(){return{isHome:false,music:false,auto:false,gps:true,car:false,qf:1,dg:[false,false,false,'',null]};}; welShow();");
const wel5 = doc.querySelector('#welcome [data-bonsoir103]');
assert(wel5, 'écran Bonsoir cinq blocs');
assert.equal(wel5.style.width, '100%', 'cinq blocs pleine largeur');
assert.equal(wel5.style.height, '100%', 'cinq blocs pleine hauteur');
const rows5 = wel5.querySelector('[data-welcheck]');
assert(rows5 && rows5.getAttribute('data-welrows') === '5', 'cinq blocs comptés');
assert.equal(rows5.children.length, 5, 'cinq blocs affichés');
for (const txt of ['Vérification de l\'autoradio', 'Valider', 'Définir comme lanceur officiel', 'Définir', 'Menu de l\'autoradio', 'Musique de toutes les applis', 'Autoriser', 'Infos voiture : rien reçu du boîtier', 'Boîtier CAN non lu sur ce poste', 'Voir le détail', 'Démarrage automatique au contact', 'Régler', 'Continuer avec Profil 1', 'Pour ne plus afficher cet écran : Paramètres → Profils.'])
  assert(wel5.textContent.includes(txt), 'texte cinq blocs : ' + txt);
assert(!wel5.textContent.includes('Position GPS'), 'pas de bloc GPS quand la position est reçue');
assert(rows5.firstElementChild.hasAttribute('data-dgrow'), 'Vérification en premier des cinq blocs');
assert.equal(wel5.querySelector('[data-act="wel:prof:0"]').style.height, '92px', 'cartes profils horizontales compactes cinq blocs');
assert.equal(wel5.querySelector('[data-act="wel:prof:0"]').style.flexDirection, 'row', 'avatar à gauche du nom cinq blocs');
assert.equal(wel5.querySelector('[data-act="wel:go"]').style.height, '54px', 'touche Continuer cinq blocs');
assert(!wel5.querySelector('[data-act="wel:new"]'), 'pas de pastille Nouveau conducteur sur la capture cinq blocs');
run("act('wel:go');");
assert(!doc.querySelector('#welcome'), 'Continuer ferme la variante cinq blocs');
run("store.set('profiles',['Profil 1','Profil 2','Profil 3']); store.set('profile',0); tab='home'; render();");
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

// Onglets Route/Voiture/Loisirs/Outils (Hakan 17/12 soir : « loisirs et outils il y a plus rien ») :
// mode secours / interrupteurs coupés ne doivent plus vider les onglets ; anciens programmes réintégrés.
run("Try750.allOff('test-parite')");
const expectTiles={route:6,car:7,fun:7,tools:6}; // 1.0.3 nouveautés utiles : +Conduite utile +Où est ma voiture (Route), +Budget et rappels (Voiture)
for(const g of Object.keys(expectTiles)){run("tab='"+g+"';render();");assert.equal(doc.querySelectorAll('.nav830-tile').length,expectTiles[g],'tuiles '+g+' même en mode secours');}
run("tab='fun';render();");
for(const n of ['Télé','Radios','Jeux','Dashcam','Livres audio','Webcams en direct','Sorties du week-end'])assert(doc.querySelector('#screen').textContent.includes(n),'Loisirs : '+n);
for(const k of ['livres','webcams','sorties']){run("act('nav830:open:"+k+"')");assert.equal(run('tab'),'outils',k+' ouvre son programme');}
// Verrou pageOutils818 retiré (comme en test) : page Outils ouvrable interrupteurs coupés.
run("tab='outils';render();");
assert(!/désactivé dans Nouveautés/.test(doc.querySelector('#screen').textContent), 'page Outils sans verrou en mode secours');
assert(doc.querySelectorAll('#screen button').length > 3, 'tuiles Outils présentes en mode secours');
// Nouveautés utiles 1.0.3 : pages ouvrables même en mode secours, interrupteurs Réglages.
for(const k of ['conduite103','parking103','budget103']){run("act('asub818:"+k+"')");assert.equal(run('tab'),'outils',k+' ouvre sa page');}
run("tab='route';render();");for(const n of ['Conduite utile','Où est ma voiture'])assert(doc.querySelector('#screen').textContent.includes(n),'Route : '+n);
run("tab='car';render();");assert(doc.querySelector('#screen').textContent.includes('Budget et rappels'),'Voiture : Budget et rappels');
run("Try750.allOn();tab='home';render();");
// Migration 1.0.3 : d:settings retiré une fois des barres enregistrées, Réglages appli gardé.
run("store.set('arApps_0',['d:radio','d:settings','x:reglagesappli','d:music']);store.set('reglagesVoitureBarreRetire',false);");
run(src811);
assert.deepEqual(JSON.parse(run("JSON.stringify(store.get('arApps_0'))")), ['d:radio', 'x:reglagesappli', 'd:music'], 'migration 1.0.3 : Réglages voiture retiré, Réglages appli gardé');
run("store.set('arApps_0',['d:radio','d:settings','x:reglagesappli']);");
run(src811);
assert(run("store.get('arApps_0').includes('d:settings')"), 'migration unique : remise via ✎ respectée ensuite');
console.log('erreurs', t.errors);
assert.equal(t.errors.length, 0, t.errors.join('\n'));
console.log('Parité ' + appVersion() + ' simulation OK');
