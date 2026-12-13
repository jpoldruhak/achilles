/* časovač */
const SAY=[
 "Čelom k stene, dlane na stene. Zadné koleno vystreté, päta na zemi. Posuň boky k stene.",
 "Čelom k stene. Zadná noha bližšie, pokrč obe kolená, päta ostáva na zemi.",
 "Stoj na hrane schodu, drž sa zábradlia a pomaly spusti päty dolu.",
 "Choď po pätách, špičky čo najvyššie. Dvadsať krokov.",
 "Hlboký drep, päty celé na zemi, chrbát rovno."
];
EX.forEach((e,i)=>{e.say=SAY[i];e.fig=FIGS[i]});
{const ord=[3,0,1,2,4].map(i=>EX[i]); EX.splice(0,EX.length,...ord);}
const BASE=EX.slice(); // zabudované cviky; EX = aktívny zoznam (zapnuté zabudované + vlastné), zostaví applyEx()
applyEx();
const NUM=["","jeden","dva","tri","štyri","päť","šesť","sedem","osem","deväť","desať"];
const PREP=10, PR=()=>TEST&&FAST?3:PREP;
let T={i:0,phase:"ready",left:0,end:0,run:false,spoken:true}, tick=null, actx=null, wake=null;
let VOICE=(()=>{try{return localStorage.getItem("achilles-voice")!=="0"}catch(e){return true}})();
function beep(f=880,ms=180){try{actx=actx||new (window.AudioContext||window.webkitAudioContext)();if(actx.state==="suspended")actx.resume();const o=actx.createOscillator(),g=actx.createGain();o.frequency.value=f;o.connect(g);g.connect(actx.destination);g.gain.setValueAtTime(.25,actx.currentTime);g.gain.exponentialRampToValueAtTime(.001,actx.currentTime+ms/1000);o.start();o.stop(actx.currentTime+ms/1000)}catch(e){}}
async function lock(on){try{if(on&&!wake&&navigator.wakeLock){wake=await navigator.wakeLock.request("screen");wake.addEventListener("release",()=>{wake=null})}if(!on&&wake){await wake.release();wake=null}}catch(e){}}

let spTok=0;
const hasVoice=()=>VOICE&&!!(skVoice||(skVoice=pickVoice()));
function speakT(text,cb,force){
  const tok=++spTok; let done=false, sf=null;
  const d=()=>{if(done)return;done=true;clearTimeout(sf);jTalk(false);if(tok===spTok&&cb)cb()};
  if(force&&!skVoice) skVoice=pickVoice();
  if(!(force?skVoice:hasVoice())){ if(cb) setTimeout(d,0); return; }
  try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.voice=skVoice;u.lang=skVoice.lang;u.rate=1.02;u.onstart=()=>jTalk(true);u.onend=d;u.onerror=d;speechSynthesis.speak(u);jTalk(true);sf=setTimeout(d,text.split(/\s+/).length*600+3000)}catch(e){d()}
}
function hush(){spTok++;jTalk(false);try{speechSynthesis.cancel()}catch(e){}}

