"""Khuluma regression tests for the communication path.
Run:  python3 src/build.py && python3 tests/regression.py
Needs: pip install playwright && python3 -m playwright install chromium
Tests the built app offline from a local server, with accounts switched off, so no real data is touched."""
import asyncio, subprocess, sys, os, time, json
from playwright.async_api import async_playwright

ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORT=8765
BASE=f'http://localhost:{PORT}'
# speech is recorded instead of spoken, so tests can check what the child "said"
STUB="""window.__said=[]; Object.defineProperty(window,"speechSynthesis",{configurable:true,value:{speak:u=>{__said.push(u.text); setTimeout(()=>u.onend&&u.onend(),5)},cancel(){},getVoices:()=>[{name:'Test',lang:'en-ZA',localService:true,default:true}],addEventListener(){},onvoiceschanged:null,speaking:false,pending:false}});
window.SpeechSynthesisUtterance=function(t){this.text=t};"""
results=[]
def check(name,ok,detail=''):
    results.append((name,ok,detail)); print(('PASS ' if ok else 'FAIL ')+name+(' – '+detail if detail and not ok else ''))

async def page(b,settings,path='/app/'):
    ctx=await b.new_context(viewport={'width':1180,'height':820})
    await ctx.add_init_script(STUB+f"localStorage.setItem('khuluma.v1',JSON.stringify({json.dumps(settings)})); localStorage.setItem('khuluma.recv','2'); localStorage.setItem('khuluma.cloud.local','true');")
    pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
    await pg.goto(BASE+path); await pg.wait_for_timeout(900); return ctx,pg,errs

