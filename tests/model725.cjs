// Étape 3 : le modèle 3D et les images de l'ancienne voiture ont été retirés.
// Ce contrôle vérifie leur absence et que l'interface Car3D reste inerte
// sans erreur (dessin générique ou photo personnelle à la place).
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const dir=path.join(__dirname,'../sources_assets');
for(const f of ['car/2008.glb','car/avant.webp','car/arriere.webp','car/route-360.webp'])
  assert(!fs.existsSync(path.join(dir,f)),'visuel ancienne voiture retiré : '+f);
const ctx={console};ctx.window=ctx;vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(dir,'car3d.js'),'utf8'),ctx,{filename:'car3d.js'});
assert.equal(ctx.Car3D.supported(),false,'Car3D inerte');
ctx.Car3D.attach();ctx.Car3D.detach();ctx.Car3D.update();ctx.Car3D.setAccent();ctx.Car3D.pause();ctx.Car3D.resume();
console.log('Visuel véhicule : ancien modèle retiré, Car3D inerte OK');
