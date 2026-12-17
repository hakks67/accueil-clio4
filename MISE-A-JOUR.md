# Mises à jour — Lanceur Hakan

Dans la voiture : **Réglages › Système › Mises à jour**, puis le gros
bouton **« Mise à jour »**. Il affiche la version actuelle et la nouvelle
version, vérifie
`https://raw.githubusercontent.com/hakks67/accueil-clio4/main/version.json`,
et si une version supérieure est annoncée avec un lien d'APK du même
dépôt, il propose le téléchargement après sauvegarde des réglages.

L'APK attendu est
`https://github.com/hakks67/accueil-clio4/releases/download/v<version>/LanceurHakan_v<version>.apk`
(l'ancien nom `AccueilClio_v<version>.apk` reste accepté par le pont
natif pour ne pas casser une release déjà publiée). Le téléchargement
suivi (pont natif `AppFiles721` / `Files721`) vérifie l'empreinte
SHA-256 annoncée dans `version.json`, le paquet
`fr.gtline.accueil2008`, la version et la signature, puis Android
demande de toucher « Installer » : aucune installation silencieuse.

Hors autoradio (aperçu Muse / navigateur), le bouton explique que la
vérification réelle, le téléchargement et l'installation se font dans
la voiture ; rien n'est téléchargé depuis l'aperçu.

État de départ : version `1.00` en préparation, champ `apk` vide dans
`version.json`, donc aucune mise à jour proposée tant que la première
release n'est pas publiée. Chaîne de construction prête (partie C) :
`versionCode` 100, libellé « Lanceur Hakan » et icône Renault dans
l'APK, signature avec la clé dédiée de Hakan ; première installation
propre obligatoire sur l'autoradio (nouvelle signature).

Migration : un appareil ayant enregistré l'ancien dépôt dans ses réglages
(`updRepo`) ou les anciennes pages téléphone est basculé automatiquement
vers `hakks67/accueil-clio4` et `hakks67.github.io/accueil-clio4` au premier
lancement. Les autres réglages sont conservés.

Coupure à distance : `distribution/off.json` du nouveau dépôt peut couper
une nouveauté sans nouvelle version (`{"off": []}` = rien de coupé).
