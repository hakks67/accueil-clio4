/* OpenStreetMap (Overpass) robuste sur autoradio / 4G.
   Constat du 15/12/2026 : les serveurs Overpass publics tombent ou saturent
   tour à tour. Le délai de l'appelant est un BUDGET total partagé entre les
   miroirs, une réponse non-JSON ou sans liste d'éléments passe au miroir
   suivant, et le miroir qui a répondu est gardé 15 min.
   1.0.6 (rapport Hakan 18/12, v1.0.5 : timeouts répétés, journal rempli) :
   - miroir overpass.nchc.org.tw retiré (mort, martelé à chaque essai) ;
   - cooldown par miroir après échec (45 s, doublé jusqu'à 10 min) et pause
     globale après échec complet (20 s doublée jusqu'à 4 min) : pendant la
     pause, AUCUNE requête ne part, on ne réessaie plus en boucle ;
   - cache des réponses (lieux, stations…) : frais 10 min sans réseau,
     périmé jusqu'à 6 h en repli si le réseau échoue, gardé entre démarrages ;
   - cache de la dernière limitation lue : en cas d'échec, la limitation du
     même endroit (< 350 m, < 15 min) est resservie au lieu de disparaître ;
   - demandes identiques en cours partagées ; repli silencieux (l'erreur
     remonte sans bruit, c'est à l'écran de proposer son repli) et journal
     allégé : une seule ligne par pause, pas une par tentative. */
