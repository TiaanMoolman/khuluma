"""Rebuild /sym and src/symbols.js from the emoji used in Khuluma's sources.
Needs: pip install emoji; a sparse clone of microsoft/fluentui-emoji (metadata.json + Flat and High Contrast folders) and the @twemoji/svg npm package.
Usage: python3 tools/symbols.py <fluentui-emoji dir> <@twemoji/svg package dir>"""
import emoji,json,glob,os,shutil,sys
FL,TW=sys.argv[1],sys.argv[2]; ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src=''.join(open(f'{ROOT}/src/{f}').read() for f in ['vocab.js','adv.js','vocab2.js','app.js','langs.js'])
norm=lambda e:'-'.join(f'{ord(c):x}' for c in e if ord(c)!=0xfe0f)
keys={norm(m['emoji']) for m in emoji.emoji_list(src)}
TONES=['Light','Medium-Light','Medium','Medium-Dark','Dark']; MOD=['1f3fb','1f3fc','1f3fd','1f3fe','1f3ff']
out=f'{ROOT}/sym'; man={'fl':[],'flt':[],'tw':[],'twt':[],'hc':[]}
for d in ('fl','tw','hc'): os.makedirs(f'{out}/{d}',exist_ok=True)
fl={}
for md in glob.glob(f'{FL}/assets/*/metadata.json'):
    m=json.load(open(md)); fl[m['unicode'].replace(' ','-').lower().replace('-fe0f','')]=(os.path.dirname(md),bool(m.get('unicodeSkintones')))
for k in sorted(keys&set(fl)):
    d,toned=fl[k]; base=glob.glob(f'{d}/Default/Flat/*.svg' if toned else f'{d}/Flat/*.svg')
    if not base: continue
    shutil.copy(base[0],f'{out}/fl/{k}.svg'); man['fl'].append(k)
    hc=glob.glob(f'{d}/Default/High Contrast/*.svg' if toned else f'{d}/High Contrast/*.svg')
    if hc: shutil.copy(hc[0],f'{out}/hc/{k}.svg'); man['hc'].append(k)
    if toned:
        t=[glob.glob(f'{d}/{x}/Flat/*.svg') for x in TONES]
        if all(t):
            for i,g in enumerate(t): shutil.copy(g[0],f'{out}/fl/{k}~{i+1}.svg')
            man['flt'].append(k)
def twf(k):
    p=k.split('-')
    for c in [k]+['-'.join(p[:i]+['fe0f']+p[i:]) for i in range(1,len(p)+1)]:
        if os.path.exists(f'{TW}/{c}.svg'): return f'{TW}/{c}.svg'
for k in sorted(keys):
    f=twf(k)
    if not f: continue
    shutil.copy(f,f'{out}/tw/{k}.svg'); man['tw'].append(k); p=k.split('-')
    t=[twf('-'.join([p[0],m]+p[1:])) for m in MOD]
    if all(t):
        for i,g in enumerate(t): shutil.copy(g,f'{out}/tw/{k}~{i+1}.svg')
        man['twt'].append(k)
open(f'{ROOT}/src/symbols.js','w').write('// Bundled symbol sets (files in /sym). fl = Microsoft Fluent Emoji Flat (MIT), tw = Twemoji (CC BY 4.0).\n// flt/twt = symbols that also come in five skin tones (file name ~1 … ~5). Regenerate with tools/symbols.py.\n// hc = Fluent High Contrast (single-colour drawings for CVI mode, painted in the highlight colour).\nconst SYM_MAN='+json.dumps({k:' '.join(v) for k,v in man.items()})+';\n')
print({k:len(v) for k,v in man.items()})
