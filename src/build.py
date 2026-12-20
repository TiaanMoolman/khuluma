# Rebuilds index.html from the source files: python3 src/build.py
import os, json
here=os.path.dirname(os.path.abspath(__file__))
r=lambda f: open(os.path.join(here,f),encoding='utf-8').read()
cfg={}
p=os.path.join(here,'config.json')
if os.path.exists(p): cfg=json.load(open(p))
cloud='window.KHULUMA_CONFIG='+json.dumps(cfg)+';\n'+r('cloud.js')
page=r('shell.html').replace('//@@VOCAB@@',r('vocab.js')+'\n'+r('adv.js')+'\n'+r('vocab2.js')+'\n'+r('symbols.js')+'\n'+r('voices.js')+'\n'+r('langs.js')+'\n'+r('academy.js')).replace('//@@APP@@',r('app.js')).replace('//@@CLOUD@@',cloud)
doc=('<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n'
     '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n'
     '<meta name="theme-color" content="#1d6b57">\n</head>\n<body>\n'+page+'\n</body>\n</html>\n')
os.makedirs(os.path.join(here,'..','app'),exist_ok=True)
open(os.path.join(here,'..','app','index.html'),'w',encoding='utf-8').write(doc)
pub=json.dumps({'url':cfg.get('supabaseUrl',''),'key':cfg.get('supabaseAnonKey','')})
open(os.path.join(here,'..','index.html'),'w',encoding='utf-8').write(r('landing.html').replace('//@@PUBCFG@@',pub))
os.makedirs(os.path.join(here,'..','privacy'),exist_ok=True)
open(os.path.join(here,'..','privacy','index.html'),'w',encoding='utf-8').write(r('privacy.html').replace('//@@PUBCFG@@',pub))
adm=json.dumps({'url':cfg.get('supabaseUrl',''),'key':cfg.get('supabaseAnonKey',''),'pay':cfg.get('pay',''),'payFn':cfg.get('payFn','')})
os.makedirs(os.path.join(here,'..','admin'),exist_ok=True)
open(os.path.join(here,'..','admin','index.html'),'w',encoding='utf-8').write(r('admin.html').replace('//@@ADMCFG@@',adm))
os.makedirs(os.path.join(here,'..','unsubscribe'),exist_ok=True)
open(os.path.join(here,'..','unsubscribe','index.html'),'w',encoding='utf-8').write(r('unsubscribe.html').replace('//@@ADMCFG@@',adm))
# offline support: stamp the service worker with a version taken from the built pages, so a new build replaces old saved copies
import hashlib
ver=hashlib.sha1((doc+r('landing.html')).encode('utf-8')).hexdigest()[:10]
open(os.path.join(here,'..','sw.js'),'w',encoding='utf-8').write(r('sw.js').replace('@@VERSION@@',ver))
print('app/index.html and landing index.html rebuilt', 'with accounts' if cfg.get('supabaseUrl') else '(accounts not configured)')