async def main():
    srv=subprocess.Popen([sys.executable,'-m','http.server',str(PORT)],cwd=ROOT,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1)
    try:
      async with async_playwright() as p:
        b=await p.chromium.launch()
        # 1. touch: a tile adds its word to the message and speaks it
        ctx,pg,errs=await page(b,{'mode':'touch','layout':'core','grid':'8x6'})
        n=await pg.locator('#grid .tile.dwell').count(); check('board shows 48 buttons',n>=48,str(n))
        t=pg.locator('#grid .tile.dwell').nth(9); await t.click(); await pg.wait_for_timeout(300)
        said=await pg.evaluate('__said'); msg=await pg.inner_text('#msgbar')
        check('touch: tile speaks',len(said)>0,str(said)); check('touch: word goes to the message',len(msg.strip())>0)
        await pg.click('[data-act="speak"]'); await pg.wait_for_timeout(200); check('Speak reads the message',len(await pg.evaluate('__said'))>len(said))
        check('no script errors (touch)',not errs,'; '.join(errs)); await ctx.close()
        # 2. switch scanning: Space selects rows then items
        ctx,pg,errs=await page(b,{'mode':'scan','scan':400,'layout':'core','grid':'4x3','audScan':'items'})
        await pg.wait_for_timeout(500); await pg.keyboard.press('Space'); await pg.wait_for_timeout(900); await pg.keyboard.press('Space'); await pg.wait_for_timeout(400)
        said=await pg.evaluate('__said'); check('switch scanning selects a word',len(said)>0,str(said))
        check('auditory scanning names options',len(said)>=2,str(said)); check('no script errors (scan)',not errs,'; '.join(errs)); await ctx.close()
        # 3. dwell: resting the pointer selects
        ctx,pg,errs=await page(b,{'mode':'dwell','dwell':500,'layout':'core','grid':'4x3'})
        bb=await pg.locator('#grid .tile.dwell').nth(1).bounding_box(); await pg.mouse.move(bb['x']+bb['width']/2,bb['y']+bb['height']/2,steps=4); await pg.wait_for_timeout(1500)
        check('dwell selects a word',len(await pg.evaluate('__said'))>0); check('no script errors (dwell)',not errs,'; '.join(errs)); await ctx.close()
        # 4. motor planning: a word keeps its place when the page is reloaded
        ctx,pg,errs=await page(b,{'mode':'touch','layout':'core','grid':'8x6'})
        a=await pg.eval_on_selector_all('#grid .tile.dwell','els=>els.map(e=>e.dataset.id)'); await pg.reload(); await pg.wait_for_timeout(800)
        c=await pg.eval_on_selector_all('#grid .tile.dwell','els=>els.map(e=>e.dataset.id)'); check('word positions stable across reloads',a==c); await ctx.close()
        # 5. lapsed plan: emergency and self-advocacy words stay reachable
        ctx,pg,errs=await page(b,{'mode':'touch','layout':'core'})
        await pg.evaluate("window.__khulumaApp.setLock(true)"); await pg.wait_for_timeout(300)
        words=await pg.eval_on_selector_all('#grid .tile .lbl','els=>els.map(e=>e.textContent.toLowerCase())')
        need=['help','stop','it hurts','don’t touch me','i need a break','i don’t understand']
        miss=[w for w in need if not any(w.replace('’',"'") in x.replace('’',"'") for x in words)]
        check('lapsed board keeps emergency words',not miss,'missing '+', '.join(miss)); await ctx.close()
        # 7. motor planning: with "words stay in place" a word keeps its exact cell as the board grows
        pos={}
        for g in ['4x3','5x4','8x6']:
            ctx,pg,errs=await page(b,{'mode':'touch','layout':'core','grow':'fixed','finalGrid':'8x6','grid':g,'words':'core'})
            ids=await pg.eval_on_selector_all('#grid > *','els=>els.map(e=>e.dataset.id||null)'); pos[g]=ids
            check(f'grow in place: {g} uses the full 48-cell grid',len(ids)==48,str(len(ids))); await ctx.close()
        small=[(i,k) for i,k in enumerate(pos['4x3']) if k]
        check('grow in place: 12 words shown at 12',len(small)==12,str(len(small)))
        check('grow in place: every word keeps its cell from 12 to 20 to 48',all(pos['5x4'][i]==k and pos['8x6'][i]==k for i,k in small))
        # 8. existing boards (saved before this option) keep resizing, so nothing moves without the therapist choosing it
        ctx,pg,errs=await page(b,{'mode':'touch','layout':'core','grid':'4x3','words':'core'})
        check('old boards keep resizing (12 cells)',await pg.locator('#grid > *').count()==12); await ctx.close()
        # 9. two-switch step scanning: Space moves, Enter selects
        ctx,pg,errs=await page(b,{'mode':'scan','scanMode':'step','layout':'core','grid':'4x3','grow':'classic'})
        await pg.wait_for_timeout(1200); first=await pg.evaluate("document.querySelector('.scan-grp')&&document.querySelector('.scan-grp').dataset.id")
        await pg.wait_for_timeout(1500); still=await pg.evaluate("document.querySelector('.scan-grp')&&document.querySelector('.scan-grp').dataset.id")
        check('step scanning does not move by itself',first==still,f'{first} {still}')
        await pg.keyboard.press('Space'); await pg.wait_for_timeout(200); moved=await pg.evaluate("document.querySelector('.scan-grp')&&document.querySelector('.scan-grp').dataset.id")
        check('step scanning: move switch moves the light',moved!=first)
        await pg.keyboard.press('Enter'); await pg.wait_for_timeout(200); await pg.keyboard.press('Enter'); await pg.wait_for_timeout(300)
        check('step scanning: select switch selects',len(await pg.evaluate('__said'))>0); await ctx.close()
        # 10. touch: a too-short touch is ignored when "hold before it counts" is on
        ctx,pg,errs=await page(b,{'mode':'touch','layout':'core','grid':'4x3','holdMs':600,'grow':'classic'})
        bb=await pg.locator('#grid .tile.dwell').nth(1).bounding_box(); x,y=bb['x']+bb['width']/2,bb['y']+bb['height']/2
        await pg.mouse.move(x,y); await pg.mouse.down(); await pg.mouse.up(); await pg.wait_for_timeout(200)
        check('quick accidental touch ignored',len([t for t in await pg.evaluate('__said') if t.strip()])==0)
        await pg.mouse.down(); await pg.wait_for_timeout(750); await pg.mouse.up(); await pg.wait_for_timeout(200)
        check('held touch selects',len(await pg.evaluate('__said'))>0); check('no script errors (touch options)',not errs,'; '.join(errs)); await ctx.close()
        # 11. board history: a copy exists and restoring brings back the old size
        ctx,pg,errs=await page(b,{'mode':'touch','layout':'core','grid':'4x3','grow':'classic'})
        await pg.evaluate("window.__khulumaApp&&0"); n=await pg.evaluate("JSON.parse(localStorage.getItem('khuluma.versions.local')||'[]').length")
        check('board history keeps a start-of-day copy',n>=1,str(n)); await ctx.close()
        # 12. Record our language: a recording and a spelling fix are kept for that language
        b2=await p.chromium.launch(args=['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream'])
        ctx=await b2.new_context(viewport={'width':1180,'height':860},permissions=['microphone'])
        await ctx.add_init_script(STUB+"localStorage.setItem('khuluma.v1',JSON.stringify({mode:'touch',layout:'core',grid:'4x3',words:'core',lang2:'zu',grow:'classic'})); localStorage.setItem('khuluma.recv','2'); localStorage.setItem('khuluma.cloud.local','true');")
        pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e))); await pg.goto(BASE+'/app/'); await pg.wait_for_timeout(900)
        await pg.evaluate("document.querySelector('#openRecLang').click()"); await pg.wait_for_timeout(400)
        await pg.fill('#rlWord','Mina-test'); await pg.click('#rlRec'); await pg.wait_for_timeout(1500); await pg.click('#rlRec'); await pg.wait_for_timeout(900)
        await pg.click('#rlKeep'); await pg.wait_for_timeout(400)
        o=await pg.evaluate("JSON.parse(localStorage.getItem('khuluma.ov')||'{}')")
        rec=[k for k,v in o.items() if (v.get('audioL') or {}).get('zu')]; lab=[k for k,v in o.items() if (v.get('labelL') or {}).get('zu')=='Mina-test']
        check('guided recording saved for isiZulu',len(rec)==1,str(o)); check('spelling fix saved for isiZulu',len(lab)==1,str(o)); check('no script errors (recording)',not errs,'; '.join(errs))
        await b2.close()
        # 13. goals: a goal and an observation are saved and shown
        ctx,pg,errs=await page(b,{'mode':'touch','layout':'core'})
        await pg.evaluate("window.__khulumaApp.openSettings('goals')"); await pg.wait_for_timeout(500)
        await pg.click('#glNew'); await pg.click('[data-tpl="0"]'); await pg.click('#glSave'); await pg.wait_for_timeout(500)
        await pg.click('[data-globs]'); await pg.click('.gl-obs [data-lv="3"]'); await pg.click('#glObsSave'); await pg.wait_for_timeout(500)
        d=await pg.evaluate("JSON.parse(localStorage.getItem('khuluma.goals.local')||'{}')")
        check('goal saved',len(d.get('goals',[]))==1,str(d)); check('observation saved',len(d.get('obs',[]))==1 and d['obs'][0]['level']==3,str(d))
        check('goal card shows the observation',await pg.locator('.gl-dots i').count()==1); check('no script errors (goals)',not errs,'; '.join(errs)); await ctx.close()
        # 14. full AAC assessment: draft recommendations, save, and turn into goals
        ctx,pg,errs=await page(b,{'mode':'touch','layout':'core'})
        await pg.evaluate("window.__khulumaApp.openSettings('assess')"); await pg.wait_for_timeout(600); await pg.click('#asFullGo'); await pg.wait_for_timeout(500)
        await pg.click('input[name="aa_arm"][value="0"]'); await pg.click('#aaDraft'); await pg.wait_for_timeout(200)
        recs=await pg.eval_on_selector_all('#aaRecs textarea','els=>els.filter(e=>e.value.trim()).length'); check('assessment drafts all recommendations',recs==9,str(recs))
        await pg.click('#aaSave'); await pg.wait_for_timeout(400); saved=await pg.evaluate("JSON.parse(localStorage.getItem('khuluma.assess.local')||'[]').filter(r=>r.domain==='aac').length")
        check('assessment saved',saved==1,str(saved)); await pg.click('#aaGoals'); await pg.wait_for_timeout(500)
        g=await pg.evaluate("(JSON.parse(localStorage.getItem('khuluma.goals.local')||'{}').goals||[]).length"); check('first goals created from the assessment',g>=1,str(g))
        check('no script errors (AAC assessment)',not errs,'; '.join(errs)); await ctx.close()
        # 15. Academy: a lesson can be recommended and marked done
        ctx,pg,errs=await page(b,{'mode':'touch','layout':'core'})
        await pg.evaluate("document.querySelector('#openAcad').click()"); await pg.wait_for_timeout(300)
        n=await pg.locator('.ac-item').count(); check('Academy lists lessons',n>=15,str(n))
        await pg.click('[data-acl="model"]'); await pg.click('#acAssign'); await pg.click('#acDone'); await pg.wait_for_timeout(300)
        st=await pg.evaluate("JSON.parse(localStorage.getItem('khuluma.v1')).academy")
        check('Academy: recommended and done saved with the board',st and 'model' in st['assigned'] and any(d['id']=='model' for d in st['done']),str(st))
        check('no script errors (Academy)',not errs,'; '.join(errs)); await ctx.close()
        # 16. find a word: shows where it lives and highlights it
        ctx,pg,errs=await page(b,{'mode':'touch','layout':'core'})
        await pg.click('[data-act="find"]'); await pg.fill('#findQ','juice'); await pg.wait_for_timeout(200)
        check('find a word lists juice with its path','Drinks' in await pg.locator('#findRes').inner_text())
        await pg.locator('[data-fgo]').first.click(); await pg.wait_for_timeout(400)
        check('find a word highlights the button',await pg.evaluate("(document.querySelector('.found')||{}).dataset?.id")=='drinks:juice')
        # 17. My messages: say again and save as a favourite
        await pg.evaluate("window.__khuluma.go('core')"); await pg.wait_for_timeout(200)
        for k in ['core:i','core:want','core:more']: await pg.locator(f'#grid [data-id="{k}"]').first.click()
        await pg.locator('#msgbar .ctl.speak').click(); await pg.locator('#msgbar [data-act="clear"]').click()
        await pg.click('[data-act="go"][data-id="history"]'); await pg.wait_for_timeout(200); await pg.locator('#grid .hist').first.click(); await pg.wait_for_timeout(200)
        check('recent message can be said again','want' in await pg.locator('#msg').inner_text())
        await pg.locator('#grid .hist-save').click(); await pg.wait_for_timeout(200)
        fav=await pg.evaluate("JSON.parse(localStorage.getItem('khuluma.custom')).filter(c=>c.group==='saved').length")
        check('favourite saved as a personal sentence',fav==1,str(fav)); check('no script errors (find, messages)',not errs,'; '.join(errs)); await ctx.close()
        # 18. word forms and My news
        ctx,pg,errs=await page(b,{'mode':'touch','layout':'core'})
        await pg.evaluate("window.__khuluma.go('list:actions')"); await pg.wait_for_timeout(200); await pg.locator('#grid [data-id="actions:run"]').first.click(); await pg.wait_for_timeout(150)
        f=await pg.eval_on_selector_all('#next .nx-form','e=>e.map(x=>x.dataset.id)'); check('word forms offered after a verb',f==['ran','running','runs'],str(f))
        await pg.locator('#next [data-id="ran"]').click(); await pg.wait_for_timeout(150); check('choosing a form replaces the word','ran' in await pg.locator('#msg').inner_text())
        await pg.evaluate("window.__khulumaApp.openSettings('quick')"); await pg.wait_for_timeout(200); await pg.click('#newsAdd'); await pg.fill('#edLabel','We baked a cake'); await pg.click('#edSave'); await pg.wait_for_timeout(200)
        await pg.evaluate("document.querySelector('#settings').hidden=true; window.__khuluma.go('news')"); await pg.wait_for_timeout(300)
        check('news appears on My news with talk buttons',await pg.locator('#grid .newsy').count()==1 and await pg.locator('#grid [data-id^="talk:"]').count()>=10)
        check('no script errors (forms, news)',not errs,'; '.join(errs)); await ctx.close()
        # 19. letters & reading: letter sounds, spelling game, reading talk
        ctx,pg,errs=await page(b,{'mode':'touch','layout':'core'})
        await pg.evaluate("window.__khuluma.go('letters')"); await pg.wait_for_timeout(200)
        check('26 letter buttons',await pg.locator('#grid .abc').count()==26)
        await pg.evaluate("window.__khuluma.go('spell')"); await pg.wait_for_timeout(200)
        w=await pg.evaluate("window.__khuluma.spellWord")
        for ch in w:
            await pg.locator(f'#grid .spell-opt[data-id="{ch}"]').first.click(); await pg.wait_for_timeout(120)
        check('Spell it: the word can be spelled letter by letter',await pg.locator('.slots i.on').count()==len(w),w)
        await pg.evaluate("window.__khuluma.go('reading')"); await pg.wait_for_timeout(200)
        check('Read together talk buttons',await pg.locator('#grid [data-id^="read:"]').count()==15)
        check('no script errors (literacy)',not errs,'; '.join(errs)); await ctx.close()
        # 20. My day and language growth
        ctx,pg,errs=await page(b,{'mode':'touch','layout':'core'})
        await pg.evaluate("window.__khuluma.go('schedule')"); await pg.wait_for_timeout(200)
        await pg.locator('#grid .sch-next').click(); await pg.wait_for_timeout(200)
        check('My day moves to the next step','Breakfast' in await pg.locator('#grid .sch-now').inner_text())
        await pg.locator('#grid [data-id="firstthen"]').click(); await pg.wait_for_timeout(200); check('First / Then shows two steps',await pg.locator('#grid .ft').count()==2)
        await pg.evaluate("window.__khuluma.go('core')"); await pg.wait_for_timeout(200)
        for k in ['core:i','core:want','core:more']: await pg.locator(f'#grid [data-id="{k}"]').first.click()
        await pg.locator('#msgbar .ctl.speak').click(); await pg.wait_for_timeout(200)
        await pg.evaluate("window.__khulumaApp.openSettings('insights')"); await pg.wait_for_timeout(300)
        g=await pg.locator('#langGrowth .lg tbody td b').all_inner_texts()
        check('language growth counts different words and words per message',g[0].startswith('3') and g[2].startswith('3.0'),str(g))
        check('board map shows used buttons',await pg.locator('#boardMap .bm-c:not(.zero)').count()==3)
        check('no script errors (My day, growth)',not errs,'; '.join(errs)); await ctx.close()
        # 21. bigger vocabulary, teen look, approved review words applied
        ctx,pg,errs=await page(b,{'mode':'touch','layout':'core','teen':True})
        await pg.evaluate("window.__khuluma.go('library')"); await pg.wait_for_timeout(200)
        first=await pg.eval_on_selector_all('#grid .folder','e=>e.slice(0,4).map(x=>x.dataset.id)')
        check('teen: Teen talk first in the Library','list:teen' in first,str(first))
        n=await pg.evaluate("Object.keys(window.__khuluma.ITEMS).length"); check('vocabulary has over 1 000 words',n>1000,str(n))
        await pg.evaluate("localStorage.setItem('khuluma.lw.en',JSON.stringify({'core:want':'wish'})); window.__khulumaApp.applyLang()"); await pg.wait_for_timeout(200)
        await pg.evaluate("window.__khuluma.go('core')"); await pg.wait_for_timeout(200)
        check('approved review words show on the board','wish' in await pg.locator('#grid [data-id="core:want"]').inner_text())
        check('no script errors (vocabulary, teen)',not errs,'; '.join(errs)); await ctx.close()
        # 22. no repeat: same button ignored within the set time; Speak doesn't restart a message that is still playing
        ctx,pg,errs=await page(b,{'mode':'touch','layout':'core','guard':3000,'speakEach':True})
        await pg.evaluate("window.__khuluma.go('core')"); await pg.wait_for_timeout(200)
        t=pg.locator('#grid [data-id="core:more"]').first; await t.click(); await pg.wait_for_timeout(100); await t.click(); await pg.wait_for_timeout(100)
        check('no repeat: the same button twice adds it once',(await pg.locator('#msg').inner_text()).count('more')==1)
        await pg.evaluate("speechSynthesis.speaking=true")
        await pg.click('[data-act="speak"]'); await pg.wait_for_timeout(3200); n1=len(await pg.evaluate('__said'))
        await pg.click('[data-act="speak"]'); await pg.wait_for_timeout(150)
        check('no repeat: Speak does not restart a message still playing',len(await pg.evaluate('__said'))==n1)
        await pg.evaluate("speechSynthesis.speaking=false"); await pg.wait_for_timeout(3200); await pg.click('[data-act="speak"]'); await pg.wait_for_timeout(150)
        check('Speak works again once the message has finished',len(await pg.evaluate('__said'))>n1)
        check('no script errors (no repeat)',not errs,'; '.join(errs)); await ctx.close()
        # 23. speech activities: fixed layout, "horse says neigh" builds and is spoken; page name shows; folders keep the dwell ring
        ctx,pg,errs=await page(b,{'mode':'touch','layout':'core'})
        await pg.evaluate("window.__khuluma.go('acts')"); await pg.wait_for_timeout(200)
        check('activities: six activities listed',await pg.locator('#grid .folder').count()>=6)
        await pg.evaluate("window.__khuluma.go('act:sounds')"); await pg.wait_for_timeout(250)
        check('activities: animal sounds shows all 36 cells on one page',await pg.locator('#grid > *').count()==36)
        for k in ['act_sounds:horse','act_sounds:says','act_sounds:neigh']:
            await pg.locator(f'#grid [data-id="{k}"]').first.click(); await pg.wait_for_timeout(120)
        await pg.click('[data-act="speak"]'); await pg.wait_for_timeout(300)
        said=await pg.evaluate('__said'); check('activities: "horse says neigh" is spoken',any(x.lower()=='horse says neigh' for x in said),str(said[-3:]))
        check('page name shows in the Next label','Animal sounds' in await pg.locator('#next .nlabel').inner_text())
        await pg.evaluate("window.__khuluma.go('library')"); await pg.wait_for_timeout(200)
        op=await pg.evaluate("getComputedStyle(document.querySelector('#grid .tile.folder'),'::after').content")
        check('folders keep the gaze dwell ring',op=='""',op)
        check('no script errors (activities)',not errs,'; '.join(errs)); await ctx.close()
        # 24. activity sessions: guide opens by holding, session counts child words, gold targets, modelling and response levels, saves on the device, shows in the report
        ctx,pg,errs=await page(b,{'mode':'touch','layout':'core'})
        await pg.evaluate("window.__khuluma.go('act:sounds')"); await pg.wait_for_timeout(250)
        bb=await pg.locator('#guideNav').bounding_box(); await pg.mouse.move(bb['x']+8,bb['y']+8); await pg.mouse.down(); await pg.wait_for_timeout(1300); await pg.mouse.up(); await pg.wait_for_timeout(150)
        check('session: holding 🎓 opens the activity guide',await pg.locator('#actOv').is_visible())
        await pg.click('#agStart'); await pg.wait_for_timeout(250)
        check('session: target words get a gold ring',await pg.locator('#grid .tile.tgt').count()==4)
        for k in ['act_sounds:horse','act_sounds:says','act_sounds:neigh']:
            await pg.locator(f'#grid [data-id="{k}"]').first.click(); await pg.wait_for_timeout(120)
        await pg.click('#sesBar [data-lv="4"]'); await pg.click('#sesModel'); await pg.wait_for_timeout(150)
        await pg.locator('#grid [data-id="act_sounds:again"]').first.dispatch_event('pointerdown'); await pg.wait_for_timeout(150)
        check('session: modelling does not add to the child message','again' not in (await pg.locator('#msg').inner_text()).lower())
        await pg.click('#sesModel'); await pg.wait_for_timeout(150); await pg.click('#sesEnd'); await pg.wait_for_timeout(250)
        st=await pg.evaluate("JSON.parse(localStorage.getItem('khuluma.sessions')||'[]')")
        ok=len(st)==1 and st[0]['words']==3 and st[0]['tw']==1 and st[0]['models']==1 and st[0]['lv'][4]==1
        check('session: words, targets, modelling and answers are saved',ok,str(st))
        check('session: summary shown after ending',await pg.locator('#actOv .ag-done').is_visible())
        rep=await pg.evaluate("document.querySelector('#gearNav')&&1") 
        check('no script errors (sessions)',not errs,'; '.join(errs)); await ctx.close()
        # 25. bundled pictures: Fluent by default, Twemoji and device options, skin tone, emoji fallback when a file can't load
        ctx,pg,errs=await page(b,{'mode':'touch','layout':'core'})
        src=await pg.locator('#grid [data-id="core:i"] img.se').get_attribute('src')
        check('pictures: Fluent is the default',src is not None and '/sym/fl/' in src,str(src))
        await pg.wait_for_timeout(400)
        check('pictures: Fluent files load',await pg.evaluate("[...document.querySelectorAll('#grid img.se')].every(i=>i.complete&&i.naturalWidth>0)"))
        check('no script errors (Fluent)',not errs,'; '.join(errs)); await ctx.close()
        ctx,pg,errs=await page(b,{'mode':'touch','layout':'core','symbols':'twemoji','skin':4})
        src=await pg.locator('#grid [data-id="core:i"] img.se').get_attribute('src')
        check('pictures: Twemoji option with a skin tone',src is not None and '/sym/tw/' in src and '~4' in src,str(src))
        await pg.evaluate("""()=>{ const i=document.querySelector('#grid [data-id="core:want"] img.se'); i.src='../sym/fl/does-not-exist.svg'; }"""); await pg.wait_for_timeout(400)
        check('pictures: a missing file falls back to the emoji',await pg.locator('#grid [data-id="core:want"] img.se').count()==0 and len((await pg.locator('#grid [data-id="core:want"] .sym').inner_text()).strip())>0)
        await ctx.close()
        ctx,pg,errs=await page(b,{'mode':'touch','layout':'core','symbols':'device'})
        check('pictures: device emoji option shows no picture files',await pg.locator('#grid img.se').count()==0)
        check('no script errors (pictures)',not errs,'; '.join(errs)); await ctx.close()
        # 26. CVI: a board that starts in CVI mode opens without errors; high-contrast drawings in the highlight colour; existing CVI boards keep colour pictures
        ctx,pg,errs=await page(b,{'mode':'touch','layout':'core','cvi':True,'cviGrid':'3x2','cviPics':'hc'})
        check('CVI board opens without errors',not errs and await pg.locator('#grid .tile').count()>0,'; '.join(errs))
        await pg.wait_for_timeout(400)
        n=await pg.locator('#grid .sehc').count(); ok=await pg.evaluate("[...document.querySelectorAll('img.hcp')].every(i=>i.complete&&i.naturalWidth>0)")
        check('CVI: high-contrast drawings shown and loaded',n>0 and ok,str(n))
        check('CVI: drawings use the highlight colour',await pg.evaluate("getComputedStyle(document.querySelector('.sehc')).backgroundColor")=='rgb(255, 212, 0)')
        await ctx.close()
        ctx,pg,errs=await page(b,{'mode':'touch','layout':'core','cvi':True,'cviGrid':'3x2'})
        check('CVI: an existing CVI board keeps its colour pictures',await pg.locator('#grid .sehc').count()==0 and not errs,'; '.join(errs)); await ctx.close()
        # 27. hovering with a mouse on a touch board says nothing, even with "say when looked at" on; eye-gaze boards still say it
        ctx,pg,errs=await page(b,{'mode':'touch','layout':'core','lookSpeak':True})
        await pg.evaluate("window.__said=[]"); await pg.hover('#grid [data-id="core:i"]'); await pg.wait_for_timeout(600)
        check('hover on a touch board says nothing',len([x for x in await pg.evaluate('__said') if x.strip()])==0,str(await pg.evaluate('__said'))); await ctx.close()
        ctx,pg,errs=await page(b,{'mode':'dwell','dwell':5000,'layout':'core','lookSpeak':True})
        await pg.evaluate("window.__said=[]"); await pg.hover('#grid [data-id="core:i"]'); await pg.wait_for_timeout(700)
        check('looking on an eye-gaze board says the word',any(x.strip().lower() in ('i','eye') for x in await pg.evaluate('__said')),str(await pg.evaluate('__said'))); await ctx.close()
        # 28. pictures have an outline for contrast; "White behind pictures" setting adds a white square
        ctx,pg,errs=await page(b,{'mode':'touch','layout':'core'})
        f=await pg.evaluate("getComputedStyle(document.querySelector('#grid .tile img.se')).filter")
        check('pictures have a contrast outline','drop-shadow' in f,f)
        await pg.evaluate("window.__khulumaApp.openSettings('board')"); await pg.wait_for_timeout(300)
        await pg.evaluate("const c=document.querySelector('#plate'); c.checked=true; c.dispatchEvent(new Event('change'))"); await pg.wait_for_timeout(200)
        await pg.evaluate("document.querySelector('#settings').hidden=true"); await pg.wait_for_timeout(100)
        bg=await pg.evaluate("getComputedStyle(document.querySelector('#grid .tile:not(.folder) .pic .sym')).backgroundColor")
        check('White behind pictures shows a white square',bg=='rgb(255, 255, 255)',bg)
        check('no script errors (picture contrast)',not errs,'; '.join(errs)); await ctx.close()
        # 29. communication book: chosen sections build a numbered book with contents, tabs and bundled pictures
        ctx,pg,errs=await page(b,{'mode':'touch','layout':'core','passport':{'name':'Test','yes':[0],'no':[1]}})
        await pg.evaluate("document.querySelector('#openPrint').click()"); await pg.wait_for_timeout(300)
        await pg.evaluate("document.querySelector('#prKind [data-k=book]').click()"); await pg.wait_for_timeout(800)
        n=await pg.locator('#prPrev .ppage').count()
        check('book: default sections make a multi-page book',n>=15,str(n))
        check('book: cover and contents',await pg.locator('#prPrev .bk-cover').count()==1 and await pg.locator('#prPrev .bk-toc li').count()>=8)
        check('book: pages are numbered and tabbed',await pg.locator('#prPrev .ppage.bk .pf b').count()>=n-1 and await pg.locator('#prPrev .ptab').count()>=n-3)
        check('book: prints the bundled pictures',await pg.locator('#prPrev .pcell img.se').count()>50)
        await pg.evaluate("document.querySelector('[data-bks=topics]').click()"); await pg.wait_for_timeout(500)
        n2=await pg.locator('#prPrev .ppage').count(); check('book: unticking a section removes its pages',n2<n,f'{n} -> {n2}')
        st=await pg.evaluate("JSON.parse(localStorage.getItem('khuluma.book')||'{}')"); check('book: choices are remembered','topics' not in st.get('on',['topics']),str(st))
        check('no script errors (book)',not errs,'; '.join(errs)); await ctx.close()
        # 30. looks: Notebook by default, Device on request, not in CVI; words light up while the message is spoken
        ctx,pg,errs=await page(b,{'mode':'touch','layout':'core'})
        check('look: Device is the default',await pg.evaluate("document.querySelector('#app').classList.contains('look-device')"))
        await pg.evaluate("()=>{ speechSynthesis.speak=u=>{ __said.push(u.text); setTimeout(()=>u.onstart&&u.onstart(),5); setTimeout(()=>u.onend&&u.onend(),250); }; }")
        await pg.evaluate("""()=>{ window.__lit=0; new MutationObserver(()=>{ if(document.querySelector('#msg .chip.lit')) window.__lit++; }).observe(document.querySelector('#msg'),{subtree:true,attributes:true,attributeFilter:['class']}); }""")
        for k in ['core:i','core:want','core:more']: await pg.locator(f'#grid [data-id="{k}"]').first.click()
        await pg.locator('#msgbar .ctl.speak').click(); await pg.wait_for_timeout(500)
        check('words light up while the message is spoken',await pg.evaluate('window.__lit')>0)
        check('the highlight clears when speaking ends',await pg.locator('#msg .chip.lit').count()==0)
        check('no script errors (looks)',not errs,'; '.join(errs)); await ctx.close()
        ctx,pg,errs=await page(b,{'mode':'touch','layout':'core','look':'notebook','lookSet':True})
        check('look: a chosen Notebook look is kept',await pg.evaluate("document.querySelector('#app').classList.contains('look-notebook')")); await ctx.close()
        ctx,pg,errs=await page(b,{'mode':'touch','layout':'core'})
        bg=await pg.evaluate("getComputedStyle(document.querySelector('#app')).backgroundColor")
        check('look: Device has the dark frame',bg=='rgb(23, 34, 30)',bg); await ctx.close()
        ctx,pg,errs=await page(b,{'mode':'touch','layout':'core','look':'device','cvi':True,'cviGrid':'3x2'})
        bg=await pg.evaluate("getComputedStyle(document.querySelector('#grid .tile')).backgroundColor")
        check('look: CVI keeps its own black buttons',bg in ('rgb(0, 0, 0)','rgba(0, 0, 0, 0)'),bg); await ctx.close()
        # 31. numbers: a Numbers button in the menu, numerals as pictures, digits on the keyboard
        ctx,pg,errs=await page(b,{'mode':'touch','layout':'core'})
        await pg.locator('#nav [data-id="list:numbers"]').click(); await pg.wait_for_timeout(300)
        check('numbers: menu opens the Numbers page with 0 to 100',await pg.locator('#grid [data-id="numbers:hundred"] b.numg').count()==1 and await pg.locator('#grid [data-id="numbers:zero"]').count()==1)
        await pg.evaluate("window.__said=[]"); await pg.locator('#grid [data-id="numbers:twelve"]').first.click(); await pg.wait_for_timeout(300)
        check('numbers: twelve is said',any('twelve' in x for x in await pg.evaluate('__said')),str(await pg.evaluate('__said')))
        await pg.evaluate("window.__khuluma.go('keyboard')"); await pg.wait_for_timeout(300)
        check('numbers: keyboard has a row of digits',await pg.locator('#kbd .key[data-id="7"]').count()==1)
        for ch in 'ball': await pg.locator(f'#kbd .key[data-id="{ch}"]').click(); await pg.wait_for_timeout(300)
        check('keyboard: double letters can be typed (ball)','ball' in (await pg.locator('#kbd .typed').inner_text()),await pg.locator('#kbd .typed').inner_text())
        check('no script errors (numbers)',not errs,'; '.join(errs)); await ctx.close()
        # 6. offline: the app opens with no internet after one visit
        ctx,pg,errs=await page(b,{'mode':'touch','layout':'core'})
        await pg.evaluate("navigator.serviceWorker&&navigator.serviceWorker.ready"); await pg.reload(); await pg.wait_for_timeout(1200)
        await ctx.set_offline(True); await pg.reload(); await pg.wait_for_timeout(1500)
        check('opens offline',await pg.locator('#grid .tile').count()>0); await ctx.close()
        await b.close()
    finally:
        srv.terminate()
    bad=[r for r in results if not r[1]]
    print(f'\n{len(results)-len(bad)} of {len(results)} passed'); sys.exit(1 if bad else 0)
asyncio.run(main())
