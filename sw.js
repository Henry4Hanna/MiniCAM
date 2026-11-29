/* MINI CAM offline cache — by Ryan Nguyen */
const V='minicam-v89';
const CORE=['./','index.html','app/01-core.js','app/02-ops.js','app/03-sim-setup.js','app/04-wire-grind.js','app/05-projects-fixtures.js','app/06-help-lathe.js','app/07-cad.js','app/08-cad3d-cam.js','app/09-model3d.js','app/10-shop.js','app/11-backup.js','engine.js','solid.js','simwasm.js','geowasm.js','opsref.js','lessons.js','manifest.json','icon-192.png','icon-512.png','icon-180.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;
 e.respondWith(caches.open(V).then(async c=>{const hit=await c.match(r,{ignoreSearch:true});
  const net=fetch(r).then(res=>{if(res&&(res.ok||res.type==='opaque'))c.put(r,res.clone());return res;}).catch(()=>hit);
  return hit||net;}));});
