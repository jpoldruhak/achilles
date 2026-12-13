/* ---------- ANIMÁCIA: Čo hrozí ---------- */
const T_=(x,y,t,o="")=>`<text x="${x}" y="${y}" ${o} font-family="var(--f-display)" font-weight="800" font-size="15"${/fill=/.test(o)?"":' fill="var(--muted)"'} letter-spacing="1">${t}</text>`;
const SCENES=[
 {t:"Achillova šľacha",vo:["Skrátená Achillova šľacha nie je len o chôdzi po špičkách.","Pozri sa, čo sa môže stať, keď sa to nerieši."],
  svg:`<line x1="20" y1="190" x2="300" y2="190" stroke="var(--line)" stroke-width="3"/>
   <path d="M150 28 C116 60 114 112 140 140 L152 140 Z" fill="var(--line)"/>
   <line x1="152" y1="20" x2="160" y2="170" stroke="var(--ink)" stroke-width="12" stroke-linecap="round"/>
   <path d="M136 188 Q132 170 148 166 L162 168 Q210 172 250 184 L252 190 L138 190 Z" fill="var(--ink)"/>
   <line class="a-pulse" x1="140" y1="132" x2="141" y2="174" stroke="var(--accent)" stroke-width="8" stroke-linecap="round"/>
   <line x1="134" y1="152" x2="84" y2="118" stroke="var(--accent)" stroke-width="2"/>
   ${T_(14,110,"ACHILLOVA ŠĽACHA",'fill="var(--accent)"')}`},
 {t:"Rastový skok",vo:["Medzi jedenástym a pätnástym rokom rýchlo rastieš.","Kosti sa predlžujú rýchlejšie ako svaly a šľachy, takže šľacha je čoraz viac napnutá.","Ak sa to nerieši, skrátenie sa môže zafixovať. Potom už nepomôže len strečing, ale prídu dlahy, sádra alebo operácia."],
  svg:`<line x1="20" y1="190" x2="300" y2="190" stroke="var(--line)" stroke-width="3"/>
   <rect class="a-grow" x="50" y="40" width="34" height="150" rx="6" fill="var(--muted)"/>
   <rect class="a-strain" x="110" y="120" width="16" height="70" rx="4" fill="var(--accent)"/>
   ${T_(48,212,"KOSŤ")}${T_(98,212,"ŠĽACHA")}
   <path d="M200 140 A50 50 0 0 1 300 140" fill="none" stroke="var(--line)" stroke-width="12"/>
   <path d="M267 97 A50 50 0 0 1 300 140" fill="none" stroke="var(--bad)" stroke-width="12"/>
   <line class="a-needle" x1="250" y1="140" x2="250" y2="98" stroke="var(--ink)" stroke-width="5" stroke-linecap="round"/>
   <circle cx="250" cy="140" r="7" fill="var(--ink)"/>${T_(216,170,"NAPÄTIE")}`},
 {t:"Chodidlo a kolená",vo:["Keď sa členok nevie ohnúť, telo si pohyb nájde inde.","Klenba sa prepadá, chodidlá sa vytáčajú von a kolená sa zamykajú dozadu.","Predná časť chodidla je preťažená a začne bolieť."],
  svg:`<line x1="20" y1="190" x2="300" y2="190" stroke="var(--line)" stroke-width="3"/>
   <line x1="74" y1="24" x2="82" y2="160" stroke="var(--ink)" stroke-width="12" stroke-linecap="round"/>
   <path class="a-archN" d="M40 180 Q55 160 85 158 Q150 118 215 158 Q255 168 280 180 L280 190 L40 190 Z" fill="var(--ink)"/>
   <path class="a-archF" d="M40 180 Q55 170 85 170 Q150 166 215 170 Q255 174 280 180 L280 190 L40 190 Z" fill="var(--ink)"/>
   <circle class="a-press" cx="232" cy="200" r="5" fill="var(--bad)"/><circle class="a-press" style="animation-delay:.3s" cx="250" cy="200" r="5" fill="var(--bad)"/><circle class="a-press" style="animation-delay:.6s" cx="268" cy="200" r="5" fill="var(--bad)"/>
   ${T_(126,104,"KLENBA")}<line x1="150" y1="110" x2="150" y2="132" stroke="var(--muted)" stroke-width="2"/>${T_(200,218,"PREŤAŽENIE")}`},
 {t:"Šport",vo:["V športe to spoznáš tiež.","Kratší krok, slabší odraz a pomalší štart.","Ľahšie si vyvrtneš členok a môže ťa bolieť päta alebo kolená."],
  svg:`${T_(20,40,"KROK BEZ OBMEDZENIA")}<rect class="a-bar" x="20" y="48" width="280" height="18" fill="var(--ok)"/>
   ${T_(20,96,"S OBMEDZENÍM")}<rect class="a-bar" style="animation-delay:.6s" x="20" y="104" width="186" height="18" fill="var(--warn)"/>
   ${[[60,"ČLENOK"],[160,"PÄTA"],[260,"KOLENO"]].map(([x,l],i)=>`<circle class="a-ring" style="animation-delay:${i*.4}s" cx="${x}" cy="160" r="20" fill="none" stroke="var(--bad)" stroke-width="5"/><text x="${x}" y="168" text-anchor="middle" font-family="var(--f-display)" font-weight="800" font-size="22" fill="var(--bad)">!</text>${T_(x,204,l,'text-anchor="middle"')}`).join("")}`},
 {t:"Dlhodobo",vo:["A v dospelosti?","Opakované zápaly Achillovej šľachy, bolesť päty a problémy s chodidlami, ktoré sa riešia oveľa ťažšie ako teraz."],
  svg:`<line x1="30" y1="120" x2="295" y2="120" stroke="var(--line)" stroke-width="4"/>
   ${[[40,"11 R.","TERAZ","var(--warn)"],[115,"15 R.","FIXÁCIA","var(--warn)"],[200,"25 R.","ZÁPALY","var(--bad)"],[282,"40 R.","BOLESŤ","var(--bad)"]].map(([x,y,l,c],i)=>`${T_(x,96,y,'text-anchor="middle"')}<circle class="a-tl" style="animation-delay:${.4+i*.9}s;--c:${c}" cx="${x}" cy="120" r="11" fill="${c}"/>${T_(x,156,l,'text-anchor="middle"')}`).join("")}`},
 {t:"Teraz je najlepší čas",vo:["Dobrá správa: kým rastieš, šľacha reaguje na cvičenie najlepšie.","Stačí dvanásť minút denne. Poď na to."],
  svg:`<path d="M110 28 C80 60 78 112 104 140 L116 140 Z" fill="var(--line)"/>
   <rect class="a-heal" x="98" y="128" width="12" height="56" rx="4" fill="var(--ok)"/>
   <line x1="20" y1="190" x2="300" y2="190" stroke="var(--line)" stroke-width="3"/>
   <path class="a-check" d="M180 110 L208 138 L272 66" fill="none" stroke="var(--ok)" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>
   <text x="226" y="178" text-anchor="middle" font-family="var(--f-display)" font-weight="800" font-size="26" fill="var(--ink)">12 MIN DENNE</text>`}
];

