// Étape 3 puis 17/12/2026 : le modèle 3D, les images de l'ancienne voiture
// et car3d.js ont été retirés (plus de voiture 3D sur la route, demande de
// Hakan). Ce contrôle vérifie leur absence et que l'index ne charge plus
// car3d.js ni view3d793.js (fichier conservé mais hors chargement).
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const dir=path.join(__dirname,'../sources_assets');
for(const f of ['car/2008.glb','car/avant.webp','car/arriere.webp','car/route-360.webp','car3d.js'])
  assert(!fs.existsSync(path.join(dir,f)),'visuel ancienne voiture retiré : '+f);
const index=fs.readFileSync(path.join(dir,'index.html'),'utf8');
assert(!index.includes('src="car3d.js"'),'car3d.js non chargé');
assert(!index.includes('src="view3d793.js"'),'view3d793.js retiré du chargement (1.0.1)');
assert(index.includes('[data-car360],.car3dslot{display:none!important}'),
  'emplacement voiture 3D masqué');
console.log('Visuel véhicule : ancien modèle et car3d.js retirés, rien de chargé OK');
