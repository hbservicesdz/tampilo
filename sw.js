// Tampilo — cache + notifications Firebase
importScripts('config.js');
try{
  importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js','https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js');
  firebase.initializeApp(self.TAMPILO_CONFIG.firebase);
  const messaging=firebase.messaging();
  messaging.onBackgroundMessage(p=>{
    if(p.notification)return;
    const d=p.data||{};
    self.registration.showNotification(d.title||'Tampilo',{body:d.body||'',icon:'icon-192.png',badge:'icon-192.png'});
  });
}catch(e){}
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.matchAll({type:'window'}).then(l=>{for(const c of l){if('focus' in c)return c.focus()}return clients.openWindow('./')}))});
const C='tampilo-v4',SHELL=['./','./index.html','./config.js','./manifest.json','./icon-192.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL)).catch(()=>{}));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);if(r.method!=='GET')return;
  const ok=u.origin===location.origin||u.hostname==='www.gstatic.com'||u.hostname==='cdn.jsdelivr.net';
  if(!ok)return;
  e.respondWith(fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp))}return res}).catch(()=>caches.match(r).then(x=>x||(r.mode==='navigate'?caches.match('./index.html'):undefined))));
});
