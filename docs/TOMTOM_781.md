# TomTom — clé personnelle (Accueil Clio)

Historique : dans l'application d'origine (7.81), une clé TomTom
préconfigurée était livrée dans les sources publiques et dans l'APK.

Accueil Clio ne fournit **aucune clé**. Chaque utilisateur crée la
sienne sur developer.tomtom.com et la saisit dans
Réglages > Bouchons en direct ; elle est stockée uniquement sur
l'appareil. Au premier lancement, une migration unique efface toute
clé déjà stockée par l'application d'origine. Sans clé, circulation,
adresses, reconnaissance de route et péages estimés TomTom sont
inactifs proprement, sans appel réseau ni plantage.

Guide complet : `docs/SECRETS.md`.
Tests : `tests/tomtom781.cjs` (aucune clé fournie, migration, clé
personnelle conservée, effacement volontaire). Aucun appel réel
TomTom dans les tests automatisés.
