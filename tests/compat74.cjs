// WebView 74 (autoradio de Hakan, Android 10 / Chrome 74) :
// ?. et ?? (Chrome 80+) rendent un script entier illisible et laissent
// un écran vide. Aucun script chargé au démarrage ne doit en contenir,
// et boot74.js (polyfills + journal visible) doit rester le premier.
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
const dir = path.join(__dirname, '../sources_assets');
const idx = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
const scripts = [...idx.matchAll(/<script src="([^"]+)"/g)].map(m => m[1]);
assert.equal(scripts[0], 'boot74.js', 'boot74.js chargé en premier');
for (const s of scripts) {
  const code = fs.readFileSync(path.join(dir, s), 'utf8');
  // Formes réelles de chaînage optionnel (?.nom, ?.[, ?.() et ?? ;
  // les ternaires « ? .82 : » et regex de ponctuation ne comptent pas.
  assert(!/\?\.[A-Za-z_$]|\?\.\[|\?\.\(|\?\?/.test(code), 'syntaxe post-Chrome 74 dans ' + s);
}
console.log('Compat WebView 74 : ' + scripts.length + ' scripts sans ?. ni ??, boot74 en premier OK');
