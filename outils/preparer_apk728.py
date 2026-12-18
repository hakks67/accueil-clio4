"""Construit Lanceur Hakan depuis la base 7.26, puis le signe avec la clé dédiée de Hakan.

La version n'est pas codée en dur ici : le workflow de publication la lit
dans sources_assets/v4.js (APP_VERSION) et la passe avec --version, pour
n'avoir plus rien à retoucher à chaque nouvelle version.
"""
from pathlib import Path
import argparse,hashlib,json,os,re,shutil,struct,subprocess,sys,tempfile,zipfile

ROOT=Path(__file__).resolve().parent.parent
BASE_SHA='b101e50c1e1c0f295ea1b8471f1ee8aa87a9b0a6b2b73abadc7f841f2330f109'
def version_code(version):
    """versionCode déduit de la version (règle Hakan, 2026-12-17).

    Numérotation : pendant la phase test, +1 au dernier chiffre
    (1.0.1, 1.0.2, ...) ; une fois tout clôturé, 1.1, 1.2, ...
    Correspondance simple et croissante :
      majeur.mineur.correctif -> majeur*100 + mineur*50 + correctif + 1
        (1.0.1 -> 102, 1.0.2 -> 103, ... ; le +1 passe après la 1.01 = 101)
      majeur.mineur           -> majeur*100 + mineur*50
        (1.1 -> 150, 1.2 -> 200 : supérieur à tous les 1.0.x tant que
        correctif <= 48, ce qui laisse 48 correctifs par mineur)
      ancien majeur.MM (1.00, 1.01) -> majeur*100 + MM (historique, 100/101)
    """
    v=(version or '').strip()
    m=re.fullmatch(r'(\d+)\.(\d+)\.(\d+)',v)
    if m:
        major,minor,patch=(int(x) for x in m.groups())
        return major*100+minor*50+patch+1
    m=re.fullmatch(r'(\d+)\.(\d)',v)
    if m:
        major,minor=int(m.group(1)),int(m.group(2))
        return major*100+minor*50
    m=re.fullmatch(r'(\d+)\.(\d{2})',v)
    if m:
        return int(m.group(1))*100+int(m.group(2))
    raise ValueError('Version illisible : %r (format majeur.mineur.correctif ou majeur.mineur).'%version)
def run(args,env=None):
    if str(args[0]).endswith('.py'):args=[sys.executable,*args]
    r=subprocess.run(list(map(str,args)),capture_output=True,text=True,env=env)
    if r.returncode:raise RuntimeError('Un outil de construction ou de signature a échoué ; vérifier sa configuration privée.')
    return r.stdout
def digest(path):return hashlib.sha256(path.read_bytes()).hexdigest()
def cert(tool,apk):
    values=set(re.findall(r'certificate SHA-256 digest: ([0-9a-fA-F]+)',run([tool,'verify','--print-certs',apk])))
    if not values:raise RuntimeError('Certificat de signature illisible.')
    return {v.lower() for v in values}
def manifest_values(data):
    offset=8;t,hs,size,count,styles,flags,start,style=struct.unpack_from('<HHIIIIII',data,offset)
    assert t==1
    offsets=struct.unpack_from('<%dI'%count,data,offset+hs)
    def string(i):
        pos=offset+start+offsets[i]
        if flags&0x100:
            if data[pos]&0x80:pos+=1
            pos+=1;n=data[pos];pos+=1
            if n&0x80:n=((n&0x7f)<<8)|data[pos];pos+=1
            return data[pos:pos+n].decode('utf-8')
        n=struct.unpack_from('<H',data,pos)[0];return data[pos+2:pos+2+n*2].decode('utf-16le')
    names=[string(i) for i in range(count)];pos=offset+size
    while pos<len(data):
        kind,head,length=struct.unpack_from('<HHI',data,pos)
        if kind==0x102:
            ns,name,attr_start,attr_size,n=struct.unpack_from('<IIHHH',data,pos+16)
            if names[name]=='manifest':
                values={}
                for i in range(n):
                    _,name,raw,_,_,typ,value=struct.unpack_from('<IIIHBBI',data,pos+16+attr_start+i*attr_size)
                    values[names[name]]=names[value] if typ==3 else value
                return values
        pos+=length
    raise AssertionError('Manifeste Android absent.')
