'use strict';
// Version courante lue dynamiquement dans sources_assets/v4.js (APP_VERSION).
// Les tests ne figent plus un numéro exact (cause des échecs du workflow
// « Vérifier les sources » au passage 1.00 -> 1.0.1, 2026-12-17) : ils
// vérifient le format majeur.mineur(.correctif), la cohérence avec v4.js et
// l'ordre via verNum (même formule que sources_assets/v4.js, où
// Number('1.0.1') vaudrait NaN).
const fs = require('node:fs');
const path = require('node:path');

function appVersion() {
  const v4 = fs.readFileSync(path.join(__dirname, '..', 'sources_assets', 'v4.js'), 'utf8');
  const m = v4.match(/^const APP_VERSION = '([^']+)';/m);
  if (!m) throw new Error('APP_VERSION introuvable dans sources_assets/v4.js');
  return m[1];
}

// Même comparaison que l'application : chaque nombre pèse 1000x le suivant,
// donc 1.0.1 < 1.0.2 < 1.1.
function verNum(v) {
  return String(v || '0').split('.').map(x => parseInt(x, 10) || 0)
    .reduce((a, x, i) => a + x / Math.pow(1000, i), 0);
}

// Même correspondance que outils/preparer_apk728.py et le workflow de
// publication : majeur.mineur.correctif -> majeur*100 + mineur*50 + correctif + 1
// (1.0.1 -> 102), majeur.mineur -> majeur*100 + mineur*50 (1.1 -> 150),
// ancien majeur.MM -> majeur*100 + MM (1.00 -> 100, 1.01 -> 101).
function versionCode(v) {
  const s = String(v || '').trim();
  let m = s.match(/^(\d+)\.(\d+)\.(\d+)$/);
  if (m) return Number(m[1]) * 100 + Number(m[2]) * 50 + Number(m[3]) + 1;
  m = s.match(/^(\d+)\.(\d)$/);
  if (m) return Number(m[1]) * 100 + Number(m[2]) * 50;
  m = s.match(/^(\d+)\.(\d{2})$/);
  if (m) return Number(m[1]) * 100 + Number(m[2]);
  throw new Error('Version illisible : ' + v);
}

function assertCurrentVersion(assert, actual, label) {
  assert.match(String(actual), /^\d+\.\d+(\.\d+)?$/, (label || 'version') + ' : format majeur.mineur(.correctif)');
  assert.equal(actual, appVersion(), (label || 'version') + ' : cohérente avec APP_VERSION de v4.js');
  assert.ok(verNum(actual) >= verNum('1.00'), (label || 'version') + ' : au moins 1.00 (numérotation Lanceur Hakan)');
}

module.exports = { appVersion, verNum, versionCode, assertCurrentVersion };