let P=null, AC=null, MUS=null, skVoice=null;
function pickVoice(){try{return speechSynthesis.getVoices().find(v=>/^sk/i.test(v.lang))||null}catch(e){return null}}
try{speechSynthesis.addEventListener("voiceschanged",()=>{skVoice=pickVoice();voiceNote()})}catch(e){}
function ac(){AC=AC||new (window.AudioContext||window.webkitAudioContext)(); if(AC.state==="suspended") AC.resume(); return AC}
function startMusic(){
  if(!P||P.muted||MUS) return;
  try{const a=ac(), g=a.createGain(), f=a.createBiquadFilter();
    g.gain.setValueAtTime(0,a.currentTime); g.gain.linearRampToValueAtTime(.045,a.currentTime+1.5);
    f.type="lowpass"; f.frequency.value=800; f.connect(g); g.connect(a.destination);
    const ch=[[220,261.63,329.63],[174.61,220,261.63],[130.81,196,261.63],[196,246.94,293.66]];
    const os=[0,1,2].map(()=>{const o=a.createOscillator();o.type="triangle";o.connect(f);o.start();return o});
    let k=0; const step=()=>{const c=ch[k++%4]; os.forEach((o,j)=>o.frequency.setTargetAtTime(c[j],a.currentTime,.4))}; step();
    MUS={g,os,iv:setInterval(step,4000)};
  }catch(e){}
}
function stopMusic(){if(!MUS) return; const m=MUS; MUS=null; try{clearInterval(m.iv); m.g.gain.setTargetAtTime(0,AC.currentTime,.25); setTimeout(()=>m.os.forEach(o=>{try{o.stop()}catch(e){}}),1200)}catch(e){}}
function whoosh(){
  if(!P||P.muted) return;
  try{const a=ac(), n=a.sampleRate*.5, b=a.createBuffer(1,n,a.sampleRate), d=b.getChannelData(0);
    for(let i=0;i<n;i++) d[i]=(Math.random()*2-1)*Math.sin(Math.PI*i/n);
    const s=a.createBufferSource(), f=a.createBiquadFilter(), g=a.createGain();
    f.type="bandpass"; f.Q.value=1.2; f.frequency.setValueAtTime(300,a.currentTime); f.frequency.exponentialRampToValueAtTime(2400,a.currentTime+.45);
    g.gain.value=.12; s.buffer=b; s.connect(f); f.connect(g); g.connect(a.destination); s.start();
  }catch(e){}
}
function say(text,done){
  const p=P, stg=document.getElementById("pStage"); if(stg) stg.classList.add("talking");
  let fired=false; const d=()=>{if(fired)return;fired=true;if(stg)stg.classList.remove("talking");clearTimeout(p.safety);clearTimeout(p.timer);if(P===p)done()};
  const words=text.split(/\s+/).length;
  skVoice=skVoice||pickVoice();
  if(skVoice){
    try{const u=new SpeechSynthesisUtterance(text); u.voice=skVoice; u.lang=skVoice.lang; u.rate=.98; u.onend=d; u.onerror=d;
      speechSynthesis.speak(u); P.safety=setTimeout(d,words*650+4000); return;}catch(e){}
  }
  P.timer=setTimeout(d,Math.max(2600,words*420));
}
function stopSpeech(){if(!P) return; const stg=document.getElementById("pStage"); if(stg) stg.classList.remove("talking"); P.tok++; clearTimeout(P.timer); clearTimeout(P.safety); clearTimeout(P.gap); try{speechSynthesis.cancel()}catch(e){}}
function playLine(){
  const sc=P.sc[P.i], tok=++P.tok;
  document.getElementById("pSub").textContent=sc.vo[P.s];
  say(sc.vo[P.s],()=>{
    if(!P||tok!==P.tok||!P.playing) return;
    if(++P.s<sc.vo.length) return playLine();
    P.gap=setTimeout(()=>{
      if(!P||tok!==P.tok||!P.playing) return;
      if(P.i<P.sc.length-1){P.i++;P.s=0;scene();whoosh();playLine()}
      else {P.playing=false;P.ended=true;stopMusic();ctl()}
    },800);
  });
}
const ICON={play:`<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M5 3 L17 10 L5 17 Z" fill="currentColor"/></svg>`,
 pause:`<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><rect x="4" y="3" width="4" height="14" fill="currentColor"/><rect x="12" y="3" width="4" height="14" fill="currentColor"/></svg>`};