function startTimer(sec){T.left=sec;T.end=Date.now()+sec*1000;T.run=true;clearInterval(tick);tick=setInterval(onTick,200)}
// rozpracovaný tréning: uloží sa po každej sérii, aby ho nezmazalo zabitie appky v pozadí (Xiaomi)
const RUN_KEYS=["i","done","skipped","check","vid","vidDone","novid","away","photos","photoFail","photoAt","h0"];
function saveRun(fin){if(!PLAN.length) return; const o={d:today(),of:PLAN.length,fin:!!fin}; RUN_KEYS.forEach(k=>o[k]=T[k]); LSset(K("run"),o)}
function clearRun(){try{localStorage.removeItem(K("run"))}catch(e){}}
function pendingRun(){const r=LS(K("run"),null); if(!r) return null; if(r.d!==today()||!(r.done>0)){clearRun(); return null} return r}
function resumeRun(r){
  newTraining(); if(PLAN.length!==r.of){clearRun(); return go("home")}
  RUN_KEYS.forEach(k=>{if(r[k]!==undefined) T[k]=r[k]}); T.away=(r.away||0)+1; T.photos=T.photos||[];
  if(r.fin) return go("done");
  T.phase="ready"; go("train");
}
function dropRun(){const r=pendingRun(); if(r){if(r.vid) IDB.del(r.vid); (r.photos||[]).forEach(f=>IDB.del(f.id))} clearRun()}
function prep(){
  saveRun();
  const p=PLAN[T.i], ex=EX[p.ei];
  if(T.i===T.check&&!T.vidDone){clearInterval(tick);T.run=false;T.phase="verify";hush();renderTrain();speakT("Kontrolná séria. Nahraj krátke video, ako robíš tento cvik.");return}
  T.phase="prep"; T.spoken=false; startTimer(PR()); renderTrain();
  const side=p.side?(p.side==="L"?"Ľavá noha":"Pravá noha")+(ex.back?" vzadu.":"."):"Obe nohy.";
  const newEx=T.i===0||PLAN[T.i-1].ei!==p.ei;
  speakT(newEx?`${ex.name}. ${ex.say} ${side}`:side,()=>{T.spoken=true; if(T.phase==="prep"&&T.run&&T.left===0){clearInterval(tick);work()}});
}
function work(){
  const ex=EX[PLAN[T.i].ei]; hush();
  if(ex.dur){beep(880,260);T.phase="work";startTimer(D(ex));
    if(T.photoAt&&T.photoAt.includes(T.i)){ const ii=T.i, p=PLAN[ii], dly=D(ex)*1000*(.3+Math.random()*.4);
      setTimeout(()=>{ if(view==="train"&&T.phase==="work"&&T.i===ii&&T.run) snapPhoto({ex:ex.name,side:p.side,set:p.set}); else T.photoMiss=(T.photoMiss||0)+1 },dly) } }
  else {clearInterval(tick);T.phase="manual";T.run=false;T.mStart=Date.now();beep(880,260)}
  renderTrain();
}
function onTick(){
  if(!T.run) return;
  const left=Math.max(0,Math.ceil((T.end-Date.now())/1000));
  if(left!==T.left){
    T.left=left;
    if(T.phase==="prep"&&left<=3&&left>0) beep(660,90);
    if(T.phase==="work"&&left<=10&&left>0){ if(hasVoice()) speakT(NUM[left]); else if(left<=3) beep(660,90); }
    updateClock();
  }
  if(left===0){
    if(T.phase==="prep"&&T.spoken){clearInterval(tick);work()}
    else if(T.phase==="work"){clearInterval(tick);endWork()}
  }
}
function endWork(counted=true){beep(990,350); if(counted) T.done=(T.done||0)+1; else T.skipped=(T.skipped||0)+1; if(T.i>=PLAN.length-1) return finish(); T.i++; prep()}
document.addEventListener("visibilitychange",()=>{
  if(view!=="train") return;
  if(document.hidden){
    if(T.run&&(T.phase==="prep"||T.phase==="work")){T.run=false;T.left=Math.max(0,Math.ceil((T.end-Date.now())/1000));hush();T.spoken=true;T.away++;T.awayMsg=true}
    else if(T.phase==="manual"){T.away++;T.awayMsg=true;T.mStart=Date.now()}
  } else if(T.phase!=="verify") renderTrain();
});
function finish(){clearInterval(tick);T.run=false;hush();lock(false);saveRun(true);go("done")}

