const C="achilles-2026-12-13-20";
const FILES=["./","index.html","manifest.webmanifest","icon-192.png","icon-512.png","fonts/saira-400-latin-ext.woff2","fonts/saira-400-latin.woff2","fonts/saira-600-latin-ext.woff2","fonts/saira-600-latin.woff2","fonts/saira-700-latin-ext.woff2","fonts/saira-700-latin.woff2","fonts/saira-condensed-600-latin-ext.woff2","fonts/saira-condensed-600-latin.woff2","fonts/saira-condensed-800-latin-ext.woff2","fonts/saira-condensed-800-latin.woff2"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{
  if(e.request.method!=="GET") return;
  const u=new URL(e.request.url);
  if(e.request.mode==="navigate"||u.pathname.endsWith("/")||u.pathname.endsWith("index.html")){
    // najprv sieť (nová verzia), pri výpadku uložená verzia
    e.respondWith(Promise.race([fetch(e.request,{cache:"no-store"}),new Promise((_,rj)=>setTimeout(()=>rj(0),2500))])
      .then(r=>{if(r&&r.ok){const c2=r.clone();caches.open(C).then(c=>c.put("index.html",c2))} return r})
      .catch(()=>caches.match("index.html")));
    return;
  }
  e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request)));
});
// --- pripomienky ---
const db=()=>new Promise((res,rej)=>{const r=indexedDB.open("achilles-sw",1);r.onupgradeneeded=()=>r.result.createObjectStore("s");r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});
const get=async k=>{const d=await db();return new Promise(res=>{const q=d.transaction("s").objectStore("s").get(k);q.onsuccess=()=>{d.close();res(q.result)};q.onerror=()=>{d.close();res(null)}})};
const put=async(k,v)=>{const d=await db();return new Promise(res=>{const x=d.transaction("s","readwrite");x.objectStore("s").put(v,k);x.oncomplete=()=>{d.close();res()};x.onerror=()=>{d.close();res()}})};
const p2=n=>String(n).padStart(2,"0"), ymd=d=>`${d.getFullYear()}-${p2(d.getMonth()+1)}-${p2(d.getDate())}`;
async function check(){
  const st=await get("state"); if(!st||!st.on) return;
  const now=new Date(), t=ymd(now), [h,m]=st.time.split(":").map(Number);
  if(now.getHours()*60+now.getMinutes()<h*60+m) return;
  const f=(await get("flags"))||{};
  if(st.canTrain&&st.lastTrain!==t&&f.train!==t){
    await self.registration.showNotification("Achilles – tréning",{body:"Dnešný tréning ešte čaká. Asi 10 minút a +1 € za celý tréning.",icon:"icon-192.png",tag:"achilles-train"}); f.train=t;
  }
  if(st.meas&&st.measDue&&t>=st.measDue&&f.meas!==t){
    await self.registration.showNotification("Achilles – meranie",{body:"Dnes je týždenné meranie koleno k stene. Zavolaj rodiča.",icon:"icon-192.png",tag:"achilles-meas"}); f.meas=t;
  }
  await put("flags",f);
}
self.addEventListener("periodicsync",e=>{if(e.tag==="achilles-remind") e.waitUntil(check())});
self.addEventListener("notificationclick",e=>{e.notification.close();e.waitUntil(self.clients.matchAll({type:"window",includeUncontrolled:true}).then(cs=>{for(const c of cs) if("focus" in c) return c.focus(); return self.clients.openWindow("./")}))});
