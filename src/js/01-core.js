let TEST=false, FAST=false;
try{ if(location.hash==="#test") localStorage.setItem("achilles-mode","test"); TEST=localStorage.getItem("achilles-mode")==="test"; FAST=localStorage.getItem("achilles-test-fast")==="1"; }catch(e){ TEST=location.hash==="#test"; }
const K=n=>(TEST?"achilles-test-":"achilles-")+n;
const SIDE_OPTS=[["good","10° a viac za 90°"],["slight","Len trochu za 90°"],["exact","Presne 90°"],["under","Nedosiahne 90°"]];
const RANK={good:0,slight:1,exact:2,under:3};
// Pásma koleno k stene: dospelý (175 cm) pod 9 cm obmedzené, 10+ cm v norme; prepočet úmerne výške (rovnaký uhol holene)
const heightCm=()=>{const h=+LS(K("height"),0); return h>=100&&h<=210?h:0};
const H_=()=>heightCm()||145;
const r1=x=>Math.round(x*10)/10;
const ktwLim=()=>r1(9*H_()/175), ktwOk=()=>r1(10*H_()/175);
// Geometria: d = L·sinθ + r·cosθ − t (L holeň 0,246H, r predný presah kolena 0,03H, t špička pred členkom 0,114H)
function degOf(d,H=H_()){const L=.246*H,r=.03*H,t=.114*H;let lo=0,hi=80;for(let i=0;i<50;i++){const m=(lo+hi)/2,v=L*Math.sin(m*Math.PI/180)+r*Math.cos(m*Math.PI/180)-t;if(v<d)lo=m;else hi=m}return Math.round((lo+hi)/2)}
const median=a=>{const b=a.slice().sort((x,y)=>x-y);return b.length%2?b[(b.length-1)/2]:(b[b.length/2-1]+b[b.length/2])/2};
const parseNum=v=>parseFloat(String(v).replace(",","."));

const svgAngle=`<svg viewBox="0 0 300 150" width="300" role="img" aria-label="Uhol členka pri ťahaní špičky k holeni">
<line x1="40" y1="40" x2="190" y2="110" stroke="var(--muted)" stroke-width="16" stroke-linecap="round"/>
<path d="M190 110 L200 40 L222 36 L214 118 Z" fill="var(--muted)"/>
<line x1="198" y1="112" x2="214" y2="20" stroke="var(--ok)" stroke-width="3" stroke-dasharray="6 5"/>
<line x1="198" y1="112" x2="186" y2="24" stroke="var(--bad)" stroke-width="3" stroke-dasharray="6 5"/>
<text x="218" y="20" fill="var(--ok)" font-size="13" font-weight="700" font-family="var(--f-body)">+10° = OK</text>
<text x="84" y="22" fill="var(--bad)" font-size="13" font-weight="700" font-family="var(--f-body)">pod 90° = skrátené</text>
<text x="40" y="140" fill="var(--muted)" font-size="12" font-family="var(--f-body)">holeň</text>
<text x="226" y="140" fill="var(--muted)" font-size="12" font-family="var(--f-body)">chodidlo</text>
</svg>`;

const svgWall=`<svg viewBox="0 0 300 160" width="300" role="img" aria-label="Test koleno k stene">
<rect x="250" y="10" width="16" height="140" fill="var(--line)"/>
<line x1="20" y1="140" x2="250" y2="140" stroke="var(--line)" stroke-width="3"/>
<path d="M120 140 L176 140 L176 128 L132 126 Z" fill="var(--muted)"/>
<line x1="130" y1="128" x2="246" y2="60" stroke="var(--muted)" stroke-width="16" stroke-linecap="round"/>
<line x1="246" y1="60" x2="160" y2="12" stroke="var(--muted)" stroke-width="16" stroke-linecap="round"/>
<line x1="176" y1="150" x2="250" y2="150" stroke="var(--accent)" stroke-width="2.5"/>
<line x1="176" y1="144" x2="176" y2="156" stroke="var(--accent)" stroke-width="2.5"/>
<line x1="250" y1="144" x2="250" y2="156" stroke="var(--accent)" stroke-width="2.5"/>
<text x="190" y="134" fill="var(--accent)" font-size="14" font-weight="700" font-family="var(--f-body)">? cm</text>
<text x="34" y="132" fill="var(--muted)" font-size="12" font-family="var(--f-body)">päta celá na zemi</text>
</svg>`;

