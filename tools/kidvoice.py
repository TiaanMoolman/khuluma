"""Khuluma child voices (girl, boy): ready-made recordings of every English board word.

The app plays /voice/<VERSION>/<girl|boy>/<slug>.mp3 for each word (or a whole phrase when there is one)
and falls back to the device voice for anything that has no recording. Nothing runs at speaking time:
no AI, no paid service, and it works offline once a word has been played (the service worker keeps them).

Voices are made with Kokoro (Apache 2.0, https://github.com/thewh1teagle/kokoro-onnx), blending adult
voices and raising the pitch and formants together so they sound younger:
  boy  = af_heart 0.6 + af_sky 0.4, raised x1.20 (the voice of Benjamin in the website/Instagram videos)
  girl = the boy recordings raised a further x1.08 (lighter and higher; made from them so both say words the same way)

Steps after adding English vocabulary:
  1. python3 src/build.py
  2. python3 tools/kidvoice.py collect      (needs playwright; writes tools/kidtexts.json from the built app)
  3. python3 tools/kidvoice.py make         (needs: pip install kokoro-onnx soundfile; model files in tools/.kokoro/;
                                             only makes recordings that are missing)
  4. python3 tools/kidvoice.py manifest     (writes src/voices.js) then python3 src/build.py
If the voices themselves change, raise VERSION so devices fetch the new files (they are cached for a year).
"""
import json, os, re, subprocess, sys

VERSION = 'v1'
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'voice', VERSION)
TEXTS = os.path.join(ROOT, 'tools', 'kidtexts.json')
VOICES = {'boy': ({'af_heart': 0.6, 'af_sky': 0.4}, 1.20)}
GIRL = 1.08   # girl = boy recording raised by this much

def norm(t): return re.sub(r'\s+', ' ', re.sub(r"[^a-z0-9' ]+", ' ', t.lower().replace('’', "'").replace('‘', "'"))).strip()
def slug(t): return re.sub(r'[^a-z0-9_]+', '-', norm(t).replace("'", '_')).strip('-')   # must match kidSlug() in app.js

def collect():
    import asyncio
    from playwright.async_api import async_playwright
    js = r"""(()=>{ const K=window.__khuluma, its=Object.values(K.ITEMS).filter(it=>it&&it.w); const P=new Set(), W=new Set();
      const add=t=>{ if(t) W.add(String(t)); };
      its.forEach(it=>{ try{ const w=K.plainW(it,'en',false); P.add(w); add(w); (K.wordForms(it)||[]).forEach(add); }catch(e){} });
      const find=w=>its.find(it=>{ try{ return K.plainW(it,'en',false).toLowerCase()===w; }catch(e){ return false; } });
      const subs=['I','you','he','she','we','they','it'].map(find).filter(Boolean), helpers=['want','like','need','can','not','will','do','have','go'].map(find).filter(Boolean);
      const verbs=its.filter(it=>it.c==='v'||it.c==='a'||it.pos==='v'); const comp=l=>{ try{ add(K.compose(l,'en',true)); }catch(e){} };
      subs.forEach(s=>{ verbs.forEach(v=>comp([s,v])); helpers.forEach(h=>verbs.slice(0,400).forEach(v=>comp([s,h,v]))); });
      return [[...P],[...W]]; })()"""
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', '8769'], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    async def run():
        async with async_playwright() as p:
            b = await p.chromium.launch(); pg = await b.new_page()
            await pg.route('**/*', lambda r: r.abort() if not r.request.url.startswith('http://localhost') else r.continue_())
            await pg.goto('http://localhost:8769/app/'); await pg.wait_for_timeout(1500)
            r = await pg.evaluate(js); await b.close(); return r
    try:
        import time; time.sleep(1); ph, wl = asyncio.run(run())
    finally: srv.kill()
    words, phrases = set(), set()
    for t in wl + ph: words.update(norm(t).split())
    for t in ph:
        n = norm(t)
        if ' ' in n: phrases.add(n)
    json.dump({'phrases': sorted(phrases), 'words': sorted(words)}, open(TEXTS, 'w'), indent=0)
    print(len(words), 'words,', len(phrases), 'phrases')

def make(only=None):
    import soundfile as sf
    from kokoro_onnx import Kokoro
    d = os.path.join(ROOT, 'tools', '.kokoro')
    k = Kokoro(os.path.join(d, 'kokoro-v1.0.onnx'), os.path.join(d, 'voices-v1.0.bin'))
    D = json.load(open(TEXTS)); texts = D['phrases'] + D['words']
    for who, (mix, pitch) in VOICES.items():
        if only and who != only: continue
        os.makedirs(os.path.join(OUT, who), exist_ok=True)
        style = sum(k.get_voice_style(n) * w for n, w in mix.items())
        for t in texts:
            out = os.path.join(OUT, who, slug(t) + '.mp3')
            if os.path.exists(out): continue
            say = re.sub(r"\bi\b", 'I', t); say = say[:1].upper() + say[1:] + '.'
            a, sr = k.create(say, voice=style, speed=1.0, lang='en-us'); sf.write('/tmp/kv.wav', a, sr)
            af = (f'asetrate={int(sr * pitch)},aresample=24000,atempo={1 / pitch:.4f},highpass=f=90,'
                  'silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse,'
                  'acompressor=threshold=-18dB:ratio=3,volume=5dB,alimiter=limit=0.9,apad=pad_dur=0.04')
            subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', '/tmp/kv.wav', '-af', af, '-ac', '1', '-c:a', 'libmp3lame', '-b:a', '48k', out + '.tmp.mp3'])
            if os.path.exists(out + '.tmp.mp3'): os.replace(out + '.tmp.mp3', out)
    os.makedirs(os.path.join(OUT, 'girl'), exist_ok=True)
    for f in os.listdir(os.path.join(OUT, 'boy')):
        g = os.path.join(OUT, 'girl', f)
        if not f.endswith('.mp3') or '.tmp.' in f or os.path.exists(g): continue
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', os.path.join(OUT, 'boy', f), '-af',
                        f'asetrate={int(24000 * GIRL)},aresample=24000,atempo={1 / GIRL:.4f},highpass=f=100,alimiter=limit=0.9',
                        '-ac', '1', '-c:a', 'libmp3lame', '-b:a', '48k', g])

def manifest():
    parts = []
    for who in ('girl', 'boy'):
        names = sorted(f[:-4] for f in os.listdir(os.path.join(OUT, who)) if f.endswith('.mp3') and '.tmp.' not in f)
        parts.append(f'{who}:new Set("{"|".join(names)}".split("|"))')
        print(who, len(names))
    js = ('// Khuluma child voices: which words have a recording (made by tools/kidvoice.py manifest; do not edit by hand)\n'
          f'const KIDV={{v:"{VERSION}",' + ','.join(parts) + '};\n')
    open(os.path.join(ROOT, 'src', 'voices.js'), 'w').write(js)

if __name__ == '__main__':
    cmd = sys.argv[1] if len(sys.argv) > 1 else ''
    {'collect': collect, 'make': lambda: make(sys.argv[2] if len(sys.argv) > 2 else None), 'manifest': manifest}.get(cmd, lambda: print(__doc__))()
