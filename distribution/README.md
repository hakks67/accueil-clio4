# Distribution Accueil Clio

Historique remis à zéro le 2026-12-16 pour le dépôt `hakks67/accueil-clio4` :
anciens APK, anciens JSON de release, patchs et empreintes historiques ont été
retirés. La version 1.00 n'est pas encore publiée ; `version.json` à la racine
n'annonce donc aucun APK téléchargeable.

Ce qui reste ici, et pourquoi :

- `base/base-7.26.apk` — **base technique de construction uniquement**. La
  chaîne actuelle reconstruit l'APK à partir de cette base (manifeste Android
  binaire et code Android principal sans sources complètes). Son contenu n'a
  pas été modifié, seul son nom et son emplacement ont changé. Ce n'est pas
  une version Accueil Clio à installer.
- `SHA256SUMS` — empreinte SHA-256 de cette base, pour vérifier qu'elle n'a
  pas changé.
- `off.json` — fichier de coupure à distance du nouveau dépôt
  (`{"off": []}` : aucune fonction coupée). Il est lu par
  `sources_assets/secours753.js` depuis `hakks67/accueil-clio4`.

Les futures releases Accueil Clio déposeront ici leur fichier
`release<version>.json`, généré par le workflow de publication (étape 4).
