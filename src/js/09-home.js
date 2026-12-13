/* ---------- PREHĽAD PRE SYNA ---------- */
function renderHome(){
  document.getElementById("stepLabel").textContent="Prehľad";
  buildPlan();
  const hs=hist(), last=hs[0], ss=sessions(), C=ctx(), ac=access(), W=weekDots(ss.filter(okS));
  const doneT=stats(ss.filter(s=>s.status!=="rejected")).doneToday, nToday=todayCount(), mx=maxPerDay();
  const pend=ss.filter(s=>s.status==="pending").length;
  const painRun=ss.length>=2&&ss.slice(0,2).every(s=>s.pain==="hurt");
  const PAID=LS(K("paid"),{}), E=earned(C), tot=E.reduce((t,x)=>t+x.eur,0), paid=E.filter(x=>PAID[x.id]).reduce((t,x)=>t+x.eur,0);
  const r=rankOf(C.xp), nx=RANKS[r+1], rp=nx?(C.xp-RANKS[r][0])/(nx[0]-RANKS[r][0]):1;
  const day=new Date().toLocaleDateString("sk-SK",{weekday:"long",day:"numeric",month:"numeric"});
  let hero;
  if(ac.reason==="none") hero=`<h1>Najprv skríning</h1><p>Päť testov, asi 10 minút. Podľa výsledku sa odomkne tréning.</p>
     <div class="nav"><button class="primary big" id="newScreen">Spraviť skríning</button></div>`;
  else if(ac.reason==="red"&&!ac.ok) hero=`<h1>Najprv lekár</h1><p>Skríning zachytil znaky, ktoré má vidieť lekár. Tréning sa odomkne, keď rodič v rodičovskej zóne potvrdí, že lekár cvičenie povolil.</p>`;
  else hero=`<h1>${doneT?(nToday<mx?`Dnes ${nToday}× hotovo`:"Dnes hotovo"):"Dnešný tréning"}</h1>
     <p class="sub">${EX.length-SKIP.size} cvikov · ${PLAN.length} sérií · asi ${Math.round(planSec/60)} min${doneT&&nToday<mx?` · ďalší tréning dnes ešte pridá XP`:""}</p>
     ${C.full<FULL_MAX?`<p class="fullnote">Celý tréning bez preskočenia = <b>+${eur(FULL_EUR)}</b></p>`:""}
     ${painRun?`<div class="warnbox">Posledné 2 tréningy bolestivé. Povedz to rodičovi, treba sa poradiť s ortopédom.</div>`:""}
     <div class="nav"><button class="${(doneT&&nToday>=mx)||pendingRun()?"ghost":"primary"} big" id="startTrain">${pendingRun()?"Začať odznova":doneT?"Cvičiť znova":"Začať tréning"}</button></div>
     <details class="set"><summary>Čo ťa čaká</summary><div class="plan">${EX.map((e,i)=>`<div class="${SKIP.has(i)?"skip":""}"><span class="pi">${figSvg(i,"thumb")}${esc(e.name)}</span><span>${SKIP.has(i)?"vynechané":`${e.sets} × ${e.reps||e.dur+" s"}${e.sides?" / noha":""}`}</span></div>`).join("")}</div></details>`;
  const goals=nextGoals(C);
  const nB=BADGES.filter(b=>b[3](C)).length;
  el.innerHTML=`
   ${(()=>{const rn=pendingRun(); if(!rn) return ""; return `<section class="card runcard"><span class="who">Rozpracovaný tréning</span>
     <h2>${rn.fin?"Tréning nie je uložený":`Odcvičené ${rn.done}/${rn.of} sérií`}</h2>
     <p class="note">${rn.fin?"Tréning si dokončil, ale neuložil. Ulož ho, inak sa nezaráta.":"Aplikácia sa zavrela počas tréningu. Pokračuj od ďalšej série, odcvičené ostávajú."}</p>
     <div class="nav"><button class="ghost small" id="runDrop">Zahodiť</button><button class="primary small" id="runGo">${rn.fin?"Uložiť tréning":"Pokračovať"}</button></div></section>`})()}
   <section class="card hero">
     <div class="herotop"><span class="who">${esc(day)}</span><span class="chips">${measDueNow()?`<span class="chip meas">Dnes meranie s rodičom</span>`:""}${pend?`<span class="chip warn">${pend} ${pend===1?"tréning čaká":"tréningy čakajú"} na schválenie</span>`:""}</span></div>
     ${hero}
     <div class="q"><span>Týždeň ${W.n}/7 · cieľ ${WEEK_GOAL}${W.n>=WEEK_GOAL?" splnený":""}</span><div class="dots">${W.html}</div></div>
   </section>

   <div class="tiles">
     <div class="tile"><small>Dní v rade</small><b>${C.streak}</b><span>rekord ${C.best}</span></div>
     <div class="tile"><small>Tréningy</small><b>${C.total}</b><span>spolu</span></div>
     <div class="tile"><small>Zlepšenie</small><b>${C.gain>0?"+":""}${dec(C.gain.toFixed(1))}</b><span>cm potvrdené</span></div>
   </div>

   <section class="card rankcard">
     ${ringSvg(rp,r+1)}
     <div class="rinfo"><small>Rank ${r+1} z ${RANKS.length}</small><b>${RANKS[r][1]}</b>
       <span>${C.xp} XP${nx?` · do ${nx[1]} chýba ${nx[0]-C.xp} XP`:""}</span>
       ${nx?`<span class="rnext">Ďalší rank = <b>${eur(nx[2])}</b></span>`:""}</div>
   </section>

   <section class="card">
     <div class="moneyhead"><div><small class="lbl">Zarobené</small><div class="money">${eur(tot)}</div></div>
       <div class="due-box"><small class="lbl">Na vyplatenie</small><b>${eur(tot-paid)}</b></div></div>
     <div class="mbar"><i class="paid" style="width:${paid/MAX_EUR*100}%"></i><i class="due" style="width:${(tot-paid)/MAX_EUR*100}%"></i></div>
     <p class="note">${tot} z ${MAX_EUR} € · vyplatené ${eur(paid)}</p>
     ${goals.length?`<div class="q"><span>Najbližšie odmeny</span><div class="goals">${goals.map(g=>`<div class="goal"><div class="gtop"><b>${esc(g.l)}</b><span class="eur">${eur(g.e)}</span></div><div class="gbar"><i style="width:${Math.round(Math.min(1,g.p)*100)}%"></i></div><small>${esc(g.t)}</small></div>`).join("")}</div></div>`:""}
   </section>

   ${baseline()?`<section class="card">
     <span class="who">Pohyblivosť členka</span>
     <h2>Koleno k stene</h2>
     ${chartSvg()}
     <p class="note">Priemer oboch nôh v cm. Prerušovaná čiara je východisko, zelené pásmo je norma pre tvoju výšku.</p>
   </section>`:""}

   <section class="card">
     <span class="who">Odznaky ${nB}/${BADGES.length}</span>
     <div class="badges">${BADGES.map(b=>[b,b[3](C)]).sort((a,c)=>c[1]-a[1]).map(([b,on])=>{const [t,n,d,f,e,mx]=b, k=bCount(b,C);return `<div class="bd${on?"":" off"}${mx?" repb":""}" title="${esc(d)}">${badgeSvg(t,on)}${mx&&k?`<i class="cnt">×${k}</i>`:""}<b>${esc(n)}</b><small>${esc(d)}</small><span class="eur">${mx?`${eur(k*e)} / ${eur(mx*e)}`:eur(e)}</span></div>`}).join("")}</div>
   </section>

   <div class="links">
     ${installBtn()}
     <button class="ghost" id="introBtn">Ako funguje appka</button>
     ${last&&last.level!=="green"?`<button class="ghost" id="playAnimH">Čo hrozí, ak sa to nerieši</button>`:""}
     <button class="ghost lockbtn" id="parentBtn"><svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><rect x="4" y="9" width="12" height="9" rx="2" fill="currentColor"/><path d="M7 9V6a3 3 0 0 1 6 0v3" fill="none" stroke="currentColor" stroke-width="2"/></svg><span>Rodičovská zóna</span></button>
   </div>`;
  const $=id=>document.getElementById(id);
  if($("startTrain")) $("startTrain").onclick=()=>{dropRun();newTraining();go("train")};
  if($("runGo")) $("runGo").onclick=()=>{const rn=pendingRun(); if(rn) resumeRun(rn); else render()};
  if($("runDrop")) $("runDrop").onclick=()=>{dropRun();render()};
  if($("newScreen")) $("newScreen").onclick=()=>{A={};save();st=0;go("screen")};
  $("introBtn").onclick=openIntro; bindInstall();
  if($("playAnimH")) $("playAnimH").onclick=openPlayer;
  $("parentBtn").onclick=()=>askPin(()=>{PARENT_OK=true;go("parent")},"Rodičovská zóna");
}

