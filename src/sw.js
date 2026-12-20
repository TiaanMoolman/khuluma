// Khuluma offline support. build.py copies this file to /sw.js and stamps the version.
// Pages: network first (always the newest Khuluma when online), the saved copy when offline.
// Fonts and the Supabase library: saved after first use. Account, payment and sync calls are never cached.
const VERSION='@@VERSION@@';
const CACHE='khuluma-'+VERSION;
const CORE=['/app/','/','/manifest.webmanifest','/icons/icon-192.png','/icons/apple-touch-icon.png'];
const LIB='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.4/dist/umd/supabase.js';

self.addEventListener('install',e=>{
  e.waitUntil(caches.open(CACHE).then(async c=>{
    for(const u of CORE){ try{ const res=await fetch(new Request(u,{cache:'reload'})); if(res.ok) await c.put(u,await clean(res)); }catch(err){} }
    try{ await c.add(new Request(LIB,{mode:'no-cors'})); }catch(err){}
  }).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('khuluma-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});

const NEVER=/supabase\.co|paystack|resend|\/functions\/v1\//i;
// Symbol pictures live in their own store that survives app updates (they never change name)
const SYMC='ksym-1';
const SAVED=/^https:\/\/(fonts\.googleapis\.com|fonts\.gstatic\.com|cdn\.jsdelivr\.net)\//;

// Safari refuses saved pages that came through a redirect: store a clean copy
async function clean(res){ if(!res||!res.redirected) return res; const b=await res.blob(); return new Response(b,{status:res.status,statusText:res.statusText,headers:res.headers}); }
function timeout(ms){ return new Promise((_,rej)=>setTimeout(()=>rej(new Error('timeout')),ms)); }

self.addEventListener('fetch',e=>{
  const req=e.request, url=new URL(req.url);
  if(req.method!=='GET'||NEVER.test(req.url)||/\.mp4$/.test(url.pathname)) return; // videos stream with range requests: leave them to the browser
  if(req.mode==='navigate'){
    e.respondWith((async()=>{
      const c=await caches.open(CACHE);
      try{ const res=await Promise.race([fetch(req),timeout(5000)]); if(res&&res.ok){ const ok=await clean(res); c.put(url.pathname==='/app'?'/app/':req,ok.clone()); return ok; } return res; }
      catch(err){ return clean((await c.match(req,{ignoreSearch:true}))||(url.pathname.startsWith('/app')?await c.match('/app/'):await c.match('/'))||(await c.match('/app/'))||Response.error()); }
    })());
    return;
  }
  if(url.origin===self.location.origin&&(url.pathname.startsWith('/sym/')||url.pathname.startsWith('/voice/'))){   // pictures and child-voice recordings never change once published: keep them
    e.respondWith((async()=>{ const c=await caches.open(SYMC), hit=await c.match(req); if(hit) return hit;
      try{ const res=await fetch(req); if(res&&res.ok) c.put(req,res.clone()); return res; }catch(err){ return Response.error(); } })());
    return;
  }
  if(SAVED.test(req.url)||url.origin===self.location.origin){
    e.respondWith((async()=>{
      const c=await caches.open(CACHE), hit=await c.match(req);
      const net=fetch(req).then(res=>{ if(res&&(res.ok||res.type==='opaque')) c.put(req,res.clone()); return res; }).catch(()=>hit);
      return hit||net;
    })());
  }
});
