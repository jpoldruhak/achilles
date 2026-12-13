/* ---------- RODIČOVSKÁ ZÓNA (po PIN) ---------- */
// Bolesť: 2 posledné tréningy „bolelo“ = zastaviť a k lekárovi; 3 z posledných 5 s bolesťou = sledovať
function painAlert(){
  const ss=sessions().filter(s=>s.status!=="rejected"), l5=ss.slice(0,5), n=l5.filter(s=>s.pain==="mild"||s.pain==="hurt").length;
  if(ss.length>=2&&ss.slice(0,2).every(s=>s.pain==="hurt")) return {lvl:"bad",t:"Posledné 2 tréningy syn ukončil s bolesťou. Prerušte cvičenie a poraďte sa s ortopédom."};
  if(n>=3) return {lvl:"warn",t:`${n} z posledných ${l5.length} tréningov s bolesťou. Skontrolujte techniku (ťah áno, bolesť nie, bez hupkania) a povedzte to lekárovi.`};
  return null;
}
// Progres: ak sa za ≥ 4 týždne nezlepší o 0,5 cm, upozorní rodiča (dávkovanie appka sama nemení)
function stallAlert(){
  const b=baseline(); if(!b) return null;
  const pts=[{d:b.d,g:0},...gainSeries()], cut=new Date(); cut.setDate(cut.getDate()-28); const cutD=isoD(cut);
  const ref=pts.filter(p=>p.d<=cutD).pop(); if(!ref) return null;
  const rec=pts.filter(p=>p.d>ref.d); if(rec.length<2) return null;
  const now=Math.min(rec[rec.length-1].g,rec[rec.length-2].g), wk=Math.round(dayDiff(rec[rec.length-1].d,ref.d)/7);
  if(now-ref.g>=0.5) return null;
  const days=new Set(sessions().filter(okS).filter(s=>s.d>cutD).map(s=>s.d)).size;
  return {wk,dg:now-ref.g,days,low:days<20};
}
// pripomenúť zálohu: nikdy (a už sú tréningy) alebo pred > 30 dňami
function backupAge(){const d=LS(K("lastbk"),null); if(!d) return sessions().length>=3?{d:null}:null; const n=dayDiff(today(),d); return n>30?{d,n}:null}
function sessRows(ss){
  const ST={ok:"schválený",pending:"čaká",rejected:"zamietnutý"};
  return `<div class="tbl"><table><thead><tr><th>Dátum</th><th>Série</th><th>Bolesť</th><th>Stav</th></tr></thead><tbody>${ss.map(x=>`<tr><td>${fmtD(x.d).slice(0,6)}${x.h!=null?` ${x.h}h`:""}</td><td>${x.sets}/${x.of}${x.skip?` <small class="warnc">−${x.skip}</small>`:""}${x.away?` <small class="warnc">${x.away}× preč</small>`:""}</td><td>${({pull:"ťahalo",mild:"mierne",hurt:"bolelo"})[x.pain]||"–"}</td><td>${ST[x.status]||ST.ok}</td></tr>`).join("")}</tbody></table></div>`;
}

