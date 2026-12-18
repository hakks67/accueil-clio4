/* 1.0.3 (demande de Hakan : « Ajoute tout ce qui est utile ») — nouveautés
   utiles pour la voiture, en réutilisant ce qui existe déjà :
   - Route › Conduite utile : temps maison / travail en un appui (TomTom avec
     bouchons si la clé est là, sinon OSRM sans trafic, dit honnêtement),
     météo sur le trajet (open-meteo), zones de danger sur le plan avec la
     distance (données OpenStreetMap déjà récupérées par v47.js, zone
     approximative, jamais l'emplacement exact d'un radar), limite de la
     route en gros à côté de la vitesse (toujours affichée quand elle est
     connue, coupable dans les réglages).
   - Route › Où est ma voiture : position enregistrée au stationnement,
     retrouvée à pied (distance, direction, plan, itinéraire à pied).
   - Voiture › Budget et rappels : contrôle technique avec compte à rebours
     (date saisissable, sinon plan d'entretien existant), rappel pression
     des pneus tous les mois (pressions déjà enregistrées dans Entretien),
     coût au kilomètre depuis les pleins (compteur), dépenses par mois
     (pleins + entretien + péages/autres saisis ici).
   - Mode nuit automatique et raccourcis du bas personnalisables : déjà là,
     on les relie ici (interrupteur + glisser au doigt pour réordonner en
     mode ✎). Commandes vocales simples : voir v47.js (assistant).
   Chaque nouveauté se coupe dans Réglages › Vitesse et zones de danger ›
   Nouveautés utiles. Aucune donnée inventée : sans GPS, sans adresse ou
   sans réseau, l'écran le dit et propose le réglage qui manque.
   Écrit pour le WebView 74 de l'autoradio (aucune syntaxe post-Chrome 74). */
