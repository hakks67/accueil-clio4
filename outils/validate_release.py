"""Vérifie l'annonce de version Lanceur Hakan avant publication et annonce aux appareils.

Deux états légitimes de version.json :
- pas encore publiée (champ apk vide, aucune empreinte) : la version
  annoncée doit être APP_VERSION, sans présenter d'APK inexistant comme
  téléchargeable ;
- publiée : le lien pointe vers les releases de hakks67/accueil-clio4 et
  l'empreinte SHA-256 est annoncée. La version annoncée peut alors être en
  retard sur APP_VERSION (dernière release publiée pendant que les sources
  préparent la suivante — par exemple 1.01 annoncée, sources en 1.0.1),
  jamais en avance.

L'APK publié vit dans la release GitHub, pas dans le dépôt : quand le
fichier est aussi présent dans distribution/, son empreinte et ses assets
sont vérifiés localement ; sinon on vérifie la cohérence du lien et le
format de l'empreinte (la vérification du fichier téléchargé reste faite
par l'application dans la voiture). Avant ce correctif (2026-12-17),
l'absence du fichier dans distribution/ faisait échouer le workflow
« Vérifier les sources » à chaque push dès qu'une version était annoncée.
"""
import json, re, hashlib, zipfile, sys
from pathlib import Path
root = Path(__file__).resolve().parent.parent
metadata = root / (sys.argv[1] if len(sys.argv) > 1 else 'version.json')
j = json.loads(metadata.read_text()); v = j['version']
if not re.fullmatch(r'[0-9]+(?:\.[0-9]+){1,2}', v):
    raise SystemExit('Version invalide')

def version_code(value):
    """Même correspondance que preparer_apk728.py : 1.0.1 -> 102, 1.1 -> 150,
    ancien 1.00/1.01 -> 100/101. Sert aussi d'ordre entre versions, car
    1.01 précède 1.0.1 alors qu'un tri par tuple dirait l'inverse."""
    if not isinstance(value, str):
        raise SystemExit('Version publiée invalide')
    m = re.fullmatch(r'(\d+)\.(\d+)\.(\d+)', value)
    if m:
        major, minor, patch = (int(x) for x in m.groups())
        return major * 100 + minor * 50 + patch + 1
    m = re.fullmatch(r'(\d+)\.(\d)', value)
    if m:
        return int(m.group(1)) * 100 + int(m.group(2)) * 50
    m = re.fullmatch(r'(\d+)\.(\d{2})', value)
    if m:
        return int(m.group(1)) * 100 + int(m.group(2))
    raise SystemExit('Version publiée invalide')

public = json.loads((root / 'version.json').read_text())
allow_historical = '--historical-check' in sys.argv[2:]
if version_code(v) < version_code(public['version']) and not allow_historical:
    raise SystemExit('Retour à une ancienne version refusé')

v4 = (root / 'sources_assets/v4.js').read_text()
m = re.search(r"^const APP_VERSION = '([^']+)';", v4, re.M)
app_version = m.group(1) if m else None
if app_version and version_code(v) > version_code(app_version):
    raise SystemExit(f"Version annoncée {v} en avance sur APP_VERSION {app_version}")

if not j.get('apk'):
    # Version pas encore publiée : aucun lien, aucune empreinte annoncés.
    if j.get('sha256'):
        raise SystemExit('Empreinte annoncée sans APK publié')
    if app_version != v:
        raise SystemExit(f"Version annoncée {v} différente d'APP_VERSION {app_version}")
    print('Version pas encore publiée, aucun APK annoncé, cohérente avec APP_VERSION :', v)
    raise SystemExit(0)

name = f'LanceurHakan_v{v}.apk'
url = f'https://github.com/hakks67/accueil-clio4/releases/download/v{v}/{name}'
old_url = f'https://github.com/hakks67/accueil-clio4/releases/download/v{v}/AccueilClio_v{v}.apk'
if j.get('apk') == old_url:
    name = f'AccueilClio_v{v}.apk'
elif j.get('apk') != url:
    raise SystemExit('Lien APK incompatible avec le dépôt/version')
if not re.fullmatch(r'[0-9a-f]{64}', j.get('sha256') or ''):
    raise SystemExit('SHA-256 annoncé absent ou illisible')
p = root / 'distribution' / name
lines = (root / 'distribution/SHA256SUMS').read_text().splitlines()
expected = [line.split()[0] for line in lines
            if len(line.split()) == 2 and line.split()[-1] == 'distribution/' + name]
if len(expected) > 1:
    raise SystemExit('SHA-256 en double dans distribution/SHA256SUMS')
if expected and j['sha256'] != expected[0]:
    raise SystemExit('SHA-256 annoncé différent de distribution/SHA256SUMS')
if not p.is_file():
    # APK hébergé dans la release GitHub, absent du dépôt : lien et
    # empreinte cohérents, rien d'autre à vérifier localement.
    print('Version publiée annoncée, lien release et SHA-256 cohérents '
          '(APK dans la release GitHub, pas dans le dépôt) :', v)
    raise SystemExit(0)
if len(expected) != 1 or hashlib.sha256(p.read_bytes()).hexdigest() != expected[0]:
    raise SystemExit('SHA-256 incorrect')
with zipfile.ZipFile(p) as z:
    if z.testzip() or ("APP_VERSION = '" + v + "'") not in z.read('assets/v4.js').decode():
        raise SystemExit('Version des assets APK incohérente')
print('Version, lien GitHub, ZIP APK et SHA-256 cohérents :', v)