(() => {
 'use strict';
 const MAIN = 'https://overpass-api.de/api/interpreter';
 const MIRRORS = [MAIN,
  'https://overpass.private.coffee/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter'];
 const M = { good: 0, at: 0, fails: 0, last: '', tries: [], coolUntil: 0, consec: 0 };
 const mirrorCool = MIRRORS.map(() => 0), mirrorFails = MIRRORS.map(() => 0);
 const cache = new Map(), inFlight = new Map();
 let limitCache = null, cacheLoaded = false, lastLogAt = 0;
 const g0 = window.getJSON;
 if (typeof g0 !== 'function') return;
 const safe = (f, d) => { try { const v = f(); return v === undefined ? d : v; } catch (e) { return d; } };
 const distKm = (a, b, c, d) => { const R = 6371, t = Math.PI / 180, x = Math.sin((c - a) * t / 2) * Math.sin((c - a) * t / 2) + Math.cos(a * t) * Math.cos(c * t) * Math.sin((d - b) * t / 2) * Math.sin((d - b) * t / 2); return 2 * R * Math.asin(Math.sqrt(x)); };
 function loadCache() {
  if (cacheLoaded) return; cacheLoaded = true;
  const saved = safe(() => store.get('osmCache106', {}), {}) || {};
  Object.keys(saved).forEach(k => { const e = saved[k]; if (e && e.j && Array.isArray(e.j.elements) && Date.now() - e.at < 6 * 3600000) cache.set(k, e); });
  const lc = safe(() => store.get('osmLimit106', null), null);
  if (lc && lc.j && Array.isArray(lc.j.elements)) limitCache = lc;
 }
 function saveCache() {
  safe(() => {
   const o = {}; let n = 0;
   cache.forEach((e, k) => { if (n < 24 && Date.now() - e.at < 6 * 3600000 && JSON.stringify(e.j).length < 120000) { o[k] = e; n++; } });
   store.set('osmCache106', o);
   if (limitCache) store.set('osmLimit106', limitCache);
  });
 }
 function limitPos(rest) {
  let q = rest; try { q = decodeURIComponent(rest); } catch (e) { /* requête brute */ }
  if (q.indexOf('maxspeed') < 0) return null;
  const m = q.match(/around:\d+,(-?[\d.]+),(-?[\d.]+)/);
  return m ? { lat: Number(m[1]), lon: Number(m[2]) } : null;
 }
 function fallback(rest) {
  loadCache();
  const e = cache.get(rest);
  if (e && Date.now() - e.at < 6 * 3600000) return e.j;
  const pos = limitPos(rest);
  if (pos && limitCache && Date.now() - limitCache.at < 15 * 60000 &&
      distKm(pos.lat, pos.lon, limitCache.lat, limitCache.lon) < 0.35) return limitCache.j;
  return null;
 }
 function logPause(sec) {
  if (Date.now() - lastLogAt < 5 * 60000) return; lastLogAt = Date.now();
  safe(() => { if (typeof dlogAdd === 'function') dlogAdd('réseau', 'OpenStreetMap indisponible : pause ' + sec + ' s, cache utilisé si possible (pas de réessai en boucle)'); });
 }
 async function fetchMirrors(rest, timeout) {
  const budget = Math.max(8000, Math.min(60000, Number(timeout) || 30000));
  const deadline = Date.now() + budget;
  const start = Date.now() - M.at < 15 * 60000 ? M.good : 0;
  let err = null, tried = 0;
  M.tries = [];
  for (let k = 0; k < MIRRORS.length; k++) {
   const i = (start + k) % MIRRORS.length;
   if (Date.now() < mirrorCool[i]) continue; // miroir en cooldown : on ne le martèle pas
   const left = deadline - Date.now();
   if (left < 2500 && tried > 0) break;
   const per = Math.max(3500, Math.min(12000, Math.floor(left / (MIRRORS.length - k))));
   const t0 = Date.now(); tried++;
   try {
    const j = await g0.call(window, MIRRORS[i] + rest, per);
    if (!j || !Array.isArray(j.elements)) throw Error('réponse Overpass illisible');
    if (j.remark && /runtime error|too many|timeout|rate_limited/i.test(j.remark) && !j.elements.length) throw Error(j.remark);
    M.tries.push({ mirror: MIRRORS[i], ms: Date.now() - t0, ok: true });
    M.good = i; M.at = Date.now(); M.last = MIRRORS[i];
    mirrorFails[i] = 0; mirrorCool[i] = 0; M.consec = 0; M.coolUntil = 0;
    cache.set(rest, { at: Date.now(), j });
    if (cache.size > 40) cache.delete(cache.keys().next().value);
    const pos = limitPos(rest);
    if (pos && j.elements.length) limitCache = { at: Date.now(), lat: pos.lat, lon: pos.lon, j };
    saveCache();
    return j;
   } catch (e) {
    err = e; M.fails++;
    mirrorFails[i]++;
    mirrorCool[i] = Date.now() + Math.min(600000, 45000 * Math.pow(2, mirrorFails[i] - 1));
    M.tries.push({ mirror: MIRRORS[i], ms: Date.now() - t0, ok: false, err: String(e && e.message || e).slice(0, 90) });
   }
  }
  // Échec complet (ou tous les miroirs en cooldown) : pause globale croissante.
  M.consec++;
  const pause = Math.min(240000, 20000 * Math.pow(2, M.consec - 1));
  M.coolUntil = Date.now() + pause;
  logPause(Math.round(pause / 1000));
  const fb = fallback(rest);
  if (fb) return fb; // repli propre et silencieux : cache plutôt qu'erreur
  const e2 = err || Error('OpenStreetMap indisponible (pause réseau)');
  e2.quiet = true;
  throw e2;
 }
 window.getJSON = function (url, timeout) {
  if (typeof url !== 'string' || url.indexOf(MAIN) !== 0) return g0.apply(this, arguments);
  const rest = url.slice(MAIN.length);
  loadCache();
  const fresh = cache.get(rest);
  if (fresh && Date.now() - fresh.at < 10 * 60000) return Promise.resolve(fresh.j);
  if (inFlight.has(rest)) return inFlight.get(rest);
  if (Date.now() < M.coolUntil) { // pause : aucun réseau, cache ou erreur silencieuse
   const fb = fallback(rest);
   if (fb) return Promise.resolve(fb);
   const e = Error('OpenStreetMap en pause (réseau indisponible)'); e.quiet = true;
   return Promise.reject(e);
  }
  const p = fetchMirrors(rest, timeout);
  inFlight.set(rest, p);
  const done = () => { if (inFlight.get(rest) === p) inFlight.delete(rest); };
  p.then(done, done);
  return p;
 };
 window.Osm761 = { M, MIRRORS, cache, mirrorCool, reset() { M.coolUntil = 0; M.consec = 0; mirrorCool.fill(0); mirrorFails.fill(0); cache.clear(); limitCache = null; } };
})();