const STEPS=[
 {id:"intro"},
 {id:"history",title:"Dotazník",who:"Vypĺňa rodič spolu so synom",
  qs:[
   ["freq","Chodí po špičkách (doma naboso, cestou, do schodov)?",[["never","Nikdy"],["rare","Občas, keď si nedá pozor"],["often","Často"],["always","Takmer stále"]]],
   ["since","Odkedy?",[["start","Od malička"],["later","Začal neskôr, predtým chodil normálne"],["unknown","Neviem"]]],
   ["sides","Na ktorej nohe?",[["both","Na oboch rovnako"],["one","Výrazne viac na jednej"],["na","Nechodí po špičkách"]]],
   ["trend","Za posledných 6 mesiacov",[["same","Bez zmeny alebo lepšie"],["worse","Zhoršuje sa"]]],
   ["growth","Vyrástol výrazne za posledný rok (5 cm a viac)?",[["no","Nie"],["yes","Áno"],["unknown","Neviem"]]],
   ["sport","Športuje pravidelne (futbal, beh, basketbal…)?",[["no","Nie"],["yes","Áno, 2× týždenne a viac"]]],
   ["heelpain","Bolí ho päta zozadu alebo zboku pri športe alebo po ňom?",[["no","Nie"],["yes","Áno"]]],
   ["pain","Bolí ho lýtko alebo šľacha aj v pokoji alebo v noci?",[["no","Nie"],["yes","Áno"]]],
   ["cavus","Má nápadne vysokú klenbu alebo skrčené prsty na nohách?",[["no","Nie"],["yes","Áno"]]],
   ["sprains","Často si vytkne členok alebo zakopáva?",[["no","Nie"],["yes","Áno"]]],
   ["weak","V telocviku zaostáva v behu a skokoch, rýchlo sa unaví alebo má problém vyjsť schody bez zábradlia?",[["no","Nie"],["yes","Áno"]]],
   ["dev","Bol jeho vývin v ranom veku (sedenie, chôdza, reč) v norme?",[["yes","Áno"],["no","Nie, bol oneskorený"]]]
  ]},
 {id:"heel",title:"Chôdza po pätách",who:"Robí syn, rodič sleduje",
  how:["Naboso, 20 krokov len po pätách, špičky a prsty hore.","Ruky voľne pozdĺž tela, nebalansovať nimi.","Rodič sleduje, či sa predná časť chodidla dotkne zeme."],
  guide:[20,"Chôdza po pätách. Naboso, špičky a prsty hore, ruky dole. Dvadsať krokov. Štart.","Stop. Rodič, vyber výsledok."],
  qs:[["heelwalk","Výsledok",[["ok","20 krokov čisto"],["part","Zvládol, ale špičky padajú alebo balansuje"],["no","Nezvládol"]]]]},
 {id:"squat",title:"Hlboký drep",who:"Robí syn, rodič sleduje",
  how:["Chodidlá na šírku ramien, špičky mierne von, naboso.","Hlboký drep, ruky pred sebou, vydržať 10 sekúnd.","Rodič sleduje päty zboku."],
  guide:[10,"Hlboký drep. Päty celé na zemi, ruky pred sebou. Vydrž desať sekúnd.","Hotovo. Rodič, ostali päty na zemi?"],
  qs:[["squat","Výsledok",[["ok","Päty ostali celé na zemi"],["lift","Päty sa zdvihli"],["fall","Padá dozadu, bez rúk to nejde"]]]]},
 {id:"df",title:"Špička k holeni",who:"Meria rodič",
  how:["Syn leží na chrbte, noha uvoľnená.","Jednou rukou držte holeň, druhou tlačte dlaňou celé chodidlo k holeni (nie len prsty) do prvého odporu.","Najprv s vystretým kolenom, potom s kolenom pokrčeným na 90°.","Obe nohy.","Presnejšie: „Zmerať telefónom“ – telefón na chodidle zmeria uhol v stupňoch a výsledok vyberie sám."],
  fig:svgAngle,
  sides:[["dfS","Vystreté koleno"],["dfB","Pokrčené koleno"]]},
 {id:"wall",title:"Koleno k stene",who:"Robí syn, meria rodič",
  how:["Naboso, čelom k stene, testovaná noha vpredu, druhá vzadu. Chodidlo smeruje rovno k stene.","Posúvaj chodidlo od steny, kým sa koleno ešte dotkne steny a päta ostane celá na zemi. Ak sa päta zdvihne, meranie neplatí.","Rodič zmeria vzdialenosť od špičky palca po stenu.","Každú nohu zmeraj 3-krát. Appka použije prostrednú hodnotu (medián).","Navyše môžeš zmerať uhol holene telefónom – kontrola cm a údaj v stupňoch pre lekára."],
  fig:svgWall,
  nums:[["ktwL","Ľavá noha"],["ktwR","Pravá noha"]], tri:true},
 {id:"result"}
];

