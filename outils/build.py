import zipfile, sys, os
# Pont natif recompilé (classes3.dex) : fourni explicitement par
# preparer_apk728.py via ACCUEIL_NATIVE_DEX. Sans lui, celui de la base
# est recopié tel quel (aucun binaire classes3.dex n'est conservé ici).
NATIVE = os.environ.get('ACCUEIL_NATIVE_DEX')
MAINDEX = os.environ.get('ACCUEIL_MAIN_DEX')
# Icônes Lanceur Hakan (logo Renault) : PNG sources conservés dans le
# dépôt sous outils/icones/mipmap-*/ic_launcher.png, posés à la place de
# ceux de la base, en ZIP_STORED comme dans la base.
ICONS = os.environ.get('ACCUEIL_ICONS_DIR') or os.path.join(os.path.dirname(os.path.abspath(__file__)), 'icones')
orig, out = sys.argv[1], sys.argv[2]
SRC = sys.argv[3] if len(sys.argv) > 3 else '/home/claude/src'
zi = zipfile.ZipFile(orig); zo = zipfile.ZipFile(out, 'w'); seen = set()
def add(name, data, ctype):
    n = zipfile.ZipInfo(name, date_time=(2026, 11, 8, 12, 0, 0)); n.compress_type = ctype; zo.writestr(n, data); seen.add(name)
def icon_override(name):
    if name.startswith('res/mipmap-') and name.endswith('/ic_launcher.png'):
        cand = os.path.join(ICONS, name[4:])
        if os.path.isfile(cand): return open(cand, 'rb').read()
    return None
for i in zi.infolist():
    if i.filename.startswith('META-INF/'): continue
    icon = icon_override(i.filename)
    if icon is not None: data = icon; print('icône Lanceur Hakan :', i.filename)
    elif i.filename == 'classes3.dex' and NATIVE and os.path.isfile(NATIVE): data = open(NATIVE, 'rb').read()
    elif i.filename == 'classes.dex' and MAINDEX and os.path.isfile(MAINDEX): data = open(MAINDEX, 'rb').read()
    elif i.filename == 'AndroidManifest.xml': data = open(sys.argv[4] if len(sys.argv) > 4 else '/home/claude/src_manifest.xml', 'rb').read()
    elif i.filename.startswith('assets/'):
        if not os.path.exists(os.path.join(SRC, i.filename[7:])): print('-', i.filename); continue   # supprimé des sources : ne pas le recopier
        data = open(os.path.join(SRC, i.filename[7:]), 'rb').read()
    else: data = zi.read(i.filename)
    add(i.filename, data, i.compress_type)
# Icônes absentes de la base (sécurité) : ajoutées en ZIP_STORED.
for dens in ('mdpi', 'hdpi', 'xhdpi', 'xxhdpi'):
    name = 'res/mipmap-%s/ic_launcher.png' % dens
    if name not in seen:
        icon = icon_override(name)
        if icon is not None: add(name, icon, zipfile.ZIP_STORED); print('+ icône', name)
for root, _, files in os.walk(SRC):
    for f in sorted(files):
        rel = os.path.relpath(os.path.join(root, f), SRC); name = 'assets/' + rel.replace(os.sep, '/')
        if name in seen: continue
        ext = f.rsplit('.', 1)[-1].lower()
        add(name, open(os.path.join(root, f), 'rb').read(), zipfile.ZIP_STORED if ext in ('webp', 'jpg', 'png', 'woff2', 'glb') else zipfile.ZIP_DEFLATED)
        print('+', name)
zo.close()
