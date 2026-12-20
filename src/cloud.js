// ---------- accounts & sync (Supabase) ----------
// Therapists sign up, add children and invite parents. A parent signs in once on the child's iPad;
// the board then keeps working offline and syncs when there is a connection.
(function(){
const A=window.__khulumaApp; if(!A) return;
const $=s=>document.querySelector(s), esc=A.esc, toast=A.toast;
const CFG=window.KHULUMA_CONFIG||{};
const LS={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d;}catch(e){return d;}},
  set(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}, del(k){try{localStorage.removeItem(k);}catch(e){}}};
const configured=!!(CFG.supabaseUrl&&CFG.supabaseAnonKey);
const enabled=configured&&!A.inClaudeFrame;
const SITE=CFG.siteUrl||(location.origin+location.pathname);
const DEVICE_KEYS=['voice','rate'];          // these stay with the device (voices differ per iPad or Mac)
const PROFESSIONS=['Physiotherapist','Occupational therapist','Speech-language therapist','Audiologist','Teacher or educator','Other'];

let renaming='', sb=null, session=null, profile=null, kids=[], ready=false, online=navigator.onLine;
let childId=LS.get('khuluma.cloud.child',''), localOnly=LS.get('khuluma.cloud.local',false);
let st=loadSt(childId), pushT=0, pushing=false, gen=0, lastPull=0, syncMsg='', openTeam='', lastInvite=null;

function loadSt(id){ return Object.assign({version:-1,dirty:{},up:{}},id?LS.get('khuluma.cloud.s.'+id,{}):{}); }
function saveSt(){ if(childId) LS.set('khuluma.cloud.s.'+childId,st); }
const kid=id=>kids.find(k=>k.id===(id||childId));
const myRole=()=>(kid()||{}).role||'';
const isTher=()=>['lead','therapist'].includes(myRole());
const childDevice=()=>myRole()==='parent'||LS.get('khuluma.cloud.childDevice',false);
function roleNote(){ const n=document.getElementById('roleNote'); if(!n) return; const k=kid();
  n.hidden=!(k&&k.role==='parent'); if(!n.hidden) n.innerHTML=`You are the <b>parent</b> on ${esc(k.name)}’s board, so only personal words, Insights and Account are shown. The therapist sets up the rest.${profile&&profile.role==='therapist'?' To see all settings, open a board where you are the therapist (Account › Your children › Open on this device).':''}`; }
function setSync(t){ syncMsg=t; const d=$('#syncDot'); if(d) d.textContent=t; }

// ---------- public hooks used by the board ----------
window.khulumaCloud={ changed(k){
  if(k==='account-tab'){ renderAccount(); return; }
  if(k==='settings-open'){ roleNote(); return; }
  if(!sb||!session||!childId) return;
  if(k==='board'||k==='log'){ st.dirty[k]=true; gen++; saveSt(); clearTimeout(pushT); pushT=setTimeout(push,2500); }
} };

// ---------- start ----------
const inviteParam=new URLSearchParams(location.search).get('invite');
if(inviteParam){ LS.set('khuluma.cloud.invite',inviteParam); try{ const u=new URL(location.href); u.searchParams.delete('invite'); history.replaceState(null,'',u.pathname+u.search+u.hash); }catch(e){} }
if(enabled) start().finally(()=>{ if($('#auth').hidden) window.khulumaAuthReady&&khulumaAuthReady(); }); else window.khulumaAuthReady&&khulumaAuthReady();

function loadLib(){ return new Promise((res,rej)=>{ if(window.supabase) return res();
  const s=document.createElement('script'); s.src='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.4/dist/umd/supabase.js';
  s.onload=res; s.onerror=rej; document.head.appendChild(s); }); }

let recovering=/type=recovery/.test(location.hash+location.search);   // opened from a "Forgot password" email
async function start(){
  try{ await loadLib(); }catch(e){ setSync('Offline: changes stay on this device'); return; }   // offline: the board still works
  sb=window.supabase.createClient(CFG.supabaseUrl,CFG.supabaseAnonKey,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,storageKey:'khuluma.auth'}});
  { const si=sb.auth.signInWithPassword.bind(sb.auth), su=sb.auth.signUp.bind(sb.auth);   // keep the typed password in memory just long enough to open the person's keys
    sb.auth.signInWithPassword=async a=>{ const r=await si(a); if(!r.error) pendingPw=a.password; return r; };
    sb.auth.signUp=async a=>{ const r=await su(a); if(!r.error&&r.data&&r.data.session) pendingPw=a.password; return r; }; }
  sb.auth.onAuthStateChange((ev,s)=>{ session=s;
    if(ev==='PASSWORD_RECOVERY'){ recovering=true; showAuth('recover'); }
    if(ev==='SIGNED_OUT'){ const was=!!profile; profile=null; kids=[]; A.setRole(''); A.setAdmin&&A.setAdmin(false); renderAccount();
      if(was&&$('#auth').hidden){ toast('This device was signed out. Sign in again to keep syncing.'); showAuth('welcome'); } } });
  const {data}=await sb.auth.getSession(); session=data.session; ready=true; await loadPublic(); loadLangWords();
  window.addEventListener('online',()=>{ online=true; push().then(()=>pull()); });
  window.addEventListener('offline',()=>{ online=false; setSync('Offline: changes are kept and sync later'); });
  document.addEventListener('visibilitychange',()=>{ if(!document.hidden&&Date.now()-lastPull>30000) pull(); });
  setInterval(()=>{ if(!document.hidden){ pull(); refreshAccess(); } },120000);
  await afterSignIn();
}

// ---------- device limit: one login works on at most 2 devices (rules in supabase/devices.sql) ----------
function deviceKey(){ let k=LS.get('khuluma.cloud.dk',''); if(!k){ k=(crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+Math.random().toString(36).slice(2)); LS.set('khuluma.cloud.dk',k); } return k; }
function deviceName(){ const u=navigator.userAgent||''; const ipad=/iPad/.test(u)||(/Macintosh/.test(u)&&navigator.maxTouchPoints>1);
  const kind=ipad?'iPad':/iPhone/.test(u)?'iPhone':/Android/.test(u)?(/Mobile/.test(u)?'Android phone':'Android tablet'):/Macintosh/.test(u)?'Mac':/Windows/.test(u)?'Windows computer':/CrOS/.test(u)?'Chromebook':'Computer';
  const br=/Edg\//.test(u)?'Edge':/Chrome\//.test(u)&&!/Edg/.test(u)?'Chrome':/Firefox\//.test(u)?'Firefox':/Safari\//.test(u)?'Safari':'browser';
  return kind+' · '+br; }
async function registerDevice(){
  if(!sb||!session) return true;
  const r=await sb.rpc('register_device',{k:deviceKey(),n:deviceName()});
  if(r.error) return true;                         // offline, or device limits not switched on yet: never lock a child out
  if(r.data&&r.data.ok===false){ showAuth('devices',r.data); return false; }
  return true; }
async function myDevices(){ const r=await sb.rpc('my_devices'); return r.error?null:r.data; }
const ago=d=>{ const m=Math.round((Date.now()-new Date(d))/60000); return m<2?'just now':m<60?m+' min ago':m<1440?Math.round(m/60)+' h ago':Math.round(m/1440)+' days ago'; };

function startParam(){ try{ const u=new URL(location.href), v=u.searchParams.get('start'); if(!v) return '';   // links from the landing page
  u.searchParams.delete('start'); history.replaceState(null,'',u.pathname+u.search+u.hash); return v==='parent'?'signupParent':v==='therapist'?'signup':''; }catch(e){ return ''; } }
async function afterSignIn(){
  if(recovering&&session){ showAuth('recover'); return; }
  const inv=LS.get('khuluma.cloud.invite','');
  if(inv){ showAuth('invite'); return; }
  if(!session){ A.setRole(''); const st=startParam(); if(st) showAuth(st); else if(!localOnly&&!childId) showAuth('welcome'); renderAccount(); return; }
  if(!(await registerDevice())) return;
  await loadMe(); if(PAY) await payReturn(); await joinPendingOrg();
  if(childId&&!kid()){ if(kids.length||online){ toast('This device no longer has access to that child’s board.'); setChild(''); } }
  if(!childId){
    if(kids.length===1) await openChild(kids[0].id,{replace:true});
    else if(kids.length>1) showAuth('pick');
    else if(profile&&profile.role==='parent'&&!(orgs||[]).length){ showAuth('addChild'); return; }
    else { hideAuth(); A.openSettings('account'); }
  } else { A.setRole(uiRole()); hideAuth(); await pull(); applyAccess(); }
  renderAccount();
}

let acct=LS.get('khuluma.cloud.acct',null);
if(acct&&acct.profile&&acct.profile.is_admin&&A.setAdmin) setTimeout(()=>A.setAdmin(true),0);   // remembered from last time, so it shows straight away (also offline)       // plans, prices, trial length (from billing.sql)
async function loadMe(){
  if(!session) return;
  const uid=session.user.id;
  const a=await sb.rpc('my_account');
  if(!a.error&&a.data){ acct=a.data; LS.set('khuluma.cloud.acct',acct); profile=Object.assign({},a.data.profile||{});
    kids=(a.data.children||[]).map(c=>({id:c.id,role:c.role,name:c.name,has_therapist:c.has_therapist,licence:c.licence||{state:'none'}})); }
  else {                                            // billing.sql not run yet: older data shape, no subscriptions
    acct=null; const p=await sb.from('profiles').select('*').eq('id',uid).maybeSingle(); if(p.data) profile=p.data;
    const m=await sb.from('child_members').select('child_id,role,children(display_name)').eq('user_id',uid);
    if(!m.error) kids=(m.data||[]).map(r=>({id:r.child_id,role:r.role,name:(r.children||{}).display_name||'Child',has_therapist:true,licence:{state:'active'}})).sort((a,b)=>a.name.localeCompare(b.name)); }
  LS.set('khuluma.cloud.kids',kids);
  A.setAdmin&&A.setAdmin(!!(profile&&profile.is_admin));   // the administrator gets the Administrator button as soon as the account is known
  if(pendingPw){ const pw=pendingPw; pendingPw=''; try{ await V.setup(pw); }catch(e){} }
  await loadOrgs();
  loadReviewer();
}
if(!kids.length) kids=LS.get('khuluma.cloud.kids',[]);   // offline: remember whose board this is
// a parent sees only personal words when a therapist set up the board; a parent without a therapist sets up everything
const uiRole=()=>{ const k=kid(); if(k&&k.role==='teacher') return 'parent'; return !k||isTher()||!k.has_therapist?'':'parent'; };   // teachers: like a parent
if(childId&&kid()) A.setRole(uiRole());

// ---------- subscriptions and therapist sessions ----------
// ---------- card payments (Paystack, through the Supabase function "paystack") ----------
const PAY=CFG.pay==='paystack';
async function payCall(action,body){ const r=await fetch(CFG.supabaseUrl+'/functions/v1/'+(CFG.payFn||'paystack'),{method:'POST',headers:{'Content-Type':'application/json',apikey:CFG.supabaseAnonKey,Authorization:'Bearer '+(session&&session.access_token||'')},body:JSON.stringify(Object.assign({action},body||{}))});
  const j=await r.json().catch(()=>({error:'No answer from the payment service'})); if(!r.ok||j.error) throw new Error(j.error||'Payment service error'); return j; }
let payBroken=false;   // if card payments are not reachable, fall back to EFT so nobody gets stuck
async function goPay(cid,plan,mode){ try{ toast('Opening the secure Paystack payment page…'); const r=await payCall('start',{child_id:cid,plan_id:plan,mode}); location.href=r.url; }
  catch(e){ if(/fetch|NetworkError|service|not found|PAYSTACK_SECRET_KEY|404/i.test(e.message||'')){ payBroken=true; toast('Card payments are not available right now. You can pay by EFT.'); if(mode!=='trial') showAuth('pay',{plan}); else { hideAuth(); applyAccess(); } } else toast(e.message); } }
async function payReturn(){ const u=new URL(location.href), ref=u.searchParams.get('reference')||u.searchParams.get('trxref'); if(!u.searchParams.get('paid')||!ref) return;
  ['paid','reference','trxref'].forEach(k=>u.searchParams.delete(k)); history.replaceState(null,'',u.pathname+u.search+u.hash);
  try{ const r=await payCall('verify',{reference:ref}); toast(r.status==='success'?'Payment received. Thank you!':'The payment was not completed.'); }catch(e){ toast(e.message); }
  await loadMe(); applyAccess(); }
const R$=c=>'R'+(c/100).toLocaleString('en-ZA',{minimumFractionDigits:0,maximumFractionDigits:2});
const fmtD=d=>d?new Date(d).toLocaleDateString('en-ZA',{day:'numeric',month:'short',year:'numeric'}):'';
const daysTo=d=>Math.max(0,Math.ceil((new Date(d)-Date.now())/86400000));
let sessT=0, sessEnd=0;
const SESSION_MIN=60;
let hoursOn=null, hrs=null;   // therapist hours (therapist_hours.sql); null = not checked yet
const fmtMin=m=>{ m=Math.max(0,m|0); const h=Math.floor(m/60), r=m%60; return h?(h+' h'+(r?' '+r+' min':'')):(r+' min'); };
async function therTick(k){ try{ const r=await sb.rpc('therapist_tick',{cid:k.id||null});
  if(r.error) return /function|schema cache|PGRST202/i.test(r.error.message||'')?'missing':null; return r.data; }catch(e){ return null; } }

// ---------- personal photos: 50 included (fair use), once-off upgrade to 200, more = contact us ----------
let photoInfo=null;   // the contact address for "more photos" comes from app_settings (contact_email), never from the code
async function loadPhotoLimit(){ const k=kid(); photoInfo=null; window.khulumaPhotoLimit=null;
  if(!sb||!session||!k||!k.id) return;
  try{ const r=await sb.rpc('child_photo_limit',{cid:k.id}); if(!r.error&&r.data&&kid()===k){ photoInfo=r.data; window.khulumaPhotoLimit=r.data.limit; } }catch(e){} }
async function goPhotos(){ try{ toast('Opening the secure Paystack payment page…'); const r=await payCall('photos',{child_id:kid().id}); location.href=r.url; }catch(e){ toast(e.message); } }
window.khulumaPhotoFull=()=>{ $('#settings').hidden=true; $('#editor').hidden=true; $('#sceneEd').hidden=true; showAuth('photos'); };
window.khulumaPhotoInfo=()=>photoInfo;

