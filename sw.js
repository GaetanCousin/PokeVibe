// Jeu hors connexion. Le réseau passe toujours en premier pour la page et les images : une mise à jour est donc visible dès le rechargement.
// Les fichiers en ?v= ne changent jamais sous le même nom : ils sont servis depuis la copie locale.
const CACHE='estran',SLOW=4000;
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.add('./')).catch(()=>{}))});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
const own=u=>u.origin===location.origin&&u.pathname.startsWith(new URL('./',location).pathname),font=u=>/(^|\.)(googleapis|gstatic)\.com$/.test(u.hostname)&&u.hostname.startsWith('fonts.');
const keep=async(req,res)=>{if(res&&(res.ok||res.type==='opaque'))await (await caches.open(CACHE)).put(req,res.clone());return res};
async function newest(req,key){const c=await caches.open(CACHE),old=await c.match(key,{ignoreVary:true});const net=fetch(req,{cache:'no-cache'}).then(async r=>{if(r.ok)await c.put(key,r.clone());return r});
 if(!old)return net;return Promise.race([net.catch(()=>old),new Promise(r=>setTimeout(()=>r(old),SLOW))]).then(r=>r.ok?r:old)}
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||!own(u)&&!font(u))return;
 // Mise à jour demandée : le réseau d'abord, sans limite de temps ; la copie locale seulement s'il ne répond pas du tout
 if(u.searchParams.has('maj')){if(r.mode==='navigate'){const key=new URL('./',location).href;e.respondWith(fetch(new Request(r.url,{credentials:'same-origin'}),{cache:'no-store'}).then(async s=>{if(!s.ok)throw 0;await (await caches.open(CACHE)).put(key,s.clone());return s}).catch(async()=>await caches.match(key,{ignoreVary:true})||Response.error()))}return}
 if(r.mode==='navigate')return e.respondWith(newest(new Request(r.url,{credentials:'same-origin'}),new URL('./',location).href));
 if(font(u)||u.searchParams.has('v'))return e.respondWith(caches.match(r,{ignoreVary:true}).then(m=>m||fetch(r).then(s=>keep(r,s))));
 e.respondWith(newest(r,r.url))});
// La page envoie la liste de ce qu'elle utilise : on complète la copie (une police absente n'empêche pas de jouer), puis on retire les anciennes versions
self.addEventListener('message',e=>{if(!e.data?.files)return;e.waitUntil((async()=>{const c=await caches.open(CACHE),want=new Set(e.data.files.map(f=>new URL(f,location).href));let miss=0;
 for(const f of want)if(!await c.match(f,{ignoreVary:true}))try{const r=await fetch(f,{mode:new URL(f).origin===location.origin?'same-origin':'cors'});if(!r.ok)throw 0;await c.put(f,r)}catch{if(new URL(f).origin===location.origin)miss++}
 if(!miss)for(const q of await c.keys()){const u=new URL(q.url);if(u.searchParams.has('v')&&!want.has(q.url))await c.delete(q)}
 e.source?.postMessage({ready:!miss,files:want.size})})())});
