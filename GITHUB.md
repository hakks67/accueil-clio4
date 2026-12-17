# Dépôt et mises à jour — Lanceur Hakan

Dépôt : https://github.com/hakks67/accueil-clio4
Branche principale : `main`. Version de départ : `1.00`, pas encore publiée.
La version annoncée aux appareils est celle de `version.json` à la racine ;
tant que son champ `apk` est vide, aucune mise à jour n'est proposée.

Dans l'application : Réglages › Système › Mises à jour, bouton « Mise à jour » (dépôt GitHub =
`hakks67/accueil-clio4`). Un appareil ayant enregistré l'ancien dépôt est
migré automatiquement vers celui-ci au premier lancement de cette version.

Pages téléphone (QR) : `https://hakks67.github.io/accueil-clio4/`
(`envoi.html`, `jeux.html`, `notes.html`, `iptv.html`, servies depuis
`docs/`). GitHub Pages doit être activé sur ce dépôt pour qu'elles répondent.

## Avant la première publication (étape 4)

- Activer les **Actions** dans l'onglet Actions du dépôt (désactivées par
  défaut sur un fork) et autoriser l'écriture du `GITHUB_TOKEN`
  (`contents: write`, déjà déclaré dans les workflows).
- Créer les secrets GitHub de signature propres à Hakan
  (`ACCUEIL_KEYSTORE_BASE64`, `ACCUEIL_SIGNING_PASSWORD`,
  `ACCUEIL_KEY_PASSWORD` facultatif, `MAPBOX_TOKEN` facultatif) —
  guide complet dans `docs/SECRETS.md`, aucun secret dans le code.
- Publier depuis un dépôt neuf, sans l'historique git hérité de
  l'application d'origine (il contient l'ancienne clé TomTom) :
  commit initial unique depuis l'arbre de travail actuel.
- Fait (partie C) : `versionCode` = majeur×100+mineur (1.00 → 100) dans
  le workflow et `outils/preparer_apk728.py`, libellé manifeste
  « Lanceur Hakan » (+ services), icônes Renault `outils/icones/`,
  aucun certificat d'origine exigé. L'APK est signé avec la clé dédiée
  de Hakan (`lanceur-hakan.p12`, hors dépôt) : installation propre sur
  l'autoradio, pas de mise à jour par-dessus une installation signée
  par l'ancien propriétaire. Reste à créer les secrets GitHub
  ci-dessus avec cette clé avant la première publication.

## Procédure exacte de première publication (ordre impératif)

Qui fait quoi : **Hakan** (connecté à son compte GitHub) crée le dépôt et
saisit les secrets ; **Perle / le parent** prépare l'export neuf et peut
pousser depuis l'export une fois l'authentification GitHub disponible.
Aucun secret ne passe par le chat, un e-mail ou une capture d'écran.

1. **Créer le dépôt vide** : github.com › New repository › propriétaire
   `hakks67`, nom `accueil-clio4`, **Public**, et ne rien cocher
   (pas de README, pas de `.gitignore`, pas de licence : le dépôt doit
   être complètement vide, sinon le premier push sera rejeté ou créera
   un historique parasite).
2. **Créer les secrets AVANT le premier push** (le push déclenche les
   workflows ; sans secrets, la construction signée échoue) :
   dépôt › Settings › Secrets and variables › Actions ›
   New repository secret, un par un :
   - `ACCUEIL_KEYSTORE_BASE64` : contenu base64 (une seule ligne) du
     fichier local `secrets/lanceur-hakan.p12` (hors dépôt). Le fichier
     base64 intermédiaire reste hors dépôt et est supprimé après usage.
   - `ACCUEIL_SIGNING_PASSWORD` : contenu du fichier local
     `secrets/lanceur-hakan-mot-de-passe.txt` (hors dépôt).
   - `ACCUEIL_KEY_PASSWORD` (optionnel) : même mot de passe (PKCS12).
   - `MAPBOX_TOKEN` (optionnel) : token public Mapbox de Hakan, si voulu.
   Ces valeurs sont copiées directement des fichiers locaux vers le
   formulaire GitHub par la personne connectée au compte ; elles ne sont
   jamais affichées dans une conversation.
3. **Actions en lecture/écriture** : dépôt › Settings › Actions ›
   General › Workflow permissions › **Read and write permissions** › Save.
   (Les workflows déclarent déjà `contents: write`, mais le réglage du
   dépôt doit l'autoriser pour créer la release et committer
   `version.json`.)
4. **GitHub Pages** : dépôt › Settings › Pages › Build and deployment ›
   Source : Deploy from a branch › branche `main`, dossier `/docs` › Save.
   À faire après le premier push si `main` n'existe pas encore ; les pages
   téléphone répondront ensuite sur `https://hakks67.github.io/accueil-clio4/`.
5. **Premier push depuis l'export neuf, pas en glisser-déposer web**
   (le web perd les fichiers cachés `.github/`, `.gitignore` et casse les
   binaires) : depuis le dossier d'export à historique neuf
   (`export-accueil-clio4/`, un seul commit initial, remote `origin`
   déjà configuré sur `https://github.com/hakks67/accueil-clio4.git`) :
   `git push -u origin main`. Ne jamais pousser la copie de travail
   `accueil-clio4/` : son historique hérité contient l'ancienne clé TomTom.
6. **Vérifier** : onglet Actions › run de publication vert ; Releases ›
   `v1.00` avec `LanceurHakan_v1.00.apk` ; `version.json` sur `main`
   annonce la version, le lien d'APK et l'empreinte SHA-256 ;
   `https://raw.githubusercontent.com/hakks67/accueil-clio4/main/version.json`
   répond ; Pages répond sur l'URL ci-dessus.
7. **Installation propre sur l'autoradio** (signature nouvelle, donc pas
   de mise à jour par-dessus l'ancienne application) : d'abord sauvegarder
   les réglages (export dans l'application si disponible, photos des
   écrans de réglages), désinstaller l'ancienne application, autoriser
   l'installation depuis des sources inconnues pour le navigateur /
   gestionnaire de fichiers utilisé, installer `LanceurHakan_v1.00.apk`,
   vérifier nom « Lanceur Hakan » et icône Renault, ressaisir les clés
   personnelles (TomTom etc.) dans les Réglages.
8. **Tester la mise à jour** : Réglages › Système › Mises à jour ›
   « Mise à jour » doit vérifier `version.json` sans erreur ; le vrai
   test complet se fera à la version suivante (1.01) : proposition,
   téléchargement, vérification d'empreinte, appui « Installer » Android.

## Publication (une fois l'étape 4 faite)

Le workflow `.github/workflows/publier779.yml` publie dans le dépôt courant :
il lit `APP_VERSION` dans `sources_assets/v4.js`, construit l'APK
`LanceurHakan_v<version>.apk`, crée la release `v<version>`, puis met à jour
`version.json` et `distribution/release<version>.json`. L'appli compagnon
est publiée par `.github/workflows/compagnon.yml` dans la release
`compagnon-1` (`AccueilClioMasque.apk`), sans écraser une release existante.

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
