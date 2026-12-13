let GAIN=null;
function renderGain(){
  document.getElementById("stepLabel").textContent="Výsledok tréningu";
  const C=ctx(), g=GAIN||{xp:0,lvUp:false,newB:[],eur:0};
  el.innerHTML=`<section class="card">
     <span class="who">Tréning uložený</span>
     <div class="gainxp">+${g.xp} <small>XP</small></div>
     ${g.pending?`<div class="warnbox pend">Čaká na schválenie rodičom. XP a € sa pripíšu po schválení.</div>`:""}
     ${g.dup?`<p class="note">Dnešný limit ${maxPerDay()} ${maxPerDay()===1?"tréningu":"tréningov"} do XP je naplnený. Tento tréning sa zapíše, ale XP ani € nepridá.</p>`:""}
     ${g.eur?`<div class="gaineur">+${eur(g.eur)} <small>${g.pending?"po schválení":"na vyplatenie"}</small></div>`:""}
     ${g.lvUp?`<div class="lvup">Nový rank: <b>${RANKS[rankOf(C.xp)][1]}</b></div>`:""}
     ${rankBlock(C.xp)}
     <div class="stat stat3"><div><small>Dní v rade</small><b>${C.streak}</b></div><div><small>Rekord</small><b>${C.best}</b></div><div><small>Tréningy</small><b>${C.total}</b></div></div>
   </section>
   ${g.full?`<section class="card fullcard"><div class="bd">${badgeSvg("100%",true)}</div><div><span class="who">Bez skratiek</span><h2>+${eur(FULL_EUR)} za celý tréning</h2><p class="note">${g.pending?"Pripíše sa po schválení rodičom.":"Pripísané na vyplatenie."}</p></div></section>`:""}
   ${g.newB.length?`<section class="card"><span class="who">Nový odznak</span><div class="badges">${g.newB.map(([t,n,d,f,e])=>`<div class="bd">${badgeSvg(t,true)}<b>${esc(n)}</b><small>${esc(d)}</small><span class="eur">${eur(e)}</span></div>`).join("")}</div></section>`:""}
   <div class="nav"><button class="primary" id="home">Na prehľad</button></div>`;
  document.getElementById("home").onclick=()=>go("home");
}

