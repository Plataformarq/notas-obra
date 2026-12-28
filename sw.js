// Guarda a app no telemóvel para abrir sem rede. Nunca guarda pedidos ao servidor.
const V='notas-obra-13',F=['./','app.webmanifest','icone-192.png','icone-512.png','icone-recorte-512.png','icone-180.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(l=>Promise.all(l.filter(k=>k.startsWith('notas-obra-')&&k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);if(q.method!=='GET')return;const nossa=u.origin===location.origin&&u.href.startsWith(self.registration.scope)&&!/controlo/.test(u.pathname),letra=/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);if(!nossa&&!letra)return;
 const k=q.mode==='navigate'?'./':q,ic=nossa&&/webmanifest$|icone-/.test(u.pathname); // ícone e manifesto: primeiro a versão online, senão o Android instala os antigos
 e.respondWith(caches.open(V).then(async c=>{const g=await c.match(k),r=fetch(q,nossa?{cache:'no-cache'}:{}).then(x=>{if(x.ok)c.put(k,x.clone());return x});if(g&&ic)return r.catch(()=>g);if(g){e.waitUntil(r.catch(()=>{}));return g}return r}))});
// Fotografias enviadas em segundo plano: marca como enviadas as que o servidor confirmou. As outras seguem quando a app abrir
const marca=async g=>{const ids=[];for(const r of await g.matchAll()){try{const x=await(await r.responseReady).json();if(x.success)ids.push(new URL(r.request.url).searchParams.get('f'))}catch{}}
 if(ids.length)await new Promise((ok,no)=>{const a=indexedDB.open('notas-obra');a.onupgradeneeded=()=>a.transaction.abort();a.onerror=()=>no(a.error);a.onsuccess=()=>{const t=a.result.transaction('fotos','readwrite'),l=t.objectStore('fotos');for(const i of ids){const q=l.get(i);q.onsuccess=()=>{if(q.result?.est==='tel')l.put({...q.result,est:'env'})}}t.oncomplete=()=>{a.result.close();ok()};t.onerror=()=>no(t.error)}});
 for(const c of await self.clients.matchAll())c.postMessage('fundo');return ids.length};
self.addEventListener('backgroundfetchsuccess',e=>e.waitUntil(marca(e.registration).then(n=>e.updateUI({title:'Notas de obra: '+(n===1?'1 fotografia enviada':n+' fotografias enviadas')}))));
self.addEventListener('backgroundfetchfail',e=>e.waitUntil(marca(e.registration).then(()=>e.updateUI({title:'Notas de obra: abre a app para acabar de enviar'}))));
self.addEventListener('backgroundfetchabort',e=>e.waitUntil(marca(e.registration)));
self.addEventListener('backgroundfetchclick',e=>e.waitUntil(self.clients.matchAll({type:'window'}).then(l=>l[0]?l[0].focus():self.clients.openWindow('./'))));
