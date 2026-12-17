"""Vérifie l'annonce de version Lanceur Hakan avant publication et annonce aux appareils.

État de départ 1.00 : version.json annonce une version pas encore publiée
(champ apk vide, aucune empreinte). Dans ce cas on vérifie seulement la
cohérence avec APP_VERSION, sans présenter d'APK inexistant comme
téléchargeable. Une fois l'APK publié, le lien doit pointer vers les
releases de hakks67/accueil-clio4 et l'empreinte doit correspondre.
"""
import json, re, hashlib, zipfile, sys
from pathlib import Path
root = Path(__file__).resolve().parent.parent
metadata = root / (sys.argv[1] if len(sys.argv) > 1 else 'version.json')
j = json.loads(metadata.read_text()); v = j['version']
if not re.fullmatch(r'[0-9]+(?:\.[0-9]+){1,2}', v):
    raise SystemExit('Version invalide')

def number(value):
    if not isinstance(value, str) or not re.fullmatch(r'[0-9]+(?:\.[0-9]+){1,2}', value):
        raise SystemExit('Version publiée invalide')
    parts = tuple(map(int, value.split('.')))
    return parts + (0,) * (3 - len(parts))

public = json.loads((root / 'version.json').read_text())
allow_historical = '--historical-check' in sys.argv[2:]
if number(v) < number(public['version']) and not allow_historical:
    raise SystemExit('Retour à une ancienne version refusé')

v4 = (root / 'sources_assets/v4.js').read_text()
m = re.search(r"^const APP_VERSION = '([^']+)';", v4, re.M)
app_version = m.group(1) if m else None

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
p = root / 'distribution' / name
lines = (root / 'distribution/SHA256SUMS').read_text().splitlines()
expected = [line.split()[0] for line in lines
            if len(line.split()) == 2 and line.split()[-1] == 'distribution/' + name]
if len(expected) != 1 or hashlib.sha256(p.read_bytes()).hexdigest() != expected[0]:
    raise SystemExit('SHA-256 incorrect')
if j.get('sha256') and j['sha256'] != expected[0]:
    raise SystemExit('SHA-256 annoncé différent du fichier')
with zipfile.ZipFile(p) as z:
    if z.testzip() or ("APP_VERSION = '" + v + "'") not in z.read('assets/v4.js').decode():
        raise SystemExit('Version des assets APK incohérente')
print('Version, lien GitHub, ZIP APK et SHA-256 cohérents :', v)