function clockSvg(){
  const ex=EX[PLAN[T.i].ei], total=T.phase==="prep"?PR():D(ex);
  const r=92,c=2*Math.PI*r, f=T.phase==="ready"?1:T.left/total;
  const hot=T.phase==="work"&&T.left<=10;
  const lab=T.phase==="prep"?"Priprav sa":T.phase==="ready"?"Pripravený":"Drž";
  const col=T.phase==="prep"?"var(--warn)":hot?"var(--bad)":"var(--accent)";
  return `<svg viewBox="0 0 220 220" role="timer" aria-live="off"><circle cx="110" cy="110" r="${r}" fill="none" stroke="var(--line)" stroke-width="12"/>
   <circle class="prog" cx="110" cy="110" r="${r}" fill="none" stroke="${col}" stroke-width="12" stroke-dasharray="${c}" stroke-dashoffset="${c*(1-f)}" transform="rotate(-90 110 110)"/>
   <text class="n${hot?" hot":""}" x="110" y="124" text-anchor="middle">${T.phase==="ready"?PR():T.left}</text><text class="l" x="110" y="156" text-anchor="middle">${lab}</text></svg>`;
}
// odhad zvyšného času: aktuálny krok + pre každý ďalší príprava a výdrž (cvik na počet ~25 s), kontrolné video ~40 s
const MANSEC=25, VIDSEC=40;
function remainSec(){
  const p=PLAN[T.i]; if(!p) return 0; const ex=EX[p.ei], dur=ex.dur?D(ex):MANSEC;
  let t=T.phase==="work"?T.left:T.phase==="prep"?T.left+dur:T.phase==="manual"?Math.max(5,MANSEC-(Date.now()-(T.mStart||0))/1000):PR()+dur;
  for(let i=T.i+1;i<PLAN.length;i++){const e=EX[PLAN[i].ei]; t+=PR()+(e.dur?D(e):MANSEC)}
  if(!T.vidDone&&T.check>=T.i) t+=VIDSEC;
  return Math.round(t);
}
const mmss=s=>`${Math.floor(s/60)}:${String(s%60).padStart(2,"0")}`;
function progHead(){
  const p=PLAN[T.i]; if(!p) return; const exs=[...new Set(PLAN.map(q=>q.ei))];
  document.getElementById("stepLabel").textContent=`Cvik ${exs.indexOf(p.ei)+1}/${exs.length} · ${T.i+1}/${PLAN.length} · ešte ${mmss(remainSec())}`;
}
function updateClock(){const c=document.getElementById("clock"); if(c) c.innerHTML=clockSvg(); progHead();
  const b=document.getElementById("skip"); if(b&&T.phase==="work") b.textContent=T.left<=D(EX[PLAN[T.i].ei])*.2?"Ďalej":"Preskočiť (nezaráta sa)"}