function voiceNote(){
  const n=document.getElementById("pVoice"); if(!n) return;
  if(!("speechSynthesis" in window)) n.textContent="Tento prehliadač nevie čítať nahlas. Animácia beží s titulkami.";
  else if(!(skVoice||pickVoice())) n.textContent="Zariadenie nemá slovenský hlas, beží len s titulkami. Android: Nastavenia → Prevod textu na reč → Google → nainštalovať slovenčinu. iPhone: Nastavenia → Prístupnosť → Hovorený obsah → Hlasy → Slovenčina.";
  else n.textContent="";
}
function scene(){
  const sc=P.sc[P.i];
  document.getElementById("pStage").innerHTML=`<span class="who">${P.i+1} / ${P.sc.length}</span><h2>${esc(sc.t)}</h2><svg viewBox="0 0 320 222" role="img" aria-label="${esc(sc.t)}">${sc.svg}</svg>`;
  document.getElementById("pSegs").innerHTML=P.sc.map((_,i)=>`<i class="${i<=P.i?"on":""}"></i>`).join("");
  document.getElementById("pSub").textContent=sc.vo[0];
  ctl();
}
function ctl(){
  const b=document.getElementById("pPlay");
  b.innerHTML=P.playing?`${ICON.pause}<span>Pauza</span>`:`${ICON.play}<span>${P.ended?"Znova":"Prehrať"}</span>`;
  document.getElementById("pPrev").disabled=P.i===0;
  document.getElementById("pNext").disabled=P.i===P.sc.length-1;
  document.getElementById("pMute").textContent=P.muted?"Hudba: vyp.":"Hudba: zap.";
}
function openPlayer(sc,label,onClose){
  if(P||document.getElementById("player")) closePlayer();
  if(!Array.isArray(sc)){sc=SCENES;label="Čo hrozí, ak sa to nerieši";onClose=null}
  P={sc,i:0,s:0,tok:0,playing:false,muted:false,ended:false,onClose};
  const d=document.createElement("div"); d.className="player"; d.id="player"; d.setAttribute("role","dialog"); d.setAttribute("aria-label",label);
  d.innerHTML=`<div class="ptop"><div class="psegs" id="pSegs"></div><button class="ghost small" id="pClose">Zavrieť</button></div>
    <div class="pstage" id="pStage"></div>
    <p class="psub" id="pSub" aria-live="polite"></p>
    <div class="pctl"><button class="ghost small" id="pPrev">Späť</button><button class="primary pplay" id="pPlay"></button><button class="ghost small" id="pNext">Ďalej</button><button class="ghost small" id="pMute"></button></div>
    <p class="note pvoice" id="pVoice"></p>`;
  document.body.appendChild(d); document.body.style.overflow="hidden";
  scene(); voiceNote();
  const $=id=>document.getElementById(id);
  $("pPlay").onclick=()=>{
    if(P.ended){P.ended=false;P.i=0;P.s=0;scene()}
    P.playing=!P.playing;
    if(P.playing){startMusic(); if(P.i===0&&P.s===0) whoosh(); playLine()} else {stopSpeech();stopMusic()}
    ctl();
  };
  const jump=k=>{stopSpeech();P.i=Math.max(0,Math.min(P.sc.length-1,P.i+k));P.s=0;P.ended=false;scene();whoosh();if(P.playing)playLine()};
  $("pPrev").onclick=()=>jump(-1); $("pNext").onclick=()=>jump(1);
  $("pMute").onclick=()=>{P.muted=!P.muted; P.muted?stopMusic():(P.playing&&startMusic()); ctl()};
  $("pClose").onclick=closePlayer;
  d.addEventListener("keydown",e=>{if(e.key==="Escape")closePlayer()});
  $("pPlay").focus();
}
function closePlayer(){stopSpeech();stopMusic();const d=document.getElementById("player");if(d)d.remove();document.body.style.overflow="";const cb=P&&P.onClose;P=null;if(cb)cb()}


const SAMPLE={height:"146",ktwL1:"5.8",ktwL2:"6",ktwL3:"6.3",ktwR1:"7.5",ktwR2:"7.3",ktwR3:"7.8",freq:"often",since:"start",sides:"both",trend:"same",growth:"yes",sport:"yes",heelpain:"yes",pain:"no",cavus:"no",sprains:"no",weak:"no",dev:"yes",
 heelwalk:"part",squat:"lift",dfSL:"exact",dfSR:"under",dfBL:"slight",dfBR:"exact",ktwL:"6",ktwR:"7.5"};
function reload(){TEST=(()=>{try{return localStorage.getItem("achilles-mode")==="test"}catch(e){return location.hash==="#test"}})();
  try{FAST=localStorage.getItem("achilles-test-fast")==="1"}catch(e){}
  IDB.db=null; A=LS(K("draft"),{})||{}; view="home"; st=0; render(); cleanMedia(); window.scrollTo(0,0)}
