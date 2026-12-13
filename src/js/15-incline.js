/* ---------- MERANIE UHLA TELEFÓNOM (elektronický sklonomer) ---------- */
// Akcelerometer (gravitácia) v súradniciach telefónu. Uhol = sklon roviny displeja od zvislice,
// takže nezáleží na tom, ako je telefón na nohe natočený. Zmeria sám, keď je uhol 1,5 s stabilný.
//  tibia: telefón na prednej strane holene pri teste koleno k stene → sklon holene (weight-bearing lunge, bez znamienka)
//  sole:  telefón na chodidle displejom k dlani, holeň vodorovne → dorzálna flexia nad 90° (+) / pod 90° (−)
const INC_MODES={
  tibia:{lo:5,hi:70,unit:"sklon holene od zvislice",
    how:["Telefón polož displejom von na prednú stranu holene, tesne pod koleno, dlhou stranou pozdĺž holene.","Syn spraví výpad ku stene: koleno sa dotkne steny, päta ostane na zemi.","Drž telefón priložený a nehýb ním. Keď sa uhol ustáli, zmeria sa sám (pípnutie).","Potom sa syn zdvihne a výpad zopakuje. Spolu 3 merania."]},
  sole:{lo:-45,hi:45,unit:"nad 90° (mínus = pod 90°)",
    how:["Syn leží na chrbte. Vystreté koleno: noha leží na zemi. Pokrčené koleno: lýtka položené na stoličke alebo gauči, holeň vodorovne.","Telefón polož na chodidlo (od päty po prsty) displejom k svojej dlani.","Dlaňou cez telefón tlač celé chodidlo k holeni do prvého odporu a drž. Keď sa uhol ustáli, zmeria sa sám.","Povoľ a zopakuj. Spolu 3 merania."]}
};
function incAngle(g,mode){const n=Math.hypot(g.x,g.y,g.z); if(!n) return NaN; const a=Math.asin(Math.max(-1,Math.min(1,g.z/n)))*180/Math.PI; return mode==="tibia"?Math.abs(a):a}
// kategória pre radio „Špička k holeni“ zo stupňov
const dfCat=deg=>deg>=10?"good":deg>=3?"slight":deg>=-2?"exact":"under";
async function incPermission(){
  if(typeof DeviceMotionEvent==="undefined") return false;
  if(typeof DeviceMotionEvent.requestPermission==="function"){try{return (await DeviceMotionEvent.requestPermission())==="granted"}catch(e){return false}}
  return true;
}
function openIncline(title,mode,cb){
  const M=INC_MODES[mode], N=3;
  const m=document.createElement("div"); m.className="modal incm";
  m.innerHTML=`<div class="card" role="dialog" aria-label="${esc(title)}"><span class="who">Meranie telefónom</span><h2>${esc(title)}</h2>
    <ol class="find">${M.how.map(x=>`<li>${esc(x)}</li>`).join("")}</ol>
    <div class="incbox"><div class="incval" id="incVal">–</div><div class="incunit">${M.unit}</div>
      <div class="incbar"><i id="incBar"></i></div><p class="note" id="incSt">Čakám na senzor…</p></div>
    <div class="incres" id="incRes"></div>
    <div class="nav"><button class="ghost" id="incNo">Zrušiť</button><button class="primary" id="incOk" disabled>Použiť</button></div></div>`;
  document.body.appendChild(m);
  const $=id=>m.querySelector("#"+id);
  let g=null, buf=[], got=[], armed=true, ref=null, last=0, alive=false;
  const fmt=v=>`${mode==="sole"&&v>0?"+":""}${dec(r1(v))}°`;
  const showRes=()=>{$("incRes").innerHTML=got.map((v,i)=>`<span>${i+1}. ${fmt(v)}</span>`).join("")+(got.length===N?`<b>Medián ${fmt(median(got))}</b>`:"");
    $("incOk").disabled=got.length<N};
  const onM=e=>{
    const a=e.accelerationIncludingGravity; if(!a||a.x==null) return; alive=true;
    g=g?{x:g.x*.75+a.x*.25,y:g.y*.75+a.y*.25,z:g.z*.75+a.z*.25}:{x:a.x,y:a.y,z:a.z};
    const v=incAngle(g,mode), t=performance.now(); if(isNaN(v)) return;
    buf.push({t,v}); buf=buf.filter(b=>t-b.t<=1500);
    const span=buf.length?t-buf[0].t:0, vs=buf.map(b=>b.v), rng=Math.max(...vs)-Math.min(...vs), inR=v>=M.lo&&v<=M.hi;
    if(t-last>120){last=t; $("incVal").textContent=fmt(v);
      const p=got.length>=N?1:!armed?0:inR&&rng<=1.2?Math.min(1,span/1500):0; $("incBar").style.width=Math.round(p*100)+"%";
      $("incSt").textContent=got.length>=N?"Hotovo. Skontroluj hodnoty a ťukni Použiť.":!armed?"Zmerané. Povoľ / zdvihni sa a zopakuj.":!inR?"Uhol mimo rozsahu – skontroluj polohu telefónu.":rng>1.2?"Drž telefón pokojne…":`Meranie ${got.length+1}/${N}…`}
    if(got.length>=N) return;
    if(!armed){ if(Math.abs(v-ref)>6||rng>4) {armed=true; buf=[]} return }
    if(inR&&span>=1400&&rng<=1.2){
      const val=vs.reduce((s,x)=>s+x,0)/vs.length; got.push(val); ref=val; armed=false; buf=[];
      beep(990,200); showRes(); try{speakT(`${got.length}. meranie, ${Math.round(Math.abs(val))} stupňov`)}catch(_){}
    }
  };
  const stop=()=>{removeEventListener("devicemotion",onM); lock(false); m.remove()};
  $("incNo").onclick=stop;
  $("incOk").onclick=()=>{const r=got.map(v=>r1(v)); stop(); cb(r)};
  // poslúcha hneď; povolenie (iOS) sa pýta paralelne – niektoré prehliadače ho majú, ale udalosti posielajú aj tak
  addEventListener("devicemotion",onM); lock(true);
  incPermission().then(ok=>setTimeout(()=>{if(!alive&&document.body.contains(m)) $("incSt").textContent=ok
    ?"Senzor polohy nereaguje (počítač alebo zakázaný prístup). Zadaj meranie ručne."
    :"Prehliadač nepovolil senzor polohy (Nastavenia stránky → Senzory pohybu). Zadaj meranie ručne."},2500));
}
// výsledok merania koleno k stene v stupňoch vs. odhad z cm
function angNote(ang,cm,h){
  if(ang==null||ang===""||cm==null||cm===""||isNaN(+cm)) return "";
  const est=degOf(+cm,h||H_()), d=+ang-est;
  return `Telefónom ${dec(ang)}° · odhad z cm ${est}°${Math.abs(d)>6?` <b class="warnc">nesedí o ${Math.round(Math.abs(d))}°, skontroluj meranie</b>`:""}`;
}

/* ---------- SPRIEVODCA TESTOM (hlas + časovač) ---------- */
let GUIDE=null;
function runGuide(id,sec,startTxt,endTxt){
  if(GUIDE){clearInterval(GUIDE.iv);GUIDE=null}
  const out=document.getElementById(id); if(!out) return;
  let left=sec; out.textContent=`Pripraviť… `; out.classList.add("on");
  speakT(startTxt,()=>{
    if(!document.body.contains(out)) return;
    beep(880,250); out.textContent=`${left} s`;
    GUIDE={iv:setInterval(()=>{ if(!document.body.contains(out)){clearInterval(GUIDE.iv);GUIDE=null;return}
      left--; if(left>0){out.textContent=`${left} s`; if(left<=3) beep(660,90)} else {clearInterval(GUIDE.iv);GUIDE=null;beep(990,400);out.textContent="Hotovo";speakT(endTxt)} },1000)};
  },true);
}