function renderTrain(){
  const p=PLAN[T.i], ex=EX[p.ei];
  progHead();
  document.getElementById("bar").innerHTML=PLAN.map((q,i)=>`<i class="${i<T.i?"on":i===T.i?"cur":""}${i&&PLAN[i-1].ei!==q.ei?" g":""}"></i>`).join("");
  const ban=p.side?`<div class="sideban ${p.side}"><b>${p.side==="L"?"Ľ":"P"}</b><span>${p.side==="L"?"Ľavá noha":"Pravá noha"}${ex.back?" vzadu":""}</span></div>`
                  :`<div class="sideban both"><b>2</b><span>Obe nohy</span></div>`;
  const manual=T.phase==="manual", MINMS=TEST&&FAST?2000:15000;
  const mLeft=manual?Math.max(0,MINMS-(Date.now()-(T.mStart||0))):0;
  if(manual&&mLeft>0){const ii=T.i;setTimeout(()=>{if(view==="train"&&T.phase==="manual"&&T.i===ii)renderTrain()},mLeft+50)}
  const sideTxt=p.side?(p.side==="L"?"ľavá noha":"pravá noha")+(ex.back?" vzadu":""):"obe nohy";
  const center=T.phase==="verify"?`<div class="verify"><b>Kontrolná séria</b><p>Opri telefón tak, aby ťa predná kamera videla celého, a nahraj 10 sekúnd, ako robíš tento cvik (${sideTxt}). Video uvidí iba rodič.</p>
      <label class="btnlike" for="vidIn" id="vidLbl">Nahrať video</label><input id="vidIn" class="vh" type="file" accept="video/*" capture="user">
      <p class="note" id="vidSt"></p></div>`
    :manual?`<div class="reps">${esc(ex.reps)}</div>`:`<div class="clock" id="clock">${clockSvg()}</div>`;
  const btns=T.phase==="ready"?`<button class="primary" id="go">Štart</button>`
    :T.phase==="verify"?`<button class="ghost small" id="noVid">Video sa nedá nahrať</button>`
    :manual?`<button class="primary" id="doneReps" ${mLeft>0?"disabled":""}>${mLeft>0?`Hotovo (o ${Math.ceil(mLeft/1000)} s)`:"Hotovo"}</button>`
    :`<button class="ghost small" id="pause">${T.run?"Pauza":"Pokračovať"}</button><button class="primary" id="skip">${T.phase==="prep"?"Začať hneď":T.left<=D(ex)*.2?"Ďalej":"Preskočiť (nezaráta sa)"}</button>`;
  const nq=PLAN[T.i+1], nxt=!nq?"-":nq.ei!==p.ei?EX[nq.ei].name:"";
  const vNote=VOICE&&"speechSynthesis" in window&&!(skVoice||pickVoice())?`<p class="note vnote">Bez slovenského hlasu – pokyny sa nečítajú nahlas.</p>`:"";
  try{updateJohnny()}catch(e){}
  el.innerHTML=`<section class="card trainc">
    ${ban}
    ${T.awayMsg?`<div class="warnbox tight">Pozastavené – odišiel si z aplikácie.</div>`:""}
    <div class="thead"><h1>${esc(ex.name)}</h1><div class="meta"><span>Séria ${p.set}/${ex.sets}</span><span>${nxt==="-"?"Posledná séria":nxt?`Potom: ${esc(nxt)}`:esc(ex.tag)}</span></div></div>
    <div class="stage${T.phase==="verify"?" sv":""}">${T.phase==="verify"?center:`<div class="figbig ${p.side==="R"?"flip":""} ${p.side?"s"+p.side:""}">${figSvg(p.ei,"big")}<div class="ovl">${center}</div></div>`}</div>
    <p class="sayline">${esc(ex.say)}</p>
    ${photoCfg().on&&T.phase==="ready"?`<p class="phinfo">Kontrolné fotky: predná kamera ťa ${photoCfg().n}× náhodne odfotí. Uvidí ich iba rodič, potom sa zmažú.</p>`:""}
    ${photoCfg().on&&camOK===false&&T.phase!=="ready"?`<p class="note warnc">Kamera nie je povolená, fotky sa neurobia – tréning bude čakať na schválenie.</p>`:""}
    ${vNote}
    <details class="how howt"><summary>Ako na to</summary><ol>${ex.how.map(x=>`<li>${esc(x)}</li>`).join("")}</ol></details>
    <div class="tnav">${btns}</div>
    <div class="tnav2"><button class="ghost small" id="vtog">${VOICE?"Hlas: zap.":"Hlas: vyp."}</button><button class="ghost small" id="quit">Ukončiť</button></div>
  </section>`;
  const $=id=>document.getElementById(id);
  if($("go")) $("go").onclick=async()=>{lock(true);T.h0=T.h0??new Date().getHours();beep(440,1); if(photoCfg().on&&camOK!==true) await camPermission(); prep()};
  if($("pause")) $("pause").onclick=()=>{
    if(T.run){T.run=false;T.left=Math.max(0,Math.ceil((T.end-Date.now())/1000));hush();T.spoken=true}
    else {T.run=true;T.awayMsg=false;T.end=Date.now()+T.left*1000;lock(true)}
    renderTrain()};
  if($("vidIn")) $("vidIn").onchange=e=>{const f=e.target.files&&e.target.files[0]; if(!f) return; $("vidSt").textContent="Ukladám video…";
    const id="v"+Date.now(); IDB.put(id,f).then(()=>{T.vid=id;T.vidDone=true;prep()}).catch(()=>{T.novid=true;T.vidDone=true;prep()})};
  if($("noVid")) $("noVid").onclick=()=>{T.novid=true;T.vidDone=true;prep()};
  if($("skip")) $("skip").onclick=()=>{clearInterval(tick);hush(); if(T.phase==="prep") return work();
    const ex2=EX[PLAN[T.i].ei], left2=T.run?Math.max(0,(T.end-Date.now())/1000):T.left; endWork(left2<=D(ex2)*.2)};
  if($("doneReps")) $("doneReps").onclick=()=>{if(Date.now()-(T.mStart||0)>=MINMS) endWork()};
  $("vtog").onclick=()=>{VOICE=!VOICE;try{localStorage.setItem("achilles-voice",VOICE?"1":"0")}catch(e){} if(!VOICE){hush();T.spoken=true} renderTrain()};
  $("quit").onclick=()=>{clearInterval(tick);T.run=false;hush();lock(false); if((T.done||0)>=PLAN.length/2){saveRun(true); go("done")} else {dropMedia(); clearRun(); go("home")}};
}

