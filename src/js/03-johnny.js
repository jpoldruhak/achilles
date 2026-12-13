/* ---------- JOHNNY PAPAYA ---------- */
function jBody(){
  return `<g class="jall">
  <ellipse cx="60" cy="146" rx="26" ry="3.5" fill="var(--line)"/>
  <line x1="50" y1="122" x2="48" y2="137" stroke="var(--j-ink)" stroke-width="6" stroke-linecap="round"/>
  <line x1="70" y1="122" x2="72" y2="137" stroke="var(--j-ink)" stroke-width="6" stroke-linecap="round"/>
  <path d="M36 142 Q36 134 48 134 Q56 134 56 142 Z" fill="#ffffff" stroke="var(--j-ink)" stroke-width="2.5" stroke-linejoin="round"/>
  <path d="M64 142 Q64 134 72 134 Q84 134 84 142 Z" fill="#ffffff" stroke="var(--j-ink)" stroke-width="2.5" stroke-linejoin="round"/>
  <line x1="40" y1="139" x2="52" y2="139" stroke="var(--accent)" stroke-width="2.5"/><line x1="68" y1="139" x2="80" y2="139" stroke="var(--accent)" stroke-width="2.5"/>
  <g class="jarmL"><line x1="28" y1="86" x2="15" y2="104" stroke="var(--j-ink)" stroke-width="5" stroke-linecap="round"/><circle cx="13" cy="107" r="6" fill="#ffffff" stroke="var(--j-ink)" stroke-width="2.5"/></g>
  <g class="jarmR"><line x1="92" y1="86" x2="105" y2="104" stroke="var(--j-ink)" stroke-width="5" stroke-linecap="round"/><circle cx="107" cy="107" r="6" fill="#ffffff" stroke="var(--j-ink)" stroke-width="2.5"/></g>
  <path d="M60 24 C46 6 34 8 30 13 C42 14 52 18 60 24Z" fill="var(--leaf)" stroke="var(--j-ink)" stroke-width="2"/>
  <path d="M60 24 C88 6 92 12 92 14 C80 14 68 18 60 24Z" fill="var(--leaf)" stroke="var(--j-ink)" stroke-width="2"/>
  <path d="M60 25 C55 13 57 4 63 1 C66 10 65 18 60 25Z" fill="var(--leaf)" stroke="var(--j-ink)" stroke-width="2"/>
  <path d="M60 22 C88 22 98 60 96 90 C94 118 78 128 60 128 C42 128 26 118 24 90 C22 60 32 22 60 22 Z" fill="var(--papaya)" stroke="var(--j-ink)" stroke-width="2.5"/>
  <ellipse cx="40" cy="64" rx="5" ry="15" fill="#ffffff" opacity=".28"/>
  <ellipse cx="60" cy="104" rx="19" ry="16" fill="var(--papaya-light)" stroke="var(--papaya-dark)" stroke-width="2"/>
  ${[[52,99],[60,96],[68,99],[55,108],[65,108],[60,113]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="2.2" ry="3" fill="var(--j-ink)"/>`).join("")}
  <path d="M29 46 Q60 35 91 46 L92 54 Q60 43 28 54 Z" fill="var(--accent)" stroke="var(--j-ink)" stroke-width="2" stroke-linejoin="round"/>
  <g class="jeyes"><ellipse cx="49" cy="66" rx="8" ry="9" fill="#ffffff" stroke="var(--j-ink)" stroke-width="2"/><ellipse cx="71" cy="66" rx="8" ry="9" fill="#ffffff" stroke="var(--j-ink)" stroke-width="2"/>
    <circle cx="51" cy="67" r="3.6" fill="var(--j-ink)"/><circle cx="73" cy="67" r="3.6" fill="var(--j-ink)"/></g>
  <path d="M42 56 L55 55" stroke="var(--j-ink)" stroke-width="3" stroke-linecap="round"/><path d="M65 55 L78 56" stroke="var(--j-ink)" stroke-width="3" stroke-linecap="round"/>
  <path class="mC" d="M51 80 Q60 88 69 80" fill="none" stroke="var(--j-ink)" stroke-width="3" stroke-linecap="round"/>
  <ellipse class="mO" cx="60" cy="83" rx="6.5" ry="5.5" fill="var(--j-ink)"/>
  </g>`;
}
const jSvg=(state="",cls="")=>`<svg class="johnny ${state} ${cls}" viewBox="0 0 120 150" aria-hidden="true">${jBody()}</svg>`;
const jIn=(x,y,w,state="")=>`<svg x="${x}" y="${y}" width="${w}" height="${w*1.25}" viewBox="0 0 120 150" class="johnny ${state}">${jBody()}</svg>`;

/* úvodné predstavenie */
const INTRO=[
 {t:"Čau!",vo:["Čau, ja som Johnny Papaya.","Budem ťa sprevádzať celou appkou a pomôžem ti rozhýbať členky."],
  svg:`${jIn(100,10,120,"waving")}`},
 {t:"Skríning",vo:["Najprv spravíme skríning. Päť testov, asi desať minút, naboso.","Ty robíš testy, rodič meria a zapisuje."],
  svg:`${jIn(0,60,110)}${["Dotazník","Po pätách","Drep","Špička k holeni","Koleno k stene"].map((l,i)=>`<rect x="132" y="${28+i*36}" width="22" height="22" rx="4" fill="none" stroke="var(--muted)" stroke-width="3"/>
   <path class="a-tick" style="animation-delay:${.5+i*.7}s" d="M136 ${39+i*36} L142 ${45+i*36} L151 ${32+i*36}" fill="none" stroke="var(--ok)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>${T_(164,44+i*36,l.toUpperCase())}`).join("")}`},
 {t:"Tréning",vo:["Potom každý deň asi dvanásť minút cvičenia.","Pred každou sériou odpočítam od desať a poviem ti, ktorou nohou ideš."],
  svg:`${jIn(0,60,110)}<circle cx="230" cy="92" r="58" fill="none" stroke="var(--line)" stroke-width="12"/>
   <circle class="a-ring2" cx="230" cy="92" r="58" fill="none" stroke="var(--warn)" stroke-width="12" stroke-dasharray="364" transform="rotate(-90 230 92)"/>
   <text x="230" y="110" text-anchor="middle" font-family="var(--f-display)" font-weight="800" font-size="52" fill="var(--ink)">10</text>
   <g class="a-swapA"><rect x="170" y="166" width="120" height="40" fill="var(--left)"/><text x="230" y="194" text-anchor="middle" font-family="var(--f-display)" font-weight="800" font-size="22" fill="var(--on-side)">ĽAVÁ NOHA</text></g>
   <g class="a-swapB"><rect x="170" y="166" width="120" height="40" fill="var(--right)"/><text x="230" y="194" text-anchor="middle" font-family="var(--f-display)" font-weight="800" font-size="22" fill="var(--on-side)">PRAVÁ NOHA</text></g>`},
 {t:"Kontrola",vo:["Počas tréningu ťa telefón občas náhodne odfotí a niekedy ťa poprosím o krátke video. Rodič to pozrie a tréning schváli.","A keď z appky odídeš, časovač sa zastaví. Takže žiadne triky."],
  svg:`${jIn(0,60,110)}<rect x="180" y="20" width="96" height="176" rx="14" fill="var(--surface)" stroke="var(--ink)" stroke-width="4"/>
   <circle cx="228" cy="36" r="4" fill="var(--ink)"/><circle class="a-rec" cx="228" cy="108" r="22" fill="var(--bad)"/>
   ${T_(228,160,"REC",'text-anchor="middle"')}
   <circle class="a-pop" cx="290" cy="40" r="20" fill="var(--ok)"/><path class="a-pop" d="M280 40 L287 47 L300 33" fill="none" stroke="var(--surface)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`},
 {t:"Ranky",vo:["Za každý tréning dostaneš XP.","Postupuješ od Rookie cez Pro až po Legend."],
  svg:`${jIn(0,60,110)}<line x1="160" y1="200" x2="160" y2="24" stroke="var(--line)" stroke-width="6"/>
   ${[["ROOKIE",196],["STARTER",156],["PRO",112],["ELITE",68],["LEGEND",26]].map(([l,y])=>`<line x1="152" y1="${y}" x2="168" y2="${y}" stroke="var(--muted)" stroke-width="4"/>${T_(180,y+6,l)}`).join("")}
   <g class="a-climb"><circle cx="160" cy="196" r="10" fill="var(--accent)" stroke="var(--surface)" stroke-width="3"/></g>`},
 {t:"Odmeny",vo:["Za ranky, odznaky a hlavne za zlepšenie pohyblivosti dostaneš peniaze.","Spolu až tisíc eur."],
  svg:`${jIn(0,60,110)}${[["RANKY",250,140],["ODZNAKY",250,200],["ZLEPŠENIE",500,260]].map(([l,v,x])=>`<rect class="a-vbar" x="${x-22}" y="${190-v*0.3}" width="44" height="${v*0.3}" fill="${v===500?"var(--ok)":"var(--accent)"}"/>
   <text x="${x}" y="${182-v*0.3}" text-anchor="middle" font-family="var(--f-display)" font-weight="800" font-size="16" fill="var(--ink)">${v} €</text>${T_(x,212,l,'text-anchor="middle"')}`).join("")}`},
 {t:"Meranie",vo:["Každý týždeň zmeriame, ako ďaleko dáš koleno k stene.","Za každý pol centimeter zlepšenia dostaneš odmenu, spolu až päťsto eur."],
  svg:`${jIn(0,60,110)}<rect x="290" y="20" width="14" height="180" fill="var(--line)"/><line x1="130" y1="200" x2="304" y2="200" stroke="var(--line)" stroke-width="3"/>
   <rect x="150" y="176" width="62" height="16" rx="4" fill="var(--muted)"/>
   <rect class="a-bar" x="212" y="150" width="78" height="10" fill="var(--ok)"/>
   ${T_(250,140,"+0,5 CM = ODMENA",'text-anchor="middle" fill="var(--ok)"')}`},
 {t:"Poď na to",vo:["Tak poď na to. Začneme skríningom."],
  svg:`${jIn(100,4,120,"cheer")}`}
];
function openIntro(){openPlayer(INTRO,"Ako funguje appka",()=>{LSset(K("introSeen"),true);render()})}

