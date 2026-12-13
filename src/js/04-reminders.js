/* ---------- PRIPOMIENKY ---------- */
const pad2=n=>String(n).padStart(2,"0");
const ymd=d=>`${d.getFullYear()}-${pad2(d.getMonth()+1)}-${pad2(d.getDate())}`;
const RM_DEF={on:false,time:"17:00",meas:true};
const remind=()=>({...RM_DEF,...(LS(K("remind"),{})||{})});
function measDueDate(){
  const b=baseline(); if(!b) return null;
  const last=lastKtw(); const d=new Date(last.d+"T12:00"); d.setDate(d.getDate()+7); return ymd(d);
}
const measDueNow=()=>{const d=measDueDate(); return !!d&&today()>=d};
/* stav pre service worker (ten nevidí localStorage) */
const SWDB={open(){return new Promise((res,rej)=>{try{const r=indexedDB.open("achilles-sw",1);r.onupgradeneeded=()=>r.result.createObjectStore("s");r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)}catch(e){rej(e)}})},
 async put(k,v){const d=await this.open();return new Promise(res=>{const t=d.transaction("s","readwrite");t.objectStore("s").put(v,k);t.oncomplete=()=>{d.close();res()};t.onerror=()=>{d.close();res()}})},
 async get(k){const d=await this.open();return new Promise(res=>{const r=d.transaction("s").objectStore("s").get(k);r.onsuccess=()=>{d.close();res(r.result)};r.onerror=()=>{d.close();res(null)}})}};