let st=0, A={};
try{const d=JSON.parse(localStorage.getItem(K("draft"))||"null"); if(d) A=d;}catch(e){}
function save(){try{localStorage.setItem(K("draft"),JSON.stringify(A))}catch(e){}}
function hist(){try{return JSON.parse(localStorage.getItem(K("hist"))||"[]")}catch(e){return[]}}

const el=document.getElementById("screen");
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const radio=(name,opts)=>`<div class="opts" role="radiogroup">${opts.map(([v,l])=>`<label><input type="radio" id="${name}-${v}" name="${name}" value="${v}" ${A[name]===v?"checked":""}><span>${esc(l)}</span></label>`).join("")}</div>`;

let view="home";
function render(){renderView();try{updateJohnny()}catch(e){};try{syncReminders()}catch(e){}}
function renderView(){
  document.body.classList.toggle("vtrain",view==="train");
  document.getElementById("testbar").hidden=!TEST;
  if(view!=="screen"){document.getElementById("bar").innerHTML="";}
  if(view==="home") return renderHome();
  if(view==="parent") return renderParent();
  if(view==="train") return renderTrain();
  if(view==="done") return renderDone();
  if(view==="gain") return renderGain();
  const s=STEPS[st], last=STEPS.length-1;
  document.getElementById("stepLabel").textContent= s.id==="intro"?"Skríning":s.id==="result"?"Výsledok":`Test ${st}/${last-1}`;
  document.getElementById("bar").innerHTML=Array.from({length:last},(_,i)=>`<i class="${i<st?"on":""}"></i>`).join("");
  let h="";
  if(s.id==="intro"){
    const hs=hist();
    h=`<section class="card">
      <h1>Ako pohyblivý je tvoj členok?</h1>
      <p>Päť testov, asi 10 minút. Treba byť naboso, mať kúsok voľnej steny a meter. Testy robíš ty, rodič vypĺňa a meria.</p>
      <div class="how"><b>Čo z toho vyjde</b><ul>
        <li><b style="display:inline;color:var(--ok);font-size:inherit;letter-spacing:0;text-transform:none">Zelená</b>: členok je v norme, tréning netreba.</li>
        <li><b style="display:inline;color:var(--warn);font-size:inherit;letter-spacing:0;text-transform:none">Oranžová</b>: obmedzená pohyblivosť, odomkne sa denný tréning a odporúčame kontrolu u ortopéda.</li>
        <li><b style="display:inline;color:var(--bad);font-size:inherit;letter-spacing:0;text-transform:none">Červená</b>: najprv lekár, tréning ostane zamknutý.</li></ul></div>
      <p class="note">Nie je to diagnóza. Skríning ukáže obmedzenie pohybu a zachytí znaky, ktoré má najprv vidieť lekár.</p>
      <div class="nav"><button class="ghost" id="home">Prehľad</button><button class="primary" id="next">Štart</button></div>
    </section>`;
  } else if(s.id==="result"){
    h=resultView();
  } else {
    h=`<section class="card"><span class="who">${esc(s.who)}</span><h2>${esc(s.title)}</h2>`;
    if(s.how) h+=`<div class="how"><b>Postup</b><ol>${s.how.map(x=>`<li>${esc(x)}</li>`).join("")}</ol></div>`;
    if(s.fig) h+=`<div class="fig">${s.fig}</div>`;
    if(s.guide) h+=`<div class="guide"><button class="ghost small" id="guideGo">Spustiť s hlasom a časovačom</button><b class="gclock" id="guideOut"></b></div>`;
    if(s.qs) h+=s.qs.map(([n,l,o])=>`<div class="q"><span>${esc(l)}</span>${radio(n,o)}</div>`).join("");
    if(s.sides) h+=s.sides.map(([n,l])=>`<div class="q"><span>${esc(l)}</span><div class="sides">
       ${["L","R"].map(x=>`<div class="side"><b>${x==="L"?"Ľavá":"Pravá"}</b>${radio(n+x,SIDE_OPTS)}
         <button class="ghost small incb" data-inc="df" data-k="${n+x}" data-t="${esc(l)}, ${x==="L"?"ľavá":"pravá"}">Zmerať telefónom</button>
         ${A[n+x+"deg"]!=null?`<small class="note">Telefónom ${A[n+x+"deg"]>0?"+":""}${dec(A[n+x+"deg"])}° nad 90°</small>`:""}</div>`).join("")}</div></div>`).join("");
    if(s.nums) h+=`<div class="q"><span>Výška syna</span><div class="num hnum"><input type="number" inputmode="decimal" min="100" max="210" step="1" id="height" value="${A.height??(heightCm()||"")}" aria-label="Výška v cm"><span>cm</span></div>
       <p class="note">Výška slúži na prepočet noriem a odhad uhla v stupňoch.</p></div>
       <div class="sides">${s.nums.map(([n,l])=>`<div class="side"><b>${esc(l)}</b>${[1,2,3].map(k=>`<div class="num n3"><input type="number" inputmode="decimal" min="0" max="25" step="0.1" id="${n}${k}" value="${A[n+k]??""}" aria-label="${esc(l)}, meranie ${k}, cm"><span>cm</span></div>`).join("")}<small class="note" id="${n}med">${A[n]!=null&&A[n]!==""?`Medián ${A[n]} cm ≈ ${degOf(+A[n],+A.height||H_())}°`:""}</small>
         <button class="ghost small incb" data-inc="tibia" data-k="${n.replace("ktw","ang")}" data-t="Koleno k stene, ${esc(l.toLowerCase())}">Zmerať uhol telefónom</button>
         <small class="note">${A[n.replace("ktw","ang")]!=null?angNote(A[n.replace("ktw","ang")],A[n],parseNum(A.height)):""}</small></div>`).join("")}</div>
       <div><div class="scale"><div>pod ${ktwLim()}</div><div>${ktwLim()}–${ktwOk()}</div><div>${ktwOk()}+ cm</div></div>
       <p class="note" style="margin-top:6px">Orientačné pásma pre vek 10–14 rokov. Ak sa koleno nedotkne steny ani s palcom pri stene, zadaj 0.</p></div>`;
    h+=`<p class="hint" id="hint" hidden>Vyplň všetky položky.</p>
      <div class="nav"><button class="ghost" id="back">Späť</button><button class="primary" id="next">Ďalej</button></div></section>`;
  }
  el.innerHTML=h;
  el.querySelectorAll("input[type=radio]").forEach(i=>i.addEventListener("change",()=>{A[i.name]=i.value;save()}));
  el.querySelectorAll("input[type=number]").forEach(i=>i.addEventListener("input",()=>{A[i.id]=i.value;
    for(const n of ["ktwL","ktwR"]){ const v=[1,2,3].map(k=>parseNum(A[n+k])); if(v.every(x=>!isNaN(x))){A[n]=r1(median(v)); const m=document.getElementById(n+"med"); if(m) m.textContent=`Medián ${A[n]} cm ≈ ${degOf(A[n],parseNum(A.height)||H_())}°`} else if(document.getElementById(n+"1")) A[n]=""; }
    save()}));
  const gg=document.getElementById("guideGo"); if(gg) gg.onclick=()=>runGuide("guideOut",s.guide[0],s.guide[1],s.guide[2]);
  el.querySelectorAll(".incb").forEach(b=>b.onclick=()=>openIncline(b.dataset.t,b.dataset.inc==="df"?"sole":"tibia",vals=>{
    const k=b.dataset.k, m2=r1(median(vals)); A[k+(b.dataset.inc==="df"?"deg":"")]=m2; A[k+"raw"]=vals; if(b.dataset.inc==="df") A[k]=dfCat(m2); save(); render()}));
  const n=document.getElementById("next"), b=document.getElementById("back"), r=document.getElementById("restart");
  if(n) n.onclick=()=>{ if(!complete(s)){document.getElementById("hint").hidden=false;return}
    if(s.nums&&n.dataset.sp!=="1"){ const sp=["ktwL","ktwR"].map(k=>{const v=[1,2,3].map(i=>parseNum(A[k+i]));return Math.max(...v)-Math.min(...v)}), mx=Math.max(...sp);
      if(mx>1.5){const hn=document.getElementById("hint"); hn.textContent=`Tri merania jednej nohy sa líšia o ${dec(mx.toFixed(1))} cm. Zmeraj znova, alebo ťukni Ďalej ešte raz a uložia sa takto.`; hn.hidden=false; n.dataset.sp="1"; return} } if(STEPS[st+1].id==="result"){ return askPin(()=>{store();st++;render();window.scrollTo(0,0)},"Potvrď meranie skríningu"); } st++; render(); window.scrollTo(0,0)};
  if(b) b.onclick=()=>{st--;render();window.scrollTo(0,0)};
  if(r) r.onclick=()=>{A={};save();st=0;render();window.scrollTo(0,0)};
  const hm=document.getElementById("home"); if(hm) hm.onclick=()=>go("home");
  const pa=document.getElementById("playAnim"); if(pa) pa.onclick=openPlayer;
}
function go(v){if(v!=="parent")PARENT_OK=false; if(v==="home"&&window.RELOAD_PENDING&&!appBusyUi()){location.reload();return} view=v;render();window.scrollTo(0,0)}
// nová verzia appky sa načíta až na prehľade – nie počas tréningu, skríningu, rodičovskej zóny ani animácie
const appBusyUi=()=>!!(document.getElementById("player")||document.querySelector(".modal")||document.getElementById("rpt"));
function appBusy(){return view!=="home"||appBusyUi()}

