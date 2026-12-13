/* ---------- RODIČ: PIN ---------- */
// PIN: PBKDF2-SHA256 so soľou (WebCrypto); starý formát (reťazec ph) sa prijme a pri prvom správnom zadaní prevedie
const ph=x=>{let h=5381;for(const c of "achilles:"+x)h=((h<<5)+h+c.charCodeAt(0))|0;return String(h)};
const hasPin=()=>!!LS(K("pin"),null);
const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("");
async function pbk(pin,salt,it){const k=await crypto.subtle.importKey("raw",new TextEncoder().encode(pin),"PBKDF2",false,["deriveBits"]);
  return hex(await crypto.subtle.deriveBits({name:"PBKDF2",hash:"SHA-256",salt:new TextEncoder().encode(salt),iterations:it},k,256))}
async function pinMake(pin){try{const s0=hex(crypto.getRandomValues(new Uint8Array(16))), it=150000; return {v:2,s:s0,i:it,h:await pbk(pin,s0,it)}}catch(e){return ph(pin)}}
async function pinCheck(pin,st){if(typeof st==="string") return ph(pin)===st; try{return await pbk(pin,st.s,st.i)===st.h}catch(e){return false}}
const PIN_TRIES=5;
const pinLock=()=>{const f=LS(K("pinfail"),{n:0,until:0}); return Math.max(0,(f.until||0)-Date.now())};
function askPin(cb,title="Potvrdenie rodičom"){
  const pin=LS(K("pin"),null); if(!pin) return cb();
  const m=document.createElement("div"); m.className="modal";
  m.innerHTML=`<div class="card" role="dialog" aria-label="${esc(title)}"><span class="who">Rodič</span><h2>${esc(title)}</h2>
    <label class="lbl" for="pinIn">PIN</label><input id="pinIn" class="pin" type="password" inputmode="numeric" maxlength="4" autocomplete="off">
    <p class="hint" id="pinErr" hidden>Nesprávny PIN.</p>
    <div class="nav"><button class="ghost" id="pinNo">Zrušiť</button><button class="primary" id="pinOk">Potvrdiť</button></div></div>`;
  document.body.appendChild(m); const i=m.querySelector("#pinIn"), er=m.querySelector("#pinErr"), okB=m.querySelector("#pinOk"); i.focus();
  const lockMsg=()=>{const ms=pinLock(); if(!ms) return false; er.textContent=`Veľa nesprávnych pokusov. Skús znova o ${Math.ceil(ms/60000)} min.`; er.hidden=false; i.value=""; return true};
  lockMsg();
  let busy=false;
  const ok=async()=>{ if(busy||lockMsg()) return; busy=true; okB.disabled=true;
    const good=await pinCheck(i.value,pin); busy=false; okB.disabled=false;
    if(good){ LSset(K("pinfail"),{n:0,until:0}); if(typeof pin==="string"){const nw=await pinMake(i.value); LSset(K("pin"),nw)} m.remove(); cb(); return }
    const f=LS(K("pinfail"),{n:0,until:0}); f.n=(f.n||0)+1;
    if(f.n%PIN_TRIES===0) f.until=Date.now()+Math.min(60,5*2**(f.n/PIN_TRIES-1))*60000;
    LSset(K("pinfail"),f);
    if(!lockMsg()){er.textContent=`Nesprávny PIN. Zostáva ${PIN_TRIES-f.n%PIN_TRIES} ${PIN_TRIES-f.n%PIN_TRIES===1?"pokus":"pokusy"} pred dočasným zablokovaním.`;er.hidden=false;i.value="";i.focus()} };
  okB.onclick=ok; i.onkeydown=e=>{if(e.key==="Enter")ok(); if(e.key==="Escape")m.remove()};
  m.querySelector("#pinNo").onclick=()=>m.remove();
}
/* videá v IndexedDB (len v tomto prehliadači) */
const IDB={db:null,
 open(){return new Promise((res,rej)=>{if(this.db)return res(this.db);try{const r=indexedDB.open(TEST?"achilles-test":"achilles",1);r.onupgradeneeded=()=>r.result.createObjectStore("v");r.onsuccess=()=>{this.db=r.result;res(this.db)};r.onerror=()=>rej(r.error)}catch(e){rej(e)}})},
 async put(k,v){const d=await this.open();return new Promise((res,rej)=>{const t=d.transaction("v","readwrite");t.objectStore("v").put(v,k);t.oncomplete=()=>res();t.onerror=()=>rej(t.error)})},
 async get(k){const d=await this.open();return new Promise((res,rej)=>{const r=d.transaction("v").objectStore("v").get(k);r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})},
 async del(k){try{const d=await this.open();return new Promise(res=>{const t=d.transaction("v","readwrite");t.objectStore("v").delete(k);t.oncomplete=()=>res();t.onerror=()=>res()})}catch(e){}}
};
const VMODES=[["auto","Prvých 14 dní (odporúčané)"],["on","Vždy"],["off","Vypnuté"]];
function verifyOn(){
  const m=LS(K("verify"),"auto"); if(m==="on") return true; if(m==="off") return false;
  const ss=sessions().filter(s=>s.status!=="rejected"); if(!ss.length) return true;
  return dayDiff(today(),ss[ss.length-1].d)<14;
}
/* ---------- KONTROLNÉ FOTKY ---------- */
const PH_DEF={on:true,n:2};
const photoCfg=()=>({...PH_DEF,...(LS(K("photo"),{})||{})});
let camOK=null;
async function camPermission(){
  // volá sa z ťuknutia na Štart: raz si vypýta povolenie kamery a hneď ju vypne
  if(!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia)){camOK=false;return false}
  try{const st=await navigator.mediaDevices.getUserMedia({video:{facingMode:"user"},audio:false}); st.getTracks().forEach(t=>t.stop()); camOK=true}catch(e){camOK=false}
  return camOK;
}
async function snapPhoto(meta){
  if(document.hidden||camOK===false) {T.photoFail=(T.photoFail||0)+1; return}
  let st=null;
  try{
    st=await navigator.mediaDevices.getUserMedia({video:{facingMode:"user",width:{ideal:640},height:{ideal:480}},audio:false});
    const v=document.createElement("video"); v.muted=true; v.playsInline=true; v.setAttribute("playsinline",""); v.srcObject=st; await v.play();
    await new Promise(r=>setTimeout(r,1200)); // expozícia kamery sa ustáli
    const w=480, h=Math.round(w*(v.videoHeight||480)/(v.videoWidth||640)), c=document.createElement("canvas"); c.width=w; c.height=h;
    const g=c.getContext("2d"); g.drawImage(v,0,0,w,h);
    const bl=await new Promise(r=>c.toBlob(r,"image/jpeg",.72));
    const id="p"+Date.now(); await IDB.put(id,bl);
    (T.photos=T.photos||[]).push({id,...meta,t:new Date().toTimeString().slice(0,5)}); saveRun();
    phToast();
  }catch(e){T.photoFail=(T.photoFail||0)+1}
  finally{if(st) st.getTracks().forEach(t=>t.stop())}
}
// médiá neuloženého tréningu a siroty (appka zatvorená počas tréningu) sa mažú
function dropMedia(){if(T.vid) IDB.del(T.vid); (T.photos||[]).forEach(f=>IDB.del(f.id)); T.vid=null; T.photos=[]}
async function cleanMedia(){
  try{const d=await IDB.open(), keys=await new Promise((res,rej)=>{const q=d.transaction("v").objectStore("v").getAllKeys();q.onsuccess=()=>res(q.result||[]);q.onerror=()=>rej(q.error)});
    const keep=new Set(); sessions().forEach(x=>{if(x.status==="pending"){if(x.vid) keep.add(x.vid);(x.photos||[]).forEach(f=>keep.add(f.id))}});
    LS(K("cex"),[]).forEach(c=>{if(c.photo) keep.add(c.photo)});
    const rn=LS(K("run"),null); if(rn){if(rn.vid) keep.add(rn.vid);(rn.photos||[]).forEach(f=>keep.add(f.id))}
    const busy=view==="train"||view==="done"; if(busy){if(T.vid) keep.add(T.vid);(T.photos||[]).forEach(f=>keep.add(f.id))}
    keys.filter(k=>!keep.has(k)).forEach(k=>IDB.del(k))}catch(e){}
}
function phToast(){try{const d=document.createElement("div");d.className="phtoast";d.textContent="Kontrolná fotka uložená";document.body.appendChild(d);setTimeout(()=>d.remove(),2200)}catch(e){}}
function newTraining(){
  buildPlan();
  const timed=PLAN.map((p,i)=>EX[p.ei].dur?i:-1).filter(i=>i>=0);
  T={i:0,phase:"ready",left:0,end:0,run:false,spoken:true,check:verifyOn()?timed[Math.floor(Math.random()*timed.length)]:-1,vid:null,vidDone:false,novid:false,away:0,awayMsg:false,photos:[],photoFail:0,photoAt:[]};
  const pc=photoCfg();
  if(pc.on){ const pool=timed.filter(i=>i!==T.check); for(let k=0;k<Math.min(pc.n,pool.length);k++){ const j=Math.floor(Math.random()*pool.length); T.photoAt.push(pool.splice(j,1)[0]) } }
}
