# Clés et secrets — Accueil Clio

Règle d'or : **aucun secret dans le code, aucun secret dans le dépôt,
aucun secret envoyé par chat** (ni à Perle, ni à personne). Les secrets
vivent à deux endroits seulement : sur ton autoradio, pour les clés
que tu saisis dans l'application, et dans les secrets GitHub du dépôt
`hakks67/accueil-clio4`, pour la signature et Mapbox.

## 1. Ta clé TomTom (circulation, adresses, limitations)

Accueil Clio ne fournit aucune clé : celle de l'ancien propriétaire a
été retirée du code, et une clé déjà stockée par l'ancienne
application est effacée une seule fois au premier lancement.

1. Crée un compte gratuit sur **developer.tomtom.com**.
2. Dans ton tableau de bord TomTom, crée une application et copie ta
   clé API (elle ressemble à une suite de 32 caractères).
3. Sur l'autoradio, dans Accueil Clio : **Réglages > Bouchons en
   direct**, colle ta clé dans le champ « Clé TomTom », puis
   **Enregistrer**. Le bouton **Tester la clé** vérifie qu'elle marche.
4. La clé reste uniquement sur ton autoradio. Sans clé, la
   circulation, les adresses et les limitations TomTom sont
   inactives, et le reste de l'application fonctionne normalement.

Ne partage pas ta clé : les appels sont comptés sur ton compte
TomTom. Si elle fuit, supprime-la dans ton tableau de bord TomTom et
crées-en une autre.

## 2. Ta clé de signature Android

C'est elle qui prouve que les mises à jour viennent de toi. Si tu la
perds, impossible de publier une mise à jour par-dessus l'application
installée : il faudrait tout réinstaller. **Sauvegarde le fichier et
le mot de passe en lieu sûr** (gestionnaire de mots de passe + copie
du fichier hors de l'ordinateur).

Sur un ordinateur avec Java installé, crée ta clé (format PKCS12,
alias `accueil-clio`) :

```
keytool -genkeypair -v -storetype PKCS12 -keystore accueil-clio.p12 -alias accueil-clio -keyalg RSA -keysize 2048 -validity 10000
```

`keytool` te demandera un mot de passe : choisis-en un solide et
garde-le dans ton gestionnaire de mots de passe. Le même mot de passe
sert pour le fichier et pour la clé (c'est le format PKCS12).

Convertis ensuite le fichier en base64, pour le secret GitHub.

Sur Mac ou Linux :

```
base64 -i accueil-clio.p12 | tr -d '\n' > accueil-clio-base64.txt
```

Sur Windows, dans PowerShell :

```
[Convert]::ToBase64String([IO.File]::ReadAllBytes("accueil-clio.p12")) | Set-Content accueil-clio-base64.txt
```

Le fichier `accueil-clio.p12`, le fichier base64 et le mot de passe
ne doivent **jamais** être commités ni envoyés par chat. Le
`.gitignore` du dépôt les exclut déjà, mais reste vigilant.

## 3. Les secrets GitHub à créer

Quand le dépôt `hakks67/accueil-clio4` existera (étape 4) :
**Settings > Secrets and variables > Actions > New repository
secret**, un par un :

| Secret | Valeur | Obligatoire |
|---|---|---|
| `ACCUEIL_KEYSTORE_BASE64` | contenu du fichier base64 ci-dessus | oui, pour signer |
| `ACCUEIL_SIGNING_PASSWORD` | mot de passe du fichier `.p12` | oui, pour signer |
| `ACCUEIL_KEY_PASSWORD` | même mot de passe (PKCS12) | facultatif |
| `MAPBOX_TOKEN` | ton token public Mapbox (`pk.…`) | facultatif |

Sans `MAPBOX_TOKEN`, la carte 3D passe automatiquement sur
OpenStreetMap. Si tu veux Mapbox : crée un compte sur mapbox.com,
crée un token public, et mets-le **uniquement** dans ce secret
GitHub. Il est injecté dans l'APK au moment de la construction
(`sources_assets/mbxkey794.js` reste vide dans le dépôt) ; il reste
donc lisible dans l'APK public, surveille son usage sur ton compte
Mapbox.

## 4. Les autres clés, saisies dans l'application

Certaines fonctions optionnelles demandent leur propre clé,
à saisir dans les Réglages de l'application. Elles restent sur
l'autoradio, aucune n'est fournie :

- Google Places (notes et photos des lieux) ;
- SNCF (prochains trains), Radio France (titres des radios),
  Windy (webcams), Tankerkönig (prix des carburants en Allemagne) ;
- tes identifiants IPTV personnels, si tu utilises la TV.

Sans ces clés, chaque fonction concernée est simplement inactive,
le reste de l'application fonctionne.

## 5. À ne jamais faire

- Committer un fichier `.p12`, `.jks`, `.keystore`, `.env` ou un
  fichier base64 de clé.
- Écrire une clé en dur dans un fichier du dépôt, même « juste pour
  tester ».
- Envoyer une clé ou un mot de passe par chat, e-mail ou capture
  d'écran.
- Publier l'historique git hérité de l'application d'origine : il
  contient l'ancienne clé TomTom. La première publication partira
  d'un dépôt neuf, sans cet historique (procédure à l'étape 4).