function complete(s){
  if(s.qs) for(const [n] of s.qs) if(!A[n]) return false;
  if(s.sides) for(const [n] of s.sides) if(!A[n+"L"]||!A[n+"R"]) return false;
  if(s.nums){ const hh=parseNum(A.height); if(isNaN(hh)||hh<100||hh>210) return false;
    for(const [n] of s.nums){ for(const k of (s.tri?[1,2,3]:[""])){const v=parseNum(A[n+k]); if(isNaN(v)||v<0||v>25) return false} } }
  return true;
}

function evaluate(){
  const red=[], lim=[], info=[];
  const toe=A.freq==="often"||A.freq==="always";
  // varovné znaky
  if(A.sides==="one"&&A.freq!=="never") red.push("Chôdza po špičkách výrazne na jednej nohe.");
  if(A.since==="later"&&A.freq!=="never") red.push("Po špičkách začal chodiť až po období normálnej chôdze.");
  if(A.trend==="worse") red.push("Stav sa za posledných 6 mesiacov zhoršuje.");
  if(A.pain==="yes") red.push("Bolesť lýtka alebo šľachy aj v pokoji alebo v noci.");
  if(A.cavus==="yes") red.push("Vysoká klenba alebo skrčené prsty: v tomto veku treba vylúčiť neurologickú príčinu.");
  if(A.weak==="yes") red.push("Zaostáva v behu a skokoch alebo sa rýchlo unaví: treba vylúčiť svalovú slabosť.");
  if(A.dev==="no") red.push("Oneskorený vývin v ranom veku.");
  for(const k of ["dfS","dfB"]) if(Math.abs(RANK[A[k+"L"]]-RANK[A[k+"R"]])>=2) red.push(`Výrazný rozdiel medzi ľavou a pravou nohou (${k==="dfS"?"vystreté":"pokrčené"} koleno).`);
  const kl=parseNum(A.ktwL), kr=parseNum(A.ktwR), diff=Math.abs(kl-kr);
  if(diff>=3) red.push(`Rozdiel ${diff.toFixed(1)} cm medzi nohami v teste koleno k stene.`);

  // obmedzenie
  if(toe) lim.push("V 11 rokoch chodí po špičkách často. V tomto veku to už nie je vývinová fáza.");
  if(A.heelwalk!=="ok") lim.push("Chôdza po pätách s ťažkosťami alebo nezvládnutá.");
  if(A.squat!=="ok") lim.push("V hlbokom drepe sa dvíhajú päty alebo padá dozadu.");
  for(const s of ["L","R"]){
    const side=s==="L"?"ľavá":"pravá", v=A["dfS"+s];
    if(v==="under"||v==="exact") lim.push(`Špička k holeni, vystreté koleno, ${side}: ${v==="under"?"pod 90°":"len 90°"} (norma v tomto veku je aspoň 10° za 90°).`);
    if(A["dfB"+s]==="under") lim.push(`Špička k holeni, pokrčené koleno, ${side}: pod 90°.`);
  }
  for(const [v,side] of [[kl,"ľavá"],[kr,"pravá"]]) if(v<ktwLim()) lim.push(`Koleno k stene, ${side}: ${v} cm (pod ${ktwLim()} cm).`);

  // poznámky
  if(A.freq==="rare") info.push("Občasná chôdza po špičkách: sledujte, či sa nezvyšuje.");
  for(const s of ["L","R"]) if(A["dfS"+s]==="slight") info.push(`Vystreté koleno, ${s==="L"?"ľavá":"pravá"}: len trochu za 90°, hraničné.`);
  for(const [v,side] of [[kl,"ľavá"],[kr,"pravá"]]) if(v>=ktwLim()&&v<ktwOk()) info.push(`Koleno k stene, ${side}: ${v} cm, hraničné pásmo.`);
  if(A.heelpain==="yes") info.push("Bolesť päty pri športe vo veku 8–14 rokov často súvisí s preťažením rastovej zóny pätovej kosti (Severova choroba). Stuhnutá Achillova šľacha ju zhoršuje. Ukážte to ortopédovi.");
  if(A.growth==="yes") info.push("Rastový skok: kosti rastú rýchlejšie ako svaly a šľachy, stuhnutosť sa v tomto období často prechodne zhorší.");
  if(A.sprains==="yes") info.push("Časté vyvrtnutia alebo zakopávanie: spomeňte u lekára.");
  const both=["L","R"].some(s=>A["dfS"+s]==="under"&&A["dfB"+s]==="under");
  const gastro=["L","R"].some(s=>RANK[A["dfS"+s]]>=2&&RANK[A["dfB"+s]]<=1);
  if(both) info.push("Obmedzenie aj pri pokrčenom kolene: skrátená je celá Achillova šľacha (aj hlboký lýtkový sval).");
  else if(gastro) info.push("Pri pokrčenom kolene je pohyb lepší: skrátený je hlavne povrchový lýtkový sval. Na strečing reaguje dobre.");

  for(const [x,side] of [["L","ľavá"],["R","pravá"]]){ const ang=parseNum(A["ang"+x]), cm=x==="L"?kl:kr;
    if(!isNaN(ang)&&!isNaN(cm)&&Math.abs(ang-degOf(cm,parseNum(A.height)||H_()))>6) info.push(`Koleno k stene, ${side}: uhol telefónom ${dec(ang)}° nesedí s ${dec(cm)} cm (odhad ${degOf(cm,parseNum(A.height)||H_())}°). Zopakujte meranie, rozhoduje cm.`) }
  const level=red.length?"red":lim.length?"orange":"green";
  return {level,red,lim,info,kl,kr};
}

