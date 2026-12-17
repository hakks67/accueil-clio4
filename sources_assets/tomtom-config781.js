/* Clé TomTom personnelle (Accueil Clio).
   Aucune clé n'est fournie avec l'application : chaque utilisateur crée la
   sienne sur developer.tomtom.com et la saisit dans
   Réglages > Bouchons en direct. Elle est stockée uniquement sur
   l'appareil (tomtomKey740), jamais dans le code ni dans le dépôt.
   Sans clé, les fonctions TomTom (circulation, adresses, reconnaissance
   de route, péages estimés) restent inactives proprement, sans appel
   réseau et sans plantage ; le reste de l'application fonctionne. */
(() => {
 'use strict';
 const DEFAULT_KEY = '';
 const DISABLED = 'tomtomDefaultDisabled781';
 const MIGRATED = 'tomtomKeyClioMigrated1';
 const current = () => String(store.get('tomtomKey740', '') || '').trim();
 function remember(value) {
  const key = String(value || '').trim();
  store.set('tomtomKey740', key);
  store.set(DISABLED, !key);
  store.set(MIGRATED, true);
  store.flush();
  return !!key;
 }
 function install() {
  /* Migration unique depuis l'application d'origine : une clé déjà
     stockée sur l'appareil pouvait être celle, préconfigurée, de
     l'ancien propriétaire. On l'efface une seule fois pour ne jamais
     la réutiliser silencieusement ; l'utilisateur saisit ensuite sa
     propre clé dans les Réglages. Aucun autre réglage n'est touché. */
  if (store.get(MIGRATED, false) === true) return false;
  store.set('tomtomKey740', '');
  store.set(DISABLED, true);
  store.set(MIGRATED, true);
  store.flush();
  return false;
 }
 /* Compatibilité : il n'y a plus de clé préconfigurée à restaurer. */
 function restore() { return false; }
 window.TomTomConfig781 = {
  install, remember, restore,
  isDefault: () => false,
  hasKey: () => !!current(),
  defaultKey: DEFAULT_KEY
 };
 install();
})();