def validate(apk,source,base,version='1.00',code=100,native_dex=None,main_dex=None):
    with zipfile.ZipFile(apk) as z,zipfile.ZipFile(base) as b:
        assert z.testzip() is None
        assert z.read('classes.dex')==(main_dex.read_bytes() if main_dex else b.read('classes.dex')),'Code Android principal différent du patch vérifié.'
        assert z.read('classes2.dex')==b.read('classes2.dex'),'Code Android secondaire différent de la base vérifiée.'
        assert z.read('classes3.dex')==(native_dex.read_bytes() if native_dex else b.read('classes3.dex')),'Pont GPS différent de la compilation vérifiée.'
        for f in source.rglob('*'):
            if f.is_file():assert z.read('assets/'+f.relative_to(source).as_posix())==f.read_bytes(),'Asset différent : '+f.name
        assert f"APP_VERSION = '{version}'" in z.read('assets/v4.js').decode()
        assert '/main/version.json?t=' in z.read('assets/v4.js').decode()
        values=manifest_values(z.read('AndroidManifest.xml'))
        assert values['package']=='fr.gtline.accueil2008' and values['versionCode']==code and values['versionName']==version,'Identité/version Android incohérente.'
        manifest=z.read('AndroidManifest.xml')
        for label in ('Lanceur Hakan','Lanceur Hakan (musique)',"Lanceur Hakan - lecture de l'ordinateur de bord"):
            assert label.encode('utf-16le') in manifest,'Libellé absent du manifeste : '+label
        assert 'Accueil 2008 GT'.encode('utf-16le') not in manifest,'Ancien libellé encore dans le manifeste.'
        icons=ROOT/'outils/icones'
        for dens in ('mdpi','hdpi','xhdpi','xxhdpi'):
            name='res/mipmap-%s/ic_launcher.png'%dens
            assert z.read(name)==(icons/('mipmap-%s/ic_launcher.png'%dens)).read_bytes(),'Icône différente des sources : '+name
        for n in z.namelist():assert not n.endswith(('.p12','.jks','.keystore')),'Clé interdite dans un APK.'
        for i in z.infolist():
            if i.compress_type!=zipfile.ZIP_STORED:continue
            z.fp.seek(i.header_offset);h=z.fp.read(30);nl,el=struct.unpack_from('<HH',h,26)
            assert (i.header_offset+30+nl+el)%4==0,'Entrée non alignée.'
def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--prepare-only',action='store_true',help='Produit uniquement un paquet non signé, non destiné à l’installation.')
    p.add_argument('--keystore',type=Path);p.add_argument('--apksigner');p.add_argument('--output',type=Path,required=True)
    p.add_argument('--native-dex',type=Path,help='Pont GPS compilé et vérifié, remplaçant uniquement classes3.dex.')
    p.add_argument('--main-dex',type=Path,help='classes.dex patché et vérifié (PatchDex105), remplaçant uniquement classes.dex.')
    p.add_argument('--version',default='1.0.4',help='Version à construire, lue depuis APP_VERSION par le workflow (aucune liste à mettre à jour).')
    a=p.parse_args();version=a.version
    try:code=version_code(version)
    except ValueError as e:p.error(str(e))
    base=ROOT/'distribution/base/base-7.26.apk';source=ROOT/'sources_assets'
    assert digest(base)==BASE_SHA,'Base 7.26 différente de la version vérifiée.'
    assert not a.output.exists(),'Choisir un fichier de sortie inexistant.'
    assert f"APP_VERSION = '{version}'" in (source/'v4.js').read_text()
    if not a.prepare_only:
        assert a.keystore and a.keystore.is_file(),'Fournir la clé dédiée Lanceur Hakan (lanceur-hakan.p12).'
        assert a.apksigner and os.environ.get('ACCUEIL_SIGNING_PASSWORD'),'Fournir apksigner et ACCUEIL_SIGNING_PASSWORD.'
    with tempfile.TemporaryDirectory(prefix='accueil728-') as tmp:
        w=Path(tmp)
        with zipfile.ZipFile(base) as z:
            (w/'base.xml').write_bytes(z.read('AndroidManifest.xml'));(w/'classes3.dex').write_bytes(z.read('classes3.dex'))
        if a.native_dex:
            assert a.native_dex.is_file() and a.native_dex.read_bytes().startswith(b'dex\n'),'Pont GPS DEX invalide.'
            shutil.copy2(a.native_dex,w/'classes3.dex')
        run([sys.executable,ROOT/'outils/axml.py',w/'base.xml',w/'manifest.xml',version,str(code)])
        env=dict(os.environ,ACCUEIL_NATIVE_DEX=str(w/'classes3.dex'))
        if a.main_dex:
            assert a.main_dex.is_file() and a.main_dex.read_bytes().startswith(b'dex\n'),'classes.dex patché invalide.'
            env['ACCUEIL_MAIN_DEX']=str(a.main_dex)
        run([sys.executable,ROOT/'outils/build.py',base,w/'unsigned.apk',source,w/'manifest.xml'],env)
        run([sys.executable,ROOT/'outils/align.py',w/'unsigned.apk',w/'aligned.apk'])
        result=w/'aligned.apk'
        if not a.prepare_only:
            # Une seule clé dans le keystore dédié : aucun alias à passer,
            # apksigner choisit l'unique entrée (alias lanceur-hakan).
            command=[a.apksigner,'sign','--ks',a.keystore,'--ks-pass','env:ACCUEIL_SIGNING_PASSWORD','--v2-signing-enabled','true','--v3-signing-enabled','true','--out',w/'signed.apk']
            if os.environ.get('ACCUEIL_KEY_PASSWORD'):command+=['--key-pass','env:ACCUEIL_KEY_PASSWORD']
            if a.keystore.suffix.lower() in ('.p12','.pfx'):command+=['--ks-type','PKCS12']
            run(command+[result]);result=w/'signed.apk'
            assert cert(a.apksigner,result),'Signature illisible : aucune sortie conservée.'
        validate(result,source,base,version,code,a.native_dex,a.main_dex)
        a.output.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(result,a.output)
    print('Paquet non signé, non installable.' if a.prepare_only else 'APK Lanceur Hakan signé avec la clé dédiée, sans publication automatique.')
    print('SHA256',digest(a.output))
if __name__=='__main__':
    try:main()
    except (RuntimeError,AssertionError) as e:raise SystemExit(str(e))