function swState(){
  const R=remind(), last=sessions().find(x=>x.status!=="rejected");
  return {on:R.on,time:R.time,meas:R.meas,lastTrain:last?last.d:null,canTrain:!!access().ok&&(TEST||hist().length>0),measDue:measDueDate()};
}
const swReady=()=>("serviceWorker" in navigator)?Promise.race([navigator.serviceWorker.ready,new Promise(r=>setTimeout(()=>r(null),2500))]):Promise.resolve(null);
const NTXT={train:["Achilles – tréning","Dnešný tréning ešte čaká. Asi 10 minút a +1 € za celý tréning."],meas:["Achilles – meranie","Dnes je týždenné meranie koleno k stene. Zavolaj rodiča."]};
async function notifyNow(kind){
  try{
    if(!("Notification" in window)||Notification.permission!=="granted") return false;
    const reg=await swReady(), [t,b]=NTXT[kind], o={body:b,icon:"icon-192.png",tag:"achilles-"+kind,renotify:true};
    if(reg&&reg.showNotification) await reg.showNotification(t,o); else new Notification(t,o);
    const f=(await SWDB.get("flags"))||{}; f[kind]=today(); await SWDB.put("flags",f);
    return true;
  }catch(e){return false}
}
let rmTimers=[], rmLast="";
async function syncReminders(){
  const st=swState(), js=JSON.stringify(st);
  if(js===rmLast) return; rmLast=js;
  try{await SWDB.put("state",st)}catch(e){}
  rmTimers.forEach(clearTimeout); rmTimers=[];
  if(!st.on||!("Notification" in window)||Notification.permission!=="granted") return;
  const [h,m]=st.time.split(":").map(Number), at=new Date(); at.setHours(h,m,0,0);
  const ms=at-Date.now(); if(ms<=0) return;
  const f=(await SWDB.get("flags").catch(()=>null))||{};
  if(st.canTrain&&st.lastTrain!==today()&&f.train!==today()) rmTimers.push(setTimeout(()=>{if(swState().lastTrain!==today()) notifyNow("train")},ms));
  if(st.meas&&st.measDue&&today()>=st.measDue&&f.meas!==today()) rmTimers.push(setTimeout(()=>{if(measDueNow()) notifyNow("meas")},ms+2000));
}
function gcalLink(title,details,startDay,time,durMin,rrule){
  const [h,m]=time.split(":").map(Number), s0=new Date(startDay+"T12:00"); s0.setHours(h,m,0,0);
  const e0=new Date(s0.getTime()+durMin*60000), f=d=>`${d.getFullYear()}${pad2(d.getMonth()+1)}${pad2(d.getDate())}T${pad2(d.getHours())}${pad2(d.getMinutes())}00`;
  let tz="Europe/Bratislava"; try{tz=Intl.DateTimeFormat().resolvedOptions().timeZone||tz}catch(e){}
  return "https://calendar.google.com/calendar/render?action=TEMPLATE&text="+encodeURIComponent(title)+"&details="+encodeURIComponent(details)
    +"&dates="+f(s0)+"/"+f(e0)+"&ctz="+encodeURIComponent(tz)+"&recur="+encodeURIComponent("RRULE:"+rrule);
}
function remindCard(){
  const R=remind(), perm=("Notification" in window)?Notification.permission:"none", bg=LS(K("bgsync"),null);
  const [h,m]=R.time.split(":").map(Number), past=new Date().getHours()*60+new Date().getMinutes()>=h*60+m;
  const tStart=past?ymd(new Date(Date.now()+864e5)):today(), mDue=measDueDate();
  const permTxt={granted:"povolené",denied:"zablokované v telefóne",default:"zatiaľ nepovolené",none:"tento prehliadač ich nepodporuje"}[perm];
  return `<section class="card">
     <span class="who">Pripomienky</span><h2>Tréning a meranie</h2>
     <div class="rmrow"><div class="q"><span>Čas pripomienky</span><input id="rmTime" class="rmtime" type="time" value="${R.time}"></div>
       <label class="chk"><input type="checkbox" id="rmMeas" ${R.meas?"checked":""}> <span>Pripomínať aj týždenné meranie${mDue?` (najbližšie ${fmtD(mDue)})`:""}</span></label></div>
     <div class="q"><span>1. Upozornenia z aplikácie</span>
       <p class="note">Stav: <b>${R.on&&perm==="granted"?"zapnuté":"vypnuté"}</b> · povolenie: ${permTxt}${R.on&&perm==="granted"?` · na pozadí: ${bg===true?"áno":"nie"}`:""}</p>
       <div class="nav wrap3">${R.on&&perm==="granted"?`<button class="ghost small" id="rmOff">Vypnúť</button><button class="ghost small" id="rmTest">Skúšobné upozornenie</button>`:`<button class="primary small" id="rmOn">Zapnúť upozornenia</button>`}</div>
       <p class="note">Presne v nastavený čas pripomenie, kým je aplikácia otvorená alebo v pozadí. Keď je úplne zavretá, Chrome ju kontroluje sám približne raz za niekoľko hodín, takže upozornenie môže prísť neskôr.</p>
       <p class="hint" id="rmMsg" hidden></p></div>
     <div class="q"><span>2. Google Kalendár (najspoľahlivejšie)</span>
       <p class="note">Vytvorí opakovanú udalosť. Telefón pripomenie aj pri zavretej aplikácii. Po kliknutí ulož udalosť v Kalendári.</p>
       <div class="nav wrap3"><a class="btnghost ghost small cal" target="_blank" rel="noopener" href="${gcalLink("Achilles – tréning","Denný tréning v aplikácii Achilles (asi 10 min). Celý tréning = +1 €.",tStart,R.time,15,"FREQ=DAILY")}">Denný tréning ${R.time}</a>
       ${mDue?`<a class="btnghost ghost small cal" target="_blank" rel="noopener" href="${gcalLink("Achilles – meranie koleno k stene","Týždenné meranie v aplikácii Achilles: Rodičovská zóna → Týždenné meranie, 3 merania na nohu.",today()>mDue?today():mDue,R.time,15,"FREQ=WEEKLY")}">Meranie raz týždenne</a>`:`<span class="note">Meranie sa pridá po prvom skríningu.</span>`}</div>
       <p class="note">Po zmene času pridaj udalosti znova a staré v Kalendári zmaž.</p></div>
   </section>`;
}
function bindRemind($){
  const save2=o=>{LSset(K("remind"),{...remind(),...o}); rmLast=""; render()};
  const msg=t=>{const m=$("rmMsg"); if(m){m.textContent=t;m.hidden=false}};
  $("rmTime").onchange=()=>{if(/^\d\d:\d\d$/.test($("rmTime").value)) save2({time:$("rmTime").value})};
  $("rmMeas").onchange=()=>save2({meas:$("rmMeas").checked});
  if($("rmOff")) $("rmOff").onclick=()=>save2({on:false});
  if($("rmTest")) $("rmTest").onclick=async()=>{const ok=await notifyNow("train"); if(!ok) msg("Upozornenie sa nepodarilo zobraziť.")};
  if($("rmOn")) $("rmOn").onclick=async()=>{
    if(!("Notification" in window)) return msg("Tento prehliadač upozornenia nepodporuje. Použi Google Kalendár.");
    let p=Notification.permission; try{ if(p==="default") p=await Notification.requestPermission() }catch(e){}
    if(p!=="granted") return msg("Upozornenia sú zablokované. Telefón: Nastavenia → Aplikácie → Achilles (alebo Chrome) → Upozornenia → povoliť. Potom skús znova.");
    let bg=false;
    try{ const reg=await swReady(); if(reg&&reg.periodicSync){ let ok=true; try{const q=await navigator.permissions.query({name:"periodic-background-sync"}); ok=q.state==="granted"}catch(e){}
      if(ok){ await reg.periodicSync.register("achilles-remind",{minInterval:3*3600*1000}); bg=true } } }catch(e){}
    LSset(K("bgsync"),bg); save2({on:true});
    try{ const reg=await swReady(), o={body:`Pripomeniem tréning každý deň o ${remind().time}.`,icon:"icon-192.png",tag:"achilles-on"};
      if(reg&&reg.showNotification) reg.showNotification("Achilles – upozornenia zapnuté",o); else new Notification("Achilles – upozornenia zapnuté",o) }catch(e){}
  };
}
