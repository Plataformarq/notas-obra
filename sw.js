// Guarda a app no telemóvel para abrir sem rede. Nunca guarda pedidos ao servidor.
const V='notas-obra-5',F=['./','app.webmanifest','icone-192.png','icone-512.png','icone-recorte-512.png','icone-180.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(l=>Promise.all(l.filter(k=>k.startsWith('notas-obra-')&&k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);if(q.method!=='GET')return;const nossa=u.origin===location.origin&&u.href.startsWith(self.registration.scope)&&!/controlo/.test(u.pathname),letra=/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);if(!nossa&&!letra)return;
 const k=q.mode==='navigate'?'./':q;
 e.respondWith(caches.open(V).then(async c=>{const g=await c.match(k),r=fetch(q).then(x=>{if(x.ok)c.put(k,x.clone());return x});if(g){e.waitUntil(r.catch(()=>{}));return g}return r}))});