function renderDone(){
  document.getElementById("stepLabel").textContent="Hotovo";
  const done=T.done||0, all=PLAN.length;
  el.innerHTML=`<section class="card">
    <span class="who">Tréning dokončený</span><h1>${done>=all?"Všetky série hotové":`${done}/${all} sérií`}</h1>${T.skipped?`<p class="note">Preskočené série: ${T.skipped}. Do XP a odmeny za celý tréning sa nerátajú.</p>`:""}
    <div class="q"><span>Ako to bolo?</span><div class="opts" role="radiogroup">${[["pull","Ťahalo, bez bolesti"],["mild","Mierne bolelo"],["hurt","Bolelo, musel som prestať"]].map(([v,l])=>`<label><input type="radio" id="tp-${v}" name="tpain" value="${v}"><span>${esc(l)}</span></label>`).join("")}</div></div>
    <p class="hint" id="hint" hidden>Vyber jednu možnosť.</p>
    <div class="nav"><button class="primary" id="saveS">Uložiť</button></div>
  </section>`;
  let TP=null; el.querySelectorAll("input[name=tpain]").forEach(i=>i.onchange=()=>TP=i.value);
  document.getElementById("saveS").onclick=()=>{
    if(!TP){document.getElementById("hint").hidden=false;return}
    const pending=T.check>=0||photoCfg().on, dupDay=todayCount()>=maxPerDay();
    const before=ctx(true), ss=sessions(); ss.unshift({id:Date.now(),d:today(),h:T.h0??new Date().getHours(),sets:done,of:all,skip:T.skipped||0,pain:TP,status:pending?"pending":"ok",vid:T.vid||null,novid:!!T.novid,away:T.away||0,photos:T.photos||[],photoFail:T.photoFail||0,photoPlan:photoCfg().on?(T.photoAt||[]).filter(x=>Number.isInteger(x)).length:0}); LSset(K("sessions"),ss.slice(0,SESS_MAX));
    const after=ctx(true);
    const r0=rankOf(before.xp), r1=rankOf(after.xp), newB=BADGES.filter(b=>b[3](after)&&!b[3](before));
    GAIN={xp:after.xp-before.xp,lvUp:r1>r0,newB:newB.filter(b=>!b[5]),eur:sumEur(earned(after))-sumEur(earned(before)),full:after.full>before.full&&before.full<FULL_MAX,dup:dupDay,pending};
    clearRun(); go("gain");
  };
}

