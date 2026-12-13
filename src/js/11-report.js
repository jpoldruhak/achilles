/* ---------- SPRÁVA PRE LEKÁRA (tlač / PDF) ---------- */
const PAIN_TXT={pull:"ťahalo, bez bolesti",mild:"mierne bolelo",hurt:"bolelo, prestal"};
const isoD=x=>`${x.getFullYear()}-${String(x.getMonth()+1).padStart(2,"0")}-${String(x.getDate()).padStart(2,"0")}`;
function reportHtml(){
  const hs=hist(), last=hs[0], base=baseline(), MS=meas(), H=heightCm();
  const ss=sessions().filter(s=>s.status!=="rejected"&&s.status!=="pending"), rej=sessions().filter(s=>s.status==="rejected").length;
  const cmDeg=(v,h)=>`${dec(r1(v))} cm (≈ ${degOf(v,h||H_())}°)`;
  // posledný skríning – detail len ak rozpracovaný záznam zodpovedá uloženému výsledku
  let det="";
  if(last&&STEPS.every(complete)){const r=evaluate(); if(r.level===last.level&&Math.abs(r.kl-last.kl)<.05&&Math.abs(r.kr-last.kr)<.05){
    const qrow=[], sideL=Object.fromEntries(SIDE_OPTS);
    STEPS.forEach(s=>{(s.qs||[]).forEach(([n,q,o])=>{const a=(o.find(x=>x[0]===A[n])||[])[1]; if(a) qrow.push([s.id==="history"?q:s.title,a])});
      (s.sides||[]).forEach(([n,l])=>qrow.push([`${s.title}, ${l.toLowerCase()}`,`Ľ: ${sideL[A[n+"L"]]||"–"} · P: ${sideL[A[n+"R"]]||"–"}`]));
      (s.nums||[]).forEach(([n,l])=>qrow.push([`${s.title}, ${l.toLowerCase()}`,`${[1,2,3].map(k=>dec(A[n+k])).join(" / ")} cm → medián ${cmDeg(A[n],parseNum(A.height))}`]))});
    const lst=(t,a)=>a.length?`<h3>${t}</h3><ul>${a.map(x=>`<li>${esc(x)}</li>`).join("")}</ul>`:"";
    det=`${lst("Varovné znaky",r.red)}${lst("Obmedzenie pohyblivosti",r.lim)}${lst("Poznámky",r.info)}
      <h3>Odpovede a testy (${fmtD(last.d)}, výška ${esc(A.height)} cm)</h3><table><tbody>${qrow.map(([q,a])=>`<tr><td>${esc(q)}</td><td>${esc(a)}</td></tr>`).join("")}</tbody></table>`}}
  // koleno k stene
  const bv=base?(base.kl+base.kr)/2:0;
  const ktw=[...(base?[{...base,src:"skríning (východisko)"}]:[]),...hs.slice(0,-1).map(h=>({...h,src:"skríning"})),...MS.map(m=>({...m,src:"meranie"}))].sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:(a.src[0]==="s"&&a.src.length>9?-1:0));
  // dochádzka po týždňoch (pondelok–nedeľa), posledných 8 týždňov
  const mon=new Date(); mon.setHours(12,0,0,0); mon.setDate(mon.getDate()-((mon.getDay()+6)%7));
  const wk=[], f0=ss.length?ss[ss.length-1].d:today(); for(let i=0;i<8;i++){const a=new Date(mon); a.setDate(mon.getDate()-7*i); const b=new Date(a); b.setDate(a.getDate()+6); if(isoD(b)<f0) break;
    const A1=isoD(a), B1=isoD(b), w=ss.filter(s=>s.d>=A1&&s.d<=B1), pc=k=>w.filter(s=>s.pain===k).length;
    wk.push({l:`${fmtD(A1).slice(0,6)}–${fmtD(B1).slice(0,6)}`,days:new Set(w.map(s=>s.d)).size,full:w.filter(s=>s.sets>=s.of).length,part:w.filter(s=>s.sets<s.of).length,mild:pc("mild"),hurt:pc("hurt"),away:w.reduce((t,s)=>t+(s.away||0),0),cur:i===0})}
  const first=ss.length?ss[ss.length-1].d:null, span=first?dayDiff(today(),first)+1:0, days=new Set(ss.map(s=>s.d)).size;
  const painful=ss.filter(s=>s.pain==="mild"||s.pain==="hurt");
  const ex=EX.filter(e=>!(e.heelLoad&&last&&last.hp)).map(e=>`<li>${esc(e.name)} (${esc(e.tag.toLowerCase())}): ${e.sets} × ${e.reps?esc(e.reps):e.dur+" s"}${e.sides?" na každú nohu":""}</li>`).join("");
  return `<div class="rbar noprint"><button class="ghost small" id="rClose">Zavrieť</button><button class="primary small" id="rPrint">Uložiť PDF / tlačiť</button></div>
  <p class="noprint rnote">V okne tlače vyber tlačiareň <b>Uložiť ako PDF</b>.</p>
  <header><h1>Achilles – podklady pre ortopéda</h1><p>Vytvorené ${fmtD(today())} v domácej aplikácii. Merania robí rodič doma, nie je to lekárske vyšetrenie.${H?` Výška ${H} cm.`:""}</p></header>
  <section><h2>Skríning</h2>${last?`<p>Posledný ${fmtD(last.d)}: <b>${LV[last.level][0]} – ${LV[last.level][1]}</b>. Koleno k stene ľavá ${cmDeg(last.kl)}, pravá ${cmDeg(last.kr)}.</p>
    ${hs.length>1?`<table><thead><tr><th>Dátum</th><th>Výsledok</th><th>Ľavá</th><th>Pravá</th></tr></thead><tbody>${hs.map(h=>`<tr><td>${fmtD(h.d)}</td><td>${LV[h.level][0]}</td><td>${dec(h.kl)} cm</td><td>${dec(h.kr)} cm</td></tr>`).join("")}</tbody></table>`:""}${det}`:"<p>Bez skríningu.</p>"}</section>
  <section><h2>Koleno k stene – vývoj</h2>${base?`<p>Vzdialenosť palca od steny, koleno sa dotkne steny, päta na zemi. 3 merania na nohu, medián. Uhol (≈) je odhad z výšky (≈ 2 ° na 1 cm); „tel.“ = sklon holene zmeraný telefónom (sklonomer, medián 3 meraní). ${H?`Pre výšku ${H} cm: obmedzené pod ${dec(ktwLim())} cm, norma od ${dec(ktwOk())} cm.`:""} Chyba merania ± 0,6 cm.</p>
    ${chartSvg()}
    <table><thead><tr><th>Dátum</th><th>Zdroj</th><th>Ľavá</th><th>Pravá</th><th>Priemer</th><th>Zmena</th></tr></thead><tbody>${ktw.map(m=>{const v=(m.kl+m.kr)/2,dv=v-bv;const tel=v=>v!=null?` · tel. ${dec(v)}°`:""; return `<tr><td>${fmtD(m.d)}</td><td>${m.src}</td><td>${cmDeg(m.kl)}${tel(m.al)}</td><td>${cmDeg(m.kr)}${tel(m.ar)}</td><td>${dec(r1(v))} cm</td><td>${dv>=0?"+":""}${dec(dv.toFixed(1))} cm</td></tr>`}).join("")}</tbody></table>
    <p>Potvrdené zlepšenie (2 merania po sebe): <b>${bestGain()>0?"+":""}${dec(bestGain().toFixed(1))} cm</b> (priemer oboch nôh).</p>`:"<p>Bez meraní.</p>"}</section>
  <section><h2>Dochádzka</h2>${ss.length?`<p>Od ${fmtD(first)} (${span} dní): ${ss.length} tréningov v ${days} dňoch (${Math.round(100*days/Math.max(1,span))} % dní), z toho ${ss.filter(s=>s.sets>=s.of).length} celých. ${rej?`Zamietnuté rodičom: ${rej}.`:""}</p>
    <table><thead><tr><th>Týždeň</th><th>Dni</th><th>Celé</th><th>Čiastočné</th><th>Mierna bolesť</th><th>Bolesť</th></tr></thead><tbody>${wk.map(w=>`<tr><td>${w.l}${w.cur?" (prebieha)":""}</td><td>${w.days}/7</td><td>${w.full}</td><td>${w.part}</td><td>${w.mild}</td><td>${w.hurt}</td></tr>`).join("")}</tbody></table>`:"<p>Zatiaľ žiadne tréningy.</p>"}</section>
  <section><h2>Bolesť po tréningu</h2>${ss.length?`<p>${Object.entries(PAIN_TXT).map(([k,t])=>`${t}: <b>${ss.filter(s=>s.pain===k).length}</b>`).join(" · ")}</p>
    ${painful.length?`<table><thead><tr><th>Dátum</th><th>Hodnotenie</th><th>Série</th></tr></thead><tbody>${painful.slice(0,30).map(s=>`<tr><td>${fmtD(s.d)}</td><td>${PAIN_TXT[s.pain]}</td><td>${s.sets}/${s.of}</td></tr>`).join("")}</tbody></table>`:"<p>Bez bolesti po žiadnom tréningu.</p>"}`:"<p>–</p>"}</section>
  <section><h2>Cvičebný program (1 tréning ≈ 12 min)</h2><ul>${ex}</ul><p>Pred každou sériou 10 s príprava. Odporúčané 1–2 tréningy denne.</p></section>
  <footer>Achilles ${esc(window.APP_VER||"")} · údaje uložené len v telefóne</footer>`;
}
function openReport(){
  const d=document.createElement("div"); d.id="rpt"; d.innerHTML=reportHtml(); document.body.appendChild(d); document.body.classList.add("rptopen"); window.scrollTo(0,0);
  const close=()=>{d.remove();document.body.classList.remove("rptopen")};
  d.querySelector("#rClose").onclick=close;
  d.querySelector("#rPrint").onclick=()=>{try{window.print()}catch(e){}};
  const t=document.title; document.title=`achilles-sprava-${today()}`; addEventListener("afterprint",()=>document.title=t,{once:true});
}