/* dok so spinkou-sprievodcom */
const J={k:null,closed:false};
function jTip(){
  if(view==="parent") return null;
  if(view==="home"){
    const hs=hist(), ss=sessions();
    if(!LS(K("introSeen"),false)) return {k:"h-intro",st:"waving",t:"Čau, som Johnny Papaya! Pozri si, ako appka funguje.",a:["Pustiť predstavenie",openIntro]};
    if(!hs.length) return {k:"h0",t:"Najprv spravíme skríning, nech viem, ako je na tom tvoj členok.",a:["Spraviť skríning",()=>{A={};save();st=0;go("screen")}]};
    const rn=pendingRun(); if(rn) return {k:"hrun",t:rn.fin?"Tréning si dokončil, ale neuložil. Ulož ho, nech sa ti zaráta.":`Máš rozpracovaný tréning, ${rn.done} z ${rn.of} sérií. Pokračujme.`,a:[rn.fin?"Uložiť":"Pokračovať",()=>resumeRun(rn)]};
    if(measDueNow()&&remind().meas) return {k:"hm"+today(),t:"Dnes je týždenné meranie koleno k stene. Zavolaj rodiča, nech ťa zmeria. Za každý pol centimeter zlepšenia je odmena."};
    if(ss.some(s=>s.status==="pending")) return {k:"hp",t:"Tvoj tréning čaká na schválenie rodičom. Potom dostaneš XP."};
    const C=ctx(), dn=stats(ss.filter(s=>s.status!=="rejected")).doneToday;
    if(dn){ const n=todayCount(), mx=maxPerDay(), sr=`Séria: ${C.streak} ${C.streak===1?"deň":C.streak>=2&&C.streak<=4?"dni":"dní"} v rade.`;
      return n<mx&&access().ok?{k:"hd"+n,t:`Dnes máš ${n}× hotovo. Ešte ${mx-n}× dnes ti pridá XP. ${sr}`,a:["Cvičiť znova",()=>{dropRun();newTraining();go("train")}]}
                           :{k:"hdx",t:`Dnes máš hotovo. ${sr} Zajtra pokračujeme.`}; }
    if(access().ok) return {k:"ht",t:`Dnešný tréning ťa čaká. Asi ${Math.round(planSec/60)} minút a máš ďalšie XP.`,a:["Začať tréning",()=>{dropRun();newTraining();go("train")}]};
    return {k:"hx",t:"Tréning je zamknutý, kým lekár nepovolí cvičenie."};
  }
  if(view==="screen"){
    const s=STEPS[st];
    if(s.id==="result"){const l=(hist()[0]||{}).level; return {k:"sr"+l,st:l==="green"?"cheer":"",t:l==="red"?"Najprv k lekárovi. Keď povolí cvičenie, ideme na to.":l==="orange"?"Členok je stuhnutý, ale dá sa s tým niečo urobiť. Pozri si, čo hrozí.":"Členok je v norme. Paráda."}}
    const m={intro:"Testy rob naboso. Ty cvičíš, rodič meria.",history:"Odpovedaj pravdivo, podľa toho vyhodnotím výsledok.",heel:"Špičky hore ako tučniak. Ruky nechaj dole.",squat:"Päty musia ostať na zemi.",df:"Toto robí rodič. Ty len ležíš a uvoľníš nohu.",wall:"Každú nohu zmeraj trikrát. Za každý pol centimeter zlepšenia je odmena."};
    return {k:"s"+s.id,t:m[s.id]};
  }
  if(view==="train") return null; // tréning musí byť na 1 obrazovku – bez bubliny
  if(view==="train-old") return T.phase==="verify"?{k:"tv",t:"Kontrolné video! Opri telefón a nahraj sa."}
    :T.phase==="ready"?{k:"tr",t:photoCfg().on?"Pred každou sériou odpočítam od desať. Telefón opri tak, aby ťa videl, občas ťa odfotí.":"Pred každou sériou odpočítam od desať. Sleduj, ktorá noha je na rade."}
    :{k:"tt",t:"Ťahať má, bolieť nie. Keď bolí, povoľ."};
  if(view==="done") return {k:"dn",t:"Ako to bolo? Povedz pravdu, podľa toho upravíme tréning."};
  if(view==="gain") return {k:"gn"+(GAIN&&GAIN.pending),st:"cheer",t:GAIN&&GAIN.pending?"Hotovo! Teraz počkáme, kým rodič schváli tvoje video.":"Hotovo! XP sú pripísané."};
  return null;
}
let jDock=null, jAct=null;
function updateJohnny(){
  if(!jDock){jDock=document.createElement("div");jDock.className="jdock";document.body.appendChild(jDock)}
  const tip=jTip(); if(!tip){jDock.hidden=true;return} jDock.hidden=false;
  if(tip.k!==J.k){J.k=tip.k;J.closed=false;jScrollY=scrollY}
  jAct=tip.a?tip.a[1]:null;
  jDock.innerHTML=`${J.closed?"":`<div class="jbub" role="status"><p>${esc(tip.t)}</p>
     <div class="jrow">${tip.a?`<button class="primary small" id="jAct">${esc(tip.a[0])}</button>`:""}<button class="ghost small" id="jSay">Prečítať</button><button class="ghost small" id="jX" aria-label="Skryť bublinu">Skryť</button></div></div>`}
    <button class="jbtn" id="jBtn" aria-label="Johnny Papaya, sprievodca">${jSvg(tip.st||"")}</button>`;
  const $=id=>document.getElementById(id);
  $("jBtn").onclick=()=>{J.closed=!J.closed;jScrollY=scrollY;updateJohnny()};
  if($("jX")) $("jX").onclick=()=>{J.closed=true;updateJohnny()};
  if($("jSay")) $("jSay").onclick=()=>speakT(tip.t,null,true);
  if($("jAct")) $("jAct").onclick=()=>{J.closed=true;jAct&&jAct()};
}
let jScrollY=0;
addEventListener("scroll",()=>{const y=scrollY; if(Math.abs(y-jScrollY)>120&&!J.closed&&jDock&&!jDock.hidden){J.closed=true;updateJohnny()} if(J.closed) jScrollY=y},{passive:true});
function jTalk(on){const s=jDock&&jDock.querySelector(".johnny"); if(s) s.classList.toggle("talking",on)}