(function () {
 'use strict';
 var safe = function (f, d) { try { var v = f(); return v === undefined ? d : v; } catch (e) { return d; } };
 var e = function (s) { return typeof esc === 'function' ? esc(s == null ? '' : s) : String(s == null ? '' : s); };
 if (typeof store === 'undefined') return;

 var NV = [
  ['limite', 'Limite de vitesse toujours affichée', 'Le panneau de limitation en gros à côté de ta vitesse, dès qu’elle est connue. Il clignote toujours en rouge si tu dépasses.'],
  ['zones', 'Zones de danger sur le plan', 'Dans Conduite utile : le plan avec les zones de danger autour de toi et la distance de la plus proche.'],
  ['trajet', 'Temps maison / travail', 'Dans Conduite utile : le temps de trajet en un appui, avec les bouchons si ta clé TomTom est enregistrée.'],
  ['meteo', 'Météo sur le trajet', 'Dans Conduite utile : la météo ici, à la maison et au travail.'],
  ['parking', 'Où est ma voiture', 'La tuile Route › Où est ma voiture, pour retrouver la Clio à pied.'],
  ['ct', 'Rappel contrôle technique', 'Compte à rebours dans Budget et rappels, et un rappel à l’écran quand la date approche.'],
  ['pneus', 'Rappel pression des pneus', 'Tous les mois, avec tes pressions avant / arrière enregistrées.'],
  ['budget', 'Budget et dépenses', 'La tuile Voiture › Budget et rappels : coût au kilomètre depuis les pleins et dépenses par mois.'],
  ['voix', 'Commandes vocales simples', '« stations », « pleins », « maison », « où est ma voiture »… dans l’assistant (bouton micro).'],
  ['nuit', 'Mode nuit automatique', 'Écran sombre et plus doux selon le soleil (réglage existant, relié ici).'],
  ['raccourcis', 'Raccourcis du bas au doigt', 'En mode ✎, glisse un raccourci du bas à gauche ou à droite pour le déplacer.']
 ];
 var on = function (k) { return store.get('nvOn_' + k, true) !== false; };
 var P = function () { return safe(function () { return curP || palette(); }, null) || safe(function () { return palette(); }, {}); };
 var eur = function (n) { return (Math.round(n * 100) / 100).toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €'; };
 var eur0 = function (n) { return Math.round(n).toLocaleString('fr-FR') + ' €'; };
 var fr1 = function (n) { return (Math.round(n * 10) / 10).toLocaleString('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }); };
 var distM = function (a, b) { var R = 6371e3, r = Math.PI / 180, dLa = (b.lat - a.lat) * r, dLo = (b.lon - a.lon) * r; var x = Math.sin(dLa / 2) * Math.sin(dLa / 2) + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLo / 2) * Math.sin(dLo / 2); return 2 * R * Math.asin(Math.sqrt(x)); };
 var brg = function (a, b) { var r = Math.PI / 180, y = Math.sin((b.lon - a.lon) * r) * Math.cos(b.lat * r), x = Math.cos(a.lat * r) * Math.sin(b.lat * r) - Math.sin(a.lat * r) * Math.cos(b.lat * r) * Math.cos((b.lon - a.lon) * r); return (Math.atan2(y, x) / r + 360) % 360; };
 var fmtDist = function (m) { return m >= 1000 ? fr1(m / 1000) + ' km' : Math.round(m / 10) * 10 + ' m'; };
 var fmtMin = function (s) { var m = Math.round(s / 60); return m >= 60 ? Math.floor(m / 60) + ' h ' + ('0' + (m % 60)).slice(-2) : m + ' min'; };
 var here = function () { return safe(function () { return loc && isFinite(loc.lat) ? { lat: loc.lat, lon: loc.lon } : null; }, null); };
 var findSetPage = function (page) {
  var cats = safe(function () { return SETCATS; }, []) || [];
  for (var i = 0; i < cats.length; i++) for (var j = 0; j < cats[i][1].length; j++) if (cats[i][1][j][0] === page) return cats[i][0];
  return null;
 };
 var openPage = function (page) { var c = findSetPage(page); if (c && typeof openSet === 'function') openSet(c, page); else toast('Réglage introuvable : ' + page); };
 var btn = function (p, a, t, main) { return '<button data-act="' + a + '" style="min-height:50px;padding:0 18px;border-radius:13px;font-size:16px;font-weight:700;' + (main ? 'background:' + p.acc + ';color:' + p.onAcc : 'background:' + p.card2 + ';color:' + p.txt) + '">' + t + '</button>'; };
 var cardT = function (p, title, sub) { return '<div style="font-size:19px;font-weight:800">' + title + '</div>' + (sub ? '<div style="font-size:13px;color:' + p.mut + ';margin-top:2px">' + sub + '</div>' : ''); };

 // Réseau : pont natif dans la voiture, fetch direct dans la version test
 // (même circuit que voyages830.js ; getJSON seul est coupé en démo).
 function nvJSON(url, timeout) {
  if (window.Android && window.Android.http) return getJSON(url, timeout);
  var ctrl = window.AbortController ? new AbortController() : null;
  var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, timeout || 20000) : 0;
  return fetch(url, ctrl ? { signal: ctrl.signal } : undefined).then(function (r) {
   if (!r.ok) throw new Error('HTTP ' + r.status);
   return r.json();
  }).then(function (j) { clearTimeout(timer); return j; }, function (err) { clearTimeout(timer); throw err; });
 }

 // ---------- géocodage des adresses maison / travail (cache local) ----------
 function geocode(addr) {
  var cache = store.get('nvGeo', {}) || {};
  if (cache[addr]) return Promise.resolve(cache[addr]);
  return nvJSON('https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&accept-language=fr&q=' + encodeURIComponent(addr), 15000).then(function (j) {
   if (!j || !j[0]) throw new Error('adresse introuvable');
   var pt = { lat: parseFloat(j[0].lat), lon: parseFloat(j[0].lon) };
   cache[addr] = pt; store.set('nvGeo', cache);
   return pt;
  });
 }
 var addrOf = function (k) { return String(store.get(k === 'home' ? 'addrHome' : 'addrWork', '') || '').trim(); };

 // ---------- temps de trajet maison / travail ----------
 var S = { eta: {}, wx: null, busy: false, at: 0, msg: '' };
 function routeEta(from, to) {
  var key = String(store.get('tomtomKey740', '') || '').trim();
  if (key) {
   var u = 'https://api.tomtom.com/routing/1/calculateRoute/' + from.lat.toFixed(5) + ',' + from.lon.toFixed(5) + ':' + to.lat.toFixed(5) + ',' + to.lon.toFixed(5) + '/json?traffic=true&travelMode=car&key=' + encodeURIComponent(key);
   return nvJSON(u, 20000).then(function (j) {
    var r = j && j.routes && j.routes[0] && j.routes[0].summary;
    if (!r) throw new Error('itinéraire refusé');
    return { sec: r.travelTimeInSeconds, m: r.lengthInMeters, delay: r.trafficDelayInSeconds || 0, src: 'TomTom, bouchons en direct' };
   });
  }
  return nvJSON('https://router.project-osrm.org/route/v1/driving/' + from.lon.toFixed(5) + ',' + from.lat.toFixed(5) + ';' + to.lon.toFixed(5) + ',' + to.lat.toFixed(5) + '?overview=false', 20000).then(function (j) {
   var r = j && j.routes && j.routes[0];
   if (!r) throw new Error('itinéraire introuvable');
   return { sec: r.duration, m: r.distance, delay: null, src: 'OSRM, sans les bouchons (Waze les voit)' };
  });
 }
 function refreshTrajet(force) {
  if (S.busy) return;
  if (!force && Date.now() - S.at < 10 * 60e3 && (S.eta.home || S.eta.work)) return;
  var me = here();
  if (!me) { S.msg = 'Position GPS pas encore reçue : le temps de trajet se calculera dès qu’elle arrive.'; return; }
  S.busy = true; S.msg = '';
  var jobs = ['home', 'work'].map(function (k) {
   var addr = addrOf(k);
   if (!addr) { S.eta[k] = { noaddr: true }; return Promise.resolve(); }
   return geocode(addr).then(function (pt) { return routeEta(me, pt).then(function (r) { r.pt = pt; r.addr = addr; S.eta[k] = r; }); })
    .catch(function () { S.eta[k] = { err: true, addr: addr }; });
  });
  var wxJob = on('meteo') ? refreshWx(me) : Promise.resolve();
  Promise.all(jobs.concat([wxJob])).then(function () {
   S.busy = false; S.at = Date.now();
   if (safe(function () { return tab === 'outils' && Applis818.S.sub === 'conduite103'; }, false)) render();
  });
 }
 var WXLAB = function (c) {
  if (c === 0) return '☀️ Soleil'; if (c <= 2) return '🌤️ Éclaircies'; if (c === 3) return '☁️ Couvert';
  if (c === 45 || c === 48) return '🌫️ Brouillard'; if (c >= 51 && c <= 57) return '🌦️ Bruine';
  if (c >= 61 && c <= 67) return '🌧️ Pluie'; if (c >= 71 && c <= 77) return '❄️ Neige';
  if (c >= 80 && c <= 82) return '🌧️ Averses'; if (c === 85 || c === 86) return '🌨️ Averses de neige';
  if (c >= 95) return '⛈️ Orage'; return 'Météo';
 };
 function refreshWx(me) {
  var pts = [{ k: 'ici', lab: 'Ici', pt: me }];
  var add = function (k, lab) { var a = addrOf(k); if (a) return geocode(a).then(function (pt) { pts.push({ k: k, lab: lab, pt: pt }); }).catch(function () {}); return Promise.resolve(); };
  return Promise.all([add('home', 'Maison'), add('work', 'Travail')]).then(function () {
   var la = pts.map(function (x) { return x.pt.lat.toFixed(3); }).join(','), lo = pts.map(function (x) { return x.pt.lon.toFixed(3); }).join(',');
   return nvJSON('https://api.open-meteo.com/v1/forecast?latitude=' + la + '&longitude=' + lo + '&current=temperature_2m,weather_code,precipitation,wind_speed_10m&timezone=auto', 15000).then(function (j) {
    var arr = Array.isArray(j) ? j : [j];
    S.wx = pts.map(function (x, i) { var c = arr[i] && arr[i].current; return c ? { lab: x.lab, t: c.temperature_2m, code: c.weather_code, rain: c.precipitation, wind: c.wind_speed_10m } : null; }).filter(Boolean);
   }).catch(function () { S.wx = 'err'; });
  });
 }

 // ---------- zones de danger (données déjà récupérées par v47.js) ----------
 var dzList = function () { return safe(function () { return DZ.list || []; }, []); };
 // Dans la version test (sans pont natif), dzFetch de v47.js est coupé par le
 // mode démo : on récupère les mêmes données OpenStreetMap en direct.
 function dzFetchWeb() {
  var me = here(); if (!me || !safe(function () { return DZ.on(); }, true)) return;
  if (window.Android && window.Android.http) { safe(function () { dzFetch(); }); return; }
  var ar = '(around:6000,' + me.lat.toFixed(5) + ',' + me.lon.toFixed(5) + ')';
  var q = '[out:json][timeout:10];(node' + ar + '[highway=speed_camera];node' + ar + '[railway=level_crossing];node' + ar + '[amenity=school];node' + ar + '[hazard];way' + ar + '[amenity=school];);out center 300;';
  nvJSON('https://overpass-api.de/api/interpreter?data=' + encodeURIComponent(q), 20000).then(function (j) {
   var els = (j && j.elements) || [];
   DZ.list = els.map(function (x) {
    var t = x.tags || {}, lat = x.lat !== undefined ? x.lat : (x.center || {}).lat, lon = x.lon !== undefined ? x.lon : (x.center || {}).lon;
    var kind = t.highway === 'speed_camera' ? 'zone' : t.railway === 'level_crossing' ? 'pn' : t.amenity === 'school' ? 'ecole' : 'danger';
    return lat ? { id: x.type + x.id, kind: kind, lat: lat, lon: lon } : null;
   }).filter(Boolean);
   DZ.at = Date.now(); DZ.pos = me;
   if (safe(function () { return tab === 'outils' && Applis818.S.sub === 'conduite103'; }, false)) render();
  }).catch(function () {});
 }
 var dzLab = function (k) { return safe(function () { return DZ_LAB[k]; }, k) || k; };
 function dzNear() {
  var me = here(); if (!me) return [];
  return dzList().map(function (z) { return { kind: z.kind, lat: z.lat, lon: z.lon, d: distM(me, z), b: brg(me, z) }; })
   .sort(function (a, b) { return a.d - b.d; });
 }

 // ---------- cartes partagées ----------
 var grid2 = 'display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px';
 function etaCard(p, k, title, icon) {
  var r = S.eta[k], addr = addrOf(k);
  var inner;
  if (!on('trajet')) inner = '<div style="color:' + p.mut + ';margin-top:8px">Coupé dans les réglages.</div>';
  else if (!addr) inner = '<div style="color:' + p.mut + ';margin:8px 0 12px">Adresse pas encore enregistrée.</div>' + btn(p, 'nv103:set:Adresses', 'Enregistrer l’adresse', true);
  else if (r && r.err) inner = '<div style="color:' + p.mut + ';margin:8px 0 12px">Itinéraire introuvable pour « ' + e(addr) + ' » (réseau ou adresse).</div>' + btn(p, 'nv103:refresh', 'Réessayer');
  else if (r && r.sec) inner = '<div style="font-size:44px;font-weight:800;line-height:1.05;margin-top:6px">' + fmtMin(r.sec) + '</div>' +
   '<div style="color:' + p.mut + ';margin-top:4px">' + fr1(r.m / 1000) + ' km · ' + e(r.src) + (r.delay > 60 ? ' · <b style="color:#EF9F27">+' + fmtMin(r.delay) + ' de bouchons</b>' : r.delay !== null && r.delay !== undefined ? ' · route fluide' : '') + '</div>' +
   '<div style="color:' + p.mut + ';font-size:13px;margin-top:2px">' + e(addr) + '</div>';
  else inner = '<div style="color:' + p.mut + ';margin-top:8px">' + (S.msg || 'Calcul du temps de trajet…') + '</div>';
  return '<div style="' + card(p, 'padding:16px 18px') + '">' + cardT(p, icon + ' ' + title) + inner +
   (addr ? '<div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap">' + btn(p, 'nv103:waze:' + k, 'Y aller avec Waze', true) + btn(p, 'nv103:refresh', '↻ Actualiser') + '</div>' : '') + '</div>';
 }
 function wxCard(p) {
  var inner;
  if (!on('meteo')) inner = '<div style="color:' + p.mut + ';margin-top:8px">Coupée dans les réglages.</div>';
  else if (Array.isArray(S.wx) && S.wx.length) inner = '<div style="display:flex;gap:10px;margin-top:12px;flex-wrap:wrap">' + S.wx.map(function (w) {
   return '<div style="' + box(p, 'padding:12px 16px;flex:1;min-width:150px') + '"><div style="font-size:13px;color:' + p.mut + '">' + e(w.lab) + '</div>' +
    '<div style="font-size:30px;font-weight:800;margin-top:2px">' + Math.round(w.t) + '°</div>' +
    '<div style="font-size:14px">' + WXLAB(w.code) + (w.rain > 0 ? ' · ' + fr1(w.rain) + ' mm' : '') + '</div>' +
    '<div style="font-size:12px;color:' + p.mut + '">Vent ' + Math.round(w.wind) + ' km/h</div></div>';
  }).join('') + '</div><div style="font-size:12px;color:' + p.mut + ';margin-top:8px">open-meteo.com · actualisée avec le temps de trajet</div>';
  else if (S.wx === 'err') inner = '<div style="color:' + p.mut + ';margin:8px 0 12px">Service météo injoignable pour l’instant : aucune température inventée.</div>' + btn(p, 'nv103:refresh', 'Réessayer');
  else inner = '<div style="color:' + p.mut + ';margin-top:8px">' + (here() ? 'Météo du trajet en cours de récupération…' : 'En attente de la position GPS.') + '</div>';
  return '<div style="' + card(p, 'padding:16px 18px') + '">' + cardT(p, '🌦️ Météo sur le trajet', 'Ici, à la maison, au travail') + inner + '</div>';
 }
 function dzCard(p) {
  var near = dzNear(), me = here(), dzOn = safe(function () { return DZ.on(); }, true);
  var head = cardT(p, '⚠️ Zones de danger', 'Radars fixes signalés comme une zone, jamais l’emplacement exact · OpenStreetMap');
  if (!on('zones')) return '<div style="' + card(p, 'padding:16px 18px') + '">' + head + '<div style="color:' + p.mut + ';margin-top:8px">Coupées dans les réglages (Nouveautés utiles).</div></div>';
  if (!dzOn) return '<div style="' + card(p, 'padding:16px 18px') + '">' + head + '<div style="color:' + p.mut + ';margin:8px 0 12px">Les zones de danger sont coupées dans leurs réglages.</div>' + btn(p, 'nv103:set:Zones de danger', 'Ouvrir le réglage', true) + '</div>';
  var top = near[0];
  var list = near.slice(0, 5).map(function (z) {
   return '<div style="display:flex;align-items:center;gap:12px;padding:8px 0;border-bottom:1px solid ' + p.card2 + '">' +
    '<span style="display:inline-flex;width:34px;height:34px;border-radius:50%;background:#d32f2f;color:#fff;align-items:center;justify-content:center;font-size:17px;flex:none;transform:rotate(' + Math.round(z.b) + 'deg)">↑</span>' +
    '<b style="flex:1">' + e(dzLab(z.kind)) + '</b><span style="font-size:18px;font-weight:800">' + fmtDist(z.d) + '</span></div>';
  }).join('');
  var body = !me ? '<div style="color:' + p.mut + ';margin-top:8px">En attente de la position GPS.</div>'
   : !near.length ? '<div style="color:' + p.mut + ';margin:8px 0 12px">Aucune zone connue autour de toi pour l’instant (données récupérées en roulant, Internet nécessaire). Rien n’est inventé.</div>' + btn(p, 'nv103:dzrefresh', 'Chercher autour de moi', true)
   : '<div style="display:flex;align-items:baseline;gap:14px;margin-top:8px;flex-wrap:wrap"><span style="font-size:40px;font-weight:800;color:#ff6b61">' + fmtDist(top.d) + '</span><span style="font-size:17px;font-weight:700">' + e(dzLab(top.kind)) + ' la plus proche</span></div>' + list;
  return '<div style="' + card(p, 'padding:16px 18px') + '">' + head + body +
   '<div id="nvDzMap" style="height:300px;border-radius:14px;overflow:hidden;margin-top:14px;background:' + p.card2 + '"></div>' +
   '<div style="font-size:12px;color:' + p.mut + ';margin-top:6px">Disques = zones approximatives autour des dangers connus. En roulant, la pastille rouge sous la vitesse reste l’alerte principale.</div></div>';
 }
 function limitCard(p) {
  var lim = safe(function () { var c = window.Lim795 ? Lim795.current() : null; return c && c.v > 0 ? c.v : (typeof limit === 'number' && limit > 0 ? limit : 0); }, 0);
  var sign = lim ? '<span style="display:inline-flex;width:76px;height:76px;border-radius:50%;border:8px solid #E0312B;background:#fff;color:#14151A;align-items:center;justify-content:center;font-weight:800;font-size:30px;flex:none">' + lim + '</span>'
   : '<span style="display:inline-flex;width:76px;height:76px;border-radius:50%;border:8px solid ' + p.card2 + ';color:' + p.mut + ';align-items:center;justify-content:center;font-weight:800;font-size:26px;flex:none">—</span>';
  return '<div style="' + card(p, 'padding:16px 18px') + '">' + cardT(p, '🚦 Limite de cette route') +
   '<div style="display:flex;align-items:center;gap:16px;margin-top:12px">' + sign + '<div style="color:' + p.mut + ';line-height:1.45">' +
   (lim ? 'Limite connue ici : <b style="color:' + p.txt + '">' + lim + ' km/h</b>.' : 'Limite inconnue ici : aucun panneau inventé.') +
   '<br>' + (on('limite') ? 'Le panneau reste affiché en gros à côté de ta vitesse sur l’accueil.' : 'Affichage permanent coupé : le panneau ne paraît que si tu dépasses.') +
   '</div></div><div style="margin-top:12px">' + btn(p, 'nv103:set:Nouveautés utiles', 'Réglage de l’affichage') + '</div></div>';
 }
 function conduitePage(p) {
  setTimeout(function () { refreshTrajet(false); if (!dzList().length) dzFetchWeb(); mountDzMap(); }, 60);
  return '<div style="display:flex;flex-direction:column;gap:12px">' +
   '<div style="' + grid2 + '">' + etaCard(p, 'home', 'Maison', '🏠') + etaCard(p, 'work', 'Travail', '💼') + '</div>' +
   '<div style="' + grid2 + '">' + wxCard(p) + limitCard(p) + '</div>' + dzCard(p) + '</div>';
 }

 // ---------- plan des zones de danger ----------
 var dzMapEl = null;
 function mountDzMap() {
  var el = document.getElementById('nvDzMap');
  if (!el || el === dzMapEl) return;
  var go = function () {
   if (typeof L === 'undefined' || !document.getElementById('nvDzMap')) return;
   var me = here(), center = me || { lat: 48.58, lon: 7.75 };
   var map = L.map(el, { zoomControl: true, attributionControl: true }).setView([center.lat, center.lon], me ? 13 : 10);
   if (window.Maps738 && Maps738.tiles) Maps738.tiles(map);
   else L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '© OpenStreetMap contributors' }).addTo(map);
   if (me) L.circleMarker([me.lat, me.lon], { radius: 9, color: '#fff', weight: 3, fillColor: '#1f6fd1', fillOpacity: 1 }).addTo(map).bindTooltip('Ma position');
   dzNear().slice(0, 25).forEach(function (z) {
    // Centre arrondi (~400 m) : une zone, pas l'emplacement exact.
    var la = Math.round(z.lat / 0.004) * 0.004, lo = Math.round(z.lon / 0.004) * 0.004;
    L.circle([la, lo], { radius: z.kind === 'zone' ? 600 : 250, color: '#d32f2f', weight: 2, fillColor: '#d32f2f', fillOpacity: 0.12 })
     .addTo(map).bindTooltip(dzLab(z.kind) + ' · ' + fmtDist(z.d));
   });
   dzMapEl = el;
   setTimeout(function () { safe(function () { map.invalidateSize(); }); }, 250);
  };
  if (typeof L !== 'undefined') go();
  else if (window.Maps738 && Maps738.ensure) Maps738.ensure().then(go, function () { el.innerHTML = '<div style="padding:18px">Carte indisponible.</div>'; });
  else if (window.Perf725) Perf725.script('lib/leaflet.js').then(go, function () { el.innerHTML = '<div style="padding:18px">Carte indisponible.</div>'; });
 }

 // ---------- Où est ma voiture ----------
 var park = function () { return store.get('nvPark', null); };
 function parkingPage(p) {
  var pk = park(), me = here();
  setTimeout(mountParkMap, 60);
  var info;
  if (!pk) info = '<div style="color:' + p.mut + ';line-height:1.5;margin-top:8px">Quand tu te gares, touche « Enregistrer ici » : la position GPS est gardée dans l’appli, et tu retrouves la Clio à pied avec la distance et la direction.</div>';
  else {
   var d = me ? distM(me, pk) : null, b = me ? brg(me, pk) : null;
   info = '<div style="display:flex;align-items:center;gap:18px;margin-top:12px;flex-wrap:wrap">' +
    (d !== null ? '<span style="display:inline-flex;width:64px;height:64px;border-radius:50%;background:' + p.acc + ';color:' + p.onAcc + ';align-items:center;justify-content:center;font-size:30px;flex:none;transform:rotate(' + Math.round(b) + 'deg)">↑</span>' +
     '<div><div style="font-size:40px;font-weight:800;line-height:1.05">' + fmtDist(d) + '</div><div style="color:' + p.mut + '">à vol d’oiseau, dans la direction de la flèche</div></div>'
     : '<div style="color:' + p.mut + '">Position actuelle pas encore reçue : la distance paraîtra dès le GPS.</div>') + '</div>' +
    '<div style="color:' + p.mut + ';margin-top:10px">Garée le ' + e(fmtDate(pk.t)) + ' à ' + e(safe(function () { return fmtTime(pk.t); }, '')) + (pk.note ? ' · ' + e(pk.note) : '') + (pk.addr ? '<br>' + e(pk.addr) : '') + '</div>';
  }
  return '<div style="display:flex;flex-direction:column;gap:12px"><div style="' + card(p, 'padding:16px 18px') + '">' +
   cardT(p, '🅿️ Où est ma voiture', pk ? 'Position enregistrée au stationnement' : 'Aucune position enregistrée') + info +
   '<div style="display:flex;gap:10px;margin-top:16px;flex-wrap:wrap;align-items:center">' +
   '<input id="nvParkNote" placeholder="Note (ex. niveau -1, place 42)" value="' + e(pk && pk.note ? pk.note : '') + '" style="' + fld(p, 'width:300px;height:50px;font-size:16px') + '" aria-label="Note de stationnement">' +
   btn(p, 'nv103:park:here', '📍 Enregistrer ici', true) +
   (pk ? btn(p, 'nv103:park:walk', '🚶 Itinéraire à pied') + btn(p, 'nv103:park:clear', 'Effacer') : '') + '</div>' +
   (me ? '' : '<div style="font-size:13px;color:' + p.mut + ';margin-top:8px">Sans GPS, « Enregistrer ici » attendra la position : rien n’est deviné.</div>') +
   '</div><div id="nvParkMap" style="height:340px;border-radius:16px;overflow:hidden;background:' + p.card2 + '"></div></div>';
 }
 var parkMapEl = null;
 function mountParkMap() {
  var el = document.getElementById('nvParkMap');
  if (!el || el === parkMapEl) return;
  var go = function () {
   if (typeof L === 'undefined' || !document.getElementById('nvParkMap')) return;
   var pk = park(), me = here(), center = pk || me || { lat: 48.58, lon: 7.75 };
   var map = L.map(el, { zoomControl: true, attributionControl: true }).setView([center.lat, center.lon], pk || me ? 16 : 10);
   if (window.Maps738 && Maps738.tiles) Maps738.tiles(map);
   else L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '© OpenStreetMap contributors' }).addTo(map);
   if (pk) L.marker([pk.lat, pk.lon]).addTo(map).bindTooltip('Ma Clio').openTooltip();
   if (me) L.circleMarker([me.lat, me.lon], { radius: 9, color: '#fff', weight: 3, fillColor: '#1f6fd1', fillOpacity: 1 }).addTo(map).bindTooltip('Moi');
   if (pk && me) { L.polyline([[me.lat, me.lon], [pk.lat, pk.lon]], { color: '#1f6fd1', weight: 4, dashArray: '6 8' }).addTo(map); map.fitBounds([[me.lat, me.lon], [pk.lat, pk.lon]], { padding: [40, 40], maxZoom: 17 }); }
   parkMapEl = el;
   setTimeout(function () { safe(function () { map.invalidateSize(); }); }, 250);
  };
  if (typeof L !== 'undefined') go();
  else if (window.Maps738 && Maps738.ensure) Maps738.ensure().then(go, function () { el.innerHTML = '<div style="padding:18px">Carte indisponible.</div>'; });
  else if (window.Perf725) Perf725.script('lib/leaflet.js').then(go, function () { el.innerHTML = '<div style="padding:18px">Carte indisponible.</div>'; });
 }

 // ---------- Budget et rappels ----------
 function ctInfo() {
  var mine = store.get('nvCtDate', '');
  if (mine) { var d = new Date(mine + 'T12:00:00'); if (!isNaN(d)) return { due: d, days: Math.ceil((d - new Date()) / 864e5), src: 'date que tu as saisie' }; }
  var row = safe(function () { return planRows().filter(function (r) { return r.it.id === 'ct'; })[0]; }, null);
  if (row && row.dueD) return { due: new Date(row.dueD), days: row.days, src: row.last ? 'dernier contrôle du carnet + 2 ans' : '1re mise en circulation + 4 ans' };
  return null;
 }
 function ctCard(p) {
  var ct = ctInfo();
  var big = !ct ? '<div style="font-size:26px;font-weight:800;margin-top:8px">Date à renseigner</div><div style="color:' + p.mut + ';margin-top:4px">Saisis la date du prochain contrôle technique (sur le rapport du dernier), ou la 1re mise en circulation dans Entretien.</div>'
   : ct.days < 0 ? '<div style="font-size:40px;font-weight:800;color:#E24B4A;margin-top:6px">En retard de ' + Math.abs(ct.days) + ' j</div><div style="color:' + p.mut + '">Échéance : ' + e(fmtDate(ct.due)) + ' · ' + e(ct.src) + '</div>'
   : '<div style="font-size:40px;font-weight:800;margin-top:6px;color:' + (ct.days <= 45 ? '#EF9F27' : p.txt) + '">Dans ' + ct.days + ' jours</div><div style="color:' + p.mut + '">Échéance : ' + e(fmtDate(ct.due)) + ' · ' + e(ct.src) + (ct.days <= 45 ? ' · pense à prendre rendez-vous' : '') + '</div>';
  return '<div style="' + card(p, 'padding:16px 18px') + '">' + cardT(p, '🔧 Contrôle technique') + big +
   '<div style="display:flex;gap:10px;margin-top:14px;flex-wrap:wrap;align-items:center">' +
   '<label style="font-size:13px;color:' + p.mut + '">Prochain CT le<br><input id="nvCtInput" type="date" value="' + e(store.get('nvCtDate', '')) + '" style="' + fld(p, 'width:190px;height:50px;font-size:16px;margin-top:4px') + '"></label>' +
   btn(p, 'nv103:ct:save', 'Enregistrer la date', true) + btn(p, 'nv103:ct:done', '✓ CT fait aujourd’hui') + '</div>' +
   '<div style="font-size:12px;color:' + p.mut + ';margin-top:8px">« CT fait » l’ajoute à ton carnet d’entretien, comme Valider dans Entretien.</div></div>';
 }
 function pressCard(p) {
  var f = Number(store.get('pressF', 0)) || 0, r = Number(store.get('pressR', 0)) || 0;
  var at = Number(store.get('nvPressAt', 0)) || 0;
  var due = at ? at + 30 * 864e5 : 0, days = due ? Math.ceil((due - Date.now()) / 864e5) : null;
  var row = function (k, lab, v) {
   return '<div style="display:flex;align-items:center;gap:10px;margin-top:10px"><span style="width:70px;font-size:15px">' + lab + '</span>' +
    btn(p, 'prs:' + k + ':-0.1', '−') + '<b style="width:130px;text-align:center;font-size:19px">' + (v > 0 ? fr1(v) + ' bar' : 'à renseigner') + '</b>' + btn(p, 'prs:' + k + ':0.1', '+') + '</div>';
  };
  var state = !at ? 'Pas encore de vérification notée : touche le bouton quand tu contrôles, le rappel repart pour un mois.'
   : days < 0 ? 'Vérification en retard de ' + Math.abs(days) + ' j (dernière le ' + fmtDate(at) + ').'
   : 'Dernière vérification le ' + fmtDate(at) + ' · prochaine dans ' + days + ' j.';
  return '<div style="' + card(p, 'padding:16px 18px') + '">' + cardT(p, '🛞 Pression des pneus', 'À vérifier chaque mois, à froid · valeurs de l’étiquette de ta porte') +
   row('F', 'Avant', f) + row('R', 'Arrière', r) +
   '<div style="color:' + (days !== null && days < 0 ? '#EF9F27' : p.mut) + ';margin-top:12px;font-weight:' + (days !== null && days < 0 ? '700' : '400') + '">' + e(state) + '</div>' +
   '<div style="margin-top:12px">' + btn(p, 'nv103:press:done', '✓ Je viens de vérifier', true) + '</div></div>';
 }
 function fuelCostKm() {
  var fills = (store.get('fuelLog', []) || []).filter(function (f) { return f && f.k > 0 && f.e > 0; }).sort(function (a, b) { return a.k - b.k; });
  if (fills.length < 2) return null;
  var first = fills[0], last = fills[fills.length - 1], km = last.k - first.k;
  if (km < 100) return null;
  var rest = fills.slice(1);
  var eurSum = rest.reduce(function (a, f) { return a + f.e; }, 0);
  var lit = rest.reduce(function (a, f) { return a + (f.l || 0); }, 0);
  return { perKm: eurSum / km, km: km, eur: eurSum, conso: lit ? lit / km * 100 : null, n: fills.length, from: first.t, to: last.t };
 }
 function depMonths() {
  var out = [], now = new Date();
  for (var i = 11; i >= 0; i--) {
   var d = new Date(now.getFullYear(), now.getMonth() - i, 1);
   out.push({ key: d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2), lab: ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'][d.getMonth()] + ' ' + String(d.getFullYear()).slice(2), fuel: 0, svc: 0, other: 0 });
  }
  var by = {}; out.forEach(function (m) { by[m.key] = m; });
  (store.get('fuelLog', []) || []).forEach(function (f) { var m = by[safe(function () { return dayKey(f.t).slice(0, 7); }, '')]; if (m) m.fuel += Number(f.e) || 0; });
  (store.get('serviceLog', []) || []).forEach(function (x) { var m = by[String(x.date || '').slice(0, 7)]; if (m) m.svc += parseFloat(x.cost) || 0; });
  (store.get('nvDep', []) || []).forEach(function (x) { var m = by[safe(function () { return dayKey(x.t).slice(0, 7); }, '')]; if (m) m.other += Number(x.e) || 0; });
  out.forEach(function (m) { m.total = m.fuel + m.svc + m.other; });
  return out;
 }
 function budgetPage(p) {
  var ck = fuelCostKm(), months = depMonths(), max = Math.max.apply(null, months.map(function (m) { return m.total; }).concat([1]));
  var year = months.reduce(function (a, m) { return a + m.total; }, 0);
  var bars = months.map(function (m) {
   var h = function (v, col) { return v > 0 ? '<div style="height:' + Math.max(3, v / max * 110) + 'px;background:' + col + ';border-radius:3px 3px 0 0"></div>' : ''; };
   return '<div style="flex:1;min-width:0;display:flex;flex-direction:column;align-items:center;gap:4px"><b style="font-size:12px">' + (m.total ? eur0(m.total) : '') + '</b>' +
    '<div style="width:70%;display:flex;flex-direction:column;justify-content:flex-end;height:110px">' + h(m.other, '#34C759') + h(m.svc, '#30B0C7') + h(m.fuel, '#FF9500') + '</div>' +
    '<span style="font-size:11px;color:' + p.mut + ';white-space:nowrap">' + m.lab + '</span></div>';
  }).join('');
  var deps = (store.get('nvDep', []) || []).slice().sort(function (a, b) { return b.t - a.t; }).slice(0, 6);
  var depRows = deps.map(function (x) {
   return '<div style="display:flex;align-items:center;gap:12px;padding:7px 0;border-bottom:1px solid ' + p.card2 + '"><span style="color:' + p.mut + ';width:92px">' + e(fmtDate(x.t)) + '</span>' +
    '<span style="flex:1">' + (x.cat === 'peage' ? '🛣️ Péage' : '🧾 Autre') + (x.note ? ' · ' + e(x.note) : '') + '</span><b>' + eur(x.e) + '</b>' +
    '<button data-act="nv103:dep:del:' + e(x.id) + '" aria-label="Supprimer cette dépense" style="width:40px;height:40px;border-radius:10px;background:' + p.card2 + ';color:' + p.txt + ';font-size:17px">✕</button></div>';
  }).join('');
  var costCard = '<div style="' + card(p, 'padding:16px 18px') + '">' + cardT(p, '💶 Coût au kilomètre', 'Depuis tes pleins et le compteur') +
   (ck ? '<div style="font-size:44px;font-weight:800;margin-top:6px">' + ck.perKm.toFixed(2).replace('.', ',') + ' €/km</div>' +
    '<div style="color:' + p.mut + ';line-height:1.5">' + eur(ck.eur) + ' de carburant sur ' + ck.km.toLocaleString('fr-FR') + ' km (' + ck.n + ' pleins avec compteur' + (ck.conso ? ' · ' + fr1(ck.conso) + ' L/100' : '') + ').<br>Carburant seul : l’entretien et les péages sont dans les dépenses ci-dessous.</div>'
    : '<div style="color:' + p.mut + ';line-height:1.5;margin-top:8px">Il faut au moins deux pleins avec le kilométrage du compteur. Ajoute tes pleins dans Voiture › Pleins, le coût au kilomètre se calculera tout seul.</div>') +
   '<div style="margin-top:12px">' + btn(p, 'tsub:pleins', 'Mes pleins') + '</div></div>';
  var depCard = '<div style="' + card(p, 'padding:16px 18px') + '">' + cardT(p, '📊 Dépenses voiture par mois', '12 derniers mois · total ' + eur0(year) + ' · 🟠 pleins · 🔵 entretien · 🟢 péages et autres') +
   '<div style="display:flex;gap:6px;align-items:flex-end;margin-top:14px">' + bars + '</div>' +
   '<div style="display:flex;gap:10px;margin-top:16px;flex-wrap:wrap;align-items:center">' +
   '<input id="nvDepDate" type="date" value="' + e(safe(function () { return dayKey(Date.now()); }, '')) + '" style="' + fld(p, 'width:180px;height:50px;font-size:16px') + '" aria-label="Date de la dépense">' +
   '<select id="nvDepCat" style="' + fld(p, 'width:170px;height:50px;font-size:16px') + '" aria-label="Type de dépense"><option value="peage">🛣️ Péage</option><option value="autre">🧾 Autre</option></select>' +
   '<input id="nvDepEur" type="number" step="0.01" min="0" placeholder="Montant €" style="' + fld(p, 'width:150px;height:50px;font-size:16px') + '" aria-label="Montant en euros">' +
   '<input id="nvDepNote" placeholder="Note (ex. A4 Strasbourg)" style="' + fld(p, 'width:230px;height:50px;font-size:16px') + '" aria-label="Note">' +
   btn(p, 'nv103:dep:add', '＋ Ajouter', true) + '</div>' +
   (depRows ? '<div style="margin-top:10px">' + depRows + '</div>' : '<div style="color:' + p.mut + ';margin-top:10px">Aucun péage ni autre dépense saisis ici pour l’instant. Les pleins et l’entretien viennent de tes pages Pleins et Entretien.</div>') + '</div>';
  return '<div style="display:flex;flex-direction:column;gap:12px"><div style="' + grid2 + '">' + ctCard(p) + pressCard(p) + '</div>' + costCard + depCard + '</div>';
 }

 // ---------- réglages des nouveautés ----------
 function nightAutoOn() { var m = store.get('nightMode', ''); return m === 'auto' || m === 'phares' || (!m && store.get('autoNight_' + safe(profIdx, 0), false)); }
 function settingsPage(p) {
  var rows = NV.map(function (n) {
   var isOn = n[0] === 'nuit' ? nightAutoOn() : on(n[0]);
   return setRow(p, n[1], n[2], togBtn(p, 'nv103:tog:' + n[0], isOn));
  }).join('');
  return rows +
   setRow(p, 'Adresses maison et travail', 'Servent au temps de trajet et à la météo du trajet.', chipBtn(p, 'nv103:set:Adresses', 'Ouvrir', false)) +
   setRow(p, 'Raccourcis du bas', 'Le ✎ en haut à droite de la barre du bas : ajoute, retire, remplace. En mode ✎, glisse au doigt pour réordonner.', chipBtn(p, 'nv103:home', 'Voir l’accueil', false)) +
   setRow(p, 'Commandes vocales', 'Bouton micro sur la tuile route, puis « Parler » ou le micro du clavier : « stations », « pleins », « maison », « travail », « où est ma voiture », « budget », « météo ».', chipBtn(p, 'nv103:set:Assistant vocal', 'Réglages assistant', false));
 }
 (function installSettings() {
  var cats = safe(function () { return SETCATS; }, null); if (!cats) return;
  var cat = null;
  cats.forEach(function (c) { if (c[1].some(function (s) { return s[0] === 'Zones de danger'; })) cat = c; });
  if (!cat) cat = cats[0];
  if (cat && !cat[1].some(function (s) { return s[0] === 'Nouveautés utiles'; })) cat[1].push(['Nouveautés utiles', settingsPage]);
  safe(function () { Settings720.index = null; });
 })();

 // ---------- limite toujours affichée à côté de la vitesse ----------
 var style = document.createElement('style');
 style.textContent = 'html[data-nvlimit="1"] #screen [data-show="limit"]{display:flex!important}';
 document.head.appendChild(style);
 function limitTick() {
  var lim = 0;
  if (on('limite')) lim = safe(function () { var c = window.Lim795 ? Lim795.current() : null; return c && c.v > 0 ? c.v : (typeof limit === 'number' && limit > 0 ? limit : 0); }, 0);
  var root = document.documentElement;
  if (lim > 0) {
   if (root.getAttribute('data-nvlimit') !== '1') root.setAttribute('data-nvlimit', '1');
   var els = document.querySelectorAll('#screen [data-show="limit"] [data-k="limit"]');
   for (var i = 0; i < els.length; i++) if (els[i].textContent !== String(lim)) els[i].textContent = String(lim);
  } else if (root.getAttribute('data-nvlimit')) root.removeAttribute('data-nvlimit');
 }
 setInterval(limitTick, 600);
 // paint() réécrit le texte du panneau à chaque image : on repasse après lui.
 if (typeof window.paint === 'function') { var paint0 = window.paint; window.paint = function () { var r = paint0.apply(this, arguments); safe(limitTick); return r; }; }
 // Le décor de route (tomtom767) réécrit aussi le panneau à chaque image.
 if (window.RoadDecor721 && typeof RoadDecor721.draw === 'function') { var draw0 = RoadDecor721.draw; RoadDecor721.draw = function () { var r = draw0.apply(this, arguments); safe(limitTick); return r; }; }

 // ---------- rappels (une fois par jour, pas en roulant vite) ----------
 setTimeout(function () {
  var today = safe(function () { return dayKey(Date.now()); }, '');
  var seen = store.get('nvRemind', {}) || {};
  var msgs = [];
  if (on('ct') && seen.ct !== today) { var ct = ctInfo(); if (ct && ct.days <= 30) { msgs.push(ct.days < 0 ? '🔧 Contrôle technique en retard de ' + Math.abs(ct.days) + ' j : prends rendez-vous.' : '🔧 Contrôle technique dans ' + ct.days + ' j (' + fmtDate(ct.due) + ').'); seen.ct = today; } }
  if (on('pneus') && seen.press !== today) {
   var at = Number(store.get('nvPressAt', 0)) || 0;
   if (at && Date.now() - at > 30 * 864e5) { msgs.push('🛞 Pression des pneus à vérifier (dernière il y a ' + Math.floor((Date.now() - at) / 864e5) + ' j).'); seen.press = today; }
  }
  if (msgs.length) { store.set('nvRemind', seen); toast(msgs.join(' ')); }
 }, 9000);

 // ---------- raccourcis du bas : glisser au doigt en mode ✎ ----------
 var drag = null, suppressClickUntil = 0;
 document.addEventListener('pointerdown', function (ev) {
  if (!on('raccourcis') || !safe(function () { return arEdit; }, false)) return;
  var b = ev.target && ev.target.closest ? ev.target.closest('[data-arapps] button[data-act^="arapp:pick:"]') : null;
  if (!b) return;
  var idx = parseInt(String(b.getAttribute('data-act')).split(':')[2], 10);
  if (isNaN(idx)) return;
  drag = { idx: idx, x0: ev.clientX, dx: 0, wrap: b.parentElement, moved: false };
 }, true);
 document.addEventListener('pointermove', function (ev) {
  if (!drag) return;
  drag.dx = ev.clientX - drag.x0;
  if (Math.abs(drag.dx) > 14) {
   drag.moved = true;
   if (drag.wrap) { drag.wrap.style.transform = 'translateX(' + drag.dx + 'px)'; drag.wrap.style.zIndex = '5'; drag.wrap.style.position = 'relative'; }
  }
 }, true);
 document.addEventListener('pointerup', function () {
  if (!drag) return;
  var d = drag; drag = null;
  if (d.wrap) { d.wrap.style.transform = ''; d.wrap.style.zIndex = ''; }
  if (!d.moved) return;
  suppressClickUntil = Date.now() + 400;
  var key = 'arApps_' + safe(profIdx, 0), L = safe(function () { return arApps().slice(); }, (store.get(key, []) || []).slice());
  if (d.idx < 0 || d.idx >= L.length) return;
  var step = Math.round(d.dx / 94), to = Math.max(0, Math.min(L.length - 1, d.idx + step));
  if (to === d.idx) return;
  var item = L.splice(d.idx, 1)[0]; L.splice(to, 0, item);
  store.set(key, L); render(); toast('Raccourci déplacé.');
 }, true);
 document.addEventListener('click', function (ev) {
  if (Date.now() < suppressClickUntil) { ev.stopPropagation(); ev.preventDefault(); }
 }, true);

 // ---------- actions ----------
 var val = function (id) { var el = document.getElementById(id); return el ? el.value : ''; };
 var act0 = window.act;
 window.act = function (a, long) {
  if (typeof a !== 'string' || a.indexOf('nv103:') !== 0) return act0.apply(this, arguments);
  var parts = a.split(':'), op = parts[1], x = parts[2];
  if (op === 'tog') {
   if (x === 'nuit') {
    var turnOn = !nightAutoOn();
    store.set('nightMode', turnOn ? 'auto' : 'jamais');
    [0, 1, 2].forEach(function (i) { store.set('autoNight_' + i, turnOn); });
    safe(function () { lumApply(); });
   } else store.set('nvOn_' + x, !on(x));
   render(); return;
  }
  if (op === 'set') { openPage(parts.slice(2).join(':')); return; }
  if (op === 'home') { safe(function () { tab = 'home'; }); render(); return; }
  if (op === 'refresh') { S.at = 0; refreshTrajet(true); toast('Temps de trajet et météo actualisés…'); return; }
  if (op === 'dzrefresh') { dzFetchWeb(); setTimeout(render, 2500); toast('Recherche des zones de danger autour de toi…'); return; }
  if (op === 'waze') { var addr = addrOf(x); if (addr && typeof wazeTo === 'function') wazeTo(addr); else toast('Adresse pas encore enregistrée.'); return; }
  if (op === 'park') {
   if (x === 'here') {
    var me = here();
    if (!me) { toast('Position GPS pas encore reçue : réessaie dans quelques secondes.'); return; }
    var note = val('nvParkNote').trim();
    store.set('nvPark', { lat: me.lat, lon: me.lon, t: Date.now(), note: note });
    parkMapEl = null; render(); toast('🅿️ Position de la Clio enregistrée.');
    nvJSON('https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=' + me.lat.toFixed(5) + '&lon=' + me.lon.toFixed(5) + '&zoom=17&accept-language=fr', 12000)
     .then(function (j) { var pk = park(); if (pk && j && j.display_name) { pk.addr = j.display_name; store.set('nvPark', pk); render(); } }).catch(function () {});
    return;
   }
   if (x === 'clear') { store.set('nvPark', null); parkMapEl = null; render(); toast('Position effacée.'); return; }
   if (x === 'walk') {
    var pk2 = park(); if (!pk2) return;
    var url = 'https://www.google.com/maps/dir/?api=1&destination=' + pk2.lat.toFixed(6) + ',' + pk2.lon.toFixed(6) + '&travelmode=walking';
    if (!(safe(function () { return A && A.openUrl && A.openUrl(url); }, false))) { try { window.open(url, '_blank'); } catch (err) { toast('Itinéraire à pied indisponible ici.'); } }
    return;
   }
  }
  if (op === 'ct') {
   if (x === 'save') {
    var v = val('nvCtInput');
    store.set('nvCtDate', v || '');
    render(); toast(v ? 'Date du prochain contrôle technique enregistrée.' : 'Date saisie effacée : retour au plan d’entretien.');
    return;
   }
   if (x === 'done') {
    var log = (store.get('serviceLog', []) || []).slice();
    log.push({ id: 'nv' + Date.now().toString(36), date: safe(function () { return dayKey(Date.now()); }, ''), type: 'Contrôle technique', plan: 'ct', km: safe(function () { return kmNow() || ''; }, ''), cost: '', note: 'Noté depuis Budget et rappels' });
    store.set('serviceLog', log); store.set('nvCtDate', '');
    render(); toast('🔧 Contrôle technique noté dans ton carnet. Prochain dans 2 ans.');
    return;
   }
  }
  if (op === 'press' && x === 'done') { store.set('nvPressAt', Date.now()); render(); toast('🛞 Vérification notée : rappel dans un mois.'); return; }
  if (op === 'dep') {
   if (x === 'add') {
    var amount = parseFloat(String(val('nvDepEur')).replace(',', '.'));
    if (!(amount > 0)) { toast('Mets un montant en euros, par exemple 12,40.'); return; }
    var dstr = val('nvDepDate'), t = dstr ? new Date(dstr + 'T12:00:00').getTime() : Date.now();
    var list = (store.get('nvDep', []) || []).slice();
    list.push({ id: 'd' + Date.now().toString(36), t: isNaN(t) ? Date.now() : t, cat: val('nvDepCat') === 'peage' ? 'peage' : 'autre', e: Math.round(amount * 100) / 100, note: val('nvDepNote').trim().slice(0, 80) });
    store.set('nvDep', list); render(); toast('Dépense ajoutée.');
    return;
   }
   if (x === 'del') { store.set('nvDep', (store.get('nvDep', []) || []).filter(function (d) { return d.id !== parts[3]; })); render(); return; }
  }
  return act0.apply(this, arguments);
 };

 // ---------- tuiles Route / Voiture ----------
 if (window.Applis818 && Applis818.addApp) {
  Applis818.addApp('conduite103', '🚦', 'Conduite utile', 'utiles103', function () {
   var h = S.eta.home, w = S.eta.work;
   if (h && h.sec) return '🏠 ' + fmtMin(h.sec) + (w && w.sec ? ' · 💼 ' + fmtMin(w.sec) : '');
   return 'Maison / travail, météo du trajet, zones de danger';
  }, conduitePage);
  Applis818.addApp('parking103', '🅿️', 'Où est ma voiture', 'utiles103', function () {
   var pk = park(), me = here();
   return pk ? (me ? fmtDist(distM(me, pk)) + ' · garée le ' + fmtDate(pk.t) : 'Garée le ' + fmtDate(pk.t)) : 'Enregistre ta place en te garant';
  }, parkingPage);
  Applis818.addApp('budget103', '💶', 'Budget et rappels', 'utiles103', function () {
   var ct = ctInfo(), ck = fuelCostKm();
   return (ct ? 'CT dans ' + ct.days + ' j' : 'Contrôle technique') + (ck ? ' · ' + ck.perKm.toFixed(2).replace('.', ',') + ' €/km' : ' · dépenses par mois');
  }, budgetPage);
 }
 if (window.Nav830 && Nav830.A) {
  var A = Nav830.A;
  var insertAfter = function (key, entry) {
   if (A.some(function (x) { return x[0] === entry[0]; })) return;
   var i = A.findIndex(function (x) { return x[0] === key; });
   A.splice(i >= 0 ? i + 1 : A.length, 0, entry);
  };
  insertAfter('stations', ['conduite103', 'route', '🚦', 'Conduite utile', 'Maison / travail, météo du trajet, zones de danger, limite',
   [['Conduite utile', 'asub818:conduite103', function () { return safe(function () { return tab === 'outils' && Applis818.S.sub === 'conduite103'; }, false); }]],
   function () { return on('trajet') || on('meteo') || on('zones'); }]);
  insertAfter('conduite103', ['parking103', 'route', '🅿️', 'Où est ma voiture', 'Position enregistrée au stationnement, retrouvée à pied',
   [['Où est ma voiture', 'asub818:parking103', function () { return safe(function () { return tab === 'outils' && Applis818.S.sub === 'parking103'; }, false); }]],
   function () { return on('parking'); }]);
  insertAfter('pleins', ['budget103', 'car', '💶', 'Budget et rappels', 'Contrôle technique, pneus, coût au km, dépenses par mois',
   [['Budget et rappels', 'asub818:budget103', function () { return safe(function () { return tab === 'outils' && Applis818.S.sub === 'budget103'; }, false); }]],
   function () { return on('budget') || on('ct') || on('pneus'); }]);
 }
 window.Utiles103 = { on: on, refreshTrajet: refreshTrajet, ctInfo: ctInfo, state: S, pages: { conduite: conduitePage, parking: parkingPage, budget: budgetPage, reglages: settingsPage } };
})();