let MANG={L:null,R:null}; // uhol holene telefónom pre rozpracované týždenné meranie
function renderParent(){
  if(!PARENT_OK){view="home";return renderHome()}
  document.getElementById("stepLabel").textContent="Rodič";
  applyEx();
  const hs=hist(), last=hs[0], ss=sessions(), C=ctx(), ac=access();
  const pend=ss.filter(s=>s.status==="pending"), base=baseline(), MS=meas(), vmode=LS(K("verify"),"auto");
  const lastM=base?lastKtw():null, mDue=!lastM||dayDiff(today(),lastM.d)>=7;
  const PAIN={pull:"ťahalo",mild:"mierne bolelo",hurt:"bolelo"};
  const PAID=LS(K("paid"),{}), E=earned(C), tot=E.reduce((t,x)=>t+x.eur,0), paid=E.filter(x=>PAID[x.id]).reduce((t,x)=>t+x.eur,0);
  el.innerHTML=`
   <section class="card parenthead">
     <div><span class="who">Rodičovská zóna</span><h1>Prehľad pre rodiča</h1></div>
     <button class="primary small" id="lockBtn">Zamknúť</button>
     ${hasPin()?"":`<div class="warnbox">PIN nie je nastavený, zóna je prístupná pre každého. Nastav ho dole v Nastaveniach.</div>`}
     <div class="tiles in">
       <div class="tile"><small>Na schválenie</small><b>${pend.length}</b></div>
       <div class="tile"><small>Na vyplatenie</small><b>${eur(tot-paid)}</b></div>
       <div class="tile"><small>Meranie</small><b>${mDue?"teraz":`o ${7-dayDiff(today(),lastM.d)} d`}</b></div>
     </div>
   </section>

   ${pend.length?`<section class="card appr">
     <span class="who">Na schválenie</span><h2>${pend.length} ${pend.length===1?"tréning čaká":"tréningy čakajú"}</h2>
     ${pend.map(x=>`<div class="pitem">
       <div class="meta"><span>${fmtD(x.d)}</span><span>${x.sets}/${x.of} sérií</span><span>${PAIN[x.pain]||""}</span>${x.away?`<span class="warnc">${x.away}× odišiel z appky</span>`:""}</div>
       ${x.vid?`<video id="vid-${x.id}" controls playsinline preload="metadata"></video>`:(x.novid||x.photoPlan===undefined||!x.photoPlan?`<p class="warnc">${x.novid?"Bez videa: syn uviedol, že sa nedalo nahrať.":"Bez videa: tréning ukončený pred kontrolnou sériou."}</p>`:"")}
       ${x.photoPlan?`<div class="phgrid">${(x.photos||[]).map(f=>`<figure><img id="img-${f.id}" alt="Kontrolná fotka ${esc(f.ex)}"><figcaption>${esc(f.ex)}${f.side?(f.side==="L"?" · ľavá":" · pravá"):""} · ${f.t}</figcaption></figure>`).join("")}</div>
         ${(x.photos||[]).length<x.photoPlan?`<p class="warnc">Fotky: ${(x.photos||[]).length} z ${x.photoPlan}${x.photoFail?` · ${x.photoFail}× kamera zlyhala alebo nebola povolená`:" · tréning skončil pred plánovanou fotkou"}</p>`:""}`:""}
       <div class="nav"><button class="ghost small rej" data-id="${x.id}">Zamietnuť</button><button class="primary small apr" data-id="${x.id}">Schváliť</button></div></div>`).join("")}
   </section>`:""}

   ${(()=>{const pa=painAlert(), sa=stallAlert(), bk=backupAge(); if(!pa&&!sa&&!bk) return "";
     return `<section class="card"><span class="who">Upozornenia</span>
       ${bk?`<div class="warnbox pend">${bk.d?`Posledná záloha pred ${bk.n} dňami.`:"Záloha dát ešte nebola stiahnutá."} Pri strate alebo resetovaní telefónu sa stratia aj odmeny. Stiahni ju dole v Nastaveniach.</div>`:""}
       ${pa?`<div class="warnbox${pa.lvl==="bad"?"":" pend"}">${esc(pa.t)}</div>`:""}
       ${sa?`<div class="warnbox pend">Za posledn${sa.wk>=5?"ých":"é"} ${sa.wk} ${sa.wk>=5?"týždňov":"týždne"} bez zlepšenia o 0,5 cm (zmena ${sa.dg>=0?"+":""}${dec(sa.dg.toFixed(1))} cm). Dochádzka za 28 dní: ${sa.days} dní.</div>
         <p class="note">${sa.low?"Najprv pravidelnosť: aspoň 5 dní v týždni. Pri menej ako 20 dňoch za mesiac sa zlepšenie nedá čakať.":`Cvičí pravidelne, ale bez zlepšenia. Poraďte sa s ortopédom alebo fyzioterapeutom (úprava cvikov, nočná dlaha).${maxPerDay()<2?" V Pravidlách sú povolené 2 tréningy denne – strečing 2× denne zrýchľuje zlepšenie.":""} Dávkovanie v appke meňte len po porade.`}</p>`:""}
     </section>`})()}

   ${base?`<section class="card">
     <span class="who">Týždenné meranie</span><h2>Koleno k stene</h2>
     <p>Východisko ${fmtD(base.d)}: ľavá ${dec(base.kl)} cm, pravá ${dec(base.kr)} cm (≈ ${degOf((base.kl+base.kr)/2)}°). Potvrdené zlepšenie: <b>${C.gain>0?"+":""}${dec(C.gain.toFixed(1))} cm</b> (priemer oboch nôh).</p>
     ${(()=>{const n2=CM_STEPS.find(([v])=>C.gain<v-1e-9);return n2?`<p>Ďalšia odmena: <b>+${dec(n2[0])} cm = ${eur(n2[1])}</b>. Zlepšenie sa započíta, keď ho potvrdia 2 merania po sebe.</p>`:`<p><b>Všetky odmeny za zlepšenie získané.</b></p>`})()}
     <p class="note">${heightCm()?`Výška ${heightCm()} cm: norma od ${dec(ktwOk())} cm, pod ${dec(ktwLim())} cm obmedzené.`:`Zadaj výšku syna pre presné pásma (teraz počítané pre 145 cm).`} ${mDue?"Meranie je na rade.":`Ďalšie meranie o ${7-dayDiff(today(),lastM.d)} dní.`}</p>
     <details class="set"><summary>Ako merať, aby čísla boli porovnateľné</summary><ul class="find">
       <li>Vždy meria ten istý rodič, pri tej istej stene, rovnakým metrom, naboso.</li>
       <li>Chodidlo smeruje rovno k stene. Meria sa od špičky palca. Päta sa nesmie zdvihnúť.</li>
       <li>Každú nohu zmeraj 3-krát. Appka použije prostrednú hodnotu (medián).</li>
       <li>Najlepšie v rovnakom čase dňa, pred tréningom, nie po ňom.</li>
       <li>Chyba merania je asi ±0,6 cm, preto sa zlepšenie počíta až po potvrdení v 2 meraniach po sebe.</li></ul></details>
     ${MS.length?`<div class="tbl"><table><thead><tr><th>Dátum</th><th>Ľavá</th><th>Pravá</th><th>Uhol</th><th>Zmena</th></tr></thead><tbody>${MS.slice(0,6).map(m=>{const dv=(m.kl+m.kr)/2-(base.kl+base.kr)/2;return `<tr><td>${fmtD(m.d)}</td><td>${dec(m.kl)} cm</td><td>${dec(m.kr)} cm</td><td>${m.al!=null&&m.ar!=null?`${dec(r1((m.al+m.ar)/2))}° tel.`:`≈ ${degOf((m.kl+m.kr)/2)}°`}</td><td>${dv>=0?"+":""}${dec(dv.toFixed(1))} cm</td></tr>`}).join("")}</tbody></table></div>`:""}
     <div class="q"><span>Výška syna</span><div class="num hnum"><input id="mH" type="number" inputmode="decimal" min="100" max="210" step="1" value="${heightCm()||""}" aria-label="Výška v cm"><span>cm</span></div></div>
     <div class="sides">${[["L","Ľavá"],["R","Pravá"]].map(([x,l])=>`<div class="side"><b>${l}</b>${[1,2,3].map(k=>`<div class="num n3"><input id="m${x}${k}" type="number" inputmode="decimal" min="0" max="25" step="0.1" aria-label="${l} noha, meranie ${k}, cm"><span>cm</span></div>`).join("")}
       <button class="ghost small" id="mInc${x}">Uhol telefónom</button><small class="note" id="mAng${x}">${MANG[x]!=null?`${dec(MANG[x])}°`:""}</small></div>`).join("")}</div>
     <p class="hint" id="mErr" hidden>Zadaj 3 merania pre každú nohu.</p>
     <div class="nav"><button class="${mDue?"primary":"ghost"}" id="mSave">Uložiť meranie</button></div>
   </section>`:""}

   ${ss.length?`<section class="card">
     <span class="who">História</span><h2>Posledné tréningy</h2>
     ${sessRows(ss.slice(0,10))}
     ${ss.length>10?`<details class="set"><summary>Ďalšie (${Math.min(ss.length,60)-10})</summary>${sessRows(ss.slice(10,60))}</details>`:""}
     <p class="note">−N = preskočené série, preč = odchod z appky počas tréningu. Súhrn po týždňoch je v Správe pre lekára.</p>
   </section>`:""}

   <section class="card">
     <span class="who">Odmeny</span><h2>Vyplácanie</h2>
     <div class="stat stat3"><div><small>Zarobené</small><b>${eur(tot)}</b></div><div><small>Vyplatené</small><b>${eur(paid)}</b></div><div><small>Na vyplatenie</small><b class="due">${eur(tot-paid)}</b></div></div>
     ${E.length?`<div class="ledger">${ledgerRows(E,PAID).reverse().map(r=>{const due=r.ids.filter(i=>!r.paidIds.includes(i));
        return `<div><span>${esc(r.label)}${r.rep?` ×${r.ids.length}`:""}</span><span>${eur(r.eur)}</span>${due.length?`<button class="ghost small pay" data-id="${due.join(",")}">${r.rep&&r.paidIds.length?`Vyplatiť ${eur(due.length*FULL_EUR)}`:"Vyplatiť"}</button>`:`<span class="paid">vyplatené ${fmtD(r.date)}</span>`}</div>`}).join("")}</div>`:`<p>Zatiaľ nič na vyplatenie.</p>`}
     <p class="note">Vyplatiť stlač po odovzdaní peňazí. Maximum spolu ${MAX_EUR} €.</p>
   </section>

   <section class="card">
     <span class="who">Skríning</span>
     <h2>${last?`Posledný ${fmtD(last.d)} <span class="badge ${last.level}">${LV[last.level][0]}</span>`:"Zatiaľ bez skríningu"}</h2>
     ${hs.length?histTable(hs.slice(0,5)):""}
     ${ac.reason==="red"&&!ac.ok?`<div class="lock"><p>Tréning je zamknutý po červenom výsledku.</p><div class="nav"><button class="ghost small" id="docok">Lekár cvičenie povolil</button></div></div>`:""}
     ${SKIP.size?`<p class="note">Päty zo schodu sú vynechané pre bolesť päty zo skríningu.</p>`:""}
     <div class="nav wrap3"><button class="ghost" id="newScreen">Nový skríning</button><button class="ghost" id="report">Správa pre lekára (PDF)</button></div>
   </section>

   ${exCard()}

   ${remindCard()}

   <section class="card">
     <span class="who">Nastavenia</span><h2>Pravidlá</h2>
     <div class="setf"><label class="lbl" for="pinNew">${hasPin()?"Nový PIN":"PIN"} (4 číslice)</label><input id="pinNew" class="pin" type="password" inputmode="numeric" maxlength="4" autocomplete="off">
       <p class="hint" id="pinNewErr" hidden>PIN musí mať 4 číslice.</p>
       <div class="nav"><button class="ghost small" id="pinSet">${hasPin()?"Zmeniť PIN":"Nastaviť PIN"}</button></div></div>
     <div class="q"><span>Tréningov denne do XP a odmien</span>${[1,2,3].map(v=>`<label class="chk"><input type="radio" name="maxday" value="${v}" ${maxPerDay()===v?"checked":""}> <span>${v}${v===2?" (odporúčané)":""}</span></label>`).join("")}
       <p class="note">Strečing 2× denne zrýchľuje zlepšenie. Viac ako 2× denne už neprináša ďalší efekt a iba urýchli zarábanie.</p></div>
     <div class="q"><span>Kontrolné fotky počas tréningu</span>${[[0,"Vypnuté"],[1,"1 fotka"],[2,"2 fotky (odporúčané)"],[3,"3 fotky"]].map(([v,l])=>`<label class="chk"><input type="radio" name="phn" value="${v}" ${(photoCfg().on?photoCfg().n:0)===v?"checked":""}> <span>${l}</span></label>`).join("")}
       <p class="note">Predná kamera sa zapne na 1–2 sekundy v náhodnom momente série s časovačom. Syn o fotkách vie, upozornenie má pred štartom. Pri zapnutých fotkách čaká každý tréning na schválenie, potom sa fotky zmažú.</p></div>
     <div class="q"><span>Kontrolné video</span>${VMODES.map(([v,l])=>`<label class="chk"><input type="radio" name="vmode" value="${v}" ${vmode===v?"checked":""}> <span>${l}</span></label>`).join("")}
       <p class="note">Pri zapnutom videu sa tréning započíta až po schválení. Teraz: ${verifyOn()?"zapnuté":"vypnuté"}.</p></div>
     <div class="q"><span>Záloha dát</span>
       <p class="note">Skríningy, tréningy, merania, odmeny, vlastné cviky a nastavenia (bez videí a fotiek cvikov). Použi pri výmene telefónu. Posledná záloha: <b>${LS(K("lastbk"),null)?fmtD(LS(K("lastbk"),null)):"nikdy"}</b>.</p>
       <div class="nav wrap3"><button class="ghost small" id="bkExp">Stiahnuť zálohu</button><label class="ghost small btnghost" for="bkImp">Obnoviť zo zálohy</label><input id="bkImp" class="vh" type="file" accept="application/json,.json"></div>
       <p class="note" id="bkMsg"></p></div>
     ${installCard()}
     <p class="note">Verzia aplikácie: <b>${esc(window.APP_VER||"náhľad")}</b></p>
     <p class="note">XP: 5 za sériu, 50 za celý tréning, bonus 5 × dni v rade (max 50) raz denne. Do XP sa počíta najviac ${maxPerDay()} ${maxPerDay()===1?"tréning":"tréningy"} denne.</p>
     ${TEST?"":`<div class="nav"><button class="ghost small" id="tMode">Testovací režim</button></div>`}
   </section>

   ${TEST?`<section class="card testcard">
     <span class="who">Testovací režim</span><h2>Nástroje</h2>
     <div class="nav wrap3"><button class="ghost small" id="tOrange">Ukážkový výsledok: oranžová</button><button class="ghost small" id="tRed">Ukážkový výsledok: červená</button></div>
     <div class="nav wrap3"><button class="ghost small" id="tWeek">Pridať 7 dní tréningov</button><button class="ghost small" id="tMeas">Pridať 2 merania +1 cm</button><button class="ghost small" id="tAnim">Prehrať animáciu</button></div>
     <label class="chk"><input type="checkbox" id="tFast" ${FAST?"checked":""}> <span>Rýchle časovače (cvik 3 s, pauza 2 s)</span></label>
     <div class="nav wrap3"><button class="ghost small" id="tClear">Vymazať testovacie dáta</button><button class="primary small" id="tExit">Ukončiť testovací režim</button></div>
   </section>`:""}
   <div class="nav"><button class="primary" id="lockBtn2">Zamknúť a späť na prehľad</button></div>`;

  const $=id=>document.getElementById(id);
  const lockGo=()=>{PARENT_OK=false;go("home")};
  $("lockBtn").onclick=lockGo; $("lockBtn2").onclick=lockGo;
  if($("docok")) $("docok").onclick=()=>{LSset(K("docok"),true);render()};
  const setStatus=(id,s2)=>{const Ls=sessions(), x=Ls.find(z=>String(z.id)===String(id)); if(!x) return; x.status=s2; if(x.vid){IDB.del(x.vid);x.vid=null} (x.photos||[]).forEach(f=>IDB.del(f.id)); x.photos=[]; LSset(K("sessions"),Ls); render()};
  el.querySelectorAll(".apr").forEach(b=>b.onclick=()=>setStatus(b.dataset.id,"ok"));
  el.querySelectorAll(".rej").forEach(b=>b.onclick=()=>setStatus(b.dataset.id,"rejected"));
  pend.forEach(x=>(x.photos||[]).forEach(f=>IDB.get(f.id).then(bl=>{const im=document.getElementById("img-"+f.id); if(im&&bl) im.src=URL.createObjectURL(bl)}).catch(()=>{})));
  pend.forEach(x=>{if(x.vid) IDB.get(x.vid).then(bl=>{const v=document.getElementById("vid-"+x.id); if(v&&bl) v.src=URL.createObjectURL(bl)}).catch(()=>{})});
  if($("mSave")) $("mSave").onclick=()=>{
    const vals=x=>[1,2,3].map(k=>parseNum($("m"+x+k).value)), VL=vals("L"), VR=vals("R"), hh=parseNum($("mH").value);
    if([...VL,...VR].some(v=>isNaN(v)||v<0||v>25)){$("mErr").textContent="Zadaj 3 merania pre každú nohu, 0–25 cm.";$("mErr").hidden=false;return}
    if(isNaN(hh)||hh<100||hh>210){$("mErr").textContent="Zadaj výšku syna v cm (100–210).";$("mErr").hidden=false;return}
    const l=r1(median(VL)), rr=r1(median(VR));
    const spread=Math.max(Math.max(...VL)-Math.min(...VL),Math.max(...VR)-Math.min(...VR));
    if(spread>1.5&&$("mSave").dataset.sp!=="1"){$("mErr").textContent=`Tri merania jednej nohy sa líšia o ${dec(spread.toFixed(1))} cm. Skús zmerať znova, alebo stlač tlačidlo ešte raz a uložia sa takto.`;$("mErr").hidden=false;$("mSave").dataset.sp="1";return}
    const prev=lastKtw(), jump=prev?(l+rr)/2-(prev.kl+prev.kr)/2:0;
    if(Math.abs(jump)>3&&$("mSave").dataset.ok!=="1"){$("mErr").textContent=`Zmena ${jump>0?"+":""}${dec(jump.toFixed(1))} cm oproti poslednému meraniu je nezvyčajne veľká. Skontroluj hodnoty a ak sú správne, stlač tlačidlo znova.`;$("mErr").hidden=false;$("mSave").dataset.ok="1";$("mSave").textContent="Áno, hodnoty sú správne";return}
    const M2=meas(); if(M2[0]&&M2[0].d===today()) M2.shift(); M2.unshift({d:today(),kl:l,kr:rr,raw:{L:VL,R:VR},...(MANG.L!=null?{al:MANG.L}:{}),...(MANG.R!=null?{ar:MANG.R}:{})}); MANG={L:null,R:null}; LSset(K("meas"),M2.slice(0,200)); LSset(K("height"),Math.round(hh)); render()};
  ["L","R"].forEach(x=>{const b=$("mInc"+x); if(b) b.onclick=()=>openIncline(`Koleno k stene, ${x==="L"?"ľavá":"pravá"}`,"tibia",v=>{MANG[x]=r1(median(v));
    const cm=[1,2,3].map(k=>parseNum($("m"+x+k).value)); $("mAng"+x).innerHTML=cm.every(c=>!isNaN(c))?angNote(MANG[x],r1(median(cm))):`${dec(MANG[x])}°`})});
  if($("mSave")) el.querySelectorAll(".sides input,#mH").forEach(i=>i.addEventListener("input",()=>{const b=$("mSave"); delete b.dataset.sp; delete b.dataset.ok; b.textContent="Uložiť meranie"; $("mErr").hidden=true}));
  el.querySelectorAll(".pay").forEach(b=>b.onclick=()=>{const P2=LS(K("paid"),{}); b.dataset.id.split(",").forEach(i=>P2[i]=today()); LSset(K("paid"),P2); render()});
  $("newScreen").onclick=()=>{A={};save();st=0;go("screen")};
  $("report").onclick=openReport;
  bindRemind($); bindInstall(); bindEx($);
  $("pinSet").onclick=async()=>{const v=$("pinNew").value; if(!/^\d{4}$/.test(v)){$("pinNewErr").hidden=false;return} LSset(K("pin"),await pinMake(v)); LSset(K("pinfail"),{n:0,until:0}); render()};
  el.querySelectorAll("input[name=maxday]").forEach(i=>i.onchange=()=>{LSset(K("maxday"),+i.value);render()});
  el.querySelectorAll("input[name=phn]").forEach(i=>i.onchange=()=>{const n=+i.value; LSset(K("photo"),n?{on:true,n}:{on:false,n:2}); render()});
  el.querySelectorAll("input[name=vmode]").forEach(i=>i.onchange=()=>{LSset(K("verify"),i.value);render()});
  const BK=["draft","hist","sessions","docok","paid","pin","verify","meas","introSeen","maxday","height","remind","photo","cex","exoff"];
  $("bkExp").onclick=()=>{const o={app:"achilles",v:1,d:today(),ver:window.APP_VER||"",data:{}}; BK.forEach(k=>{const v=LS(K(k),undefined); if(v!==undefined) o.data[k]=v});
    try{const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([JSON.stringify(o)],{type:"application/json"}));a.download=`achilles-zaloha-${today()}.json`;document.body.appendChild(a);a.click();a.remove();LSset(K("lastbk"),today());render();$("bkMsg").textContent="Záloha stiahnutá do priečinka Stiahnuté. Ulož ju aj mimo telefónu (e-mail, Disk)."}catch(e){$("bkMsg").textContent="Sťahovanie tu nie je dostupné. Funguje v nainštalovanej aplikácii."}};
  $("bkImp").onchange=e=>{const f=e.target.files&&e.target.files[0]; if(!f) return; e.target.value=""; f.text().then(t=>{const o=JSON.parse(t); if(o.app!=="achilles"||!o.data||typeof o.data!=="object") throw 0;
    const n=k=>Array.isArray(o.data[k])?o.data[k].length:0;
    if(!confirm(`Záloha z ${o.d?fmtD(o.d):"neznámeho dňa"}: ${n("sessions")} tréningov, ${n("hist")} skríningov, ${n("meas")} meraní.\n\nPrepíše všetky súčasné údaje v tomto telefóne (teraz ${sessions().length} tréningov, ${meas().length} meraní). Pokračovať?`)) return;
    BK.forEach(k=>{try{localStorage.removeItem(K(k))}catch(_){}}); Object.entries(o.data).forEach(([k,v])=>{if(BK.includes(k)) LSset(K(k),v)}); clearRun(); A=LS(K("draft"),{})||{}; render(); $("bkMsg").textContent=`Obnovené zo zálohy z ${o.d?fmtD(o.d):"?"}.`}).catch(()=>{$("bkMsg").textContent="Súbor nie je záloha tejto aplikácie."})};
  if($("tMode")) $("tMode").onclick=()=>{try{localStorage.setItem("achilles-mode","test")}catch(e){} location.hash="test"; PARENT_OK=false; reload()};
  if(TEST){
    $("tOrange").onclick=()=>{A={...SAMPLE};save();store();st=STEPS.length-1;go("screen")};
    $("tRed").onclick=()=>{A={...SAMPLE,cavus:"yes"};save();store();st=STEPS.length-1;go("screen")};
    $("tWeek").onclick=()=>{const s2=sessions(); for(let i=7;i>=1;i--){const d=new Date();d.setDate(d.getDate()-i);const k=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`; if(!s2.some(x=>x.d===k)) s2.push({d:k,h:i%2?7:18,sets:PLAN.length,of:PLAN.length,pain:"pull"})} s2.sort((a,b)=>a.d<b.d?1:-1); LSset(K("sessions"),s2); render()};
    $("tMeas").onclick=()=>{const b2=baseline(); if(!b2) return; const d=new Date(), k=n=>{const x=new Date(d);x.setDate(d.getDate()-n);return `${x.getFullYear()}-${String(x.getMonth()+1).padStart(2,"0")}-${String(x.getDate()).padStart(2,"0")}`};
      LSset(K("meas"),[{d:k(0),kl:r1(b2.kl+1.1),kr:r1(b2.kr+1)},{d:k(7),kl:r1(b2.kl+1),kr:r1(b2.kr+1.1)},{d:k(14),kl:r1(b2.kl+.4),kr:r1(b2.kr+.5)}]); render()};
    $("tAnim").onclick=openPlayer;
    $("tFast").onchange=()=>{FAST=$("tFast").checked;try{localStorage.setItem("achilles-test-fast",FAST?"1":"0")}catch(e){}};
    $("tClear").onclick=()=>{try{["draft","hist","sessions","docok","reward","paid","pin","verify","meas","introSeen","maxday","height","remind","bgsync","photo","pinfail","lastbk","run","cex","exoff"].forEach(k=>localStorage.removeItem("achilles-test-"+k))}catch(e){} A={}; PARENT_OK=false; go("home")};
    $("tExit").onclick=()=>{try{localStorage.removeItem("achilles-mode")}catch(e){} try{history.replaceState(null,"",location.pathname+location.search)}catch(e){location.hash=""} PARENT_OK=false; reload()};
  }
}

