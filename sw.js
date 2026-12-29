importScripts('https://www.gstatic.com/firebasejs/9.23.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/9.23.0/firebase-database-compat.js');
const SW_CFG={apiKey:"AIzaSyC-SWBq7njDFRsfqSPZvuqKx69aFCizp68",authDomain:"garden-okean.firebaseapp.com",databaseURL:"https://garden-okean-default-rtdb.firebaseio.com",projectId:"garden-okean",storageBucket:"garden-okean.firebasestorage.app",messagingSenderId:"431821204394",appId:"1:431821204394:web:75ef4b17f7330f3b0d59d3"};
let fbReady=null;
function fbInit(){if(fbReady)return fbReady;firebase.initializeApp(SW_CFG);fbReady=firebase.database().ref('push_last');return fbReady;}
self.addEventListener('install',e=>{self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(self.clients.claim())});
self.addEventListener('push',e=>{e.waitUntil(handlePush())});
async function handlePush(){
  try{
    const ref=fbInit();
    const snap=await ref.get();
    const all=snap.val()||{};
    let best=null;
    for(const k in all){const v=all[k];if(v&&v.ts&&(!best||v.ts>best.ts))best=v;}
    if(!best)return;
    const body=((best.name?best.name+': ':'')+(best.text||'')).slice(0,140);
    await self.registration.showNotification('Кофейня Океан — '+(best.cname||'Чат'),{
      body:body,icon:'./icons/icon-192.png',badge:'./icons/icon-192.png',
      tag:'okean-'+(best.cid||'x'),renotify:true,data:{cid:best.cid||''}
    });
  }catch(e){}
}
self.addEventListener('notificationclick',e=>{
  e.notification.close();
  e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(list=>{
    for(const c of list){if('focus' in c)return c.focus();}
    return clients.openWindow('./');
  }));
});
const CACHE='okean-pwa-v2';
const ASSETS=['./','./index.html','./manifest.json','./icons/icon-192.png','./icons/icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const u=new URL(e.request.url);
  if(u.origin!==self.location.origin)return;
  e.respondWith(fetch(e.request).then(r=>{const cp=r.clone();caches.open(CACHE).then(c=>c.put(e.request,cp)).catch(()=>{});return r;}).catch(()=>caches.match(e.request,{ignoreSearch:true})));
});
