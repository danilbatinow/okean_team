importScripts('https://www.gstatic.com/firebasejs/9.23.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/9.23.0/firebase-database-compat.js');
const SW_CFG={apiKey:"AIzaSyBQq0jb39v2nWuKAIjb-eMFQRjvEaI4PmM",authDomain:"okean-team.firebaseapp.com",databaseURL:"https://okean-team-default-rtdb.firebaseio.com",projectId:"okean-team",storageBucket:"okean-team.firebasestorage.app",messagingSenderId:"233834165768",appId:"1:233834165768:web:7e47c43713c7faad8643bd"};
let fbReady=null;
function fbInit(){if(fbReady)return fbReady;firebase.initializeApp(SW_CFG);fbReady=firebase.database().ref('push_last');return fbReady;}
self.addEventListener('install',e=>{self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(self.clients.claim())});
self.addEventListener('push',e=>{e.waitUntil(handlePush(e))});
function idbMuted(){return new Promise(res=>{let done=false;const fin2=v=>{if(!done){done=true;res(v||[]);}};try{const rq=self.indexedDB.open('gkmute',1);rq.onupgradeneeded=()=>{try{rq.result.createObjectStore('s')}catch(e){}};rq.onsuccess=()=>{try{const tx=rq.result.transaction('s','readonly');const q2=tx.objectStore('s').get('list');q2.onsuccess=()=>fin2(q2.result||[]);q2.onerror=()=>fin2([]);}catch(e){fin2([])}};rq.onerror=()=>fin2([]);setTimeout(()=>fin2([]),400);}catch(e){fin2([])}});}
function idbUid(){return new Promise(res=>{let done=false;const fin2=v=>{if(!done){done=true;res(v||null);}};try{const rq=self.indexedDB.open('gkmute',1);rq.onupgradeneeded=()=>{try{rq.result.createObjectStore('s')}catch(e){}};rq.onsuccess=()=>{try{const tx=rq.result.transaction('s','readonly');const q2=tx.objectStore('s').get('uid');q2.onsuccess=()=>fin2(q2.result||null);q2.onerror=()=>fin2(null);}catch(e){fin2(null)}};rq.onerror=()=>fin2(null);setTimeout(()=>fin2(null),400);}catch(e){fin2(null)}});}
async function handlePush(ev){
  try{
    const ref=fbInit();
    const snap=await ref.get();
    const all=snap.val()||{};
    let best=null;
    let pl=null;try{pl=ev&&ev.data?await ev.data.json():null;}catch(err){}
    if(pl&&(pl.gk||pl.nav||pl.cid))best=Object.assign({},pl.gk||pl);
    if(!best)for(const k in all){const v=all[k];if(v&&v.ts&&(!best||v.ts>best.ts))best=v;}
    if(!best)return;
    const myUid=await idbUid();
    if(best.by&&myUid&&best.by===myUid)return;
    const muted=await idbMuted();
    if(best.cid&&muted.indexOf(best.cid)>=0)return;
    const body=((best.name?best.name+': ':'')+(best.text||'')).slice(0,140);
    await self.registration.showNotification('Кофейня Океан — '+(best.cname||'Чат'),{
      body:body,icon:'./icons/icon-192.png',badge:'./icons/icon-192.png',
      tag:'okean-'+(best.cid||'x'),renotify:true,data:{cid:best.cid||'',nav:best.nav||''}
    });
  }catch(e){}
}
self.addEventListener('notificationclick',e=>{
  e.notification.close();
  const nav=(e.notification.data&&e.notification.data.nav)||'';
  e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(list=>{
    const SCOPE=self.registration.scope;
    for(const c of list){
      try{const u=new URL(c.url);
        if(u.origin===self.location.origin&&u.href.startsWith(SCOPE)&&'focus' in c){c.focus();if(nav)try{c.postMessage({type:'gk_go',nav:nav});}catch(err){}return;}
      }catch(err){}
    }
    return clients.openWindow(nav?'./?go='+encodeURIComponent(nav):'./');
  }));
});
const CACHE='okean-pwa-v26';
const ASSETS=['./','./index.html','./manifest.json','./icons/icon-192.png','./icons/icon-512.png','https://www.gstatic.com/firebasejs/9.23.0/firebase-app-compat.js','https://www.gstatic.com/firebasejs/9.23.0/firebase-database-compat.js','https://www.gstatic.com/firebasejs/9.23.0/firebase-auth-compat.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>Promise.all(ASSETS.map(a=>c.add(a).catch(()=>{})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const u=new URL(e.request.url);
  if(u.origin!==self.location.origin&&u.origin!=='https://www.gstatic.com')return;
  e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(c=>{
    const net=fetch(e.request).then(r=>{try{if(r&&(r.ok||r.type==='opaque')){const cp=r.clone();caches.open(CACHE).then(cc=>cc.put(e.request,cp));}}catch(x){}return r;}).catch(()=>c||Response.error());
    if(c){e.waitUntil(net);return c;}
    return net;
  }));
});