// ---------- privacy: the family key (end-to-end) ----------
// Private notes (assessments, goals, observations) and shared photos/recordings are scrambled on the device with the
// child's family key (AES-GCM) before upload. Each team member's copy of the family key is locked with their own key
// pair (ECDH P-256); their private key is locked with their password (PBKDF2) and kept on each device.
// Khuluma's server only ever holds unreadable text. If privacy.sql has not been run, everything works as before.
let pendingPw='';
const V=(()=>{
  const C=crypto.subtle, te=new TextEncoder(), td=new TextDecoder(), mem={}, fk={}, inf={}, shared={}, idc={};
  const b64=u=>{ const a=new Uint8Array(u); let s=''; for(let i=0;i<a.length;i+=8192) s+=String.fromCharCode.apply(null,a.subarray(i,i+8192)); return btoa(s); };
  const unb64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
  const rnd=n=>crypto.getRandomValues(new Uint8Array(n));
  const cat=(...p)=>{ const o=new Uint8Array(p.reduce((n,x)=>n+x.length,0)); let i=0; p.forEach(x=>{ o.set(x,i); i+=x.length; }); return o; };
  // little key store of our own (separate from the board's media store)
  let dbp=null; const D=()=>dbp||(dbp=new Promise(res=>{ try{ const r=indexedDB.open('khuluma-vault',1); r.onupgradeneeded=()=>r.result.createObjectStore('k'); r.onsuccess=()=>res(r.result); r.onerror=()=>res(null); }catch(e){ res(null); } }));
  const tx=(mode,fn)=>D().then(d=>new Promise(res=>{ if(!d) return res(undefined); try{ const t=d.transaction('k',mode), q=fn(t.objectStore('k')); t.oncomplete=()=>res(q&&q.result); t.onerror=()=>res(undefined); }catch(e){ res(undefined); } }));
  const iget=async k=>{ const v=await tx('readonly',s=>s.get(k)); return v===undefined?mem[k]:v; };
  const iput=async(k,v)=>{ mem[k]=v; await tx('readwrite',s=>s.put(v,k)); };
  const idel=async k=>{ delete mem[k]; await tx('readwrite',s=>s.delete(k)); };
  const pubOnly=j=>({kty:j.kty,crv:j.crv,x:j.x,y:j.y});
  const fpr=async j=>[...new Uint8Array(await C.digest('SHA-256',te.encode(j.x+'.'+j.y)))].slice(0,8).map(b=>b.toString(16).padStart(2,'0')).join('');
  const ECDH={name:'ECDH',namedCurve:'P-256'};
  // ---- the person's key pair ----
  async function lockPriv(pk,pw){ const s=rnd(16), i=rnd(12), n=310000;
    const base=await C.importKey('raw',te.encode(pw),'PBKDF2',false,['deriveKey']);
    const k=await C.deriveKey({name:'PBKDF2',salt:s,iterations:n,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['encrypt']);
    return {v:1,s:b64(s),i:b64(i),n,c:b64(await C.encrypt({name:'AES-GCM',iv:i},k,pk))}; }
  async function openPriv(box,pw){
    const base=await C.importKey('raw',te.encode(pw),'PBKDF2',false,['deriveKey']);
    const k=await C.deriveKey({name:'PBKDF2',salt:unb64(box.s),iterations:box.n,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['decrypt']);
    const pk=await C.decrypt({name:'AES-GCM',iv:unb64(box.i)},k,unb64(box.c));
    return C.importKey('pkcs8',pk,ECDH,false,['deriveKey']); }
  async function identity(){ const uid=session&&session.user&&session.user.id; if(!uid) return null; return idc[uid]||(idc[uid]=await iget('id.'+uid))||null; }
  async function saveId(priv,pub){ const uid=session.user.id, v={priv,pub:pubOnly(pub),fpr:await fpr(pub)}; idc[uid]=v; await iput('id.'+uid,v); return v; }
  async function newPair(pw){ const kp=await C.generateKey(ECDH,true,['deriveKey']);
    const pub=pubOnly(await C.exportKey('jwk',kp.publicKey)), pk=await C.exportKey('pkcs8',kp.privateKey);
    const w=await sb.rpc('set_my_keys',{pub,box:await lockPriv(pk,pw)}); if(w.error) return null;
    return saveId(await C.importKey('pkcs8',pk,ECDH,false,['deriveKey']),pub); }
  // after the password was typed: open this person's key pair on this device, or make one
  async function setup(pw){ if(!sb||!session) return false;
    const r=await sb.rpc('my_keys'); if(r.error) return false;                        // privacy.sql not run yet
    const k=r.data||{}, have=await identity();
    if(k.pub&&have&&have.fpr===await fpr(k.pub)) return true;
    if(k.pub&&k.box&&pw){ try{ await saveId(await openPriv(k.box,pw),k.pub); await shareAll(); return true; }catch(e){} }   // fails only if the password changed elsewhere
    if(!pw) return false;
    if(!(await newPair(pw))) return false; Object.keys(shared).forEach(c=>delete shared[c]); await shareAll(); return true; }
  // the password changed: make a new key pair and re-lock this device's family keys for it
  async function rotate(pw){ if(!sb||!session) return; const r=await sb.rpc('my_keys'); if(r.error) return;
    const me=await newPair(pw); if(!me) return;
    for(const k of kids){ const raw=await iget('fk.'+k.id); if(raw) await sb.rpc('put_child_key',{cid:k.id,uid:session.user.id,box:await wrap(raw,me.pub)}); } }
  async function wrap(raw,pubJwk){ const pub=await C.importKey('jwk',{...pubOnly(pubJwk),ext:true},ECDH,false,[]);
    const e=await C.generateKey(ECDH,true,['deriveKey']), iv=rnd(12);
    const k=await C.deriveKey({name:'ECDH',public:pub},e.privateKey,{name:'AES-GCM',length:256},false,['encrypt']);
    return {v:1,e:pubOnly(await C.exportKey('jwk',e.publicKey)),i:b64(iv),c:b64(await C.encrypt({name:'AES-GCM',iv},k,raw)),for:await fpr(pubJwk)}; }
  async function unwrap(box,priv){ const ep=await C.importKey('jwk',{...box.e,ext:true},ECDH,false,[]);
    const k=await C.deriveKey({name:'ECDH',public:ep},priv,{name:'AES-GCM',length:256},false,['decrypt']);
    return new Uint8Array(await C.decrypt({name:'AES-GCM',iv:unb64(box.i)},k,unb64(box.c))); }
  // ---- the family key ----
  const aes=raw=>C.importKey('raw',raw,'AES-GCM',false,['encrypt','decrypt']);
  async function encB(raw,bytes){ const iv=rnd(12); return cat(iv,new Uint8Array(await C.encrypt({name:'AES-GCM',iv},await aes(raw),bytes))); }
  async function decB(raw,buf){ const a=new Uint8Array(buf); return new Uint8Array(await C.decrypt({name:'AES-GCM',iv:a.subarray(0,12)},await aes(raw),a.subarray(12))); }
  const CHECK='khuluma-family-key';
  const makeCheck=async raw=>'k1:'+b64(await encB(raw,te.encode(CHECK)));
  const okCheck=async(raw,chk)=>{ try{ return td.decode(await decB(raw,unb64(chk.slice(3))))===CHECK; }catch(e){ return false; } };
  // privacy facts for a child: null when privacy.sql has not been run (then nothing is scrambled)
  async function info(cid,fresh){ if(!cid) return null; const c=inf[cid]; if(c&&!fresh&&Date.now()-c.t<60000) return c.v;
    if(!sb||!session||!online) return c?c.v:LS.get('khuluma.priv.'+cid,null);
    try{ const r=await sb.rpc('child_privacy',{cid}); const v=r.error?null:r.data; inf[cid]={v,t:Date.now()}; LS.set('khuluma.priv.'+cid,v); return v; }catch(e){ return c?c.v:null; } }
  async function key(cid,create){ if(!cid) return null; if(fk[cid]) return fk[cid];
    const i=await info(cid); if(!i) return null;
    let raw=await iget('fk.'+cid);
    if(raw&&i.key_check&&!(await okCheck(raw,i.key_check))) raw=null;              // a new family code was started
    if(!raw&&i.key_check&&sb&&session&&online){ const me=await identity();
      if(me){ const r=await sb.from('child_keys').select('box').eq('child_id',cid).eq('user_id',session.user.id).maybeSingle();
        const b=r.data&&r.data.box; if(b&&b.for===me.fpr){ try{ const x=await unwrap(b,me.priv); if(await okCheck(x,i.key_check)) raw=x; }catch(e){} } } }
    if(!raw&&!i.key_check&&create&&sb&&session&&online){ const x=rnd(16), chk=await makeCheck(x);
      const s=await sb.rpc('set_key_check',{cid,chk}); if(s.error) return null;
      if(s.data){ raw=x; i.key_check=chk; LS.set('khuluma.priv.'+cid,i); } else { delete inf[cid]; return key(cid,false); } }
    if(!raw) return null;
    await iput('fk.'+cid,raw); fk[cid]=raw; if(!shared[cid]){ shared[cid]=1; shareTeam(cid).catch(()=>{}); }
    return raw; }
  // give every team member who has a key pair their own copy of the family key
  async function shareTeam(cid){ const raw=fk[cid]; if(!raw||!sb||!session) return; const t=await sb.rpc('team_keys',{cid}); if(t.error) return;
    for(const m of t.data||[]){ if(!m.pub_key) continue; if(m.box_for===await fpr(m.pub_key)) continue;
      await sb.rpc('put_child_key',{cid,uid:m.user_id,box:await wrap(raw,m.pub_key)}); } }
  async function shareAll(){ for(const k of kids){ delete fk[k.id]; delete shared[k.id]; await key(k.id,false).catch(()=>null); } }
  // ---- what the rest of the app uses ----
  class Locked extends Error{ constructor(){ super('locked'); this.locked=true; } }
  async function seal(cid,obj){ const i=await info(cid); if(!i) return undefined;     // privacy.sql not run: store as before
    const raw=await key(cid,true); if(!raw) throw new Locked();
    return 'k1:'+b64(await encB(raw,te.encode(JSON.stringify(obj)))); }
  async function open(cid,s){ const raw=await key(cid,false); if(!raw) return null;
    try{ return JSON.parse(td.decode(await decB(raw,unb64(String(s).slice(3))))); }catch(e){ return null; } }
  const MAGIC=te.encode('KHE1');
  const isSealed=a=>a.length>4&&MAGIC.every((b,i)=>a[i]===b);
  async function sealBlob(cid,blob){ const raw=await key(cid,true); if(!raw) return null;
    const t=te.encode(blob.type||''), body=cat(new Uint8Array([t.length]),t,new Uint8Array(await blob.arrayBuffer()));
    return new Blob([cat(MAGIC,await encB(raw,body))],{type:'application/octet-stream'}); }
  async function openBlob(cid,blob){ const a=new Uint8Array(await blob.arrayBuffer()); if(!isSealed(a)) return blob;
    const raw=await key(cid,false); if(!raw) return null;
    try{ const b=await decB(raw,a.subarray(4)), n=b[0]; return new Blob([b.subarray(1+n)],{type:td.decode(b.subarray(1,1+n))}); }catch(e){ return null; } }
  // family code: the family key written as 26 letters and digits (Crockford base32), in groups of four
  const AL='0123456789ABCDEFGHJKMNPQRSTVWXYZ';
  function toCode(raw){ let bits='',out=''; raw.forEach(b=>bits+=b.toString(2).padStart(8,'0')); bits=bits.padEnd(130,'0');
    for(let i=0;i<130;i+=5) out+=AL[parseInt(bits.slice(i,i+5),2)]; return out.match(/.{1,4}/g).join('-'); }
  function fromCode(s){ s=String(s).toUpperCase().replace(/[^0-9A-Z]/g,'').replace(/O/g,'0').replace(/[IL]/g,'1'); if(s.length!==26) return null;
    let bits=''; for(const ch of s){ const v=AL.indexOf(ch); if(v<0) return null; bits+=v.toString(2).padStart(5,'0'); }
    const raw=new Uint8Array(16); for(let i=0;i<16;i++) raw[i]=parseInt(bits.slice(i*8,i*8+8),2); return raw; }
  async function useCode(cid,code){ const raw=fromCode(code), i=await info(cid,true); if(!raw||!i||!i.key_check||!(await okCheck(raw,i.key_check))) return false;
    await iput('fk.'+cid,raw); fk[cid]=raw; delete shared[cid]; shareTeam(cid).catch(()=>{}); return true; }
  async function code(cid){ const raw=await key(cid,false); return raw?toCode(raw):''; }
  async function resetKey(cid){ const x=rnd(16), chk=await makeCheck(x); const r=await sb.rpc('reset_child_key',{cid,chk}); if(r.error) throw r.error;
    await iput('fk.'+cid,x); fk[cid]=x; delete inf[cid]; delete shared[cid]; await shareTeam(cid); return toCode(x); }
  async function forget(){ for(const k of Object.keys(mem)) delete mem[k]; Object.keys(fk).forEach(k=>delete fk[k]); Object.keys(idc).forEach(k=>delete idc[k]);
    await D().then(d=>{ if(d){ d.close(); } }); dbp=null; try{ indexedDB.deleteDatabase('khuluma-vault'); }catch(e){} }
  return {setup,rotate,info,key,seal,open,sealBlob,openBlob,code,useCode,resetKey,forget,identity,shareAll,locked:0,Locked};
})();
window.khulumaVault={ note(el){ el=typeof el==='string'?$(el):el; if(!el||!V.locked) return;
  const d=document.createElement('div'); d.className='card vault-note'; d.innerHTML=`<p class="note-text" style="margin:0">🔒 ${V.locked} private note${V.locked===1?' is':'s are'} locked on this device. <button class="linkbtn" data-vunlock>Unlock private notes</button></p>`;
  el.prepend(d); d.querySelector('[data-vunlock]').onclick=()=>{ A.closeAll&&A.closeAll(); showAuth('unlock'); }; } };
// notes saved before the privacy update are scrambled in place the first time someone with the family key opens them
async function sealOld(cid,rows){ if(!rows.length) return; try{ if(!(await V.info(cid))||!(await V.key(cid,true))) return;
  for(const [kind,rid,obj] of rows){ const sealed=await V.seal(cid,obj); if(sealed) await sb.rpc('seal_old',{kind,rid,sealed}); } }catch(e){} }
const sealRow=async(cid,obj)=>{ try{ return await V.seal(cid,obj); }catch(e){ if(e&&e.locked){ toast('Saved on this device only. Unlock private notes to share it with the team.'); return null; } throw e; } };

// ---------- Khuluma Assess: results per child (cloud when signed in, this device otherwise) ----------
window.khulumaAssess={
  async load(){ const k=kid(), key='khuluma.assess.'+((k&&k.id)||'local'), local=LS.get(key,[]);
    if(!sb||!session||!k||!k.id) return local;
    try{ const r=await sb.from('assessments').select('id,domain,data,created_at,author_name').eq('child_id',k.id).order('created_at',{ascending:false}).limit(200);
      if(r.error) return local; V.locked=0; const out=[];
      const old=[];
      for(const x of r.data||[]){ if(x.data&&x.data.enc){ const d=await V.open(k.id,x.data.enc); if(!d){ V.locked++; continue; } x.data=d; } else old.push(['assessment',x.id,x.data]); out.push(x); }
      sealOld(k.id,old);
      return out.concat(local.filter(x=>x.pending)); }catch(e){ return local; } },
  async save(domain,data){ const k=kid(), key='khuluma.assess.'+((k&&k.id)||'local');
    const rec={id:'l'+Date.now(),domain,data,created_at:new Date().toISOString(),author_name:(profile&&profile.full_name)||''};
    if(sb&&session&&k&&k.id){ try{ const sealed=await sealRow(k.id,data); if(sealed===null) throw 0;
        const r=await sb.from('assessments').insert({child_id:k.id,domain,data:sealed?{enc:sealed}:data,author_name:rec.author_name}).select('id').single(); if(!r.error){ rec.id=r.data.id; return rec; }
        if(/relation|does not exist/i.test(r.error.message)) toast('Saved on this device. Ask the admin to run assess.sql so results reach the team.'); else toast(r.error.message); }catch(e){} rec.pending=true; }
    const list=LS.get(key,[]); list.unshift(rec); LS.set(key,list.slice(0,100)); return rec; },
  async remove(id){ const k=kid(), key='khuluma.assess.'+((k&&k.id)||'local');
    if(String(id)[0]==='l'){ LS.set(key,LS.get(key,[]).filter(x=>x.id!==id)); return true; }
    if(!sb) return false; const r=await sb.from('assessments').delete().eq('id',id); return !r.error; },
  who(){ return {name:(kid()||{}).name||'', therapist:!!(profile&&profile.role==='therapist'), signedIn:!!session}; }
};

// ---------- Khuluma Clinical: goals and observations (cloud when signed in, this device otherwise) ----------
window.khulumaGoals=(()=>{
  const key=()=>'khuluma.goals.'+((kid()||{}).id||'local');
  const local=()=>LS.get(key(),{goals:[],obs:[]}), setLocal=d=>LS.set(key(),d);
  const cloudOK=()=>sb&&session&&kid()&&kid().id;
  const me=()=>({author_name:(profile&&profile.full_name)||'',author_role:(kid()||{}).role||(profile&&profile.role)||''});
  const fail=e=>{ if(e&&/relation|does not exist/i.test(e.message)) toast('Saved on this device. Ask the admin to run goals.sql so the team sees it.'); else if(e) toast(e.message); };
  return {
    async load(){ if(!cloudOK()) return local();
      try{ const g=await sb.from('goals').select('*').eq('child_id',kid().id).order('created_at',{ascending:false});
        const o=await sb.from('observations').select('*').eq('child_id',kid().id).order('observed_on',{ascending:false}).limit(1000);
        if(g.error||o.error){ fail(g.error||o.error); return local(); }
        V.locked=0; const cid=kid().id, goals=[], obs=[];
        const old=[];
        for(const x of g.data||[]){ if(x.enc){ const d=await V.open(cid,x.enc); if(!d){ V.locked++; continue; } Object.assign(x,d); } else old.push(['goal',x.id,{title:x.title,area:x.area,words:x.words,context:x.context,criterion:x.criterion,baseline:x.baseline}]); goals.push(x); }
        for(const x of o.data||[]){ if(x.enc){ const d=await V.open(cid,x.enc); if(!d){ V.locked++; continue; } Object.assign(x,d); } else old.push(['observation',x.id,{place:x.place,note:x.note}]); obs.push(x); }
        sealOld(cid,old);
        return {goals,obs,cloud:true}; }catch(e){ return local(); } },
    async saveGoal(g){ const row={title:g.title,area:g.area,words:g.words||[],context:g.context||'',criterion:g.criterion||'',baseline:g.baseline||'',status:g.status||'active'};
      if(cloudOK()){ const sealed=await sealRow(kid().id,{title:row.title,area:row.area,words:row.words,context:row.context,criterion:row.criterion,baseline:row.baseline});
        if(sealed!==null){ const put=sealed?{title:'🔒',area:null,words:[],context:'',criterion:'',baseline:'',status:row.status,enc:sealed}:row;
          const r=g.id&&String(g.id)[0]!=='l'?await sb.from('goals').update({...put,updated_at:new Date().toISOString()}).eq('id',g.id):await sb.from('goals').insert({...put,child_id:kid().id,author_name:me().author_name});
          if(!r.error) return true; fail(r.error); } }
      const d=local(); if(g.id){ const i=d.goals.findIndex(x=>x.id===g.id); if(i>=0) d.goals[i]={...d.goals[i],...row}; } else d.goals.unshift({...row,id:'l'+Date.now(),created_at:new Date().toISOString(),author_name:me().author_name}); setLocal(d); return true; },
    async removeGoal(id){ if(cloudOK()&&String(id)[0]!=='l'){ const r=await sb.from('goals').delete().eq('id',id); return !r.error; } const d=local(); d.goals=d.goals.filter(x=>x.id!==id); d.obs=d.obs.filter(x=>x.goal_id!==id); setLocal(d); return true; },
    async addObs(o){ const row={goal_id:o.goal_id,level:o.level,place:o.place||'',note:o.note||'',observed_on:o.observed_on||new Date().toISOString().slice(0,10),...me()};
      if(cloudOK()&&String(o.goal_id)[0]!=='l'){ const sealed=await sealRow(kid().id,{place:row.place,note:row.note});
        if(sealed!==null){ const r=await sb.from('observations').insert({...row,...(sealed?{place:'',note:'',enc:sealed}:{}),child_id:kid().id}); if(!r.error) return true; fail(r.error); } }
      const d=local(); d.obs.unshift({...row,id:'l'+Date.now(),created_at:new Date().toISOString()}); setLocal(d); return true; },
    async removeObs(id){ if(cloudOK()&&String(id)[0]!=='l'){ const r=await sb.from('observations').delete().eq('id',id); return !r.error; } const d=local(); d.obs=d.obs.filter(x=>x.id!==id); setLocal(d); return true; },
    who(){ const k=kid()||{}; return {name:k.name||'',role:k.role||'',therapist:!session||!!(profile&&profile.role==='therapist'&&k.role!=='parent'),signedIn:!!session}; }
  };
})();

// ---------- Khuluma Connect: schools, practices and other organisations ----------
let orgs=[];
async function loadOrgs(){ if(!sb||!session) return; try{ const r=await sb.rpc('my_orgs'); orgs=r.error?null:(r.data||[]); }catch(e){ orgs=null; } }
const orgCovered=cid=>(orgs||[]).some(o=>o.covered_until&&o.covered_until>=new Date().toISOString().slice(0,10)&&(o.child_ids||[]).includes(cid));
function orgParam(){ try{ const u=new URL(location.href), v=u.searchParams.get('org'); if(!v) return; LS.set('khuluma.cloud.orgcode',v); u.searchParams.delete('org'); history.replaceState(null,'',u.pathname+u.search+u.hash); }catch(e){} }
orgParam();
async function joinPendingOrg(){ const code=LS.get('khuluma.cloud.orgcode',''); if(!code||!session) return; LS.del('khuluma.cloud.orgcode');
  const r=await sb.rpc('org_join',{jcode:code,jtitle:''}); if(r.error) toast(r.error.message); else { await loadOrgs(); toast('You joined your organisation. Your administrator will add you to children’s boards.'); } }
async function renderOrgs(){ const box=$('#orgBox'); if(!box) return;
  if(orgs===null){ box.innerHTML=''; return; }                                   // orgs.sql not run yet
  const today=new Date().toISOString().slice(0,10);
  let h=(orgs||[]).map(o=>{ const adm=o.role==='admin', cov=o.covered_until&&o.covered_until>=today;
    let x=`<div class="card org-card" data-org="${o.id}"><p class="eyebrow">${esc(({school:'School',practice:'Practice',ngo:'NGO',sponsor:'Sponsor',other:'Organisation'})[o.kind]||'Organisation')}</p><h2>${esc(o.name)}</h2>
      <p class="note-text" style="margin:0 0 10px">You are ${adm?'the administrator':esc((o.title||'staff').toLowerCase())}. ${cov?`Khuluma licence active until ${fmtD(o.covered_until)} for the children in ${esc(o.name)}.`:'No organisation licence yet: Khuluma sets this up after your agreement.'}</p>`;
    if(!adm){ x+=`<p class="note-text" style="margin:0">${(o.child_ids||[]).length?`You are on ${(o.child_ids||[]).length} child${(o.child_ids||[]).length>1?'ren':''}’s board${(o.child_ids||[]).length>1?'s':''}: open them under “Your children”.`:'Your administrator will add you to children’s boards.'}</p></div>`; return x; }
    const staff=o.members||[], kidsIn=o.children||[], myKids=kids.filter(k=>!kidsIn.some(c=>c.child_id===k.id));
    x+=`<h3>Staff (${staff.length})</h3><div class="slist" style="margin-top:0">${staff.map(m=>`<div class="kid"><span class="who"><b>${esc(m.name||m.email)}</b><span class="note-text" style="margin:0">${esc(m.title||(m.role==='admin'?'Administrator':'Staff'))}${m.therapist?' · approved therapist':''} · ${esc(m.email||'')}</span></span>${m.user_id!==session.user.id?`<span class="acts"><button class="linkbtn" data-orgrm="${m.user_id}">Remove</button></span>`:''}</div>`).join('')}</div>
      <div class="btns" style="margin:8px 0 14px"><button class="btn" data-orgcode="staff">Invite staff</button><button class="btn" data-orgcode="admin">Invite another administrator</button></div><div class="org-code" hidden></div>
      <h3>Children (${kidsIn.length})</h3>${kidsIn.length?`<div class="slist" style="margin-top:0">${kidsIn.map(c=>`<div class="kid org-kid"><span class="who"><b>${esc(c.name)}</b><span class="note-text" style="margin:0">${c.classroom?esc(c.classroom)+' · ':''}${['active','lifetime'].includes(c.licence)?'licence active':'no licence'}</span>
        <span class="org-staff">${(c.staff||[]).map(s=>{ const m=staff.find(z=>z.user_id===s.user_id); return m?`<span class="gl-chip">${esc(m.name||m.email)} · ${esc(roleName(s.role))}${['teacher','therapist'].includes(s.role)?` <button class="linkbtn" data-orgun="${c.child_id}|${s.user_id}" aria-label="Remove">×</button>`:''}</span>`:''; }).join(' ')}</span></span>
        <span class="acts org-assign"><select data-orgwho="${c.child_id}"><option value="">Add staff…</option>${staff.filter(m=>!(c.staff||[]).some(s=>s.user_id===m.user_id)).map(m=>`<option value="${m.user_id}" data-ther="${m.therapist?1:0}">${esc(m.name||m.email)}</option>`).join('')}</select><select data-orgas="${c.child_id}"><option value="teacher">as teacher</option><option value="therapist">as therapist</option></select><button class="btn" data-orgadd="${c.child_id}">Add</button><button class="linkbtn" data-orgkidrm="${c.child_id}">Remove child</button></span></div>`).join('')}</div>`:'<p class="note-text">No children yet.</p>'}
      ${myKids.length?`<div class="org-addkid"><b>Add a child to ${esc(o.name)}</b><div class="btns"><select data-orgkid>${myKids.map(k=>`<option value="${k.id}">${esc(k.name)}</option>`).join('')}</select><input class="txt" data-orgroom placeholder="Class or group (optional)" maxlength="60" style="flex:1;min-width:160px"><button class="btn primary" data-orgkidadd>Add</button></div><p class="note-text">Only children whose board you are already on can be added. Families keep their own account; the school only sees names, classes and staff, not the boards.</p></div>`:''}</div>`;
    return x; }).join('');
  h+=`<div class="card"><h2>School or practice</h2><p class="note-text" style="margin:0 0 10px">${(orgs||[]).length?'Join another organisation, or create one.':'Work at a school, practice or NGO? Join it with the code from your administrator, or create it if you are the administrator.'}</p>
    <div class="btns"><input class="txt" id="orgJoinCode" placeholder="Code, e.g. 7F3A9C21" maxlength="12" style="width:170px"><input class="txt" id="orgJoinTitle" placeholder="Your role, e.g. Teacher" maxlength="40" style="width:190px"><button class="btn" id="orgJoin">Join</button></div>
    <div class="btns" style="margin-top:10px"><input class="txt" id="orgNewName" placeholder="Organisation name" maxlength="120" style="flex:1;min-width:200px"><select id="orgNewKind" style="width:auto"><option value="school">School</option><option value="practice">Therapy practice</option><option value="ngo">NGO</option><option value="sponsor">Sponsor</option><option value="other">Other</option></select><button class="btn" id="orgCreate">Create</button></div></div>`;
  box.innerHTML=h;
  const err=r=>{ if(r.error){ toast(r.error.message); return true; } return false; }, again=async()=>{ await loadOrgs(); renderOrgs(); };
  $('#orgJoin').onclick=async()=>{ const c=$('#orgJoinCode').value.trim(); if(!c) return toast('Type the code first'); if(!err(await sb.rpc('org_join',{jcode:c,jtitle:$('#orgJoinTitle').value.trim()}))){ toast('Joined'); again(); } };
  $('#orgCreate').onclick=async()=>{ const n=$('#orgNewName').value.trim(); if(n.length<2) return toast('Type the organisation’s name'); if(!err(await sb.rpc('org_create',{oname:n,okind:$('#orgNewKind').value}))){ toast('Organisation created'); again(); } };
  box.querySelectorAll('[data-orgcode]').forEach(b=>b.onclick=async()=>{ const card=b.closest('[data-org]'), oid=card.dataset.org, r=await sb.rpc('org_code',{oid,crole:b.dataset.orgcode}); if(err(r)) return;
    const link=location.origin+'/app/?org='+r.data, out=card.querySelector('.org-code'); out.hidden=false;
    out.innerHTML=`<p><b>Code: ${esc(r.data)}</b> (valid for 14 days) · ${b.dataset.orgcode==='admin'?'administrator':'staff'}</p><p class="note-text">Send this link: <span class="mono">${esc(link)}</span> <button class="linkbtn" data-copy="${esc(link)}">Copy</button></p>`;
    out.querySelector('[data-copy]').onclick=async e=>{ try{ await navigator.clipboard.writeText(e.target.dataset.copy); toast('Link copied'); }catch(x){} }; });
  box.querySelectorAll('[data-orgrm]').forEach(b=>{ let armed=0; b.onclick=async()=>{ if(Date.now()-armed>3000){ armed=Date.now(); b.textContent='Tap again to remove'; return; } if(!err(await sb.rpc('org_remove_member',{oid:b.closest('[data-org]').dataset.org,uid:b.dataset.orgrm}))) again(); }; });
  box.querySelectorAll('[data-orgadd]').forEach(b=>b.onclick=async()=>{ const cid=b.dataset.orgadd, card=b.closest('[data-org]'), uid=card.querySelector(`[data-orgwho="${cid}"]`).value, ar=card.querySelector(`[data-orgas="${cid}"]`).value;
    if(!uid) return toast('Choose a staff member'); if(!err(await sb.rpc('org_assign',{oid:card.dataset.org,cid,uid,arole:ar}))){ toast('Added to the board'); again(); } });
  box.querySelectorAll('[data-orgun]').forEach(b=>b.onclick=async()=>{ const [cid,uid]=b.dataset.orgun.split('|'); if(!err(await sb.rpc('org_unassign',{oid:b.closest('[data-org]').dataset.org,cid,uid}))) again(); });
  box.querySelectorAll('[data-orgkidrm]').forEach(b=>{ let armed=0; b.onclick=async()=>{ if(Date.now()-armed>3000){ armed=Date.now(); b.textContent='Tap again: remove from the organisation'; return; } if(!err(await sb.rpc('org_remove_child',{oid:b.closest('[data-org]').dataset.org,cid:b.dataset.orgkidrm}))) again(); }; });
  box.querySelectorAll('[data-orgkidadd]').forEach(b=>b.onclick=async()=>{ const card=b.closest('[data-org]'); if(!err(await sb.rpc('org_add_child',{oid:card.dataset.org,cid:card.querySelector('[data-orgkid]').value,room:card.querySelector('[data-orgroom]').value.trim()}))){ toast('Child added'); await loadMe(); again(); } }); }
async function goHours(pack){ try{ toast('Opening the secure Paystack payment page…'); const r=await payCall('hours',{pack_id:pack}); location.href=r.url; }catch(e){ toast(e.message); } }
function legacySession(k){                        // before therapist_hours.sql is run: 60-minute sessions
  const key='khuluma.cloud.sess.'+k.id; sessEnd=LS.get(key,0);
  if(!sessEnd||sessEnd<Date.now()-6*3600000){ sessEnd=Date.now()+SESSION_MIN*60000; LS.set(key,sessEnd); }
  const tick=()=>{ const left=Math.ceil((sessEnd-Date.now())/60000);
    if(left<=0){ clearInterval(sessT); A.setLock(true);
      A.setBanner(`Therapist session with ${esc(k.name)} has ended <button id="pbNew">Start a new session</button>`);
      $('#pbNew').onclick=()=>{ LS.set(key,Date.now()+SESSION_MIN*60000); applyAccess(); }; return; }
    A.setBanner(`Therapist session · ${esc(k.name)} · ${left} min left`); };
  tick(); sessT=setInterval(tick,30000); }
function applyAccess(){
  clearInterval(sessT); A.setBanner(''); window.khulumaChildName=(kid()||{}).name||''; window.khulumaChildId=(kid()||{}).id||''; window.khulumaMe=()=>(profile&&profile.full_name)||''; loadPhotoLimit();
  const k0=kid(); if(!acct){ A.setLock(false); return; }
  const k=k0||(profile&&profile.role==='therapist'&&session?{id:null,name:'practice board'}:null);   // a therapist without a child still uses her daily time
  if(!k){ A.setLock(false); return; }
  if(k0&&isTher()&&orgCovered(k0.id)){ A.setLock(false); A.setBanner(''); return; }   // school/practice licence: staff don't use their own hours
  if(isTher()||!k0){                                   // therapists: free hours each day (counted on the server), then bought hours
    A.setLock(false);
    if(hoursOn===false) return k.id?legacySession(k):undefined;
    const run=async()=>{ if(document.hidden) return; const h=await therTick(k); if(((kid()||{}).id||null)!==k.id) return;
      if(h==='missing'){ hoursOn=false; clearInterval(sessT); return k.id?legacySession(k):undefined; }
      if(!h) return;                                // offline: keep going, counted again when back online
      hoursOn=true; hrs=h;
      if(!h.ok){ A.setLock(true); $('#planBar').classList.add('warn');
        A.setBanner(`Your free therapist time for today (${fmtMin(h.free_min)}) is used up. It starts again at midnight <button id="pbHrs">Buy hours</button>`);
        $('#pbHrs').onclick=()=>showAuth('hours'); return; }
      A.setLock(false); $('#planBar').classList.remove('warn');
      A.setBanner(`Therapist ${k.id?'session · '+esc(k.name):'practice board'} · ${h.left_min?fmtMin(h.left_min):"under 5 min"} left today${h.left_min<=30?' <button id="pbHrs">Buy hours</button>':''}`);
      if($('#pbHrs')) $('#pbHrs').onclick=()=>showAuth('hours'); };
    run(); sessT=setInterval(run,300000); return; }
  const l=k.licence||{state:'none'};
  if(stillOpen(l)){ A.setLock(false);
    A.setBanner(`Subscription cancelled: no more payments. ${esc(k.name)}’s full board stays open until ${fmtD(l.ends)} <button id="pbSub">Restart</button>`);
    $('#pbSub').onclick=()=>showAuth('subscribe'); return; }
  if(l.state==='trial'&&PAY&&!l.card){ A.setLock(false); const d=daysTo(l.ends);
    A.setBanner(`Free trial: ${d} day${d===1?'':'s'} left. Add your card so ${esc(k.name)}’s board keeps working <button id="pbSub">Add card</button>`);
    $('#pbSub').onclick=()=>goPay(k.id,l.plan||'family_month','trial'); return; }
  if(l.state==='trial'){ A.setLock(false); const d=daysTo(l.ends);
    A.setBanner(`Free trial: ${d} day${d===1?'':'s'} left, then ${esc(pName(l.plan||'family_month'))} <button id="pbSub">Change plan</button>`); $('#pbSub').onclick=()=>showAuth('subscribe'); return; }
  if(l.state==='active'||l.state==='lifetime'){ A.setLock(false); return; }
  if(l.state==='grace'){ A.setLock(false);
    A.setBanner(`${esc(k.name)}’s subscription has ended <button id="pbSub">Renew</button>`); $('#planBar').classList.add('warn'); $('#pbSub').onclick=()=>showAuth('subscribe'); return; }
  A.setLock(true); $('#planBar').classList.add('warn');
  A.setBanner(`${l.state==='none'?'Start a free trial or choose a plan':'The subscription has ended'} to open ${esc(k.name)}’s full board <button id="pbSub">${l.state==='none'?'Start':'Renew'}</button>`);
  $('#pbSub').onclick=()=>showAuth('subscribe');
}
const stillOpen=l=>!!(l&&l.cancelled&&l.ends&&new Date(l.ends)>new Date());
async function refreshAccess(){ if(!sb||!session||!online) return applyAccess(); await loadMe(); applyAccess(); }

function setChild(id){ childId=id||''; if(childId) LS.set('khuluma.cloud.child',childId); else LS.del('khuluma.cloud.child'); st=loadSt(childId); }

async function openChild(id,{replace=false,copyLocal=false}={}){
  if(childId&&childId!==id) await push();
  setChild(id); A.setRole(uiRole());
  if(copyLocal){ st.dirty={board:true}; st.version=-1; saveSt(); await push(); }
  await pull(true);
  hideAuth(); renderAccount(); applyAccess();
  const kk=kid(); if(kk&&acct&&kk.role==='parent'&&(kk.licence||{}).state==='none'){ showAuth('subscribe'); return; }
  const k=kid(); if(k&&!replace) toast('Showing '+k.name+'’s board');
}

// ---------- sync ----------
function mediaKeys(d){ const s=new Set();
  Object.values(d.ov||{}).forEach(o=>{ o.img&&s.add(o.img); Object.values(o.audioL||{}).forEach(a=>a&&s.add(a)); });
  (d.custom||[]).forEach(c=>{ c.img&&s.add(c.img); Object.values(c.audioL||{}).forEach(a=>a&&s.add(a)); });
  (d.scenes||[]).forEach(x=>{ x.img&&s.add(x.img); }); return [...s]; }

// photos and recordings leave the device only when a parent switched sharing on, and then scrambled with the family key.
// Older children (share_media not set yet) keep sharing as before until a parent chooses.
async function mediaShared(cid){ const i=await V.info(cid||childId); return !i?true:i.share_media!==false; }
async function uploadMedia(){
  if(!(await mediaShared())) return; const i=await V.info(childId);
  for(const k of A.usedMedia()){ if(st.up[k]) continue; const blob=await A.idb.get(k); if(!blob) continue;
    let body=blob; if(i){ body=await V.sealBlob(childId,blob); if(!body){ setSync('Photos wait until private notes are unlocked on this device'); return; } }
    const r=await sb.storage.from('media').upload(childId+'/'+k,body,{upsert:true,contentType:i?'application/octet-stream':(blob.type||(k.startsWith('aud-')?'audio/mp4':'image/jpeg'))});
    if(r.error&&!/exists|Duplicate/i.test(r.error.message||'')) throw r.error; st.up[k]=1; saveSt(); } }

async function downloadMedia(d){
  for(const k of mediaKeys(d)){ if(await A.idb.get(k)) { st.up[k]=1; continue; }
    const r=await sb.storage.from('media').download(childId+'/'+k); if(r.data){ const b=await V.openBlob(childId,r.data); if(b){ await A.idb.put(k,b); st.up[k]=1; } } }
  saveSt(); }
// a parent switched sharing off: remove the copies stored online (the device keeps its own)
async function removeOnlineMedia(cid){ const l=await sb.storage.from('media').list(cid,{limit:1000}); const f=(l.data||[]).map(x=>cid+'/'+x.name);
  for(let i=0;i<f.length;i+=100){ const r=await sb.storage.from('media').remove(f.slice(i,i+100)); if(r.error) throw r.error; }
  if(cid===childId){ st.up={}; saveSt(); } return f.length; }

async function push(){
  if(!sb||!session||!childId||pushing||!online) return;
  const want=st.dirty||{}; if(!want.board&&!want.log) return;
  pushing=true; const g=gen; setSync('Saving…');
  try{
    const d=A.getData(), patch={};
    if(want.board){ patch.custom=d.custom; if(isTher()){ const s=Object.assign({},d.settings); DEVICE_KEYS.forEach(k=>delete s[k]); patch.settings=s; patch.ov=d.ov; patch.scenes=d.scenes; } }
    if(want.log&&childDevice()) patch.log=d.log;
    await uploadMedia();
    if(Object.keys(patch).length){
      const r=await sb.from('boards').update(patch).eq('child_id',childId).select('version').maybeSingle();
      if(r.error) throw r.error; if(!r.data) throw new Error('no access');
      st.version=r.data.version; }
    if(g===gen) st.dirty={}; saveSt(); setSync('Saved '+new Date().toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'}));
  }catch(e){ setSync(online?'Could not save online yet: '+(e.message||e):'Offline: changes are kept and sync later'); }
  finally{ pushing=false; if(g!==gen){ clearTimeout(pushT); pushT=setTimeout(push,1500); } }
}

async function pull(force){
  if(!sb||!session||!childId||!online) return; lastPull=Date.now();
  if(st.dirty&&(st.dirty.board||st.dirty.log)) await push();
  const r=await sb.from('boards').select('*').eq('child_id',childId).maybeSingle();
  if(r.error){ setSync('Could not reach the server'); return; }
  if(!r.data){ await loadMe(); if(!kid()){ toast('This device no longer has access to that child’s board.'); setChild(''); A.setRole(''); renderAccount(); } return; }
  const b=r.data; if(!force&&b.version<=st.version) { setSync(syncMsg||'Up to date'); return; }
  if(st.dirty&&st.dirty.board&&!force) return;            // local changes still on their way up
  await downloadMedia(b);
  const cur=A.getData(), s=Object.assign({},b.settings||{}); DEVICE_KEYS.forEach(k=>{ if(cur.settings[k]!=null) s[k]=cur.settings[k]; });
  await A.setData({settings:s,custom:b.custom||[],ov:b.ov||{},scenes:b.scenes||[],log:b.log||{}},childDevice()&&st.version>=0);
  st.version=b.version; st.dirty={}; saveSt(); setSync('Up to date');
}

// ---------- sign-in screens ----------
function planLine(){ const ps=(acct&&acct.plans)||[{name:'Monthly',price_cents:14900,period:'month'},{name:'Yearly',price_cents:149000,period:'year'},{name:'Lifetime',price_cents:199900,period:'lifetime'}];
  return ps.map(p=>R$(p.price_cents)+(p.period==='month'?' a month':p.period==='year'?' a year':' once-off for life')).join(', or '); }
const DEF_PLANS=[{id:'family_month',name:'Monthly',price_cents:14900,period:'month'},{id:'family_year',name:'Yearly (2 months free)',price_cents:149000,period:'year'},{id:'family_life',name:'Lifetime (once-off)',price_cents:199900,period:'lifetime'}];
let pub=LS.get('khuluma.cloud.pub',null);   // plans and trial length, readable before signing in
async function loadPublic(){ try{ const r=await sb.rpc('public_info'); if(!r.error&&r.data){ pub=r.data; LS.set('khuluma.cloud.pub',pub); } }catch(e){} }
const trialDays=()=>(pub&&pub.trial_days)||(acct&&acct.trial_days)||7;
const plansNow=()=>(acct&&acct.plans&&acct.plans.length?acct.plans:pub&&pub.plans&&pub.plans.length?pub.plans:DEF_PLANS);
const perTxt=p=>p.period==='month'?'per month':p.period==='year'?'per year':'once-off';
const pName=id=>{ const p=plansNow().find(x=>x.id===id)||plansNow()[0]; return p.name.replace(/\s*\(.*\)/,'')+' '+R$(p.price_cents); };
function planCards(sel){ const m=plansNow().find(x=>x.period==='month');
  const save=p=>!m||p.period==='month'?'':p.period==='year'?`<span class="pill">Save ${R$(m.price_cents*12-p.price_cents)}</span>`:'<span class="pill">Pay once, use for life</span>';
  return `<div class="plans">${plansNow().map(p=>`<button class="plan" data-plan="${p.id}" aria-pressed="${p.id===sel}"><span>${esc(p.name)}</span><b>${R$(p.price_cents)}</b><span class="note-text" style="margin:0">${perTxt(p)}</span>${save(p)}</button>`).join('')}</div>
  <p class="note-text" style="margin:8px 0 0">Every plan includes all the words and up to ${(pub&&pub.photos&&pub.photos.free)||50} personal photos per child (fair use). Need more? ${(pub&&pub.photos&&pub.photos.plus)||200} photos for ${R$((pub&&pub.photos&&pub.photos.plus_cents)||34900)} once-off.</p>`; }
function showAuth(screen,opts){ $('#auth').hidden=false; window.khulumaAuthReady&&khulumaAuthReady(); document.documentElement.classList.add('auth-open'); renderAuth(screen,opts||{}); }
function hideAuth(){ $('#auth').hidden=true; window.khulumaAuthReady&&khulumaAuthReady(); document.documentElement.classList.remove('auth-open'); }
const brand=`<div class="brand"><span class="bubble-logo">K</span><b>Khuluma</b></div>`;
const surnameLike=n=>n.trim().split(/\s+/).length>1&&n.trim().split(/\s+/).every(w=>/^[A-ZÀ-Ý][a-zà-ÿ'’-]{2,}$/.test(w));   // “Lerato Mokoena”, not “Baby T”
const friendly=m=>{ m=String(m&&m.message||m||'');
  if(/Invalid login/i.test(m)) return 'That email or password is not right.';
  if(/not confirmed/i.test(m)) return 'Confirm your email first: open the link we emailed you, then sign in.';
  if(/already registered|already exists/i.test(m)) return 'There is already an account with this email. Sign in instead.';
  if(/Password should be/i.test(m)) return 'Use a password of at least 8 characters.';
  if(/rate limit/i.test(m)) return 'Too many sign-up emails have been sent in the last hour. Please try again a little later.';
  if(/Failed to fetch|NetworkError/i.test(m)) return 'No internet connection. Try again when you are online.';
  return m; };
const fld=(id,label,type='text',extra='')=>`<div class="fld"><label for="${id}">${label}</label><input id="${id}" type="${type}" ${extra}></div>`;
const val=id=>($('#'+id)||{}).value?.trim()||'';
function busy(btn,on,txt){ if(!btn) return; btn.disabled=on; if(on){ btn.dataset.t=btn.textContent; btn.textContent=txt||'Please wait…'; } else if(btn.dataset.t) btn.textContent=btn.dataset.t; }

async function renderAuth(screen,o={}){
  const body=$('#authBody'); const err='<p class="err" id="aErr" role="alert"></p>';
  const setErr=m=>{ $('#aErr').textContent=friendly(m); };
  if(screen==='welcome'){
    body.innerHTML=`${brand}<div class="card"><h1 style="font-size:1.4rem;margin:0 0 4px">Sign in</h1>
      <p class="note-text" style="margin:0">Therapists and parents sign in here. Parents: open the invite link your child’s therapist sent you.</p>
      ${fld('aEmail','Email','email','autocomplete="email" inputmode="email"')}${fld('aPass','Password','password','autocomplete="current-password"')}
      ${err}<div class="btns" style="margin-top:12px"><button class="btn primary" id="aGo">Sign in</button><button class="linkbtn" id="aForgot">Forgot password?</button></div></div>
      <div class="card"><h2>New to Khuluma?</h2>
        <div class="btns"><button class="btn primary" id="aParent">I’m a parent: start a free trial</button><button class="btn" id="aNew">I’m a therapist</button></div>
        <p class="note-text" style="margin:10px 0 0">Has your child’s therapist sent you an invite? Open the link in the invite instead.</p></div>`;
    $('#aGo').onclick=async e=>{ busy(e.target,true); const r=await sb.auth.signInWithPassword({email:val('aEmail'),password:$('#aPass').value}); busy(e.target,false);
      if(r.error) return setErr(r.error); session=r.data.session; localOnly=false; LS.del('khuluma.cloud.local'); await afterSignIn(); };
    $('#aPass').onkeydown=e=>{ if(e.key==='Enter') $('#aGo').click(); };
    $('#aForgot').onclick=async()=>{ const em=val('aEmail'); if(!em) return setErr('Type your email first.');
      const r=await sb.auth.resetPasswordForEmail(em,{redirectTo:SITE}); if(r.error) return setErr(r.error); setErr(''); $('#aErr').textContent='We emailed you a link to choose a new password.'; };
    $('#aNew').onclick=()=>renderAuth('signup');
    $('#aParent').onclick=()=>renderAuth('signupParent');
  }
  if(screen==='signup'){
    body.innerHTML=`${brand}<div class="card"><h1 style="font-size:1.4rem;margin:0 0 4px">Create a therapist account</h1>
      ${fld('aName','Your full name','text','autocomplete="name"')}
      <div class="fld"><label for="aProf">Profession</label><select id="aProf">${PROFESSIONS.map(p=>`<option>${p}</option>`).join('')}</select></div>
      ${fld('aHp','HPCSA registration number','text','placeholder="e.g. PT0000000" autocapitalize="characters"')}
      <p class="note-text" style="margin:6px 0 0">We check your number on the HPCSA register before your account is activated, usually within one working day.</p>
      ${fld('aEmail','Email','email','autocomplete="email" inputmode="email"')}${fld('aPass','Password (at least 8 characters)','password','autocomplete="new-password"')}
      ${err}<div class="btns" style="margin-top:12px"><button class="btn primary" id="aGo">Create account</button><button class="linkbtn" id="aBack">Back to sign in</button></div></div>`;
    $('#aBack').onclick=()=>renderAuth('welcome');
    $('#aGo').onclick=async e=>{ if(!val('aName')) return setErr('Type your name.'); if(!/^[A-Za-z]{2,4}\s?\d{4,8}$/.test(val('aHp'))) return setErr('Type your HPCSA registration number, for example PT0109797.'); if($('#aPass').value.length<8) return setErr('Use a password of at least 8 characters.');
      busy(e.target,true); const r=await sb.auth.signUp({email:val('aEmail'),password:$('#aPass').value,options:{emailRedirectTo:SITE,data:{full_name:val('aName'),role:'therapist',profession:$('#aProf').value,hpcsa:val('aHp')}}}); busy(e.target,false);
      if(r.error) return setErr(r.error);
      if(r.data.session){ session=r.data.session; LS.del('khuluma.cloud.local'); await afterSignIn(); }
      else renderAuth('checkEmail',{email:val('aEmail')}); };
  }
  if(screen==='signupParent'){
    const days=trialDays();
    const sel=o.plan||LS.get('khuluma.cloud.plan','family_month');
    body.innerHTML=`${brand}<div class="card"><h1 style="font-size:1.4rem;margin:0 0 4px">Start your ${days}-day free trial</h1>
      <p class="note-text" style="margin:0">Choose your plan. The first ${days} days are free; your plan starts after that. You can change or cancel before the trial ends.</p>
      ${planCards(sel)}
      <p class="note-text" style="margin:10px 0 0"><b>${days} days free, then ${esc(pName(sel))}${(plansNow().find(x=>x.id===sel)||{}).period==='lifetime'?' once-off':(plansNow().find(x=>x.id===sel)||{}).period==='year'?' a year':' a month'}.</b></p>
      ${fld('aName','Your first name (optional, shown to your child’s team)','text','autocomplete="given-name"')}${fld('aEmail','Email','email','autocomplete="email" inputmode="email"')}${fld('aPass','Password (at least 8 characters)','password','autocomplete="new-password"')}
      <p class="note-text" style="margin:6px 0 0">Your password also locks your child’s private notes, so only your team can read them. <a href="/privacy/" target="_blank" rel="noopener">Privacy notice</a></p>
      ${err}<div class="btns" style="margin-top:12px"><button class="btn primary" id="aGo">Create account</button><button class="linkbtn" id="aBack">Back</button></div></div>`;
    LS.set('khuluma.cloud.plan',sel);
    body.querySelectorAll('[data-plan]').forEach(b=>b.onclick=()=>{ const keep={n:val('aName'),e:val('aEmail'),p:$('#aPass').value}; renderAuth('signupParent',{plan:b.dataset.plan}).then(()=>{ $('#aName').value=keep.n; $('#aEmail').value=keep.e; $('#aPass').value=keep.p; }); });
    $('#aBack').onclick=()=>renderAuth('welcome');
    $('#aGo').onclick=async e=>{ if($('#aPass').value.length<8) return setErr('Use a password of at least 8 characters.');
      busy(e.target,true); const r=await sb.auth.signUp({email:val('aEmail'),password:$('#aPass').value,options:{emailRedirectTo:SITE,data:{full_name:val('aName'),role:'parent'}}}); busy(e.target,false);
      if(r.error) return setErr(r.error); LS.set('khuluma.cloud.newParent',true);
      if(r.data.session){ session=r.data.session; await afterSignIn(); } else renderAuth('checkEmail',{email:val('aEmail')}); };
  }
  if(screen==='addChild'){
    body.innerHTML=`${brand}<div class="card"><h1 style="font-size:1.4rem;margin:0 0 4px">Who will use Khuluma?</h1>
      <p class="note-text" style="margin:0">Use a first name or nickname only: no surname, birthday or ID number. Khuluma never needs them.</p>
      ${fld('aKid','Child’s first name or nickname','text','maxlength="24" autocomplete="off"')}
      <label class="chk"><input type="checkbox" id="aConsent"><span>I am this child’s parent or legal guardian. I agree that Khuluma may store the board and how it is used, to support my child’s communication. Photos and recordings stay on this device unless I choose to share them. <a href="/privacy/" target="_blank" rel="noopener">Privacy notice</a></span></label>
      ${err}<div class="btns" style="margin-top:12px"><button class="btn primary" id="aGo">Continue</button></div>
      <p class="note-text" style="margin:14px 0 0">Work at a school or practice? <button class="linkbtn" id="aOrg">Join it with your code instead</button></p></div>`;
    $('#aOrg').onclick=()=>{ hideAuth(); A.openSettings('account'); setTimeout(()=>{ const i=$('#orgJoinCode'); if(i){ i.scrollIntoView({block:'center'}); i.focus(); } },400); };
    $('#aGo').onclick=async e=>{ const n=val('aKid'); if(!n) return setErr('Type your child’s name.'); if(surnameLike(n)&&e.target.dataset.ok!=='1'){ e.target.dataset.ok='1'; return setErr('That looks like it includes a surname. Use a first name or nickname only, or tap Continue again to keep it.'); } if(!$('#aConsent').checked) return setErr('Please tick the consent box first.');
      busy(e.target,true); const r=await sb.from('children').insert({display_name:n}).select('id').single(); busy(e.target,false);
      if(r.error) return setErr(r.error); LS.del('khuluma.cloud.newParent'); LS.set('khuluma.cloud.childDevice',true);
      const plan=LS.get('khuluma.cloud.plan','family_month'), life=(plansNow().find(p=>p.id===plan)||{}).period==='lifetime';
      if(life&&PAY){ await loadMe(); await openChild(r.data.id,{replace:true,copyLocal:true}); return goPay(r.data.id,plan,'now'); }
      const tr=await sb.rpc('start_trial',{cid:r.data.id,plan:life?'family_month':plan});
      await loadMe(); await openChild(r.data.id,{replace:true,copyLocal:true});
      if(!tr.error){ if(PAY) return showAuth('card',{cid:r.data.id,plan}); toast('Your '+(trialDays())+'-day free trial has started.'); } };
  }
  if(screen==='subscribe'){
    await loadMe(); const k=kid(); if(!k||!acct){ hideAuth(); return; }
    const l=k.licence||{state:'none'}, canTrial=l.state==='none'&&!(acct.profile||{}).trial_used, days=trialDays();
    const sel=o.plan||l.plan||LS.get('khuluma.cloud.plan','family_month');
    const per=p=>p.period==='month'?'per month':p.period==='year'?'per year':'once-off';
    const save=p=>{ const m=(acct.plans||[]).find(x=>x.period==='month'); if(!m||p.period==='month') return '';
      return p.period==='year'?`<span class="pill">Save ${R$(m.price_cents*12-p.price_cents)}</span>`:'<span class="pill">Pay once, use for life</span>'; };
    body.innerHTML=`${brand}<div class="card"><h1 style="font-size:1.4rem;margin:0 0 4px">${esc(k.name)}’s Khuluma</h1>
      <p class="note-text" style="margin:0">${l.state==='trial'?`Free trial until ${fmtD(l.ends)}.`:l.state==='active'?`Paid until ${fmtD(l.ends)}.`:l.state==='lifetime'?'Lifetime plan: nothing more to pay.':l.state==='grace'?'The subscription has ended. Renew within a few days to keep the full board.':l.state==='expired'?'The subscription has ended. Only the emergency words are open until it is renewed.':'Choose how to start.'}</p>
      ${planCards(sel)}
      ${err}<div class="btns" style="margin-top:12px">${canTrial?`<button class="btn primary" id="aTrial">Start ${days}-day free trial, then ${esc(pName(sel))}</button><button class="btn" id="aPay">Pay now instead</button>`:
        l.state==='trial'&&l.renews?`<button class="btn" id="aPay">Pay now instead</button>`:
        l.state==='trial'?`<button class="btn primary" id="aKeep">${PAY?'Add card for '+esc(pName(sel)):'Keep '+esc(pName(sel))+' after the trial'}</button><button class="btn" id="aPay">Pay now</button>`:`<button class="btn primary" id="aPay">Continue with ${esc(pName(sel))}</button>`}<button class="linkbtn" id="aLater">Not now</button></div></div>`;
    body.querySelectorAll('[data-plan]').forEach(b=>b.onclick=()=>renderAuth('subscribe',{plan:b.dataset.plan}));
    $('#aLater').onclick=()=>{ hideAuth(); applyAccess(); };
    if($('#aKeep')) $('#aKeep').onclick=async e=>{ busy(e.target,true); const r=await sb.rpc('choose_plan',{cid:k.id,plan:sel}); busy(e.target,false);
      if(r.error) return setErr(r.error); if(PAY) return goPay(k.id,sel,'trial'); await refreshAccess(); hideAuth(); toast('Plan saved: '+pName(sel)+' after the trial'); };
    if($('#aTrial')) $('#aTrial').onclick=async e=>{ busy(e.target,true); const r=await sb.rpc('start_trial',{cid:k.id,plan:sel}); busy(e.target,false);
      if(r.error) return setErr(r.error); await refreshAccess(); hideAuth(); toast('Your free trial has started. Enjoy!'); };
    $('#aPay').onclick=()=>renderAuth('pay',{plan:sel});
  }
  if(screen==='card'){
    const k=kid(o.cid)||kid(), p=plansNow().find(x=>x.id===o.plan)||plansNow()[0], l=(k&&k.licence)||{};
    const who=esc(k?k.name:'your child'), TD=trialDays(), first=fmtD(l.ends)||'in '+TD+' days', every=p.period==='year'?'year':'month', nm=esc(p.name.replace(/\s*\(.*\)/,''));
    const lock='<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M12 2a5 5 0 0 0-5 5v3H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2h-1V7a5 5 0 0 0-5-5Zm-3 8V7a3 3 0 1 1 6 0v3H9Z"/></svg>';
    const tick='<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" d="m5 12.5 4.5 4.5L19 7.5"/></svg>';
    body.innerHTML=`${brand}<div class="card pay-card">
      <div class="pay-head"><span class="pay-ok">${tick}</span><div><p class="eyebrow">Free trial active</p><h1>${who}’s ${TD}-day trial has started</h1></div></div>
      <p class="pay-lead">Add a card now so ${who}’s board keeps working when the trial ends. You pay nothing today.</p>
      <div class="plan-sum"><div><b>${nm}</b><span>Khuluma for ${who}</span></div><div class="ps-price">${R$(p.price_cents)}<small>/${every}</small></div></div>
      <ol class="pay-steps">
        <li class="now"><span class="dot"></span><div><b>Today</b><span>Trial starts, full board unlocked</span></div><em>R0</em></li>
        <li><span class="dot"></span><div><b>${first}</b><span>First payment, then every ${every}</span></div><em>${R$(p.price_cents)}</em></li>
      </ol>
      <ul class="pay-assure">
        <li>${tick}<span>Cancel any time in Account. Cancel before ${first} and you pay nothing.</span></li>
        <li>${tick}<span>Paystack checks your card with R1 and refunds it straight away.</span></li>
      </ul>
      ${err}
      <button class="btn primary pay-go" id="aCard">${lock}<span>Add card securely</span></button>
      <button class="btn pay-later" id="aLater">Remind me later</button>
      <p class="pay-secure">${lock}<span>Payments are processed by <b>Paystack</b>. Khuluma never sees or stores your card number.</span></p>
    </div>`;
    $('#aCard').onclick=e=>{ busy(e.currentTarget,true,'Opening Paystack…'); goPay(k.id,p.id,'trial'); }; $('#aLater').onclick=()=>{ hideAuth(); applyAccess(); };
  }
  if(screen==='pay'){
    if(PAY&&!payBroken){ const kk=kid(); if(kk) return goPay(kk.id,o.plan,'now'); }
    const k=kid(), p=(acct.plans||[]).find(x=>x.id===o.plan); if(!k||!p){ hideAuth(); return; }
    const ref=('KH-'+k.name.replace(/[^A-Za-z]/g,'').slice(0,8)+'-'+k.id.slice(0,4)).toUpperCase();
    if(CFG.payUrl){ location.href=CFG.payUrl+'?child='+encodeURIComponent(k.id)+'&plan='+encodeURIComponent(p.id); return; }
    const req=await sb.rpc('request_plan',{cid:k.id,plan:p.id,ref});
    body.innerHTML=`${brand}<div class="card"><h1 style="font-size:1.4rem;margin:0 0 4px">${esc(p.name)}: ${R$(p.price_cents)}</h1>
      <p class="note-text" style="margin:0">Card payments are coming soon. For now, please pay by EFT:</p>
      <div class="invite-link" style="user-select:text">${esc(acct.eft||'').replace(/\n/g,'<br>')}<br><br><b>Amount:</b> ${R$(p.price_cents)}<br><b>Reference:</b> ${esc(ref)}</div>
      <p class="note-text">${req.error?'':'We have your request. '}As soon as the payment reflects, ${esc(k.name)}’s plan is switched on, usually within one working day.${(k.licence||{}).state==='none'&&!(acct.profile||{}).trial_used?' You can start the free trial in the meantime.':''}</p>
      <div class="btns"><button class="btn primary" id="aDone">Done</button><button class="linkbtn" id="aBack">Choose another plan</button></div></div>`;
    $('#aDone').onclick=()=>{ hideAuth(); applyAccess(); }; $('#aBack').onclick=()=>renderAuth('subscribe',{plan:p.id});
  }
  if(screen==='checkEmail'){
    body.innerHTML=`${brand}<div class="card"><h1 style="font-size:1.4rem;margin:0 0 8px">Check your email</h1>
      <p class="note-text" style="margin:0">We sent a confirmation link to <b>${esc(o.email||'your email')}</b>. Open it on this device to finish. You can then sign in.</p>
      <div class="btns" style="margin-top:12px"><button class="btn" id="aBack">Back to sign in</button></div></div>`;
    $('#aBack').onclick=()=>renderAuth(LS.get('khuluma.cloud.invite','')?'invite':'welcome');
  }
  if(screen==='photos'){
    await loadPhotoLimit(); const k=kid()||{}, pi=photoInfo||{limit:50,standard:50,plus:200,plus_cents:34900,upgraded:false};
    const used=A.photoCount?A.photoCount():0, parent=k.role==='parent', canBuy=!pi.upgraded&&pi.limit<pi.plus;
    const ct=pi.contact||'', mail=ct?`mailto:${ct}?subject=${encodeURIComponent('More photos for '+(k.name||'my child'))}`:'';
    body.innerHTML=`${brand}<div class="card pay-card">
      <div><p class="eyebrow">Personal photos</p><h1>${used>=pi.limit?esc(k.name||'This board')+' has '+pi.limit+' photos':'Photos on '+esc(k.name||'this board')}</h1></div>
      <p class="pay-lead">Every plan includes all the words and up to ${pi.standard} personal photos per child (fair use). Photos on words and on scenes both count. Voice recordings don’t count.</p>
      <ul class="sub-rows"><li><span>Photos on this board</span><b>${used} of ${pi.limit}</b></li></ul>
      ${canBuy?(parent?`<button class="hr-pack" id="phBuy" style="width:100%"><b>Up to ${pi.plus} photos for ${esc(k.name||'this child')}</b><span>${R$(pi.plus_cents)} once-off</span><small>Pay once. It stays on this child’s board for good.</small></button>`
        :`<p class="note-text">Only ${esc(k.name||'the child')}’s parent can buy the bigger photo allowance (${pi.plus} photos, ${R$(pi.plus_cents)} once-off). They can do it in Account &amp; subscription.</p>`)
        :`<p class="note-text">Need more than ${pi.limit} photos? ${ct?`Email us at <a href="${mail}">${esc(ct)}</a> and we’ll help.`:'Contact Khuluma and we’ll help.'}</p>`}
      <p class="note-text">You can also make space: remove photos you no longer use in hold settings › Photos, voices &amp; scenes.</p>
      ${err}<button class="btn pay-later" id="aLater">Not now</button>
      ${canBuy&&parent?'<p class="pay-secure"><span>Once-off card payment through <b>Paystack</b>. No subscription.</span></p>':''}</div>`;
    if($('#phBuy')) $('#phBuy').onclick=goPhotos;
    $('#aLater').onclick=()=>{ hideAuth(); applyAccess(); };
  }
  if(screen==='hours'){
    let h=hrs; try{ const r=await sb.rpc('therapist_hours'); if(!r.error) h=r.data; }catch(e){}
    if(!h){ hideAuth(); return toast('Therapist hours are not switched on yet.'); }
    const left=Math.max(0,h.free_min-h.used_today);
    body.innerHTML=`${brand}<div class="card pay-card">
      <div><p class="eyebrow">Therapist hours</p><h1>Need more time on the board?</h1></div>
      <p class="pay-lead">Therapists use Khuluma free for ${fmtMin(h.free_min)} a day, across all their children. Extra hours are for longer clinic days. Families who use Khuluma at home have their own plan.</p>
      <ul class="sub-rows"><li><span>Free time left today</span><b>${fmtMin(left)}</b></li><li><span>Bought hours left</span><b>${fmtMin(h.credit_min)}</b></li><li><span>Free time starts again</span><b>Midnight</b></li></ul>
      <div class="hr-packs">${(h.packs||[]).map(p=>`<button class="hr-pack" data-pack="${p.id}"><b>${esc(p.name)}</b><span>${R$(p.price_cents)}</span><small>R${(p.price_cents/p.hours/100).toFixed(2).replace('.',',')} an hour · never expire</small></button>`).join('')}</div>
      ${err}<button class="btn pay-later" id="aLater">Not now</button>
      <p class="pay-secure"><span>Once-off card payment through <b>Paystack</b>. No subscription.</span></p></div>`;
    body.querySelectorAll('[data-pack]').forEach(b=>b.onclick=()=>goHours(b.dataset.pack));
    $('#aLater').onclick=()=>{ hideAuth(); applyAccess(); };
  }
  if(screen==='cancelled'){
    const tick='<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" d="m5 12.5 4.5 4.5L19 7.5"/></svg>', who=esc(o.name||'your child');
    body.innerHTML=`${brand}<div class="card pay-card">
      <div class="pay-head"><span class="pay-ok">${tick}</span><div><p class="eyebrow">Done</p><h1>Your subscription is cancelled</h1></div></div>
      <ul class="sub-rows"><li><span>Payments</span><b>Stopped. Nothing more will be charged.</b></li>${o.ends?`<li><span>${who}’s full board</span><b>Open until ${esc(o.ends)}</b></li>`:''}<li><span>After that</span><b>Emergency words stay open</b></li><li><span>Words, photos &amp; recordings</span><b>Kept safely</b></li></ul>
      <p class="pay-lead" style="margin:0">Changed your mind? You can restart any time in Settings › Account &amp; subscription.</p>
      <button class="btn primary pay-go" id="aDone">Back to the board</button></div>`;
    $('#aDone').onclick=()=>{ hideAuth(); applyAccess(); };
  }
  if(screen==='recover'){
    body.innerHTML=`${brand}<div class="card"><h1 style="font-size:1.4rem;margin:0 0 4px">Choose a new password</h1>${fld('aPass','New password (at least 8 characters)','password','autocomplete="new-password"')}${err}
      <div class="btns" style="margin-top:12px"><button class="btn primary" id="aGo">Save password</button>${recovering?'':'<button class="linkbtn" id="aBack">Cancel</button>'}</div></div>`;
    if($('#aBack')) $('#aBack').onclick=()=>{ hideAuth(); applyAccess(); };
    $('#aGo').onclick=async e=>{ if(($('#aPass').value||'').length<8) return setErr('Use a password of at least 8 characters.'); busy(e.target,true); const npw=$('#aPass').value; const r=await sb.auth.updateUser({password:npw}); busy(e.target,false); if(r.error) return setErr(r.error); try{ await V.rotate(npw); }catch(err){} recovering=false; history.replaceState(null,'',location.pathname); toast('Password changed'); await afterSignIn(); };
  }
  if(screen==='unlock'){
    const k=kid(), nm=k?esc(k.name):'this child';
    body.innerHTML=`${brand}<div class="card"><h1 style="font-size:1.4rem;margin:0 0 4px">Unlock private notes</h1>
      <p class="note-text" style="margin:0">Assessments, goals, observations and shared photos are scrambled so that only ${nm}’s team can read them, not even Khuluma. Type your Khuluma password once on this device to open them.</p>
      ${fld('aPass','Your Khuluma password','password','autocomplete="current-password"')}
      ${err}<div class="btns" style="margin-top:12px"><button class="btn primary" id="aGo">Unlock</button><button class="linkbtn" id="aBack">Not now</button></div>
      <h2 style="font-size:1.05rem;margin:22px 0 4px">Or use ${nm}’s family code</h2>
      <p class="note-text" style="margin:0">A parent can find it in Settings › Account › Privacy, on a device where the notes are open.</p>
      ${fld('aCode','Family code','text','placeholder="XXXX-XXXX-XXXX-XXXX-XXXX-XXXX-XX" autocapitalize="characters" autocomplete="off" spellcheck="false"')}
      <div class="btns" style="margin-top:8px"><button class="btn" id="aCodeGo">Use the code</button></div></div>`;
    const done=()=>{ hideAuth(); toast('Private notes unlocked on this device'); push(); window.khulumaRefreshPrivate&&khulumaRefreshPrivate(); };
    $('#aBack').onclick=()=>{ hideAuth(); applyAccess(); };
    $('#aGo').onclick=async e=>{ const pw=$('#aPass').value; if(!pw) return setErr('Type your password.'); busy(e.target,true);
      try{ const r=await sb.auth.signInWithPassword({email:session.user.email,password:pw}); pendingPw='';
        if(r.error){ busy(e.target,false); return setErr('That password is not right. Use “Forgot password” on the sign-in screen if you need a new one.'); }
        await V.setup(pw); await V.shareAll(); const ok=!k||await V.key(k.id,true); busy(e.target,false);
        if(ok) return done();
        setErr('Your device is ready, but nobody has shared '+(k?k.name:'the child')+'’s notes with you yet. They will open after another team member opens Khuluma, or type the family code below.');
      }catch(err){ busy(e.target,false); setErr(err.message||String(err)); } };
    $('#aCodeGo').onclick=async e=>{ if(!k) return; busy(e.target,true); const ok=await V.useCode(k.id,val('aCode')); busy(e.target,false);
      if(ok) return done(); setErr('That code does not match '+k.name+'’s family code. Check the letters and try again.'); };
  }
  if(screen==='pick'){
    body.innerHTML=`${brand}<div class="card"><h1 style="font-size:1.4rem;margin:0 0 4px">Whose board is this device for?</h1>
      <div class="slist">${kids.map(k=>`<div class="kid"><span class="who"><b>${esc(k.name)}</b><span class="note-text" style="margin:0">${roleName(k.role)}</span></span><button class="btn primary" data-open="${k.id}">Open</button></div>`).join('')}</div></div>`;
    body.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>openChild(b.dataset.open));
  }
  if(screen==='devices'){
    const d=o||{devices:[]}, max=d.max||2;
    body.innerHTML=`${brand}<div class="card"><h1 style="font-size:1.4rem;margin:0 0 6px">This login is already used on ${max} devices</h1>
      <p class="note-text" style="margin:0">Each Khuluma login works on up to ${max} devices. To use it here, sign out one of the other devices. You can swap devices ${d.swaps_left??0} more time${d.swaps_left===1?'':'s'} in the next 30 days.</p>
      <div class="slist">${(d.devices||[]).map(x=>`<div class="kid"><span class="who"><b>${esc(x.name)}</b><span class="note-text" style="margin:0">Last used ${ago(x.last_seen)}</span></span><button class="btn" data-rmdev="${x.id}" ${d.swaps_left?'':'disabled'}>Sign it out</button></div>`).join('')}</div>
      ${err}<div class="btns" style="margin-top:12px"><button class="linkbtn" id="aHereOut">Sign out here instead</button></div>
      <p class="note-text">Each family gets its own parent login from the child’s therapist, so a login does not need to be shared.</p></div>`;
    body.querySelectorAll('[data-rmdev]').forEach(b=>b.onclick=async()=>{ if(b.dataset.sure!=='1'){ b.dataset.sure='1'; b.textContent='Tap again to sign it out'; return; }
      busy(b,true); const r=await sb.rpc('remove_device',{d:b.dataset.rmdev}); busy(b,false); if(r.error) return setErr(r.error);
      toast('That device was signed out'); await afterSignIn(); });
    $('#aHereOut').onclick=async()=>{ await sb.auth.signOut(); session=null; renderAuth('welcome'); };
  }
  if(screen==='invite'){
    const tok=LS.get('khuluma.cloud.invite','');
    body.innerHTML=`${brand}<div class="card"><p class="note-text">Opening your invite…</p></div>`;
    const r=await sb.rpc('peek_invite',{t:tok}); const iv=r.data;
    const drop=()=>{ LS.del('khuluma.cloud.invite'); afterSignIn(); };
    if(r.error||!iv){ body.innerHTML=`${brand}<div class="card"><h1 style="font-size:1.4rem;margin:0 0 8px">This invite link is not valid</h1><p class="note-text" style="margin:0">Ask the therapist to send you a new link.</p><div class="btns" style="margin-top:12px"><button class="btn" id="aOk">Continue</button></div></div>`; $('#aOk').onclick=drop; return; }
    if(!iv.valid){ body.innerHTML=`${brand}<div class="card"><h1 style="font-size:1.4rem;margin:0 0 8px">This invite has been used or has expired</h1><p class="note-text" style="margin:0">If you already accepted it, just sign in. Otherwise ask ${esc(iv.from)} for a new link.</p><div class="btns" style="margin-top:12px"><button class="btn" id="aOk">Continue</button></div></div>`; $('#aOk').onclick=drop; return; }
    const parent=iv.role==='parent';
    const consent=parent?`<label class="chk"><input type="checkbox" id="aConsent"><span>I am ${esc(iv.child)}’s parent or legal guardian. I agree that Khuluma may store ${esc(iv.child)}’s board and how it is used, so that the therapy team can set it up and follow progress. Private notes are scrambled so only the team can read them, and photos and recordings are shared only if I switch that on. I can delete my account at any time. <a href="/privacy/" target="_blank" rel="noopener">Privacy notice</a></span></label>`:'';
    const head=`<h1 style="font-size:1.4rem;margin:0 0 6px">${esc(iv.from)} invited you to ${esc(iv.child)}’s Khuluma board</h1>
      <p class="note-text" style="margin:0">You are joining as ${parent?'a parent':'a therapist on the team'}. ${parent?'Sign in on '+esc(iv.child)+'’s iPad: you only need to do this once. Your therapist’s setup replaces the board on this device. Then choose a plan: the first '+(trialDays())+' days are free. Plans: '+planLine()+'.':''}</p>`;
    const accept=async btn=>{ if(parent&&!$('#aConsent').checked) return setErr('Please tick the consent box first.');
      busy(btn,true); if(!(await registerDevice())){ busy(btn,false); return; }
      const a=await sb.rpc('accept_invite',{t:tok,consent:parent}); busy(btn,false); if(a.error) return setErr(a.error);
      LS.del('khuluma.cloud.invite'); LS.del('khuluma.cloud.local'); localOnly=false; await loadMe(); if(parent) LS.set('khuluma.cloud.childDevice',true);
      await openChild(a.data,{replace:true}); toast('Welcome. This is now '+iv.child+'’s board.'); };
    if(session){
      const me=(session.user.email||'').toLowerCase();
      if(me!==String(iv.email).toLowerCase()){ body.innerHTML=`${brand}<div class="card">${head}<p class="note-text">This invite was sent to <b>${esc(iv.email)}</b>, but you are signed in as <b>${esc(me)}</b>.</p>${err}<div class="btns" style="margin-top:12px"><button class="btn primary" id="aOut">Sign out and use ${esc(iv.email)}</button></div></div>`;
        $('#aOut').onclick=async()=>{ await sb.auth.signOut(); session=null; renderAuth('invite'); }; return; }
      body.innerHTML=`${brand}<div class="card">${head}${consent}${err}<div class="btns" style="margin-top:12px"><button class="btn primary" id="aGo">Accept and open the board</button></div></div>`;
      $('#aGo').onclick=e=>accept(e.target); return; }
    const mode=o.mode||'new';
    body.innerHTML=`${brand}<div class="card">${head}
      <div class="seg" style="margin-top:14px"><button aria-pressed="${mode==='new'}" id="aSegNew">I’m new</button><button aria-pressed="${mode==='old'}" id="aSegOld">I have an account</button></div>
      ${mode==='new'?fld('aName',parent?'Your first name (optional)':'Your full name','text','autocomplete="name"'):''}
      ${fld('aEmail','Email','email',`autocomplete="email" value="${esc(iv.email)}"`)}${fld('aPass',mode==='new'?'Choose a password (at least 8 characters)':'Password','password',`autocomplete="${mode==='new'?'new':'current'}-password"`)}
      ${mode==='new'&&!parent?`<div class="fld"><label for="aProf">Profession</label><select id="aProf">${PROFESSIONS.map(p=>`<option>${p}</option>`).join('')}</select></div>${fld('aHp','HPCSA number (optional)')}`:''}
      ${consent}${err}<div class="btns" style="margin-top:12px"><button class="btn primary" id="aGo">${mode==='new'?'Create account and open the board':'Sign in and open the board'}</button></div></div>`;
    $('#aSegNew').onclick=()=>renderAuth('invite',{mode:'new'}); $('#aSegOld').onclick=()=>renderAuth('invite',{mode:'old'});
    $('#aGo').onclick=async e=>{ if(parent&&!$('#aConsent').checked) return setErr('Please tick the consent box first.');
      busy(e.target,true); let r;
      if(mode==='new'){ if(!parent&&!val('aName')){ busy(e.target,false); return setErr('Type your name.'); }
        r=await sb.auth.signUp({email:val('aEmail'),password:$('#aPass').value,options:{emailRedirectTo:SITE,data:{full_name:val('aName'),role:parent?'parent':'therapist',profession:parent?'':($('#aProf')||{}).value,hpcsa:parent?'':val('aHp')}}}); }
      else r=await sb.auth.signInWithPassword({email:val('aEmail'),password:$('#aPass').value});
      busy(e.target,false); if(r.error) return setErr(r.error);
      if(!r.data.session) return renderAuth('checkEmail',{email:val('aEmail')});
      session=r.data.session; await accept(e.target); };
  }
}

// ---------- Account tab ----------
const roleName=r=>({lead:'Lead therapist',therapist:'Therapist',parent:'Parent',teacher:'Teacher'}[r]||r);
function licLabel(l){ l=l||{state:'none'}; if(stillOpen(l)) return 'Cancelled: no more payments, board open until '+fmtD(l.ends); if(l.cancelled&&l.state!=='lifetime') return 'Cancelled: subscription ended'; return {trial:'Free trial until '+fmtD(l.ends),active:'Paid until '+fmtD(l.ends),lifetime:'Lifetime plan',
  grace:'Subscription ended: renew now',expired:'Subscription ended',none:'Waiting for the parent to subscribe'}[l.state]||''; }
function subCard(k){
  const l=k.licence||{state:'none'}, p=plansNow().find(x=>x.id===l.plan), nm=p?esc(p.name.replace(/\s*\(.*\)/,'')):'', price=p?R$(p.price_cents)+(p.period==='year'?' a year':p.period==='month'?' a month':''):'';
  const end=fmtD(l.ends), who=esc(k.name);
  let status='', rows='', acts='', tone='';
  if(l.state==='lifetime'){ status='Lifetime plan'; tone='ok'; rows=`<li><span>Payments</span><b>Paid in full, nothing more to pay</b></li>`;
    acts=`<p class="note-text" style="margin:0">There is nothing to cancel: a lifetime plan has no monthly payments.</p>`; }
  else if(l.cancelled&&(l.state==='trial'||l.state==='active'||l.state==='grace')&&new Date(l.ends)>new Date()){ status='Cancelled'; tone='warn';
    rows=`<li><span>Payments</span><b>Stopped. No more payments will be taken.</b></li><li><span>Full board open until</span><b>${end}</b></li>`;
    acts=`<button class="btn primary" data-subplan="plan">Restart subscription</button>`; }
  else if(l.renews){ status=l.state==='trial'?'Free trial':'Active'; tone='ok';
    rows=`<li><span>Plan</span><b>${nm} · ${price}</b></li>${l.state==='trial'?`<li><span>Free until</span><b>${end}</b></li><li><span>First payment</span><b>${p?R$(p.price_cents):''} on ${end}</b></li>`:`<li><span>Next payment</span><b>${p?R$(p.price_cents):''} on ${end}</b></li>`}<li><span>Paid with</span><b>Card, through Paystack</b></li>`;
    acts=`<div class="btns"><button class="btn" data-subplan="plan">Change plan</button><button class="btn danger" id="subCancel">Cancel subscription</button></div>
      <div class="sub-confirm" id="subConfirm" hidden role="alertdialog" aria-labelledby="subQ">
        <b id="subQ">Cancel ${who}’s subscription?</b>
        <ul><li>No more payments will be taken${l.state==='trial'?'. You will not be charged at all.':'.'}</li><li>${who}’s full board stays open until <b>${end}</b>.</li><li>After that, only the emergency words stay open (yes, no, help, stop, toilet, it hurts…).</li><li>You can restart any time. ${who}’s words, photos and recordings are kept.</li></ul>
        <div class="btns"><button class="btn danger solid" id="subYes">Yes, cancel subscription</button><button class="btn" id="subKeep">Keep my subscription</button></div></div>`; }
  else if(l.state==='trial'){ status='Free trial'; tone='ok';
    rows=`<li><span>Free until</span><b>${end}</b></li><li><span>Card</span><b>None added, nothing will be charged</b></li>`;
    acts=`<p class="note-text" style="margin:0 0 10px">No card is on file, so there is nothing to cancel. If you do nothing, the trial simply ends on ${end}.</p><button class="btn primary" data-subplan="card">Add card to keep the board</button>`; }
  else if(l.state==='active'){ status='Active'; tone='ok';
    rows=`<li><span>Plan</span><b>${nm}</b></li><li><span>Paid until</span><b>${end}</b></li><li><span>Renews automatically</span><b>No</b></li>`;
    acts=`<p class="note-text" style="margin:0">This plan does not renew by itself, so there is nothing to cancel.</p>`; }
  else { status=l.state==='none'?'No plan yet':'Ended'; tone='warn';
    rows=`<li><span>Payments</span><b>None</b></li>`;
    acts=`<button class="btn primary" data-subplan="plan">Choose a plan</button>`; }
  return `<div class="card sub-card"><div class="sub-top"><h2>${who}’s subscription</h2><span class="sub-badge ${tone}">${status}</span></div><ul class="sub-rows">${rows}</ul>${acts}</div>`;
}
async function renderAccount(){ A.setAdmin&&A.setAdmin(!!(profile&&profile.is_admin));
  roleNote(); const el=$('#acct'); if(!el) return;
  if(!configured){ el.innerHTML=`<div class="card"><h2>Accounts</h2><p class="note-text" style="margin:0">Therapist and parent logins are not switched on yet for this copy of Khuluma. The board works on this device without an account.</p></div>`; return; }
  if(!enabled){ el.innerHTML=`<div class="card"><h2>Accounts</h2><p class="note-text" style="margin:0">Logins work on the Khuluma website, not inside the Claude app. Open <b>${esc(SITE)}</b> in Safari or Chrome to sign in.</p></div>`; return; }
  if(!ready){ el.innerHTML=`<div class="card"><h2>Accounts</h2><p class="note-text" style="margin:0">${esc(syncMsg||'Connecting…')}</p></div>`; return; }
  if(!session){ el.innerHTML=`<div class="card"><h2>Accounts</h2><p class="note-text" style="margin:0 0 12px">This device is not signed in. The board is saved on this device only.</p><button class="btn primary" id="acIn">Sign in or create a therapist account</button></div>`;
    $('#acIn').onclick=()=>{ $('#settings').hidden=true; showAuth('welcome'); }; return; }
  const k=kid(), ther=profile&&profile.role==='therapist';
  let h=`<div class="card"><h2>Signed in</h2><div class="kid"><span class="who"><b>${esc(profile?.full_name||session.user.email)}</b><span class="note-text" style="margin:0">${esc(session.user.email)} · ${ther?esc(profile.profession||'Therapist'):'Parent'}</span></span>
    <span class="acts"><button class="btn" id="acName">Change my name</button><button class="btn" id="acPw">Change password</button><button class="btn" id="acOut">Sign out</button></span></div>
    <div id="acNameBox" hidden><div class="fld"><label for="acNameIn">${ther?'Your full name (shown to the team and on invites)':'Your first name (optional, shown to the team)'}</label><input id="acNameIn" maxlength="80" value="${esc(profile?.full_name||'')}"></div><div class="btns" style="margin-top:8px"><button class="btn primary" id="acNameSave">Save name</button></div></div>
    <p class="note-text" id="acOutNote" hidden></p></div>${!ther&&acct&&k&&k.role==='parent'?subCard(k):''}
    <div class="card"><h2>This device</h2>${k?`<div class="kid on"><span class="who"><b>${esc(k.name)}’s board</b><span class="note-text" style="margin:0">You are ${roleName(k.role).toLowerCase()} · <span id="syncDot">${esc(syncMsg||'')}</span></span></span><span class="acts"><button class="btn" id="acSync">Sync now</button></span></div>`:
      `<p class="note-text" style="margin:0">No child’s board is open on this device yet.${ther?' Add a child below, or open one of yours.':''}</p>`}
    ${k&&isTher()?`<label class="chk"><input type="checkbox" id="acDev" ${LS.get('khuluma.cloud.childDevice',false)?'checked':''}><span>This is ${esc(k.name)}’s own device (it records how the board is used for Insights)</span></label>`:''}</div>`;
  if(ther&&acct&&profile&&!profile.approved){
    h+=`<div class="card"><h2>Waiting for approval</h2><p class="note-text" style="margin:0">${profile.rejected?'We could not confirm your HPCSA registration. Please contact Khuluma support.':`Thank you! We are checking your HPCSA registration${profile.hpcsa?' ('+esc(profile.hpcsa)+')':''}. You can add children and accept team invites as soon as your account is approved, usually within one working day.`}</p></div>`;
  }
  if(ther&&acct&&profile.approved&&hoursOn!==false) h+=`<div class="card"><h2>Your therapist hours</h2><div id="hrsBox"><p class="note-text">Loading…</p></div></div>`;
  if(ther&&(!acct||profile.approved)){
    h+=`<div class="card"><h2>Your children</h2><div class="slist" style="margin-top:0">${kids.length?kids.map(c=>`<div class="kid ${c.id===childId?'on':''}"><span class="who"><b>${esc(c.name)}</b><span class="note-text" style="margin:0">${roleName(c.role)}${acct?' · '+esc(licLabel(c.licence)):''}</span></span>
        <span class="acts">${c.id===childId?'':`<button class="btn" data-open="${c.id}">Open on this device</button>`}<button class="btn" data-ren="${c.id}">Rename</button>${c.role==='lead'?`<button class="btn" data-del="${c.id}">Delete</button>`:''}<button class="btn" data-team="${c.id}">${openTeam===c.id?'Close team':'Team & invites'}</button></span></div>${renaming===c.id?`<div class="fld"><label for="acRen">New name for ${esc(c.name)}</label><input id="acRen" maxlength="60" value="${esc(c.name)}"></div><div class="btns" style="margin-top:8px"><button class="btn primary" id="acRenSave">Save name</button><button class="btn" id="acRenCancel">Cancel</button></div>`:''}`).join(''):'<div class="empty-state" style="display:block">No children yet.</div>'}</div>
      ${kid(openTeam)?`<h2 style="margin-top:18px">${esc(kid(openTeam).name)}’s team</h2><div id="teamBox"></div>`:''}
      <h2 style="margin-top:18px">Add a child</h2>
      <p class="note-text" style="margin:0 0 4px">Use a first name or nickname only. You become the lead therapist and can invite the parents and other therapists.${acct?' The child’s family then starts a free trial or chooses a plan to use the board at home.':''}</p>
      <div class="fld"><label for="acKid">Child’s first name or nickname</label><input id="acKid" maxlength="24" autocomplete="off"></div>
      <label class="chk"><input type="checkbox" id="acCopy" checked><span>Start from the board that is on this device now</span></label>
      <p class="err" id="acErr"></p><div class="btns"><button class="btn primary" id="acAdd">Add child</button></div></div>`;
  } else if(!ther&&acct&&kids.some(x=>x.role==='parent')){
    h+=`<div class="card"><h2>${kids.length>1?'Your children':'Subscription'}</h2><div class="slist" style="margin-top:0">${kids.filter(x=>x.role==='parent').map(c=>`<div class="kid ${c.id===childId?'on':''}"><span class="who"><b>${esc(c.name)}</b><span class="note-text" style="margin:0">${esc(licLabel(c.licence))}</span></span>
      <span class="acts">${c.id===childId?`<button class="btn primary" id="acPlan">${['active','lifetime'].includes((c.licence||{}).state)?'View plan':'Choose a plan'}</button>`:`<button class="btn" data-open="${c.id}">Open on this device</button>`}</span></div>`).join('')}</div>
      <div class="btns" style="margin-top:10px"><button class="btn" id="acAnother">Add another child</button></div></div>`;
  } else if(kids.length>1){
    h+=`<div class="card"><h2>Your children</h2><div class="slist" style="margin-top:0">${kids.map(c=>`<div class="kid ${c.id===childId?'on':''}"><span class="who"><b>${esc(c.name)}</b></span>${c.id===childId?'':`<button class="btn" data-open="${c.id}">Open on this device</button>`}</div>`).join('')}</div></div>`;
  }
  h+=`<div class="card"><h2>Your devices</h2><div id="devBox"><p class="note-text">Loading…</p></div></div>`;
  h+=`<div class="card" id="privBox"><h2>Privacy</h2><p class="note-text">Loading…</p></div>`;
  if(k&&!ther) h+=`<div class="card"><h2>${esc(k.name)}’s team</h2><div id="teamBox"></div><p class="note-text">${k.has_therapist?'The therapist sets up the board. You can add personal words, photos and recordings in Photos, voices &amp; scenes.':'You can set up the whole board yourself, or invite your child’s therapist to help: they then set up the board.'}</p></div>`;
  h+=`<div id="orgBox"></div>`;
  if(profile&&profile.is_admin) h+=`<div class="card"><h2>Administrator</h2><p class="note-text" style="margin:0 0 10px">Sign-ups, therapist approval, children and plans, schools and reviewers now have their own page.</p><div class="btns"><a class="btn primary" href="/admin/">Open the administrator page</a></div></div>`;
  el.innerHTML=h; renderOrgs();
  if($('#acPlan')) $('#acPlan').onclick=()=>{ $('#settings').hidden=true; showAuth('subscribe'); };
  if($('#subCancel')) $('#subCancel').onclick=()=>{ $('#subConfirm').hidden=false; $('#subCancel').hidden=true; $('#subConfirm').scrollIntoView({block:'nearest',behavior:'smooth'}); };
  if($('#subKeep')) $('#subKeep').onclick=()=>{ $('#subConfirm').hidden=true; $('#subCancel').hidden=false; };
  if($('#subYes')) $('#subYes').onclick=async e=>{ busy(e.currentTarget,true,'Cancelling…');
    const btn=e.currentTarget, ends=fmtD((k.licence||{}).ends);
    try{ await payCall('cancel',{child_id:k.id}); }catch(x){ busy(btn,false); return toast(friendly(x)); }
    await loadMe(); renderAccount(); applyAccess(); $('#settings').hidden=true; showAuth('cancelled',{name:k.name,ends}); };
  el.querySelectorAll('[data-subplan]').forEach(b=>b.onclick=()=>{ $('#settings').hidden=true; showAuth(b.dataset.subplan==='card'?'card':'subscribe',{cid:k.id,plan:(k.licence||{}).plan}); });
  if($('#acAnother')) $('#acAnother').onclick=()=>{ $('#settings').hidden=true; showAuth('addChild'); };
  if($('#hrsBox')) renderHours();
  $('#acPw').onclick=()=>{ $('#settings').hidden=true; showAuth('recover'); };
  $('#acName').onclick=()=>{ $('#acNameBox').hidden=!$('#acNameBox').hidden; };
  $('#acNameSave').onclick=async e=>{ const n=val('acNameIn'); if(!n) return; busy(e.target,true); let r=await sb.rpc('set_my_name',{n}); if(r.error&&/function/i.test(r.error.message||'')) r=await sb.from('profiles').update({full_name:n}).eq('id',session.user.id); busy(e.target,false);
    if(r.error) return toast(friendly(r.error)); profile=Object.assign({},profile,{full_name:n}); toast('Name saved'); renderAccount(); };
  el.querySelectorAll('[data-ren]').forEach(b=>b.onclick=()=>{ renaming=renaming===b.dataset.ren?'':b.dataset.ren; renderAccount(); });
  if($('#acRenCancel')) $('#acRenCancel').onclick=()=>{ renaming=''; renderAccount(); };
  if($('#acRenSave')) $('#acRenSave').onclick=async e=>{ const n=val('acRen'); if(!n) return; busy(e.target,true);
    const r=await sb.from('children').update({display_name:n}).eq('id',renaming).select('id'); busy(e.target,false);
    if(r.error||!(r.data||[]).length) return toast(r.error?friendly(r.error):'Only the child’s therapist can rename the child.');
    renaming=''; await loadMe(); renderAccount(); toast('Name changed to '+n); };
  $('#acOut').onclick=e=>{ const n=$('#acOutNote'); if(!n.hidden){ return; } n.hidden=false;
    n.innerHTML=`Sign out of this device? <button class="btn" id="acOutKeep">Sign out, keep the board here</button> <button class="btn" id="acOutWipe">Sign out and remove the board</button>`;
    $('#acOutKeep').onclick=()=>signOut(false); $('#acOutWipe').onclick=()=>signOut(true); };
  if($('#acSync')) $('#acSync').onclick=async()=>{ await push(); await pull(true); renderAccount(); };
  if($('#acDev')) $('#acDev').onchange=e=>LS.set('khuluma.cloud.childDevice',e.target.checked);
  el.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>openChild(b.dataset.open));
  el.querySelectorAll('[data-team]').forEach(b=>b.onclick=()=>{ openTeam=openTeam===b.dataset.team?'':b.dataset.team; lastInvite=null; renderAccount(); });
  el.querySelectorAll('[data-del]').forEach(b=>b.onclick=async()=>{ const c=kid(b.dataset.del);
    if(b.dataset.sure!=='1'){ b.dataset.sure='1'; b.textContent='Tap again: delete '+c.name+' for everyone'; return; }
    const r=await sb.from('children').delete().eq('id',c.id).select('id'); if(r.error||!(r.data||[]).length) return toast(r.error?friendly(r.error):'Only the lead therapist can delete this child.');
    sb.storage.from('media').list(c.id).then(l=>{ const f=(l.data||[]).map(x=>c.id+'/'+x.name); if(f.length) sb.storage.from('media').remove(f); });
    LS.del('khuluma.cloud.s.'+c.id); if(c.id===childId){ setChild(''); A.setRole(''); } await loadMe(); renderAccount(); toast(c.name+' deleted'); });
  if($('#acAdd')) $('#acAdd').onclick=async e=>{ const n=val('acKid'); if(!n){ $('#acErr').textContent='Type the child’s name.'; return; }
    if(surnameLike(n)&&e.target.dataset.ok!=='1'){ e.target.dataset.ok='1'; $('#acErr').textContent='That looks like it includes a surname. Use a first name or nickname only, or tap Add child again to keep it.'; return; }
    busy(e.target,true); const r=await sb.from('children').insert({display_name:n}).select('id').single(); busy(e.target,false);
    if(r.error){ $('#acErr').textContent=friendly(r.error); return; }
    await loadMe(); const copy=$('#acCopy').checked; if(!copy) await A.setData({settings:{}});
    await openChild(r.data.id,{copyLocal:copy}); openTeam=r.data.id; renderAccount(); toast(n+' added. Invite the parents next.'); };
  if(ther&&openTeam) renderTeam(openTeam); else if(k&&!ther) renderTeam(k.id);
  renderDevices(); renderPrivacy();
}

// ---------- Language review: native-speaker therapists approve or correct each word; approved words reach every board ----------
const RV_LANGS={af:'Afrikaans',zu:'isiZulu',xh:'isiXhosa',st:'Sesotho',en:'English'};
let rvLangs=[], rvRows={}, rvShown=40;
async function loadLangWords(){ if(!sb) return; try{ const day=new Date().toISOString().slice(0,10); if(LS.get('khuluma.lw.day','')===day&&!rvLangs.length) return;
  const r=await sb.rpc('lang_approved'); if(r.error) return; let changed=false;
  Object.keys(RV_LANGS).forEach(l=>{ const m=(r.data||{})[l]||{}, old=JSON.stringify(LS.get('khuluma.lw.'+l,{})); if(old!==JSON.stringify(m)){ LS.set('khuluma.lw.'+l,m); changed=true; } });
  LS.set('khuluma.lw.day',day); if(changed&&A.applyLang) A.applyLang(); }catch(e){} }
async function loadReviewer(){ const tab=$('#reviewTab'); if(!tab) return; rvLangs=[];
  if(sb&&session){ try{ const r=await sb.rpc('my_review_langs'); if(!r.error) rvLangs=(r.data||[]).filter(l=>RV_LANGS[l]); }catch(e){} }
  tab.hidden=!rvLangs.length; }
function rvKeys(set){ const it=k=>ITEMS[k]&&!/^(scn|abc):/.test(k);
  if(set==='core') return Object.keys(ITEMS).filter(k=>k.startsWith('core:'));
  if(set==='phrases') return [...QUICKFIRES,...TALK,...READTALK].filter(it);
  if(set==='new') return [...MORE_ORDER.flatMap(id=>TOPICS[id].items),...TALK,...READTALK];
  if(set==='names') return [...LIST_ORDER.filter(id=>LISTS[id]),...TOPIC_ORDER,...ADV_ORDER].map(id=>'topic:'+id);
  return Object.keys(ITEMS).filter(it); }
function rvOrig(k,lang){ const i=LI[lang]??0;
  if(k.startsWith('topic:')){ const t=TOPICS[k.slice(6)]||LISTS[k.slice(6)]; return t?((t.n0||t.n)[i]||''):''; }
  const x=ITEMS[k]; return x?((x.w0||x.w)[i]||''):''; }
function rvEn(k){ if(k.startsWith('topic:')){ const t=TOPICS[k.slice(6)]||LISTS[k.slice(6)]; return t?{e:t.e,en:(t.n0||t.n)[0]}:{e:'',en:k}; } const x=ITEMS[k]; return x?{e:x.e,en:(x.w0||x.w)[0]}:{e:'',en:k}; }
async function renderReview(){ const box=$('#rvList'); if(!box) return;
  const ls=$('#rvLang'); if(!ls.options.length) ls.innerHTML=rvLangs.map(l=>`<option value="${l}">${RV_LANGS[l]}</option>`).join('');
  const lang=ls.value||rvLangs[0]; if(!lang){ box.innerHTML='<p class="note-text">You are not a language reviewer yet.</p>'; return; }
  if(!rvRows[lang]){ box.innerHTML='<p class="note-text">Loading…</p>'; const r=await sb.rpc('review_list',{lg:lang}); if(r.error){ box.innerHTML=`<p class="err">${esc(friendly(r.error))}</p>`; return; }
    rvRows[lang]={}; (r.data||[]).forEach(x=>rvRows[lang][x.key]=x); }
  const rows=rvRows[lang], show=$('#rvShow').value, q=$('#rvQ').value.trim().toLowerCase(), all=[...new Set(rvKeys($('#rvSet').value))];
  const st=k=>rows[k]?rows[k].status:(rvOrig(k,lang)?'draft':'missing');
  const list=all.filter(k=>{ const s=st(k); if(show==='todo'&&s==='approved') return false; if(show==='missing'&&s!=='missing') return false; if(show==='approved'&&s!=='approved') return false; if(show==='suggested'&&s!=='suggested') return false;
    if(q){ const e=rvEn(k).en.toLowerCase(), t=((rows[k]&&rows[k].text)||rvOrig(k,lang)).toLowerCase(); if(!e.includes(q)&&!t.includes(q)) return false; } return true; });
  const done=all.filter(k=>st(k)==='approved').length;
  $('#rvProg').innerHTML=`<b>${done}</b> of ${all.length} approved in ${RV_LANGS[lang]} · ${all.filter(k=>st(k)==='missing').length} still without a translation`;
  const pill={approved:'<span class="pill ok">✓ Approved</span>',suggested:'<span class="pill">Not sure</span>',draft:'<span class="pill">Draft</span>',missing:'<span class="pill warn">Missing</span>'};
  box.innerHTML=list.length?list.slice(0,rvShown).map(k=>{ const x=rvEn(k), r=rows[k], s=st(k), v=(r&&r.text)||rvOrig(k,lang);
    return `<div class="rv-row" data-k="${esc(k)}"><span class="rv-e">${esc(x.e||'')}</span><span class="rv-en"><b>${esc(x.en)}</b>${lang!=='af'&&!k.startsWith('topic:')?`<small>${esc(rvOrig(k,'af'))}</small>`:''}${r&&r.by_name?`<small>by ${esc(r.by_name)}</small>`:''}</span>
      <input class="txt" value="${esc(v)}" placeholder="${RV_LANGS[lang]}" maxlength="80" aria-label="${esc(x.en)} in ${RV_LANGS[lang]}">${pill[s]}
      <span class="rv-btns"><button class="btn primary" data-rvok>✓</button><button class="btn" data-rvunsure title="Not sure: save with a note">?</button>${r?'<button class="btn" data-rvundo title="Undo: back to the built-in draft">↺</button>':''}</span>
      ${r&&r.note?`<small class="rv-note">💬 ${esc(r.note)}</small>`:''}</div>`; }).join(''):'<p class="note-text">Nothing to show with these filters. 🎉</p>';
  $('#rvMore').hidden=list.length<=rvShown;
  $$('.rv-row',box).forEach(row=>{ const k=row.dataset.k, inp=row.querySelector('input');
    const save=async(status,note)=>{ const t=inp.value.trim(); if(!t) return toast('Type the word first'); const r=await sb.rpc('review_word',{k,lg:lang,txt:t,st:status,nt:note||''});
      if(r.error) return toast(friendly(r.error)); rvRows[lang][k]={key:k,lang,text:t,status,note,by_name:(profile&&profile.full_name)||''}; LS.set('khuluma.lw.day',''); renderReview(); };
    row.querySelector('[data-rvok]').onclick=()=>save('approved',(rows[k]||{}).note);
    inp.onkeydown=e=>{ if(e.key==='Enter') save('approved',(rows[k]||{}).note); };
    row.querySelector('[data-rvunsure]').onclick=()=>{ const box2=document.createElement('div'); box2.className='rv-noteedit';
      box2.innerHTML=`<input class="txt" placeholder="What are you unsure about?" maxlength="300"><button class="btn">Save</button>`; row.appendChild(box2);
      box2.querySelector('button').onclick=()=>save('suggested',box2.querySelector('input').value); box2.querySelector('input').focus(); };
    const u=row.querySelector('[data-rvundo]'); if(u) u.onclick=async()=>{ const r=await sb.rpc('review_undo',{k,lg:lang}); if(r.error) return toast(friendly(r.error)); delete rvRows[lang][k]; renderReview(); }; }); }
async function reviewCSV(){ const lang=$('#rvLang').value; if(!lang) return; const rows=rvRows[lang]||{}, q=s=>'"'+String(s||'').replace(/"/g,'""')+'"';
  const lines=[['key','english','afrikaans',RV_LANGS[lang],'status','note'].map(q).join(',')];
  [...new Set(rvKeys('all').concat(rvKeys('names')))].forEach(k=>{ const r=rows[k]; lines.push([k,rvEn(k).en,rvOrig(k,'af'),(r&&r.text)||rvOrig(k,lang),r?r.status:(rvOrig(k,lang)?'draft':'missing'),r&&r.note].map(q).join(',')); });
  A.saveFile(`khuluma-${lang}-words.csv`,lines.join('\n')); }
window.khulumaReview={ render(){ rvShown=40; renderReview(); } };
if($('#rvLang')){ ['rvLang','rvSet','rvShow'].forEach(id=>$('#'+id).addEventListener('change',()=>{ rvShown=40; renderReview(); }));
  let t=0; $('#rvQ').addEventListener('input',()=>{ clearTimeout(t); t=setTimeout(()=>{ rvShown=40; renderReview(); },250); });
  $('#rvMore').addEventListener('click',()=>{ rvShown+=60; renderReview(); }); $('#rvCsv').addEventListener('click',reviewCSV); }

// ---------- Privacy card: photo sharing, private notes, family code, my data, delete my account ----------
async function renderPrivacy(){ const box=$('#privBox'); if(!box) return; const k=kid();
  const i=k?await V.info(k.id,true):null, nm=k?esc(k.name):'', parent=k&&k.role==='parent';
  let h=`<h2>Privacy</h2><p class="note-text" style="margin:0 0 10px">Khuluma keeps as little as possible online: your email${k?', '+nm+'’s first name or nickname and the board':''}. Private notes${i?' and shared photos':''} are scrambled on this device before they are saved, so only the child’s team can read them, not Khuluma. <a href="/privacy/" target="_blank" rel="noopener">Privacy notice</a></p>`;
  if(k&&!i) h+=`<p class="note-text">${online?'The privacy update still has to be switched on for this server (privacy.sql).':'Connect to the internet to see the privacy settings.'}</p>`;
  if(k&&i){
    const shared=i.share_media!==false, key=await V.key(k.id,false);
    h+=`<div class="row pv-row"><div><b>Photos and voice recordings</b><small>${shared?(i.share_media===null?'Shared with the team, as before. Untick to keep them on this device only.':'Shared with '+nm+'’s team, scrambled with the family key.'):'Kept on this device only. Keep a backup in Setup › Backup.'}${!shared&&isTher()?' The family’s photos and your recordings do not reach '+nm+'’s device until a parent switches sharing on.':''}</small></div>
      ${i.can_share?`<label class="chk" style="margin:0"><input type="checkbox" id="pvShare" ${shared?'checked':''}><span>Share</span></label>`:`<span class="pill">${shared?'Shared':'This device only'}</span>`}</div>
      ${i.can_share&&!shared?`<div class="btns"><button class="btn" id="pvRemove">Remove copies stored online</button></div>`:''}
      <div class="row pv-row"><div><b>Private notes on this device</b><small>${key?'Open: assessments, goals and observations can be read and saved here.':i.key_check?'Locked. Type your password or the family code once to open them.':'No private notes yet. They are scrambled as soon as the first one is saved.'}</small></div>
      ${key?'<span class="pill">🔓 Open</span>':i.key_check?'<button class="btn" id="pvUnlock">Unlock</button>':''}</div>
      ${key&&(parent||k.role==='lead')?`<div class="btns"><button class="btn" id="pvCode">Show the family code</button></div><div id="pvCodeBox" hidden></div>`:''}
      ${(parent||k.role==='lead')&&i.key_check?`<p class="note-text">Lost the family code and nobody can open the notes? <button class="linkbtn" id="pvReset">Start a new family code</button></p>`:''}`;
  }
  h+=`<h2 style="margin-top:16px">Your data</h2><div class="btns"><button class="btn" id="pvExport">Download my data</button><button class="btn" id="pvDelete">Delete my account</button></div><div id="pvDelBox"></div>`;
  if(!box.isConnected) return;                   // the Account tab was redrawn meanwhile
  box.innerHTML=h;
  const re=()=>renderPrivacy();
  if($('#pvShare')) $('#pvShare').onchange=async e=>{ const on=e.target.checked; e.target.disabled=true;
    const r=await sb.rpc('set_share_media',{cid:k.id,share:on}); if(r.error){ toast(friendly(r.error)); return re(); }
    await V.info(k.id,true); if(on){ st.up={}; saveSt(); st.dirty.board=true; gen++; push(); toast('Photos and recordings are shared with the team, scrambled.'); } else toast('Photos and recordings now stay on this device.'); re(); };
  if($('#pvRemove')) $('#pvRemove').onclick=async e=>{ if(e.target.dataset.sure!=='1'){ e.target.dataset.sure='1'; e.target.textContent='Tap again: remove them from the cloud (this device keeps its own)'; return; }
    busy(e.target,true); try{ const n=await removeOnlineMedia(k.id); toast(n?n+' file'+(n===1?'':'s')+' removed from the cloud':'Nothing was stored online'); }catch(err){ toast(friendly(err)); } re(); };
  if($('#pvUnlock')) $('#pvUnlock').onclick=()=>{ $('#settings').hidden=true; showAuth('unlock'); };
  if($('#pvCode')) $('#pvCode').onclick=async()=>{ const c=await V.code(k.id), b=$('#pvCodeBox'); b.hidden=false;
    b.innerHTML=`<div class="invite-link" id="pvCodeTxt" style="font-size:1.15rem;letter-spacing:.06em">${esc(c)}</div><p class="note-text">Write it down and keep it somewhere safe, away from the iPad. With this code anyone on ${nm}’s team can open the private notes on a new device. Khuluma cannot recover it for you.</p><div class="btns"><button class="btn" id="pvCopy">Copy</button></div>`;
    $('#pvCopy').onclick=()=>(navigator.clipboard?navigator.clipboard.writeText(c):Promise.reject()).then(()=>toast('Family code copied'),()=>toast('Select the code and copy it')); };
  if($('#pvReset')) $('#pvReset').onclick=async e=>{ if(e.target.dataset.sure!=='1'){ e.target.dataset.sure='1'; e.target.textContent='Tap again: the old private notes can then never be opened again'; return; }
    try{ const c=await V.resetKey(k.id); toast('New family code made'); await re(); const b=$('#pvCode'); if(b) b.click(); }catch(err){ toast(friendly(err)); } };
  $('#pvExport').onclick=async e=>{ busy(e.target,true);
    try{ const out={app:'khuluma',kind:'my-data',made:new Date().toISOString(),account:{email:session.user.email,name:(profile&&profile.full_name)||'',role:profile&&profile.role,profession:profile&&profile.profession||'',hpcsa:profile&&profile.hpcsa||''},children:kids.map(c=>({name:c.name,role:c.role}))};
      if(k){ const d=A.getData(); out.board={child:k.name,settings:d.settings,personal_words:d.custom,changes:d.ov,scenes:d.scenes,usage:d.log};
        out.assessments=await window.khulumaAssess.load(); const g=await window.khulumaGoals.load(); out.goals=g.goals; out.observations=g.obs; out.locked_notes=V.locked||0; }
      await A.saveFile(`khuluma-my-data-${new Date().toISOString().slice(0,10)}.json`,JSON.stringify(out,null,2)); }catch(err){ toast(friendly(err)); }
    busy(e.target,false); };
  $('#pvDelete').onclick=async e=>{ const b=$('#pvDelBox'); busy(e.target,true); const p=await sb.rpc('account_deletion_preview'); busy(e.target,false);
    if(p.error){ b.innerHTML=`<p class="err">${/function/i.test(p.error.message||'')?'Deleting an account needs the latest server update (privacy.sql). Please contact Khuluma.':esc(friendly(p.error))}</p>`; return; }
    const d=p.data||{}, del=d.deleted||[], kept=d.kept||[], paying=d.paying||[];
    if(paying.length){ b.innerHTML=`<p class="err">First cancel the plan for ${esc(paying.join(', '))} (Account › View plan › Cancel), then delete your account.</p>`; return; }
    b.innerHTML=`<div class="card" style="background:var(--bg);margin-top:10px"><p class="note-text" style="margin:0">This permanently deletes your login${del.length?` and <b>${esc(del.map(x=>x.name).join(', '))}</b>’s board, private notes, photos and recordings stored online`:''}.${kept.length?` ${esc(kept.map(x=>x.name).join(', '))} stay${kept.length===1?'s':''} with the rest of the team.`:''} The board on this device is removed too. Download your data or a backup first if you want to keep anything.</p>
      <div class="btns" style="margin-top:10px"><button class="btn" id="pvDelGo" style="color:#b42318;border-color:#b42318">Delete my account for good</button><button class="linkbtn" id="pvDelNo">Keep my account</button></div></div>`;
    $('#pvDelNo').onclick=()=>{ b.innerHTML=''; };
    $('#pvDelGo').onclick=async ev=>{ busy(ev.target,true);
      try{ for(const c of del){ try{ await removeOnlineMedia(c.id); }catch(err){} }
        const r=await sb.rpc('delete_my_account'); if(r.error) throw r.error;
        await V.forget(); try{ await sb.auth.signOut({scope:'local'}); }catch(err){}
        session=null; profile=null; kids=[]; setChild('');
        try{ Object.keys(localStorage).filter(x=>/^khuluma/.test(x)).forEach(x=>localStorage.removeItem(x)); }catch(err){}
        try{ indexedDB.deleteDatabase('khuluma'); }catch(err){}
        alertGone(); }catch(err){ busy(ev.target,false); toast(friendly(err)); } }; };
}
function alertGone(){ $('#settings').hidden=true; $('#auth').hidden=false; $('#authBody').innerHTML=`<div class="card"><h1 style="font-size:1.4rem;margin:0 0 6px">Your account has been deleted</h1><p class="note-text" style="margin:0">Your login and the information that belonged only to it are gone. Thank you for using Khuluma.</p><div class="btns" style="margin-top:12px"><a class="btn primary" href="/?home">Close</a></div></div>`; }

async function renderHours(){
  const box=$('#hrsBox'); if(!box) return; let r; try{ r=await sb.rpc('therapist_hours'); }catch(e){ return; }
  if(r.error){ box.closest('.card').hidden=true; return; }
  const h=r.data, left=Math.max(0,h.free_min-h.used_today);
  box.innerHTML=`<ul class="sub-rows"><li><span>Free each day</span><b>${fmtMin(h.free_min)}</b></li><li><span>Used today</span><b>${fmtMin(h.used_today)}</b></li><li><span>Free time left today</span><b>${fmtMin(left)}</b></li><li><span>Bought hours left</span><b>${fmtMin(h.credit_min)}</b></li></ul>
    <p class="note-text">Time counts while a child’s board is open on your login, in 5-minute steps, across all your children. Families use Khuluma at home on their own plan.</p>
    <div class="btns"><button class="btn primary" id="hrsBuy">Buy extra hours</button></div>`;
  $('#hrsBuy').onclick=()=>{ $('#settings').hidden=true; showAuth('hours'); };
}
async function renderAdmin(){
  const box=$('#admBox'); if(!box) return; const r=await sb.rpc('admin_overview');
  if(r.error){ box.innerHTML=`<p class="err">${esc(friendly(r.error))}</p>`; return; }
  const d=r.data, plans=(acct&&acct.plans)||[];
  const planSel=id=>`<select data-psel="${id}">${plans.map(p=>`<option value="${p.id}">${esc(p.name)} ${R$(p.price_cents)}</option>`).join('')}</select>`;
  box.innerHTML=`<h2 style="margin-top:0">Therapists to approve (${d.pending.length})</h2>
    ${d.pending.length?`<div class="admwrap"><table class="adm"><tr><th>Name</th><th>HPCSA</th><th>Email</th><th></th></tr>${d.pending.map(p=>`<tr><td>${esc(p.name)}<br><span class="note-text">${esc(p.profession||'')}</span></td><td><b>${esc(p.hpcsa||'none given')}</b><br><a href="https://hpcsaonline.custhelp.com/app/iregister" target="_blank" rel="noopener">Check on iRegister</a></td><td>${esc(p.email)}</td>
      <td><button class="btn primary" data-appr="${p.id}">Approve</button> <button class="btn" data-rej="${p.id}">Reject</button></td></tr>`).join('')}</table></div>`:'<p class="note-text">Nobody is waiting.</p>'}
    ${(d.requests||[]).length?`<h2>Payment requests (${d.requests.length})</h2><div class="admwrap"><table class="adm"><tr><th>Child</th><th>Plan</th><th>Reference</th><th>Asked</th><th></th></tr>${d.requests.map(q=>`<tr><td>${esc(q.child)}<br><span class="note-text">${esc(q.email||'')}</span></td><td>${esc(q.plan_name)}<br>${R$(q.price_cents)}</td><td>${esc(q.reference||'')}</td><td>${fmtD(q.created_at)}</td>
      <td><button class="btn primary" data-paid="${q.child_id}" data-plan="${q.plan_id}" data-ref="${esc(q.reference||'')}">Mark paid</button></td></tr>`).join('')}</table></div>`:''}
    <h2>Children and plans (${d.children.length})</h2>
    <div class="admwrap"><table class="adm"><tr><th>Child</th><th>Family / therapist</th><th>Plan</th><th>Record a payment</th></tr>${d.children.map(c=>`<tr><td>${esc(c.name)}</td><td>${esc(c.parents||'no parent yet')}<br><span class="note-text">${esc(c.therapist||'no therapist')}</span></td><td>${esc(licLabel(c.licence))}</td>
      <td>${planSel(c.id)} <input data-ref="${c.id}" placeholder="reference" style="width:110px;font:inherit;padding:6px;border-radius:8px;border:1px solid var(--line)"> <button class="btn" data-rec="${c.id}">Save</button>${['active','lifetime','trial'].includes(c.licence.state)&&!c.licence.cancelled?` <button class="btn" data-cancel="${c.id}">Cancel plan</button>`:''}</td></tr>`).join('')}</table></div>`;
  { const fdiv=document.createElement('div');   // own daily free time for chosen therapists
    fdiv.innerHTML=`<h2>Extra free time for a therapist</h2><p class="note-text" style="margin:0 0 10px">Give one therapist more free board time each day (others keep the standard amount). Leave hours empty to go back to the standard.</p>
      <div class="btns" style="flex-wrap:wrap;gap:8px"><input class="txt" id="ftEmail" type="email" placeholder="Therapist's email" style="flex:2;min-width:200px"><input class="txt" id="ftHours" type="number" min="0" max="24" step="0.5" placeholder="Hours a day" style="flex:1;min-width:110px"><button class="btn primary" id="ftSave">Save</button></div><div id="ftList" style="margin-top:10px"></div>`;
    box.appendChild(fdiv);
    const list=()=>sb.rpc('admin_free_time_list').then(r=>{ if(r.error){ fdiv.hidden=true; return; } $('#ftList').innerHTML=(r.data||[]).map(t=>`<p class="note-text" style="margin:4px 0">${esc(t.name)} (${esc(t.email)}): <b>${fmtMin(t.free_min)} free a day</b> <button class="linkbtn" data-ftreset="${esc(t.email)}">Back to standard</button></p>`).join('');
      $('#ftList').querySelectorAll('[data-ftreset]').forEach(b=>b.onclick=async()=>{ const x=await sb.rpc('admin_set_free_time',{em:b.dataset.ftreset,minutes:null}); x.error?toast(friendly(x.error)):(toast('Back to the standard free time'),list()); }); });
    list();
    $('#ftSave').onclick=async e=>{ const em=$('#ftEmail').value.trim(), h=$('#ftHours').value.trim(); if(!em) return toast('Type the therapist’s email');
      const mins=h===''?null:Math.round(parseFloat(h)*60); busy(e.currentTarget,true,'Saving…');
      const x=await sb.rpc('admin_set_free_time',{em,minutes:mins}); busy(e.currentTarget,false);
      if(x.error) return toast(friendly(x.error)); toast(mins==null?`${x.data} is back on the standard free time`:`${x.data} now has ${fmtMin(mins)} free a day`); $('#ftEmail').value=''; $('#ftHours').value=''; list(); }; }
  sb.rpc('admin_reviewers').then(u=>{ if(!box.isConnected||u.error) return; const div=document.createElement('div'); box.appendChild(div);   // native-speaker language reviewers
    const L4=['af','zu','xh','st'], draw=list=>{ div.innerHTML=`<h2>Language reviewers (${list.length})</h2><p class="note-text" style="margin:0 0 10px">Native-speaker speech therapists who check and correct the words. They need a Khuluma account first. Approved words reach every board.</p>
      ${list.length?`<div class="admwrap"><table class="adm"><tr><th>Reviewer</th><th>Languages</th><th>Words approved</th></tr>${list.map(r=>`<tr><td>${esc(r.name||'')}<br><span class="note-text">${esc(r.email)}</span></td><td>${(r.langs||[]).map(l=>RV_LANGS[l]).join(', ')}</td><td>${r.approved}</td></tr>`).join('')}</table></div>`:''}
      <div class="btns" style="flex-wrap:wrap;gap:8px;margin-top:8px"><input class="txt" id="rvAddEmail" type="email" placeholder="Reviewer's email" style="flex:2;min-width:200px">${L4.map(l=>`<label class="chk" style="margin:0"><input type="checkbox" value="${l}" class="rvAddL"><span>${RV_LANGS[l]}</span></label>`).join('')}<button class="btn primary" id="rvAddGo">Save</button></div>
      <p class="note-text">To remove someone, save their email with no language ticked.</p>`;
      div.querySelector('#rvAddGo').onclick=async()=>{ const mail=div.querySelector('#rvAddEmail').value.trim(); if(!mail) return toast('Type the email');
        const ls=[...div.querySelectorAll('.rvAddL:checked')].map(x=>x.value); const r=await sb.rpc('admin_set_reviewer',{mail,ls}); if(r.error) return toast(friendly(r.error));
        toast(ls.length?'Reviewer saved':'Reviewer removed'); const n=await sb.rpc('admin_reviewers'); if(!n.error) draw(n.data||[]); }; };
    draw(u.data||[]); });
  sb.rpc('admin_orgs').then(u=>{ if(!box.isConnected||u.error) return; const div=document.createElement('div'); box.appendChild(div);   // schools and practices: switch the licence on by hand
    const list=u.data||[], today=new Date().toISOString().slice(0,10);
    div.innerHTML=`<h2>Schools and practices (${list.length})</h2>${list.length?`<div class="admwrap"><table class="adm"><tr><th>Organisation</th><th>Children / staff</th><th>Licence until</th><th></th></tr>${list.map(o=>`<tr><td>${esc(o.name)}<br><span class="note-text">${esc(o.kind)} · ${esc(o.admin_email||'')}</span></td><td>${o.children} / ${o.staff}</td>
      <td><input type="date" class="txt" data-covd="${o.id}" value="${o.covered_until||''}" style="width:auto">${o.covered_until&&o.covered_until<today?'<br><span class="note-text">expired</span>':''}</td><td><button class="btn" data-cov="${o.id}">Save</button></td></tr>`).join('')}</table></div>
      <p class="note-text">Invoice the organisation yourself, then set the date its licence runs until. Children in the organisation get an active licence until then; families who already pay are left as they are. Clear the date and save to stop.</p>`:'<p class="note-text">No organisations yet.</p>'}`;
    div.querySelectorAll('[data-cov]').forEach(b=>b.onclick=async()=>{ const d=div.querySelector(`[data-covd="${b.dataset.cov}"]`).value||null; const r=await sb.rpc('admin_cover_org',{oid:b.dataset.cov,until:d}); toast(r.error?r.error.message:'Saved'); }); });
  sb.rpc('admin_signups').then(u=>{ if(!box.isConnected) return; const div=document.createElement('div');   // everyone who signed up
    const anchor=[...box.querySelectorAll('h2')].find(h=>/^Children and plans/.test(h.textContent)); box.insertBefore(div,anchor||null);
    if(u.error){ div.innerHTML=`<h2>Sign-ups</h2><p class="note-text">Run supabase/signups.sql in Supabase to see everyone who signed up here.</p>`; return; }
    const all=u.data||[], wk=Date.now()-7*864e5, st={f:'all',q:''};
    const status=x=>x.role!=='therapist'?'Parent':x.rejected?'Therapist · rejected':x.approved?'Therapist · approved':'Therapist · waiting';
    const ago=t=>{ if(!t) return 'never'; const d=Math.floor((Date.now()-new Date(t))/864e5); return d<1?'today':d===1?'yesterday':d+' days ago'; };
    div.innerHTML=`<h2>Sign-ups (${all.length}) · ${all.filter(x=>new Date(x.created_at)>wk).length} new this week</h2>
      <div class="btns" style="flex-wrap:wrap;gap:6px;margin-bottom:8px" id="suF">${[['all','All'],['parent','Parents'],['therapist','Therapists'],['waiting','Waiting for approval'],['new','New this week']].map(([k,n])=>`<button class="pchip" data-suf="${k}" aria-pressed="${k==='all'}">${n}</button>`).join('')}
      <input class="txt" id="suQ" type="search" placeholder="Search name or email" style="flex:1;min-width:180px"></div><div id="suT"></div>`;
    const draw=()=>{ const q=st.q.toLowerCase(); const rows=all.filter(x=>(st.f==='all'||(st.f==='parent'&&x.role==='parent')||(st.f==='therapist'&&x.role==='therapist')||(st.f==='waiting'&&x.role==='therapist'&&!x.approved&&!x.rejected)||(st.f==='new'&&new Date(x.created_at)>wk))&&(!q||(x.name+' '+x.email).toLowerCase().includes(q)));
      div.querySelector('#suT').innerHTML=rows.length?`<div class="admwrap" style="max-height:420px;overflow:auto"><table class="adm"><tr><th>Name</th><th>Type</th><th>Joined</th><th>Last signed in</th><th>Children</th></tr>${rows.map(x=>`<tr><td>${esc(x.name||'(no name)')}<br><span class="note-text">${esc(x.email)}${x.hpcsa?' · HPCSA '+esc(x.hpcsa):''}</span></td><td>${esc(status(x))}${x.role==='therapist'&&x.last_board_use?`<br><span class="note-text">board used ${ago(x.last_board_use)}</span>`:''}</td><td>${fmtD(x.created_at)}</td><td>${ago(x.last_sign_in_at)}</td><td>${x.children?`${esc(x.child_names||x.children)}${x.plans?`<br><span class="note-text">${esc(x.plans)}</span>`:''}`:'<span class="note-text">none yet</span>'}</td></tr>`).join('')}</table></div>`:'<p class="note-text">Nobody matches.</p>'; };
    div.querySelectorAll('[data-suf]').forEach(b=>b.onclick=()=>{ st.f=b.dataset.suf; div.querySelectorAll('[data-suf]').forEach(c=>c.setAttribute('aria-pressed',c===b)); draw(); });
    div.querySelector('#suQ').oninput=e=>{ st.q=e.target.value.trim(); draw(); };
    draw(); });
  sb.rpc('admin_therapist_usage').then(u=>{ if(u.error||!box.isConnected) return; const rows=u.data||[]; const div=document.createElement('div');
    div.innerHTML=`<h2>Therapist use, last 7 days (${rows.length})</h2>${rows.length?`<div class="admwrap"><table class="adm"><tr><th>Therapist</th><th>Board time</th><th>Evenings &amp; weekends</th><th>Bought</th><th></th></tr>${rows.map(t=>{ const share=t.minutes?Math.round(100*t.after_hours/t.minutes):0, flag=t.minutes>=300&&share>=50;
      return `<tr><td>${esc(t.name)}<br><span class="note-text">${esc(t.email)} · HPCSA ${esc(t.hpcsa||'–')}</span></td><td>${fmtMin(t.minutes)}<br><span class="note-text">on ${t.days} day${t.days===1?'':'s'}</span></td><td>${fmtMin(t.after_hours)} (${share}%)</td><td>${fmtMin(t.paid_minutes)} used<br><span class="note-text">${fmtMin(t.credit_min)} left</span></td><td>${flag?'<span class="pill" style="color:#b3261e;border-color:#b3261e">Check: mostly after hours</span>':''}</td></tr>`; }).join('')}</table></div>`:'<p class="note-text">No therapist board time yet.</p>'}`;
    box.appendChild(div); });
  const done=m=>{ toast(m); renderAdmin(); };
  box.querySelectorAll('[data-appr]').forEach(b=>b.onclick=async()=>{ const x=await sb.rpc('admin_review_therapist',{uid:b.dataset.appr,approve:true}); x.error?toast(friendly(x.error)):done('Therapist approved'); });
  box.querySelectorAll('[data-rej]').forEach(b=>b.onclick=async()=>{ if(b.dataset.sure!=='1'){ b.dataset.sure='1'; b.textContent='Tap again to reject'; return; } const x=await sb.rpc('admin_review_therapist',{uid:b.dataset.rej,approve:false}); x.error?toast(friendly(x.error)):done('Therapist rejected'); });
  box.querySelectorAll('[data-paid]').forEach(b=>b.onclick=async()=>{ const x=await sb.rpc('admin_record_payment',{cid:b.dataset.paid,plan:b.dataset.plan,method:'EFT',ref:b.dataset.ref}); x.error?toast(friendly(x.error)):done('Payment recorded: plan switched on'); });
  box.querySelectorAll('[data-rec]').forEach(b=>b.onclick=async()=>{ const id=b.dataset.rec, plan=box.querySelector(`[data-psel="${id}"]`).value, ref=box.querySelector(`[data-ref="${id}"]`).value;
    if(b.dataset.sure!=='1'){ b.dataset.sure='1'; b.textContent='Tap again to confirm'; return; }
    const x=await sb.rpc('admin_record_payment',{cid:id,plan,method:'EFT',ref}); x.error?toast(friendly(x.error)):done('Payment recorded'); });
  box.querySelectorAll('[data-cancel]').forEach(b=>b.onclick=async()=>{ if(b.dataset.sure!=='1'){ b.dataset.sure='1'; b.textContent='Tap again to cancel'; return; } b.disabled=true; b.textContent='Cancelling…';
    if(PAY){ try{ await payCall('cancel',{child_id:b.dataset.cancel}); return done('Plan cancelled. Paystack will take no more payments.'); }catch(e){ if(!/parent|admin/i.test(e.message||'')){ b.disabled=false; return toast(e.message); } } }
    const x=await sb.rpc('admin_cancel',{cid:b.dataset.cancel}); x.error?toast(friendly(x.error)):done(PAY?'Plan cancelled in Khuluma. Also cancel the subscription in Paystack › Recurring › Subscriptions.':'Plan cancelled'); });
}
async function renderDevices(){
  const box=$('#devBox'); if(!box) return; const d=await myDevices();
  if(!d){ box.innerHTML='<p class="note-text" style="margin:0">Device limits are not switched on yet.</p>'; return; }
  box.innerHTML=`<p class="note-text" style="margin:0 0 8px">This login is signed in on ${d.devices.length} of ${d.max} devices. Swaps left this month: ${d.swaps_left}.</p>
    <div class="slist" style="margin-top:0">${d.devices.map(x=>`<div class="kid ${x.this?'on':''}"><span class="who"><b>${esc(x.name)}${x.this?' (this device)':''}</b><span class="note-text" style="margin:0">Last used ${ago(x.last_seen)}</span></span>${x.this?'':`<button class="btn" data-rmdev="${x.id}" ${d.swaps_left?'':'disabled'}>Sign it out</button>`}</div>`).join('')}</div>`;
  box.querySelectorAll('[data-rmdev]').forEach(b=>b.onclick=async()=>{ if(b.dataset.sure!=='1'){ b.dataset.sure='1'; b.textContent='Tap again to sign it out'; return; }
    const r=await sb.rpc('remove_device',{d:b.dataset.rmdev}); if(r.error) toast(friendly(r.error)); else toast('That device was signed out'); renderDevices(); });
}
async function renderTeam(cid){
  const box=$('#teamBox'); if(!box) return; box.innerHTML='<p class="note-text">Loading…</p>';
  const c=kid(cid), lead=c&&c.role==='lead', ther=c&&(['lead','therapist'].includes(c.role)||(c.role==='parent'&&!c.has_therapist)), me=session.user.id;
  const t=await sb.rpc('child_team',{cid});
  if(t.error){ box.innerHTML=`<p class="err">Could not load the team: ${esc(friendly(t.error))}</p>`; return; }
  let h=`<div class="slist">${(t.data||[]).map(p=>`<div><span><b>${esc(p.full_name==="(no name)"?(p.user_id===me?"You":roleName(p.role)):p.full_name)}</b> <span class="pill">${roleName(p.role)}</span>${p.profession?` <span class="note-text" style="margin:0">${esc(p.profession)}</span>`:''}</span>
     <span>${lead&&p.user_id!==me&&p.role==='therapist'?`<button class="btn" data-lead="${p.user_id}">Make lead</button> `:''}${lead&&p.user_id!==me?`<button class="btn" data-rm="${p.user_id}">Remove</button>`:''}</span></div>`).join('')}</div>`;
  if(ther){
    const inv=await sb.from('invites').select('token,email,role,expires_at,accepted_at').eq('child_id',cid).is('accepted_at',null).order('created_at',{ascending:false});
    const pending=(inv.data||[]).filter(i=>new Date(i.expires_at)>new Date());
    h+=`<div class="card" style="margin-top:12px;background:var(--bg)"><h2>Invite someone to ${esc(c.name)}’s board</h2>
      <div class="row" style="border:0;grid-template-columns:minmax(0,1fr) auto auto;padding:0"><input id="ivEmail" type="email" placeholder="their email address" style="font:inherit;padding:10px 12px;border-radius:12px;border:1px solid var(--line);background:var(--surface);color:var(--ink);min-width:0">
      <select id="ivRole" style="width:auto">${c.role==='parent'?'<option value="therapist">Therapist</option><option value="parent">Parent</option>':'<option value="parent">Parent</option><option value="therapist">Therapist</option>'}</select><button class="btn primary" id="ivGo">Create invite</button></div>
      <p class="err" id="ivErr"></p>${lastInvite&&lastInvite.cid===cid?inviteBox(lastInvite):''}
      ${pending.length?`<h2 style="margin-top:12px">Waiting to be accepted</h2><div class="slist" style="margin-top:0">${pending.map(i=>`<div><span>${esc(i.email)} <span class="pill">${roleName(i.role)}</span></span><span><button class="btn" data-link="${i.token}" data-em="${esc(i.email)}" data-ro="${i.role}">Show link</button> <button class="btn" data-cancel="${i.token}">Cancel</button></span></div>`).join('')}</div>`:''}</div>`;
  }
  box.innerHTML=h;
  box.querySelectorAll('[data-rm]').forEach(b=>b.onclick=async()=>{ if(b.dataset.sure!=='1'){ b.dataset.sure='1'; b.textContent='Tap again to remove'; return; }
    const r=await sb.from('child_members').delete().eq('child_id',cid).eq('user_id',b.dataset.rm); if(r.error) toast(friendly(r.error)); renderTeam(cid); });
  box.querySelectorAll('[data-lead]').forEach(b=>b.onclick=async()=>{ const r=await sb.rpc('make_lead',{cid,uid:b.dataset.lead}); if(r.error) toast(friendly(r.error)); await loadMe(); renderAccount(); });
  box.querySelectorAll('[data-cancel]').forEach(b=>b.onclick=async()=>{ await sb.from('invites').delete().eq('token',b.dataset.cancel); renderTeam(cid); });
  box.querySelectorAll('[data-link]').forEach(b=>b.onclick=()=>{ lastInvite={cid,token:b.dataset.link,email:b.dataset.em,role:b.dataset.ro,child:c.name}; renderTeam(cid); });
  if($('#ivGo')) $('#ivGo').onclick=async e=>{ const em=val('ivEmail').toLowerCase(); if(!/^\S+@\S+\.\S+$/.test(em)){ $('#ivErr').textContent='Type a valid email address.'; return; }
    busy(e.target,true); const r=await sb.from('invites').insert({child_id:cid,email:em,role:$('#ivRole').value}).select('token,role,email').single(); busy(e.target,false);
    if(r.error){ $('#ivErr').textContent=friendly(r.error); return; } lastInvite={cid,token:r.data.token,email:em,role:r.data.role,child:c.name}; renderTeam(cid); };
  const cp=$('#ivCopy'); if(cp) cp.onclick=()=>{ const t=$('#ivLink').textContent; (navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>toast('Link copied'),()=>{ const s=getSelection(), r=document.createRange(); r.selectNodeContents($('#ivLink')); s.removeAllRanges(); s.addRange(r); toast('Press copy to copy the link'); }); };
}
function inviteBox(iv){
  const link=SITE+(SITE.includes('?')?'&':'?')+'invite='+iv.token;
  const msg=`Hi! I've set up ${iv.child}'s Khuluma communication board. ${iv.role==='parent'?`Please open this link on ${iv.child}'s iPad and sign up with ${iv.email}:`:`Join ${iv.child}'s therapy team on Khuluma (sign up with ${iv.email}):`} ${link}`;
  return `<div style="margin-top:10px"><p class="note-text" style="margin:0">Send this link to <b>${esc(iv.email)}</b>. It works once and expires in 14 days.</p>
    <div class="invite-link" id="ivLink">${esc(link)}</div>
    <div class="btns" style="margin-top:8px"><button class="btn" id="ivCopy">Copy link</button><a class="btn" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(msg)}">Send on WhatsApp</a><a class="btn" href="mailto:${encodeURIComponent(iv.email)}?subject=${encodeURIComponent(iv.child+'’s Khuluma board')}&body=${encodeURIComponent(msg)}">Send by email</a></div></div>`;
}

async function signOut(wipe){
  await push();
  try{ const d=await myDevices(); const me=d&&d.devices.find(x=>x.this); if(me) await sb.rpc('remove_device',{d:me.id}); }catch(e){}
  profile=null; await sb.auth.signOut(); session=null;
  const was=childId; setChild(''); kids=[]; LS.del('khuluma.cloud.kids'); LS.del('khuluma.cloud.childDevice'); A.setRole('');
  if(wipe){ if(was) LS.del('khuluma.cloud.s.'+was); await A.setData({settings:{}}); }
  $('#settings').hidden=true; showAuth('welcome');
}
})();