function store(){
  const r=evaluate(), hs=hist(), d=today();
  if(parseNum(A.height)>=100) LSset(K("height"),Math.round(parseNum(A.height)));
  if(r.level==="red") LSset(K("docok"),false);
  if(hs[0]&&hs[0].d===d) hs.shift();
  const ag=k=>{const v=parseNum(A[k]); return isNaN(v)?undefined:v};
  hs.unshift({d,level:r.level,kl:r.kl,kr:r.kr,hp:A.heelpain==="yes",al:ag("angL"),ar:ag("angR")});
  try{localStorage.setItem(K("hist"),JSON.stringify(hs.slice(0,200)))}catch(e){}
}

const LV={green:["Zelená","Členok v norme"],orange:["Oranžová","Obmedzená pohyblivosť"],red:["Červená","Najprv k lekárovi"]};
const RISKS=[
 ["Počas rastu","Rastový skok (zhruba 11–15 rokov)",[
   "Kosti rastú rýchlejšie ako svaly a šľachy, takže obmedzenie sa v puberte zvyčajne zhoršuje.",
   "Ak sa pohyblivosť nezlepší, skrátenie sa môže zafixovať. Strečing potom zaberá menej a prichádzajú na rad dlahy, sériové sádry alebo operačné predĺženie šľachy."]],
 ["Chodidlo a kolená","Telo si chýbajúci pohyb v členku nájde inde",[
   "Prepadá sa klenba (plochá noha), lebo chodidlo sa ohýba v strede namiesto v členku.",
   "Chodidlá sa vytáčajú von a kolená sa pri státí zamykajú dozadu.",
   "Preťažuje sa predná časť chodidla: tlak a bolesť pod prstami, otlaky."]],
 ["Šport","Futbal, beh, skoky",[
   "Kratší krok, horší odraz a zrýchlenie.",
   "Vyššie riziko vyvrtnutia členka.",
   "Bolesť päty pri športe (Severova choroba, typická pre vek 8–14 rokov) a bolesti kolien."]],
 ["Dlhodobo","V dospelosti",[
   "Opakované zápaly Achillovej šľachy a bolesť päty z plantárnej fasciitídy.",
   "Pretrvávajúce problémy s chodidlami, ktoré sa riešia ťažšie ako teraz."]]
];
function risks(level){
  if(level==="green") return "";
  return `<section class="card">
    <span class="who">Prečo to riešiť teraz</span>
    <h2>Čo hrozí, ak sa to nerieši</h2>
    <div class="nav"><button class="primary" id="playAnim">Prehrať animáciu so zvukom</button></div>
    <div class="risks">${RISKS.map(([t,s,items])=>`<div class="risk"><b>${esc(t)}</b><small>${esc(s)}</small><ul>${items.map(x=>`<li>${esc(x)}</li>`).join("")}</ul></div>`).join("")}</div>
    <div class="how"><b>Prečo sa oplatí začať hneď</b>Kým sa kosti ešte nedorástli, mäkké tkanivá na strečing reagujú najlepšie. Pri obmedzení zachytenom v tomto veku stačí väčšinou pravidelné cvičenie, prípadne nočná dlaha.${level==="red"?" Pri varovných znakoch však musí byť prvým krokom vyšetrenie, aby sa neprehliadla iná príčina.":""}</div>
  </section>`;
}
const lbl=v=>({good:"10°+ za 90°",slight:"tesne za 90°",exact:"90°",under:"pod 90°"})[v]||"–";
const histTable=hs=>`<div class="tbl"><table><thead><tr><th>Dátum</th><th>Výsledok</th><th>Ľavá</th><th>Pravá</th></tr></thead><tbody>${hs.map(x=>`<tr><td>${x.d.split("-").reverse().join(".")}</td><td>${LV[x.level][0]}</td><td>${x.kl} cm</td><td>${x.kr} cm</td></tr>`).join("")}</tbody></table></div>`;

