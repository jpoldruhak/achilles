/* ---------- TRÉNING ---------- */
const EX=[
 {id:"calf",name:"Lýtko čelom k stene",tag:"Zadné koleno vystreté",sets:3,dur:30,sides:true,back:true,
  how:["Postav sa čelom k stene, dlane opri o stenu vo výške ramien.","Cvičená noha vzadu, asi dva kroky od steny, koleno vystreté, päta celá na zemi, špička rovno k stene.","Predné koleno pokrč a posuň boky k stene, kým cítiš ťah v lýtku zadnej nohy. Drž, nehupkaj."]},
 {id:"achil",name:"Achilovka čelom k stene",tag:"Zadné koleno pokrčené",sets:3,dur:30,sides:true,back:true,
  how:["Čelom k stene, dlane na stene. Zadná noha o pol kroku bližšie k stene ako pri lýtku.","Pokrč obe kolená, zadné koleno tlač dopredu nad prsty. Päta ostáva celá na zemi.","Ťah cítiš nízko, tesne nad pätou. Drž, nehupkaj."]},
 {id:"step",name:"Päty zo schodu",tag:"Obe nohy naraz",sets:2,dur:30,sides:false,heelLoad:true,
  how:["Postav sa prednou časťou chodidiel na hranu najnižšieho schodu, drž sa zábradlia.","Kolená vystreté. Pomaly spusti obe päty pod úroveň schodu a vydrž dole.","Bez hupkania. Ak ťa bolí päta, tento cvik vynechaj a povedz to rodičovi."]},
 {id:"heelwalk",name:"Chôdza po pätách",tag:"Rozcvička, posilnenie predkolenia",sets:2,reps:"20 krokov",sides:false,
  how:["Naboso, kolená vystreté, špičky a prsty čo najvyššie od zeme.","20 krokov dopredu len po pätách, potom ťukni Hotovo.","Posilňuje svaly predkolenia, ktoré dvíhajú špičku – protiváha k stuhnutému lýtku."]},
 {id:"squat",name:"Drep s pätami dole",tag:"Výdrž v drepe",sets:3,dur:20,sides:false,
  how:["Chodidlá na šírku ramien, špičky mierne von.","Hlboký drep, päty celé na zemi, kolená nad prstami, chrbát rovno, ruky pred sebou.","Ak padáš dozadu, drž sa zárubne dverí alebo stola."]}
];
const REST=10;
const D=ex=>TEST&&FAST?3:ex.dur, RST=()=>TEST&&FAST?2:REST;
let PLAN=[], planSec=0, SKIP=new Set();
function buildPlan(){
  SKIP=new Set(); const lastS=(typeof hist==="function"&&hist()[0])||{};
  if(lastS.hp) EX.forEach((e,i)=>{if(e.heelLoad) SKIP.add(i)});
  PLAN=[]; EX.forEach((e,ei)=>{ if(SKIP.has(ei)) return; for(let s=1;s<=e.sets;s++){(e.sides?["L","R"]:[null]).forEach(side=>PLAN.push({ei,set:s,side}))}});
  planSec=PLAN.reduce((t,p)=>t+(EX[p.ei].dur||15)+REST,0);
}

const LS=(k,d)=>{try{return JSON.parse(localStorage.getItem(k)||"null")??d}catch(e){return d}};
const LSset=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const sessions=()=>LS(K("sessions"),[]);
const SESS_MAX=5000; // XP, odznaky a odmeny sa rátajú z celej histórie – nikdy neorezávať pod reálny počet
const today=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`};
const dayDiff=(a,b)=>Math.round((new Date(a+"T12:00")-new Date(b+"T12:00"))/864e5);
function stats(ss){
  const days=[...new Set(ss.map(s=>s.d))].sort().reverse();
  let streak=0;
  if(days.length&&dayDiff(today(),days[0])<=1){streak=1;for(let i=1;i<days.length&&dayDiff(days[i-1],days[i])===1;i++)streak++;}
  const week=days.filter(d=>dayDiff(today(),d)<7).length;
  return {streak,week,total:days.length,doneToday:days[0]===today()};
}
function baseline(){const hs=hist(); return hs.length?hs[hs.length-1]:null}
const meas=()=>LS(K("meas"),[]);
const lastKtw=()=>{const m=meas()[0], h=hist()[0]; return !m?h:!h?m:(m.d>=h.d?m:h)};
function gainSeries(){
  const b=baseline(); if(!b) return []; const bv=(b.kl+b.kr)/2;
  const byD={}; hist().slice(0,-1).forEach(m=>byD[m.d]=m); meas().forEach(m=>byD[m.d]=m); // 1 hodnota na deň, týždenné meranie prepíše skríning z toho istého dňa
  return Object.values(byD).map(m=>({d:m.d,g:(m.kl+m.kr)/2-bv})).sort((x,y)=>x.d<y.d?-1:x.d>y.d?1:0);
}
// Zlepšenie sa počíta, až keď ho potvrdia 2 merania po sebe (menšia z dvojice), najlepšia takáto dvojica
function bestGain(){const s=gainSeries(); let g=0; for(let i=1;i<s.length;i++) g=Math.max(g,Math.min(s[i-1].g,s[i].g)); return Math.round(g*100)/100}
function access(){
  if(TEST) return {ok:true,reason:"test"};
  const last=hist()[0];
  if(!last) return {ok:false,reason:"none"};
  if(last.level==="orange") return {ok:true};
  if(last.level==="red") return {ok:!!LS(K("docok"),false),reason:"red"};
  return {ok:true,reason:"green"};
}

