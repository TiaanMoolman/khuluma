// ===== Khuluma board =====
const $=s=>document.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const UI={speak:['Speak','Praat'],del:['Delete','Vee uit'],clear:['Clear','Maak skoon'],share:['Copy','Kopieer'],language:['Language','Taal'],
  rest:['Rest my eyes','Rus my oë'],resume:['Start again','Begin weer'],attn:['Come here','Kom hier'],goback:['Back','Terug'],
  core:['Core words','Kernwoorde'],numbers:['Numbers','Getalle'],quick:['QuickFires','Vinnig'],topics:['Topics','Onderwerpe'],keyboard:['Keyboard','Sleutelbord'],
  pain:['Where it hurts','Waar dit seer is'],yesno:['Yes / No','Ja / Nee'],scenes:['Scenes','Tonele'],personal:['Personal','Persoonlik'],hold:['Hold for settings','Hou vir instellings'],
  library:['Library','Biblioteek'],control:['Control','Beheer'],history:['My messages','My boodskappe'],news:['My news','My nuus'],find:['Find a word','Soek ’n woord'],back:['My back','My rug'],pick:['Look at where it hurts','Kyk waar dit seer is'],space:['space','spasie'],addword:['Add word','Voeg by']};
const ATTN=['Come here, please.','Kom asseblief hier.'];
const SAMPLE=['Hello. I want water, please.','Hallo. Ek wil asseblief water hê.'];

// visual scenes: x%, y%, emoji, English, Afrikaans, class
const SC=(id,e,n,rows)=>({id,e,n,hot:P(rows).map(r=>({x:+r[0],y:+r[1],e:r[2],w:[r[3],r[4]],c:r[5]}))});
const SCENES=[
 SC('kitchen','🍳',['Kitchen','Kombuis'],`
16|28|😋|I’m hungry|Ek is honger|d
40|26|🥤|I’m thirsty|Ek is dors|d
64|26|🧊|fridge|yskas|n
86|30|🍎|apple|appel|n
16|72|🍞|bread|brood|n
40|72|🥛|milk|melk|n
64|72|💧|water|water|n
86|74|🍚|pap|pap|n`),
 SC('bath','🛁',['Bath time','Badtyd'],`
18|28|🛁|bath|bad|n
42|26|🫧|bubbles|borrels|n
66|28|🦆|duck|eendjie|n
86|46|🏁|All done|Klaar|d
18|72|🧼|soap|seep|n
42|74|🥵|Too hot|Te warm|d
66|74|🥶|Too cold|Te koud|d`),
 SC('bed','🌙',['Bedtime','Slaaptyd'],`
18|28|🛏️|bed|bed|n
42|26|📖|Read me a story|Lees vir my ’n storie|v
66|28|🧸|teddy|teddie|n
86|46|😴|I’m sleepy|Ek is vaak|d
18|72|💡|Light off|Lig af|v
42|74|🎵|Sing to me|Sing vir my|v
66|74|🤗|Hold me|Hou my vas|v`),
 SC('park','🛝',['Park','Park'],`
16|26|🛝|slide|glyband|n
40|24|⚽|ball|bal|n
64|26|🌳|tree|boom|n
86|22|☀️|sun|son|n
16|74|🐕|dog|hond|n
40|74|🧒|friend|vriend|p
64|74|🤲|Push me|Stoot my|v
86|72|☝️|My turn|My beurt|s`)];

// body map
const PARTS={head:['Head','Kop'],chest:['Chest','Bors'],tummy:['Tummy','Maag'],back:['Back','Rug'],arm:['Arm','Arm'],hand:['Hand','Hand'],
  leg:['Leg','Been'],foot:['Foot','Voet'],body:['Body','Lyf']};
const SIDES={left:['left','linker'],right:['right','regter']};
const REG_DETAIL=[['head',null,[35,2,30,16]],['chest',null,[30,21,40,15]],['tummy',null,[30,36,40,15]],
  ['arm',1,[4,22,25,26]],['arm',2,[71,22,25,26]],['hand',1,[2,48.5,30,10]],['hand',2,[68,48.5,30,10]],
  ['leg',1,[30,52,20,34]],['leg',2,[50,52,20,34]],['foot',1,[20,86.5,30,11]],['foot',2,[50,86.5,30,11]]];
const REG_SIMPLE=[['head',null,[28,1,44,19]],['body',null,[28,21,44,31]],['arm',1,[1,21,27,40]],['arm',2,[72,21,27,40]],
  ['leg',1,[18,53,32,46]],['leg',2,[50,53,32,46]]];
const LEVELS=[
 {lbl:['No pain','Geen pyn'],say:['No pain.','Geen pyn nie.'],col:'--s0'},
 {lbl:['A little','Bietjie'],say:['It hurts a little.','Dit maak ’n bietjie seer.'],col:'--s1'},
 {lbl:['Some','Taamlik'],say:['It hurts.','Dit maak seer.'],col:'--s2'},
 {lbl:['A lot','Baie'],say:['It hurts a lot.','Dit maak baie seer.'],col:'--s3'},
 {lbl:['Worst pain','Ergste pyn'],say:['It is the worst pain.','Dis die ergste pyn.'],col:'--s4'},
 {lbl:['Tight / cramp','Styf / kramp'],say:['It feels tight.','Dit trek styf.'],col:'--fk-d',tight:true}];
// isiZulu, isiXhosa, Sesotho for the screens above (draft: check with first-language speakers)
ATTN.push('Ngicela uze lapha.','Nceda uze apha.','Ka kopo tloo mona.');
SAMPLE.push('Sawubona. Ngicela amanzi.','Molo. Nceda, ndifuna amanzi.','Dumela. Ka kopo, ke batla metsi.');
[['head','Ikhanda','Intloko','Hlooho'],['chest','Isifuba','Isifuba','Sefuba'],['tummy','Isisu','Isisu','Mpa'],['back','Umhlane','Umqolo','Mokokotlo'],
 ['arm','Ingalo','Ingalo','Letsoho'],['hand','Isandla','Isandla','Letsoho'],['leg','Umlenze','Umlenze','Leoto'],['foot','Unyawo','Unyawo','Leoto'],['body','Umzimba','Umzimba','Mmele']]
 .forEach(([k,...w])=>PARTS[k].push(...w));
SIDES.left.push('kwesobunxele','ekhohlo','le letshehadi'); SIDES.right.push('kwesokudla','ekunene','le letona');
[[['Akubuhlungu','Akubuhlungu','Ha ho bohloko'],['Akubuhlungu.','Akubuhlungu.','Ha ho bohloko.']],
 [['Kancane','Kancinci','Hanyane'],['Kubuhlungu kancane.','Kubuhlungu kancinci.','Ho bohloko hanyane.']],
 [['Kuphakathi','Kuphakathi','Ho bohloko'],['Kubuhlungu.','Kubuhlungu.','Ho bohloko.']],
 [['Kakhulu','Kakhulu','Haholo'],['Kubuhlungu kakhulu.','Kubuhlungu kakhulu.','Ho bohloko haholo.']],
 [['Kubuhlungu kakhulu','Kubuhlungu kakhulu','Bohloko bo boholo'],['Kubuhlungu kakhulu impela.','Kubuhlungu kakhulu kunene.','Ke bohloko bo boholo ka ho fetisisa.']],
 [['Kuqinile','Kuqinile','Ho tiile'],['Kuzwakala kuqinile.','Kuva kuqinile.','Ho a tiya.']]].forEach(([l,s],i)=>{ LEVELS[i].lbl.push(...l); LEVELS[i].say.push(...s); });
SCENES.forEach(s=>{ xfill(s.n); s.hot.forEach(h=>xfill(h.w)); });

// ---------- state & storage ----------
const GRID_IDS=GRIDS.map(g=>g[0]);
// any grid from 1 × 1 to 10 columns × 6 rows can be chosen; the presets are just shortcuts
const validGrid=g=>{ const m=/^(\d+)x(\d+)$/.exec(g||''); return !!m&&+m[1]>=1&&+m[1]<=10&&+m[2]>=1&&+m[2]<=6; };
const DEF={grow:'fixed',finalGrid:'8x6',touchAct:'release',holdMs:0,scanMode:'auto',scanFirst:0,scanLoops:2,swMove:' ',swSel:'Enter',profiles:[],audScan:'off',ynPos:'',mode:'ipad',dwell:1200,scan:1500,guard:700,grid:'8x6',lang:'en',lang2:'',showL2:false,labels:true,speakEach:true,hc:false,voice:'',rate:0.9,
  psize:'220',restBtn:true,skipWeak:false,partner:false,simpleBody:false,mirror:true,grammar:true,hs:'124',layout:'core',
  cvi:false,cviGrid:'2x1',cviColour:'#ffd400',sil:false,motion:'gentle',spotMs:3500,field:'centre',lookSpeak:false,suggest:true,forms:true,teen:false,tileSize:100,tileStyle:'classic',tint:'bright',symbols:'fluent',skin:0,cviPics:'hc',plate:false,look:'device',clickSound:false,vocab:'standard',words:'core',wordSize:100,bubble:false,bOut:8,bGap:5,bLight:false,bHide:false,cviFont:'nunito',cviText:110,gChoices:3,gTopic:'mix'};
const CVI_FONTS={nunito:'"Nunito","Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",system-ui,sans-serif',varela:'"Varela Round","Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",system-ui,sans-serif',andika:'"Andika","Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",system-ui,sans-serif',atkinson:'"Atkinson Hyperlegible","Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",system-ui,sans-serif'};
// Word bubbling: copies of the word stacked in rings. The gap ring (background colour) sits on top of the outline ring (highlight colour).
function bubbleShadow(gap,out,col,bg){
  const rings=(from,to,c)=>{ const parts=[]; for(let r=to;r>=from;r-=1.5){ const n=Math.max(8,Math.ceil(2*Math.PI*r/2)); for(let i=0;i<n;i++){ const a=2*Math.PI*i/n; parts.push(`${(Math.cos(a)*r).toFixed(1)}px ${(Math.sin(a)*r).toFixed(1)}px 0 ${c}`); } } return parts; };
  return [...(gap>0?rings(1,gap,bg):[]),...rings(Math.max(1,gap),gap+out,col)].join(',');
}
function applyCviText(el){ el.style.setProperty('--cvi-font',CVI_FONTS[settings.cviFont]||CVI_FONTS.nunito); el.style.setProperty('--cvi-scale',settings.cviText/100);
  el.classList.toggle('bubble',!!settings.bubble); el.classList.toggle('bubble-light',!!settings.bLight); el.classList.toggle('bubble-hide',!!(settings.bubble&&settings.bHide));
  if(settings.bubble){ el.style.setProperty('--bubble',bubbleShadow(settings.bGap,settings.bOut,settings.cviColour,settings.bLight?'#fff':'#000')); el.style.setProperty('--bpad',(settings.bGap+settings.bOut)+'px'); } }
const CVI_COLOURS=[['#ff2a2a','Red'],['#ffd400','Yellow'],['#ff8c00','Orange'],['#39e75f','Green'],['#2f8cff','Blue'],['#ff4fd8','Pink'],['#ffffff','White']];
const ls={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d;}catch(e){return d;}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}};
const firstRun=!ls.get('khuluma.v1',null);
// boards saved before "words stay in place" existed keep resizing, so no child's word positions ever change without the therapist choosing it
function normSettings(raw){ const s=Object.assign({},DEF,raw||{}); if(raw&&Object.keys(raw).length&&!('grow' in raw)) s.grow='classic'; if(raw&&!('cviPics' in raw)&&raw.cvi) s.cviPics='emoji'; if(!s.lookSet) s.look='device'; if(!validGrid(s.finalGrid)) s.finalGrid='8x6'; return s; }
// approved corrections from Language review (fetched by cloud.js, kept on the device so they also work offline)
function applyLangWords(){ Object.entries(LI).forEach(([lang,i])=>{ const m=ls.get('khuluma.lw.'+lang,null); if(!m) return;
  Object.entries(m).forEach(([k,t])=>{ if(k.startsWith('topic:')){ const tp=TOPICS[k.slice(6)]||LISTS[k.slice(6)]; if(tp){ tp.n0=tp.n0||[...tp.n]; tp.n[i]=t; } }
    else if(ITEMS[k]){ const it=ITEMS[k]; it.w0=it.w0||[...it.w]; it.w[i]=t; } }); }); }
applyLangWords();
let settings=normSettings(ls.get('khuluma.v1',null));
// page names for the literacy pages (defined early: page titles are needed during the first render)
const LIT_T={abc:['Letters & reading','Letters & lees'],letters:['Letter sounds','Letterklanke'],spell:['Spell it','Spel dit'],reading:['Read together','Lees saam']};
const litT=k=>LIT_T[k][settings.lang==='af'?1:0];
if(firstRun) Object.assign(settings,{layout:'core',grid:'8x6'});
if(settings.layout==='standard') settings.layout='core';
if(!LANGS[settings.lang]) settings.lang='en';
if(settings.lang2&&(!LANGS[settings.lang2]||settings.lang2===settings.lang)) settings.lang2='';
if(!validGrid(settings.grid)) settings.grid=settings.layout==='gaze'?'3x3':'8x6';
let custom=ls.get('khuluma.custom',[]).map((c,i)=>({id:c.id||('c'+i+Date.now().toString(36)),label:c.label||c.w||'',e:c.e||'💛',img:c.img||'',audio:'',audioL:c.audioL||{},group:c.group||'family',t:c.t||0}));
let ov=ls.get('khuluma.ov',{});
// Recordings and renamed labels belong to one language. Older versions mixed them, so the first time this
// version runs (and when an older backup is restored) every recording is cleared and labels are split per language.
const normW=s=>String(s||'').toLowerCase().replace(/[’'`.,!?¿¡]/g,'').replace(/\s+/g,' ').trim();
const REC_V=2;
function cleanLegacy(wipe){
  Object.keys(ov).forEach(k=>{ const o=ov[k], b=ITEMS[k];
    if(wipe){ delete o.audioL; } delete o.audio;
    if(o.label!=null){ const l=String(o.label).trim();
      // a label that is simply the other language's word was a mix-up; drop it
      const isOtherWord=b&&LC.some(lg=>normW(b.w[LI[lg]])===normW(l));
      if(l&&!isOtherWord) o.labelL=Object.assign({},...LC.map(lg=>({[lg]:l})),o.labelL||{});
      delete o.label; }
    if(o.labelL) Object.keys(o.labelL).forEach(lg=>{ if(!o.labelL[lg]||!LANGS[lg]) delete o.labelL[lg]; });
    if(o.labelL&&!Object.keys(o.labelL).length) delete o.labelL;
    if(o.audioL) Object.keys(o.audioL).forEach(lg=>{ if(!o.audioL[lg]||!LANGS[lg]) delete o.audioL[lg]; });
    if(o.audioL&&!Object.keys(o.audioL).length) delete o.audioL;
    if(!Object.keys(o).length) delete ov[k]; });
  custom.forEach(c=>{ delete c.audio; c.audio=''; if(wipe||!c.audioL) c.audioL={}; });
}
let recReset=false;
if(ls.get('khuluma.recv',0)<REC_V){ cleanLegacy(true); recReset=Object.keys(localStorage).some(k=>k.startsWith('khuluma.'))&&!firstRun; ls.set('khuluma.recv',REC_V); ls.set('khuluma.custom',custom); ls.set('khuluma.ov',ov); }
else cleanLegacy(false);
let scenesC=ls.get('khuluma.scenes',[]);
const LOGDEF=()=>({next:{},sel:{},spoken:0,selections:0,undo:0,pain:[],zones:Array.from({length:9},()=>({n:0,sum:0})),days:{},recent:[],since:Date.now()});
let log=Object.assign(LOGDEF(),ls.get('khuluma.log',{}));
if(!Array.isArray(log.zones)||log.zones.length!==9) log.zones=LOGDEF().zones;
if(!Array.isArray(log.recent)) log.recent=[];
if(!log.first){ log.first={}; Object.keys(log.sel||{}).forEach(k=>log.first[k]=0); }
if(!log.next||typeof log.next!=='object') log.next={};
const cloudChanged=k=>{ try{ window.khulumaCloud&&window.khulumaCloud.changed(k); }catch(e){} };
function save(quiet){ls.set('khuluma.v1',settings);ls.set('khuluma.custom',custom);ls.set('khuluma.ov',ov);ls.set('khuluma.scenes',scenesC); if(!quiet) cloudChanged('board');}
let logTimer=0; function saveLog(){clearTimeout(logTimer);logTimer=setTimeout(()=>{ ls.set('khuluma.log',log); cloudChanged('log'); },400);}

const gaze=()=>settings.layout==='gaze'||(settings.cvi&&settings.layout!=='yesno');
const firstWords=()=>settings.words==='first'&&!!STARTER[(settings.cvi?settings.cviGrid:settings.grid)];
const homeView=()=>firstWords()?'core':(gaze()&&settings.cvi?'home':'core');   // boards open on core words (CVI keeps its topics page); Back from core opens the topics page
let view=homeView(), hist=[], page=0, pages=1, msg=[], lastPType='mouse', editing=false, paused=false, painPart=null, lastAdd=0, typed='';

// IndexedDB for photos and recordings
const mem=new Map();
const idb={db:null,
  open(){return new Promise(res=>{try{const r=indexedDB.open('khuluma',1);r.onupgradeneeded=()=>r.result.createObjectStore('media');r.onsuccess=()=>{this.db=r.result;res();};r.onerror=()=>res();}catch(e){res();}});},
  tx(mode,fn){return new Promise(res=>{if(!this.db)return res(undefined);try{const t=this.db.transaction('media',mode);const q=fn(t.objectStore('media'));t.oncomplete=()=>res(q&&q.result);t.onerror=()=>res(undefined);}catch(e){res(undefined);}});},
  async put(k,v){mem.set(k,v); if(this.db){ await this.tx('readwrite',st=>st.put(v,k)); return; }
    try{ localStorage.setItem('khuluma.m.'+k, await blobToDataURL(v)); }catch(e){} },
  async get(k){ if(mem.has(k)) return mem.get(k); let v;
    if(this.db) v=await this.tx('readonly',st=>st.get(k));
    if(!v){ try{ const d=localStorage.getItem('khuluma.m.'+k); if(d) v=dataURLToBlob(d); }catch(e){} }
    if(v) mem.set(k,v); return v; },
  async del(k){ mem.delete(k); bufs.delete(k); if(this.db) await this.tx('readwrite',st=>st.delete(k)); try{ localStorage.removeItem('khuluma.m.'+k); }catch(e){} },
  where(){ return this.db?'db':(()=>{ try{ localStorage.setItem('khuluma.t','1'); localStorage.removeItem('khuluma.t'); return 'ls'; }catch(e){ return 'none'; } })(); }};
const bufs=new Map();   // decoded recordings, ready to play
const urls=new Map();
async function mediaURL(k){ if(!k) return ''; if(urls.has(k)) return urls.get(k); const b=await idb.get(k); if(!b) return '';
  const isAudio=k.startsWith('aud-')||(b.type||'').startsWith('audio');
  const u=isAudio?await new Promise(res=>{const r=new FileReader(); r.onload=()=>res(r.result); r.onerror=()=>res(''); r.readAsDataURL(b);}):URL.createObjectURL(b);
  if(u) urls.set(k,u); return u; }
function dropURL(k){ if(urls.has(k)){ const u=urls.get(k); if(u.startsWith('blob:')) try{URL.revokeObjectURL(u);}catch(e){} urls.delete(k);} }
function usedMedia(){ const used=new Set(); Object.values(ov).forEach(o=>{o.img&&used.add(o.img);Object.values(o.audioL||{}).forEach(a=>a&&used.add(a));}); custom.forEach(c=>{c.img&&used.add(c.img);Object.values(c.audioL||{}).forEach(a=>a&&used.add(a));}); scenesC.forEach(s=>{s.img&&used.add(s.img);}); return used; }
function photoKeys(){ const s=new Set(); Object.values(ov).forEach(o=>o.img&&s.add(o.img)); custom.forEach(c=>c.img&&s.add(c.img)); scenesC.forEach(z=>z.img&&s.add(z.img)); return s; }
const photoCount=()=>photoKeys().size;
// true when one more photo would go past this child's allowance (50 included; 200 after the once-off upgrade)
function photoFull(replacing){ const lim=window.khulumaPhotoLimit; if(!lim) return false; const n=photoCount()+(replacing&&photoKeys().has(replacing)?0:1); if(n<=lim) return false; window.khulumaPhotoFull&&window.khulumaPhotoFull(); return true; }
async function preloadMedia(){ await Promise.all([...usedMedia()].map(mediaURL)); }
async function gcMedia(){ const used=usedMedia(); [...urls.keys()].forEach(k=>{ if(!used.has(k)){ idb.del(k); dropURL(k);} }); }
async function purgeMedia(){ const used=usedMedia(); const keys=new Set();
  if(idb.db){ const all=await idb.tx('readonly',st=>st.getAllKeys()); (all||[]).forEach(k=>keys.add(String(k))); }
  try{ Object.keys(localStorage).forEach(k=>{ if(k.startsWith('khuluma.m.')) keys.add(k.slice(10)); }); }catch(e){}
  for(const k of keys){ if(k.startsWith('aud-')&&!used.has(k)){ await idb.del(k); dropURL(k); } } }
const uid=p=>p+'-'+Date.now().toString(36)+Math.random().toString(36).slice(2,7);

// ---------- items ----------
const esc=s=>String(s??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
function baseItem(key){
  if(ITEMS[key]) return ITEMS[key];
  const parts=key.split(':'), c=parts[0];
  if(c==='mine'){ const x=custom.find(z=>z.id===parts[1]); return x&&{key,e:x.e||'💛',w:[x.label,x.label],c:x.group==='family'||x.group==='friends'?'p':'n',img:x.img,audio:'',custom:true}; }
  if(c==='scn'){ const sid=parts[1], i=+parts[2]; const b=SCENES.find(s=>s.id===sid);
    if(b){ const h=b.hot[i]; return h&&{key,e:h.e,w:h.w,c:h.c}; }
    const s=scenesC.find(z=>z.id===sid); const h=s&&s.hot[i]; return h&&{key,e:'📍',w:[h.label,h.label],c:'n',custom:true}; }
  return null;
}
function ownItem(key,lang=settings.lang){ const b=baseItem(key); if(!b) return null;
  if(key.startsWith('mine:')){ const x=custom.find(z=>'mine:'+z.id===key); return Object.assign({},b,{audio:(x&&x.audioL||{})[lang]||'',lang}); }
  const o=ov[key]; if(!o||b.custom) return Object.assign({},b,{lang});
  return Object.assign({},b,{label:(o.labelL||{})[lang]||'',e:o.e||b.e,img:o.img||'',audio:(o.audioL||{})[lang]||'',hidden:!!o.hidden,lang}); }
// The same words appear in several places (QuickFires, scenes, topics). A recording made on one
// button is used by every button that says exactly the same words in the same language.
let recByWord=null;
function buildRecMap(){ recByWord=new Map();
  const put=(lang,w,a)=>{ const n=normW(w); if(n&&!recByWord.has(lang+'|'+n)) recByWord.set(lang+'|'+n,a); };
  Object.entries(ov).forEach(([k,o])=>{ const b=baseItem(k); if(!b) return;
    Object.entries(o.audioL||{}).forEach(([lang,a])=>{ if(a) put(lang,(o.labelL||{})[lang]||b.w[LI[lang]??0],a); }); });
  custom.forEach(c=>Object.entries(c.audioL||{}).forEach(([lang,a])=>{ if(a) put(lang,c.label,a); })); }
function sharedRec(w,lang=settings.lang){ if(!recByWord) buildRecMap(); return recByWord.get(lang+'|'+normW(w))||''; }
function getItem(key,lang=settings.lang){ if(!key) return null; const it=ownItem(key,lang); if(!it||it.audio) return it; const a=sharedRec(wordOf(it,lang),lang); return a?Object.assign({},it,{audio:a}):it; }
// message items are looked up again in the language now in use, so a word never keeps another language's recording or label
function fresh(it,lang=settings.lang){ if(!it) return it;
  if(it.key&&it.key.startsWith('typed:')) return Object.assign({},it,{audio:sharedRec(it.label,lang),lang});
  if(it.key&&it.key!=='pain'&&baseItem(it.key)) return getItem(it.key,lang)||it;
  return Object.assign({},it,{audio:'',lang}); }
function refreshMsg(){ msg=msg.map(it=>fresh(it)); }
const L=(l=settings.lang)=>LI[l]??0;
const word=(it,l=settings.lang)=>wordOf(it,l);
const ui=(k,l)=>{ const i=L(l); return i>=2?((XU[k]||[])[i-2]||UI[k][0]):UI[k][i]; };
const dims=()=>(settings.cvi?settings.cviGrid:settings.grid).split('x').map(Number);
const sentence=(list=msg)=>compose(list,settings.lang,settings.grammar);
const listOf=id=>LISTS[id]||TOPICS[id];

// ---------- rendering ----------
const app=$('#app'), grid=$('#grid'), msgEl=$('#msg'), painEl=$('#pain'), sceneEl=$('#scene'), kbdEl=$('#kbd');
// ---------- symbols: the same drawn pictures on every device (Fluent Flat by default, Twemoji optional, or the device's own emoji) ----------
const SYM={}; for(const k in SYM_MAN) SYM[k]=new Set(SYM_MAN[k].split(' '));
const symKey=e=>[...String(e||'')].filter(c=>c!=='\ufe0f').map(c=>c.codePointAt(0).toString(16)).join('-');
function symSrc(e,any){
  const m=settings.symbols||'fluent'; if(m==='device'||(settings.cvi&&!any)||!e) return '';
  const k=symKey(e); let set=m==='twemoji'?'tw':'fl';
  if(set==='fl'&&!SYM.fl.has(k)) set='tw';            // the few Fluent doesn't draw (number keys, flag) come from Twemoji
  if(!SYM[set].has(k)) return '';
  const t=+settings.skin||0; return `../sym/${set}/${k}${t&&SYM[set+'t'].has(k)?'~'+t:''}.svg`;
}
// a symbol sits where the emoji was, at 1em, so every existing size rule still applies
function E(e){
  if(e&&e[0]==='#'&&/^#\d+$/.test(e)) return `<b class="numg" data-len="${e.length-1}">${e.slice(1)}</b>`;   // numbers: the numeral itself is the picture
  // CVI: one-colour drawing painted in the highlight colour (the hidden image only checks the file loaded)
  if(settings.cvi&&settings.cviPics!=='emoji'&&e){ const k=symKey(e); if(SYM.hc&&SYM.hc.has(k)){ const u=`../sym/hc/${k}.svg`;
    return `<span class="sehc" style="--m:url('${u}')"><img class="se hcp" src="${u}" alt="" data-e="${esc(e)}"></span>`; } }
  const s=symSrc(e); return s?`<img class="se" src="${s}" alt="" draggable="false" data-e="${esc(e)}">`:esc(e); }
// no picture file (offline before it was ever shown): fall back to the emoji so the button still works
window.addEventListener('error',ev=>{ const t=ev.target; if(t&&t.tagName==='IMG'&&t.classList&&t.classList.contains('se')){ const n=document.createTextNode(t.dataset.e||''); (t.classList.contains('hcp')&&t.parentNode?t.parentNode:t).replaceWith(n); } },true);
function warmSyms(){ if(!navigator.onLine||(settings.symbols==='device'&&!(settings.cvi&&settings.cviPics!=='emoji'))) return; const go=()=>{ const seen=new Set();
  for(const k in ITEMS){ if(!k.startsWith('core:')&&!(settings.cvi&&(k.startsWith('first:')||k.startsWith('yesno')))) continue; const m=E(ITEMS[k].e).match(/src="([^"]+)"/), s=m&&m[1]; if(s&&!seen.has(s)){ seen.add(s); new Image().src=s; } }
  [...Object.values(TOPICS)].forEach(t=>{ const m=E(t.e).match(/src="([^"]+)"/), s=m&&m[1]; if(s&&!seen.has(s)){ seen.add(s); new Image().src=s; } }); };
  setTimeout(()=>(window.requestIdleCallback||setTimeout)(go),3000); }
function picHTML(it){ const u=it.img&&urls.get(it.img); return u?`<img src="${u}" alt="">`:`<span class="sym" aria-hidden="true">${E(it.e)}</span>`; }
function tileHTML(it,extra='',act='tile'){
  const l2=settings.showL2&&settings.lang2&&!it.label&&!it.custom?`<small>${esc(it.w[L(settings.lang2)])}</small>`:'';
  const vo=it.audio&&urls.get(it.audio)?'<span class="vo" aria-hidden="true">🎙️</span>':'';
  return `<button class="tile dwell fk-${it.c} ${extra}" data-act="${act}" data-id="${esc(it.key)}">${vo}<span class="pic">${picHTML(it)}</span><span class="lbl">${esc(word(it))}${l2}</span></button>`;
}
const folderHTML=(id,e,n,count,img)=>`<button class="tile dwell folder" data-act="go" data-id="${esc(id)}">${count!=null?`<span class="cnt">${count}</span>`:''}<span class="pic">${img?`<img src="${img}" alt="">`:`<span class="sym" aria-hidden="true">${E(e)}</span>`}</span><span class="lbl">${esc(n)}</span></button>`;
const noteHTML=(e,t)=>`<div class="tile note"><span class="sym" aria-hidden="true">${E(e)}</span><span class="lbl">${t}</span></div>`;
function zoneOf(x,y){ return Math.min(2,Math.max(0,Math.floor(x/innerWidth*3)))+3*Math.min(2,Math.max(0,Math.floor(y/innerHeight*3))); }
function zoneStats(){ return log.zones.map(z=>z.n>=2?z.sum/z.n:null); }
function weakZones(){ const av=zoneStats(), have=av.filter(v=>v!=null); if(have.length<5) return av.map(()=>false);
  const s=[...have].sort((a,b)=>a-b), med=s[Math.floor(s.length/2)]; return av.map(v=>v!=null&&v>1.6*med); }
function cellMask(c,r){
  const mask=Array(c*r).fill(true); if(!settings.skipWeak||editing) return mask;
  const weak=weakZones(); if(!weak.some(Boolean)) return mask;
  const rect=grid.getBoundingClientRect(); if(!rect.width) return mask;
  for(let i=0;i<c*r;i++){ const col=i%c,row=Math.floor(i/c); if(weak[zoneOf(rect.left+(col+.5)*rect.width/c, rect.top+(row+.5)*rect.height/r)]) mask[i]=false; }
  return mask.filter(Boolean).length>=3?mask:Array(c*r).fill(true);
}
function sizeGrid(c,r){ grid.style.setProperty('--c',c); grid.style.setProperty('--r',r);
  const ts=Math.max(50,Math.min(100,+settings.tileSize||100))/100, box=grid.parentElement&&grid.parentElement.getBoundingClientRect();
  if(ts>=1||!box||!box.width){ grid.style.removeProperty('gap'); return; }
  const base=settings.cvi?28:gaze()?18:8, cell=Math.min(box.width/c,box.height/r);
  grid.style.gap=Math.round(base+cell*(1-ts))+'px'; }
function layCells(cells,fit){
  let [c,r]=dims();
  if(fit&&!settings.cvi&&c*r>fit){ const opts=[[2,2],[3,2],[3,3],[4,3],[5,3],[6,3],[6,4],[8,4]]; const o=opts.find(([x,y])=>x*y>=fit&&x<=c&&y<=r); if(o) [c,r]=o; } sizeGrid(c,r);
  const mask=cellMask(c,r), usable=[]; mask.forEach((m,i)=>m&&usable.push(i));
  const per=Math.max(1,usable.length);
  pages=Math.max(1,Math.ceil(cells.length/per)); if(page>=pages) page=pages-1; if(page<0) page=0;
  const out=Array(c*r).fill('<div class="tile empty" aria-hidden="true"></div>');
  mask.forEach((m,i)=>{ if(!m) out[i]='<div class="tile weak" aria-hidden="true"></div>'; });
  cells.slice(page*per,page*per+per).forEach((h,u)=>{ out[usable[u]]=h; });
  grid.innerHTML=out.join('');
  $('#pager').hidden=pages<2;
  $('#dots').innerHTML=Array.from({length:pages},(_,i)=>`<i class="${i===page?'on':''}"></i>`).join('');
}

// ---------- Khuluma Control: the child switches things on and off (lights, music, TV, call a carer) ----------
// Set up per device (a home and a school have different lights). Kept on this device only and never synced,
// because the links can open someone's lights. Without a link a button simply says the request out loud.
const CTL_TPL=[ // id, emoji, label, kind, said when switched on, said when switched off
  ['lights','💡','Lights','toggle','Lights on, please.','Lights off, please.'],
  ['music','🎵','Music','toggle','Music on, please.','Music off, please.'],
  ['tv','📺','Television','toggle','TV on, please.','TV off, please.'],
  ['fan','🌀','Fan','toggle','Fan on, please.','Fan off, please.'],
  ['curtains','🪟','Curtains','toggle','Open the curtains, please.','Close the curtains, please.'],
  ['aircon','❄️','Aircon','toggle','Aircon on, please.','Aircon off, please.'],
  ['night','🌙','Night light','toggle','Night light on, please.','Night light off, please.'],
  ['lamp','🛏️','Bedside lamp','toggle','Lamp on, please.','Lamp off, please.'],
  ['call','🔔','Call caregiver','call','I need you. Please come.',''],
  ['door','🚪','Door','button','Open the door, please.',''],
  ['heater','🔥','Heater','toggle','Heater on, please.','Heater off, please.'],
  ['tablet','🎮','Game','toggle','I want to play my game.','Game off, please.']];
const ctlFrom=t=>({id:t[0]+'-'+Math.random().toString(36).slice(2,6),e:t[1],label:t[2],kind:t[3],sayOn:t[4],sayOff:t[5],on:{type:'say',v:''},off:{type:'say',v:''},state:false});
let ctl=(()=>{ const d=ls.get('khuluma.control',null); if(d&&Array.isArray(d.items)) return d;
  return {on:false,speak:true,items:['lights','music','tv','fan','curtains','aircon','night','call','lamp'].map(id=>ctlFrom(CTL_TPL.find(t=>t[0]===id)))}; })();
const saveCtl=()=>ls.set('khuluma.control',ctl);
const visibleItems=keys=>keys.map(getItem).filter(it=>it&&(editing||!it.hidden));
const HOME=[['core','⭐'],['yesno','👍'],['acts','🎲'],['schedule','🗓️'],['news','📰'],['history','💬'],['abc','🔤'],['list:numbers','🔢'],['quick','⚡'],['pain','🩹'],['list:feel','😊'],['list:body','♿'],['list:food','🍎'],['list:drinks','🥤'],['list:toys','🧸'],
  ['personal','💛'],['scenes','🖼️'],['library','📚'],['keyboard','⌨️']];
function viewTitle(v){ if(v.startsWith('list:')) return listOf(v.slice(5)).n[L()]; if(LIT_T[v]) return litT(v); if(v==='acts') return settings.lang==='af'?'Praat-aktiwiteite':'Speech activities'; if(v.startsWith('act:')){ const a=ACTIVITIES.find(x=>'act:'+x.id===v); if(a) return a.n[settings.lang==='af'?1:0]; } if(SCH_T[v]) return SCH_T[v][settings.lang==='af'?1:0]; return UI[v]?ui(v):v; }
function libraryFolders(){
  const tf=id=>folderHTML('list:'+id,TOPICS[id].e,TOPICS[id].n[L()],TOPICS[id].items.length);
  return [folderHTML('personal','💛',ui('personal'),custom.length),...(settings.teen?TEEN_TOPICS.map(tf):[]),folderHTML('abc','🔤',litT('abc')),folderHTML('acts','🎲',settings.lang==='af'?'Praat-aktiwiteite':'Speech activities'),
    ...LIST_ORDER.filter(id=>id!=='personal').map(id=>folderHTML('list:'+id,LISTS[id].e,LISTS[id].n[L()],LISTS[id].items.length)),
    ...(settings.teen?TOPIC_ORDER.filter(id=>!TEEN_TOPICS.includes(id)):TOPIC_ORDER).map(tf),
    ...(settings.vocab==='advanced'?ADV_ORDER.map(id=>folderHTML('list:'+id,TOPICS[id].e,TOPICS[id].n[L()],TOPICS[id].items.length)):[])];
}
// when a child's subscription has ended the board keeps a small emergency set, so the child is never without a voice
let lockMode=false;
// always reachable, also when a plan has lapsed: needs, pain and self-advocacy (wording to be reviewed by an SLP)
const EMERG_EN=['yes','no','help','stop','Wait','I need the toilet',"I'm hungry","I'm thirsty","I'm tired",'It hurts','I feel sick',"I'm uncomfortable","Don't touch me","I need a break","I don't understand",'Something else',"That's not what I meant",'Mom','more'];
function emergKeys(){ const N=s=>String(s).replace(/[’‘]/g,"'").toLowerCase(), seen=new Set(); return EMERG_EN.map(w=>Object.keys(ITEMS).find(k=>N(ITEMS[k].w[0])===N(w)&&!seen.has(w)&&(seen.add(w),true))).filter(Boolean); }
function setLock(on){ lockMode=!!on; document.documentElement.classList.toggle('locked',lockMode); if(lockMode&&view!=='pain') view='core'; renderBoard(); renderNav&&renderNav(); }
function setBanner(html){ const b=$('#planBar'); if(!b) return; b.innerHTML=html||''; b.hidden=!html; if(!html) b.classList.remove('warn'); document.documentElement.classList.toggle('has-plan',!!html); }
function renderBoard(){ setTimeout(()=>{ try{ kidWarm(); }catch(e){} },400);
  app.classList.toggle('ynpage',view==='yesno');
  grid.hidden=true; painEl.hidden=true; sceneEl.hidden=true; kbdEl.hidden=true; $('#pager').hidden=true;
  if(settings.layout==='yesno'&&!lockMode) view='yesno';
  if(view==='yesno'&&!lockMode){ grid.hidden=false; grid.style.setProperty('--c',2); grid.style.setProperty('--r',1); grid.style.removeProperty('gap');
    grid.innerHTML=['core:yes','core:no'].map(k=>{ const it=getItem(k); return `<button class="tile dwell ynb fk-${it.c}" data-act="yn1" data-id="${k}"><span class="pic">${picHTML(it)}</span><span class="lbl">${esc(word(it))}</span></button>`; }).join(''); return; }
  if(lockMode&&view!=='pain'){ grid.hidden=false; const ks=emergKeys(); const [c,r]=dims(); sizeGrid(c,r);
    grid.innerHTML=ks.slice(0,c*r).map(k=>tileHTML(getItem(k))).join('')+'<div class="tile note"><span class="lbl" style="font-size:.85rem;font-weight:600;line-height:1.3">The full board opens again when the subscription is renewed.</span></div>'; return; }
  const v=view;
  if(v==='pain'){ painEl.hidden=false; renderPain(); return; }
  if(v.startsWith('scene:')){ sceneEl.hidden=false; renderScene(v.slice(6)); return; }
  if(v==='keyboard'){ kbdEl.hidden=false; renderKeyboard(); return; }
  grid.hidden=false;
  if(v==='core'){
    const [c,r]=dims(); sizeGrid(c,r);
    const B=boardKeys(); if(B.c!==c||B.r!==r) sizeGrid(B.c,B.r);
    grid.innerHTML=B.keys.map((k,i)=>{ const it=getItem(k), shown=B.shown[i]; return it&&((!it.hidden&&shown)||editing)?tileHTML(it,(it.hidden||!shown)?'is-hidden':''):'<div class="tile empty" aria-hidden="true"></div>'; }).join('');
    pages=1; return;
  }
  if(v==='home'&&firstWords()){ view='core'; return renderBoard(); }
  if(v==='home'){ let H=ctl.on?[...HOME,['control','🏠']]:HOME; if(settings.teen) H=[H[0],['list:teen','😎'],['list:opinions','💭'],...H.slice(1)]; return layCells(H.map(([id,e])=>folderHTML(id,e,viewTitle(id))),H.length); }
  if(v==='control') return layCells(ctl.items.map(ctlTileHTML),ctl.items.length);
  if(v==='history') return layCells(historyCells());
  if(v==='news') return layCells(newsCells());
  if(v==='abc') return layCells(abcCells(),3);
  if(v==='acts') return layCells(ACTIVITIES.map(a=>folderHTML('act:'+a.id,a.e,a.n[settings.lang==='af'?1:0])),ACTIVITIES.length);
  if(v.startsWith('act:')){ const a=ACTIVITIES.find(x=>'act:'+x.id===v); if(!a) return layCells([]);
    const cells=a.grid.flat().map(k=>{ const it=k&&getItem(k); return it&&!it.hidden?tileHTML(it):'<div class="tile empty" aria-hidden="true"></div>'; });
    if(settings.cvi) return layCells(cells.filter(h=>!h.includes('empty')));
    const [c,r]=dims(); if(c<a.cols||r<a.grid.length) return layCells(cells);   // small boards: same order, over pages
    sizeGrid(a.cols,a.grid.length); pages=1; page=0; grid.innerHTML=cells.join(''); $('#pager').hidden=true; $('#dots').innerHTML=''; return; }
  if(v==='schedule') return layCells(scheduleCells());
  if(v==='firstthen') return layCells(firstThenCells(),3);
  if(v==='letters') return layCells(ABC_KEYS.map(letterTileHTML));
  if(v==='spell') return layCells(spellCells(),SP.opts.length+3||7);
  if(v==='reading') return layCells(readingCells());
  if(v==='library'||v==='topics') return layCells(libraryFolders());
  if(v==='quick') return layCells(visibleItems(QUICKFIRES).map(it=>tileHTML(it)));
  if(v==='scenes'){
    const all=[...SCENES.map(s=>({id:s.id,e:s.e,n:s.n[L()]})),...scenesC.map(s=>({id:s.id,e:'📷',n:s.title,img:s.img}))];
    return layCells(all.map(s=>folderHTML('scene:'+s.id,s.e,s.n,null,s.img&&urls.get(s.img))));
  }
  if(v==='personal') return layCells(PERSONAL.map(([g,e,n])=>folderHTML('pgroup:'+g,e,n[L()],custom.filter(c=>c.group===g).length)));
  if(v.startsWith('pgroup:')){
    const g=v.slice(7), items=visibleItems(custom.filter(c=>c.group===g).map(c=>'mine:'+c.id));
    if(!items.length){ const n=PERSONAL.find(p=>p[0]===g); return layCells([noteHTML(n?n[1]:'💛','Add words here: hold the gear › Photos, voices &amp; scenes › Add a personal word')]); }
    return layCells(items.map(it=>tileHTML(it)));
  }
  if(v.startsWith('list:')){ const l=listOf(v.slice(5)); return layCells(l?visibleItems(l.items).map(it=>tileHTML(it,it.hidden?'is-hidden':'')):[]); }
}
// the Khuluma administrator gets a way across to the administrator page (set by cloud.js once the account is known)
let isAdmin=false;
function setAdmin(v){ v=!!v; const sw=$('#wsAdmin'); if(sw) sw.hidden=!v; if(v===isAdmin) return; isAdmin=v; try{ renderNav(); }catch(e){} }
function renderNav(){
  const nav=[['back','↩︎','goback'],['core','⭐','core'],['yesno','👍','yesno'],['library','📚','library'],['news','📰','news'],['quick','⚡','quick'],['keyboard','⌨️','keyboard'],['list:numbers','🔢','numbers'],['pain','🩹','pain'],['scenes','🖼️','scenes']];
  if(ctl.on) nav.push(['control','🏠','control']);
  const sec=section();
  let h=`<button class="nv hold" id="gearNav" aria-label="Carer settings, press and hold"><span class="i" aria-hidden="true">⚙︎</span><span>${esc(ui('hold'))}</span></button>`;
  if(isAdmin) h+=`<a class="nv util adm-nv" href="/admin/" aria-label="Open the administrator page"><span class="i" aria-hidden="true">🛡️</span><span>Administrator</span></a>`;   // top of the menu, always in view
  h+=nav.map(([id,e,k])=>`<button class="nv dwell" data-act="${id==='back'?'back':'go'}" data-id="${id}" aria-current="${id===sec}"><span class="i" aria-hidden="true">${e}</span><span>${esc(ui(k))}</span></button>`).join('');
  if(view.startsWith('act:')&&!SES) h+=`<button class="nv hold" id="guideNav" aria-label="Adult guide and session, press and hold"><span class="i" aria-hidden="true">🎓</span><span>Hold: guide</span></button>`;
  if(settings.restBtn&&(settings.mode==='dwell'||settings.mode==='ipad')) h+=`<button id="restNav" class="nv util dwell" data-act="pause" aria-pressed="${paused}"><span class="i" aria-hidden="true">${paused?'▶️':'😌'}</span><span>${esc(paused?ui('resume'):ui('rest'))}</span></button>`;
  $('#nav').innerHTML=h; hold($('#gearNav'),1500,openSettings); if($('#guideNav')){ hold($('#guideNav'),1000,()=>openGuide(view.slice(4))); $('#guideNav').addEventListener('click',()=>toast('Press and hold for the adult guide')); }
  $('#gearNav').addEventListener('click',()=>toast('Press and hold for 1.5 seconds to open carer settings'));
}
// which navigation button lights up for the open page
function section(){ const v=view; if(v.startsWith('scene:')) return 'scenes'; if(v==='list:numbers') return v;
  if(v.startsWith('pgroup:')||v.startsWith('list:')||v.startsWith('act')||v==='personal'||v==='topics') return 'library'; return v; }
function renderYesNo(){
  $('#yesno').innerHTML=['core:yes','core:no'].map(k=>{const it=getItem(k); return `<button class="yn dwell fk-${it.c}" data-act="tile" data-id="${k}" aria-label="${esc(word(it))}"><span class="sym" aria-hidden="true">${E(it.e)}</span><span class="lbl">${esc(word(it))}</span></button>`;}).join('');
}
function chipHTML(it){
  const u=it.img&&urls.get(it.img);
  return `<span class="chip fk-${it.c}">${u?`<img src="${u}" alt="">`:`<span class="e" aria-hidden="true">${E(it.e)}</span>`}<span class="w">${esc(word(it))}</span></span>`;
}
// ---------- Next row: grammar-aware suggestions plus the child's own learned word pairs ----------
const NEXT_LISTS={want:['drinks','food','toys'],need:['drinks','food','body'],like:['food','toys','animals'],get:['drinks','food','toys'],have:['food','toys'],
  eat:['food'],drink:['drinks'],play:['toys','sport'],go:['places'],feel:['feel'],look:['animals','media'],see:['animals','people'],watch:['media'],
  read:['school'],wash:['bodyparts'],brush:['bodyparts'],help:['people'],make:['food'],put:['clothes'],open:['home'],close:['home']};
function suggestions(){
  const last=msg[msg.length-1], out=[], seen=new Set(last?[last.key]:[]);
  const add=k=>{ if(out.length>=6||seen.has(k)) return; const it=getItem(k); if(!it||it.hidden) return; seen.add(k); out.push(it); };
  Object.entries(log.next[last?last.key:'^']||{}).sort((a,b)=>b[1]-a[1]).slice(0,3).forEach(([k])=>add(k));
  const g=last&&last.g;
  if(!last) ['core:i','core:want','core:more','core:help','core:stop','quick:im-hungry'].forEach(add);
  else if(g&&g.t==='S') ['core:want','core:like','core:go','core:need','core:feel','core:can','core:eat','core:play'].forEach(add);
  else if(g&&g.t==='NEG') ['core:want','core:like','core:can','core:go','core:need'].forEach(add);
  else if(g&&g.t==='V'){
    if(g.v==='can') ['core:go','core:play','core:eat','core:drink','core:help','core:see'].forEach(add);
    const pool=(NEXT_LISTS[g.v]||[]).flatMap(id=>(listOf(id)||{items:[]}).items);
    pool.map((k,i)=>({k,s:(log.sel[k]||0)*100-i})).sort((a,b)=>b.s-a.s).forEach(o=>add(o.k));
    if(['want','need','like'].includes(g.v)) ['core:eat','core:drink','core:play','core:go'].forEach(add);
  }
  else if(last.c==='q') ['core:you','core:i','core:is','core:want','core:go','core:it'].forEach(add);
  else ['core:please','core:more','core:and','core:not','core:finished','time:now'].forEach(add);
  ['core:more','core:please','core:finished','core:i','core:want','core:help'].forEach(add);
  return out;
}
function renderNext(){
  const nx=$('#next'); nx.hidden=!settings.suggest||settings.cvi||view==='keyboard'; if(nx.hidden) return;
  const last=msg[msg.length-1], fit=last&&last.form?last.baseItem:last;
  const forms=(last&&last.form?[word(fit),...wordForms(fit)]:wordForms(last)).filter(f=>!last||!last.form||f!==last.label).slice(0,3);
  const fx=forms.map(f=>`<button class="nx dwell nx-form fk-${fit.c}" data-act="form" data-id="${esc(f)}"><span class="e" aria-hidden="true">✨</span><span class="w">${esc(f)}</span></button>`);
  const s=suggestions();
  nx.querySelector('.nrow').innerHTML=fx.join('')+Array.from({length:6-fx.length},(_,i)=>{ const it=s[i]; if(!it) return '<div class="nx blank" aria-hidden="true"></div>';
    const u=it.img&&urls.get(it.img);
    return `<button class="nx dwell fk-${it.c}" data-act="tile" data-id="${esc(it.key)}"><span class="e" aria-hidden="true">${u?`<img src="${u}" alt="" style="width:1.6em;height:1.6em;object-fit:cover;border-radius:50%">`:E(it.e)}</span><span class="w">${esc(word(it))}</span></button>`; }).join('');
}
function learnPair(prev,it){ const a=prev?prev.key:'^', b=it.key; if(!b||b==='pain'||b.startsWith('typed:')||(a!=='^'&&(a==='pain'||a.startsWith('typed:')))) return;
  const m=log.next[a]=log.next[a]||{}; m[b]=(m[b]||0)+1;
  const ks=Object.keys(log.next); if(ks.length>400) delete log.next[ks[0]]; }
function renderMsg(){
  const s=sentence(), joined=capF(msg.map((it,i)=>plainW(it,settings.lang,i>0)).join(' '));
  msgEl.innerHTML=msg.length?`<span class="chips">${msg.map(chipHTML).join('')}</span>${s!==joined?`<span class="says">${settings.lang==='af'?'Sê':L()>=2?XSAYS[L()-2]:'Says'}: <b>${esc(s)}</b></span>`:''}`:'<span class="ph">Choose pictures to build a message</span>';
  const ch=msgEl.querySelector('.chips'); if(ch) ch.scrollLeft=ch.scrollWidth;
  const p=$('#partner'); p.hidden=!settings.partner;
  if(settings.partner) p.innerHTML=msg.length?esc(s):'<span class="ph">The message will appear here for you</span>';
  renderNext();
}
function renderUI(){
  $$('[data-ui]').forEach(el=>el.textContent=ui(el.dataset.ui));
  document.documentElement.lang=LANGS[settings.lang].bcp;
  $('#langBtn').hidden=!settings.lang2;
  if(settings.lang2) $('#langCodes').textContent=`${LANGS[settings.lang].code} ⇄ ${LANGS[settings.lang2].code}`;
  app.classList.toggle('gaze',gaze()&&settings.layout!=='yesno'); app.classList.toggle('yesno-only',settings.layout==='yesno'); if(settings.ynPos==='split'&&!settings.ynSet) settings.ynPos='';   // undo yesterday's default for boards that never chose
  app.dataset.yn=settings.ynPos||(settings.cvi?'split':'right');
  app.classList.toggle('cvi',!!settings.cvi); app.classList.toggle('ts-classic',settings.tileStyle==='classic'&&!settings.cvi&&!settings.teen); app.classList.toggle('teen',!!settings.teen&&!settings.cvi); app.classList.toggle('bright',settings.tint!=='soft'); app.classList.toggle('plate',!!settings.plate); ['notebook','device'].forEach(l=>app.classList.toggle('look-'+l,settings.look===l)); document.documentElement.dataset.look=settings.look||'device'; app.style.setProperty('--word-scale',(settings.wordSize||100)/100); document.body.classList.toggle('cvi-on',!!settings.cvi);
  app.classList.toggle('sil',!!settings.sil); ['gentle','spotlight'].forEach(m=>app.classList.toggle('motion-'+m,settings.cvi&&settings.motion===m));
  ['left','right','lower','centre'].forEach(f=>app.classList.toggle('field-'+f,settings.cvi&&settings.field===f));
  app.style.setProperty('--cvi',settings.cviColour); applyCviText(app); app.classList.toggle('nolabels',!settings.labels); app.classList.toggle('hc',settings.hc); app.classList.toggle('editing',editing);
  const restOn=settings.restBtn&&(settings.mode==='dwell'||settings.mode==='ipad');
  const rt=$('#restTop'); rt.classList.toggle('on',restOn); rt.setAttribute('aria-pressed',String(paused));
  rt.querySelector('.restLbl').textContent=paused?ui('resume'):ui('rest'); rt.querySelector('.i').textContent=paused?'▶️':'😌';
  $('#backTop').classList.toggle('on',gaze()&&view!=='home'&&!(firstWords()&&view==='core'&&!hist.length));
  document.body.classList.toggle('paused',paused); $('#restNote').hidden=!paused;
}
function renderAll(){ renderUI(); renderNav(); renderBoard(); renderYesNo(); renderMsg(); startSpot(); }

// ---------- navigation ----------
function go(v){ if(!v||v===view) return; hist.push(view); if(hist.length>30) hist.shift(); view=v; page=0; painPart=null; typed=''; afterNav(); if(v==='reading') toast(READ_TIP()); if(v.startsWith('act:')){ const a=ACTIVITIES.find(x=>'act:'+x.id===v); if(a&&a.tip&&!SES) toast(a.tip[settings.lang==='af'?1:0]+(settings.lang==='af'?' Hou 🎓 vir die gids.':' Hold 🎓 for the adult guide.')); } }
function back(){ view=hist.length?hist.pop():(gaze()&&view!=='home'&&!firstWords()?'home':homeView()); page=0; painPart=null; afterNav(); }
function afterNav(){ renderBoard(); renderNav(); renderUI(); renderNext(); pageTitle(); markTargets(); startSpot(); }
// the page the child is on, shown where everyone can see it (like the title bar on dedicated AAC devices)
function pageTitle(){ const b=$('#next .nlabel b'); if(!b) return; let t=view==='core'?ui('core'):view==='home'?'Home':viewTitle(view); b.textContent=t; b.title=t; }

// ---------- keyboard with word prediction ----------
const KROWS=['1234567890','qwertyuiop','asdfghjkl\'','zxcvbnmêëô'];
function predictions(){
  const t=typed.toLowerCase(); if(!t) return [];
  const seen=new Set(), out=[], li=L();
  const pool=[...Object.keys(ITEMS),...custom.map(c=>'mine:'+c.id)];
  for(const k of pool){ const it=getItem(k); if(!it||it.hidden) continue; const w=word(it).toLowerCase();
    if(!(w.startsWith(t)||w.split(/\s+/).some(p=>p.startsWith(t)))||seen.has(w)) continue;
    seen.add(w); out.push({k,it,score:(k.startsWith('core:')?0:1)*100+w.length+(w.startsWith(t)?0:50)}); }
  return out.sort((a,b)=>a.score-b.score).slice(0,5).map(o=>o.it);
}
function renderKeyboard(){
  const preds=predictions();
  const predHTML=Array.from({length:5},(_,i)=>preds[i]?tileHTML(preds[i],'pred','pred'):'<div class="tile empty" aria-hidden="true"></div>').join('');
  const row=keys=>`<div class="krow" style="grid-template-columns:repeat(${keys.length},minmax(0,1fr))">${[...keys].map(ch=>`<button class="key dwell" data-act="key" data-id="${esc(ch)}">${esc(ch)}</button>`).join('')}</div>`;
  kbdEl.innerHTML=`<div class="kpred"><div class="typed" aria-live="polite">${esc(typed)}<span class="cur"></span></div>${predHTML}</div>
    ${KROWS.map(row).join('')}
    <div class="krow" style="grid-template-columns:1fr 4fr 1.4fr 1.6fr">
      <button class="key dwell wide" data-act="key" data-id="?">?</button>
      <button class="key dwell wide" data-act="kspace">${esc(ui('space'))}</button>
      <button class="key dwell wide" data-act="kback" data-repeat="1">⌫</button>
      <button class="key dwell wide go" data-act="kadd">${esc(ui('addword'))} ➕</button>
    </div>`;
}
function commitTyped(){ const w=typed.trim(); if(!w) return; const it={key:'typed:'+w.toLowerCase(),e:'⌨️',w:[w,w],c:'n',custom:true,label:w,audio:sharedRec(w)};
  msg.push(it); lastAdd=Date.now(); typed=''; renderMsg(); if(settings.speakEach) sayItems([it]); }

// ---------- scenes ----------
function renderScene(id){
  const b=SCENES.find(s=>s.id===id), c=scenesC.find(s=>s.id===id);
  if(!b&&!c){ back(); return; }
  const hs=+settings.hs; let inner='', cls='', style='';
  if(b){ cls='sc-'+b.id; inner=b.hot.map((h,i)=>{ const it=getItem(`scn:${b.id}:${i}`); const u=it.img&&urls.get(it.img);
      return `<button class="hot dwell fk-${it.c}" data-act="tile" data-id="scn:${b.id}:${i}" style="left:${h.x}%;top:${h.y}%"><span class="sym" aria-hidden="true">${u?`<img src="${u}" alt="" style="width:${hs*.6}px;height:${hs*.6}px;object-fit:cover;border-radius:50%">`:E(it.e)}</span><span class="lbl">${esc(word(it))}</span></button>`; }).join(''); }
  else { cls='photo'; const u=urls.get(c.img)||'';
    inner=`<img class="bgimg" src="${u}" alt="">`+c.hot.map((h,i)=>`<button class="hot dwell" data-act="tile" data-id="scn:${c.id}:${i}" style="left:${h.x}%;top:${h.y}%"><span class="lbl">${esc(h.label)}</span></button>`).join(''); }
  sceneEl.innerHTML=`<div class="sbox ${cls}" style="${style};--hs:${hs}px">${inner}</div>`;
  if(c){ sceneEl.firstElementChild.style.setProperty('--ar',(c.w||4)/(c.h||3)); }   // the photo fits inside the board (CSS container units), never taller than the screen
}

// ---------- body map ----------
function face(level){
  const mouths=['M30 62 Q50 78 70 62','M32 64 Q50 72 68 64','M32 66 L68 66','M32 70 Q50 60 68 70','M30 74 Q50 56 70 74'];
  const brow=level>=3?'<path d="M28 38 L42 32 M72 38 L58 32" stroke="#14202c" stroke-width="4" stroke-linecap="round"/>':'';
  const tear=level===4?'<path d="M70 48 q4 8 0 12 q-4 -4 0 -12z" fill="#3d84d1"/>':'';
  return `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" fill="var(${LEVELS[level].col})"/><circle cx="36" cy="44" r="5" fill="#14202c"/><circle cx="64" cy="44" r="5" fill="#14202c"/>${brow}${tear}<path d="${mouths[level]}" stroke="#14202c" stroke-width="5" fill="none" stroke-linecap="round"/></svg>`;
}
const tightIcon=()=>`<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" fill="var(--fk-d)"/><path d="M22 50 L34 38 L46 62 L58 38 L70 62 L80 50" stroke="#fff" stroke-width="7" fill="none" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
function sideOf(n){ if(!n) return null; return ((n===1)===settings.mirror)?'left':'right'; }
function partName(p,l=settings.lang){ const i=L(l), name=PARTS[p.part][i]; if(!p.side) return name; const s=SIDES[p.side][i];
  return i===0?capF(s)+' '+name.toLowerCase():i>=2?name+' '+s:capF(s)+name.toLowerCase(); }
function renderPain(){
  const regs=settings.simpleBody?REG_SIMPLE:REG_DETAIL, sel=painPart?painPart.id:'';
  const parts=regs.map(([part,n,b])=>{const id=part+(n||''); const p={part,side:sideOf(n)};
    return `<button class="part dwell ${id===sel?'sel':''}" data-act="part" data-id="${id}" data-part="${part}" data-side="${p.side||''}" style="left:${b[0]}%;top:${b[1]}%;width:${b[2]}%;height:${b[3]}%"><span>${esc(partName(p))}</span></button>`;}).join('');
  painEl.innerHTML=`
   <div class="figwrap">
     <div class="fig">
       <svg viewBox="0 0 200 400" aria-hidden="true">
         <circle class="b" cx="100" cy="40" r="30"/><rect class="b" x="88" y="66" width="24" height="22" rx="6"/>
         <rect class="b" x="60" y="84" width="80" height="128" rx="24"/>
         <rect class="b" x="26" y="92" width="28" height="104" rx="14"/><rect class="b" x="146" y="92" width="28" height="104" rx="14"/>
         <circle class="b" cx="40" cy="212" r="16"/><circle class="b" cx="160" cy="212" r="16"/>
         <rect class="b" x="64" y="206" width="33" height="142" rx="15"/><rect class="b" x="103" y="206" width="33" height="142" rx="15"/>
         <ellipse class="b" cx="74" cy="362" rx="26" ry="13"/><ellipse class="b" cx="126" cy="362" rx="26" ry="13"/>
       </svg>
       ${parts}
     </div>
     <div class="sidecol">
       <button class="tile dwell fk-n" data-act="part" data-id="back" data-part="back" data-side="" style="${sel==='back'?'box-shadow:inset 0 0 0 4px var(--fk-x)':''}"><span class="sym" aria-hidden="true">🧍</span><span class="lbl">${esc(ui('back'))}</span></button>
       <div class="sideflag">${settings.mirror?'Mirror view':'Facing view'}</div>
     </div>
   </div>
   <div class="lvlpanel">
     <div class="lvlhead"><span aria-hidden="true">${painPart?'👉':'👀'}</span><span>${esc(painPart?partName(painPart):ui('pick'))}</span></div>
     <div class="lvls ${painPart?'':'off'}">${LEVELS.map((lv,i)=>`<button class="lvl ${painPart?'dwell':''}" ${painPart?'':'disabled'} data-act="level" data-id="${i}" style="--lv:var(${lv.col})">${lv.tight?tightIcon():face(i)}<span class="lbl">${esc(lv.lbl[L()])}</span></button>`).join('')}</div>
   </div>`;
}
function painItem(p,lv){ return {key:'pain',e:LEVELS[lv].tight?'⚡':'🩹',w:LC.map((l,i)=>partName(p,l)+'. '+LEVELS[lv].say[i]),c:lv===0?'s':'x'}; }

// ---------- speech ----------
let voices=[];
function loadVoices(){ try{voices=speechSynthesis.getVoices();}catch(e){voices=[];} fillVoiceSelect(); if(typeof renderQsVoice==='function'&&$('#qsVoice')&&!$('#settings').hidden) renderQsVoice(); }
const langVoices=code=>voices.filter(v=>v.lang.replace('_','-').toLowerCase().startsWith(code));
const VOICE_READY=['en'];   // languages with a built-in Khuluma voice; the others use family recordings until their voice is ready
const voiceSoon=code=>!VOICE_READY.includes(code||settings.lang);
const noVoice=()=>voiceSoon()&&!langVoices(settings.lang).length;   // a real voice for the language on this device is still used
let warnedVoice='';
function voiceNote(){ if(warnedVoice===settings.lang) return; warnedVoice=settings.lang;
  toast(`The ${LANGS[settings.lang].name} voice is coming soon. Until then, record your own voice for each word: hold the gear › Photos, voices & scenes.`); }
// Voices that stayed silent on this device (e.g. an iPad voice that is listed but not downloaded) are skipped next time.
let badVoices=new Set(ls.get('khuluma.badVoices',[]));
function pickVoice(){
  const ok=v=>!badVoices.has(v.voiceURI);
  if(settings.voice){ const v=voices.find(v=>v.voiceURI===settings.voice); if(v&&ok(v)&&v.lang.toLowerCase().startsWith(settings.lang)) return v; }
  const lv=langVoices(settings.lang).filter(ok); if(lv.length) return lv.find(v=>v.localService&&/ZA/i.test(v.lang))||lv.find(v=>/ZA/i.test(v.lang))||lv.find(v=>v.localService)||lv[0];
  const en=langVoices('en').filter(ok); return en.find(v=>v.localService&&/ZA/i.test(v.lang))||en.find(v=>v.localService&&/GB/i.test(v.lang))||en.find(v=>v.localService)||en[0]||null;
}
// Some voices read a lone capital "I" as "capital I". Say the word "eye" instead (same sound) when "I" is spoken on its own.
function speakable(text){ const t=String(text); if(settings.lang!=='en') return t; return /^\s*I\s*[.!?]?\s*$/.test(t)?'eye':t.replace(/(^|[\s.,!?])I(?=[.,!?]?\s*$)/,'$1eye'); }
function utter(text,plain){ const u=new SpeechSynthesisUtterance(speakable(text)); const v=plain?null:pickVoice(); if(v){ try{ u.voice=v; }catch(e){} u.lang=v.lang; u._voice=v.voiceURI; } else u.lang=LANGS[settings.lang].bcp; u.rate=+settings.rate>0?+settings.rate:1; u.volume=1; return u; }
// Browsers (Chrome, Safari) only allow speech after the person has clicked, tapped or pressed a key on the page.
// Eye gaze and dwell never click, so the first click or key press anywhere switches the voice on with a silent word.
let speechOn=false, warnedBlocked=false;
function unlockSpeech(){ if(speechOn||!('speechSynthesis' in window)) return; speechOn=true;
  try{ const u=new SpeechSynthesisUtterance(' '); u.volume=0; speechSynthesis.speak(u); }catch(e){} }
['pointerdown','keydown','touchend'].forEach(ev=>document.addEventListener(ev,unlockSpeech,{capture:true,passive:true}));
function speechBlocked(){ speechOn=false; if(warnedBlocked) return; warnedBlocked=true;
  toast('The browser has blocked the voice until someone clicks or taps on the page once. Click anywhere on the board, then try again.'); }
if(ls.get('khuluma.badVoicesV',0)<2){ badVoices=new Set(); ls.set('khuluma.badVoices',[]); ls.set('khuluma.badVoicesV',2); }   // forget voices marked by mistake
// Speak, and if nothing starts within 2 seconds, try again with the device's default voice and remember the silent voice.
// Khuluma child voices (girl, boy): ready-made recordings of every English board word in /voice/<v>/<who>/ (list in voices.js).
// A whole phrase plays as one recording when there is one, otherwise word by word. If any word has no recording, or a file
// cannot load (offline and never played before), the device voice says the whole message instead. Family recordings still come first.
const kidWho=()=>settings.lang==='en'&&/^kid:(girl|boy)$/.test(settings.voice||'')&&typeof KIDV!=='undefined'?settings.voice.slice(4):'';
const kidSlug=t=>String(t).toLowerCase().replace(/[’‘]/g,"'").replace(/[^a-z0-9' ]+/g,' ').replace(/\s+/g,' ').trim().replace(/'/g,'_').replace(/[^a-z0-9_]+/g,'-').replace(/^-+|-+$/g,'');
function kidPlan(text){ const who=kidWho(); if(!who) return null; const set=KIDV[who]; const whole=kidSlug(text); if(!whole) return null;
  if(set.has(whole)) return {who,parts:[{k:whole,ci:0}]};
  const parts=[]; const re=/[A-Za-z0-9’']+/g; let m;
  while((m=re.exec(text))){ const k=kidSlug(m[0]); if(!k) continue; if(!set.has(k)) return null; parts.push({k,ci:m.index}); }
  return parts.length?{who,parts}:null; }
const kidBufs=new Map();
function kidBuf(who,k){ const id=who+'/'+k; if(kidBufs.has(id)) return kidBufs.get(id);
  const p=fetch(`../voice/${KIDV.v}/${who}/${k}.mp3`).then(r=>{ if(!r.ok) throw new Error('missing'); return r.arrayBuffer(); })
    .then(ab=>new Promise((res,rej)=>{ try{ const q=audioCtx().decodeAudioData(ab,res,rej); if(q&&q.catch) q.catch(rej); }catch(e){ rej(e); } }));
  kidBufs.set(id,p); p.catch(()=>kidBufs.delete(id)); return p; }
// load the recordings for the words on screen, so the first tap plays at once
function kidWarm(){ const who=kidWho(); if(!who) return; const ws=[...new Set($$('#grid .tile .lbl, #msg .chip').map(e=>e.textContent))].slice(0,80);
  ws.forEach(w=>{ const pl=kidPlan(w); if(pl) pl.parts.forEach(p=>kidBuf(pl.who,p.k).catch(()=>{})); }); }
function speakU(text,onend,hk){ const plan=kidPlan(text); if(!plan) return speakDev(text,onend,hk);
  const tok=speakTok; let done=false; const fin=()=>{ if(!done){ done=true; hk&&hk.end&&hk.end(); onend&&onend(); } };
  Promise.all(plan.parts.map(p=>kidBuf(plan.who,p.k))).then(bufs=>{
    if(tok!==speakTok) return fin(); hk&&hk.start&&hk.start();
    // line the words up on the audio clock: silence at each edge cut off, a short natural gap between words
    const ctx=audioCtx(); let t=ctx.currentTime+0.03, last=null; kidStop();
    plan.parts.forEach((p,i)=>{ const [off,dur]=kidTrim(bufs[i]); const src=ctx.createBufferSource(); src.buffer=bufs[i]; src.connect(ctx.destination);
      src.start(t,off,dur); kidSrcs.push(src); last=src; const at=(t-ctx.currentTime)*1000;
      setTimeout(()=>{ if(tok===speakTok&&hk&&hk.word) hk.word(p.ci); },Math.max(0,at)); t+=dur+(i<plan.parts.length-1?KID_GAP:0); });
    curSrc=last; last.onended=()=>{ if(curSrc===last) curSrc=null; };
    setTimeout(()=>{ if(tok===speakTok) kidSrcs=[]; fin(); },(t-ctx.currentTime)*1000+20);
  }).catch(()=>{ if(tok===speakTok&&!done) speakDev(text,onend,hk); }); }
const KID_GAP=0.07;
let kidSrcs=[];
function kidStop(){ kidSrcs.forEach(x=>{ try{ x.stop(); }catch(e){} }); kidSrcs=[]; }
// where the sound in a recording starts and ends (MP3 files carry a little silence at both ends)
function kidTrim(buf){ if(buf._t) return buf._t; const d=buf.getChannelData(0), th=0.01, sr=buf.sampleRate; let a=0,b=d.length-1;
  while(a<b&&Math.abs(d[a])<th) a++; while(b>a&&Math.abs(d[b])<th) b--;
  const st=Math.max(0,a/sr-0.01), en=Math.min(buf.duration,b/sr+0.035); return buf._t=[st,Math.max(0.05,en-st)]; }
function speakDev(text,onend,hk){ let started=false, done=false; const fin=()=>{ if(!done){ done=true; hk&&hk.end&&hk.end(); onend&&onend(); } };
  const go=(plain)=>{ const u=utter(text,plain); u.onstart=()=>{ started=true; hk&&hk.start&&hk.start(); }; if(hk&&hk.word) u.onboundary=e=>{ if(!e.name||e.name==='word') hk.word(e.charIndex); }; u.onend=fin; u.onerror=e=>{ const er=e&&e.error; if(er==='not-allowed'){ speechBlocked(); fin(); return; } if(!plain&&!started&&u._voice&&er!=='interrupted'&&er!=='canceled') retry(u); else fin(); };
    try{ if(speechSynthesis.paused) speechSynthesis.resume(); speechSynthesis.speak(u); }catch(e){ fin(); } return u; };
  const retry=u=>{ if(started||done) return; badVoices.add(u._voice); ls.set('khuluma.badVoices',[...badVoices]); try{ speechSynthesis.cancel(); }catch(e){} setTimeout(()=>go(true),60); };
  const u=go(false); if(u._voice) setTimeout(()=>{ if(!started&&!done&&!speechSynthesis.speaking&&speechOn) retry(u); },2500); }
let curAudio=null, speakTok=0;
function stopAll(){ speakTok++; kidStop(); try{speechSynthesis.cancel();}catch(e){} if(curAudio){ try{curAudio.pause();}catch(e){} curAudio=null; } if(curSrc){ try{curSrc.stop();}catch(e){} curSrc=null; } }
let curSrc=null;
function audioCtx(){ actx=actx||new (window.AudioContext||window.webkitAudioContext)(); if(actx.state==='suspended') actx.resume(); return actx; }
document.addEventListener('pointerdown',()=>{ try{ audioCtx(); }catch(e){} },{capture:true,passive:true});
async function bufferFor(k){ if(bufs.has(k)) return bufs.get(k); const b=await idb.get(k); if(!b) return null;
  const ab=await b.arrayBuffer(); const buf=await new Promise((res,rej)=>{ try{ const p=audioCtx().decodeAudioData(ab,res,rej); if(p&&p.catch) p.catch(rej); }catch(e){ rej(e); } });
  bufs.set(k,buf); return buf; }
function playBuffer(buf){ return new Promise(res=>{ try{ const ctx=audioCtx(); const src=ctx.createBufferSource(); src.buffer=buf; src.connect(ctx.destination);
  src.onended=()=>{ if(curSrc===src) curSrc=null; res(true); }; curSrc=src; src.start(); setTimeout(()=>res(true),(buf.duration+1)*1000); }catch(e){ res(false); } }); }
// 'ok' | 'missing' (file not stored on this device) | 'failed' (stored but would not play)
async function playKey(k){ if(!k) return 'missing'; let has=false;
  try{ const buf=await bufferFor(k); if(buf){ has=true; if(await playBuffer(buf)) return 'ok'; } }catch(e){ has=has||!!(await idb.get(k)); }
  const u=urls.get(k)||await mediaURL(k); if(!u) return has?'failed':'missing';
  return (await playURL(u))?'ok':'failed'; }
function tts(text){ if(!text||!('speechSynthesis' in window)) return; if(noVoice()) return voiceNote(); try{ speakU(text); }catch(e){} }
function ttsWait(text){ return new Promise(res=>{ if(!('speechSynthesis' in window)) return res(); if(noVoice()){ voiceNote(); return res(); } let done=false; const fin=()=>{if(!done){done=true;res();}};
  try{ speakU(text,fin); }catch(e){fin();} setTimeout(fin,2900+text.length*110); }); }
// resolves true when the recording played, false when the browser refused it
function playURL(u){ return new Promise(res=>{ let done=false; const fin=ok=>{ if(!done){ done=true; res(ok); } };
  try{ curAudio=new Audio(u); curAudio.onended=()=>fin(true); curAudio.onerror=()=>fin(false); curAudio.play().catch(()=>fin(false)); setTimeout(()=>fin(true),20000);}catch(e){fin(false);} }); }
let warnedAudio=false;
async function playItemAudio(it){ if(!it.audio) return false; const r=await playKey(it.audio); if(r==='ok') return true;
  if(!warnedAudio){ warnedAudio=true; toast(r==='missing'?'The recording for “'+word(it)+'” is not saved on this device. Add it again (hold the gear › Photos, voices & scenes).':'The recording for “'+word(it)+'” could not play. Try an .m4a or .mp3 file.'); }
  return false; }
function sayItems(list,whole){
  stopAll(); if(!list.length) return; const tok=speakTok; list=list.map(it=>fresh(it));
  const hasAudio=list.some(it=>it.audio);
  const text=whole?sentence(list):list.map(it=>plainW(it,settings.lang,false)).join(' ');
  if(!hasAudio){ if(!('speechSynthesis' in window)) return; if(noVoice()) return voiceNote(); try{ speakU(text,null,whole?litHooks(list,text):null); }catch(e){} return; }
  (async()=>{ for(let i=0;i<list.length;i++){ const it=list[i]; if(tok!==speakTok) return; if(whole) litChip(i); if(!(await playItemAudio(it))) await ttsWait(plainW(it,settings.lang,false)); } if(whole) litChip(-1); })();
}
// light up each word in the message while it is spoken (devices do this; it links picture, written word and sound)
function litChip(i){ $$('#msg .chip').forEach((c,j)=>c.classList.toggle('lit',j===i)); }
function litHooks(list,text){
  const low=text.toLowerCase(); let pos=0;
  const starts=list.map(it=>{ const w=plainW(it,settings.lang,false).toLowerCase().split(/\s+/)[0]; const i=w?low.indexOf(w,pos):-1; if(i>=0){ pos=i+w.length; return i; } return null; });
  starts.forEach((v,i)=>{ if(v==null) starts[i]=i?starts[i-1]:0; });
  let gotWord=false, timer=0;
  const at=ci=>{ let k=0; starts.forEach((v,i)=>{ if(ci>=v) k=i; }); litChip(k); };
  return { start(){ litChip(0); const per=1000/(13*(+settings.rate>0?+settings.rate:1)); let t=0;   // no word timing from this voice: estimate it
      timer=setInterval(()=>{ if(gotWord) return clearInterval(timer); t+=120; at(Math.floor(t/per)); },120); },
    word(ci){ gotWord=true; at(ci); }, end(){ clearInterval(timer); litChip(-1); } }; }
const sayText=t=>{ stopAll(); tts(t); };
// is a message still being spoken (voice or recording)?
const isSpeaking=()=>{ try{ if('speechSynthesis' in window&&speechSynthesis.speaking) return true; }catch(e){} return !!curSrc||!!(curAudio&&!curAudio.paused&&!curAudio.ended); };
let lastSpoken='';
if('speechSynthesis' in window){ loadVoices(); try{speechSynthesis.addEventListener('voiceschanged',loadVoices);}catch(e){} }
let actx=null;
function tone(freqs,gain=.18,step=.13){ try{ actx=actx||new (window.AudioContext||window.webkitAudioContext)(); const t0=actx.currentTime;
  freqs.forEach((f,i)=>{ const o=actx.createOscillator(),g=actx.createGain(); o.type='sine'; o.frequency.value=f; const s=t0+i*step;
    g.gain.setValueAtTime(0.0001,s); g.gain.exponentialRampToValueAtTime(gain,s+.02); g.gain.exponentialRampToValueAtTime(.0001,s+step*2.2); o.connect(g).connect(actx.destination); o.start(s); o.stop(s+step*2.4); }); }catch(e){} }

// ---------- logging ----------
function today(){ const d=new Date(); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); }
function logSel(key){ if(SES){ SES.words++; if(SES.tg.includes(key)) SES.hits[key]=(SES.hits[key]||0)+1; renderSes(); } log.selections++; log.sel[key]=(log.sel[key]||0)+1; noteWordUse(key); const t=today(); log.days[t]=(log.days[t]||0)+1; saveLog(); }

// ---------- activation ----------
let last={key:'',t:0}; let modelling=false;
let sessions=ls.get('khuluma.sessions',[]), SES=null, sesTick=0, agId='';
const PRACTICE_ACTS=new Set(['target','explore','choose','match']);
function flash(el){ el.classList.remove('fired'); void el.offsetWidth; el.classList.add('fired'); if(settings.clickSound) tone([1320],.05,.025); }
function activate(el){
  if(!el||!el.isConnected) return;
  const act=el.dataset.act, id=el.dataset.id||'', now=performance.now(), key=act+':'+id;
  if(paused&&act!=='pause') return;
  // no repeat: same button again too soon is ignored. Spelling needs double letters (ball, apple): Spell it is exempt
  // (its letters reshuffle after each pick) and keys only ignore a very fast second touch
  const guard=act==='spellpick'?0:act==='key'?Math.min(settings.guard,250):settings.guard;
  if(!el.dataset.repeat && guard>0 && last.key===key && now-last.t<guard) return;
  last={key,t:now};
  if(act!=='go') flash(el);
  switch(act){
    case 'tile':{ const it=getItem(id); if(!it) break; learnPair(msg[msg.length-1],it); msg.push(it); lastAdd=Date.now(); logSel(id); if(settings.speakEach) sayItems([it]); renderMsg(); break; }
    case 'pred':{ const it=getItem(id); if(!it) break; learnPair(msg[msg.length-1],it); msg.push(it); lastAdd=Date.now(); logSel(id); typed=''; if(settings.speakEach) sayItems([it]); renderMsg(); renderKeyboard(); break; }
    case 'key': typed+=id; renderKeyboard(); break;
    case 'kback': typed=typed.slice(0,-1); renderKeyboard(); break;
    case 'kspace': case 'kadd': commitTyped(); renderKeyboard(); break;
    case 'attn': sayText(ATTN[L()]); tone([660,880,1100,880,1100],.4,.16); document.body.classList.remove('attn'); void document.body.offsetWidth; document.body.classList.add('attn'); setTimeout(()=>document.body.classList.remove('attn'),1700); logSel('attn'); break;
    case 'pause': paused=!paused; renderUI(); renderNav(); startDwell(null); break;
    case 'go': go(id); break;
    case 'ctl': ctlRun(id); break;
    case 'again': { const h=msgHist[+id]; if(h){ if(settings.guard>0&&isSpeaking()&&lastSpoken===h.s) break; lastSpoken=h.s; msg=histItems(h); renderMsg(); noteMessage(); sayItems(msg,true); log.spoken++; log.recent.unshift({t:Date.now(),s:sentence()}); log.recent=log.recent.slice(0,40); saveLog(); rememberMsg(); if(view==='history') renderBoard(); } break; }
    case 'favsave': saveFav(); break;
    case 'form': applyForm(id); break;
    case 'letter': sayLetter(id); break;
    case 'schsay': schedSay(id); break;
    case 'schnext': schedNext(); break;
    case 'timer': timerPick(); break;
    case 'spellpick': spellPick(id,el); break;
    case 'spellhear': if(SP.it) sayItems([SP.it]); break;
    case 'spellnext': spellNew(); renderBoard(); break;
    case 'find': openFind(); break;
    case 'yn1':{ const it=getItem(id); if(!it) break; logSel(id); sayItems([it]); el.classList.remove('said'); void el.offsetWidth; el.classList.add('said'); break; }
    case 'back': back(); break;
    case 'speak': if(typed) commitTyped(); if(msg.length){ if(settings.guard>0&&isSpeaking()&&lastSpoken===sentence()) break;   // no repeat: don't restart the same message while it is still playing
      lastSpoken=sentence(); rememberMsg(); noteMessage(); sayItems(msg,true); log.spoken++; log.recent.unshift({t:Date.now(),s:sentence()}); log.recent=log.recent.slice(0,40); saveLog(); } break;
    case 'del': if(view==='keyboard'&&typed){ typed=typed.slice(0,-1); renderKeyboard(); break; } msg.pop(); if(Date.now()-lastAdd<3000){ log.undo++; saveLog(); lastAdd=0; } renderMsg(); break;
    case 'clear': msg=[]; typed=''; renderMsg(); if(view==='keyboard') renderKeyboard(); break;
    case 'share':{ const s=sentence(); if(!s) break; (navigator.clipboard?navigator.clipboard.writeText(s):Promise.reject()).then(()=>toast('Message copied'),()=>toast(s)); break; }
    case 'lang': if(settings.lang2){ const a=settings.lang; settings.lang=settings.lang2; settings.lang2=a; settings.voice=''; save(); refreshMsg(); renderAll(); sayText(LANGS[settings.lang].name); } break;
    case 'prev': case 'next': page=(page+(act==='next'?1:-1)+pages)%pages; renderBoard(); startSpot(); break;
    case 'part':{ painPart={id,part:el.dataset.part,side:el.dataset.side||null}; sayText(partName(painPart)); renderPain(); break; }
    case 'level':{ if(!painPart) break; const lv=+id, it=painItem(painPart,lv); msg.push(it); renderMsg(); sayText(word(it));
      log.pain.unshift({t:Date.now(),part:painPart.part,side:painPart.side,level:lv}); log.pain=log.pain.slice(0,200); log.selections++; saveLog();
      painPart=null; setTimeout(()=>{ if(view==='pain') renderPain(); if(settings.mode==='scan') startScan(); },500); return; }
    case 'target': hitTarget(); return;
    case 'explore': exploreHit(el); return;
    case 'choose': chooseHit(el); return;
    case 'match': matchHit(el); return;
  }
  if(settings.mode==='scan') setTimeout(startScan,30);
}
const settingsOpen=()=>!$('#timerOv').hidden||!$('#findOv').hidden||!$('#acadOv').hidden||!$('#recOv').hidden||!$('#assessOv').hidden||!$('#coachOv').hidden||!$('#settings').hidden||!$('#editor').hidden||!$('#sceneEd').hidden||!$('#watchOv').hidden||!$('#printOv').hidden||!$('#passOv').hidden;
const practiceOpen=()=>!$('#practice').hidden;
const overlayOpen=()=>settingsOpen()||practiceOpen()||!$('#auth').hidden||!$('#actOv').hidden;

const T={down:0,el:null,pressFired:null};
document.addEventListener('pointerdown',e=>{
  lastPType=e.pointerType||'mouse'; T.down=performance.now(); T.el=e.target.closest('.dwell');
  if(settings.mode==='touch'&&settings.touchAct==='press'&&!(+settings.holdMs)&&T.el&&!T.el.disabled&&!editing&&!modelling&&!overlayOpen()&&!T.el.closest('#gear2,#gearNav,#guideNav,#editbar,#settings,#sesBar')){ T.pressFired=T.el; activate(T.el); }
  if(settings.mode==='scan' && !modelling && !overlayOpen() && !editing && !e.target.closest('#gear2,#gearNav,#guideNav,#editbar,#sesBar,#modelBar,#waitOv')){ e.preventDefault(); switchSelect(); }
},true);
document.addEventListener('click',e=>{
  const el=e.target.closest('.dwell'); if(!el||el.disabled) return;
  const act=el.dataset.act;
  if(editing){ if((act==='tile'||act==='letter')&&!el.dataset.id.startsWith('scn:')) openEditor(el.dataset.id); else if(['go','back','prev','next'].includes(act)) activate(el); return; }
  const prac=PRACTICE_ACTS.has(act);
  if(settings.mode==='scan' && !prac) return;
  if(settings.mode==='touch'){
    if(T.pressFired===el){ T.pressFired=null; return; }                 // already selected when the finger touched
    if((+settings.holdMs)&&performance.now()-T.down<(+settings.holdMs)&&act==='tile') return;   // too quick: ignored as accidental
  }
  if(settings.mode==='dwell' && lastPType!=='touch'){ modeHint('App dwell is on: rest the pointer on a word until the orange ring fills. To select words by clicking, hold the gear › Access › choose Touch.'); return; }
  activate(el);
});
let hinted=0; function modeHint(t){ if(Date.now()-hinted<15000) return; hinted=Date.now(); toast(t); }
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && practiceOpen()){ closePractice(); return; }
  if(settingsOpen()||editing) return;
  if(settings.mode==='scan' && !practiceOpen()){
    const step=settings.scanMode==='step', mv=settings.swMove||' ', sl=settings.swSel||'Enter';
    if(step&&e.key===mv){ e.preventDefault(); if(!e.repeat){ if(!S.groups.length) startScan(); else stepScan(); } return; }
    if(e.key===sl||(!step&&(e.key===' '||e.key==='Enter'||e.key===mv))){ e.preventDefault(); if(!e.repeat) switchSelect(); return; } }
  if(view==='keyboard' && settings.mode!=='scan' && !practiceOpen()){
    if(e.key.length===1&&!e.metaKey&&!e.ctrlKey){ e.preventDefault(); if(e.key===' ') commitTyped(); else typed+=e.key.toLowerCase(); renderKeyboard(); }
    else if(e.key==='Backspace'){ e.preventDefault(); typed=typed.slice(0,-1); renderKeyboard(); }
    else if(e.key==='Enter'){ e.preventDefault(); activate($('.ctl.speak')); }
  }
});

// ---------- app dwell ----------
const D={el:null,start:0,raf:0,fired:false};
function startDwell(t){
  if(D.el){ D.el.classList.remove('dwelling'); D.el.style.removeProperty('--p'); }
  cancelAnimationFrame(D.raf); D.el=t||null; D.fired=false;
  if(!D.el) return;
  D.start=performance.now(); D.el.classList.add('dwelling'); D.raf=requestAnimationFrame(tick);
}
function tick(now){
  const el=D.el; if(!el||!el.isConnected){ startDwell(null); return; }
  const p=Math.max(0,Math.min(1,(now-D.start)/settings.dwell)); el.style.setProperty('--p',p);
  if(p>=1 && !D.fired){
    D.fired=true; el.classList.remove('dwelling'); el.style.setProperty('--p',0); activate(el);
    if(el.dataset.repeat && el.isConnected){ D.start=now+400; D.fired=false; el.classList.add('dwelling'); }
    else { if(PRACTICE_ACTS.has(el.dataset.act)) D.el=null; return; }
  }
  D.raf=requestAnimationFrame(tick);
}
document.addEventListener('pointerover',e=>{
  if(settings.mode!=='dwell'||e.pointerType==='touch'||settingsOpen()||editing) return;
  let t=e.target.closest('.dwell'); if(t&&t.disabled) t=null;
  if(paused&&t&&t.dataset.act!=='pause') t=null;
  if(t!==D.el) startDwell(t);
});
document.addEventListener('pointerout',e=>{ if(!e.relatedTarget) startDwell(null); });
// say the word when the child's gaze (or pointer) lands on it
const labelOf=el=>{ const l=el&&(el.querySelector('.lbl')||el.querySelector('.w')); return l?(l.firstChild&&l.firstChild.nodeType===3?l.firstChild.textContent:l.textContent).trim():''; };
let lookEl=null, lookT=0;
function sayEl(el){ const it=el.dataset.id&&getItem(el.dataset.id);
  if(it&&it.audio){ stopAll(); playItemAudio(it).then(ok=>{ if(!ok) sayText(labelOf(el)); }); return; }
  const w=labelOf(el); if(w) sayText(w); }
document.addEventListener('pointerover',e=>{
  // only for eye gaze (iPad Eye Tracking or app dwell): a mouse hovering on a touch board is not "looking"
  if(!settings.lookSpeak||!(settings.mode==='ipad'||settings.mode==='dwell')||e.pointerType==='touch'||overlayOpen()||editing||paused) return;
  const t=e.target.closest('.tile.dwell,.nx.dwell,.yn.dwell,.hot.dwell,.part.dwell,.lvl.dwell'); if(t===lookEl) return; lookEl=t; clearTimeout(lookT);
  if(t) lookT=setTimeout(()=>sayEl(t),260);
});
document.addEventListener('pointerdown',e=>{ clearTimeout(lookT); lookEl=e.target.closest&&e.target.closest('.dwell'); },true);
// CVI spotlight: one item at a time lights up and is said aloud
let spotTimer=0, spotIdx=-1;
function stopSpot(){ clearInterval(spotTimer); spotTimer=0; $$('.spot').forEach(el=>el.classList.remove('spot')); }
function spotStep(){
  if(overlayOpen()||editing) return;
  const els=[...$$('#grid .dwell'),...$$('#scene .dwell'),...$$('#yesno .dwell')].filter(el=>el.offsetParent!==null&&!el.disabled);
  $$('.spot').forEach(el=>el.classList.remove('spot')); if(!els.length||paused) return;
  spotIdx=(spotIdx+1)%els.length; const el=els[spotIdx]; el.classList.add('spot'); sayEl(el);
}
function startSpot(){ stopSpot(); if(!(settings.cvi&&settings.motion==='spotlight')||settings.mode==='scan') return; spotIdx=-1; setTimeout(spotStep,600); spotTimer=setInterval(spotStep,settings.spotMs); }

// ---------- switch scanning ----------
const S={level:0,gi:0,ii:0,loops:0,groups:[],timer:0};
function rowsOf(els){ const rows=[]; els.forEach(el=>{ const r=el.getBoundingClientRect(); if(!r.width) return; const y=r.top+r.height/2;
  let row=rows.find(g=>Math.abs(g.y-y)<Math.max(20,r.height*.4)); if(!row){ row={y,els:[]}; rows.push(row);} row.els.push(el); });
  rows.sort((a,b)=>a.y-b.y); rows.forEach(r=>r.els.sort((a,b)=>a.getBoundingClientRect().left-b.getBoundingClientRect().left)); return rows.map(r=>r.els); }
function scanGroups(){
  const g=[];
  if(view==='pain'){ if(painPart) g.push(...rowsOf($$('#pain .lvls .dwell'))); g.push(...rowsOf($$('#pain .figwrap .dwell'))); }
  else if(!sceneEl.hidden) g.push(...rowsOf($$('#scene .dwell')));
  else if(!kbdEl.hidden) g.push(...rowsOf($$('#kbd .dwell')));
  else g.push(...rowsOf($$('#grid .dwell')));
  if(!$('#pager').hidden) g.push($$('#pager .dwell'));
  if(!$('#next').hidden) g.push($$('#next .dwell'));
  if(gaze()) g.push($$('#yesno .dwell'));
  g.push($$('#msgbar .dwell').filter(el=>el.offsetParent!==null));
  if(!gaze()) g.push($$('#nav .dwell'));
  return g.filter(x=>x.length);
}
function clearScan(){ $$('.scan-grp,.scan-hi').forEach(el=>el.classList.remove('scan-grp','scan-hi')); }
function paintScan(){
  clearScan(); const g=S.groups[S.gi]; if(!g) return;
  if(S.level===0) g.forEach(el=>el.classList.add('scan-grp')); else g[S.ii].classList.add('scan-hi');
  scanCue(g);
}
// auditory scanning: a quieter, slightly faster cue voice names the lit option (the chosen word is then spoken in the normal voice)
function cueName(el){ const l=el.querySelector('.lbl,.nlbl'); return ((l&&l.textContent)||el.getAttribute('aria-label')||el.textContent||'').replace(/\p{Extended_Pictographic}|\uFE0F|\u20E3/gu,'').replace(/\s+/g,' ').trim(); }
function scanCue(g){ const m=settings.audScan; if(!m||m==='off'||!('speechSynthesis' in window)) return; let t='';
  if(S.level===1) t=cueName(g[S.ii]);
  else if(g.length===1) t=cueName(g[0]);
  else if(m==='all'){ const inGrid=g[0].closest('#grid,#scene,#kbd,#pain'); if(inGrid){ const rows=S.groups.filter(x=>x[0].closest('#grid,#scene,#kbd,#pain')); t='row '+(rows.indexOf(g)+1); }
    else t=g[0].closest('#msgbar')?'message':g[0].closest('#next')?'next words':g[0].closest('#yesno')?'yes or no':g[0].closest('#nav')?'menu':g[0].closest('#pager')?'more pages':''; }
  if(!t) return; try{ speechSynthesis.cancel(); const u=utter(t); u.volume=.6; u.rate=Math.min(1.6,settings.rate*1.15); speechSynthesis.speak(u); }catch(e){} }
function stepScan(){
  if(overlayOpen()||editing) return;
  if(S.level===0) S.gi=(S.gi+1)%S.groups.length;
  else { S.ii++; if(S.ii>=S.groups[S.gi].length){ S.ii=0; if(++S.loops>=(+settings.scanLoops||2)) S.level=0; } }
  paintScan();
}
function restartTimer(){ clearInterval(S.timer); clearTimeout(S.first); if(settings.scanMode==='step') return;   // step scanning: the child moves the light with the first switch
  S.first=setTimeout(()=>{ stepScan(); S.timer=setInterval(stepScan,settings.scan); },settings.scan+(+settings.scanFirst||0)); }
function startScan(){ if(settings.mode!=='scan'||editing||modelling) return; S.groups=scanGroups(); S.level=0; S.gi=0; S.ii=0; S.loops=0; paintScan(); restartTimer(); }
function stopScan(){ clearInterval(S.timer); clearTimeout(S.first); clearScan(); }
function switchSelect(){
  const g=S.groups[S.gi]; if(!g) return startScan();
  if(S.level===0){ if(g.length===1){ activate(g[0]); return; } S.level=1; S.ii=0; S.loops=0; paintScan(); restartTimer(); }
  else activate(g[S.ii]);
}
function applyMode(){
  if(settings.mode!=='dwell'&&settings.mode!=='ipad') paused=false;
  document.body.className='mode-'+settings.mode+(paused?' paused':'');
  startDwell(null); renderUI(); renderNav();
  if(settings.mode==='scan') startScan(); else stopScan();
  startSpot();
}

// ---------- press-and-hold ----------
function hold(btn,ms,fn){
  if(!btn||btn.dataset.hold) return; btn.dataset.hold='1';
  let t0=0,raf=0;
  const reset=()=>{cancelAnimationFrame(raf);t0=0;btn.style.setProperty('--p',0);};
  const loop=now=>{ const p=Math.min(1,(now-t0)/ms); btn.style.setProperty('--p',p); if(p>=1){reset();fn();return;} raf=requestAnimationFrame(loop); };
  btn.addEventListener('pointerdown',e=>{ e.preventDefault(); e.stopPropagation(); t0=performance.now(); raf=requestAnimationFrame(loop); });
  ['pointerup','pointerleave','pointercancel'].forEach(ev=>btn.addEventListener(ev,reset));
  btn.addEventListener('contextmenu',e=>e.preventDefault());
  btn.addEventListener('keydown',e=>{ if(e.key==='Enter'&&e.shiftKey){ e.preventDefault(); fn(); } });
}
function toast(t){ const el=$('#toast'); el.textContent=t; el.classList.add('on'); clearTimeout(toast.t); toast.t=setTimeout(()=>el.classList.remove('on'),2600); }
hold($('#gear2'),1500,openSettings);
$('#gear2').addEventListener('click',()=>toast('Press and hold for 1.5 seconds to open carer settings'));

// ---------- settings ----------
function showTab(name){ $$('.tab').forEach(t=>t.setAttribute('aria-selected',t.dataset.tab===name)); wsHeader(name); $$('[data-panel]').forEach(p=>p.hidden=p.dataset.panel!==name);
  if(name==='quick'){ renderQuick(); renderAcadNote(); } if(name==='control') renderCtl(); if(name==='review'&&window.khulumaReview) khulumaReview.render(); if(name==='schedule') renderSchedSet(); if(name==='account') cloudChanged('account-tab'); if(name==='insights') renderInsights(); if(name==='training') renderZoneMap(); if(name==='board'){ renderGramDemo(); renderCoreMap(); } if(name==='assess') renderAssess(); if(name==='goals'){ $('#glEdit').hidden=true; renderGoals(); } if(name==='setup'){ renderVersions(); renderProfiles(); } if(name==='personal'){ renderSceneList(); renderRecList(); renderPhotoUse(); } }
$$('.tab').forEach(t=>t.addEventListener('click',()=>showTab(t.dataset.tab)));
function openSettings(tab){ wsChild(); stopScan(); stopSpot(); startDwell(null); stopAll(); syncSettings(); $('#settings').hidden=false; cloudChanged('settings-open');
  let name=typeof tab==='string'?tab:(($$('.tab').find(t=>t.getAttribute('aria-selected')==='true')||{dataset:{tab:'quick'}}).dataset.tab);
  if(role==='parent'&&($$('.tab').find(t=>t.dataset.tab===name)||{dataset:{}}).dataset.tier==='therapist') name='personal';
  showTab(name); if(name==='quick') renderQuick(); }
function closeSettings(){ $('#settings').hidden=true; save(); renderAll(); applyMode(); }
$('#closeSettings').addEventListener('click',closeSettings);
$('#lang').innerHTML=Object.entries(LANGS).map(([k,v])=>`<option value="${k}">${v.name}${voiceSoon(k)?' (voice coming soon)':''}</option>`).join('');
{ const std=Object.keys(ITEMS).filter(k=>!ADV_TOPICS[k.split(':')[0]]&&!/^(abc|scn):/.test(k)).length, all=Object.keys(ITEMS).filter(k=>!/^(abc|scn):/.test(k)).length;
  $('#vocab').innerHTML=`<option value="standard">Standard (${std} words)</option><option value="advanced">Advanced (${all} words)</option>`; }
$('#gridSize').innerHTML=GRIDS.map(([v,n])=>`<option value="${v}">${n}</option>`).join('')+'<option value="custom">Choose my own…</option>';
const fmt={dwell:v=>(v/1000).toFixed(1)+' s',scan:v=>(v/1000).toFixed(1)+' s',guard:v=>v?(v/1000).toFixed(v%1000?1:0)+' s':'Off',rate:v=>Number(v).toFixed(2)+'×'};
const BOOLS=['clickSound','plate','teen','forms','labels','speakEach','hc','showL2','restBtn','skipWeak','simpleBody','mirror','grammar','sil','lookSpeak','suggest','bubble','bLight','bHide'];
fmt.spotMs=v=>(v/1000).toFixed(1)+' s';
function syncSettings(){
  $$('#modes .mode').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===settings.mode));
  $('#audScan').value=settings.audScan||'off';
  ['touchAct','scanMode','grow','finalGrid'].forEach(k=>$('#'+k).value=settings[k]); $('#scanLoops').value=String(settings.scanLoops||2);
  $('#holdMs').value=settings.holdMs||0; $('#holdMsOut').textContent=(+settings.holdMs)?(settings.holdMs/1000).toFixed(1)+' s':'Off';
  $('#scanFirst').value=settings.scanFirst||0; $('#scanFirstOut').textContent=(+settings.scanFirst)?'+'+(settings.scanFirst/1000).toFixed(2).replace(/0$/,'')+' s':'None';
  $('#swMove').textContent=keyName(settings.swMove); $('#swSel').textContent=keyName(settings.swSel); $('#swMoveBtn').hidden=settings.scanMode!=='step';
  $('#finalRow').hidden=settings.grow!=='fixed';
  ['dwell','scan','guard','rate'].forEach(k=>{ $('#'+k).value=settings[k]; $('#'+k+'Out').textContent=fmt[k](settings[k]); });
  $('#lang').value=settings.lang;
  $('#lang2').innerHTML='<option value="">None</option>'+Object.entries(LANGS).filter(([k])=>k!==settings.lang).map(([k,v])=>`<option value="${k}">${v.name}</option>`).join('');
  $('#lang2').value=settings.lang2; $('#gridSize').value=GRID_IDS.includes(settings.grid)?settings.grid:'custom'; syncGridCustom();
  $('#vocab').value=settings.vocab; $('#tileStyle').value=settings.tileStyle; $('#tint').value=settings.tint||'bright'; $('#look').value=settings.look||'device'; $('#symSet').value=settings.symbols||'fluent'; $('#cviPics').value=settings.cviPics||'hc'; $('#sil').disabled=settings.cviPics!=='emoji'; $('#skin').value=String(settings.skin||0); renderSkin(); $('#wordSize').value=settings.wordSize; $('#wordSizeOut').textContent=settings.wordSize+'%'; $('#tileSize').value=settings.tileSize; $('#tileSizeOut').textContent=settings.tileSize>=100?'Fill the space':settings.tileSize+'%'; $('#layout').value=settings.layout; $('#hs').value=settings.hs;
  BOOLS.forEach(k=>$('#'+k).checked=!!settings[k]);
  $('#partnerOn').checked=settings.partner;
  $('#cvi').checked=!!settings.cvi; $('#cviGrid').value=settings.cviGrid; $('#ynPos').value=settings.ynPos||''; $('#motion').value=settings.motion; $('#field').value=settings.field;
  $('#spotMs').value=settings.spotMs; $('#spotMsOut').textContent=fmt.spotMs(settings.spotMs);
  [['bOut','px'],['bGap','px'],['cviText','%']].forEach(([k,u])=>{ $('#'+k).value=settings[k]; $('#'+k+'Out').textContent=settings[k]+(u==='%'?'%':' px'); });
  $('#cviFont').value=settings.cviFont;
  $('#swatches').innerHTML=CVI_COLOURS.map(([c,n])=>`<button class="sw" style="--c:${c}" data-col="${c}" aria-label="${n}" aria-pressed="${settings.cviColour===c}"></button>`).join('');
  renderPreview();
  const w=weakZones().filter(Boolean).length, have=zoneStats().filter(v=>v!=null).length;
  $('#skipWeakNote').textContent= have<5 ? 'Play Gaze training › Target first so the board knows which spots are hard to reach' :
    (w?`${w} hard-to-reach area${w>1?'s':''} found on the gaze map`:'The gaze map shows no hard-to-reach areas');
  fillVoiceSelect();
}
$$('#modes .mode').forEach(b=>b.addEventListener('click',()=>{ settings.mode=b.dataset.mode; syncSettings(); save(); }));
function keyName(k){ return k===' '?'Space':k||'–'; }
['touchAct','scanMode'].forEach(k=>$('#'+k).addEventListener('change',e=>{ settings[k]=e.target.value; save(); syncSettings(); applyMode(); }));
$('#scanLoops').addEventListener('change',e=>{ settings.scanLoops=+e.target.value; save(); });
['holdMs','scanFirst'].forEach(k=>$('#'+k).addEventListener('input',e=>{ settings[k]=+e.target.value; save(); syncSettings(); }));
$('#grow').addEventListener('change',e=>{ snapshot('Before changing how the board grows'); settings.grow=e.target.value; save(); syncSettings(); renderAll();
  toast(settings.grow==='fixed'?'Words now stay in place: the board keeps its full size and new words fill the gaps.':'The board now resizes: buttons are bigger on small boards, and words move when you change the size.'); });
$('#finalGrid').addEventListener('change',e=>{ snapshot('Before changing the full board size'); settings.finalGrid=e.target.value; save(); syncSettings(); renderAll(); toast('Choose the full size once and keep it: changing it moves words.'); });
let listenFor=null;
[['swMoveBtn','swMove'],['swSelBtn','swSel']].forEach(([b,k])=>$('#'+b).addEventListener('click',()=>{ listenFor=k; $$('.swkeys .btn').forEach(x=>x.classList.toggle('listening',x.id===b)); $('#'+k).textContent='press the switch…'; }));
document.addEventListener('keydown',e=>{ if($('#settings').hidden) return;
  if(listenFor){ e.preventDefault(); settings[listenFor]=e.key; listenFor=null; $$('.swkeys .btn').forEach(x=>x.classList.remove('listening')); save(); syncSettings(); return; }
  const t=$('#swTest'); if(t&&!t.closest('[hidden]')&&!/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName)){ t.dataset.n=(+t.dataset.n||0)+1; t.classList.add('on'); t.textContent=`${keyName(e.key)} · ${t.dataset.n} press${t.dataset.n>1?'es':''}`; clearTimeout(t._t); t._t=setTimeout(()=>t.classList.remove('on'),300); if(e.key===' ') e.preventDefault(); } },true);
$('#swTest').addEventListener('pointerdown',e=>{ const t=e.currentTarget; t.dataset.n=(+t.dataset.n||0)+1; t.classList.add('on'); t.textContent=`Click · ${t.dataset.n} press${t.dataset.n>1?'es':''}`; clearTimeout(t._t); t._t=setTimeout(()=>t.classList.remove('on'),300); });
$('#audScan').addEventListener('change',e=>{ settings.audScan=e.target.value; save(); if(settings.audScan!=='off'&&settings.scan<2000) toast('Tip: set the scan speed to 2 s or more so the cue can finish.'); });
['dwell','scan','guard'].forEach(k=>$('#'+k).addEventListener('input',e=>{ settings[k]=+e.target.value; $('#'+k+'Out').textContent=fmt[k](settings[k]); save(); }));
$('#rate').addEventListener('input',e=>{ settings.rate=+e.target.value; $('#rateOut').textContent=fmt.rate(settings.rate); save(); });
$('#lang').addEventListener('change',e=>{ settings.lang=e.target.value; if(settings.lang2===settings.lang) settings.lang2=''; settings.voice=''; refreshMsg(); syncSettings(); save(); renderGramDemo(); renderCoreMap(); voiceStatus(); if(noVoice()){ warnedVoice=''; voiceNote(); } });
$('#lang2').addEventListener('change',e=>{ settings.lang2=e.target.value; save(); });
function syncGridCustom(){ const [c,r]=settings.grid.split('x').map(Number), cu=$('#gridSize').value==='custom';
  $('#gridCustom').hidden=!cu; $('#gCols').value=c; $('#gRows').value=r; $('#gColsOut').textContent=c; $('#gRowsOut').textContent=r;
  $('#gridTotal').textContent=c*r+' buttons per page'; }
$('#gridSize').addEventListener('change',e=>{ settings.words='core'; if(e.target.value!=='custom') settings.grid=e.target.value; page=0; save(); syncGridCustom(); renderCoreMap(); });
['gCols','gRows'].forEach(id=>$('#'+id).addEventListener('input',()=>{ settings.grid=$('#gCols').value+'x'+$('#gRows').value; page=0; save(); syncGridCustom(); renderCoreMap(); }));
$('#wordSize').addEventListener('input',e=>{ settings.wordSize=+e.target.value; $('#wordSizeOut').textContent=settings.wordSize+'%'; save(); });
$('#vocab').addEventListener('change',e=>{ settings.vocab=e.target.value; save(); });
$('#tileStyle').addEventListener('change',e=>{ settings.tileStyle=e.target.value; save(); });
$('#tint').addEventListener('change',e=>{ settings.tint=e.target.value; save(); });
$('#look').addEventListener('change',e=>{ settings.look=e.target.value; settings.lookSet=true; save(); applyMode(); renderAll(); });
$('#cviPics').addEventListener('change',e=>{ settings.cviPics=e.target.value; $('#sil').disabled=settings.cviPics!=='emoji'; save(); renderAll(); renderNext(); renderPreview(); warmSyms(); });
$('#symSet').addEventListener('change',e=>{ settings.symbols=e.target.value; save(); renderAll(); renderNext(); renderSkin(); warmSyms(); });
$('#skin').addEventListener('change',e=>{ settings.skin=+e.target.value; save(); renderAll(); renderNext(); renderSkin(); });
// a row of the people symbols in each skin tone, so parents can see the choice
function renderSkin(){ const box=$('#skinPrev'); if(!box) return; const off=settings.symbols==='device';
  $('#skin').disabled=off; box.innerHTML=off?'':['🙋','👩','👨','👧','🧒'].map(e=>E(e)).join(''); }
$('#tileSize').addEventListener('input',e=>{ settings.tileSize=+e.target.value; $('#tileSizeOut').textContent=settings.tileSize>=100?'Fill the space':settings.tileSize+'%'; save(); });
$('#layout').addEventListener('change',e=>{ settings.layout=e.target.value; hist=[]; page=0;
  if(settings.layout==='yesno'){ view='yesno'; } else if(gaze()){ view=homeView(); if(['8x6','10x6','6x5'].includes(settings.grid)) settings.grid='4x4'; } else { view='core'; }
  save(); syncSettings(); renderCoreMap(); });
$('#hs').addEventListener('change',e=>{ settings.hs=e.target.value; save(); });
BOOLS.forEach(k=>$('#'+k).addEventListener('change',e=>{ settings[k]=e.target.checked; save(); if(k==='plate') $('#app').classList.toggle('plate',settings.plate); if(k==='grammar') renderGramDemo(); if(['sil','bubble','bLight','bHide'].includes(k)) renderPreview(); }));
$('#partnerOn').addEventListener('change',e=>{ settings.partner=e.target.checked; save(); });
$('#cvi').addEventListener('change',e=>{ settings.cvi=e.target.checked; hist=[]; page=0; view=homeView();
  // CVI turns on "say the word when looked at"; turning CVI off puts back what it was before
  if(settings.cvi){ if(settings.dwell<1800) settings.dwell=2000; settings.lookSpeak0=!!settings.lookSpeak; settings.lookSpeak=true; }
  else if('lookSpeak0' in settings){ settings.lookSpeak=settings.lookSpeak0; delete settings.lookSpeak0; }
  save(); syncSettings(); });
[['bOut','px'],['bGap','px'],['cviText','%']].forEach(([k,u])=>$('#'+k).addEventListener('input',e=>{ settings[k]=+e.target.value; $('#'+k+'Out').textContent=settings[k]+(u==='%'?'%':' px'); save(); renderPreview(); }));
$('#cviFont').addEventListener('change',e=>{ settings.cviFont=e.target.value; save(); renderPreview(); });
$('#ynPos').addEventListener('change',e=>{ settings.ynPos=e.target.value; settings.ynSet=1; save(); });
$('#cviGrid').addEventListener('change',e=>{ settings.cviGrid=e.target.value; if(!STARTER[settings.cviGrid]) settings.words='core'; page=0; save(); });
$('#motion').addEventListener('change',e=>{ settings.motion=e.target.value; save(); renderPreview(); });
$('#field').addEventListener('change',e=>{ settings.field=e.target.value; save(); });
$('#spotMs').addEventListener('input',e=>{ settings.spotMs=+e.target.value; $('#spotMsOut').textContent=fmt.spotMs(settings.spotMs); save(); });
$('#swatches').addEventListener('click',e=>{ const b=e.target.closest('[data-col]'); if(!b) return; settings.cviColour=b.dataset.col; save(); syncSettings(); });
function renderPreview(){ const p=$('#cviPreview'); if(!p) return;
  p.className='preview-wrap cvi'+(settings.sil?' sil':'')+(settings.motion==='gentle'?' motion-gentle':'');
  p.style.setProperty('--cvi',settings.cviColour); applyCviText(p);
  const a=getItem('drinks:water'), b=getItem('food:banana');
  p.innerHTML=tileHTML(a,'spot').replace(/ dwell/,'').replace(/ data-act="tile"/,'')+tileHTML(b).replace(/ dwell/,'').replace(/ data-act="tile"/,''); }
$('#voice').addEventListener('change',e=>{ settings.voice=e.target.value; save(); voiceStatus(); kidWarm(); });
$('#testVoice').addEventListener('click',()=>sayText(SAMPLE[L()]));
function fillVoiceSelect(){
  const sel=$('#voice'); if(!sel) return;
  const code=settings.lang, match=langVoices(code), rest=voices.filter(v=>!match.includes(v));
  const opt=v=>`<option value="${esc(v.voiceURI)}">${esc(v.name)} (${esc(v.lang)})</option>`;
  const kids=code==='en'&&typeof KIDV!=='undefined'?`<optgroup label="Khuluma child voices"><option value="kid:girl">Child voice: girl</option><option value="kid:boy">Child voice: boy</option></optgroup>`:'';
  sel.innerHTML=`<option value="">Automatic (best match)</option>`+kids+(match.length?`<optgroup label="${LANGS[code].name}">${match.map(opt).join('')}</optgroup>`:'')+(rest.length?`<optgroup label="Other voices">${rest.map(opt).join('')}</optgroup>`:'');
  sel.value=settings.voice||''; if(sel.value!==(settings.voice||'')&&/^kid:/.test(settings.voice||'')) sel.value=''; voiceStatus();
}
function voiceStatus(){
  const el=$('#voiceStatus'); if(!el) return;
  if(!('speechSynthesis' in window)){ el.textContent='This browser cannot speak aloud. Open the board in Safari on the iPad.'; return; }
  const n=LANGS[settings.lang].name;
  if(kidWho()){ el.textContent=`Khuluma child voice (${kidWho()}): every board word is recorded in a child’s voice and plays without internet once it has been played. Words that are typed or not on the board use the device voice.`; return; }
  if(voiceSoon()&&!langVoices(settings.lang).length){ el.textContent=`The ${n} voice is coming soon. Until then the board stays quiet for words without a recording: record your own voice for each word in Photos, voices & scenes. Words and sentences already show in ${n}.`; return; }
  el.textContent= langVoices(settings.lang).length ? `${n} voice available on this device.` :
    `No ${n} computer voice on this device yet. On the iPad: Settings → Accessibility → Spoken Content → Voices → ${n}. Family recordings on each button also give a natural voice.`;
}
function renderGramDemo(){
  const k=s=>s.split(' ').map(x=>ITEMS[x]);
  const ex=['core:i core:not core:want core:eat food:bread','core:what core:you core:want','core:i core:like core:play toys:ball','core:i core:can core:not core:play','core:where core:she core:go','core:i core:need drinks:juice'];
  $('#gramDemo').innerHTML=ex.map(s=>{ const list=k(s); return `<div><span>${esc(list.map(it=>it.w[L()]).join(' + '))}</span><span>${LC.map(l=>`<b>${LANGS[l].code}</b> ${esc(compose(list,l,settings.grammar))}`).join('<br>')}</span></div>`; }).join('');
}
function renderCoreMap(){
  const B=boardKeys(), c=B.c, keys=B.keys.map((k,i)=>B.shown[i]?k:null);
  $('#coreMap').innerHTML=`<p class="note-text" style="margin:4px 0 8px">Core words at this size:</p><div class="coremap" style="grid-template-columns:repeat(${c},minmax(54px,1fr))">${keys.map(k=>{const it=k&&ITEMS[k]; return it?`<span class="fk-${it.c}">${esc(it.w[L()])}</span>`:'<span class="empty"></span>';}).join('')}</div>`;
}

// ---------- word editor ----------
let ed=null;
function startEditing(){ editing=true; $('#settings').hidden=true; $('#editbar').hidden=false; stopScan(); startDwell(null); renderAll(); }
function stopEditing(){ editing=false; $('#editbar').hidden=true; renderAll(); applyMode(); }
$('#startEdit').addEventListener('click',startEditing);
$('#editDone').addEventListener('click',stopEditing);
$('#addWord').addEventListener('click',()=>openEditor(null));
// ---------- quick setup: board size ladder, personal words, voice ----------
const PERSONAL_PRESETS=[['Mom','family','👩'],['Dad','family','👨'],['Brother','family','👦'],['Sister','family','👧'],['Granny','family','👵'],['Grandpa','family','👴'],
  ['Our pet','family','🐕'],['Friend','friends','🧒'],['Teacher','school','🧑‍🏫'],['Favourite food','foods','🍕'],['Favourite toy','leisure','🧸'],['Home','places','🏠']];
// the core page: in "words stay in place" the grid is the full board size and only the words for the current step are shown
function growsInPlace(){ return settings.grow==='fixed'&&!settings.cvi&&!firstWords()&&settings.layout!=='gaze'; }
function boardKeys(){ const [c,r]=dims();
  if(!growsInPlace()) { const keys=coreLayout(c,r,firstWords()); return {c,r,keys,shown:keys.map(()=>true)}; }
  let [fc,fr]=settings.finalGrid.split('x').map(Number); if(c*r>fc*fr){ fc=c; fr=r; }
  const keys=coreLayout(fc,fr,false), vis=new Set(coreLayout(c,r,false)); return {c:fc,r:fr,keys,shown:keys.map(k=>vis.has(k))}; }
function curSize(){ const [c,r]=dims(); return {g:c+'x'+r,n:c*r,first:firstWords()}; }
function setBoardSize(g){
  const n=g.split('x').reduce((x,y)=>x*y,1); snapshot('Before changing the board size');
  if(settings.grow==='fixed'&&!settings.cvi&&n>9){ const [fc,fr]=settings.finalGrid.split('x').map(Number); if(n>fc*fr){ settings.finalGrid=g; toast(`The full board is now ${n} buttons. Words move once to make room; after this they stay in place.`); } }
  if(settings.cvi) settings.cviGrid=g; else { settings.grid=g; if(settings.layout==='yesno') settings.layout='core'; }
  settings.words=n<=9?'first':'core'; hist=[]; page=0; view=homeView(); save(); syncSettings(); renderQuick(); renderAll();
}
function renderLadder(){
  const box=$('#ladder'); if(!box) return; const cur=curSize(), steps=settings.cvi?LADDER.filter(([n])=>n<=9):LADDER;
  const btn=([n,g])=>`<button class="lad" role="radio" data-g="${g}" aria-checked="${cur.g===g&&(n>9||cur.first)}" aria-label="${n} button${n>1?'s':''}">${n}</button>`;
  const first=steps.filter(([n])=>n<=9), core=steps.filter(([n])=>n>9);
  box.innerHTML=`<div class="grp"><span>First words</span><div>${first.map(btn).join('')}</div></div>`+(core.length?`<div class="grp"><span>Core words</span><div>${core.map(btn).join('')}</div></div>`:'');
  box.querySelectorAll('.lad').forEach(b=>b.onclick=()=>setBoardSize(b.dataset.g));
  const B=boardKeys(), c=B.c, keys=B.keys.map((k,i)=>B.shown[i]?k:null);
  $('#ladderPreview').innerHTML=`<div class="lprev${settings.cvi?' cvi':''}" style="grid-template-columns:repeat(${c},minmax(0,1fr));--cvi:${settings.cviColour}">${keys.map(k=>{ const it=getItem(k); return `<span class="${settings.cvi?'':'fk-'+(it?it.c:'n')}" title="${it?esc(word(it)):''}">${it?esc(c>6?(it.e||word(it)):(it.e?it.e+' ':'')+word(it)):''}</span>`; }).join('')}</div>`;
  $('#ladderNote').textContent=firstWords()?`First words: ${cur.n} button${cur.n>1?'s':''}. Each step adds words around the ones the child already knows.`
    :(STARTER[cur.g]?`${cur.n} core words (chosen in Board & language). Tap a number above to switch to the First words set.`:(growsInPlace()?`Core words: ${cur.n} of ${(()=>{ const [fc,fr]=settings.finalGrid.split('x').map(Number); return Math.max(fc*fr,cur.n); })()} showing. The board keeps its full size; new words appear in the empty spaces and every word stays exactly where it is.`:`Core words: ${cur.n} buttons. Bigger boards add columns and rows, and every word keeps its order.`))+(settings.cvi?' CVI mode uses up to 9.':'');
}
function renderPersonalChips(){
  const box=$('#personalChips'); if(!box) return; const have=new Set(custom.map(c=>(c.label||'').toLowerCase()));
  box.innerHTML=PERSONAL_PRESETS.map(([l,g,e],i)=>{ const done=have.has(l.toLowerCase())||custom.some(c=>c.e===e&&c.group===g); return `<button class="pchip${done?' done':''}" data-i="${i}"><span aria-hidden="true">${e}</span>${esc(l)}${done?' <span class="ok">✓</span>':''}</button>`; }).join('');
  box.querySelectorAll('.pchip').forEach(b=>b.onclick=()=>{ const [l,g,e]=PERSONAL_PRESETS[+b.dataset.i]; openEditor(null); if(!ed) return;
    ed.label=['Favourite food','Favourite toy','Our pet','Friend','Teacher'].includes(l)?'':l; ed.e=e; ed.group=g;
    $('#edLabel').value=ed.label; $('#edLabel').placeholder={'Favourite food':'e.g. Pizza, Pap','Favourite toy':'e.g. Teddy, Ball','Our pet':'e.g. Rusty','Friend':'e.g. Thabo','Teacher':'e.g. Mrs Naidoo'}[l]||l;
    $('#edEmoji').value=e; $('#edGroup').value=g; edPreview(); setTimeout(()=>$('#edLabel').focus(),50); });
}
function renderQsVoice(){
  const box=$('#qsVoice'); if(!box) return; const n=LANGS[settings.lang].name;
  if(!('speechSynthesis' in window)){ box.innerHTML='<p class="note-text">This browser cannot speak aloud. Use Safari on iPad or Mac, or Chrome or Edge on a computer.</p>'; return; }
  if(settings.lang!=='en'){ box.innerHTML=`<p class="note-text">The ${esc(n)} voice is coming soon. Until then, record your own voice for each word (tap a person above, or use ✏️ to choose any button).</p>`; return; }
  const za=langVoices('en').filter(v=>/ZA/i.test(v.lang)), cur=pickVoice();
  if(za.length){ const using=cur&&/ZA/i.test(cur.lang);
    box.innerHTML=using?`<p class="note-text">✅ Khuluma speaks with a South African English voice: <b>${esc(cur.name)}</b>.</p>`
      :`<p class="note-text">A South African English voice (<b>${esc(za[0].name)}</b>) is on this device, but another voice is chosen.</p><div class="btns"><button class="btn primary" id="qsUseZA">Use the South African voice</button></div>`;
    if($('#qsUseZA')) $('#qsUseZA').onclick=()=>{ settings.voice=za[0].voiceURI; save(); renderQsVoice(); fillVoiceSelect(); sayText('Hello. I am ready to talk.'); };
    return; }
  box.innerHTML=`<p class="note-text">This device has no South African English voice yet, so Khuluma uses ${cur?'<b>'+esc(cur.name)+'</b>':'the default voice'}. Add the free South African voice (Tessa on Apple devices) once:</p>
    <ul class="vguide"><li><b>iPad or iPhone:</b> Settings › Accessibility › Spoken Content › Voices › English › English (South Africa) › Tessa › download.</li>
    <li><b>Mac:</b> System Settings › Accessibility › Spoken Content › System voice › Manage Voices… › English (South Africa) › tick Tessa.</li>
    <li><b>Windows:</b> open Khuluma in Microsoft Edge, which includes South African English voices.</li></ul>
    <div class="btns" style="margin-top:12px"><button class="btn" id="qsVoiceCheck">I have added it: check again</button></div>`;
  $('#qsVoiceCheck').onclick=()=>{ loadVoices(); setTimeout(()=>{ renderQsVoice(); toast(langVoices('en').some(v=>/ZA/i.test(v.lang))?'South African voice found':'Not found yet. Close and reopen Khuluma after downloading.'); },400); };
}
function renderQuick(){ renderLadder(); renderPersonalChips(); renderQsVoice(); }
$('#qsAdd').addEventListener('click',()=>openEditor(null));
$$('[data-watch]').forEach(b=>b.addEventListener('click',()=>{ $('#watchFrame').src='/help/watch/#'+b.dataset.watch; $('#watchOv').hidden=false; }));
$('#watchClose').addEventListener('click',()=>{ $('#watchOv').hidden=true; $('#watchFrame').src='about:blank'; });
$('#qsEdit').addEventListener('click',startEditing);

$('#edGroup').innerHTML=PERSONAL.map(([g,e,n])=>`<option value="${g}">${e} ${n[0]}</option>`).join('');
// signed-in parents may add and change personal words; the therapist sets up everything else
let role='';
function setRole(r){ role=r||''; document.documentElement.classList.toggle('role-parent',role==='parent'); }
function openEditor(key){
  $('#edLabel').maxLength=40;
  if(role==='parent'&&key&&!key.startsWith('mine:')){ toast('The therapist sets up this button. You can add and change personal words.'); return; }
  if(key&&key.startsWith('typed:')) return;
  const isNew=!key, it=isNew?{key:null,e:'💛',w:['',''],c:'n',custom:true}:getItem(key); if(!it) return;
  const cw=key&&key.startsWith('mine:')?custom.find(z=>'mine:'+z.id===key):null;
  const own=isNew?it:ownItem(key);
  ed={key,isNew,custom:!!it.custom,label:it.custom?it.w[0]:((ov[key]?.labelL||{})[settings.lang]||''),lang:settings.lang,e:it.e,img:it.img||'',audio:own.audio||'',hidden:!!it.hidden,newMedia:[],base:it,group:cw?cw.group:(view.startsWith('pgroup:')?view.slice(7):'family')};
  $('#edTitle').textContent=(isNew?'Add a personal word':'Edit button')+' · '+LANGS[settings.lang].name;
  $('#edLabel').value=ed.label; $('#edLabel').placeholder=it.custom?'e.g. Bongi, Rusty the dog, Spur':word(Object.assign({},it,{label:''}));
  $('#edEmoji').value=ed.e; $('#edHide').checked=ed.hidden; $('#edGroup').value=ed.group;
  $('#edGroupWrap').hidden=!ed.custom; $('#edHideWrap').hidden=ed.custom; $('#edDelete').hidden=!ed.custom||isNew;
  $('#editor').hidden=false; edPreview();
}
function edPreview(){
  const lbl=ed.custom?(ed.label||'New word'):ed.label;
  const it=Object.assign({},ed.base,{label:lbl,e:ed.e||ed.base.e,img:ed.img,audio:ed.audio,key:'preview'});
  $('#edPreview').innerHTML=tileHTML(it).replace('class="tile dwell','class="tile').replace(/ data-act="tile"/,'').replace('<button','<div').replace(/<\/button>$/,'</div>');
  $('#edPhotoState').textContent=ed.img?'Photo added':'No photo'; const ln=LANGS[ed.lang].name, ww=(ed.custom?ed.label:(ed.label||word(Object.assign({},ed.base,{label:''}),ed.lang)))||'this word';
  $('#edAudioState').textContent=ed.audio?`${ln} recording for “${ww}”. It only plays when the board is in ${ln}.`:`No ${ln} recording for “${ww}” yet. To record the other language, switch the board language first.`;
  $('#edPhotoDel').hidden=!ed.img; $('#edAudioDel').hidden=!ed.audio; $('#edAudioPlay').hidden=!ed.audio;
}
$('#edLabel').addEventListener('input',e=>{ ed.label=e.target.value; edPreview(); });
$('#edEmoji').addEventListener('input',e=>{ ed.e=e.target.value.trim(); edPreview(); });
$('#edGroup').addEventListener('change',e=>{ ed.group=e.target.value; });
$('#edHide').addEventListener('change',e=>{ ed.hidden=e.target.checked; });
$('#edPhotoBtn').addEventListener('click',()=>{ if(!photoFull(ed.img)) $('#edPhoto').click(); });
$('#edAudioBtn').addEventListener('click',()=>$('#edAudio').click());
async function shrinkImage(file,max=520){
  const url=URL.createObjectURL(file);
  try{ const img=await new Promise((res,rej)=>{const i=new Image(); i.onload=()=>res(i); i.onerror=rej; i.src=url;});
    const s=Math.min(1,max/Math.max(img.naturalWidth,img.naturalHeight)); const c=document.createElement('canvas');
    c.width=Math.round(img.naturalWidth*s); c.height=Math.round(img.naturalHeight*s); c.getContext('2d').drawImage(img,0,0,c.width,c.height);
    const blob=await new Promise(res=>c.toBlob(b=>res(b||file),'image/jpeg',.84));
    return {blob,w:c.width,h:c.height};
  } finally { URL.revokeObjectURL(url); }
}
$('#edPhoto').addEventListener('change',async e=>{ const f=e.target.files[0]; e.target.value=''; if(!f) return; if(photoFull(ed.img)) return;
  try{ const {blob}=await shrinkImage(f); const k=uid('img'); await idb.put(k,blob); await mediaURL(k); ed.newMedia.push(k); ed.img=k; edPreview(); }
  catch(err){ toast('That photo could not be opened. Try a JPEG or PNG.'); } });
$('#edAudio').addEventListener('change',async e=>{ const f=e.target.files[0]; e.target.value=''; if(!f) return;
  if(f.size>8e6){ toast('That recording is too long. Keep it under about a minute.'); return; }
  const k=uid('aud'); await idb.put(k,f); await mediaURL(k); ed.newMedia.push(k); ed.audio=k; edPreview();
  if((await playKey(k))!=='ok') toast('This file could not be played here. Try an .m4a or .mp3 recording.'); });
$('#edPhotoDel').addEventListener('click',()=>{ ed.img=''; edPreview(); });
$('#edAudioDel').addEventListener('click',()=>{ ed.audio=''; edPreview(); });
$('#edAudioPlay').addEventListener('click',async()=>{ stopAll(); const r=await playKey(ed.audio); if(r!=='ok') toast(r==='missing'?'This recording is not saved on this device.':'This recording could not play. Try an .m4a or .mp3 file.'); });
function closeEditor(){ if(rec) stopRec(); $('#editor').hidden=true; ed=null; }
// record straight into Khuluma (works when Khuluma runs as its own website or app; Claude's viewer blocks the microphone)
const inClaudeFrame=(()=>{ try{ return window.self!==window.top; }catch(e){ return true; } })();
let rec=null, recChunks=[], recStream=null, recTimer=0;
async function startRec(){
  if(!navigator.mediaDevices||!window.MediaRecorder){ toast('This browser cannot record. Choose a voice memo file instead.'); return; }
  try{ recStream=await navigator.mediaDevices.getUserMedia({audio:true}); }
  catch(e){ toast(inClaudeFrame?'The microphone is blocked inside Claude. Choose a voice memo file, or open Khuluma as its own website to record here.':'Allow the microphone for this site, then press Record again.'); return; }
  const mime=['audio/mp4','audio/webm;codecs=opus','audio/webm'].find(m=>MediaRecorder.isTypeSupported&&MediaRecorder.isTypeSupported(m))||'';
  rec=new MediaRecorder(recStream,mime?{mimeType:mime}:undefined); recChunks=[];
  rec.ondataavailable=e=>{ if(e.data&&e.data.size) recChunks.push(e.data); };
  rec.start(); const b=$('#edRec'); b.classList.add('on'); b.textContent='■ Stop recording';
  recTimer=setTimeout(()=>{ if(rec) finishRec(); },15000);
}
function stopRec(){ return new Promise(res=>{ clearTimeout(recTimer); if(!rec) return res(null);
  const r=rec; r.onstop=()=>{ const blob=new Blob(recChunks,{type:r.mimeType||'audio/mp4'}); try{ recStream.getTracks().forEach(x=>x.stop()); }catch(e){} res(blob); };
  rec=null; try{ r.stop(); }catch(e){ res(null); }
  const b=$('#edRec'); b.classList.remove('on'); b.textContent='🎙️ Record now'; }); }
async function finishRec(){ const blob=await stopRec(); if(!blob||!ed) return; if(blob.size<1500){ toast('That was too short. Press Record, say the word, then press Stop.'); return; }
  const k=uid('aud'); await idb.put(k,blob); await mediaURL(k); ed.newMedia.push(k); ed.audio=k; edPreview(); stopAll(); playKey(k); toast('Recorded. Press Save to keep it.'); }
$('#edRec').addEventListener('click',()=>{ if(rec) finishRec(); else startRec(); });
$('#edCancel').addEventListener('click',()=>{ ed.newMedia.forEach(k=>{ idb.del(k); dropURL(k); }); closeEditor(); });
$('#edSave').addEventListener('click',()=>{
  if(ed.custom){
    if(!ed.label.trim()){ $('#edLabel').focus(); toast('Type the word or phrase first.'); return; }
    const setA=c=>{ c.audioL=Object.assign({},c.audioL||{}); if(ed.audio) c.audioL[ed.lang]=ed.audio; else delete c.audioL[ed.lang]; c.audio=''; return c; };
    if(ed.isNew) custom.push(setA({id:uid('w'),label:ed.label.trim(),e:ed.e||'💛',img:ed.img,group:ed.group,t:Date.now()}));
    else { const c=custom.find(z=>'mine:'+z.id===ed.key); setA(Object.assign(c,{label:ed.label.trim(),e:ed.e||'💛',img:ed.img,group:ed.group})); }
  } else {
    const prev=ov[ed.key]||{}; const o={}; const ll=Object.assign({},prev.labelL||{}); if(ed.label.trim()) ll[ed.lang]=ed.label.trim(); else delete ll[ed.lang]; if(Object.keys(ll).length) o.labelL=ll; if(ed.e&&ed.e!==baseItem(ed.key).e) o.e=ed.e; if(ed.img) o.img=ed.img; if(ed.hidden) o.hidden=true;
    const al=Object.assign({},prev.audioL||{}); if(ed.audio) al[ed.lang]=ed.audio; else delete al[ed.lang]; if(Object.keys(al).length) o.audioL=al;
    if(Object.keys(o).length) ov[ed.key]=o; else delete ov[ed.key];
  }
  const wasNew=ed.isNew, g=ed.group; save(); recByWord=null; closeEditor(); gcMedia(); refreshMsg(); renderAll();
  toast(wasNew?`Added to ${PERSONAL.find(p=>p[0]===g)[2][0]}`:'Button saved'); if(!$('#settings').hidden) renderQuick();
});
$('#edDelete').addEventListener('click',()=>{ custom=custom.filter(z=>'mine:'+z.id!==ed.key); save(); recByWord=null; closeEditor(); gcMedia(); renderAll(); toast('Word deleted'); });

// ---------- scene maker ----------
let se=null;
function placeOf(k){ const c=k.split(':')[0]; if(c==='mine') return 'My words'; if(c==='scn'){ const s=SCENES.find(x=>x.id===k.split(':')[1]); return (s?s.n[0]:'Photo')+' scene'; }
  if(c==='core') return 'Core words'; if(c==='quick') return 'QuickFires'; const l=listOf(c); return l?l.n[0]:c; }
function renderRecList(){
  const el=$('#recList'); if(!el) return;
  const where=idb.where(); const recs=[...Object.entries(ov).flatMap(([k,o])=>Object.entries(o.audioL||{}).filter(([,a])=>a).map(([lang,a])=>({key:k,audio:a,lang}))),...custom.flatMap(c=>Object.entries(c.audioL||{}).filter(([,a])=>a).map(([lang,a])=>({key:'mine:'+c.id,audio:a,lang})))];
  $('#recWhere').textContent=where==='db'?'Recordings are saved in this browser on this device.':where==='ls'?'Recordings are saved in this browser’s small backup store. Keep them short (a few seconds each).':'This browser is not allowing Khuluma to save recordings, so they are lost when the page reloads. Open the board in Safari or Chrome directly, not in a private window.';
  el.innerHTML=recs.length?recs.map(r=>{ const it=getItem(r.key); const b=ownItem(r.key,r.lang); const w=b?word(b,r.lang):r.key;
    return `<div><span>🎙️ ${esc(w)} <span class="note-text" style="margin:0">· ${LANGS[r.lang].name} · ${esc(placeOf(r.key))}</span></span><span><button class="btn" data-play="${esc(r.audio)}">Play</button> <span class="note-text" data-res="${esc(r.audio)}" style="margin:0"></span></span></div>`; }).join(''):
    '<div class="empty-state" style="display:block">No buttons have a recording yet. Edit a button and choose a recording, then press Save.</div>';
}
$('#recList')&&$('#recList').addEventListener('click',async e=>{ const b=e.target.closest('[data-play]'); if(!b) return; const k=b.dataset.play; stopAll();
  const r=await playKey(k); const out=$(`[data-res="${CSS.escape(k)}"]`); if(out) out.textContent=r==='ok'?'✓ played':r==='missing'?'✗ not saved on this device':'✗ could not play this file type'; });
function renderPhotoUse(){ const el=$('#photoUse'), lim=window.khulumaPhotoLimit; if(!el) return; if(!lim){ el.hidden=true; return; }
  const n=photoCount(); el.hidden=false; el.classList.toggle('full',n>=lim);
  el.innerHTML=`<span>📷 Photos on this board: ${n} of ${lim}</span><span class="pu-bar"><span class="pu-fill" style="width:${Math.min(100,n/lim*100)}%"></span></span><button class="linkbtn" id="photoMore">${n>=lim*.8?'Get more photos':'About the photo allowance'}</button>`;
  $('#photoMore').onclick=()=>window.khulumaPhotoFull&&window.khulumaPhotoFull(); }
function renderSceneList(){
  $('#sceneList').innerHTML=scenesC.length?scenesC.map(s=>`<div><span>📷 ${esc(s.title)} · ${s.hot.length} hotspot${s.hot.length===1?'':'s'}</span><button class="btn" data-edit-scene="${esc(s.id)}">Edit</button></div>`).join(''):
    '<div class="empty-state" style="display:block">No photo scenes yet. The board already has Kitchen, Bath time, Bedtime and Park.</div>';
}
$('#sceneList').addEventListener('click',e=>{ const b=e.target.closest('[data-edit-scene]'); if(b) openSceneEd(b.dataset.editScene); });
$('#newScene').addEventListener('click',()=>openSceneEd(null));
function openSceneEd(id){
  const s=id?scenesC.find(z=>z.id===id):null;
  se=s?{id:s.id,isNew:false,title:s.title,img:s.img,w:s.w,h:s.h,hot:s.hot.map(h=>({...h})),pending:null,newMedia:[]}:{id:uid('s'),isNew:true,title:'',img:'',w:4,h:3,hot:[],pending:null,newMedia:[]};
  $('#seTitleH').textContent=s?'Edit scene':'New scene'; $('#seTitle').value=se.title; $('#seLabel').value=''; $('#seDelete').hidden=!s;
  $('#sceneEd').hidden=false; seRender();
}
function seRender(){
  const u=se.img&&urls.get(se.img);
  $('#sePhotoState').textContent=u?'Photo added':'No photo yet';
  $('#seHint').textContent=u?'Tap the photo where a hotspot should go, type what it should say, then press Add hotspot.':'Choose a photo first.';
  $('#seStage').innerHTML=u?`<img src="${u}" alt="Scene photo">`+se.hot.map(h=>`<span class="mk" style="left:${h.x}%;top:${h.y}%"><span>${esc(h.label)}</span></span>`).join('')+(se.pending?`<span class="mk pending" style="left:${se.pending.x}%;top:${se.pending.y}%"></span>`:''):'<span class="note-text">No photo</span>';
  $('#seList').innerHTML=se.hot.map((h,i)=>`<div><span>📍 ${esc(h.label)}</span><button class="btn danger" data-rmhot="${i}">Remove</button></div>`).join('');
}
$('#seStage').addEventListener('click',e=>{ const img=$('#seStage img'); if(!img) return; const r=img.getBoundingClientRect();
  const x=(e.clientX-r.left)/r.width*100, y=(e.clientY-r.top)/r.height*100; if(x<0||x>100||y<0||y>100) return;
  se.pending={x:Math.round(x*10)/10,y:Math.round(y*10)/10}; seRender(); $('#seLabel').focus(); });
$('#seAdd').addEventListener('click',()=>{ const l=$('#seLabel').value.trim();
  if(!se.img){ toast('Choose a photo first.'); return; } if(!se.pending){ toast('Tap the photo to place the hotspot.'); return; } if(!l){ $('#seLabel').focus(); toast('Type what the hotspot should say.'); return; }
  se.hot.push({x:se.pending.x,y:se.pending.y,label:l}); se.pending=null; $('#seLabel').value=''; seRender(); });
$('#seList').addEventListener('click',e=>{ const b=e.target.closest('[data-rmhot]'); if(!b) return; se.hot.splice(+b.dataset.rmhot,1); seRender(); });
$('#sePhotoBtn').addEventListener('click',()=>{ if(!photoFull(se.img)) $('#sePhoto').click(); });
$('#sePhoto').addEventListener('change',async e=>{ const f=e.target.files[0]; e.target.value=''; if(!f) return; if(photoFull(se.img)) return;
  try{ const r=await shrinkImage(f,1400); const k=uid('scn'); await idb.put(k,r.blob); await mediaURL(k); se.newMedia.push(k); se.img=k; se.w=r.w; se.h=r.h; seRender(); }
  catch(err){ toast('That photo could not be opened. Try a JPEG or PNG.'); } });
$('#seTitle').addEventListener('input',e=>{ se.title=e.target.value; });
$('#seCancel').addEventListener('click',()=>{ se.newMedia.forEach(k=>{ if(!usedMedia().has(k)){ idb.del(k); dropURL(k);} }); $('#sceneEd').hidden=true; se=null; });
$('#seSave').addEventListener('click',()=>{
  if(!se.img){ toast('Choose a photo first.'); return; } if(!se.title.trim()){ $('#seTitle').focus(); toast('Give the scene a name.'); return; }
  if(!se.hot.length){ toast('Add at least one hotspot.'); return; }
  const rec={id:se.id,title:se.title.trim(),img:se.img,w:se.w,h:se.h,hot:se.hot};
  const i=scenesC.findIndex(z=>z.id===se.id); if(i>=0) scenesC[i]=rec; else scenesC.push(rec);
  save(); gcMedia(); $('#sceneEd').hidden=true; se=null; renderSceneList(); toast('Scene saved. Find it under Scenes on the board.');
});
$('#seDelete').addEventListener('click',()=>{ const b=$('#seDelete'); if(b.dataset.armed!=='1'){ b.dataset.armed='1'; b.textContent='Tap again to delete'; setTimeout(()=>{ b.dataset.armed=''; b.textContent='Delete this scene'; },3000); return; }
  scenesC=scenesC.filter(z=>z.id!==se.id); save(); gcMedia(); $('#sceneEd').hidden=true; se=null; renderSceneList(); toast('Scene deleted'); });

// ---------- insights ----------
const fmtDate=t=>{ const d=new Date(t); return d.toLocaleDateString('en-ZA',{day:'numeric',month:'short'})+' '+d.toLocaleTimeString('en-ZA',{hour:'2-digit',minute:'2-digit'}); };
function keyLabel(k){ if(k==='attn') return 'Come here (attention)'; const it=getItem(k); return it?word(it,'en'):(k.startsWith('typed:')?k.slice(6):'(removed word)'); }
const painLabel=p=>partName({part:p.part,side:p.side},'en');
// ---------- Language growth: the numbers clinicians report (per month) ----------
// Different words, messages, words per message, word combinations, new words, kinds of words.
// Counts and word keys only: no extra personal information is stored.
const monthKey=(t=Date.now())=>new Date(t).toISOString().slice(0,7);
function monthRec(k=monthKey()){ log.month=log.month||{}; return log.month[k]=log.month[k]||{msgs:0,words:0,multi:0,max:0,types:{}}; }
function noteWordUse(key){ if(!key||key==='pain'||key.startsWith('typed:')) return; monthRec().types[key]=1;
  if(!log.first){ log.first={}; Object.keys(log.sel||{}).forEach(k=>{ if(k!==key) log.first[k]=0; }); } if(log.first[key]==null) log.first[key]=Date.now(); }
function noteMessage(){ const n=sentence().split(/\s+/).filter(Boolean).length; if(!n) return; const m=monthRec(); m.msgs++; m.words+=n; if(n>=2) m.multi++; if(n>m.max) m.max=n;
  const ks=Object.keys(log.month); if(ks.length>24) delete log.month[ks.sort()[0]]; }
function langStats(k){ const m=(log.month||{})[k]||{msgs:0,words:0,multi:0,max:0,types:{}}, types=Object.keys(m.types);
  const kinds={}; types.forEach(t=>{ const it=getItem(t); const c=it?it.c:'n'; kinds[c]=(kinds[c]||0)+1; });
  const fresh=Object.entries(log.first||{}).filter(([,t])=>t&&monthKey(t)===k).map(([key])=>key);
  return {ndw:types.length,msgs:m.msgs,mlu:m.msgs?m.words/m.msgs:0,comb:m.msgs?Math.round(m.multi/m.msgs*100):0,max:m.max,kinds,fresh}; }
const KIND_N={v:'actions (verbs)',n:'things (nouns)',d:'describing words',p:'people words',q:'questions',s:'social words and phrases',w:'little words',x:'self-advocacy',t:'time words'};
function prevMonth(){ const d=new Date(); d.setDate(1); d.setMonth(d.getMonth()-1); return monthKey(d.getTime()); }
function renderLangGrowth(){ const box=$('#langGrowth'); if(!box) return; const now=langStats(monthKey()), was=langStats(prevMonth());
  const d=new Date(), month=d.toLocaleDateString('en-ZA',{month:'long'}), last=new Date(d.getFullYear(),d.getMonth()-1,1).toLocaleDateString('en-ZA',{month:'long'});
  const row=(l,a,b,dec,unit='')=>{ const f=v=>(dec?v.toFixed(1):v)+unit, diff=a-b; const ch=!b&&!a?'':diff>0?`<span class="up">up ${dec?diff.toFixed(1):diff}</span>`:diff<0?`<span class="down">down ${dec?(-diff).toFixed(1):-diff}</span>`:'<span class="same">same</span>';
    return `<tr><th scope="row">${l}</th><td>${f(b)}</td><td><b>${f(a)}</b></td><td>${ch}</td></tr>`; };
  const kinds=Object.entries(now.kinds).sort((a,b)=>b[1]-a[1]), kt=kinds.reduce((a,[,n])=>a+n,0);
  box.innerHTML=`<div class="lg-wrap"><table class="lg"><thead><tr><th></th><td>${esc(last)}</td><td>${esc(month)}</td><td></td></tr></thead><tbody>
    ${row('Different words',now.ndw,was.ndw)}${row('Messages spoken',now.msgs,was.msgs)}${row('Words per message',now.mlu,was.mlu,true)}${row('Messages with 2 or more words',now.comb,was.comb,false,'%')}${row('Longest message, in words',now.max,was.max)}${row('New words',now.fresh.length,was.fresh.length)}</tbody></table></div>
    ${now.fresh.length?`<h3 class="lg-h">New words in ${esc(month)}</h3><div class="lg-new">${now.fresh.slice(0,30).map(k=>{ const it=getItem(k)||{c:'w',e:''}; return `<span class="fk-${it.c}"><i aria-hidden="true">${E(it.e||'')}</i>${esc(keyLabel(k))}</span>`; }).join('')}</div>`:''}
    ${kt?`<h3 class="lg-h">Kinds of words</h3><div class="lg-kinds" role="img" aria-label="${kinds.map(([c,n])=>`${n} ${KIND_N[c]||c}`).join(', ')}">${kinds.map(([c,n])=>`<i class="fk-${c}" style="flex:${n}" title="${n} ${esc(KIND_N[c]||c)}"></i>`).join('')}</div>
      <div class="lg-key">${kinds.map(([c,n])=>`<span><i class="fk-${c}"></i>${n} ${esc(KIND_N[c]||c)}</span>`).join('')}</div>`:''}
    <p class="bm-note">These numbers show how the child uses the board, not everything they can communicate. Read them alongside your observations in Goals.</p>`; }
function langReport(){ const n=langStats(monthKey()), p=langStats(prevMonth());
  return [`Language this month (last month): different words ${n.ndw} (${p.ndw}); messages ${n.msgs} (${p.msgs}); words per message ${n.mlu.toFixed(1)} (${p.mlu.toFixed(1)}); messages with 2+ words ${n.comb}% (${p.comb}%); longest message ${n.max} (${p.max}) words; new words ${n.fresh.length}${n.fresh.length?': '+n.fresh.slice(0,25).map(keyLabel).join(', '):''}`]; }
// where on the core board choices come from: helps check reach, positioning and gaze calibration
function renderBoardMap(){
  const box=$('#boardMap'); if(!box) return; const B=boardKeys(), c=B.c, keys=B.keys.filter((k,i)=>B.shown[i]);
  const cols=Math.min(c,dims()[0]); const n=keys.map(k=>log.sel[k]||0), max=Math.max(1,...n), tot=n.reduce((a,b)=>a+b,0);
  const third=[0,0,0]; keys.forEach((k,i)=>{ const col=i%cols; third[Math.min(2,Math.floor(col/cols*3))]+=n[i]; });
  const pct=v=>tot?Math.round(v/tot*100):0, unused=n.filter(v=>!v).length;
  box.innerHTML=`<div class="bm-grid" style="grid-template-columns:repeat(${cols},minmax(0,1fr))">${keys.map((k,i)=>{ const it=getItem(k); if(!it) return '<span></span>';
      const h=n[i]/max; return `<span class="bm-c fk-${it.c}${n[i]?'':' zero'}" style="--u:${(h*100).toFixed(0)}%" title="${esc(word(it))}: ${n[i]}"><i aria-hidden="true">${E(it.e||'')}</i><b>${esc(word(it))}</b>${n[i]?`<em>${n[i]}</em>`:''}</span>`; }).join('')}</div>
    ${tot?`<div class="bm-sides" aria-label="Choices by side of the board">${['Left','Middle','Right'].map((l,i)=>`<div style="flex:${Math.max(pct(third[i]),6)}"><b>${pct(third[i])}%</b><span>${l}</span></div>`).join('')}</div>
    <p class="bm-note">${unused} of ${keys.length} buttons have not been used yet. ${Math.max(...third.map(pct))>=60?'Most choices come from one side. If the child uses eye gaze or has a visual field difficulty, check the iPad position and recalibrate, or ask the therapist whether the board layout suits them.':'Choices come from across the board.'}</p>`
    :'<p class="bm-note">As the child uses the Core words page, the buttons they choose fill in here. Darker means used more often. Buttons that stay empty may be hard to reach or not known yet.</p>'}`;
}
function renderInsights(){
  const days=Object.keys(log.days).length, tot=Object.values(log.sel).reduce((a,b)=>a+b,0), acc=tot?Math.round(log.undo/tot*100):0;
  $('#statGrid').innerHTML=`<p class="ins-sum"><b>${log.selections}</b> choices and <b>${log.spoken}</b> spoken messages over <b>${days}</b> day${days===1?'':'s'}. <b>${acc}%</b> of words were deleted within 3 seconds${log.pain.length?`, and there ${log.pain.length===1?'is':'are'} <b>${log.pain.length}</b> pain report${log.pain.length===1?'':'s'}`:''}.</p>`;
  $('#accNote').textContent= acc>=20&&tot>=20 ? 'Many words are deleted straight after being chosen. Try a longer dwell time or a smaller grid.' :
    `Counting since ${new Date(log.since).toLocaleDateString('en-ZA',{day:'numeric',month:'long',year:'numeric'})}.`;
  const top=Object.entries(log.sel).sort((a,b)=>b[1]-a[1]).slice(0,10);
  $('#topWords').innerHTML= top.length ? `<ol class="tw">${top.map(([k,n])=>{ const it=getItem(k)||{c:'w',e:''}; return `<li class="fk-${it.c}"><span class="tw-e" aria-hidden="true">${E(it.e||'')}</span><b>${esc(keyLabel(k))}</b><i style="width:${Math.max(4,n/top[0][1]*100)}%"></i><em>${n}</em></li>`; }).join('')}</ol>` :
    '<div class="empty-state">Words the child chooses will appear here, most used first.</div>';
  $('#recent').innerHTML= log.recent.length ? `<ul class="rs">${log.recent.slice(0,12).map(r=>`<li><span class="rs-b">${esc(r.s)}</span><time>${fmtDate(r.t)}</time></li>`).join('')}</ul>` :
    '<div class="empty-state">Each message the child speaks is listed here, showing how sentence length grows over time.</div>';
  $('#diary').innerHTML= log.pain.length ? `<table class="diary"><thead><tr><th>When</th><th>Where</th><th>How much</th></tr></thead><tbody>${log.pain.slice(0,30).map(p=>
    `<tr><td>${fmtDate(p.t)}</td><td>${esc(painLabel(p))}</td><td><span class="dot" style="background:var(${LEVELS[p.level].col})"></span>${esc(LEVELS[p.level].lbl[0])}</td></tr>`).join('')}</tbody></table>` :
    '<div class="empty-state">When the child uses “Where it hurts”, each report is listed here with the date, body area and pain level.</div>';
  const sb=$('#sesInsights'); if(sb) sb.innerHTML=agChart(sessions.slice(-10),true)+(sessions.length?'<p class="bm-note">Each bar is one speech activity session. More gold over time means the child needs less help.</p>':'');
  $('#reportText').value=reportText(); renderLangGrowth(); renderBoardMap();
}
function reportText(){
  const words=log.recent.map(r=>r.s.split(/\s+/).length), mlu=words.length?(words.reduce((a,b)=>a+b,0)/words.length).toFixed(1):'–';
  const lines=[`Khuluma AAC report · ${new Date().toLocaleDateString('en-ZA',{day:'numeric',month:'long',year:'numeric'})}`,
    `Access: ${({ipad:'Eye gaze (iPad Eye Tracking)',dwell:'Eye gaze (app dwell)',scan:'Switch scanning',touch:'Touch'})[settings.mode]}; dwell ${fmt.dwell(settings.dwell)}; layout ${settings.layout==='gaze'?'eye gaze':'core board'}; ${dims()[0]*dims()[1]} core words`,
    `Languages: ${LANGS[settings.lang].name}${settings.lang2?' + '+LANGS[settings.lang2].name:''}`,
    `Selections ${log.selections}; messages spoken ${log.spoken}; partner modelling ${log.model||0} words on ${Object.keys(log.modelDays||{}).length} days; average words per message ${mlu}; days used ${Object.keys(log.days).length}; deleted within 3 s ${log.undo}`,'',
    ...langReport(),...sessionReport(),'',
    'Most-used words:',...Object.entries(log.sel).sort((a,b)=>b[1]-a[1]).slice(0,10).map(([k,n])=>`  ${keyLabel(k)}: ${n}`),'',
    'Recent messages:',...(log.recent.length?log.recent.slice(0,10).map(r=>`  ${fmtDate(r.t)} · ${r.s}`):['  none']),'',
    'Pain diary (latest 15):',...(log.pain.length?log.pain.slice(0,15).map(p=>`  ${fmtDate(p.t)} · ${painLabel(p)} · ${LEVELS[p.level].lbl[0]}`):['  none']),''];
  const av=zoneStats(); if(av.some(v=>v!=null)){ lines.push('Gaze map, average seconds to select (top row first):'); for(let r=0;r<3;r++) lines.push('  '+[0,1,2].map(c=>{const v=av[r*3+c];return v==null?' -- ':v.toFixed(1)+'s';}).join('  ')); }
  return lines.join('\n');
}
$('#copyReport').addEventListener('click',async()=>{ const t=reportText(); $('#reportText').value=t;
  try{ await navigator.clipboard.writeText(t); toast('Report copied'); }catch(e){ const ta=$('#reportText'); ta.focus(); ta.select(); toast('Select all and copy the report text'); } });
hold($('#wipeDevice'),2500,async()=>{ try{ Object.keys(localStorage).filter(k=>k.startsWith('khuluma')).forEach(k=>localStorage.removeItem(k)); }catch(e){}
  try{ idb.db&&idb.db.close(); await new Promise(r=>{ const q=indexedDB.deleteDatabase('khuluma'); q.onsuccess=q.onerror=q.onblocked=()=>r(); }); }catch(e){}
  toast('Everything on this device was deleted'); setTimeout(()=>location.reload(),900); });
hold($('#resetLog'),1500,()=>{ const z=log.zones; log=LOGDEF(); log.zones=z; saveLog(); renderInsights(); toast('Insights cleared'); });

// ---------- downloads (backup & report) ----------
let dl=null;
try{ window.claude?.use?.('downloads').then(x=>{ dl=x; $('#dlReport').hidden=!dl; $('#dlBackup').hidden=!dl; if(!dl) $('#backupNote').textContent='Downloading a backup is not available in this view.'; }).catch(()=>{}); }catch(e){}
async function saveFile(filename,data){
  if(!dl){ if(inClaudeFrame) return; const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([data])); a.download=filename; document.body.appendChild(a); a.click(); setTimeout(()=>{ URL.revokeObjectURL(a.href); a.remove(); },1000); return; }
  try{ await dl.save({filename,data}); toast('Saved'); }catch(e){ if(e&&e.code!=='declined') toast('Could not save the file here.'); } }
if(!inClaudeFrame){ $('#dlReport').hidden=false; $('#dlBackup').hidden=false; }
window.khulumaRefreshPrivate=()=>{ if(!$('#assessOv').hidden&&$('#asCards')&&$('#asCards').offsetParent) renderAssess(); if($('#glList')&&$('#glList').offsetParent) renderGoals(); };
$('#dlReport').addEventListener('click',()=>saveFile(`khuluma-report-${today()}.txt`,reportText()));
const blobToDataURL=b=>new Promise(res=>{const r=new FileReader(); r.onload=()=>res(r.result); r.onerror=()=>res(''); r.readAsDataURL(b);});
function dataURLToBlob(d){ const [h,b64]=d.split(','); const mime=(h.match(/data:([^;]+)/)||[])[1]||'application/octet-stream'; const bin=atob(b64); const a=new Uint8Array(bin.length); for(let i=0;i<bin.length;i++) a[i]=bin.charCodeAt(i); return new Blob([a],{type:mime}); }
$('#dlBackup').addEventListener('click',async()=>{
  const media={}; for(const k of usedMedia()){ const b=await idb.get(k); if(b) media[k]=await blobToDataURL(b); }
  saveFile(`khuluma-backup-${today()}.json`,JSON.stringify({app:'khuluma',v:6,recv:REC_V,settings,custom,ov,scenes:scenesC,log,media}));
});
$('#restoreBtn').addEventListener('click',()=>$('#restoreFile').click());
$('#restoreFile').addEventListener('change',async e=>{ const f=e.target.files[0]; e.target.value=''; if(!f) return;
  try{ const d=JSON.parse(await f.text()); if(d.app!=='khuluma') throw 0;
    for(const [k,v] of Object.entries(d.media||{})){ await idb.put(k,dataURLToBlob(v)); }
    settings=normSettings(d.settings||{}); if(!LANGS[settings.lang]) settings.lang='en'; if(!validGrid(settings.grid)) settings.grid='8x6';
    custom=(d.custom||[]).map(c=>Object.assign({group:'family'},c)); ov=d.ov||{}; scenesC=d.scenes||[]; log=Object.assign(LOGDEF(),d.log||{});
    custom.forEach(c=>{ if(!c.audioL) c.audioL={}; }); const old=(d.recv||0)<REC_V; cleanLegacy(old); msg=[];
    save(); purgeMedia(); saveLog(); recByWord=null; await preloadMedia(); view=homeView(); hist=[]; syncSettings(); renderAll(); $('#backupNote').textContent=old?'Backup restored. It was made before English and Afrikaans recordings were separated, so its recordings were left out. Record them again in each language.':'Backup restored.'; toast('Backup restored');
  }catch(err){ $('#backupNote').textContent='That file is not a Khuluma backup.'; } });

// ---------- gaze training ----------
let stage='explore', zoneQueue=[], curZone=0, shownAt=0, hits=0;
function openPractice(s){ $('#settings').hidden=true; stopScan(); startDwell(null); document.body.className='mode-'+settings.mode;
  // games follow the child's CVI look: black field, highlight colour, silhouettes, word bubbling, visual field
  const p=$('#practice'); p.classList.toggle('cvi',!!settings.cvi); p.classList.toggle('sil',!!(settings.cvi&&settings.sil));
  ['left','right','lower','centre'].forEach(f=>p.classList.toggle('field-'+f,!!settings.cvi&&settings.field===f));
  p.style.setProperty('--cvi',settings.cviColour); applyCviText(p); p.classList.toggle('bubble',!!(settings.cvi&&settings.bubble));
  p.hidden=false; $('#pSize').value=settings.psize; $('#gChoices').value=String(settings.gChoices); $('#gTopic').value=settings.gTopic; setStage(s||'explore'); }
function closePractice(){ $('#practice').hidden=true; $('#stage').innerHTML=''; startDwell(null); openSettings('training'); }
hold($('#pExit'),1200,closePractice);
$$('[data-practice]').forEach(b=>b.addEventListener('click',()=>openPractice(b.dataset.practice)));
$$('.ptab').forEach(b=>b.addEventListener('click',()=>setStage(b.dataset.stage)));
$('#pSize').addEventListener('change',e=>{ settings.psize=e.target.value; save(); if(stage==='target') placeTarget(); });
$('#gChoices').addEventListener('change',e=>{ settings.gChoices=+e.target.value; save(); newMatch(); });
$('#gTopic').addEventListener('change',e=>{ settings.gTopic=e.target.value; save(); newMatch(); });
const GAME_TOPICS={mix:['animals','food','toys','transport','clothes'],animals:['animals'],food:['food','drinks'],toys:['toys'],transport:['transport'],clothes:['clothes'],body:['bodyparts'],places:['places']};
const GPROMPT={match:['Find the same','Soek dieselfde','Thola efanayo','Fumana efanayo','Fumana e tshwanang'],
  picword:['Which word is it?','Watter woord is dit?','Yiliphi igama?','Leliphi igama?','Ke lentswe lefe?'],
  wordpic:['Find','Soek','Thola','Fumana','Fumana'],again:['Try again','Probeer weer','Zama futhi','Zama kwakhona','Leka hape']};
const MATCH_GAMES=['match','picword','wordpic'];
let mAns=null, mTries=0, mFirst=0, mRounds=0, mLast='';
function gamePool(){ return [...new Set((GAME_TOPICS[settings.gTopic]||GAME_TOPICS.mix).flatMap(id=>(TOPICS[id]||LISTS[id]||{items:[]}).items))]
  .map(k=>getItem(k)).filter(it=>it&&!it.hidden&&word(it)&&!/\s/.test(word(it).trim().replace(/^(i|ama|ii|di|izi|ama)-/i,''))); }
function newMatch(){
  const pool=gamePool(); if(pool.length<2){ $('#stage').innerHTML='<div class="empty-state">Not enough words in this topic.</div>'; return; }
  const n=Math.max(2,Math.min(+settings.gChoices||3,pool.length,settings.cvi?3:4));
  let ans; do{ ans=pool[Math.floor(Math.random()*pool.length)]; }while(ans.key===mLast&&pool.length>2); mLast=ans.key;
  const opts=[ans]; while(opts.length<n){ const c=pool[Math.floor(Math.random()*pool.length)]; if(!opts.some(o=>o.key===c.key||word(o)===word(c)||o.e===c.e)) opts.push(c); }
  opts.sort(()=>Math.random()-.5); mAns=ans; mTries=0;
  const li=L(), prompt=stage==='wordpic'?`<div class="mword">${esc(word(ans))}</div>`:
    `<div class="tile prompt fk-${ans.c}"><span class="pic">${picHTML(ans)}</span>${stage==='match'?`<span class="lbl">${esc(word(ans))}</span>`:''}</div>`;
  const cls=stage==='picword'?'wordonly':'nolbl';
  $('#stage').innerHTML=`<div class="mgame ${stage}"><div class="mprompt"><span class="mask">${esc(GPROMPT[stage][li]||GPROMPT[stage][0])}</span>${prompt}</div>
    <div class="mopts" style="--n:${n}">${opts.map(it=>tileHTML(it,cls,'match')).join('')}</div></div>`;
  if(stage==='wordpic') setTimeout(()=>{ if(practiceOpen()) sayItems([ans]); },350);
}
function matchHit(el){
  if(!mAns) return; const it=getItem(el.dataset.id); mTries++;
  if(el.dataset.id===mAns.key){
    if(mTries===1) mFirst++; mRounds++; el.classList.add('chosen'); tone([523,659,784],.18); sayItems([mAns]);
    $('#pStats').textContent=`${mFirst} of ${mRounds} right first time`;
    const g=log.games=log.games||{}; const s=g[stage]=g[stage]||{r:0,f:0}; s.r++; if(mTries===1) s.f++; saveLog();
    mAns=null; setTimeout(()=>{ if(MATCH_GAMES.includes(stage)&&practiceOpen()) newMatch(); },1900);
  } else {                      // gentle: the wrong card fades away, so the child always finishes with success
    el.classList.add('wrong'); tone([220],.15,.08); const li=L(); sayText(GPROMPT.again[li]||GPROMPT.again[0]);
  }
}
function setStage(s){
  stage=s; hits=0; mFirst=0; mRounds=0; $$('.ptab').forEach(b=>b.setAttribute('aria-selected',b.dataset.stage===s)); $('#pSize').hidden=s!=='target';
  $('#gChoices').hidden=$('#gTopic').hidden=!MATCH_GAMES.includes(s);
  if(MATCH_GAMES.includes(s)){ $('#pStats').textContent=GPROMPT[s][L()]||GPROMPT[s][0]; newMatch(); return; }
  const st=$('#stage');
  if(s==='explore'){
    const sets=[['🐘','fk-v'],['🦁','fk-n'],['🚀','fk-q'],['🌻','fk-p']];
    st.innerHTML=`<div class="explore">${sets.map(([e,c],i)=>`<button class="ex dwell ${c}" data-act="explore" data-id="${i}"><span>${e}</span></button>`).join('')}</div>`;
    $('#pStats').textContent='Look at a picture to make it move';
  } else if(s==='target'){
    st.innerHTML='<button id="target" class="dwell" data-act="target" aria-label="Target">⭐</button>';
    zoneQueue=[]; placeTarget(); $('#pStats').textContent='Hits 0';
  } else { newChoice(); $('#pStats').textContent='Pick one'; }
}
function exploreHit(el){ el.classList.remove('bounce'); void el.offsetWidth; el.classList.add('bounce'); const n=+el.dataset.id; tone([[523,659],[587,740],[659,784],[698,880]][n],.22,.12); hits++; $('#pStats').textContent=`${hits} looks`; }
function placeTarget(){
  const t=$('#target'); if(!t) return; const st=$('#stage').getBoundingClientRect(); const s=Math.min(+settings.psize,st.width/3-8,st.height/3-8);
  if(!zoneQueue.length) zoneQueue=[0,1,2,3,4,5,6,7,8].sort(()=>Math.random()-.5);
  const z=zoneQueue.shift(), zx=z%3, zy=Math.floor(z/3), cw=innerWidth/3, ch=innerHeight/3;
  let x=zx*cw+(cw-s)/2+(Math.random()-.5)*Math.max(0,cw-s-16)*.6;
  let y=zy*ch+(ch-s)/2+(Math.random()-.5)*Math.max(0,ch-s-16)*.6;
  y=Math.max(st.top+4,Math.min(y,innerHeight-s-4)); x=Math.max(4,Math.min(x,innerWidth-s-4));
  t.style.width=t.style.height=s+'px'; t.style.left=x+'px'; t.style.top=(y-st.top)+'px';
  t.textContent=['⭐','🎈','🐘','🦁','🌻','🚀','🦒','⚽'][Math.floor(Math.random()*8)];
  curZone=zoneOf(x+s/2,y+s/2); shownAt=performance.now();
}
function hitTarget(){
  const secs=(performance.now()-shownAt)/1000; hits++;
  if(secs<20){ const z=log.zones[curZone]; z.n++; z.sum+=secs; saveLog(); }
  $('#pStats').textContent=`Hits ${hits} · ${secs.toFixed(1)} s`;
  const t=$('#target'); t.classList.remove('pop'); void t.offsetWidth; t.classList.add('pop'); tone([660,990]);
  setTimeout(placeTarget,380);
}
function newChoice(){
  const pool=[...TOPICS.food.items,...TOPICS.animals.items,...TOPICS.toys.items].map(getItem).filter(it=>it&&!it.hidden);
  const a=pool[Math.floor(Math.random()*pool.length)]; let b; do{ b=pool[Math.floor(Math.random()*pool.length)]; }while(b===a&&pool.length>1);
  $('#stage').innerHTML=`<div class="choose">${[a,b].map(it=>tileHTML(it,'','choose')).join('')}</div>`;
}
function chooseHit(el){ const it=getItem(el.dataset.id); el.classList.add('chosen'); if(it) sayItems([it]); tone([523,784],.2); hits++; $('#pStats').textContent=`${hits} choices`; setTimeout(()=>{ if(stage==='choose'&&practiceOpen()) newChoice(); },1600); }
function renderZoneMap(){
  const av=zoneStats(), w=weakZones(), have=av.filter(v=>v!=null);
  if(!have.length){ $('#zoneMap').innerHTML='<div class="empty-state">Play “2 · Target” for a few minutes. Each part of the screen then shows how quickly the child reaches it.</div>'; return; }
  const s=[...have].sort((a,b)=>a-b), med=s[Math.floor(s.length/2)];
  $('#zoneMap').innerHTML=`<div class="zones">${av.map((v,i)=>{ const cls=v==null?'':(w[i]?'weak':(v>1.25*med?'mid':'good'));
    return `<div class="zone ${cls}"><b>${v==null?'–':v.toFixed(1)+' s'}</b><span>${log.zones[i].n} hits</span></div>`; }).join('')}</div>`;
}
$('#resetZones').addEventListener('click',()=>{ log.zones=LOGDEF().zones; saveLog(); renderZoneMap(); syncSettings(); });

// ---------- start ----------
async function wake(){ try{ await navigator.wakeLock?.request('screen'); }catch(e){} }
document.addEventListener('visibilitychange',()=>{ if(document.visibilityState==='visible') wake(); });
let rz=0; addEventListener('resize',()=>{ clearTimeout(rz); rz=setTimeout(()=>{ if(!practiceOpen()) renderBoard(); if(settings.mode==='scan'&&!overlayOpen()) startScan(); },200); });
window.__khulumaApp={ setAdmin, applyLang:()=>{ applyLangWords(); renderAll(); }, photoCount,
  getData:()=>({settings,custom,ov,scenes:scenesC,log}),
  async setData(d,keepLog){
    settings=normSettings(d.settings||{}); if(!LANGS[settings.lang]) settings.lang='en'; if(!validGrid(settings.grid)) settings.grid='8x6';
    custom=(d.custom||[]).map(c=>Object.assign({group:'family',audioL:{}},c,{audio:''})); ov=d.ov||{}; scenesC=d.scenes||[];
    if(!keepLog) log=Object.assign(LOGDEF(),d.log||{});
    cleanLegacy(false); recByWord=null; msg=[]; save(true); ls.set('khuluma.log',log);
    await preloadMedia(); view=homeView(); hist=[]; syncSettings(); renderAll(); applyMode(); dailySnapshot(); },
  usedMedia, idb, mediaURL, toast, saveFile, setRole, setLock, setBanner, openSettings, showTab, esc, renderAll, inClaudeFrame,
  freshLocal:()=>{ ls.set('khuluma.v1',DEF); }, LOGDEF };
window.__khuluma={compose,ITEMS,getItem,wordForms,plainW,kidPlan,go:v=>{go(v);},suggestions,fresh,get msg(){return msg;},set msg(v){msg=v;},get ov(){return ov;},get custom(){return custom;},refreshMsg,get spellWord(){return SP.w;}};
(async()=>{ await 0; /* let the whole script load first: the first screen can need anything defined below */ renderAll(); applyMode(); wake(); await idb.open(); await preloadMedia(); renderAll(); applyMode(); purgeMedia();
  if(recReset) setTimeout(()=>toast('Recordings were cleared so English and Afrikaans stay separate. Record each word again with the board in its own language.'),800); })();

// ---------- Find a word: shows where a word lives on the board, so partners can model it and children learn the path ----------
const normF=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’‘]/g,"'").trim();
function findIndex(){ const out=[], seen=new Set();
  const add=(key,v,path,it)=>{ it=it||getItem(key); if(!it||it.hidden||seen.has(key)) return; seen.add(key); out.push({key,v,path,it}); };
  if(settings.layout!=='yesno'){ const B=boardKeys(); B.keys.forEach((k,i)=>{ if(k&&B.shown[i]) add(k,'core',[ui('core')]); }); }
  QUICKFIRES.forEach(k=>add(k,'quick',[ui('quick')]));
  [...LIST_ORDER.filter(id=>id!=='personal'),...TOPIC_ORDER,...(settings.vocab==='advanced'?ADV_ORDER:[])].forEach(id=>{ const l=listOf(id); if(l) l.items.forEach(k=>add(k,'list:'+id,[ui('library'),l.n[L()]])); });
  custom.forEach(c=>{ const g=PERSONAL.find(p=>p[0]===c.group); add('mine:'+c.id,'pgroup:'+c.group,[ui('library'),ui('personal'),g?g[2][L()]:'']); });
  SCENES.forEach(s=>s.hot.forEach((h,i)=>add(`scn:${s.id}:${i}`,'scene:'+s.id,[ui('scenes'),s.n[L()]])));
  scenesC.forEach(s=>(s.hot||[]).forEach((h,i)=>add(`scn:${s.id}:${i}`,'scene:'+s.id,[ui('scenes'),s.title])));
  return out; }
function findWords(q){ q=normF(q); if(!q) return [];
  const score=e=>{ const ws=[word(e.it),e.it.w&&e.it.w[0],settings.lang2&&e.it.w&&e.it.w[L(settings.lang2)],e.it.label].filter(Boolean).map(normF);
    if(ws.some(w=>w===q)) return 0; if(ws.some(w=>w.startsWith(q))) return 1; if(ws.some(w=>w.split(/[\s-]+/).some(p=>p.startsWith(q)))) return 2; if(q.length>2&&ws.some(w=>w.includes(q))) return 3; return 9; };
  return findIndex().map(e=>({...e,s:score(e)})).filter(e=>e.s<9).sort((a,b)=>a.s-b.s||(a.v==='core'?-1:b.v==='core'?1:0)).slice(0,30); }
function openFind(){ const o=$('#findOv'); o.hidden=false; const q=$('#findQ'); q.value=''; renderFind(); setTimeout(()=>q.focus(),50); }
function renderFind(){ const r=findWords($('#findQ').value), box=$('#findRes');
  box.innerHTML=!$('#findQ').value.trim()?'<p class="note-text">Type a word, for example <b>more</b>, <b>juice</b> or <b>sad</b>. Khuluma shows where it is, so you can show the child the way to it.</p>'
    :r.length?r.map((e,i)=>`<div class="find-row"><span class="find-pic">${picHTML(e.it)}</span><span class="find-w"><b>${esc(word(e.it))}</b><small>${e.path.filter(Boolean).map(esc).join(' › ')}</small></span><button class="btn" data-fsay="${i}">🔊 Say</button><button class="btn primary" data-fgo="${i}">Show me</button></div>`).join('')
    :`<p class="note-text">“${esc($('#findQ').value)}” is not on this board yet. Add it as a personal word: hold the gear › Photos, voices &amp; scenes.</p>`;
  $$('[data-fsay]',box).forEach(b=>b.onclick=()=>sayItems([r[+b.dataset.fsay].it]));
  $$('[data-fgo]',box).forEach(b=>b.onclick=()=>{ $('#findOv').hidden=true; showWord(r[+b.dataset.fgo]); }); }
// go to the page the word is on and make the button pulse, so the partner can press it (modelling)
function showWord(e){ if(view!==e.v) go(e.v);
  renderBoard(); const sel=`[data-id="${CSS.escape(e.key)}"]`; let el=document.querySelector('#grid '+sel+',#scene '+sel), n=0;
  while(!el&&page<pages-1&&n++<50){ page++; renderBoard(); el=document.querySelector('#grid '+sel); }
  renderNav();
  if(!el){ toast(e.path.filter(Boolean).join(' › ')); return; }
  el.classList.add('found'); el.scrollIntoView({block:'nearest'}); setTimeout(()=>el.classList.remove('found'),6000);
  toast(e.path.filter(Boolean).join(' › ')+' › '+word(e.it)); }
$('#findQ').addEventListener('input',renderFind);
$('#newsAdd').addEventListener('click',addNews);
$('#findClose').addEventListener('click',()=>{ $('#findOv').hidden=true; });

// ---------- My messages: say a recent message again, and keep favourites ----------
// Recent messages stay on this device. Favourites are saved as personal words (Personal › My sentences), so they
// sync to the team and are also reachable from the board with eye gaze and switches.
let msgHist=ls.get('khuluma.history',[]);
function rememberMsg(){ if(!msg.length) return; const items=msg.map(it=>it.key&&!it.key.startsWith('typed:')&&getItem(it.key)?{k:it.key}:{o:{key:it.key,e:it.e,w:it.w,c:it.c,custom:true,label:it.label||word(it)}});
  const s=sentence(); msgHist=[{t:Date.now(),s,items},...msgHist.filter(h=>h.s!==s)].slice(0,30); ls.set('khuluma.history',msgHist); }
const histItems=h=>h.items.map(x=>x.k?getItem(x.k):x.o).filter(Boolean);
function histTileHTML(h,i){ return `<button class="tile dwell hist fk-x" data-act="again" data-id="${i}"><span class="pic"><span class="sym" aria-hidden="true">💬</span></span><span class="lbl">${esc(h.s)}</span></button>`; }
function saveFav(){ const s=sentence(); if(!msg.length||!s) return;
  if(custom.some(c=>c.group==='saved'&&normF(c.label)===normF(s))){ toast('Already in My sentences'); return; }
  custom.push({id:uid('w'),label:s.slice(0,120),e:'⭐',group:'saved'}); save(); toast('Saved in Personal › My sentences ⭐'); renderBoard(); }
function historyCells(){ const favs=visibleItems(custom.filter(c=>c.group==='saved').map(c=>'mine:'+c.id)).map(it=>tileHTML(it));
  const saved=msg.length&&custom.some(c=>c.group==='saved'&&normF(c.label)===normF(sentence()));
  const save=msg.length&&!saved?[`<button class="tile dwell hist-save fk-x" data-act="favsave"><span class="pic"><span class="sym" aria-hidden="true">⭐</span></span><span class="lbl">${settings.lang==='af'?'Bewaar hierdie sin':'Save this message'}</span></button>`]:[];
  const rec=msgHist.map(histTileHTML);
  return [...save,...favs,...rec].length?[...save,...favs,...rec]:[noteHTML('💬','Messages that are spoken appear here, so they can be said again with one choice.')]; }

// ---------- Word forms (English): dogs, played, playing, plays, bigger ----------
// Shown first in the Next row after a verb, noun or describing word. Choosing a form replaces the last word,
// so the child keeps one motor plan for "play" and learns the endings (aided grammar).
const IRR_PAST={be:'was',am:'was',is:'was',are:'were',go:'went',eat:'ate',see:'saw',have:'had',do:'did',make:'made',come:'came',get:'got',give:'gave',take:'took',drink:'drank',sleep:'slept',sit:'sat',run:'ran',swim:'swam',read:'read',write:'wrote',say:'said',tell:'told',feel:'felt',buy:'bought',bring:'brought',think:'thought',find:'found',sing:'sang',ride:'rode',draw:'drew',throw:'threw',catch:'caught',fall:'fell',hurt:'hurt',put:'put',cut:'cut',win:'won',lose:'lost',wake:'woke',wear:'wore',build:'built',break:'broke',know:'knew',hear:'heard',stand:'stood',fly:'flew',begin:'began',hide:'hid',bite:'bit',blow:'blew',can:'could',will:'would',leave:'left',meet:'met',pay:'paid',send:'sent',spend:'spent',teach:'taught',understand:'understood',hold:'held',keep:'kept',let:'let',shut:'shut',hit:'hit',dig:'dug',feed:'fed',forget:'forgot',grow:'grew',lie:'lay',light:'lit',shake:'shook',shoot:'shot',sweep:'swept',swing:'swung',tear:'tore'};
const IRR_PL={child:'children',man:'men',woman:'women',foot:'feet',tooth:'teeth',mouse:'mice',sheep:'sheep',fish:'fish',person:'people',goose:'geese',deer:'deer',ox:'oxen',leaf:'leaves',knife:'knives',wolf:'wolves',shelf:'shelves',loaf:'loaves',half:'halves',potato:'potatoes',tomato:'tomatoes',hero:'heroes',bus:'buses',scarf:'scarves',calf:'calves',life:'lives',wife:'wives'};
const NO_PL=new Set(['water','milk','juice','tea','coffee','rice','bread','pap','money','music','hair','food','sand','snow','rain','help','homework','furniture','sugar','salt','butter','cheese','meat','soup','porridge','mud','grass','air','tv','television','news','information']);
const COMP={big:['bigger','biggest'],small:['smaller','smallest'],hot:['hotter','hottest'],cold:['colder','coldest'],fast:['faster','fastest'],slow:['slower','slowest'],happy:['happier','happiest'],sad:['sadder','saddest'],tall:['taller','tallest'],short:['shorter','shortest'],long:['longer','longest'],nice:['nicer','nicest'],good:['better','best'],bad:['worse','worst'],loud:['louder','loudest'],quiet:['quieter','quietest'],soft:['softer','softest'],hard:['harder','hardest'],old:['older','oldest'],new:['newer','newest'],young:['younger','youngest'],funny:['funnier','funniest'],dirty:['dirtier','dirtiest'],clean:['cleaner','cleanest'],wet:['wetter','wettest'],dry:['drier','driest'],easy:['easier','easiest'],high:['higher','highest'],low:['lower','lowest'],strong:['stronger','strongest'],heavy:['heavier','heaviest'],light:['lighter','lightest'],dark:['darker','darkest'],sweet:['sweeter','sweetest'],yummy:['yummier','yummiest'],scary:['scarier','scariest'],silly:['sillier','silliest'],busy:['busier','busiest'],tired:['more tired','most tired'],full:['fuller','fullest'],near:['nearer','nearest'],far:['further','furthest'],cute:['cuter','cutest'],pretty:['prettier','prettiest'],ugly:['uglier','ugliest'],angry:['angrier','angriest'],hungry:['hungrier','hungriest'],thirsty:['thirstier','thirstiest'],sick:['sicker','sickest'],warm:['warmer','warmest'],cool:['cooler','coolest'],great:['greater','greatest'],thin:['thinner','thinnest'],fat:['fatter','fattest']};
const NO_VF=new Set(['can','will','must','should','could','would','may','might','shall','be','am','is','are','was','were','let','please','stop']);
const CVC=w=>/[^aeiou][aeiou][bdgklmnprt]$/.test(w)&&!/(w|x|y)$/.test(w)&&w.length<=5&&!/^(open|visit|listen|happen|enter|answer|travel|cover|order|offer|water|color|colour)$/.test(w);
function enIng(w){ if(w==='be') return 'being'; if(/ie$/.test(w)) return w.slice(0,-2)+'ying'; if(/[^aeiou]e$/.test(w)&&!/(ee|ye|oe)$/.test(w)) return w.slice(0,-1)+'ing'; if(CVC(w)) return w+w.slice(-1)+'ing'; return w+'ing'; }
function enPast(w){ if(IRR_PAST[w]) return IRR_PAST[w]; if(/e$/.test(w)) return w+'d'; if(/[^aeiou]y$/.test(w)) return w.slice(0,-1)+'ied'; if(CVC(w)) return w+w.slice(-1)+'ed'; return w+'ed'; }
function enThird(w){ if(w==='have') return 'has'; if(w==='be') return 'is'; if(/(s|x|z|ch|sh|o)$/.test(w)) return w+'es'; if(/[^aeiou]y$/.test(w)) return w.slice(0,-1)+'ies'; return w+'s'; }
function enPlural(w){ if(IRR_PL[w]) return IRR_PL[w]; if(NO_PL.has(w)) return ''; if(/(s|x|z|ch|sh)$/.test(w)) return w+'es'; if(/[^aeiou]y$/.test(w)) return w.slice(0,-1)+'ies'; return w+'s'; }
function wordForms(it){ if(settings.forms===false||settings.lang!=='en'||!it||!it.w||it.form) return [];
  const base=String(it.custom?'':it.w[0]).trim(), w=base.toLowerCase(); if(!w||/[\s’'?!.]/.test(w)) return [];
  let f=[]; if(it.c==='v'&&!NO_VF.has(w)) f=[enPast(w),enIng(w),enThird(w)];
  else if(it.c==='n') f=[enPlural(w)];
  else if(it.c==='d'&&COMP[w]) f=COMP[w];
  const keepCap=s=>base[0]===base[0].toUpperCase()&&base[0]!==base[0].toLowerCase()?s[0].toUpperCase()+s.slice(1):s;
  return [...new Set(f.filter(x=>x&&x!==w))].map(keepCap); }
function applyForm(text){ const last=msg[msg.length-1]; if(!last) return;
  const base=last.form?last.baseItem:last;
  if(last.form&&text===word(base)){ msg[msg.length-1]=base; lastAdd=Date.now(); renderMsg(); return; }
  msg[msg.length-1]={key:'typed:'+text.toLowerCase(),e:base.e,img:base.img||'',w:[text,text],c:base.c,custom:true,label:text,form:true,baseItem:base};
  lastAdd=Date.now(); renderMsg(); if(settings.speakEach) sayItems([msg[msg.length-1]]); }

// ---------- My news: telling what happened, not only asking for things ----------
// News is added by parents and teachers as personal words in the "news" group (photo, sentence, own voice), so it
// travels between home and school. It is removed after 14 days. The talk buttons help to tell it and to chat.
const NEWS_DAYS=14;
function pruneNews(){ const cut=Date.now()-NEWS_DAYS*864e5, n=custom.length; custom=custom.filter(c=>c.group!=='news'||!c.t||c.t>cut); if(custom.length!==n) save(); }
function newsWhen(t){ if(!t) return ''; const d=Math.floor((new Date().setHours(0,0,0,0)-new Date(t).setHours(0,0,0,0))/864e5);
  const af=settings.lang==='af'; return d<=0?(af?'Vandag':'Today'):d===1?(af?'Gister':'Yesterday'):new Date(t).toLocaleDateString(af?'af-ZA':'en-ZA',{weekday:'long'}); }
function newsCells(){ pruneNews();
  const news=custom.filter(c=>c.group==='news').sort((a,b)=>(b.t||0)-(a.t||0)).map(c=>getItem('mine:'+c.id)).filter(it=>it&&!it.hidden)
    .map(it=>{ const c=custom.find(z=>'mine:'+z.id===it.key); return tileHTML(it,'newsy').replace('<span class="lbl">',`<span class="lbl"><small class="when">${esc(newsWhen(c&&c.t))}</small>`); });
  const talk=visibleItems(TALK).map(it=>tileHTML(it));
  return [...(news.length?news:[noteHTML('📰','No news yet. Add news from home or school: hold the gear › Overview › Add news.')]),...talk]; }
function addNews(){ openEditor(null); if(!ed) return; ed.group='news'; ed.e='📰'; $('#edEmoji').value='📰'; $('#edGroup').value='news';
  $('#edTitle').textContent='Add news · '+LANGS[settings.lang].name; const l=$('#edLabel'); l.maxLength=120; l.placeholder='e.g. I went to the beach with Gogo'; edPreview(); setTimeout(()=>l.focus(),50); }

// ---------- Letters & reading: letter sounds, Spell it, Read together ----------
// Evidence: many children who use AAC never get basic literacy; parents can teach it well with simple, structured
// practice. TTS can't say a pure letter sound, so a letter says its name and an example word until a parent or
// therapist records the sound itself (Record our language › Letter sounds).
const ABC_EX={a:['🍎','apple','appel'],b:['⚽','ball','bal'],c:['🐱','cat','sitroen'],d:['🐕','dog','donkie'],e:['🥚','egg','eier'],f:['🐟','fish','fiets'],
  g:['🍇','grapes','gogga'],h:['🎩','hat','hond'],i:['🐜','insect','ink'],j:['🧃','juice','jas'],k:['🪁','kite','koek'],l:['🦁','lion','leeu'],m:['🐒','monkey','maan'],
  n:['👃','nose','neus'],o:['🐙','octopus','oor'],p:['🐷','pig','perd'],q:['👑','queen',''],r:['🌈','rainbow','reën'],s:['☀️','sun','son'],t:['🐢','turtle','trein'],
  u:['☂️','umbrella','uil'],v:['🚐','van','vis'],w:['🍉','watermelon','water'],x:['🩻','x-ray','x-straal'],y:['🪀','yo-yo','ys'],z:['🦓','zebra','zoem']};
const abcEx=l=>{ const x=ABC_EX[l]; if(!x) return ['','']; return [x[0],settings.lang==='af'?x[2]:x[1]]; };
function letterTileHTML(k){ const l=k.slice(4), [e,w]=abcEx(l), it=getItem(k);
  return `<button class="tile dwell abc fk-w" data-act="letter" data-id="${k}">${it&&it.audio?'<span class="vo" aria-hidden="true">🎙️</span>':''}<span class="pic"><span class="sym abc-l" aria-hidden="true">${l.toUpperCase()}${l}</span></span><span class="lbl">${w?esc(e+' '+w):'&nbsp;'}</span></button>`; }
function sayLetter(k){ const it=getItem(k), l=k.slice(4), w=abcEx(l)[1];
  if(it&&it.audio){ sayItems([it]); if(w) setTimeout(()=>tts(w),1100); } else tts(w?`${l}. ${w}`:l); }
// Spell it: a picture from the child's own board; the next letter is chosen from a few big buttons, so it works with gaze and switches
let SP={w:'',it:null,pos:0,opts:[],last:''};
function spellWords(){ const out=[], seen=new Set(), B=boardKeys();
  B.keys.forEach((k,i)=>{ if(!k||!B.shown[i]) return; const it=getItem(k); if(!it||it.hidden) return; const w=String(word(it)).toLowerCase();
    if(/^[a-zêëôûéèïî]{2,6}$/.test(w)&&!seen.has(w)){ seen.add(w); out.push(it); } });
  return out.length>=3?out:['cat','dog','sun','cup','bed','ball'].map(w=>({key:'typed:'+w,e:{cat:'🐱',dog:'🐕',sun:'☀️',cup:'🥤',bed:'🛏️',ball:'⚽'}[w],w:[w,w],c:'n',label:w,custom:true})); }
function spellNew(){ const ws=spellWords().filter(it=>String(word(it)).toLowerCase()!==SP.last); const it=ws[Math.floor(Math.random()*ws.length)]||spellWords()[0];
  SP={w:String(word(it)).toLowerCase(),it,pos:0,opts:[],last:String(word(it)).toLowerCase()}; spellOpts(); }
function spellOpts(){ const right=SP.w[SP.pos], n=settings.cvi?2:Math.min(4,+settings.spellOpts||4), pool='abcdefghijklmnopqrstuvwxyz'.split('').filter(x=>x!==right);
  const o=[right]; while(o.length<n){ const x=pool.splice(Math.floor(Math.random()*pool.length),1)[0]; o.push(x); }
  SP.opts=o.sort(()=>Math.random()-.5); }
function spellCells(){ if(!SP.w) spellNew();
  const slots=SP.w.split('').map((ch,i)=>`<i class="${i<SP.pos?'on':''}">${i<SP.pos?esc(ch):''}</i>`).join('');
  return [`<div class="tile spell-target" aria-live="polite"><span class="pic">${picHTML(SP.it)}</span><span class="slots">${slots}</span></div>`,
    `<button class="tile dwell fk-v" data-act="spellhear"><span class="pic"><span class="sym" aria-hidden="true">🔊</span></span><span class="lbl">${settings.lang==='af'?'Luister':'Hear it'}</span></button>`,
    ...SP.opts.map(l=>`<button class="tile dwell abc spell-opt fk-w" data-act="spellpick" data-id="${l}"><span class="pic"><span class="sym abc-l">${l}</span></span></button>`),
    `<button class="tile dwell fk-x" data-act="spellnext"><span class="pic"><span class="sym" aria-hidden="true">⏭️</span></span><span class="lbl">${settings.lang==='af'?'Nog ’n woord':'Another word'}</span></button>`]; }
function spellPick(l,el){ if(!SP.w) return;
  if(l===SP.w[SP.pos]){ SP.pos++; if(SP.pos>=SP.w.length){ renderBoard(); tone([523,659,784,1047],.2,.12); sayItems([SP.it]); setTimeout(()=>{ if(view==='spell'){ spellNew(); renderBoard(); startSpot&&startSpot(); } },2200); return; }
    tts(l); spellOpts(); renderBoard(); startSpot&&startSpot(); }
  else { tone([330,262],.12,.14); if(el){ el.classList.add('nope'); setTimeout(()=>el.classList.remove('nope'),600); } } }
function abcCells(){ return [folderHTML('letters','🔤',litT('letters')),folderHTML('spell','✏️',litT('spell')),folderHTML('reading','📖',litT('reading'))]; }
function readingCells(){ return visibleItems(READTALK).map(it=>tileHTML(it)); }
const READ_TIP=()=>settings.lang==='af'?'Lees stadig, wys na die prente, wag vir die kind, en wys self woorde op die bord.':'Read slowly, point to the pictures, pause and wait for the child, and point to words on the board yourself.';

// ---------- My day: visual schedule, First / Then, and a visual timer ----------
// Set up on each device (home and school have different days); kept on this device.
const SCH_TPL=[['🌅','Wake up','Opstaan'],['🚽','Toilet','Toilet'],['🥣','Breakfast','Ontbyt'],['🪥','Brush teeth','Tande borsel'],['👕','Get dressed','Aantrek'],
  ['🚗','Car','Kar'],['🚌','Bus','Bus'],['🏫','School','Skool'],['🤸','Therapy','Terapie'],['🍎','Snack','Peuselhappie'],['🥪','Lunch','Middagete'],['🧸','Play','Speel'],
  ['🌳','Outside','Buite'],['🎵','Music','Musiek'],['🎨','Art','Kuns'],['🏊','Swimming','Swem'],['🛒','Shop','Winkel'],['👵','Visit Gogo','Kuier by Ouma'],['📺','TV','TV'],
  ['😌','Rest','Rus'],['🛁','Bath','Bad'],['🍽️','Dinner','Aandete'],['📖','Story','Storie'],['🛏️','Bed','Bed'],['💊','Medicine','Medisyne'],['🩺','Doctor','Dokter']];
let sched=(()=>{ const d=ls.get('khuluma.schedule',null); if(d&&Array.isArray(d.steps)) return d;
  return {now:0,steps:[0,2,3,4,7,10,11,20,21,22,23].map(i=>({id:uid('s'),e:SCH_TPL[i][0],l:[SCH_TPL[i][1],SCH_TPL[i][2]]}))}; })();
const saveSched=()=>ls.set('khuluma.schedule',sched);
const schL=st=>st.l[settings.lang==='af'?1:0]||st.l[0];
const SCH_T={schedule:['My day','My dag'],firstthen:['First, then','Eers, dan']};
const SW={first:['First','Eers'],then:['Then','Dan'],now:['Now','Nou'],done:['Finished','Klaar'],next:['Finished! What’s next?','Klaar! Wat’s volgende?'],timer:['Timer','Tydhouer']};
const sw=k=>SW[k][settings.lang==='af'?1:0];
function schedTile(st,i){ const cls=i<sched.now?' sch-done':i===sched.now?' sch-now':'';
  return `<button class="tile dwell sch fk-p${cls}" data-act="schsay" data-id="${i}">${i<sched.now?'<span class="vo" aria-hidden="true">✅</span>':''}<span class="pic"><span class="sym" aria-hidden="true">${E(st.e)}</span></span><span class="lbl">${i===sched.now?`<small class="when">${sw('now')}</small>`:''}${esc(schL(st))}</span></button>`; }
function scheduleCells(){ if(!sched.steps.length) return [noteHTML('🗓️','Add the steps of the day: hold the gear › My day')];
  return [...sched.steps.map(schedTile),
    `<button class="tile dwell fk-v sch-next" data-act="schnext"><span class="pic"><span class="sym" aria-hidden="true">✅</span></span><span class="lbl">${sw('next')}</span></button>`,
    folderHTML('firstthen','👉',SCH_T.firstthen[settings.lang==='af'?1:0]),
    `<button class="tile dwell fk-x" data-act="timer"><span class="pic"><span class="sym" aria-hidden="true">⏳</span></span><span class="lbl">${sw('timer')}</span></button>`]; }
function firstThenCells(){ const a=sched.steps[sched.now], b=sched.steps[sched.now+1]; if(!a) return [noteHTML('🎉',settings.lang==='af'?'Die dag is klaar':'The day is done')];
  const big=(st,w,act)=>`<button class="tile dwell ft fk-p" data-act="${act}" data-id="${act==='schsay'?sched.steps.indexOf(st):''}"><span class="lbl"><small class="when">${w}</small>${esc(schL(st))}</span><span class="pic"><span class="sym" aria-hidden="true">${E(st.e)}</span></span></button>`;
  return [big(a,sw('first'),'schsay'),...(b?[big(b,sw('then'),'schsay')]:[]),`<button class="tile dwell fk-v sch-next" data-act="schnext"><span class="pic"><span class="sym" aria-hidden="true">✅</span></span><span class="lbl">${sw('done')}</span></button>`]; }
function schedSay(i){ const st=sched.steps[+i]; if(!st) return; const w=+i===sched.now?sw('now'):+i===sched.now+1?sw('then'):'';
  tts((w?w+', ':'')+schL(st)); }
function schedNext(){ if(sched.now<sched.steps.length) sched.now++; saveSched(); const st=sched.steps[sched.now];
  tone([523,659,784],.15,.1); tts(st?`${sw('done')}! ${sw('now')}, ${schL(st)}.`:(settings.lang==='af'?'Klaar! Die dag is klaar.':'Finished! The day is done.')); renderBoard(); }
// visual timer: a shrinking ring in the corner, a chime at the end; tap it to stop
let timerT=0, timerEnd=0, timerLen=0;
function timerPick(){ const o=$('#timerOv'); o.hidden=false; }
function timerStart(min){ $('#timerOv').hidden=true; timerLen=min*60000; timerEnd=Date.now()+timerLen; clearInterval(timerT); timerT=setInterval(timerTick,500); timerTick(); $('#timerBadge').hidden=false; }
function timerStop(){ clearInterval(timerT); $('#timerBadge').hidden=true; timerEnd=0; }
function timerTick(){ const left=Math.max(0,timerEnd-Date.now()), f=timerLen?left/timerLen:0, b=$('#timerBadge');
  b.style.setProperty('--f',f); b.querySelector('b').textContent=left>=60000?Math.ceil(left/60000)+' min':Math.ceil(left/1000)+' s';
  if(left<=0){ timerStop(); tone([784,988,1175,988,784],.3,.18); const st=sched.steps[sched.now+1]; tts((settings.lang==='af'?'Die tyd is verby.':'Time is up.')+(st?` ${sw('then')}, ${schL(st)}.`:'')); } }
// settings: My day
function renderSchedSet(){ const box=$('#schList'); if(!box) return;
  box.innerHTML=sched.steps.length?sched.steps.map((st,i)=>`<div class="sch-row${i===sched.now?' on':''}"><span class="e">${esc(st.e)}</span><input value="${esc(schL(st))}" data-schl="${i}" maxlength="30" aria-label="Step ${i+1}"><button class="btn" data-schnow="${i}" title="Start here">${i===sched.now?'● Now':'Now'}</button><button class="btn" data-schmv="${i}:-1" ${i?'':'disabled'}>↑</button><button class="btn" data-schmv="${i}:1" ${i<sched.steps.length-1?'':'disabled'}>↓</button><button class="btn" data-schrm="${i}">✕</button></div>`).join(''):'<p class="note-text">No steps yet.</p>';
  $('#schAddSel').innerHTML=SCH_TPL.map((t,i)=>`<option value="${i}">${t[0]} ${settings.lang==='af'?t[2]:t[1]}</option>`).join('')+'<option value="-1">✏️ My own step</option>';
  $$('[data-schl]',box).forEach(inp=>inp.onchange=()=>{ const st=sched.steps[+inp.dataset.schl]; st.l[settings.lang==='af'?1:0]=inp.value.trim()||schL(st); saveSched(); renderBoard(); });
  $$('[data-schnow]',box).forEach(b=>b.onclick=()=>{ sched.now=+b.dataset.schnow; saveSched(); renderSchedSet(); renderBoard(); });
  $$('[data-schmv]',box).forEach(b=>b.onclick=()=>{ const [i,d]=b.dataset.schmv.split(':').map(Number), j=i+d; const x=sched.steps.splice(i,1)[0]; sched.steps.splice(j,0,x); if(sched.now===i) sched.now=j; else if(sched.now===j) sched.now=i; saveSched(); renderSchedSet(); renderBoard(); });
  $$('[data-schrm]',box).forEach(b=>b.onclick=()=>{ const i=+b.dataset.schrm; sched.steps.splice(i,1); if(sched.now>i) sched.now--; sched.now=Math.min(sched.now,sched.steps.length); saveSched(); renderSchedSet(); renderBoard(); }); }
$('#schAdd').addEventListener('click',()=>{ const i=+$('#schAddSel').value, t=i>=0?SCH_TPL[i]:['⭐','New step','Nuwe stap']; sched.steps.push({id:uid('s'),e:t[0],l:[t[1],t[2]]}); saveSched(); renderSchedSet(); renderBoard(); });
$('#schReset').addEventListener('click',()=>{ sched.now=0; saveSched(); renderSchedSet(); renderBoard(); toast('Back to the first step'); });
$$('#timerOv [data-min]').forEach(b=>b.addEventListener('click',()=>timerStart(+b.dataset.min)));
$('#timerCancel').addEventListener('click',()=>{ $('#timerOv').hidden=true; });
$('#timerBadge').addEventListener('click',()=>{ timerStop(); toast('Timer stopped'); });

// ---------- Khuluma Control: running a button ----------
function ctlTileHTML(it){ const st=it.kind==='call'?'Call':it.kind==='button'?'Go':it.state?'On':'Off';
  return `<button class="tile dwell ktl fk-x${it.state&&it.kind==='toggle'?' ctl-on':''}${it.kind==='call'?' ctl-call':''}" data-act="ctl" data-id="${esc(it.id)}" aria-pressed="${it.kind==='toggle'?!!it.state:'false'}"><span class="pic"><span class="sym" aria-hidden="true">${E(it.e)}</span></span><span class="lbl">${esc(it.label)}<small class="ctl-st">${st}</small></span></button>`; }
async function ctlSend(a,it,turnOn){ if(!a||!a.v||a.type==='say') return true;
  try{
    if(a.type==='shortcut'){ const back=location.href.split('#')[0];
      location.href='shortcuts://x-callback-url/run-shortcut?name='+encodeURIComponent(a.v)+'&x-success='+encodeURIComponent(back)+'&x-error='+encodeURIComponent(back); return true; }
    if(a.type==='webhook'){ if(!/^https:\/\//i.test(a.v)){ toast('The web link must start with https://'); return false; }
      await fetch(a.v,{method:'POST',mode:'no-cors',headers:{'Content-Type':'text/plain'},body:JSON.stringify({from:'khuluma',button:it.label,state:it.kind==='toggle'?(turnOn?'on':'off'):'press'})}); return true; }
    if(a.type==='link'){ const w=window.open(a.v,'_blank'); if(!w) location.href=a.v; return true; }
  }catch(e){ toast(navigator.onLine?'Could not reach '+it.label+'. Someone nearby heard the request.':'No internet: '+it.label+' could not be switched. Someone nearby heard the request.'); return false; }
  return true; }
let ctlCallT=0;
function callCarer(text){ const o=$('#ctlCallOv'); if(!o) return; o.hidden=false; $('#ctlCallTxt').textContent=(window.khulumaChildName?window.khulumaChildName+' is calling you':'Someone is calling you');
  let n=0; clearInterval(ctlCallT); const ring=()=>{ tone([660,880,1100,880,1100],.45,.16); if(++n>=15) stopCall(); }; ring(); ctlCallT=setInterval(ring,4000); }
function stopCall(){ clearInterval(ctlCallT); const o=$('#ctlCallOv'); if(o) o.hidden=true; }
async function ctlRun(id,force){ const it=ctl.items.find(x=>x.id===id); if(!it) return;
  const turnOn=force!=null?force:(it.kind==='toggle'?!it.state:true);
  const a=(it.kind==='toggle'&&!turnOn)?it.off:it.on, say=(it.kind==='toggle'&&!turnOn)?it.sayOff:it.sayOn;
  if(it.kind==='toggle'){ it.state=turnOn; saveCtl(); }
  if(ctl.speak!==false&&say) sayText(say);
  if(it.kind==='call') callCarer(say);
  log.ctl=log.ctl||{}; log.ctl[it.label]=(log.ctl[it.label]||0)+1; saveLog();
  if(view==='control') renderBoard();
  await ctlSend(a,it,turnOn); }

// ---------- Khuluma Control: settings (this device only) ----------
const CTL_TYPES=[['say','Say it only'],['shortcut','Apple Shortcut'],['webhook','Web link (https)'],['link','Open a link']];
const ctlPH={say:'',shortcut:'Exact Shortcut name, e.g. Lights on',webhook:'https://…/api/webhook/lights_on',link:'https://wa.me/27… or tel:…'};
let ctlOpen='';
function ctlActHTML(it,which){ const a=it[which]||{type:'say',v:''};
  return `<div class="fld"><label>${which==='on'?(it.kind==='toggle'?'When switched on':'When chosen'):'When switched off'}</label><div class="ctl-act">
    <select data-ctlt="${which}">${CTL_TYPES.map(([v,n])=>`<option value="${v}" ${a.type===v?'selected':''}>${n}</option>`).join('')}</select>
    <input data-ctlv="${which}" value="${esc(a.v||'')}" placeholder="${esc(ctlPH[a.type]||'')}" ${a.type==='say'?'hidden':''} autocomplete="off" autocapitalize="off" spellcheck="false"></div></div>`; }
function renderCtl(){ const box=$('#ctlList'); if(!box) return;
  $('#ctlOn').checked=!!ctl.on; $('#ctlSpeak').checked=ctl.speak!==false;
  $('#ctlAddSel').innerHTML=CTL_TPL.map(t=>`<option value="${t[0]}">${t[1]} ${esc(t[2])}</option>`).join('')+'<option value="custom">✏️ My own button</option>';
  box.innerHTML=ctl.items.length?ctl.items.map((it,i)=>`<details class="ctl-item" data-ctl="${esc(it.id)}" ${ctlOpen===it.id?'open':''}><summary><span class="e" aria-hidden="true">${esc(it.e)}</span>${esc(it.label)}<span class="k">${it.kind==='toggle'?'On / off':it.kind==='call'?'Calls a carer':'Button'} · ${esc((CTL_TYPES.find(x=>x[0]===(it.on||{}).type)||CTL_TYPES[0])[1])}</span></summary>
    <div class="ctl-grid">
      <div class="fld"><label>Name on the button</label><input data-ctlf="label" value="${esc(it.label)}" maxlength="24"></div>
      <div class="fld"><label>Picture (emoji)</label><input data-ctlf="e" value="${esc(it.e)}" maxlength="4"></div>
      <div class="fld"><label>Kind</label><select data-ctlf="kind"><option value="toggle" ${it.kind==='toggle'?'selected':''}>On / off</option><option value="button" ${it.kind==='button'?'selected':''}>One action</option><option value="call" ${it.kind==='call'?'selected':''}>Call a carer (alarm on this device)</option></select></div>
      <div class="fld"><label>${it.kind==='toggle'?'Said when switched on':'Said when chosen'}</label><input data-ctlf="sayOn" value="${esc(it.sayOn||'')}"></div>
      ${it.kind==='toggle'?`<div class="fld"><label>Said when switched off</label><input data-ctlf="sayOff" value="${esc(it.sayOff||'')}"></div>`:''}
      ${ctlActHTML(it,'on')}${it.kind==='toggle'?ctlActHTML(it,'off'):''}
    </div>
    <div class="btns" style="margin-top:12px"><button class="btn" data-ctltest="on">▶ Test${it.kind==='toggle'?' on':''}</button>${it.kind==='toggle'?'<button class="btn" data-ctltest="off">▶ Test off</button>':''}
      <button class="btn" data-ctlmv="-1" ${i?'':'disabled'}>↑</button><button class="btn" data-ctlmv="1" ${i<ctl.items.length-1?'':'disabled'}>↓</button><button class="btn" data-ctlrm>Remove</button></div>
  </details>`).join(''):'<p class="note-text">No buttons yet. Add one below.</p>';
  $$('.ctl-item',box).forEach(d=>{ const it=ctl.items.find(x=>x.id===d.dataset.ctl); if(!it) return;
    d.addEventListener('toggle',()=>{ if(d.open) ctlOpen=it.id; else if(ctlOpen===it.id) ctlOpen=''; });
    $$('[data-ctlf]',d).forEach(inp=>inp.addEventListener('change',()=>{ const f=inp.dataset.ctlf; it[f]=inp.value.trim()||(f==='label'?'Button':f==='e'?'🔘':'');
      if(f==='kind'){ it.state=false; if(it.kind!=='toggle') it.sayOff=''; } saveCtl(); renderCtl(); renderAll(); }));
    $$('[data-ctlt]',d).forEach(sel=>sel.addEventListener('change',()=>{ const w=sel.dataset.ctlt; it[w]={type:sel.value,v:sel.value==='say'?'':((it[w]||{}).v||'')}; saveCtl(); renderCtl(); }));
    $$('[data-ctlv]',d).forEach(inp=>inp.addEventListener('change',()=>{ const w=inp.dataset.ctlv, v=inp.value.trim();
      if(it[w].type==='webhook'&&v&&!/^https:\/\//i.test(v)) toast('Use the https:// address. Plain http:// links are blocked by the browser.');
      it[w].v=v; saveCtl(); }));
    $$('[data-ctltest]',d).forEach(b=>b.onclick=()=>{ $$('[data-ctlv]',d).forEach(inp=>{ it[inp.dataset.ctlv].v=inp.value.trim(); }); saveCtl(); ctlRun(it.id,b.dataset.ctltest==='on'); if(it.kind==='call') setTimeout(stopCall,6000); });
    $$('[data-ctlmv]',d).forEach(b=>b.onclick=()=>{ const i=ctl.items.indexOf(it), j=i+(+b.dataset.ctlmv); if(j<0||j>=ctl.items.length) return; ctl.items.splice(i,1); ctl.items.splice(j,0,it); saveCtl(); renderCtl(); renderAll(); });
    const rm=d.querySelector('[data-ctlrm]'); rm.onclick=()=>{ if(rm.dataset.sure!=='1'){ rm.dataset.sure='1'; rm.textContent='Tap again to remove'; return; } ctl.items=ctl.items.filter(x=>x!==it); saveCtl(); renderCtl(); renderAll(); };
  }); }
$('#ctlOn').addEventListener('change',e=>{ ctl.on=e.target.checked; saveCtl(); renderAll(); toast(ctl.on?'Control is on the board: look for 🏠 Control':'Control is hidden on this device'); });
$('#ctlSpeak').addEventListener('change',e=>{ ctl.speak=e.target.checked; saveCtl(); });
$('#ctlAdd').addEventListener('click',()=>{ const v=$('#ctlAddSel').value, t=CTL_TPL.find(x=>x[0]===v)||['mine','🔘','My button','toggle','On, please.','Off, please.'];
  const it=ctlFrom(t); ctl.items.push(it); ctlOpen=it.id; saveCtl(); renderCtl(); renderAll(); });
$('#ctlCallStop').addEventListener('click',stopCall);

// ---------- low-tech: print a board, yes/no cards, topic pages, About me passport ----------
const PR={kind:'board'};
const PCOL={p:'#e9be14',v:'#35a24a',d:'#3a7fd0',n:'#ec7f22',s:'#e0599a',q:'#8b5bd0',x:'#999'};
const ROWCOL=['#3a7fd0','#35a24a','#ec7f22','#8b5bd0','#e0599a','#e9be14'];
function childName(){ return (settings.passport&&settings.passport.name)||window.khulumaChildName||''; }
// a picture for print: the bundled set on white pages, the emoji on CVI (black) pages
function pic(e,o){ if(!e) return ''; if(/^#\d+$/.test(e)) return E(e); if(o&&o.cvi) return esc(e); const s=symSrc(e,true); return s?`<img class="se" src="${s}" alt="">`:esc(e); }
function pcellHTML(it,o){ if(!it) return '<div class="pcell empty"></div>';
  const u=it.img&&urls.get(it.img), l2=o.l2&&settings.lang2&&!it.custom&&!it.label?`<small>${esc(it.w[L(settings.lang2)])}</small>`:'';
  return `<div class="pcell fk-${it.c||'x'}${o.cut?' cut':''}">${''}<div class="pw">${esc(word(it))}${l2}</div><div class="pp">${u?`<img src="${u}" alt="">`:`<span>${pic(it.e,o)}</span>`}</div></div>`; }
function pageHTML(o,title,body,cls=''){
  const nm=childName();
  return `<div class="ppage ${o.orient}${o.cvi?' cvi':''} ${cls}" style="--pcvi:${settings.cviColour}"><div class="ph"><span>${esc(title)}${nm?' · '+esc(nm):''}</span><small>Khuluma · getkhuluma.com</small></div>${body}<div class="pf">Point to, look at or touch a picture to talk. Wait, and give time to answer.</div></div>`; }
function gridHTML(keys,c,r,o){
  const n=c*r, cell=Math.min(o.orient==='portrait'?190/c:277/c,(o.orient==='portrait'?255:170)/r);   // mm per cell, for font sizing
  const st=`grid-template-columns:repeat(${c},minmax(0,1fr));grid-template-rows:repeat(${r},minmax(0,1fr));--c:${c};--pfs:${Math.max(9,Math.min(40,cell*.42)).toFixed(1)}pt;--pes:${Math.max(16,Math.min(130,cell*1.5)).toFixed(0)}pt`;
  if(o.scan){ let h=''; for(let y=0;y<r;y++){ h+=`<div class="prow" style="background:${ROWCOL[y%ROWCOL.length]}">${y+1}</div>`; for(let x=0;x<c;x++) h+=pcellHTML(getItem(keys[y*c+x]),o); }
    return `<div class="pgrid scan" style="${st}">${h}</div>`; }
  return `<div class="pgrid" style="${st}">${keys.slice(0,n).map(k=>pcellHTML(k&&getItem(k),o)).join('')}</div>`; }
function prOpts(){ return {orient:$('#prOrient').value,cvi:$('#prCvi').checked,l2:$('#prL2').checked,scan:$('#prScan').checked,cut:$('#prCut').checked}; }
function buildPrint(){
  const o=prOpts(), k=PR.kind; let pages=[];
  if(k==='board'){ const g=$('#prSize').value, [c,r]=g.split('x').map(Number), first=c*r<=9;
    let keys=coreLayout(c,r,first).map(x=>{ const it=getItem(x); return it&&!it.hidden?x:null; }), cc=c, rr=r;
    if(g===dims().join('x')){ const B=boardKeys(); cc=B.c; rr=B.r; keys=B.keys.map((x,i)=>{ const it=getItem(x); return it&&!it.hidden&&B.shown[i]?x:null; }); }
    pages.push(pageHTML(o,first?'My first words':'My core words',gridHTML(keys,cc,rr,o))); }
  if(k==='yesno'){ const four=$('#prYn4').checked, oo={...o,scan:false};
    const card=(cls,e,w)=>`<div class="pcell ${cls}${o.cut?' cut':''}"><div class="pw">${esc(w)}</div><div class="pp"><span>${pic(e,o)}</span></div></div>`;
    const yes=UI_WORD('yes'), no=UI_WORD('no');
    const cells=[card('p-yes','✅',yes),card('p-no','❌',no)].concat(four?[card('fk-q','🤷',UI_WORD('dontknow')),card('fk-x','✋',UI_WORD('stop'))]:[]);
    const cols=four?2:2, rows=four?2:1;
    pages.push(pageHTML(oo,'Yes and no',`<div class="pgrid ynp" style="grid-template-columns:repeat(${cols},minmax(0,1fr));grid-template-rows:repeat(${rows},minmax(0,1fr))">${cells.join('')}</div>`,'ynp')); }
  if(k==='topic'){ const t=$('#prTopic').value, [c,r]=$('#prPer').value.split('x').map(Number), per=c*r;
    let keys=[], title='';
    if(t.startsWith('pgroup:')){ const g=t.slice(7), p=PERSONAL.find(x=>x[0]===g); keys=visibleItems(custom.filter(x=>x.group===g).map(x=>'mine:'+x.id)).map(it=>it.key); title=p?p[2][L()]:'My words'; }
    else { const l=listOf(t); keys=l?visibleItems(l.items).map(it=>it.key):[]; title=l?l.n[L()]:''; }
    if(!keys.length) pages.push(pageHTML(o,title,'<p style="font-size:16pt;margin:auto">No words here yet. Add personal words with photos first.</p>'));
    for(let i=0;i<keys.length;i+=per){ const slice=keys.slice(i,i+per); while(slice.length<per) slice.push(null);
      pages.push(pageHTML(o,title+(keys.length>per?` (${i/per+1}/${Math.ceil(keys.length/per)})`:''),gridHTML(slice,c,r,{...o,scan:false}))); } }
  if(k==='pass') pages.push(passportHTML());
  if(k==='book') return bookHTML(o);
  return pages.join('');
}
function UI_WORD(id){ const it=getItem('core:'+id); if(it) return word(it); return ({dontknow:'I don’t know',stop:'stop',yes:'yes',no:'no'})[id]||id; }
function renderPrint(){
  $$('#prKind .pchip').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===PR.kind));
  $$('.pr-o').forEach(d=>d.hidden=!d.dataset.for.split(' ').includes(PR.kind));
  $('#prL2').closest('.pr-o').hidden=$('#prL2').closest('.pr-o').hidden||!settings.lang2;
  if(PR.kind==='book') renderBookOpts();
  $('#prPrev').innerHTML=buildPrint();
  $('#prTip').textContent={board:'Tip: print the same size the child uses on the screen, so the words are in the same places. Laminate it, or slip it into a plastic sleeve.',
    yesno:'Tip: hold the cards up apart, wide enough for the child to look at or reach one clearly. Always keep YES and NO on the same sides.',
    topic:'Tip: topic pages make a flip book. Print, cut on the lines, and keep them on a ring.',
    pass:'Fill in the About me passport first, then print it for school, family and new therapists.',
    book:`Your book has ${$$('#prPrev .ppage').length} pages. Print double-sided if you like, laminate the pages you use most, and keep them in a ring binder or a display file. Print a new copy when the board changes, so the words stay in the same places.`}[PR.kind];
}
function openPrint(kind){
  PR.kind=kind||PR.kind;
  $('#prSize').innerHTML=LADDER.map(([n,g])=>`<option value="${g}">${n} button${n>1?'s':''}${n<=9?' (first words)':''}</option>`).join('');
  const cur=(settings.cvi?settings.cviGrid:settings.grid); $('#prSize').value=LADDER.some(([n,g])=>g===cur)?cur:'3x3';
  const lists=[...PERSONAL.map(([g,e,n])=>[`pgroup:${g}`,`${e} ${n[L()]} (my words)`]),...LIST_ORDER.filter(id=>id!=='personal').map(id=>[`list:${id}`,`${LISTS[id].e} ${LISTS[id].n[L()]}`]),...TOPIC_ORDER.map(id=>[`list:${id}`,`${TOPICS[id].e} ${TOPICS[id].n[L()]}`])];
  $('#prTopic').innerHTML=lists.map(([v,n])=>`<option value="${v.replace('list:','')}">${esc(n)}</option>`).join('');
  $('#prCvi').checked=!!settings.cvi; $('#prL2').checked=!!settings.showL2;
  $('#prOrient').value=PR.kind==='pass'?'portrait':'landscape';
  $('#printOv').hidden=false; renderPrint();
}
function doPrint(){
  const o=prOpts(), html=buildPrint(); const orient=PR.kind==='pass'?'portrait':o.orient;
  let st=$('#pageSize'); if(!st){ st=document.createElement('style'); st.id='pageSize'; document.head.appendChild(st); }
  st.textContent=`@page{size:A4 ${orient};margin:0}`;
  $('#printArea').innerHTML=html; document.body.classList.add('printing');
  const done=()=>{ document.body.classList.remove('printing'); $('#printArea').innerHTML=''; window.removeEventListener('afterprint',done); };
  window.addEventListener('afterprint',done);
  const imgs=[...$$('#printArea img')].filter(i=>!i.complete);
  const ready=Promise.race([Promise.all(imgs.map(i=>new Promise(r=>{ i.addEventListener('load',r,{once:true}); i.addEventListener('error',r,{once:true}); }))),new Promise(r=>setTimeout(r,8000))]);
  if(imgs.length) toast('Getting the pictures ready…');
  ready.then(()=>setTimeout(()=>{ try{ window.print(); }catch(e){ toast('Printing is not available here. Open Khuluma in Safari or Chrome.'); } setTimeout(done,1500); },150));
}
$('#openPrint').addEventListener('click',()=>openPrint('board'));
$('#prClose').addEventListener('click',()=>$('#printOv').hidden=true);
$('#prGo').addEventListener('click',doPrint);
$$('#prKind .pchip').forEach(b=>b.addEventListener('click',()=>{ PR.kind=b.dataset.k; if(PR.kind==='pass') $('#prOrient').value='portrait'; renderPrint(); }));
// ---------- communication book: everything a family needs on paper, chosen section by section ----------
const BOOK_SECS=[
 ['cover','📕','Cover page','Name, photo and a note to give time'],
 ['contents','📑','Contents','Every section with its page number'],
 ['partner','🤝','How to talk with me','Steps for anyone using the book with the child'],
 ['pass','🪪','About me passport','Filled in under Settings › About me (portrait books)'],
 ['core','⭐','Core words board','Same words in the same places as on the screen'],
 ['yesno','👍','Yes, no, I don’t know, stop','Big cards for quick answers'],
 ['important','🆘','Important messages','Toilet, help, stop, pain, a break and more'],
 ['pain','🩹','Where it hurts','Body parts and a pain scale'],
 ['quick','⚡','QuickFires','Ready-made phrases'],
 ['feel','😊','Feelings','Feeling words with pictures'],
 ['mywords','💛','My words with photos','Family, friends and favourite things'],
 ['schedule','🗓️','My day','Today’s steps as a picture timetable'],
 ['topics','📚','Topic pages','Choose the topics below'],
 ['acts','🎲','Speech activities','Choose the activities below'],
 ['abc','🔤','Alphabet board','Letters, numbers and spelling helpers']];
const TABCOL=['#2f7d5b','#3a7fd0','#e46b26','#8b5bd0','#d23a6a','#b58a00','#1f8f9a','#6a7d2f','#c0392b','#4b5bb5'];
const BK_DEF={on:['cover','contents','partner','core','yesno','important','pain','quick','feel','mywords','topics','abc'],
  topics:['food','drinks','actions','people','places','toys','home','school'],acts:[],per:'4x3',core:'screen',low:false,bind:false,tabs:true};
let BK=Object.assign({},BK_DEF,ls.get('khuluma.book',{})); const saveBK=()=>ls.set('khuluma.book',BK);
const bkOn=id=>BK.on.includes(id);
function bkTopicList(){ return [...PERSONAL.filter(([g])=>custom.some(c=>c.group===g)).map(([g,e,n])=>[`pgroup:${g}`,e,n[L()]+' (my words)']),
  ...LIST_ORDER.filter(id=>id!=='personal'&&id!=='feel').map(id=>[id,LISTS[id].e,LISTS[id].n[L()]]),
  ...TOPIC_ORDER.map(id=>[id,TOPICS[id].e,TOPICS[id].n[L()]]),...(typeof ADV_ORDER!=='undefined'?ADV_ORDER:[]).filter(id=>TOPICS[id]).map(id=>[id,TOPICS[id].e,TOPICS[id].n[L()]+' ★'])]; }
function bkKeysOf(id){ if(id.startsWith('pgroup:')){ const g=id.slice(7); return visibleItems(custom.filter(x=>x.group===g).map(x=>'mine:'+x.id)).map(it=>it.key); }
  const l=listOf(id); return l?visibleItems(l.items).map(it=>it.key):[]; }
function bkNameOf(id){ if(id.startsWith('pgroup:')){ const p=PERSONAL.find(x=>x[0]===id.slice(7)); return p?p[2][L()]:'My words'; } const l=listOf(id); return l?l.n[L()]:id; }
// split a word list over pages of c×r cells
// portrait paper: more rows than columns, so cells stay square
const bkFit=(c,r,o)=>o.orient==='portrait'&&c>r?[r,c]:[c,r];
function bkGridPages(sec,title,keys,c,r,o){ [c,r]=bkFit(c,r,o); const per=c*r, out=[];
  if(!keys.length) return out;
  for(let i=0;i<keys.length;i+=per){ const s=keys.slice(i,i+per); while(s.length<per) s.push(null);
    out.push({sec,tab:['topics','mywords'].includes(sec)?title:'',title:title+(keys.length>per?` (${i/per+1} of ${Math.ceil(keys.length/per)})`:''),body:gridHTML(s,c,r,{...o,scan:false})}); }
  return out; }
function bkPages(o){
  const P=[], [pc,pr]=BK.per.split('x').map(Number), nm=childName(), p=ps();
  if(bkOn('cover')) P.push({sec:'cover',title:'',cls:'bk-cover',bare:true,body:`<div class="bk-cv">
      ${p.photo?`<img class="bk-ph" src="${p.photo}" alt="">`:`<div class="bk-ph bk-ph0">${E('💬')}</div>`}
      <h1>${nm?esc(nm)+'’s':'My'} communication book</h1>
      <p class="bk-lead">I talk with pictures. Point to, look at or touch the pictures with me, and give me time to answer.</p>
      <div class="bk-yn"><span>${E('✅')} ${esc(UI_WORD('yes'))}</span><span>${E('❌')} ${esc(UI_WORD('no'))}</span></div>
      <div class="bk-ret"><b>If you find this book, please return it to</b><span></span><span></span></div>
      <small>Made with Khuluma · getkhuluma.com</small></div>`});
  if(bkOn('partner')){ const yes=(p.yes||[]).map(i=>YES_OPTS[i]).filter(Boolean), no=(p.no||[]).map(i=>NO_OPTS[i]).filter(Boolean); if(p.yesOther) yes.push(p.yesOther); if(p.noOther) no.push(p.noOther);
    const scan=settings.mode==='scan'||o.scan;
    P.push({sec:'partner',title:'How to talk with me',cls:'bk-text',body:`<div class="bk-cols"><div>
      <ol class="bk-steps">
        <li><b>Get my attention.</b> Say my name, come to my level and show me the book.</li>
        <li><b>Point while you talk.</b> When you speak to me, point to one or two key pictures: “Do you want <u>more</u>?”</li>
        <li><b>Wait.</b> Count slowly to ${p.wait?esc(String(p.wait)):'10'} in your head. Give me time to look, point or move.</li>
        <li><b>Accept my way.</b> I may look at a picture, touch it, point with my eyes or use my yes and no.</li>
        <li><b>Say it back and add a word.</b> If I show “drink”, say “You want a <u>drink</u>. A <u>cold drink</u>.”</li>
        <li><b>Check with me.</b> Ask “Is that right?” and wait for my yes or no.</li></ol>
      ${scan?`<div class="bk-note"><b>If I can’t point:</b> go along the rows one by one and say each row number. I show YES when you reach my row. Then go along the pictures in that row the same way.</div>`:''}
      </div><div>
      <div class="bk-box yes"><h3>${E('✅')} I say YES by</h3><p>${yes.length?esc(yes.join(', ')):'Ask my family how I say yes.'}</p></div>
      <div class="bk-box no"><h3>${E('❌')} I say NO by</h3><p>${no.length?esc(no.join(', ')):'Ask my family how I say no.'}</p></div>
      <div class="bk-box"><h3>${E('🧭')} Finding words</h3><p>The core words page has the words I use most. Topics follow with coloured tabs on the edge of the page. The contents page lists every section.</p></div>
      </div></div>`}); }
  if(bkOn('pass')&&o.orient==='portrait') P.push({sec:'pass',title:'About me',raw:passportHTML()});
  if(bkOn('core')){ const g=BK.core==='screen'?(settings.cvi?settings.cviGrid:settings.grid):BK.core, [c,r]=g.split('x').map(Number), first=c*r<=9;
    let keys=coreLayout(c,r,first).map(x=>{ const it=getItem(x); return it&&!it.hidden?x:null; }), cc=c, rr=r;
    if(g===dims().join('x')){ const B=boardKeys(); cc=B.c; rr=B.r; keys=B.keys.map((x,i)=>{ const it=getItem(x); return it&&!it.hidden&&B.shown[i]?x:null; }); }
    P.push({sec:'core',title:first?'My first words':'My core words',body:gridHTML(keys,cc,rr,o)}); }
  if(bkOn('yesno')){ const card=(cls,e,w)=>`<div class="pcell ${cls}${o.cut?' cut':''}"><div class="pw">${esc(w)}</div><div class="pp"><span>${pic(e,o)}</span></div></div>`;
    P.push({sec:'yesno',title:'Yes and no',cls:'ynp',body:`<div class="pgrid ynp" style="grid-template-columns:repeat(2,minmax(0,1fr));grid-template-rows:repeat(2,minmax(0,1fr))">${[card('p-yes','✅',UI_WORD('yes')),card('p-no','❌',UI_WORD('no')),card('fk-q','🤷',UI_WORD('dontknow')),card('fk-x','✋',UI_WORD('stop'))].join('')}</div>`}); }
  if(bkOn('important')) P.push(...bkGridPages('important','Important messages',emergKeys().filter(k=>{ const it=getItem(k); return it&&!it.hidden; }),5,4,o));
  if(bkOn('pain')){ const parts=(TOPICS.bodyparts?visibleItems(TOPICS.bodyparts.items).map(it=>it.key):[]).slice(0,12); while(parts.length<12) parts.push(null);
    const FACE=['😀','🙂','😐','😣','😭','💢'], SC=['#2f9a57','#86b02f','#e3a628','#e46b26','#d23a3a','#3a7fd0'];
    P.push({sec:'pain',title:'Where does it hurt?',body:`<div class="bk-pain">${gridHTML(parts,...bkFit(4,3,o),{...o,scan:false})}
      <div class="bk-scale">${LEVELS.map((l,i)=>`<div class="bk-lev" style="--lc:${SC[i]}"><span>${pic(FACE[i],o)}</span><b>${esc(l.lbl[L()])}</b>${i<5?`<i>${i}</i>`:''}</div>`).join('')}</div></div>`}); }
  if(bkOn('quick')) P.push(...bkGridPages('quick','QuickFires',visibleItems(QUICKFIRES).map(it=>it.key),pc,pr,o));
  if(bkOn('feel')) P.push(...bkGridPages('feel',bkNameOf('feel'),bkKeysOf('feel'),pc,pr,o));
  if(bkOn('mywords')) PERSONAL.forEach(([g])=>{ if(g==='news') return; P.push(...bkGridPages('mywords',bkNameOf('pgroup:'+g),bkKeysOf('pgroup:'+g),pc,pr,o)); });
  if(bkOn('schedule')&&sched.steps.length){ const per=12;
    for(let i=0;i<sched.steps.length;i+=per){ const s=sched.steps.slice(i,i+per);
      P.push({sec:'schedule',title:SCH_T.schedule[L()],body:`<div class="bk-day">${s.map((st,j)=>`<div class="pcell fk-p${o.cut?' cut':''}"><i class="bk-n">${i+j+1}</i><div class="pw">${esc(schL(st))}</div><div class="pp"><span>${pic(st.e,o)}</span></div></div>`).join('')}</div>`}); } }
  if(bkOn('topics')) BK.topics.forEach(id=>{ if(id.startsWith('pgroup:')||listOf(id)) P.push(...bkGridPages('topics',bkNameOf(id),bkKeysOf(id),pc,pr,o)); });
  if(bkOn('acts')) BK.acts.forEach(id=>{ const a=ACTIVITIES.find(x=>x.id===id); if(!a) return;
    P.push({sec:'acts',tab:agName(id),title:agName(id),body:gridHTML(a.grid.flat(),a.cols,a.grid.length,{...o,scan:false})}); });
  if(bkOn('abc')){ const V='aeiou', L2=[...'abcdefghijklmnopqrstuvwxyz'].map(ch=>`<div class="bk-l${V.includes(ch)?' v':''}${o.cut?' cut':''}">${ch}</div>`),
      D=[...'0123456789'].map(d=>`<div class="bk-l d${o.cut?' cut':''}">${d}</div>`),
      X=[['🔁','start again'],['⏭️','end of word'],['🤷',UI_WORD('dontknow')],['✋',UI_WORD('stop')]].map(([e,t])=>`<div class="bk-l x${o.cut?' cut':''}"><span>${pic(e,o)}</span><small>${esc(t)}</small></div>`);
    P.push({sec:'abc',title:'Letters and numbers',cls:'bk-abcp',body:`<div class="bk-abc">${[...L2,...D,...X].join('')}</div>`}); }
  return P; }
function bookHTML(o){
  const P=bkPages(o), nm=childName(), secs=BOOK_SECS.filter(s=>P.some(p=>p.sec===s[0])&&s[0]!=='cover');
  const start={}; let contents=null;
  if(bkOn('contents')&&secs.length>1){ contents={sec:'contents',title:'Contents'}; const at=P.length&&P[0].sec==='cover'?1:0; P.splice(at,0,contents); }
  P.forEach((p,i)=>{ if(!(p.sec in start)) start[p.sec]=i+1; });
  if(contents) contents.body=`<ol class="bk-toc">${secs.filter(s=>s[0]!=='contents').map(s=>{ const i=BOOK_SECS.indexOf(s);
      const subs=P.filter(p=>p.sec===s[0]&&['topics','mywords','acts'].includes(s[0])).map(p=>p.title.replace(/ \(\d+ of \d+\)$/,'')).filter((t,j,a)=>a.indexOf(t)===j);
      return `<li style="--tc:${TABCOL[i%TABCOL.length]}"><span class="dot"></span><b>${s[1]} ${esc(s[2])}</b><em>${start[s[0]]}</em>${subs.length>1?`<small>${subs.map(esc).join(' · ')}</small>`:''}</li>`; }).join('')}</ol>`;
  const tkey=p=>p.sec+(p.tab?':'+p.tab:''), tabsUsed=[...new Set(P.filter(p=>!p.bare&&p.sec!=='contents').map(tkey))];
  return P.map((p,i)=>{ const n=i+1, si=BOOK_SECS.findIndex(s=>s[0]===p.sec), sec=BOOK_SECS[si];
    if(p.raw) return p.raw.replace('<div class="ppage portrait pass">',`<div class="ppage portrait pass${BK.bind?' bind':''}">`);
    const ti=tabsUsed.indexOf(tkey(p)), tab=BK.tabs&&!p.bare&&ti>=0?`<div class="ptab" style="--ti:${ti%8};--tc:${TABCOL[ti%TABCOL.length]}">${esc(p.tab||sec[2].split(',')[0])}</div>`:'';
    const cls=`ppage ${o.orient}${o.cvi?' cvi':''}${BK.low&&!o.cvi?' lowink':''}${BK.bind?' bind':''}${BK.tabs&&!p.bare?' tabbed':''} bk ${p.cls||''}`;
    if(p.bare) return `<div class="${cls}" style="--pcvi:${settings.cviColour}">${p.body}</div>`;
    return `<div class="${cls}" style="--pcvi:${settings.cviColour}"><div class="ph"><span>${esc(p.title)}${nm?' · '+esc(nm):''}</span><small>${sec[1]} ${esc(sec[2])}</small></div>${p.body}<div class="pf"><span>Point, look or touch to talk. Wait for my answer.</span><b>${n}</b></div>${tab}</div>`; }).join(''); }
function renderBookOpts(){
  const o=prOpts(), P=bkPages(o), cnt=id=>P.filter(p=>p.sec===id).length;
  $('#bkSecs').innerHTML=BOOK_SECS.map(([id,e,n,d])=>{ const dis=id==='pass'&&o.orient!=='portrait'; const c=id==='contents'?'':cnt(id);
    return `<label class="bk-sec${dis?' dis':''}"><input type="checkbox" data-bks="${id}" ${bkOn(id)?'checked':''} ${dis?'disabled':''}><span class="e">${e}</span><span><b>${esc(n)}</b><small>${esc(dis?'Choose A4 portrait paper to include it':d)}</small></span><em>${bkOn(id)&&c?c+' p':''}</em></label>`; }).join('');
  $('#bkTopics').innerHTML=bkTopicList().map(([id,e,n])=>`<label><input type="checkbox" data-bkt="${esc(id)}" ${BK.topics.includes(id)?'checked':''}> ${e} ${esc(n)}</label>`).join('');
  $('#bkActs').innerHTML=ACTIVITIES.map(a=>`<label><input type="checkbox" data-bka="${a.id}" ${BK.acts.includes(a.id)?'checked':''}> ${a.e} ${esc(agName(a.id))}</label>`).join('');
  $('#bkTopicsBox').hidden=!bkOn('topics'); $('#bkActsBox').hidden=!bkOn('acts');
  $('#bkCore').innerHTML=`<option value="screen">Same as the screen</option>`+LADDER.map(([n,g])=>`<option value="${g}">${n} button${n>1?'s':''}</option>`).join(''); $('#bkCore').value=BK.core;
  $('#bkPer').value=BK.per; $('#bkLow').checked=BK.low; $('#bkBind').checked=BK.bind; $('#bkTabs').checked=BK.tabs;
}
$('#bkSecs').addEventListener('change',e=>{ const id=e.target.dataset.bks; if(!id) return; BK.on=e.target.checked?[...new Set([...BK.on,id])]:BK.on.filter(x=>x!==id); saveBK(); renderPrint(); });
$('#bkTopics').addEventListener('change',e=>{ const id=e.target.dataset.bkt; if(!id) return; BK.topics=e.target.checked?[...BK.topics,id]:BK.topics.filter(x=>x!==id); saveBK(); renderPrint(); });
$('#bkActs').addEventListener('change',e=>{ const id=e.target.dataset.bka; if(!id) return; BK.acts=e.target.checked?[...BK.acts,id]:BK.acts.filter(x=>x!==id); saveBK(); renderPrint(); });
$$('[data-bkall],[data-bknone]').forEach(b=>b.addEventListener('click',()=>{ const all=!!b.dataset.bkall, w=b.dataset.bkall||b.dataset.bknone;
  if(w==='topics') BK.topics=all?bkTopicList().map(x=>x[0]):[]; else BK.acts=all?ACTIVITIES.map(a=>a.id):[]; saveBK(); renderPrint(); }));
[['#bkCore','core','value'],['#bkPer','per','value'],['#bkLow','low','checked'],['#bkBind','bind','checked'],['#bkTabs','tabs','checked']].forEach(([s,k,p])=>$(s).addEventListener('change',e=>{ BK[k]=e.target[p]; saveBK(); renderPrint(); }));

['#prSize','#prTopic','#prPer','#prYn4','#prOrient','#prCvi','#prL2','#prScan','#prCut'].forEach(s=>$(s).addEventListener('change',renderPrint));

// About me passport
const YES_OPTS=['looks up','smiles','nods','raises a hand','touches or looks at the YES card','makes a sound','blinks once'];
const NO_OPTS=['looks down','turns head away','shakes head','frowns','pushes away','touches or looks at the NO card','closes eyes'];
const TALK_OPTS=['Talk to me, not about me','Give me time to answer','Offer me 2 choices at a time','Show me on my board while you talk (modelling)','Tell me what is going to happen before it happens','Ask yes/no questions one at a time','Hold choices where I can see them best'];
const PS_FIELDS=['name','about','yesOther','noOther','wait','talkOther','love','dislike','upset','important','c1','c2'];
function ps(){ if(!settings.passport) settings.passport={yes:[],no:[],talk:[]}; return settings.passport; }
function chkHTML(id,opts,sel){ return opts.map((t,i)=>`<label><input type="checkbox" data-g="${id}" value="${i}"${sel.includes(i)?' checked':''}> ${esc(t)}</label>`).join(''); }
function openPass(){
  const p=ps(); if(!p.name&&window.khulumaChildName) p.name=window.khulumaChildName;
  PS_FIELDS.forEach(f=>{ const el=$('#ps'+f[0].toUpperCase()+f.slice(1)); if(el) el.value=p[f]||''; });
  $('#psYes').innerHTML=chkHTML('yes',YES_OPTS,p.yes||[]); $('#psNo').innerHTML=chkHTML('no',NO_OPTS,p.no||[]); $('#psTalk').innerHTML=chkHTML('talk',TALK_OPTS,p.talk||[]);
  $('#psPhotoPrev').innerHTML=p.photo?`<img src="${p.photo}" alt="">`:''; $('#passOv').hidden=false;
}
function readPass(){ const p=ps();
  PS_FIELDS.forEach(f=>{ const el=$('#ps'+f[0].toUpperCase()+f.slice(1)); if(el) p[f]=el.value.trim(); });
  ['yes','no','talk'].forEach(g=>p[g]=$$(`#passOv input[data-g="${g}"]:checked`).map(i=>+i.value)); save(); }
function accessText(){ return ({ipad:'I use eye gaze (iPad Eye Tracking).',dwell:'I use eye gaze: I look at a picture until it is chosen.',scan:'I use a switch: the pictures light up in turn and I press my switch to choose.',touch:'I touch the pictures.'})[settings.mode]||''; }
function passportHTML(){ const p=ps(), nm=p.name||childName()||'me';
  const list=(opts,sel,other)=>{ const a=(sel||[]).map(i=>opts[i]).filter(Boolean); if(other) a.push(other); return a.length?`<ul>${a.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`:'<p style="color:#888">Ask my family.</p>'; };
  const [c,r]=(settings.cvi?settings.cviGrid:settings.grid).split('x').map(Number);
  const talk=(p.talk||[]).map(i=>TALK_OPTS[i]).filter(Boolean); if(p.wait) talk.unshift(`Wait at least ${p.wait} seconds for my answer before you help.`); if(p.talkOther) talk.push(p.talkOther);
  const how=[accessText(),`My Khuluma board has ${c*r} picture${c*r>1?'s':''} on a page.`,`My language${settings.lang2?'s are':' is'} ${LANGS[settings.lang].name}${settings.lang2?' and '+LANGS[settings.lang2].name:''}.`].filter(Boolean);
  const see=settings.cvi?[`I have CVI (cortical visual impairment). Show me a few large pictures on a plain, dark background.`,`I notice ${({'#ffd400':'yellow','#ff3b30':'red','#ff2d2d':'red','#00e5ff':'bright blue','#39ff14':'green','#ff9500':'orange','#ff4fd8':'pink'})[(settings.cviColour||'').toLowerCase()]||'this colour'} best.`,settings.field&&settings.field!=='centre'&&settings.field!=='full'?`I see best on my ${({left:'left side',right:'right side',lower:'lower half'})[settings.field]}. Hold things there.`:'' ].filter(Boolean):[];
  const box=(t,inner)=>inner?`<div class="p-box"><h3>${t}</h3>${inner}</div>`:'';
  const para=t=>t?`<p style="margin:0">${esc(t)}</p>`:'';
  return `<div class="ppage portrait pass"><div class="p-hd">${p.photo?`<img src="${p.photo}" alt="">`:''}<div><h2>Hello, my name is ${esc(nm)}</h2><p>${esc(p.about||'I understand more than I can say. I talk with my body, my yes and no, and my Khuluma board.')}</p></div></div>
    <div class="p-yn"><div class="p-box p-yes"><h3>✅ This is how I say YES</h3><div class="p-big">${list(YES_OPTS,p.yes,p.yesOther)}</div></div><div class="p-box p-no"><h3>❌ This is how I say NO</h3><div class="p-big">${list(NO_OPTS,p.no,p.noOther)}</div></div></div>
    <div class="p-cols">${box('🗣️ How I communicate',`<ul>${how.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`)}${box('🤝 How to talk with me',talk.length?`<ul>${talk.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`:'')}${box('👁️ How I see',see.length?`<ul>${see.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`:'')}${box('💛 Things I love',para(p.love))}${box('🙅 Things I don’t like',para(p.dislike))}${box('😟 When I am upset, tired or sore',para(p.upset))}${box('⭐ Important to know',para(p.important))}${box('📞 Contacts',(p.c1||p.c2)?`<ul>${p.c1?`<li>Family: ${esc(p.c1)}</li>`:''}${p.c2?`<li>Therapist: ${esc(p.c2)}</li>`:''}</ul>`:'')}</div>
    <div class="pf">About me passport · made with Khuluma · getkhuluma.com</div></div>`; }
$('#openPass').addEventListener('click',openPass);
$('#psClose').addEventListener('click',()=>{ readPass(); $('#passOv').hidden=true; toast('About me passport saved'); });
$('#psPrint').addEventListener('click',()=>{ readPass(); PR.kind='pass'; $('#prOrient').value='portrait'; doPrint(); });
$('#psPhotoDel').addEventListener('click',()=>{ ps().photo=''; $('#psPhotoPrev').innerHTML=''; });
$('#psPhoto').addEventListener('change',e=>{ const f=e.target.files[0]; if(!f) return; const im=new Image(); const u=URL.createObjectURL(f);
  im.onload=()=>{ const s=320, sc=Math.min(1,s/Math.max(im.width,im.height)), cv=document.createElement('canvas'); cv.width=Math.round(im.width*sc); cv.height=Math.round(im.height*sc);
    cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height); ps().photo=cv.toDataURL('image/jpeg',.8); $('#psPhotoPrev').innerHTML=`<img src="${ps().photo}" alt="">`; URL.revokeObjectURL(u); };
  im.src=u; e.target.value=''; });

// ---------- partner coach + modelling ----------
const COACH=[
 ['start','🌱','Start here',[
  ['💬','Talk with the board, not just about it','Children learn a language by seeing and hearing other people use it for years before they speak. With AAC it is the same: your child needs to see you use the board, many times a day.','While you talk, tap one or two key words on the board.','At breakfast say “Do you want MORE?” and tap MORE.','Waiting for your child to “be ready” before you start. Modelling is how they get ready.'],
  ['🎯','One or two words is enough','You don’t have to tap every word you say. Show the most important word, one step ahead of what your child can do now.','If your child uses single words, model two-word phrases.','“GO outside”, “MORE juice”, “I LIKE that”.','Long sentences tapped word by word. They become too slow to follow.'],
  ['🎁','No test, no pressure','Modelling is a gift, not a quiz. You show; your child watches. They may not respond for weeks. That is normal and it is still working.','Model, smile, and carry on with the activity.','Model 5 words during bath time without asking anything back.','“Show me MORE. Where is MORE? Touch MORE.” Repeated asking turns talking into a test.'],
  ['🧠','Presume competence','Many children who can’t speak understand far more than they can show. Talk to your child as someone who understands.','Explain what is happening and why, at their age level.','Tell them the plan for the day before you start it.','Talking about your child in front of them as if they are not there.']]],
 ['model','👆','Modelling',[
  ['🔁','Same word, many places','Core words like GO, STOP, MORE, LIKE, NOT and WANT work all day, in every room. Repetition across activities is how meaning sticks.','Pick one word of the week and model it everywhere.','Word of the week: GO. Cars GO, bath water GO, “let’s GO”.','Only modelling food words at meal times.'],
  ['➕','Add one word','When your child says something, say it back and add one word. This shows them the next step.','Child taps “dog”. You tap “BIG dog” or “dog GO”.','Expand three of your child’s messages today.','Correcting them: “No, say I WANT dog.”'],
  ['😮','Model feelings and comments, not only requests','Children need words to comment, complain, joke and say how they feel, not just to ask for things.','Model words like FUNNY, OH NO, YUCK, LIKE, NOT, FINISHED.','When something falls, tap OH NO. When a song ends, tap AGAIN.','Only modelling “I want…” requests.'],
  ['🙊','It’s fine to make mistakes','If you tap the wrong word, say “oops” and fix it. That teaches your child that mistakes are fine and how to repair them.','Say “oops, I meant…” and tap the right word.','Make one deliberate mistake and fix it out loud.','Not modelling because you don’t know where the words are yet.']]],
 ['wait','⏳','Waiting',[
  ['⏳','Wait longer than feels comfortable','Moving the eyes, a head or a switch takes real effort and time. Many children need 10 to 30 seconds to answer.','Ask, then count slowly in your head. Look at your child, not the board.','Use the ⏳ Wait button while modelling to time 10 seconds.','Asking again, or answering for them, after 3 seconds.'],
  ['👀','Watch for small signals','Answers may be a look, a sound, a smile, a change in breathing or body tension. Every attempt counts as communication.','Respond to every attempt as if it was meant. Say what you saw.','“You looked at the door. You want to GO?” and tap GO.','Only accepting a “proper” tap on the board.']]],
 ['yn','✅','Yes and no',[
  ['✅','Know their natural yes and no','A reliable body yes and no is the fastest way to talk. Everyone who works with your child should know it.','Fill in the About me passport so everyone uses the same signs.','Show grandparents and the class teacher the passport this week.','Each adult using a different signal.'],
  ['❓','Ask one clear question at a time','“Do you want juice or water?” is two questions, which makes yes/no confusing.','Ask “Do you want juice?” Wait. Then “Do you want water?”','Offer two choices by holding them apart, on their best side.','Asking questions you already know the answer to, just to test.']]],
 ['see','👁️','Eye gaze and CVI',[
  ['🔆','Make it easy to see','For children with CVI, clutter and glare make pictures hard to find. A simple, high-contrast view helps.','Plain dark background behind the board, light from behind you, not behind the iPad.','Turn on the CVI board and try the highlight colour your child notices most.','Busy backgrounds, shiny screens facing a window.'],
  ['🪑','Positioning comes first','Good sitting makes eye gaze and switch use much easier. A stable head and trunk free the eyes and hands.','Check seating, head support and the screen height before you start.','Screen at eye level, about an arm’s length away, straight in front (or on the best side).','Using the board while your child is slumped or tired.']]],
 ['team','🏫','Home and school',[
  ['🤝','Everyone uses the same board','Children learn fastest when home, school and therapy use the same words in the same places.','Share the board with the team and print the same paper board for places the iPad can’t go.','Put a paper board in the car, at the bath and on the fridge.','A different board in every setting.'],
  ['🕒','Short, often, every day','Five minutes of modelling in every routine beats one long session a week.','Choose three daily routines: meals, dressing, play. Model in each.','Pick tonight’s routine and model three words.','Keeping the board in the bag “for therapy”. It should be with the child, always.']]]
];
const COACH_ALL=COACH.flatMap(([c,,,tips])=>tips.map(t=>({c,t})));
let coachCat='start', coachI=0;
function tipHTML(t){ const [e,title,why,dO,tRy,avoid]=t;
  return `<header class="cx-th"><span class="cx-te" aria-hidden="true">${e}</span><h2>${esc(title)}</h2></header><p class="cx-why">${esc(why)}</p>
  <dl class="cx-dl"><div class="do"><dt>Do</dt><dd>${esc(dO)}</dd></div><div class="try"><dt>Try today</dt><dd>${esc(tRy)}</dd></div><div class="no"><dt>Avoid</dt><dd>${esc(avoid)}</dd></div></dl>`; }
function renderCoach(){
  $('#coachCats').innerHTML=COACH.map(([id,e,n,tp])=>`<button class="cx-cat" role="tab" data-cc="${id}" aria-selected="${id===coachCat}"><span aria-hidden="true">${e}</span><b>${esc(n)}</b><small>${tp.length} tips</small></button>`).join('');
  const tips=COACH.find(c=>c[0]===coachCat)[3]; coachI=(coachI+tips.length)%tips.length;
  $('#coachTip').innerHTML=tipHTML(tips[coachI]); $('#coachPos').textContent=`${coachI+1} of ${tips.length}`;
}
function tipOfDay(){ return COACH_ALL[Math.floor(Date.now()/864e5)%COACH_ALL.length].t; }
function renderCoachToday(){ const t=tipOfDay(); const el=$('#coachToday'); if(el) el.innerHTML=`<b>Tip of the day: ${t[0]} ${esc(t[1])}</b>${esc(t[4])}`; }
function openCoach(cat){ if(cat) { coachCat=cat; coachI=0; } renderCoach(); $('#coachOv').hidden=false; }
$('#openCoach').addEventListener('click',()=>openCoach());
$('#coachClose').addEventListener('click',()=>$('#coachOv').hidden=true);
$('#coachCats').addEventListener('click',e=>{ const b=e.target.closest('[data-cc]'); if(!b) return; coachCat=b.dataset.cc; coachI=0; renderCoach(); });
$('#coachPrev').addEventListener('click',()=>{ coachI--; renderCoach(); });
$('#coachNext').addEventListener('click',()=>{ const tips=COACH.find(c=>c[0]===coachCat)[3]; if(coachI===tips.length-1){ const k=COACH.findIndex(c=>c[0]===coachCat); coachCat=COACH[(k+1)%COACH.length][0]; coachI=0; } else coachI++; renderCoach(); });
renderCoachToday();

// modelling mode: the partner taps words to show them; nothing goes into the child's message
let modelWords=[], modelT=0, modelN=0;
function startModel(){
  modelling=true; modelWords=[]; modelN=0; $('#mbSaid').textContent='';
  ['#settings','#coachOv'].forEach(s=>$(s).hidden=true); save(); renderAll(); applyMode();
  stopScan(); startDwell(null); document.documentElement.dataset.model='1'; $('#modelBar').hidden=false;
  if(!ls.get('khuluma.modelIntro',0)){ ls.set('khuluma.modelIntro',1); toast('Tap words while you talk. Your child watches and hears. Nothing is added to their message.'); }
}
function stopModel(){
  modelling=false; setTimeout(()=>{ if(SES) renderSes(); }); delete document.documentElement.dataset.model; $('#modelBar').hidden=true; stopWait();
  if(modelN){ log.model=(log.model||0)+modelN; log.modelDays=log.modelDays||{}; const t=today(); log.modelDays[t]=(log.modelDays[t]||0)+modelN; saveLog(); toast(`Well done: you modelled ${modelN} word${modelN>1?'s':''}.`); }
  applyMode(); if(settings.mode==='scan') startScan();
}
function modelTap(el){
  const act=el.dataset.act, id=el.dataset.id||'';
  if(['go','back','prev','next','lang'].includes(act)){ activate(el); stopScan(); return; }
  if(act!=='tile'&&act!=='pred'&&act!=='yn1') return;
  const it=getItem(id); if(!it) return;
  el.classList.remove('modelled'); void el.offsetWidth; el.classList.add('modelled');
  stopAll(); sayItems([it]);
  if(Date.now()-modelT>8000) modelWords=[]; modelT=Date.now();
  modelN++; if(SES){ SES.models++; renderSes(); } modelWords.push(word(it)); $('#mbSaid').textContent=modelWords.slice(-6).join(' ');
}
$('#startModel').addEventListener('click',startModel);
$('#coachModel').addEventListener('click',startModel);
$('#mbDone').addEventListener('click',stopModel);
$('#mbTip').addEventListener('click',()=>{ const t=COACH.find(c=>c[0]==='model')[3][Math.floor(Math.random()*4)]; toast(`${t[0]} ${t[1]}: ${t[3]}`); });
document.addEventListener('pointerdown',e=>{
  if(!modelling) return;
  if(e.target.closest('#modelBar,#waitOv,#sesBar,#actOv')) return;
  const el=e.target.closest('.dwell'); e.preventDefault(); e.stopImmediatePropagation();
  if(el&&!el.disabled) modelTap(el);
},true);
document.addEventListener('click',e=>{ if(modelling&&!e.target.closest('#modelBar,#waitOv,#sesBar,#actOv')){ e.preventDefault(); e.stopImmediatePropagation(); } },true);
document.addEventListener('pointerover',e=>{ if(modelling) e.stopImmediatePropagation(); },true);
// wait timer
let waitT=0;
function startWait(){
  const n0=+(settings.passport&&settings.passport.wait)||10; let n=n0; const ring=$('#wRing'), C=326.7;
  $('#waitOv').hidden=false; $('#wMsg').textContent='Wait. Look at your child and give them time to answer.'; ring.style.transition='none'; ring.style.strokeDashoffset=0; void ring.offsetWidth; ring.style.transition='';
  $('#wN').textContent=n; clearInterval(waitT);
  waitT=setInterval(()=>{ n--; $('#wN').textContent=Math.max(n,0); ring.style.strokeDashoffset=C*(1-n/n0);
    if(n<=0){ clearInterval(waitT); $('#wN').textContent='✓'; $('#wMsg').textContent='If there is no answer yet: model the word again, or offer two choices.'; setTimeout(()=>{ if(!$('#waitOv').hidden&&!waitT) stopWait(); },6000); waitT=0; } },1000);
}
function stopWait(){ clearInterval(waitT); waitT=0; $('#waitOv').hidden=true; }
$('#mbWait').addEventListener('click',startWait);
$('#wStop').addEventListener('click',stopWait);

// =====================================================================================
// Speech activity guides and sessions — the way speech therapists run an activity board:
// a few target words, model–wait–prompt (least help first), recast and add one word,
// communication temptations, songs and books with pauses, and a quick tally of how much help each answer needed.
// least help first: four steps of rising help, then the same response to every answer
const AG_STEPS=g=>[
  ['Wait','Look at your child with an expectant face and count slowly to ten. Gaze and switch users often need 20 to 30 seconds.'],
  ['Wonder aloud',`“${g.wonder}” A comment invites an answer. A question like “Find it” turns play into a test.`],
  ['Point to the area','Gesture towards the part of the board where the word lives. Leave the pressing to your child.'],
  ['Model it',`Say it while you tap it: “${g.model[0]}”. Then carry on playing. Your child doesn’t have to copy you.`]];
const KIND_CLS={Song:'k1',Game:'k2',Temptation:'k3',Choice:'k3',Request:'k4',Routine:'k4',Book:'k1',Tip:'k2'};
const ACT_GUIDE={
 sounds:{wonder:'Hmm… I wonder what the horse says.',recast:['dog', 'dog says woof'],kinds:['Song', 'Game', 'Temptation', 'Temptation'],aim:'Comment and join two or three words: animal + says + sound.',targets:['says','What is it?','my turn','again'],model:['cow says moo','What is it?','my turn','again'],ideas:[
  ['🎵','Old MacDonald','Sing, and stop just before the sound (“and on that farm he had a … ”). Look, wait, and let your child fill the gap. Model it if needed and keep singing.'],
  ['👜','Mystery bag','Hide toy animals or pictures in a bag or pillowcase. Shake it, model “What is it?”, wait, then pull one out together: “It’s a … horse! Horse says neigh.”'],
  ['🙃','Silly mistakes','Make the cow say “woof”. Look surprised and wait. Children love fixing the adult. Model “cow says moo” if they need help.'],
  ['🔁','Again and my turn','Make one sound loud and funny, then stop. Wait for “again”. Take turns pulling animals: model “my turn”, then pass it back.']]},
 vroom:{wonder:'Hmm… I wonder where the car is going.',recast:['car', 'car goes fast'],kinds:['Temptation', 'Temptation', 'Song', 'Choice'],aim:'Request and direct play with go, stop, fast and slow.',targets:['go','stop','fast','slow'],model:['car goes vroom','go!','stop','fast'],ideas:[
  ['🏁','Ready, steady … ','Line up cars on a ramp: “Ready, steady …” then stop and wait for GO. The pause is the temptation.'],
  ['🚦','Stop and go','Push a car across the table and suddenly stop halfway. Wait. Model “go” and off it goes.'],
  ['🎵','Wheels on the bus','Sing and pause before “beep beep” or “swish swish”. Swap verses for the vehicles on the board.'],
  ['🐢','Fast or slow?','Let your child choose how the car goes. Model “fast” and race it, then “slow” and creep it. Act out exactly what they choose, even if it was by accident.']]},
 colours:{wonder:'Ooh, I see something… I wonder what colour it is.',recast:['red', 'I want red'],kinds:['Request', 'Game', 'Game', 'Temptation'],aim:'Describe and request using colour words in short sentences.',targets:['I see','I like','I want','What colour?'],model:['I see red','I want blue','What colour?'],ideas:[
  ['🖍️','Colouring with a helper','Keep the crayons. Your child asks “I want red” to get one. Give exactly the colour they chose and talk about it.'],
  ['👀','I spy','Walk around the house or garden. Model “I see green … a green leaf!” Then wait for your child to spot something.'],
  ['🧱','Sort it','Sort blocks, pegs or socks into colour piles. Model “red” as each one goes on its pile.'],
  ['🙃','Wrong colour','Ask what colour they want, then hand over a different one. Wait. Model “not”, “I want blue” if needed. Use this sparingly and keep it playful.']]},
 feel:{wonder:'Hmm… I wonder how you feel today.',recast:['sad', 'you feel sad'],kinds:['Game', 'Book', 'Routine', 'Tip'],aim:'Name feelings and give a reason with because.',targets:['I','feel','because','not'],model:['I feel happy','I feel tired because …','you look sad'],ideas:[
  ['🪞','Feelings faces','Make faces in a mirror or on a phone camera. Model “I feel angry!” with a big face and laugh together.'],
  ['📖','Feelings in books','While reading, stop and wonder: “How does he feel?” Model an answer, then accept your child’s answer. There is no wrong feeling.'],
  ['☀️','Daily check-in','Each morning and after school: “I feel … ” Model your own feeling first, honestly, with a reason.'],
  ['💛','Validate, don’t test','Never quiz feelings (“Show me sad”). If your child says angry, believe them and respond: “You feel angry. I can help.”']]},
 doing:{wonder:'Look! I wonder what the dog is doing.',recast:['run', 'the dog is running'],kinds:['Book', 'Game', 'Routine', 'Temptation'],aim:'Describe actions with is or are, and ask “What is it doing?”.',targets:['is','are','What is it doing?','not'],model:['the dog is running','What is it doing?','we are playing'],ideas:[
  ['📖','Shared reading','On each page model one or two words (“dog … running”), then pause so your child can comment. Read with your child, not to them.'],
  ['🎭','Act it out','You or a teddy do an action (jumping, sleeping, eating). Wait for your child to tell you what is happening.'],
  ['📸','Photos of today','Use photos from their day. Model “I am eating”, “we are playing”.'],
  ['🙃','Is it really?','Point to a sleeping cat: “The cat is flying!” Wait for “not”. Then model “The cat is not flying. The cat is sleeping.”']]},
 touch:{wonder:'Uh-oh, where is teddy’s nose?',recast:['nose', 'touch your nose'],kinds:['Song', 'Game', 'Game', 'Routine'],aim:'Follow and give instructions: touch + your/my + body part.',targets:['touch','show me','your','my'],model:['touch your nose','touch my head','show me eyes'],ideas:[
  ['🎵','Head, shoulders, knees and toes','Sing slowly and stop before a body part. Wait. Model it on the board and touch it together.'],
  ['🧸','Teddy says','Your child gives teddy (or you) instructions: “touch your nose”. Do exactly what they say, even a funny accident.'],
  ['🔄','Swap the boss','Play Simon says, then swap so your child is the boss. Giving instructions is more powerful than following them.'],
  ['🛁','Bath and dressing','Use the board in real routines: “wash your feet”, “touch your hair”. Model “my” and “your”.']]}
};
const agName=id=>{ const a=ACTIVITIES.find(x=>x.id===id); return a?a.n[settings.lang==='af'?1:0]:id; };
const agKeys=id=>(ACT_GUIDE[id]?ACT_GUIDE[id].targets:[]).map(w=>'act_'+id+':'+slug(w));
const LV_ORDER=[4,3,2,1,0];
function lvName(v){ return (typeof GL_LEVELS!=='undefined'?GL_LEVELS[v][1]:['Not yet','After modelling','After a prompt','After waiting','On their own'][v]); }
function sesLine(s){
  const hits=Object.entries(s.hits||{}).map(([k,n])=>`${keyLabel(k)} ×${n}`).join(', ');
  const lv=LV_ORDER.filter(v=>s.lv[v]).map(v=>`${lvName(v).toLowerCase()} ${s.lv[v]}`).join(', ');
  return `${agName(s.id)} · ${new Date(s.t).toLocaleDateString('en-ZA',{day:'numeric',month:'short'})} · ${s.min} min. Child: ${s.words} word${s.words===1?'':'s'}, ${s.tw} target${hits?` (${hits})`:''}. Partner modelled ${s.models}.${lv?' Responses: '+lv+'.':''}`;
}
function agTile(k){ const it=getItem(k); if(!it) return ''; return `<span class="ag-tile fk-${it.c}"><b>${esc(word(it))}</b><i aria-hidden="true">${picHTML(it)}</i></span>`; }
function agChart(list,showAct){
  if(!list.length) return showAct?'<div class="empty-state">Speech activity sessions appear here. Open an activity in the Library, hold 🎓 and start a session.</div>':`<div class="ag-empty"><p><b>No sessions yet.</b> Start one when you sit down to play. Khuluma counts your child’s words and every word you model, and you tap how much help each answer needed.</p><p>After a few sessions you’ll see here whether your child needs less help over time.</p></div>`;
  const max=Math.max(1,...list.map(s=>s.lv.reduce((a,b)=>a+b,0)));
  const bars=list.map(s=>{ const tot=s.lv.reduce((a,b)=>a+b,0);
    const seg=LV_ORDER.map(v=>s.lv[v]?`<i class="lv${v}" style="flex:${s.lv[v]}" title="${esc(lvName(v))}: ${s.lv[v]}"></i>`:'').join('');
    return `<div class="ag-bar">${showAct?`<span class="ag-act" aria-hidden="true">${(ACTIVITIES.find(x=>x.id===s.id)||{}).e||''}</span>`:''}<span class="ag-col" style="height:${Math.max(6,Math.round(tot/max*100))}%">${seg||'<i class="lvnone" style="flex:1"></i>'}</span><small>${new Date(s.t).toLocaleDateString('en-ZA',{day:'numeric',month:'short'})}</small><small class="w">${s.words} words</small></div>`; }).join('');
  return `<div class="ag-chart" role="img" aria-label="Answers by amount of help in the last ${list.length} sessions">${bars}</div>
    <div class="ag-key">${LV_ORDER.map(v=>`<span><i class="lv${v}"></i>${esc(lvName(v))}</span>`).join('')}</div>
`;
}
function openGuide(id,summary){
  const g=ACT_GUIDE[id]; if(!g) return; agId=id; stopScan(); startDwell(null);
  const a=ACTIVITIES.find(x=>x.id===id)||{}, mine=sessions.filter(s=>s.id===id).slice(-8);
  $('#agStart').textContent=SES?'End session':'Start session';
  $('#agStart').classList.toggle('on',!!SES);
  $('#agBody').innerHTML=`
   <section class="ag-hero">
     <div class="ag-disc" aria-hidden="true">${a.e||''}</div>
     <div class="ag-hd"><h1 id="agTitle">${esc(agName(id))}</h1><p class="ag-aim">${esc(g.aim)}</p></div>
     <div class="ag-words">
       <h2>Words to model</h2><div class="ag-tiles">${agKeys(id).map(agTile).join('')}</div>
       <h2>Try saying</h2><div class="ag-say">${g.model.map(m=>`<span>${esc(m)}</span>`).join('')}</div>
     </div>
   </section>
   ${summary?`<section class="ag-done" aria-live="polite"><div><h2>Session saved</h2><p>${esc(sesLine(summary))}</p></div><button class="btn" id="agCopy">Copy summary</button></section>`:''}
   <section class="ag-sec">
     <h2>How much help to give</h2>
     <p class="ag-lede">Start on the lowest step. Climb only when your child needs more help, and start low again next time.</p>
     <ol class="ag-stairs">${AG_STEPS(g).map(([t,d],i)=>`<li style="--h:${i+1}"><div class="ag-st"><b>${esc(t)}</b><p>${esc(d)}</p></div><span class="ag-step" aria-hidden="true">${i+1}</span></li>`).join('')}</ol>
     <p class="ag-every"><b>Whatever your child says, it counts.</b> Say it back and add one word: “${esc(g.recast[0])}” becomes “${esc(g.recast[1])}”. A button pressed by accident is still something to talk about.</p>
   </section>
   <section class="ag-sec">
     <h2>Ways to play</h2>
     <ul class="ag-play">${g.ideas.map(([e,t,d],i)=>`<li><span class="ag-ic" aria-hidden="true">${e}</span><div><em class="${KIND_CLS[g.kinds[i]]||'k2'}">${esc(g.kinds[i]||'Game')}</em><b>${esc(t)}</b><p>${esc(d)}</p></div></li>`).join('')}</ul>
   </section>
   <section class="ag-sec">
     <h2>Your sessions</h2>
     ${agChart(mine)}
     <p class="ag-foot">Sessions stay on this device and are listed in the Insights report for your speech therapist. Five to ten minutes of play is plenty.</p>
   </section>`;
  $('#actOv').hidden=false; $('#actOv').scrollTop=0; $('#toast').classList.remove('on');
  const c=$('#agCopy'); if(c) c.addEventListener('click',async()=>{ try{ await navigator.clipboard.writeText(sesLine(summary)); toast('Summary copied'); }catch(e){ toast(sesLine(summary)); } });
}
function closeGuide(){ $('#actOv').hidden=true; if(settings.mode==='scan') startScan(); }
function startSession(id){
  closeGuide(); if(view!=='act:'+id) go('act:'+id);
  SES={id,t0:Date.now(),words:0,hits:{},models:0,lv:[0,0,0,0,0],tg:agKeys(id)};
  $('#app').classList.add('insession'); $('#sesBar').hidden=false; renderSes(); markTargets();
  clearInterval(sesTick); sesTick=setInterval(()=>{ if(SES) $('#sesClock').textContent=fmtClock(Date.now()-SES.t0); },1000);
  toast('Session started. Model the gold words, wait, and tap what your child did.');
}
function endSession(){
  if(!SES) return; if(modelling) stopModel(); clearInterval(sesTick);
  const s={id:SES.id,t:Date.now(),min:Math.max(1,Math.round((Date.now()-SES.t0)/60000)),words:SES.words,tw:Object.values(SES.hits).reduce((a,b)=>a+b,0),hits:SES.hits,models:SES.models,lv:SES.lv};
  SES=null; $('#app').classList.remove('insession'); $('#sesBar').hidden=true; markTargets();
  const meaningful=s.words||s.models||s.lv.some(Boolean);
  if(meaningful){ sessions.push(s); sessions=sessions.slice(-100); ls.set('khuluma.sessions',sessions); }
  openGuide(s.id,meaningful?s:null); if(!meaningful) toast('Nothing to save from that session.');
}
const fmtClock=ms=>{ const t=Math.floor(ms/1000); return Math.floor(t/60)+':'+String(t%60).padStart(2,'0'); };
function renderSes(){
  if(!SES) return;
  $('#sesBar').innerHTML=`<div class="ses-l"><b>${esc(agName(SES.id))}</b><span id="sesClock">${fmtClock(Date.now()-SES.t0)}</span></div>
   <div class="ses-n" aria-live="polite"><span>Child <b>${SES.words}</b> words · <b>${Object.values(SES.hits).reduce((a,b)=>a+b,0)}</b> gold</span><span>You modelled <b>${SES.models}</b></span></div>
   <div class="ses-lv" role="group" aria-label="What did your child just do?"><span class="ses-q">Your child answered:</span>${LV_ORDER.map(v=>`<button type="button" class="lv${v}" data-lv="${v}">${esc(lvName(v))}${SES.lv[v]?` <b>${SES.lv[v]}</b>`:''}</button>`).join('')}</div>
   <div class="ses-b"><button type="button" id="sesModel" aria-pressed="${modelling}">👆 ${modelling?'Stop modelling':'Model'}</button><button type="button" id="sesWait">⏳ Wait</button><button type="button" id="sesGuide">🎓 Guide</button><button type="button" class="end" id="sesEnd">End</button></div>`;
}
function markTargets(){ const tg=SES?SES.tg:[]; document.querySelectorAll('#grid .tile[data-id]').forEach(t=>t.classList.toggle('tgt',tg.includes(t.dataset.id))); }
$('#sesBar').addEventListener('click',e=>{
  const b=e.target.closest('button'); if(!b||!SES) return;
  if(b.dataset.lv){ SES.lv[+b.dataset.lv]++; b.classList.remove('pop'); void b.offsetWidth; renderSes(); return; }
  if(b.id==='sesModel'){ modelling?stopModel():startModel(); renderSes(); markTargets(); }
  else if(b.id==='sesWait') startWait();
  else if(b.id==='sesGuide') openGuide(SES.id);
  else if(b.id==='sesEnd') endSession();
});
$('#agClose').addEventListener('click',closeGuide);
$('#agStart').addEventListener('click',()=>{ if(SES) endSession(); else startSession(agId); });
function renderAgList(){ const el=$('#agList'); if(el) el.innerHTML=ACTIVITIES.map(a=>`<button class="cx-act" data-ag="${a.id}"><span aria-hidden="true">${a.e}</span><b>${esc(agName(a.id))}</b><small>${esc((ACT_GUIDE[a.id]||{}).aim||'')}</small></button>`).join(''); }
$('#agList').addEventListener('click',e=>{ const b=e.target.closest('[data-ag]'); if(!b) return; $('#coachOv').hidden=true; openGuide(b.dataset.ag); });
renderAgList();
function sessionReport(){ if(!sessions.length) return []; return ['','Speech activity sessions (latest first):',...sessions.slice(-10).reverse().map(s=>'  '+sesLine(s))]; }

// =====================================================================================
// Khuluma Assess: therapist-led access assessment (touch, eye gaze, switch, vision, motor planning, profile).
// Results support clinical judgement; they are never a diagnosis and never decide whether a child gets AAC.
// =====================================================================================
const asLocal={ async load(){ return ls.get('khuluma.assess.local',[]); },
  async save(domain,data){ const rec={id:'l'+Date.now(),domain,data,created_at:new Date().toISOString(),author_name:''}; const l=ls.get('khuluma.assess.local',[]); l.unshift(rec); ls.set('khuluma.assess.local',l.slice(0,100)); return rec; },
  async remove(id){ ls.set('khuluma.assess.local',ls.get('khuluma.assess.local',[]).filter(x=>x.id!==id)); return true; },
  who(){ return {name:'',therapist:true,signedIn:false}; } };
const asApi=()=>window.khulumaAssess||asLocal;
const AS_DOMAINS=[
  ['touch','👆','Direct touch','Accuracy, target size, accidental activation','About 3 minutes. The child touches pictures that get smaller.'],
  ['gaze','👀','Eye gaze','Calibration, dwell time, visual field, fatigue','About 4 minutes. Needs the eye tracker on and calibrated.'],
  ['switch','🔘','Switch access','Reliable movement, scanning speed, selection','About 4 minutes. Connect the switch as Space or Enter, or as a mouse click.'],
  ['vision','🔆','Visual accessibility','Contrast, complexity, spacing, CVI profile','About 4 minutes. Finding a picture among others, light and dark.'],
  ['motor','🧭','Motor planning','Consistent access and navigation patterns','About 3 minutes. Finding the same words again on this child’s own board.'],
  ['profile','💬','Communication profile','Language, participation and individual needs','A form for you and the family. About 5 minutes.']];
const AS_ACCESS={touch:'Touch',dwell:'Eye gaze (dwell)',switch:'Switch'};
let asRecs=[], A=null;
const asPics=()=>{ const ks=[...(TOPICS.animals||{items:[]}).items,...(TOPICS.food||{items:[]}).items,...(TOPICS.toys||{items:[]}).items]
  .map(getItem).filter(it=>it&&it.e&&!it.img&&!it.custom); return ks.length?ks:Object.values(ITEMS).filter(it=>it.e).slice(0,40); };
const shuffle=a=>{ a=[...a]; for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };
const mean=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0;
const median=a=>{ if(!a.length) return 0; const s=[...a].sort((x,y)=>x-y); return s[Math.floor(s.length/2)]; };
const sec=ms=>(ms/1000).toFixed(1)+' s';
const pct=x=>Math.round(x*100)+'%';
const asStage=()=>$('#asStage');
function asLater(fn,ms){ const t=setTimeout(fn,ms); A.timers.push(t); return t; }
function asCleanup(){ if(!A) return; A.timers.forEach(clearTimeout); A.timers=[]; cancelAnimationFrame(A.raf); A.onSwitch=null; A.onMiss=null; asStage().innerHTML=''; }
function asSay(t){ if(!t) return; A.lastSay=t; stopAll(); tts(t); }
function asProg(t){ $('#asProg').textContent=t||''; }

// a target the child selects by touch, by looking (dwell) or by switch (handled by the activity)
function asTarget(o){
  const el=document.createElement('div'); el.className='as-t'; el.style.cssText=`left:${o.x}px;top:${o.y}px;width:${o.s}px;height:${o.s}px;--s:${o.s}px`;
  if(o.colour) el.style.borderColor=o.colour;
  el.innerHTML=`<span class="ring"></span><span class="e">${o.pic||'⭐'}</span>`; (o.parent||asStage()).appendChild(el);
  const hit=e=>{ if(el.dataset.done) return; el.dataset.done=1; o.onHit(e,el); };
  if(A.access==='touch') el.addEventListener('pointerdown',e=>{ e.stopPropagation(); hit(e); });
  if(A.access==='dwell'){ let t0=0;
    const tick=()=>{ if(!t0) return; const p=Math.min(1,(performance.now()-t0)/A.dwell); el.style.setProperty('--p',p); if(p>=1){ t0=0; hit(); } else A.raf=requestAnimationFrame(tick); };
    el.addEventListener('pointerenter',()=>{ if(el.dataset.done) return; t0=performance.now(); o.onEnter&&o.onEnter(); A.raf=requestAnimationFrame(tick); });
    el.addEventListener('pointerleave',()=>{ t0=0; el.style.setProperty('--p',0); }); }
  return el; }
function asPlace(s){ const r=asStage().getBoundingClientRect(), pad=s/2+12; return {x:pad+Math.random()*Math.max(1,r.width-2*pad), y:pad+Math.random()*Math.max(1,r.height-2*pad)}; }
function asZoneXY(z,s){ const r=asStage().getBoundingClientRect(), col=z%3, row=Math.floor(z/3); return {x:(col+.5)*r.width/3, y:(row+.5)*r.height/3}; }

// ---------- open / setup / stop ----------
function asOpen(domain){
  if(domain==='profile') return asProfile();
  $('#settings').hidden=true; stopScan(); startDwell(null);
  const def=domain==='switch'?'switch':domain==='gaze'?'dwell':(settings.mode==='dwell'||settings.mode==='ipad')?'dwell':'touch';
  A={domain,access:def,dwell:settings.dwell||1200,dark:!!settings.cvi,timers:[],raf:0,data:{},t0:0};
  const d=AS_DOMAINS.find(x=>x[0]===domain);
  $('#assessOv').hidden=false; $('#asResult').hidden=true; asStage().hidden=false; $('#asTitle').textContent=d[1]+' '+d[2]; asProg('');
  const accOpts=domain==='switch'?['switch']:domain==='gaze'?['dwell']:['touch','dwell'];
  asStage().innerHTML=`<div class="as-setup"><h2>${d[1]} ${esc(d[2])}</h2><p class="note-text" style="margin:0">${esc(d[4])} Sit the child well supported, with the screen where they can see and reach it best. Make it a game: praise every try. Stop any time with “Hold to stop”; partial results are kept.</p>
    ${accOpts.length>1?`<div><b>How will the child select?</b><div class="row2" id="asAcc">${accOpts.map(a=>`<button class="pchip" data-a="${a}" aria-pressed="${a===A.access}">${AS_ACCESS[a]}</button>`).join('')}</div></div>`:''}
    <div id="asDw" ${A.access==='dwell'?'':'hidden'}><b>Dwell time to try</b><div class="row2">${[600,800,1000,1200,1500,2000,3000].map(v=>`<button class="pchip" data-dw="${v}" aria-pressed="${v===A.dwell}">${sec(v)}</button>`).join('')}</div></div>
    ${domain!=='vision'?`<label class="chk"><input type="checkbox" id="asDark" ${A.dark?'checked':''}> Dark background (CVI)</label>`:''}
    <div class="row2"><button class="btn primary" id="asGo">Start</button><button class="btn" id="asCancel">Cancel</button></div></div>`;
  $$('#asAcc [data-a]').forEach(b=>b.onclick=()=>{ A.access=b.dataset.a; $$('#asAcc [data-a]').forEach(x=>x.setAttribute('aria-pressed',x===b)); $('#asDw').hidden=A.access!=='dwell'; });
  $$('[data-dw]').forEach(b=>b.onclick=()=>{ A.dwell=+b.dataset.dw; $$('[data-dw]').forEach(x=>x.setAttribute('aria-pressed',x===b)); });
  $('#asCancel').onclick=asClose;
  $('#asGo').onclick=()=>{ if($('#asDark')) A.dark=$('#asDark').checked; $('#assessOv').classList.toggle('dark',A.dark); $('#assessOv').style.setProperty('--asc',settings.cviColour||'#ffd400');
    $('#asAccess').textContent=AS_ACCESS[A.access]+(A.access==='dwell'?' · '+sec(A.dwell):''); asStage().innerHTML=''; ({touch:asTouch,gaze:asGaze,switch:asSwitch,vision:asVision,motor:asMotor})[domain](); };
}
function asClose(){ asCleanup(); A=null; $('#assessOv').hidden=true; $('#assessOv').classList.remove('dark'); openSettings('assess'); }
hold($('#asStop'),800,()=>{ if(!A) return; const f=A.finish; asCleanup(); if(f) f(true); else asClose(); });
$('#asSay').addEventListener('click',()=>{ if(A&&A.lastSay) asSay(A.lastSay); });
asStage().addEventListener('pointerdown',e=>{ if(!A) return; if(A.onSwitch){ e.preventDefault(); A.onSwitch(); return; } if(A.onMiss&&!e.target.closest('.as-t')) A.onMiss(e); });
document.addEventListener('keydown',e=>{ if(!A||$('#assessOv').hidden||!A.onSwitch) return; if(e.key===' '||e.key==='Enter'||e.key.length===1){ e.preventDefault(); if(!e.repeat) A.onSwitch(); } });

// ---------- 1. direct touch ----------
function asTouch(){
  const sizes=[180,130,90,60,44], per=5, pics=shuffle(asPics()); let si=0, n=0, misses=0, lastHit=0;
  const res=sizes.map(s=>({s,first:0,hits:0,misses:0,repeats:0,times:[],holds:[]}));
  A.onMiss=()=>{ if(Date.now()-lastHit<400){ res[si].repeats++; return; } misses++; res[si].misses++; tone([220],.08); };
  A.finish=partial=>{ const done=res.filter(r=>r.hits);
    const ok=done.filter(r=>r.first/r.hits>=.8), best=ok.length?ok[ok.length-1].s:null, reps=done.reduce((a,r)=>a+r.repeats,0), holds=done.flatMap(r=>r.holds);
    const grid=best?asGridFor(best):null;
    const summary=[best?`Reliable touch down to ${best} px targets (≥80% first-touch accuracy).`:'No target size reached 80% first-touch accuracy.',
      grid?`On this screen that allows up to ${grid[0]} buttons (${grid[1]}).`:'',reps?`${reps} accidental repeat touch${reps>1?'es':''}.`:'No accidental repeat touches.',holds.length?`Average touch length ${sec(mean(holds))}.`:''].filter(Boolean);
    asResult({metrics:res.filter(r=>r.hits).map(r=>[r.s+' px',pct(r.first/r.hits)+' first touch',`${sec(mean(r.times))} · ${r.misses} miss${r.misses===1?'':'es'}`]),summary,
      data:{sizes:done,best,grid,repeats:reps,avgHold:holds.length?Math.round(mean(holds)):null,partial:!!partial}}); };
  const next=()=>{ if(n>=per){ const r=res[si]; if(r.first/per<.5||si===sizes.length-1) return A.finish(false); si++; n=0; }
    misses=0; asProg(`Size ${si+1} of ${sizes.length} · picture ${n+1} of ${per}`); const s=sizes[si], p=asPlace(s), it=pics[(si*per+n)%pics.length], t0=performance.now();
    const el=asTarget({...p,s,pic:it.e,onHit:e=>{ const r=res[si]; r.hits++; if(!misses) r.first++; r.times.push(performance.now()-t0); lastHit=Date.now();
      const down=performance.now(), up=()=>{ r.holds.push(performance.now()-down); removeEventListener('pointerup',up); }; addEventListener('pointerup',up);
      el.classList.add('hit'); tone([523,784],.15); n++; asLater(next,600); }});
    if(n===0&&si===0) asSay('Touch the pictures'); };
  next();
}
function asGridFor(px){ const w=innerWidth*.86, h=innerHeight*.62, c=Math.floor(w/(px*1.12)), r=Math.floor(h/(px*1.12));
  const fit=LADDER.filter(([n,g])=>{ const [gc,gr]=g.split('x').map(Number); return gc<=c&&gr<=r; }); return fit.length?fit[fit.length-1]:[1,'1x1']; }

// ---------- 2. eye gaze ----------
function asGaze(){
  const pics=shuffle(asPics()), s=Math.min(170,innerHeight/4.2); let phase='cal', ci=0, ti=0;
  const cal=[0,2,4,6,8], calRes=[], trials=shuffle([0,1,2,3,4,5,6,7,8]).concat(shuffle([0,1,2,3,4,5,6,7,8])), tr=[];
  A.finish=partial=>{
    const zt=[...Array(9)].map((_,z)=>{ const a=tr.filter(t=>t.z===z&&!t.timeout&&!t.err).map(t=>t.ms); return a.length?mean(a):null; });
    const zto=[...Array(9)].map((_,z)=>tr.filter(t=>t.z===z&&t.timeout).length);
    const okT=zt.filter(v=>v!=null), med=median(okT), weak=zt.map((v,z)=>zto[z]>=2||(v!=null&&v>1.6*med));
    const errs=tr.filter(t=>t.err).length, tos=tr.filter(t=>t.timeout).length, r1=tr.slice(0,9).filter(t=>!t.timeout&&!t.err).map(t=>t.ms), r2=tr.slice(9).filter(t=>!t.timeout&&!t.err).map(t=>t.ms);
    const fat=r1.length&&r2.length?mean(r2)/mean(r1)-1:null, calBad=calRes.filter(c=>c.timeout||c.ms>5000).length;
    const side=weak[0]&&weak[3]&&weak[6]&&!weak[2]?'right':weak[2]&&weak[5]&&weak[8]&&!weak[0]?'left':weak[0]&&weak[1]&&weak[2]&&!weak[6]?'lower':null;
    const summary=[calBad?`Calibration check: ${calBad} of 5 points were hard to reach. Recalibrate the eye tracker before relying on the results.`:'Calibration check: all 5 points reached.',
      `Dwell ${sec(A.dwell)}: ${tr.length-errs-tos} of ${tr.length} correct, ${errs} wrong selection${errs===1?'':'s'}, ${tos} timeout${tos===1?'':'s'}.`,
      weak.some(Boolean)?`Harder areas: ${weak.map((w,i)=>w?['top left','top','top right','left','centre','right','bottom left','bottom','bottom right'][i]:null).filter(Boolean).join(', ')}.`:'All areas of the screen were reached.',
      fat!=null?(fat>.3?`Slowed down by ${pct(fat)} in the second round: possible fatigue.`:'No clear slowing in the second round.'):''].filter(Boolean);
    asResult({metrics:[['Dwell tried',sec(A.dwell),''],['Median time to select',med?sec(med):'–',''],['Wrong selections',String(errs),'accidental activation'],['Timeouts',String(tos),'10 s with no selection']],zones:{zt,zto,weak},summary,
      data:{dwell:A.dwell,cal:calRes,trials:tr,weak,side,errs,tos,fatigue:fat,median:med,partial:!!partial}});
    // feed the board's "hard-to-reach spots" learning with these real gaze times
    tr.filter(t=>!t.timeout&&!t.err).forEach(t=>{ const z=log.zones[t.z]; z.n++; z.sum+=t.ms/1000; }); saveLog(); };
  const calNext=()=>{ asCleanup(); if(ci>=cal.length){ phase='main'; asSay('Now look at the pictures'); return asLater(mainNext,1200); }
    asProg(`Calibration check · point ${ci+1} of 5`); const p=asZoneXY(cal[ci],90), t0=performance.now(); let done=false;
    const dw=A.dwell; A.dwell=500;
    asTarget({...p,s:90,pic:'⭐',onHit:(e,el)=>{ done=true; A.dwell=dw; calRes.push({z:cal[ci],ms:performance.now()-t0}); el.classList.add('hit'); tone([660],.1); ci++; asLater(calNext,500); }});
    asLater(()=>{ if(!done){ A.dwell=dw; calRes.push({z:cal[ci],timeout:true}); ci++; calNext(); } },6000);
    if(ci===0) asSay('Look at the star'); };
  const mainNext=()=>{ asCleanup(); if(ti>=trials.length) return A.finish(false);
    const z=trials[ti], dz=shuffle([0,1,2,3,4,5,6,7,8].filter(x=>x!==z&&Math.abs(x%3-z%3)+Math.abs(Math.floor(x/3)-Math.floor(z/3))>=2))[0];
    const it=pics[ti%pics.length], other=pics[(ti+7)%pics.length], t0=performance.now(); let done=false;
    asProg(`Round ${ti<9?1:2} of 2 · picture ${ti%9+1} of 9`);
    const end=rec=>{ if(done) return; done=true; tr.push({z,...rec}); ti++; asLater(mainNext,rec.timeout?200:700); };
    asTarget({...asZoneXY(z,s),s,pic:it.e,onHit:(e,el)=>{ el.classList.add('hit'); tone([523,784],.15); end({ms:performance.now()-t0}); }});
    asTarget({...asZoneXY(dz,s),s,pic:other.e,onHit:(e,el)=>{ el.style.opacity=.4; tone([220],.08); end({ms:performance.now()-t0,err:true}); }});
    asSay('Look at the '+word(it)); asLater(()=>end({timeout:true}),10000); };
  asSay('Look at the star'); calNext();
}

// ---------- 3. switch access ----------
function asSwitch(){
  const cues=10, A1=[]; let ci=0, falseP=0, cueOn=false, t0=0;
  const speeds=[3000,2000,1500,1000], per=3, B=speeds.map(s=>({s,ok:0,err:0,miss:0}));
  A.finish=partial=>{ A.onSwitch=null;
    const rts=A1.filter(x=>x.rt).map(x=>x.rt), hits=rts.length, miss=A1.filter(x=>x.miss).length, done=B.filter(b=>b.ok+b.err+b.miss);
    const okS=done.filter(b=>b.ok>=2), fastest=okS.length?okS[okS.length-1].s:null, rec=fastest?Math.ceil(fastest*1.2/100)*100:null;
    const summary=[A1.length?`Pressed on cue ${hits} of ${A1.length} times; median reaction ${rts.length?sec(median(rts)):'–'}; ${falseP} press${falseP===1?'':'es'} without a cue.`:'',
      done.length?(fastest?`Selected the right item in scanning at ${sec(fastest)} per item (2 of 3 or better). Suggested scan speed ${sec(rec)}.`:'Scanning was not yet reliable at 3 s per item.'):'Scanning part not reached.',
      falseP>=3?'Many presses without a cue: check the switch position and site, or try a repeat guard.':''].filter(Boolean);
    asResult({metrics:[['On-cue presses',`${hits} / ${A1.length||0}`,''],['Median reaction',rts.length?sec(median(rts)):'–',''],['Presses without cue',String(falseP),''],['Fastest reliable scan',fastest?sec(fastest):'–','']],summary,
      data:{cues:A1,falsePresses:falseP,medianRT:rts.length?Math.round(median(rts)):null,scan:done,fastest,recScan:rec,partial:!!partial}}); };
  // part A: press when the star appears
  const wait=()=>{ asCleanup(); cueOn=false; if(ci>=cues) return partB();
    asProg(`Part 1 · press when you see the star · ${ci+1} of ${cues}`); asStage().innerHTML='<div class="as-wait">Wait…</div>';
    A.onSwitch=()=>{ if(!cueOn){ falseP++; tone([200],.06); } else press(); };
    asLater(cue,2000+Math.random()*3000); };
  const cue=()=>{ cueOn=true; t0=performance.now(); asStage().innerHTML='<div class="as-cue">⭐</div>'; tone([523,659,784],.15);
    asLater(()=>{ if(cueOn){ A1.push({miss:true}); ci++; wait(); } },6000); };
  const press=()=>{ cueOn=false; A1.push({rt:performance.now()-t0}); tone([784,1046],.15); asStage().innerHTML='<div class="as-cue">🎉</div>'; ci++; asLater(wait,900); };
  // part B: scanning, press when the light is on the star
  let si=0, k=0;
  const partB=()=>{ asCleanup(); asSay('Now press when the light is on the star'); asLater(trialB,1500); };
  const trialB=()=>{ asCleanup(); if(k>=per){ if(B[si].ok<2||si===speeds.length-1) return A.finish(false); si++; k=0; }
    const sp=speeds[si], tgt=Math.floor(Math.random()*4); let lit=-1, steps=0;
    asProg(`Part 2 · scanning at ${sec(sp)} · try ${k+1} of ${per}`);
    asStage().innerHTML=`<div class="as-boxes">${[0,1,2,3].map(i=>`<div class="as-box" data-i="${i}">${i===tgt?'⭐':''}</div>`).join('')}</div>`;
    const step=()=>{ lit=(lit+1)%4; steps++; $$('#asStage .as-box').forEach((b,i)=>b.classList.toggle('lit',i===lit)); tone([440],.04);
      if(steps>12){ B[si].miss++; k++; return asLater(trialB,600); } A.tick=asLater(step,sp); };
    A.onSwitch=()=>{ if(lit<0) return; clearTimeout(A.tick); A.onSwitch=null;
      if(lit===tgt){ B[si].ok++; tone([523,784],.15); } else { B[si].err++; tone([220],.08); } k++; asLater(trialB,900); };
    asLater(step,700); };
  asSay('Press your switch when you see the star'); wait();
}

// ---------- 4. visual accessibility ----------
function asVision(){
  const pics=shuffle(asPics()), plan=[]; ['light','dark'].forEach(bg=>[2,4,9].forEach(n=>{ plan.push({bg,n,gap:'wide'}); plan.push({bg,n,gap:'wide'}); }));
  const res=[]; let i=0;
  const cols=[['#ff2a2a','red'],['#ffd400','yellow'],['#39e75f','green'],['#2f8cff','blue']], colRes=[];
  A.finish=partial=>{
    const acc=f=>{ const a=res.filter(f); return a.length?a.filter(r=>r.ok).length/a.length:null; }, tm=f=>{ const a=res.filter(r=>r.ok&&f(r)).map(r=>r.ms); return a.length?mean(a):null; };
    const L=acc(r=>r.bg==='light'), D=acc(r=>r.bg==='dark'), tl=tm(r=>r.bg==='light'), td=tm(r=>r.bg==='dark');
    const nOK=[2,4,9].filter(n=>{ const a=acc(r=>r.n===n&&r.gap==='wide'); return a!=null&&a>=.75; }), maxN=nOK.length?Math.max(...nOK):null;
    const tight=acc(r=>r.gap==='tight'), wide9=acc(r=>r.n===9&&r.gap==='wide');
    const pref=(()=>{ const c={}; colRes.forEach(x=>c[x]=(c[x]||0)+1); const b=Object.entries(c).sort((a,b)=>b[1]-a[1])[0]; return b&&b[1]>=2?b[0]:null; })();
    const darkBetter=D!=null&&L!=null&&(D>L||(D===L&&td&&tl&&td<tl*.8));
    const summary=[L!=null&&D!=null?`Light background ${pct(L)} correct${tl?' ('+sec(tl)+')':''}; dark background ${pct(D)}${td?' ('+sec(td)+')':''}.${darkBetter?' Dark worked better.':''}`:'',
      maxN?`Found the picture reliably among up to ${maxN} pictures.`:'Not yet reliable with 2 pictures; try photos or a single picture.',
      tight!=null&&wide9!=null?(tight<wide9?'Close spacing made it harder: keep wide spacing.':'Close spacing did not make it harder.'):'',
      pref?`Looked first at ${cols.find(c=>c[0]===pref)[1]} outlines in ${colRes.filter(x=>x===pref).length} of ${colRes.length} tries.`:colRes.length?'No clear colour preference.':''].filter(Boolean);
    asResult({metrics:[['Light background',L!=null?pct(L):'–',tl?sec(tl):''],['Dark background',D!=null?pct(D):'–',td?sec(td):''],['Most pictures',maxN?String(maxN):'–','reliably found'],['Colour noticed',pref?cols.find(c=>c[0]===pref)[1]:'–','']],summary,
      data:{trials:res,light:L,dark:D,darkBetter,maxN,tight,pref,colours:colRes,partial:!!partial}}); };
  const trial=()=>{ asCleanup();
    if(i===plan.length&&!A.tight){ A.tight=1; const best=(()=>{ const l=res.filter(r=>r.bg==='light'&&r.ok).length, d=res.filter(r=>r.bg==='dark'&&r.ok).length; return d>=l?'dark':'light'; })(); plan.push({bg:best,n:9,gap:'tight'},{bg:best,n:9,gap:'tight'}); }
    if(i>=plan.length) return colour(0);
    const p=plan[i], c=p.n===2?2:p.n===4?2:3, r=Math.ceil(p.n/c), items=shuffle(pics).slice(0,p.n), tgt=items[Math.floor(Math.random()*p.n)], t0=performance.now();
    $('#assessOv').classList.toggle('dark',p.bg==='dark'); asProg(`Picture ${i+1} of ${A.tight?plan.length:plan.length+2} · ${p.n} pictures · ${p.bg} · ${p.gap} spacing`);
    const g=document.createElement('div'); g.className='as-vgrid'; const gap=p.gap==='tight'?'1.2%':'6%'; g.style.cssText=`grid-template-columns:repeat(${c},1fr);grid-template-rows:repeat(${r},1fr);gap:${gap};inset:${p.n===2?'18% 14%':'6% 10%'}`; asStage().appendChild(g);
    let done=false; items.forEach(it=>{ const box=Math.min(innerWidth/c,innerHeight/r)*.6;
      asTarget({x:0,y:0,s:box,pic:it.e,parent:g,onHit:(e,el)=>{ if(done) return; done=true; const ok=it===tgt; res.push({...p,ok,ms:performance.now()-t0}); el.classList.add('hit'); tone(ok?[523,784]:[220],ok?.15:.08); i++; asLater(trial,800); }}); });
    asSay('Find the '+word(tgt)); asLater(()=>{ if(!done){ done=true; res.push({...p,ok:false,timeout:true}); i++; trial(); } },15000); };
  const colour=k=>{ asCleanup(); if(k>=3) return A.finish(false); $('#assessOv').classList.add('dark');
    asProg(`Colour · ${k+1} of 3 · which outline does the child notice first?`); const it=pics[k], order=shuffle(cols);
    const g=document.createElement('div'); g.className='as-vgrid'; g.style.cssText='grid-template-columns:repeat(2,1fr);grid-template-rows:repeat(2,1fr);gap:8%;inset:8% 18%'; asStage().appendChild(g);
    let done=false; order.forEach(([hex])=>{ asTarget({x:0,y:0,s:160,pic:it.e,colour:hex,parent:g,onHit:(e,el)=>{ if(done) return; done=true; colRes.push(hex); el.classList.add('hit'); tone([523,784],.12); asLater(()=>colour(k+1),800); }}); });
    asSay('Look at the '+word(it)); asLater(()=>{ if(!done){ done=true; colour(k+1); } },12000); };
  trial();
}

// ---------- 5. motor planning ----------
function asMotor(){
  const B=boardKeys(), c=B.c, r=B.r, keys=B.keys.map((k,i)=>B.shown[i]?k:null), present=keys.map((k,idx)=>({k,idx,it:k&&getItem(k)})).filter(x=>x.it&&!x.it.hidden);
  if(present.length<3){ asResult({metrics:[],summary:['This board has fewer than 3 words. Add words or a bigger board first.'],data:{skipped:true}}); return; }
  const thirds=[0,1,2].map(t=>present.filter(x=>Math.floor((x.idx%c)/c*3)===t)), tg=thirds.map((a,t)=>a.length?a[Math.floor(Math.random()*a.length)]:present[t]).filter(Boolean).slice(0,3);
  const rounds=4, order=[]; for(let rd=0;rd<rounds;rd++) shuffle(tg).forEach(x=>order.push({...x,rd}));
  const tr=[]; let i=0;
  A.finish=partial=>{ const R=rd=>tr.filter(t=>t.rd===rd&&t.ok).map(t=>t.ms), first=R(0), last=R(rounds-1).length?R(rounds-1):R(Math.max(0,...tr.map(t=>t.rd)));
    const acc=tr.length?tr.filter(t=>t.ok).length/tr.length:0, gain=first.length&&last.length?1-mean(last)/mean(first):null;
    const summary=[`${tr.filter(t=>t.ok).length} of ${tr.length} correct on the child’s own ${c*r}-button board.`,
      gain!=null?(gain>=.25?`Got ${pct(gain)} faster from the first to the last round: a motor pattern is forming. Keep word positions the same.`:gain<=-.25?'Slower in the last round: possible fatigue.':'Speed stayed about the same across rounds.'):'',
      acc<.7?'Below 70% correct: consider fewer, bigger buttons for now (words stay in the same places when you grow again).':''].filter(Boolean);
    asResult({metrics:[['Correct',pct(acc),''],['First round',first.length?sec(mean(first)):'–','average time'],['Last round',last.length?sec(mean(last)):'–','average time'],['Board',c*r+' buttons',c+'×'+r]],summary,
      data:{grid:c+'x'+r,targets:tg.map(x=>x.k),trials:tr,accuracy:acc,gain,partial:!!partial}}); };
  const g=document.createElement('div'); g.className='as-vgrid'; g.style.cssText=`grid-template-columns:repeat(${c},1fr);grid-template-rows:repeat(${r},1fr);gap:1.2%;inset:4% 3%`;
  const box=Math.min(innerWidth/c,innerHeight/r)*.8;
  const next=()=>{ if(i>=order.length) return A.finish(false); const o=order[i], t0=performance.now(); let done=false;
    asProg(`Round ${o.rd+1} of ${rounds} · find “${word(o.it)}”`); g.innerHTML=''; asStage().innerHTML=''; asStage().appendChild(g);
    keys.forEach((k,idx)=>{ const it=k&&getItem(k); if(!it||it.hidden){ const e=document.createElement('div'); g.appendChild(e); return; }
      const el=asTarget({x:0,y:0,s:box,pic:`${picHTML(it)}<small style="display:block;font-size:${Math.max(10,box*.14)}px;font-weight:700">${esc(word(it))}</small>`,parent:g,onHit:()=>{ if(done) return; done=true; const ok=idx===o.idx; tr.push({k:o.k,rd:o.rd,ok,ms:performance.now()-t0}); el.style.outline=`6px solid ${ok?'#2e9b48':'#d33'}`; tone(ok?[523,784]:[220],ok?.15:.08); if(ok) sayItems([it]); i++; asLater(next,900); }});
      el.querySelector('.e').style.fontSize=(box*.4)+'px'; });
    asSay('Find '+word(o.it)); asLater(()=>{ if(!done){ done=true; tr.push({k:o.k,rd:o.rd,ok:false,timeout:true}); i++; next(); } },15000); };
  next();
}

// ---------- 6. communication profile (form) ----------
const PROF={
  methods:['Speech sounds','Some spoken words','Facial expressions','Body yes/no','Gestures','Signs','Pointing','Eye pointing','Crying or behaviour','Low-tech board','High-tech AAC'],
  functions:['Asks for things','Rejects or says no','Comments','Asks questions','Greets and social','Shares feelings','Tells about pain','Repairs when not understood'],
  receptive:['Not sure yet','Familiar words','Short phrases','Simple sentences','Age-appropriate'],
  expressive:['No symbolic communication yet','Single words or symbols','Two-word combinations','Short sentences','Full sentences'],
  initiation:['Rarely starts communication','Sometimes','Often'], yesno:['Not established','Emerging','Reliable'], literacy:['Not yet','Recognises some letters or words','Reads simple words','Reads and spells'],
  settings:['Home','School / class','Therapy','Community','Hospital or clinic'] };
function asProfile(){
  const wasFull=A&&A.domain==='aac'; $('#settings').hidden=true; A={domain:wasFull?'aac':'profile',timers:[],raf:0}; $('#assessOv').hidden=false; asStage().hidden=true; $('#asTitle').textContent='💬 Communication profile'; asProg(''); $('#asAccess').textContent='';
  const last=(asRecs.find(r=>r.domain==='profile')||{}).data||{};
  const chips=(k,multi)=>`<div class="chips">${PROF[k].map((t,i)=>`<label><input type="${multi?'checkbox':'radio'}" name="pf_${k}" value="${i}" ${(multi?(last[k]||[]).includes(i):last[k]===i)?'checked':''}> ${esc(t)}</label>`).join('')}</div>`;
  const langs=Object.keys(LANGS).map(l=>`<label><input type="checkbox" name="pf_langs" value="${l}" ${(last.langs||[]).includes(l)?'checked':''}> ${esc(LANGS[l].name)}</label>`).join('');
  const txt=(k,ph)=>`<textarea class="txt" id="pf_${k}" rows="2" maxlength="600" placeholder="${esc(ph)}">${esc(last[k]||'')}</textarea>`;
  $('#asResult').hidden=false; $('#asResult').innerHTML=`<div class="card"><h2>Communication profile</h2><p class="note-text">Fill in what you know with the family. It is saved with ${esc(asApi().who().name||'the child')}’s board for the team. Don’t add diagnoses you haven’t been told, ID numbers or medical aid details.</p>
    <div class="as-form">
      <fieldset><legend>How the child communicates now</legend>${chips('methods',1)}</fieldset>
      <fieldset><legend>Yes and no</legend>${chips('yesno')}</fieldset>
      <fieldset><legend>What the child communicates about</legend>${chips('functions',1)}</fieldset>
      <fieldset><legend>Understanding (your impression)</legend>${chips('receptive')}</fieldset>
      <fieldset><legend>Expression with AAC or other ways</legend>${chips('expressive')}</fieldset>
      <fieldset><legend>Starting communication</legend>${chips('initiation')}</fieldset>
      <fieldset><legend>Literacy</legend>${chips('literacy')}</fieldset>
      <fieldset><legend>Languages at home</legend><div class="chips">${langs}</div>${txt('langOther','Other languages, who speaks what')}</fieldset>
      <fieldset><legend>Where the child communicates</legend>${chips('settings',1)}${txt('partners','Main communication partners')}</fieldset>
      <fieldset><legend>Seating, positioning and hearing</legend>${txt('positioning','e.g. head support, best screen position, hearing')}</fieldset>
      <fieldset><legend>Family priorities</legend>${txt('priorities','What the family most wants the child to be able to say')}</fieldset>
      <fieldset><legend>Your notes</legend>${txt('notes','Observations, preferences, what motivates the child')}</fieldset>
    </div><div class="btns" style="margin-top:14px"><button class="btn primary" id="pfSave">Save profile</button><button class="btn" id="pfCancel">Cancel</button></div></div>`;
  const fromFull=A&&A.domain==='aac'; $('#pfCancel').onclick=()=>fromFull?asFull():asClose();
  $('#pfSave').onclick=async()=>{ const d={}; Object.keys(PROF).forEach(k=>{ const multi=['methods','functions','settings'].includes(k), v=$$(`#asResult input[name="pf_${k}"]:checked`).map(x=>+x.value); d[k]=multi?v:(v.length?v[0]:null); });
    d.langs=$$('#asResult input[name="pf_langs"]:checked').map(x=>x.value); ['langOther','partners','positioning','priorities','notes'].forEach(k=>d[k]=$('#pf_'+k).value.trim());
    d.summary=[d.yesno!=null?'Yes/no: '+PROF.yesno[d.yesno].toLowerCase()+'.':'', d.methods.length?'Communicates with: '+d.methods.map(i=>PROF.methods[i].toLowerCase()).join(', ')+'.':'',
      d.expressive!=null?'Expression: '+PROF.expressive[d.expressive].toLowerCase()+'.':'', d.langs.length?'Languages: '+d.langs.map(l=>LANGS[l].name).join(', ')+'.':'', d.priorities?'Family priority: '+d.priorities:''].filter(Boolean);
    await asApi().save('profile',d); toast('Communication profile saved'); if(fromFull) asFull(); else asClose(); };
}

// ---------- results screen (therapist) ----------
function asResult(o){
  const dom=A.domain, d=AS_DOMAINS.find(x=>x[0]===dom); asCleanup(); $('#assessOv').classList.remove('dark'); asStage().hidden=true; asProg('Results');
  const z=o.zones?`<h3>Where on the screen</h3><div class="as-zones">${o.zones.zt.map((v,i)=>`<div style="background:${o.zones.weak[i]?'#fde2e1':v==null?'#eee':'#e3f4e8'}">${v==null?(o.zones.zto[i]?'missed':'–'):sec(v)}</div>`).join('')}</div>`:'';
  $('#asResult').hidden=false; $('#asResult').innerHTML=`<div class="card"><p class="eyebrow">${d[1]} ${esc(d[2])} · ${esc(AS_ACCESS[A.access]||'')}</p><h2>What we saw</h2>
    <div class="as-metrics">${o.metrics.map(([a,b,c])=>`<div><small>${esc(a)}</small><b>${esc(b)}</b><small>${esc(c||'')}</small></div>`).join('')}</div>
    <ul>${o.summary.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>${z}
    <label style="display:block;margin-top:12px"><b>Your observations</b><textarea class="txt" id="asNotes" rows="3" placeholder="Positioning, alertness, motivation, what helped, anything the numbers don’t show"></textarea></label>
    <p class="note-text">These results support your clinical judgement. They are not a diagnosis and must not be used to decide whether a child gets AAC.</p>
    <div class="btns"><button class="btn primary" id="asSave">Save results</button><button class="btn" id="asAgain">Run again</button><button class="btn" id="asDiscard">Discard</button></div></div>`;
  $('#asSave').onclick=async e=>{ e.target.disabled=true; await asApi().save(dom,{...o.data,summary:o.summary,notes:$('#asNotes').value.trim(),access:A.access,dwell:A.dwell,dark:A.dark,device:innerWidth+'×'+innerHeight}); toast('Results saved'); asClose(); };
  $('#asAgain').onclick=()=>{ asCleanup(); A=null; asOpen(dom); };
  $('#asDiscard').onclick=asClose;
}

// ---------- dashboard in settings › Assess ----------
const latest=dom=>asRecs.find(r=>r.domain===dom);
function asRecommend(){
  const out=[], t=latest('touch'), g=latest('gaze'), s=latest('switch'), v=latest('vision'), m=latest('motor');
  if(t&&t.data.grid&&!settings.cvi&&t.data.grid[1]!==settings.grid) out.push({id:'grid',label:`Board size ${t.data.grid[0]} buttons (${t.data.grid[1]})`,why:`Touch: reliable down to ${t.data.best} px targets on this screen.`,apply:()=>{ settings.grid=t.data.grid[1]; settings.words=t.data.grid[0]<=9?'first':'core'; }});
  if(t&&t.data.repeats>=2&&settings.guard<1000) out.push({id:'guard',label:'No repeat 1 s',why:`Touch: ${t.data.repeats} accidental repeat touches.`,apply:()=>{ settings.guard=1000; }});
  if(g&&!g.data.partial){ const dw=g.data.errs>=2?g.data.dwell+300:g.data.dwell; if(dw!==settings.dwell) out.push({id:'dwell',label:`Dwell time ${sec(dw)}`,why:g.data.errs>=2?`Eye gaze: ${g.data.errs} wrong selections at ${sec(g.data.dwell)}.`:`Eye gaze: ${sec(g.data.dwell)} worked.`,apply:()=>{ settings.dwell=dw; }});
    if(g.data.side&&settings.field!==g.data.side) out.push({id:'field',label:`Place pictures on the ${({left:'left side',right:'right side',lower:'lower half'})[g.data.side]} (CVI field)`,why:'Eye gaze: other areas were harder to reach.',apply:()=>{ settings.field=g.data.side; }});
    if(g.data.fatigue>.3&&!settings.restBtn) out.push({id:'rest',label:'Show the “Rest my eyes” button',why:'Eye gaze: slowed down in the second round.',apply:()=>{ settings.restBtn=true; }}); }
  if(s&&s.data.recScan&&s.data.recScan!==settings.scan) out.push({id:'scan',label:`Scan speed ${sec(s.data.recScan)}`,why:`Switch: reliable at ${sec(s.data.fastest)} per item, plus a margin.`,apply:()=>{ settings.scan=s.data.recScan; }});
  if(v){ if(v.data.darkBetter&&!settings.cvi) out.push({id:'cvi',label:'Turn on CVI mode (dark, simple board)',why:'Vision: found pictures better on a dark background.',apply:()=>{ settings.cvi=true; }});
    const cg={2:'2x1',4:'2x2',9:'3x3'}[v.data.maxN]; if(cg&&(settings.cvi||v.data.darkBetter)&&settings.cviGrid!==cg) out.push({id:'cviGrid',label:`CVI items on screen: ${v.data.maxN}`,why:`Vision: reliable with up to ${v.data.maxN} pictures.`,apply:()=>{ settings.cviGrid=cg; }});
    if(v.data.pref&&v.data.pref!==settings.cviColour) out.push({id:'col',label:'Highlight colour '+(CVI_COLOURS.find(c=>c[0]===v.data.pref)||['',''])[1].toLowerCase(),why:'Vision: noticed this outline colour first.',apply:()=>{ settings.cviColour=v.data.pref; }}); }
  if(m&&m.data.accuracy<.7){ const [c,r]=dims(), i=LADDER.findIndex(([n])=>n>=c*r); if(i>0&&!settings.cvi) out.push({id:'smaller',label:`Fewer, bigger buttons: ${LADDER[i-1][0]} (${LADDER[i-1][1]})`,why:`Motor planning: ${pct(m.data.accuracy)} correct on ${c*r} buttons.`,apply:()=>{ settings.grid=LADDER[i-1][1]; }}); }
  return out; }
async function renderAssess(){
  const who=asApi().who(); $('#asChild').textContent='Access assessment'+(who.name?' · '+who.name:'');
  $('#asCards').innerHTML='<p class="note-text">Loading…</p>'; asRecs=await asApi().load(); renderFullCard();
  $('#asCards').innerHTML=AS_DOMAINS.map(([id,e,n,sub])=>{ const l=latest(id);
    return `<div class="as-card"><div class="ah"><span>${e}</span><div><h3>${esc(n)}</h3><p>${esc(sub)}</p></div></div>
      <div class="last ${l?'':'none'}">${l?`<b>${fmtDay(l.created_at)}</b> · ${esc(((l.data&&l.data.summary)||[])[0]||'Saved')}`:'Not done yet'}</div>
      <div class="btns"><button class="btn ${l?'':'primary'}" data-as="${id}">${id==='profile'?(l?'Update':'Fill in'):(l?'Run again':'Start')}</button>${l?`<button class="linkbtn" data-asv="${l.id}">View</button>`:''}</div></div>`; }).join('');
  window.khulumaVault&&khulumaVault.note('#asCards');
  const recs=asRecommend();
  $('#asRecs').innerHTML=`<h2>Suggested settings</h2>${recs.length?`<p class="note-text" style="margin:0 0 10px">Based on the latest results. Tick the ones you agree with. Word positions are not changed by these settings.</p><div class="as-recs">${recs.map(r=>`<label class="as-rec"><input type="checkbox" data-rec="${r.id}" checked><span><b>${esc(r.label)}</b><small>${esc(r.why)}</small></span></label>`).join('')}</div>
    <div class="btns" style="margin-top:10px"><button class="btn primary" id="asApply">Apply ticked settings</button></div>`:`<p class="note-text" style="margin:0">${asRecs.length?'Nothing to change: the board matches the latest results.':'Run an activity to see suggestions here.'}</p>`}`;
  if($('#asApply')) $('#asApply').onclick=()=>{ snapshot('Before applying Assess suggestions'); const on=$$('[data-rec]:checked').map(x=>x.dataset.rec); recs.filter(r=>on.includes(r.id)).forEach(r=>r.apply()); save(); syncSettings(); renderAll(); applyMode&&applyMode(); toast('Settings applied'); renderAssess(); };
  $('#asHist').innerHTML=asRecs.length?`<table class="as-hist">${asRecs.map(r=>{ const d=AS_DOMAINS.find(x=>x[0]===r.domain)||['','•',r.domain];
    return `<tr><td>${fmtDay(r.created_at)}</td><td>${d[1]} ${esc(d[2])}</td><td>${esc(((r.data&&r.data.summary)||[]).join(' '))}${r.data&&r.data.notes?`<br><i>${esc(r.data.notes)}</i>`:''}</td><td>${esc(r.author_name||'')}</td><td><button class="linkbtn" data-asdel="${r.id}">Delete</button></td></tr>`; }).join('')}</table>`:'<p class="note-text">No results yet.</p>';
  $$('[data-as]').forEach(b=>b.onclick=()=>asOpen(b.dataset.as));
  $$('[data-asv]').forEach(b=>b.onclick=()=>{ const r=asRecs.find(x=>String(x.id)===b.dataset.asv); if(r) toast(((r.data.summary||[]).join(' '))||'Saved'); });
  $$('[data-asdel]').forEach(b=>{ let armed=0; b.onclick=async()=>{ if(Date.now()-armed>3000){ armed=Date.now(); b.textContent='Tap again to delete'; return; } if(await asApi().remove(b.dataset.asdel)) renderAssess(); else toast('Only the person who saved it can delete it.'); }; });
}
function fmtDay(s){ try{ return new Date(s).toLocaleDateString('en-ZA',{day:'numeric',month:'short',year:'numeric'}); }catch(e){ return ''; } }
$('#asReport').addEventListener('click',async()=>{ if(!asRecs.length) asRecs=await asApi().load(); const who=asApi().who();
  const lines=[`Khuluma access assessment${who.name?' – '+who.name:''}`,`Printed ${fmtDay(new Date().toISOString())}`,''];
  AS_DOMAINS.forEach(([id,,n])=>{ const l=latest(id); if(!l) return; lines.push(`${n} (${fmtDay(l.created_at)}${l.author_name?', '+l.author_name:''})`); ((l.data&&l.data.summary)||[]).forEach(t=>lines.push('  • '+t)); if(l.data&&l.data.notes) lines.push('  Notes: '+l.data.notes); lines.push(''); });
  const recs=asRecommend(); if(recs.length){ lines.push('Suggested settings'); recs.forEach(r=>lines.push('  • '+r.label+' – '+r.why)); lines.push(''); }
  lines.push('These results support clinical judgement. They are not a diagnosis.');
  try{ await navigator.clipboard.writeText(lines.join('\n')); toast('Report copied. Paste it into your notes or an email.'); }catch(e){ toast('Copy is not available here.'); } });

// ---------- board history: copies of this board kept on this device, restorable ----------
const verKey=()=>'khuluma.versions.'+(window.khulumaChildId||'local');
function snapshot(label){ try{ const list=ls.get(verKey(),[]);
    list.unshift({t:Date.now(),label,settings:{...settings,profiles:undefined},custom,ov,scenes:scenesC});
    ls.set(verKey(),list.slice(0,20)); }catch(e){} }
function dailySnapshot(){ const list=ls.get(verKey(),[]), d=new Date().toDateString(); if(!list.some(v=>new Date(v.t).toDateString()===d)) snapshot('Start of the day'); }
function renderVersions(){ const list=ls.get(verKey(),[]), el=$('#verList'); if(!el) return;
  el.innerHTML=list.length?list.map((v,i)=>{ const [c,r]=(v.settings.cvi?v.settings.cviGrid:v.settings.grid||'').split('x').map(Number);
    return `<div class="ver-row"><span><b>${new Date(v.t).toLocaleString('en-ZA',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}</b> · ${esc(v.label)}<br><small>${c*r||'?'} buttons · ${v.settings.cvi?'CVI':v.settings.layout==='gaze'?'eye-gaze layout':'core board'} · ${(v.custom||[]).length} personal words</small></span><button class="btn" data-ver="${i}">Restore</button></div>`; }).join('')
    :'<p class="note-text">No copies yet. The first one is made today.</p>';
  $$('[data-ver]').forEach(b=>{ let armed=0; b.onclick=()=>{ if(Date.now()-armed>3000){ armed=Date.now(); b.textContent='Tap again to restore'; return; }
    const v=ls.get(verKey(),[])[+b.dataset.ver]; if(!v) return; snapshot('Before restoring a copy');
    const keep=settings.profiles; settings=normSettings({...v.settings,profiles:keep}); custom=(v.custom||[]).map(c=>Object.assign({group:'family'},c)); ov=v.ov||{}; scenesC=v.scenes||[];
    hist=[]; view=homeView(); save(); syncSettings(); renderAll(); applyMode(); renderVersions(); toast('Board restored'); }; }); }
$('#verNow').addEventListener('click',()=>{ snapshot('Kept by hand'); renderVersions(); toast('Copy kept'); });
dailySnapshot();

// ---------- saved access profiles (access + vision settings only; words and layout untouched) ----------
const PROFILE_KEYS=['mode','dwell','scan','guard','touchAct','holdMs','scanMode','scanFirst','scanLoops','swMove','swSel','audScan','restBtn','cvi','cviGrid','cviColour','field','sil','motion','spotMs','lookSpeak','tileSize','wordSize','hc','ynPos','rate'];
function renderProfiles(){ const el=$('#profList'); if(!el) return; const list=settings.profiles||[];
  el.innerHTML=list.length?list.map((p,i)=>`<div class="ver-row"><span><b>${esc(p.name)}</b><br><small>${esc(({ipad:'iPad eye tracking',dwell:'Eye gaze (dwell)',scan:'Switch',touch:'Touch'})[p.s.mode]||p.s.mode)}${p.s.cvi?' · CVI':''}</small></span><span class="btns"><button class="btn primary" data-prof="${i}">Use</button><button class="linkbtn" data-profdel="${i}">Delete</button></span></div>`).join('')
    :'<p class="note-text">No saved profiles yet.</p>';
  $$('[data-prof]').forEach(b=>b.onclick=()=>{ const p=settings.profiles[+b.dataset.prof]; if(!p) return; snapshot('Before using profile “'+p.name+'”'); Object.assign(settings,p.s); save(); syncSettings(); renderAll(); applyMode(); toast('Using “'+p.name+'”'); });
  $$('[data-profdel]').forEach(b=>b.onclick=()=>{ settings.profiles.splice(+b.dataset.profdel,1); save(); renderProfiles(); }); }
$('#profSave').addEventListener('click',()=>{ const name=$('#profName').value.trim(); if(!name){ toast('Give the profile a name first'); return; }
  const s={}; PROFILE_KEYS.forEach(k=>{ if(k in settings) s[k]=settings[k]; });
  settings.profiles=(settings.profiles||[]).filter(p=>p.name!==name).concat([{name,s}]); save(); $('#profName').value=''; renderProfiles(); toast('Profile saved'); });

// ---------- Record our language: guided recording of the child's words in the family's own voice ----------
const RL={lang:'en',list:[],i:0,rec:null,chunks:[],stream:null,t:0,pending:null};
function rlRecKey(key,lang){ const it=ownItem(key,lang); return (it&&it.audio)||sharedRec(word(it||baseItem(key),lang),lang)||''; }
function rlWords(set){ const out=[], seen=new Set(), add=k=>{ if(k&&!seen.has(k)&&baseItem(k)){ const it=ownItem(k,RL.lang); if(it&&!it.hidden){ seen.add(k); out.push(k); } } };
  if(set==='board'||set==='all'){ const B=boardKeys(); B.keys.forEach((k,i)=>{ if(B.shown[i]) add(k); }); ['core:yes','core:no'].forEach(add); }
  if(set==='quick'||set==='all'){ emergKeys().forEach(add); visibleItems(QUICKFIRES).forEach(it=>add(it.key)); }
  if(set==='mine'||set==='all') custom.forEach(c=>add('mine:'+c.id));
  if(set==='abc') ABC_KEYS.forEach(add);
  return out; }
function rlBuild(){ const all=rlWords($('#rlSet').value), todo=$('#rlTodo').checked;
  RL.all=all; RL.list=todo?all.filter(k=>!rlRecKey(k,RL.lang)):all; RL.i=Math.min(RL.i,Math.max(0,RL.list.length-1)); rlRender(); }
function rlProgress(){ const done=RL.all.filter(k=>rlRecKey(k,RL.lang)).length; $('#rlBar').style.width=(RL.all.length?done/RL.all.length*100:0)+'%'; $('#rlCount').textContent=`${done} of ${RL.all.length} recorded`; }
function rlRender(){ rlProgress(); const box=$('#rlCard'), k=RL.list[RL.i];
  if(!k){ box.innerHTML=`<div class="pic">🎉</div><h2 style="margin:0">${RL.all.length?'All done here!':'No words in this set yet.'}</h2><p class="note-text" style="margin:0">${RL.all.length?`Every word in this set has a ${esc(LANGS[RL.lang].name)} recording. Choose another set above, or untick “Only words that still need a recording” to listen and redo any word.`:'Add personal words first, or choose another set.'}</p>`; return; }
  const it=ownItem(k,RL.lang)||baseItem(k), en=word(baseItem(k),'en'), cur=rlRecKey(k,RL.lang), mine=k.startsWith('mine:');
  box.innerHTML=`<div class="rl-nav"><button class="linkbtn" id="rlPrev" ${RL.i?'':'disabled'}>‹ Back</button><span class="note-text">${RL.i+1} of ${RL.list.length}</span><button class="linkbtn" id="rlSkip">Skip ›</button></div>
    <div class="pic">${picHTML(it)}</div>${RL.lang!=='en'?`<div class="en">English: ${esc(en)}</div>`:''}
    ${k.startsWith('abc:')?`<div class="say">${esc(k.slice(4).toUpperCase()+k.slice(4))}</div><small class="note-text" style="margin-top:-8px">Say the sound this letter makes, as in “${esc(abcEx(k.slice(4))[1]||k.slice(4))}”. Not the letter’s name.</small>`:mine?`<div class="say">${esc(word(it,RL.lang))}</div>`:`<input class="txt say" id="rlWord" value="${esc(word(it,RL.lang))}" aria-label="How we say it" maxlength="60"><small class="note-text" style="margin-top:-8px">How we say it — change the spelling if it’s wrong</small>`}
    <div class="rl-state ${cur||RL.pending?'ok':''}" id="rlState">${RL.pending?'New recording: listen, then keep it':cur?'✓ Recorded':'Not recorded yet'}</div>
    <div class="acts">${RL.pending?'':'<button class="btn primary rl-rec" id="rlRec">🎙️ Record</button>'}${cur||RL.pending?'<button class="btn" id="rlPlay">▶ Listen</button>':''}</div>
    ${RL.pending?'<div class="acts"><button class="btn primary" id="rlKeep">✓ Keep and next</button><button class="btn" id="rlAgain">↻ Record again</button></div>':''}`;
  $('#rlPrev').onclick=()=>{ rlDiscard(); RL.i=Math.max(0,RL.i-1); rlRender(); };
  $('#rlSkip').onclick=()=>{ rlSaveWord(); rlDiscard(); RL.i++; rlRender(); };
  if($('#rlRec')) $('#rlRec').onclick=()=>{ if(RL.rec) rlStop(); else { rlSaveWord(); rlStart(); } };
  if($('#rlWord')){ let t=0; $('#rlWord').oninput=()=>{ clearTimeout(t); t=setTimeout(rlSaveWord,400); }; }
  if($('#rlPlay')) $('#rlPlay').onclick=async()=>{ stopAll(); const r=await playKey(RL.pending||cur); if(r!=='ok') toast(r==='missing'?'This recording is still downloading. Try again in a moment.':'This recording could not play here.'); };
  if($('#rlKeep')) $('#rlKeep').onclick=rlKeep;
  if($('#rlAgain')) $('#rlAgain').onclick=()=>{ rlDiscard(); rlStart(); }; }
// spelling fixes are kept even without a recording
function rlSaveWord(){ const k=RL.list[RL.i], inp=$('#rlWord'); if(!k||!inp||k.startsWith('mine:')||k.startsWith('abc:')) return false;
  const v=inp.value.trim(), b=baseItem(k), def=word(Object.assign({},b,{label:''}),RL.lang); const o=Object.assign({},ov[k]||{}), ll=Object.assign({},o.labelL||{});
  if(v&&v!==def) ll[RL.lang]=v; else delete ll[RL.lang]; if((ll[RL.lang]||'')===((ov[k]||{}).labelL||{})[RL.lang]) return false;
  if(Object.keys(ll).length) o.labelL=ll; else delete o.labelL; if(Object.keys(o).length) ov[k]=o; else delete ov[k]; save(); recByWord=null; return true; }
async function rlStart(){
  if(!navigator.mediaDevices||!window.MediaRecorder){ toast('This browser cannot record. Use Safari on the iPad or Chrome.'); return; }
  try{ RL.stream=await navigator.mediaDevices.getUserMedia({audio:true}); }catch(e){ toast(inClaudeFrame?'The microphone is blocked here. Open Khuluma as its own website to record.':'Allow the microphone for Khuluma, then press Record again.'); return; }
  const mime=['audio/mp4','audio/webm;codecs=opus','audio/webm'].find(m=>MediaRecorder.isTypeSupported&&MediaRecorder.isTypeSupported(m))||'';
  stopAll(); RL.rec=new MediaRecorder(RL.stream,mime?{mimeType:mime}:undefined); RL.chunks=[];
  RL.rec.ondataavailable=e=>{ if(e.data&&e.data.size) RL.chunks.push(e.data); };
  RL.rec.start(); let b=$('#rlRec'); if(!b){ rlRender(); b=$('#rlRec'); } if(b){ b.classList.add('on'); b.textContent='■ Stop'; } $('#rlState').textContent='Recording… say the word, then press Stop';
  RL.t=setTimeout(()=>{ if(RL.rec) rlStop(); },8000); }
function rlStop(){ clearTimeout(RL.t); const r=RL.rec; if(!r) return; RL.rec=null;
  r.onstop=async()=>{ const blob=new Blob(RL.chunks,{type:r.mimeType||'audio/mp4'}); try{ RL.stream.getTracks().forEach(x=>x.stop()); }catch(e){}
    if(blob.size<1500){ toast('That was too short. Press Record, say the word, then press Stop.'); rlRender(); return; }
    const k=uid('aud'); await idb.put(k,blob); await mediaURL(k); RL.pending=k; rlRender(); stopAll(); playKey(k); };
  try{ r.stop(); }catch(e){} }
function rlDiscard(){ if(RL.rec){ try{ RL.rec.onstop=null; RL.rec.stop(); RL.stream.getTracks().forEach(x=>x.stop()); }catch(e){} RL.rec=null; clearTimeout(RL.t); }
  if(RL.pending){ idb.del(RL.pending); dropURL(RL.pending); RL.pending=null; } }
function rlKeep(){ const k=RL.list[RL.i], a=RL.pending; if(!k||!a) return; rlSaveWord();
  if(k.startsWith('mine:')){ const c=custom.find(z=>'mine:'+z.id===k); if(c){ c.audioL=Object.assign({},c.audioL||{},{[RL.lang]:a}); c.audio=''; } }
  else { const o=Object.assign({},ov[k]||{}); o.audioL=Object.assign({},o.audioL||{},{[RL.lang]:a}); ov[k]=o; }
  RL.pending=null; save(); recByWord=null; gcMedia();
  if($('#rlTodo').checked){ RL.list.splice(RL.i,1); } else RL.i++;
  if(RL.i>=RL.list.length&&$('#rlTodo').checked) RL.i=0; rlRender(); }
function openRecLang(){
  const pref=settings.lang!=='en'?settings.lang:(settings.lang2&&settings.lang2!=='en'?settings.lang2:'en');
  $('#rlLang').innerHTML=LC.map(l=>`<option value="${l}">${esc(LANGS[l].name)}</option>`).join(''); $('#rlLang').value=pref; RL.lang=pref; RL.i=0; RL.pending=null;
  $('#settings').hidden=true; $('#recOv').hidden=false; rlBuild(); }
function closeRecLang(){ rlSaveWord(); rlDiscard(); $('#recOv').hidden=true; renderAll(); openSettings('quick'); }
$('#openRecLang').addEventListener('click',openRecLang);
$('#rlClose').addEventListener('click',closeRecLang);
$('#rlLang').addEventListener('change',e=>{ rlSaveWord(); rlDiscard(); RL.lang=e.target.value; RL.i=0; rlBuild(); });
$('#rlSet').addEventListener('change',()=>{ rlSaveWord(); rlDiscard(); RL.i=0; rlBuild(); });
$('#rlTodo').addEventListener('change',()=>{ rlSaveWord(); rlDiscard(); RL.i=0; rlBuild(); });

// =====================================================================================
// Khuluma Clinical: communication goals with observations from the whole team.
// Observations (functional communication) are kept apart from app use (word counts).
// =====================================================================================
const glLocal={ k:'khuluma.goals.local', async load(){ return ls.get(this.k,{goals:[],obs:[]}); },
  async saveGoal(g){ const d=ls.get(this.k,{goals:[],obs:[]}); if(g.id){ const i=d.goals.findIndex(x=>x.id===g.id); if(i>=0) d.goals[i]={...d.goals[i],...g}; } else d.goals.unshift({...g,id:'l'+Date.now(),created_at:new Date().toISOString(),status:g.status||'active'}); ls.set(this.k,d); return true; },
  async removeGoal(id){ const d=ls.get(this.k,{goals:[],obs:[]}); d.goals=d.goals.filter(x=>x.id!==id); d.obs=d.obs.filter(x=>x.goal_id!==id); ls.set(this.k,d); return true; },
  async addObs(o){ const d=ls.get(this.k,{goals:[],obs:[]}); d.obs.unshift({...o,id:'l'+Date.now(),observed_on:o.observed_on||today(),created_at:new Date().toISOString()}); ls.set(this.k,d); return true; },
  async removeObs(id){ const d=ls.get(this.k,{goals:[],obs:[]}); d.obs=d.obs.filter(x=>x.id!==id); ls.set(this.k,d); return true; },
  who(){ return {name:'',role:'therapist',therapist:true,signedIn:false}; } };
const glApi=()=>window.khulumaGoals||glLocal;
const GL_AREAS=[['request','Asking for things'],['reject','Saying no and refusing'],['comment','Commenting and sharing'],['question','Asking questions'],['social','Greetings and social'],['feelings','Feelings'],['pain','Pain and body'],['repair','Fixing misunderstandings'],['combine','Combining words'],['access','Access and the device'],['partner','Communication partners']];
const GL_LEVELS=[[0,'Not yet','No response this time'],[1,'After modelling','Someone showed the word on the board first'],[2,'After a prompt','A question, gesture or pointing helped'],[3,'After waiting','Did it after an expectant pause'],[4,'On their own','Started it or answered with no help']];
const GL_PLACES=['Home','School','Therapy','Community'];
const GL_TPL=[
  ['request','Asks for “more” during snack time','more','snack and meal times','4 of 5 opportunities, on 3 different days'],
  ['reject','Says “stop” or “no” to end an activity','stop, no','play, dressing, therapy','4 of 5 times, without crying first'],
  ['comment','Comments with “like”, “funny” or “bad”','like, funny, bad','reading and play','3 comments in a 10-minute activity'],
  ['question','Asks “what” or “where” questions','what, where','looking at books and new things','2 questions a day for a week'],
  ['social','Greets familiar people','hello, goodbye','arriving at school and home','most greetings for 2 weeks'],
  ['feelings','Tells how they feel','feel, happy, sad, tired','morning circle, after school','once a day for 2 weeks'],
  ['pain','Tells where it hurts on the body map','it hurts','when upset or unwell','when asked, 3 of 4 times'],
  ['repair','Fixes a misunderstanding (“not what I meant”, “something else”)','that’s not what I meant, something else','any time a partner guesses wrong','2 times in a week'],
  ['combine','Combines two words (e.g. “want drink”, “go out”)','want, go, more','daily routines','5 two-word messages a day'],
  ['partner','Partners model 5 words during daily routines','—','home and school','5 modelled words a day, 5 days a week']];
let GL={goals:[],obs:[]}, glOpenObs=null, glEditing=null;
const glWho=()=>glApi().who();
function glKeysFor(words){ const ws=(words||[]).map(w=>String(w).toLowerCase().replace(/[’‘]/g,"'").trim()).filter(w=>w&&w!=='—');
  return Object.keys(ITEMS).filter(k=>ws.includes(String(ITEMS[k].w[0]).toLowerCase().replace(/[’‘]/g,"'"))); }
function glUse(g){ const ks=glKeysFor(g.words); if(!ks.length) return ''; const n=ks.reduce((a,k)=>a+(log.sel[k]||0),0);
  return `App use: target word${ks.length>1?'s':''} chosen ${n} time${n===1?'':'s'} since ${fmtDay(new Date(log.since||Date.now()).toISOString())} (app use, not progress).`; }
function glTrend(obs){ if(obs.length<2) return ''; const s=[...obs].sort((a,b)=>String(a.observed_on).localeCompare(String(b.observed_on)));
  const half=Math.ceil(s.length/2), a=mean(s.slice(0,half).map(o=>o.level)), b=mean(s.slice(half).map(o=>o.level));
  return b-a>=.5?'Needing less help than at the start.':a-b>=.5?'Needing more help lately: worth talking about as a team.':'About the same level of help so far.'; }
function glGoalHTML(g){ const obs=GL.obs.filter(o=>o.goal_id===g.id), sorted=[...obs].sort((a,b)=>String(a.observed_on).localeCompare(String(b.observed_on))).slice(-24), th=glWho().therapist, area=(GL_AREAS.find(a=>a[0]===g.area)||['',''])[1];
  const last=obs[0], ind=obs.filter(o=>o.level===4).length;
  return `<div class="gl-goal ${g.status}" data-g="${esc(g.id)}"><div class="gl-top"><div>${area?`<span class="gl-chip">${esc(area)}</span> `:''}${g.status==='achieved'?'<span class="gl-chip ok">Achieved</span>':g.status==='paused'?'<span class="gl-chip pause">Paused</span>':''}<h3>${esc(g.title)}</h3></div>
      <div class="btns"><button class="btn primary" data-globs="${esc(g.id)}">＋ What I saw</button>${th?`<button class="linkbtn" data-gledit="${esc(g.id)}">Edit</button>`:''}</div></div>
    <div class="gl-meta">${g.context?`<span>Where: ${esc(g.context)}</span>`:''}${g.criterion?`<span>Goal reached when: ${esc(g.criterion)}</span>`:''}${g.baseline?`<span>At the start: ${esc(g.baseline)}</span>`:''}</div>
    ${(g.words||[]).filter(w=>w&&w!=='—').length?`<div class="gl-words">${g.words.filter(w=>w&&w!=='—').map(w=>`<span>${esc(w)}</span>`).join('')}</div>`:''}
    ${obs.length?`<div class="gl-dots" title="Each bar is one observation, oldest on the left">${sorted.map(o=>`<i class="gl-l${o.level}" title="${esc(o.observed_on)} · ${esc(GL_LEVELS[o.level][1])}${o.place?' · '+esc(o.place):''}"></i>`).join('')}</div>
      <div class="gl-meta"><span>${obs.length} observation${obs.length>1?'s':''} · ${ind} on their own · last: ${esc(GL_LEVELS[last.level][1].toLowerCase())}${last.place?' at '+esc(last.place.toLowerCase()):''}, ${fmtDay(last.observed_on)}. ${glTrend(obs)}</span></div>`
      :'<div class="gl-meta"><span>No observations yet. Add the first one the next time you see an opportunity.</span></div>'}
    ${glUse(g)?`<div class="gl-meta"><span>${esc(glUse(g))}</span></div>`:''}
    ${glOpenObs===g.id?glObsForm(g,obs):''}</div>`; }
function glObsForm(g,obs){ return `<div class="gl-obs"><b>What did you see?</b><div class="gl-levels">${GL_LEVELS.map(([v,n,d])=>`<button type="button" data-lv="${v}" aria-pressed="false">${esc(n)}<small>${esc(d)}</small></button>`).join('')}</div>
    <div class="btns">${GL_PLACES.map(p=>`<button type="button" class="pchip" data-pl="${p}" aria-pressed="false">${p}</button>`).join('')}<input type="date" class="txt" id="glDate" value="${today()}" style="width:auto"></div>
    <textarea class="txt" id="glNote" rows="2" maxlength="600" placeholder="What happened? e.g. “Looked at MORE after I modelled it, at snack time”"></textarea>
    <div class="btns"><button class="btn primary" id="glObsSave">Save</button><button class="btn" id="glObsCancel">Cancel</button></div>
    ${obs.length?`<div class="gl-hist">${obs.slice(0,8).map(o=>`<div><span>${fmtDay(o.observed_on)} · <b>${esc(GL_LEVELS[o.level][1])}</b>${o.place?' · '+esc(o.place):''}${o.note?' — '+esc(o.note):''}${o.author_name?` <span class="note-text">(${esc(o.author_name)})</span>`:''}</span><button class="linkbtn" data-obsdel="${esc(o.id)}">Delete</button></div>`).join('')}</div>`:''}</div>`; }
async function renderGoals(){
  const who=glWho(); $('#glHead').textContent='Communication goals'+(who.name?' · '+who.name:''); $('#glNew').hidden=!who.therapist;
  $('#glList').innerHTML='<p class="note-text">Loading…</p>'; GL=await glApi().load();
  const order={active:0,achieved:1,paused:2}, gs=[...GL.goals].sort((a,b)=>(order[a.status]||0)-(order[b.status]||0));
  $('#glList').innerHTML=gs.length?gs.map(glGoalHTML).join('')+`<div class="gl-key">${GL_LEVELS.map(([v,n])=>`<span><i class="gl-l${v}"></i>${esc(n)}</span>`).join('')}</div>`
    :`<div class="card"><p class="note-text" style="margin:0">${who.therapist?'No goals yet. Tap “＋ New goal” and start with one or two that matter most to the family.':'No goals yet. Your child’s therapist will add them here; then you can add what you see at home.'}</p></div>`;
  window.khulumaVault&&khulumaVault.note('#glList');
  $$('[data-globs]').forEach(b=>b.onclick=()=>{ glOpenObs=glOpenObs===b.dataset.globs?null:b.dataset.globs; renderGoalsLocal(); });
  $$('[data-gledit]').forEach(b=>b.onclick=()=>glEditor(GL.goals.find(g=>String(g.id)===b.dataset.gledit)));
  glBindObs(); }
function renderGoalsLocal(){ const gs=$('#glList'); const order={active:0,achieved:1,paused:2};
  gs.innerHTML=[...GL.goals].sort((a,b)=>(order[a.status]||0)-(order[b.status]||0)).map(glGoalHTML).join('')+`<div class="gl-key">${GL_LEVELS.map(([v,n])=>`<span><i class="gl-l${v}"></i>${esc(n)}</span>`).join('')}</div>`;
  $$('[data-globs]').forEach(b=>b.onclick=()=>{ glOpenObs=glOpenObs===b.dataset.globs?null:b.dataset.globs; renderGoalsLocal(); });
  $$('[data-gledit]').forEach(b=>b.onclick=()=>glEditor(GL.goals.find(g=>String(g.id)===b.dataset.gledit)));
  glBindObs(); }
function glBindObs(){ const f=$('.gl-obs'); if(!f) return; let lv=null, pl='';
  $$('.gl-obs [data-lv]').forEach(b=>b.onclick=()=>{ lv=+b.dataset.lv; $$('.gl-obs [data-lv]').forEach(x=>x.setAttribute('aria-pressed',x===b)); });
  $$('.gl-obs [data-pl]').forEach(b=>b.onclick=()=>{ pl=pl===b.dataset.pl?'':b.dataset.pl; $$('.gl-obs [data-pl]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.pl===pl)); });
  $('#glObsCancel').onclick=()=>{ glOpenObs=null; renderGoalsLocal(); };
  $('#glObsSave').onclick=async e=>{ if(lv==null){ toast('Choose what you saw first'); return; } e.target.disabled=true;
    await glApi().addObs({goal_id:glOpenObs,level:lv,place:pl,note:$('#glNote').value.trim(),observed_on:$('#glDate').value||today()}); glOpenObs=null; toast('Thank you, saved for the team'); renderGoals(); };
  $$('[data-obsdel]').forEach(b=>{ let armed=0; b.onclick=async()=>{ if(Date.now()-armed>3000){ armed=Date.now(); b.textContent='Tap again'; return; } if(await glApi().removeObs(b.dataset.obsdel)) renderGoals(); else toast('Only the person who added it can delete it.'); }; }); }
function glEditor(g){ glEditing=g||null; const e=$('#glEdit'), x=g||{};
  e.hidden=false; e.innerHTML=`<h2>${g?'Edit goal':'New goal'}</h2>${g?'':`<p class="note-text" style="margin:0 0 6px">Start from an idea, then make it this child’s own:</p><div class="gl-tpl">${GL_TPL.map((t,i)=>`<button class="pchip" data-tpl="${i}">${esc(t[1])}</button>`).join('')}</div>`}
    <div class="row"><label for="glTitle">Goal<small>What the child will do, in plain words</small></label><input class="txt" id="glTitle" maxlength="200" value="${esc(x.title||'')}"><span></span></div>
    <div class="row"><label for="glArea">Area</label><select id="glArea">${GL_AREAS.map(([v,n])=>`<option value="${v}" ${x.area===v?'selected':''}>${esc(n)}</option>`).join('')}</select><span></span></div>
    <div class="row"><label for="glWords">Target words<small>Comma between words (optional)</small></label><input class="txt" id="glWords" value="${esc((x.words||[]).join(', '))}"><span></span></div>
    <div class="row"><label for="glCtx">Where and when</label><input class="txt" id="glCtx" maxlength="200" value="${esc(x.context||'')}"><span></span></div>
    <div class="row"><label for="glCrit">Reached when<small>e.g. 4 of 5 opportunities on 3 different days</small></label><input class="txt" id="glCrit" maxlength="200" value="${esc(x.criterion||'')}"><span></span></div>
    <div class="row"><label for="glBase">At the start<small>What the child does now (baseline)</small></label><input class="txt" id="glBase" maxlength="300" value="${esc(x.baseline||'')}"><span></span></div>
    ${g?`<div class="row"><label for="glStatus">Status</label><select id="glStatus"><option value="active">Working on it</option><option value="achieved">Achieved</option><option value="paused">Paused</option></select><span></span></div>`:''}
    <div class="btns"><button class="btn primary" id="glSave">Save goal</button><button class="btn" id="glCancel">Cancel</button>${g?'<button class="linkbtn" id="glDel">Delete goal</button>':''}</div>`;
  if(g) $('#glStatus').value=g.status||'active';
  $$('[data-tpl]').forEach(b=>b.onclick=()=>{ const t=GL_TPL[+b.dataset.tpl]; $('#glArea').value=t[0]; $('#glTitle').value=t[1]; $('#glWords').value=t[2]; $('#glCtx').value=t[3]; $('#glCrit').value=t[4]; });
  $('#glCancel').onclick=()=>{ e.hidden=true; };
  $('#glSave').onclick=async()=>{ const title=$('#glTitle').value.trim(); if(!title){ toast('Write the goal first'); return; }
    await glApi().saveGoal({id:g&&g.id,title,area:$('#glArea').value,words:$('#glWords').value.split(',').map(s=>s.trim()).filter(Boolean),context:$('#glCtx').value.trim(),criterion:$('#glCrit').value.trim(),baseline:$('#glBase').value.trim(),status:g?$('#glStatus').value:'active'});
    e.hidden=true; toast('Goal saved'); renderGoals(); };
  if($('#glDel')){ let armed=0; $('#glDel').onclick=async()=>{ if(Date.now()-armed>3000){ armed=Date.now(); $('#glDel').textContent='Tap again to delete the goal and its observations'; return; } if(await glApi().removeGoal(g.id)){ e.hidden=true; renderGoals(); } else toast('Only the therapist who made it can delete it.'); }; }
  e.scrollIntoView({behavior:'smooth',block:'start'}); }
$('#glNew').addEventListener('click',()=>glEditor(null));
$('#glReport').addEventListener('click',async()=>{ if(!GL.goals.length) GL=await glApi().load(); const who=glWho();
  const L=[`Communication goals${who.name?' – '+who.name:''}`,`Report date ${fmtDay(new Date().toISOString())}`,''];
  GL.goals.forEach(g=>{ const obs=GL.obs.filter(o=>o.goal_id===g.id), area=(GL_AREAS.find(a=>a[0]===g.area)||['',''])[1];
    L.push(`${g.title}${area?' ('+area+')':''} – ${g.status==='achieved'?'achieved':g.status==='paused'?'paused':'working on it'}`);
    if(g.criterion) L.push('  Reached when: '+g.criterion); if(g.baseline) L.push('  At the start: '+g.baseline);
    if(obs.length){ const c=GL_LEVELS.map(([v,n])=>[n,obs.filter(o=>o.level===v).length]).filter(x=>x[1]); L.push(`  Observations (${obs.length}): `+c.map(([n,k])=>`${n.toLowerCase()} ${k}`).join(', ')); const t=glTrend(obs); if(t) L.push('  '+t);
      const pl=[...new Set(obs.map(o=>o.place).filter(Boolean))]; if(pl.length) L.push('  Seen at: '+pl.join(', ').toLowerCase()); }
    else L.push('  No observations yet.');
    const u=glUse(g); if(u) L.push('  '+u); L.push(''); });
  L.push('Observations are reports from the child’s team. App use counts are not a measure of communication. No validated outcome measure is included.');
  try{ await navigator.clipboard.writeText(L.join('\n')); toast('Progress report copied'); }catch(e){ toast('Copy is not available here.'); } });

// =====================================================================================
// Full AAC assessment: communication, physical access, sensory, environment → editable recommendations.
// Draft recommendations come from what the therapist entered and the access activities; she edits every line.
// =====================================================================================
const AA={
  physical:[
    ['head','Head control',['Good','Needs support at times','Needs full support']],
    ['trunk','Trunk control',['Good','Needs some support','Needs full support']],
    ['sitting','Usual position',['Own chair or desk','Wheelchair or supportive seat','Lying or reclined','Varies through the day']],
    ['arm','Arm and hand use for pointing',['Accurate','Some accuracy','Very limited','None reliable']],
    ['fine','Fine motor (isolated finger)',['Yes','Emerging','No']],
    ['fatigue','Fatigue',['Rarely tires','Tires after 10–20 minutes','Tires quickly']]],
  movements:['Eyes','Head turn','Chin','Hand or fingers','Fist or palm','Elbow','Knee','Foot','Breath or mouth'],
  sensory:[
    ['vision','Vision',['No concerns','Wears glasses','Concerns, not assessed','Visual impairment']],
    ['cvi','CVI',['No','Suspected','Diagnosed']],
    ['hearing','Hearing',['No concerns','Concerns','Hearing aids or implant']]],
  env:[
    ['internet','Internet at home',['Reliable','On and off (load-shedding, data)','Little or none']]],
  devices:['iPad','Android tablet','Laptop or computer','Phone only','Eye tracker','Switch','Mount or stand'],
  recs:[['mode','Communication mode'],['access','Access method'],['grid','Board size and layout'],['symbols','Symbols and pictures'],['vocab','Vocabulary'],['visual','Visual accessibility'],['partners','Communication partner training'],['environment','Environment and practical support'],['goals','First goals']]
};
function aaDraft(d){
  const pf=(latest('profile')||{}).data||{}, t=(latest('touch')||{}).data, g=(latest('gaze')||{}).data, s=(latest('switch')||{}).data, v=(latest('vision')||{}).data, m=(latest('motor')||{}).data;
  const exp=pf.expressive, lit=pf.literacy, cvi=d.cvi>=1||settings.cvi||(v&&v.darkBetter), R={};
  R.mode=exp==null?'Start with single words that speak straight away, and partner modelling every day. Review after 6 weeks.'
    :exp===0?'Single-word mode: each picture speaks as soon as it is chosen. Partners model words in daily routines. Use body yes/no alongside the board.'
    :exp===1?'Single words with the Next row turned on, building towards two-word messages (e.g. “want drink”, “go out”).'
    :exp===2?'Sentence building on the core board, with QuickFires for fast phrases.':'Full sentence building plus the keyboard for spelling.';
  if(lit>=2) R.mode+=' Literacy is emerging: give daily keyboard time.';
  const mv=d.movements||[], acc=[];
  if(t&&t.best) acc.push(`Direct touch: reliable down to ${t.best} px targets (Assess, ${fmtDay(latest('touch').created_at)}).`);
  if(g&&!g.partial) acc.push(`Eye gaze: ${g.trials?g.trials.filter(x=>!x.err&&!x.timeout).length:'?'} of ${g.trials?g.trials.length:'?'} at ${sec(g.dwell)} dwell${g.weak&&g.weak.some(Boolean)?'; some screen areas harder':''}.`);
  if(s&&s.recScan) acc.push(`Switch: reliable at about ${sec(s.recScan)} per item.`);
  const armOK=d.arm!=null&&d.arm<=1;
  R.access=(armOK&&(!t||t.best)?'Direct touch':g&&!g.partial&&(g.errs||0)<3?`Eye gaze with ${sec(g.errs>=2?g.dwell+300:g.dwell)} dwell`:s&&s.recScan?`Switch scanning at ${sec(s.recScan)}${cvi?' with auditory scanning':''}`:mv.includes('Eyes')?'Eye gaze, to be confirmed':mv.length?`Switch access: try a switch at the ${mv.filter(x=>x!=='Eyes').join(' or ').toLowerCase()||'most reliable movement'}`:'Partner-assisted scanning with a printed board while access is explored')
    +'. '+(acc.join(' ')||'Run the Assess activities to confirm.')+(d.fatigue===2?' Keep sessions short; use “Rest my eyes” and saved access profiles for tired times.':'');
  const n=cvi?(v&&v.maxN?v.maxN:4):t&&t.grid?t.grid[0]:(exp>=2?48:20);
  R.grid=cvi?`CVI board with ${n} item${n>1?'s':''} on screen; add more slowly as looking becomes easier.`:`Start at ${n} buttons with “Words stay in place” on a ${n>=30?'48':'30'}-button full board, so words never move as the board grows.${m&&m.accuracy<.7?' Motor-planning activity was below 70%: consider fewer, larger buttons first.':''}`;
  R.symbols=(cvi?'Simple pictures on a plain dark background, and the same picture for each word every time. ':'Clear pictures with the word above. ')+'Real photos for family, school and favourite things'+(lit>=2?'; written words always shown':'')+'.';
  const langs=(pf.langs||[]).map(l=>LANGS[l]?LANGS[l].name:l);
  R.vocab=`Core words for every situation plus personal pages (family, school, food, places).${langs.length?' Languages: '+langs.join(' and ')+'; family records the home language with “Record our language”.':''}${pf.priorities?' Family priority: '+pf.priorities+'.':''} Self-advocacy phrases (stop, help, don’t touch me, I need a break) always reachable.`;
  R.visual=cvi?`CVI mode: dark background, ${v&&v.pref?'highlight colour as tested ('+((CVI_COLOURS.find(c=>c[0]===v.pref)||['',''])[1]).toLowerCase()+')':'the colour the child notices most'}, wide spacing${g&&g.side?`, pictures on the ${({left:'left',right:'right',lower:'lower half'})[g.side]}`:''}. Reduce clutter around the screen.`:'Standard board; high-contrast buttons if pictures are hard to find. Screen at eye level, glare-free.';
  if(d.vision===1) R.visual+=' Glasses on for every session.'; if(d.hearing>=1) R.visual+=' Check volume and use a speaker; partners face the child when talking.';
  R.partners=`Partners model words on the board while they talk (aim: 5 words in each daily routine), wait at least ${(settings.passport&&settings.passport.wait)||10} seconds for an answer, and respond to every attempt. Use the Partner coach and modelling mode.${pf.partners?' Main partners: '+pf.partners+'.':''}`;
  const dev=d.devices||[];
  R.environment=[d.positioning||pf.positioning?'Positioning: '+(d.positioning||pf.positioning)+'.':'',
    d.internet>=1?'Internet is unreliable: open Khuluma once with internet on each device and add it to the home screen so it works offline.':'',
    !dev.includes('Mount or stand')&&(d.sitting===1||d.sitting===2||g)?'A mount or stand is needed so the device stays in the same place.':'',
    'Print the same board for the bath, car and outings.', d.barriers?'Practical barriers: '+d.barriers+'.':''].filter(Boolean).join(' ');
  const f=pf.functions||[], pick=[];
  if(!f.includes(1)) pick.push(1); if(!f.includes(0)) pick.push(0); if(!f.includes(2)&&pick.length<3) pick.push(2); if(!f.includes(6)&&pick.length<3) pick.push(6); if(pick.length<3) pick.push(9);
  R.goals=pick.slice(0,3).map(i=>'• '+GL_TPL[i][1]).join('\n');
  return R; }
async function asFull(){
  $('#settings').hidden=true; A={domain:'aac',timers:[],raf:0}; asRecs=await asApi().load(); const prev=(latest('aac')||{}).data||{};
  $('#assessOv').hidden=false; asStage().hidden=true; $('#asTitle').textContent='🧩 AAC assessment'; asProg(asApi().who().name||''); $('#asAccess').textContent='';
  const radio=(k,opts)=>`<div class="chips">${opts.map((t,i)=>`<label><input type="radio" name="aa_${k}" value="${i}" ${prev[k]===i?'checked':''}> ${esc(t)}</label>`).join('')}</div>`;
  const multi=(k,opts)=>`<div class="chips">${opts.map(t=>`<label><input type="checkbox" name="aa_${k}" value="${esc(t)}" ${(prev[k]||[]).includes(t)?'checked':''}> ${esc(t)}</label>`).join('')}</div>`;
  const txt=(k,ph)=>`<textarea class="txt" id="aa_${k}" rows="2" maxlength="800" placeholder="${esc(ph)}">${esc(prev[k]||'')}</textarea>`;
  const pf=latest('profile'), acts=['touch','gaze','switch','vision','motor'].map(id=>[id,latest(id)]);
  $('#asResult').hidden=false; $('#asResult').innerHTML=`<div class="aa-nav">${[['c','1 Communication'],['p','2 Physical access'],['s','3 Senses'],['e','4 Environment'],['r','5 Recommendations']].map(([id,n])=>`<a class="pchip" href="#aa-${id}" data-aanav="${id}">${n}</a>`).join('')}</div>
   <div class="card aa-sec" id="aa-c"><h2>1 · Communication</h2>${pf?`<p class="aa-auto">From the communication profile (${fmtDay(pf.created_at)}): ${esc(((pf.data.summary)||[]).join(' ')||'saved')}</p>`:'<p class="note-text">No communication profile yet.</p>'}
     <div class="btns"><button class="btn" id="aaProf">${pf?'Update the communication profile':'Fill in the communication profile'}</button></div><p class="note-text">The profile is shared with the family and saved separately; come back here afterwards.</p></div>
   <div class="card aa-sec as-form" id="aa-p"><h2>2 · Physical access</h2>${AA.physical.map(([k,n,o])=>`<fieldset><legend>${esc(n)}</legend>${radio(k,o)}</fieldset>`).join('')}
     <fieldset><legend>Reliable voluntary movements</legend>${multi('movements',AA.movements)}</fieldset>
     <fieldset><legend>Positioning and seating needs</legend>${txt('positioning','e.g. lateral supports, head rest, tray height, screen 40 cm in front at eye level')}</fieldset>
     <div class="aa-auto">Access activities: ${acts.map(([id,r])=>`${AS_DOMAINS.find(x=>x[0]===id)[2]}: ${r?esc(((r.data.summary)||[])[0]||'done')+' ('+fmtDay(r.created_at)+')':'not done'}`).join(' · ')}</div></div>
   <div class="card aa-sec as-form" id="aa-s"><h2>3 · Senses</h2>${AA.sensory.map(([k,n,o])=>`<fieldset><legend>${esc(n)}</legend>${radio(k,o)}</fieldset>`).join('')}
     <fieldset><legend>Sensory preferences and distractions</legend>${txt('sensory','e.g. sensitive to noise, distracted by people walking past, calmer with music')}</fieldset></div>
   <div class="card aa-sec as-form" id="aa-e"><h2>4 · Environment</h2>${AA.env.map(([k,n,o])=>`<fieldset><legend>${esc(n)}</legend>${radio(k,o)}</fieldset>`).join('')}
     <fieldset><legend>Devices available</legend>${multi('devices',AA.devices)}</fieldset>
     <fieldset><legend>Home and school</legend>${txt('settingsNote','Who is with the child where; school type and class support')}</fieldset>
     <fieldset><legend>Financial and practical barriers</legend>${txt('barriers','e.g. data costs, one device shared by siblings, transport to therapy')}</fieldset></div>
   <div class="card aa-sec aa-rec" id="aa-r"><h2>5 · Recommendations</h2><p class="note-text" style="margin:0 0 8px">Drafted from sections 1–4 and the access activities. Edit every line: these are your clinical recommendations, not an automatic result.</p>
     <div class="btns" style="margin-bottom:10px"><button class="btn" id="aaDraft">${prev.recs?'Draft again from the answers':'Draft recommendations'}</button></div>
     <div id="aaRecs">${AA.recs.map(([k,n])=>`<div class="row"><label for="aar_${k}">${esc(n)}</label><textarea class="txt" id="aar_${k}" rows="4">${esc(((prev.recs||{})[k])||'')}</textarea><span></span></div>`).join('')}</div>
     <label style="display:block;margin-top:8px"><b>Summary and next review</b><textarea class="txt" id="aa_summary" rows="3" placeholder="e.g. Review in 8 weeks after trialling eye gaze at home and school.">${esc(prev.summary_text||'')}</textarea></label>
     <p class="note-text">These recommendations support clinical decisions. They are not a diagnosis and do not decide whether a child gets AAC.</p>
     <div class="btns"><button class="btn primary" id="aaSave">Save assessment</button><button class="btn" id="aaPrint">🖨️ Print report</button><button class="btn" id="aaGoals">Create the first goals</button><button class="btn" id="aaClose">Close</button></div></div>`;
  const read=()=>{ const d={}; [...AA.physical,...AA.sensory,...AA.env].forEach(([k])=>{ const x=$(`#asResult input[name="aa_${k}"]:checked`); d[k]=x?+x.value:null; });
    ['movements','devices'].forEach(k=>d[k]=$$(`#asResult input[name="aa_${k}"]:checked`).map(x=>x.value)); ['positioning','sensory','settingsNote','barriers'].forEach(k=>d[k]=$('#aa_'+k).value.trim());
    d.recs={}; AA.recs.forEach(([k])=>d.recs[k]=$('#aar_'+k).value.trim()); d.summary_text=$('#aa_summary').value.trim(); return d; };
  $('#aaDraft').onclick=()=>{ const d=read(), R=aaDraft(d); AA.recs.forEach(([k])=>{ $('#aar_'+k).value=R[k]||''; }); toast('Drafted. Please read and edit each one.'); };
  $('#aaProf').onclick=()=>asProfile();
  $('#aaClose').onclick=asClose;
  $('#aaSave').onclick=async e=>{ const d=read(); if(!Object.values(d.recs).some(Boolean)){ toast('Draft or write the recommendations first'); return; } e.target.disabled=true;
    d.summary=[d.recs.access?'Access: '+d.recs.access.split('.')[0]+'.':'', d.recs.mode?'Mode: '+d.recs.mode.split('.')[0]+'.':''].filter(Boolean);
    await asApi().save('aac',d); toast('AAC assessment saved'); e.target.disabled=false; asRecs=await asApi().load(); };
  $('#aaPrint').onclick=()=>aaPrint(read());
  $('#aaGoals').onclick=async()=>{ const lines=$('#aar_goals').value.split('\n').map(x=>x.replace(/^[•\-\*]\s*/,'').trim()).filter(Boolean).slice(0,5); if(!lines.length){ toast('Write the first goals first'); return; }
    for(const l of lines){ const t=GL_TPL.find(x=>x[1]===l); await glApi().saveGoal(t?{title:t[1],area:t[0],words:t[2].split(',').map(s=>s.trim()),context:t[3],criterion:t[4]}:{title:l,area:'request',words:[]}); }
    toast(`${lines.length} goal${lines.length>1?'s':''} added to Goals`); };
}
function aaPrint(d){ const who=asApi().who(), pf=(latest('profile')||{}).data||{}, R=d.recs||{};
  const opt=(arr,k)=>{ const x=arr.find(a=>a[0]===k); return x&&d[k]!=null?x[2][d[k]]:'–'; };
  const acts=['touch','gaze','switch','vision','motor'].map(id=>[AS_DOMAINS.find(x=>x[0]===id)[2],latest(id)]).filter(x=>x[1]);
  const html=`<div class="aa-print"><h1>AAC assessment${who.name?' · '+esc(who.name):''}</h1><p class="muted">${fmtDay(new Date().toISOString())} · Khuluma · These findings support clinical decisions; they are not a diagnosis.</p>
    <h2>Communication</h2><p>${esc((pf.summary||[]).join(' ')||'Communication profile not completed.')}</p>
    <h2>Physical access</h2><div class="grid2">${AA.physical.map(([k,n])=>`<p><b>${esc(n)}:</b> ${esc(opt(AA.physical,k))}</p>`).join('')}</div>
    <p><b>Reliable movements:</b> ${esc((d.movements||[]).join(', ')||'–')}</p>${d.positioning?`<p><b>Positioning:</b> ${esc(d.positioning)}</p>`:''}
    ${acts.length?`<p><b>Access activities:</b></p><ul>${acts.map(([n,r])=>`<li>${esc(n)} (${fmtDay(r.created_at)}): ${esc(((r.data.summary)||[]).join(' '))}</li>`).join('')}</ul>`:''}
    <h2>Senses</h2><div class="grid2">${AA.sensory.map(([k,n])=>`<p><b>${esc(n)}:</b> ${esc(opt(AA.sensory,k))}</p>`).join('')}</div>${d.sensory?`<p>${esc(d.sensory)}</p>`:''}
    <h2>Environment</h2><p><b>Internet:</b> ${esc(opt(AA.env,'internet'))} · <b>Devices:</b> ${esc((d.devices||[]).join(', ')||'–')}</p>${d.settingsNote?`<p>${esc(d.settingsNote)}</p>`:''}${d.barriers?`<p><b>Barriers:</b> ${esc(d.barriers)}</p>`:''}
    <h2>Recommendations</h2>${AA.recs.map(([k,n])=>R[k]?`<p><b>${esc(n)}:</b> ${esc(R[k]).replace(/\n/g,'<br>')}</p>`:'').join('')}
    ${d.summary_text?`<h2>Summary and next review</h2><p>${esc(d.summary_text)}</p>`:''}</div>`;
  let st=$('#pageSize'); if(!st){ st=document.createElement('style'); st.id='pageSize'; document.head.appendChild(st); } st.textContent='@page{size:A4 portrait;margin:14mm}';
  $('#printArea').innerHTML=html; document.body.classList.add('printing');
  const done=()=>{ document.body.classList.remove('printing'); $('#printArea').innerHTML=''; removeEventListener('afterprint',done); }; addEventListener('afterprint',done);
  setTimeout(()=>{ try{ window.print(); }catch(e){ toast('Printing is not available here.'); } setTimeout(done,1500); },150); }
function renderFullCard(){ const l=latest('aac'), el=$('#asFullCard'); if(!el) return;
  el.innerHTML=`<div><p class="eyebrow">Full AAC assessment</p><h2>🧩 Communication, access, senses and environment</h2><p class="note-text" style="margin:4px 0 0">${l?`Last saved ${fmtDay(l.created_at)}${l.author_name?' by '+esc(l.author_name):''}. `:''}Brings the profile and the activities below together into recommendations you edit, print, and turn into first goals.</p></div>
    <div class="btns"><button class="btn primary" id="asFullGo">${l?'Open':'Start'}</button></div>`;
  $('#asFullGo').onclick=asFull; }

// ---------- Khuluma Academy (lessons for communication partners) ----------
const AC={path:'p',open:null};
const acMine=()=>ls.get('khuluma.academy',{done:{}});
function acAssigned(){ return (settings.academy&&settings.academy.assigned)||[]; }
function acDoneBy(id){ return ((settings.academy&&settings.academy.done)||[]).filter(d=>d.id===id); }
function acRender(){ const mine=acMine(), list=ACADEMY.filter(l=>l.who.includes(AC.path)), done=list.filter(l=>mine.done[l.id]).length, asg=acAssigned();
  $('#acPaths').innerHTML=ACADEMY_PATHS.map(([k,n])=>`<button class="pchip" data-acp="${k}" aria-pressed="${k===AC.path}">${n}</button>`).join('');
  $('#acBar').style.width=(list.length?done/list.length*100:0)+'%'; $('#acCount').textContent=`${done} of ${list.length} done`;
  $$('[data-acp]').forEach(b=>b.onclick=()=>{ AC.path=b.dataset.acp; AC.open=null; acRender(); });
  if(AC.open){ return acLesson(ACADEMY.find(l=>l.id===AC.open)); }
  const ord=[...list].sort((a,b)=>(asg.includes(b.id)-asg.includes(a.id)));
  $('#acBody').innerHTML=`<div class="ac-list">${ord.map(l=>`<button class="ac-item ${mine.done[l.id]?'done':''}" data-acl="${l.id}"><span class="e">${l.e}</span><b>${esc(l.t)}</b><small>${l.m} min</small><span class="tags">${mine.done[l.id]?'<span class="ac-tag ok">✓ Done</span>':''}${asg.includes(l.id)?'<span class="ac-tag as">From the therapist</span>':''}</span></button>`).join('')}</div>`;
  $$('[data-acl]').forEach(b=>b.onclick=()=>{ AC.open=b.dataset.acl; acRender(); $('#acBody').scrollIntoView({block:'start'}); }); }
function acLesson(l){ const mine=acMine(), th=role!=='parent', asg=acAssigned().includes(l.id), by=acDoneBy(l.id);
  $('#acBody').innerHTML=`<div class="ac-lesson"><button class="linkbtn" id="acBack" style="justify-self:start">‹ All lessons</button><div><span style="font-size:2.4rem">${l.e}</span><h2>${esc(l.t)}</h2><small class="note-text">${l.m} minutes</small></div>
    <ul>${l.pts.map(p=>`<li>${esc(p)}</li>`).join('')}</ul><div class="ac-try"><b>Try this week</b><br>${esc(l.try)}</div>
    ${l.watch?`<div><button class="btn" id="acWatch">▶ Watch how in Khuluma</button></div>`:''}
    <div class="ac-q"><b>Quick check: ${esc(l.q[0])}</b>${l.q[1].map((a,i)=>`<button data-aca="${i}">${esc(a)}</button>`).join('')}<span id="acWhy" class="note-text"></span></div>
    <div class="btns"><button class="btn primary" id="acDone">${mine.done[l.id]?'✓ Done':'Mark as done'}</button>${th?`<button class="btn" id="acAssign">${asg?'Remove from the family’s list':'Recommend to this family'}</button>`:''}</div>
    ${by.length?`<p class="note-text" style="margin:0">Done by: ${by.map(d=>esc(d.name||'someone')+' ('+fmtDay(d.date)+')').join(', ')}</p>`:''}</div>`;
  $('#acBack').onclick=()=>{ AC.open=null; acRender(); };
  if($('#acWatch')) $('#acWatch').onclick=()=>{ $('#watchFrame').src='/help/watch/#'+l.watch; $('#watchOv').hidden=false; };
  $$('[data-aca]').forEach(b=>b.onclick=()=>{ const ok=+b.dataset.aca===l.q[2]; $$('[data-aca]').forEach(x=>x.classList.remove('right','wrong')); b.classList.add(ok?'right':'wrong'); if(!ok) $(`[data-aca="${l.q[2]}"]`).classList.add('right'); $('#acWhy').textContent=(ok?'Yes. ':'Not quite. ')+l.q[3]; });
  $('#acDone').onclick=()=>{ const m=acMine(); m.done[l.id]=today(); ls.set('khuluma.academy',m);
    settings.academy=Object.assign({assigned:[],done:[]},settings.academy||{}); const who=(window.khulumaMe&&window.khulumaMe())||(role==='parent'?'Parent':'Therapist');
    settings.academy.done=settings.academy.done.filter(d=>!(d.id===l.id&&d.name===who)).concat([{id:l.id,name:who,date:new Date().toISOString()}]).slice(-200); save();
    toast('Well done!'); AC.open=null; acRender(); renderAcadNote(); };
  if($('#acAssign')) $('#acAssign').onclick=()=>{ settings.academy=Object.assign({assigned:[],done:[]},settings.academy||{}); const a=settings.academy.assigned;
    settings.academy.assigned=asg?a.filter(x=>x!==l.id):a.concat([l.id]); save(); toast(asg?'Removed':'Recommended: the family sees it at the top of their list'); acLesson(l); renderAcadNote(); }; }
function renderAcadNote(){ const el=$('#acadAssigned'); if(!el) return; const mine=acMine(), todo=acAssigned().filter(id=>!mine.done[id]).map(id=>ACADEMY.find(l=>l.id===id)).filter(Boolean);
  el.textContent=todo.length?`🎓 Recommended by the therapist: ${todo.map(l=>l.t).join(', ')}.`:''; }
function openAcad(){ AC.path=role==='parent'?'p':'s'; AC.open=null; $('#settings').hidden=true; $('#coachOv').hidden=true; $('#acadOv').hidden=false; acRender(); }
$('#openAcad').addEventListener('click',openAcad);
$('#acClose').addEventListener('click',()=>{ $('#acadOv').hidden=true; openSettings('quick'); });

// ---------- workspace frame around the settings (child header, section title, resource links) ----------
const WS_TITLES={quick:['This child','Overview'],review:['Workspace','Language review'],control:['This child','Khuluma Control'],schedule:['This child','My day'],board:['This child','Board & language'],personal:['This child','Photos, voices & scenes'],access:['This child','Access'],vision:['This child','Vision & CVI'],training:['This child','Gaze training'],
  assess:['Clinical','Khuluma Assess'],goals:['Clinical','Goals'],insights:['Clinical','Insights'],setup:['Workspace','Setup & backup'],account:['Workspace','Account & subscription']};
function wsHeader(name){ const t=WS_TITLES[name]||['Settings',name], nm=window.khulumaChildName||''; $('#wsCrumb').textContent=(t[0]==='Workspace'?'Workspace':(nm?nm+' · ':'')+t[0]); $('#wsTitle').textContent=t[1]; $('#settings').scrollTop=0; }
function wsChild(){ const el=$('#wsChild'); if(!el) return; const nm=window.khulumaChildName||(settings.passport&&settings.passport.name)||'', ph=settings.passport&&settings.passport.photo;
  const ini=(nm||'K').split(/\s+/).map(x=>x[0]).join('').slice(0,2).toUpperCase(), r=role==='parent'?'You are on the family team':nm?'Child’s board':'Board on this device';
  el.innerHTML=`<span class="av">${ph?`<img src="${ph}" alt="">`:esc(ini)}</span><span><b>${esc(nm||'This board')}</b><small>${esc(r)}</small></span>`; }
$$('[data-wsopen]').forEach(b=>b.addEventListener('click',()=>{ const k=b.dataset.wsopen; if(k==='print') openPrint('book'); else if(k==='academy') openAcad(); else if(k==='coach') openCoach(); }));

warmSyms();