const dfTxt=k=>lbl(A[k])+(A[k+"deg"]!=null?` (${A[k+"deg"]>0?"+":""}${dec(A[k+"deg"])}°)`:"");
function resultView(){
  const r=evaluate(), [name,head]=LV[r.level];
  let body="";
  if(r.level==="red") body=`<p>Skríning zachytil znaky, ktoré treba najprv vyšetriť. Tréning ostane zamknutý, kým lekár nepotvrdí, že je vhodný.</p>
    <p><b>Kam:</b> detský ortopéd. Pri vysokej klenbe, slabosti, jednostrannom náleze alebo neskorom začiatku aj detský neurológ.</p>`;
  else if(r.level==="orange") body=`<p>Pohyblivosť členka je obmedzená, varovné znaky sme nenašli. Odomkne sa denný tréning na asi 12 minút.</p>
    <p><b>Odporúčanie:</b> kontrola u detského ortopéda. Ak predpíše vlastné cviky, nahradia predvolený program.</p>`;
  else body=`<p>Testy neukázali obmedzenie. Tréning netreba.</p><p class="muted">Zopakujte o 3 mesiace, počas rastového skoku skôr.</p>`;
  const list=(t,a)=>a.length?`<div class="q"><span>${t}</span><ul class="find">${a.map(x=>`<li>${esc(x)}</li>`).join("")}</ul></div>`:"";
  return `<section class="result ${r.level}"><span class="pill">${name}</span><h1>${head}</h1>${body}</section>${risks(r.level)}
   <section class="card">
     <h2>Východiskové meranie</h2>
     <div class="stat"><div><small>Koleno k stene · ľavá</small><b>${dec(r.kl)} cm</b>${A.angL!=null?`<small>telefón ${dec(A.angL)}°</small>`:""}</div><div><small>Koleno k stene · pravá</small><b>${dec(r.kr)} cm</b>${A.angR!=null?`<small>telefón ${dec(A.angR)}°</small>`:""}</div></div>
     ${(()=>{const hs=hist(), pv=hs[0]&&hs[0].d===today()?hs[1]:hs[0]; if(!pv) return "";
       const dv=(r.kl+r.kr)/2-(pv.kl+pv.kr)/2;
       return `<p class="note">Oproti skríningu ${fmtD(pv.d)} (${LV[pv.level][0].toLowerCase()}): ľavá ${dec(pv.kl)} → ${dec(r.kl)} cm, pravá ${dec(pv.kr)} → ${dec(r.kr)} cm, priemer <b>${dv>=0?"+":""}${dec(dv.toFixed(1))} cm</b>.</p>`})()}
     <div class="tbl"><table><thead><tr><th>Špička k holeni</th><th>Ľavá</th><th>Pravá</th></tr></thead>
       <tbody><tr><td>Vystreté koleno</td><td>${dfTxt("dfSL")}</td><td>${dfTxt("dfSR")}</td></tr>
       <tr><td>Pokrčené koleno</td><td>${dfTxt("dfBL")}</td><td>${dfTxt("dfBR")}</td></tr></tbody></table></div>
     <p class="note">Pásma pre koleno k stene (pod ${ktwLim()} cm obmedzené, ${ktwOk()} cm a viac v norme) sú orientačné. Dôležitejší je trend z týždenných meraní a rozdiel medzi nohami, ktorý by nemal byť 3 cm a viac.</p>
   </section>
   <section class="card">
     <h2>Nálezy</h2>
     ${list("Varovné znaky",r.red)}${list("Obmedzenie",r.lim)}${list("Poznámky",r.info)}
     ${!r.red.length&&!r.lim.length&&!r.info.length?`<p class="muted">Bez nálezov.</p>`:""}
     <div class="nav"><button class="ghost" id="back">Upraviť</button><button class="primary" id="home">Na prehľad</button></div>
   </section>
   <p class="note">Nie je to lekárske vyšetrenie. Výsledky sa ukladajú len v tomto prehliadači.</p>`;
}

