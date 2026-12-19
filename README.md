# Lanceur Hakan

**Lanceur Android pour autoradio · Version 1.0.12 · Renault Clio 4, 2013, 1.5 dCi 90 ch diesel**

Lanceur Hakan (anciennement « Accueil Clio » en préparation, logo Renault fourni par Hakan : `sources_assets/icon-lanceur-hakan.png`, `logo-renault.png`, `logo-renault-blanc.png`) est l'adaptation, pour la Clio 4 de Hakan et son autoradio
Android, d'un lanceur repris avec l'accord de son auteur d'origine. Le dépôt
de référence est `hakks67/accueil-clio4` ; les mises à jour, les pages
téléphone (QR) et les rapports de diagnostic pointent vers ce dépôt et vers
`hakks67.github.io/accueil-clio4`.

**État actuel : version 1.0.12** (Voiture › Schéma de la voiture en plein écran, voiture légèrement réduite marges propres, 9 cases, maquette validée par Hakan le 19/12/2026 ; 1.0.11 : vraie Clio fond retiré et salutation prénom ; 1.0.10 : guide « Petite fenêtre GPS » complété pour le Junsun ; versions 1.0.5 à 1.0.9 : écran 854×480 optimisé, Infos voiture CAN, AutoLink, Clio 3D de dos sur l’accueil, carte GPS pleine case avec saisie d’adresse) — base 1.0.4 : (accumulation validée en test par Hakan les 17 et 18 décembre, envoi demandé le 18 décembre : bienvenue et « Bonsoir Profil » plein écran en cinq blocs, onglets Route/Voiture/Loisirs/Outils réintégrés et jamais vidés par le mode secours, bouton Stations, Pleins, nouveautés utiles (Conduite utile, Où est ma voiture, Budget et rappels, commandes vocales, mode nuit auto, raccourcis au doigt), accueil allégé — batterie et case Bonsoir retirées, icônes centrées, engrenage réglages, « Réglages voiture » retiré des barres). L'adaptation se fait par étapes : indépendance vis-à-vis du dépôt
d'origine (faite), clés et secrets propres à Hakan, adaptation du contenu
à la Clio, puis publication et tests.

Point connu : l'application d'origine installée sur l'autoradio de Hakan
(plateforme spm8666, Android 10 réel, MCU G6-TS, boîtier CAN RN) se ferme
toute seule. La cause n'est pas encore déterminée ; plusieurs fonctions
d'origine visent le firmware QF d'un autre autoradio et devront être
vérifiées une par une sur ce poste.

Limites techniques assumées :

- L'identifiant de paquet Android interne reste `fr.gtline.accueil2008` :
  le changer casserait la chaîne de construction actuelle (manifeste
  binaire et code principal repris d'une base technique, voir
  `distribution/README.md`). Le nom affiché dans l'application est
  « Lanceur Hakan » ; le libellé et l'icône Android du manifeste binaire
  sont à poser lors de la construction de l'APK (icône fournie :
  `sources_assets/icon-lanceur-hakan.png`, fond sombre, losange blanc
  non déformé ; variante claire `icon-lanceur-hakan-clair.png`).
- Aucune valeur technique propre à la Clio (pressions, entretien,
  consommation) n'est inventée : les contenus de l'ancienne voiture seront
  remplacés à l'étape d'adaptation, avec les valeurs vérifiées de la Clio.

## Structure

- `sources_assets/` : interface WebView du lanceur.
- `module_GPS_java/` : pont natif GPS/affichage (sources Java).
- `compagnon/` : appli compagnon « Accueil Clio Masque » (nom interne conservé).
- `docs/` : pages téléphone servies par GitHub Pages (`envoi.html`,
  `jeux.html`, `notes.html`, `iptv.html`) et documentation.
- `outils/` : préparation et validation de l'APK.
- `distribution/` : base technique de construction et `off.json`
  (voir `distribution/README.md`).
- `tests/` : tests Node (`npm test --prefix tests`).

## Licences et attributions

Le lanceur d'origine est repris avec l'accord de son auteur. Les
bibliothèques et données tierces gardent leurs licences respectives,
conservées dans le dépôt (`sources_assets/lib/*LICENSE*`, polices) :
notamment le modèle 3D de l'ancienne voiture (CC BY 4.0, attribution dans
l'application tant qu'il est présent), Leaflet, MapLibre, Mapbox GL JS,
three.js, pdf.js, hls.js, SunCalc et meshoptimizer. Les données
OpenStreetMap sont sous ODbL ; les prix des carburants, horaires et radios
proviennent des sources publiques citées dans le code.

Ce n'est pas une application officielle Renault, Waze ou Google.

## Numérotation des versions (règle de Hakan, 17 décembre 2026)

- Pendant la phase test : **+1 au dernier chiffre** à chaque mise à jour
  issue de la version test : **1.0.1, 1.0.2, 1.0.3…** (pas 1.01).
- Une fois tout clôturé : **1.1, 1.2…**
- `versionCode` Android correspondant (simple et toujours croissant) :
  `majeur.mineur.correctif` → `majeur×100 + mineur×50 + correctif + 1`
  (1.0.1 → 102, 1.0.2 → 103… ; le +1 passe après l'ancienne 1.01 = 101) ;
  `majeur.mineur` → `majeur×100 + mineur×50` (1.1 → 150, 1.2 → 200,
  supérieur à tous les 1.0.x tant que correctif ≤ 48).
  Historique : 1.00 → 100, 1.01 → 101.
- Partout en même temps : `APP_VERSION`, journal, `version.json`,
  tag `v<version>`, APK `LanceurHakan_v<version>.apk`, `versionName`.
