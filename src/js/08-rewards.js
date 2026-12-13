/* ---------- MOTIVÁCIA ---------- */
// [XP, názov, odmena €] – prahy ≈ počet tréningov × 180 XP, Legend ≈ 100 tréningov
const RANKS=[[0,"Rookie",0],[540,"Starter",3],[1260,"Challenger",7],[2160,"Contender",12],[3600,"Semi-Pro",18],[5400,"Pro",25],[7560,"All-Star",30],[10080,"Elite",40],[13500,"Champion",55],[18000,"Legend",60]];
const CM_STEPS=[[0.5,20],[1,30],[1.5,40],[2,60],[2.5,70],[3,80],[3.5,100],[4,100]];
const eur=n=>`${n} €`;
const WEEK_GOAL=5;
const rankOf=xp=>RANKS.reduce((r,[t],i)=>xp>=t?i:r,0);
const okS=s=>!s.status||s.status==="ok";
const maxPerDay=()=>LS(K("maxday"),2);
const todayCount=()=>sessions().filter(s=>s.d===today()&&s.status!=="rejected").length;
function ctx(withPending=false){
  const ss=sessions().filter(s=>withPending?s.status!=="rejected":okS(s)), asc=ss.slice().reverse(), MAXD=maxPerDay();
  let xp=0,streak=0,lastD=null,best=0,full=0,early=0,total=0,cnt=0;
  for(const s of asc){
    let bonus=0;
    if(s.d===lastD){ if(++cnt>MAXD) continue; }          // nad denný limit sa nepočíta
    else { cnt=1; streak=lastD&&dayDiff(s.d,lastD)===1?streak+1:1; lastD=s.d; bonus=Math.min(streak,10)*5; } // bonus za sériu len 1× denne
    xp+=s.sets*5+(s.sets>=s.of?50:0)+bonus; total++; best=Math.max(best,streak);
    if(s.sets>=s.of) full++; if(s.h!=null&&s.h<8) early++;
  }
  const gain=bestGain();
  return {...stats(ss),total,xp,best,full,early,gain};
}
// [ikona, názov, popis, podmienka, odmena €, opakovaný max. počet]
// Spolu: ranky 250 € + odznaky 150 € + Bez skratiek 100 × 1 € + zlepšenie 500 € = 1 000 €
const FULL_EUR=1, FULL_MAX=100;
const BADGES=[
 ["1","Prvý krok","Prvý tréning",c=>c.total>=1,1],
 ["100%","Bez skratiek",`${FULL_EUR} € za každý celý tréning bez preskočenia`,c=>c.full>=1,FULL_EUR,FULL_MAX],
 ["AM","Ranné vtáča","Tréning pred 8:00",c=>c.early>=1,1],
 ["3D","Rozbeh","3 dni v rade",c=>c.best>=3,2],
 ["7D","Týždeň v kuse","7 dní v rade",c=>c.best>=7,5],
 ["14D","Dva týždne","14 dní v rade",c=>c.best>=14,10],
 ["30D","Mesiac","30 dní v rade",c=>c.best>=30,25],
 ["10","Desiatka","10 tréningov",c=>c.total>=10,3],
 ["25","Štvrťstovka","25 tréningov",c=>c.total>=25,8],
 ["50","Päťdesiatka","50 tréningov",c=>c.total>=50,15],
 ["75","Sedemdesiatpäťka","75 tréningov",c=>c.total>=75,30],
 ["100","Stovka","100 tréningov",c=>c.total>=100,50]
];
const bMax=b=>b[4]*(b[5]||1);
const bCount=(b,C)=>b[5]?Math.min(b[5],C.full):(b[3](C)?1:0);
function earned(C){
  const out=[], r=rankOf(C.xp);
  for(let i=1;i<=r;i++) out.push({id:"r"+i,label:`Rank ${RANKS[i][1]}`,eur:RANKS[i][2]});
  BADGES.forEach(b=>{
    if(b[5]){ for(let k=1;k<=bCount(b,C);k++) out.push({id:"b"+b[0]+"#"+k,grp:"b"+b[0],label:`Odznak ${b[1]}`,eur:b[4]}); }
    else if(b[3](C)) out.push({id:"b"+b[0],label:`Odznak ${b[1]}`,eur:b[4]});
  });
  const PD=LS(K("paid"),{}); // vyplatená odmena za cm ostáva, aj keby ju nový výpočet zlepšenia už nedal
  CM_STEPS.forEach(([v,e])=>{if(C.gain>=v-1e-9||PD["cm"+v]) out.push({id:"cm"+v,label:`Zlepšenie +${String(v).replace(".",",")} cm`,eur:e})});
  return out;
}
// zoskupí opakované odmeny do jedného riadku
function ledgerRows(E,PAID){
  const rows=[], g={};
  E.forEach(x=>{
    if(!x.grp){rows.push({ids:[x.id],label:x.label,eur:x.eur,paidIds:PAID[x.id]?[x.id]:[],date:PAID[x.id]});return}
    let r=g[x.grp]; if(!r){r=g[x.grp]={ids:[],label:x.label,eur:0,paidIds:[],rep:true};rows.push(r)}
    r.ids.push(x.id); r.eur+=x.eur; if(PAID[x.id]){r.paidIds.push(x.id);r.date=PAID[x.id]}
  });
  return rows;
}
const sumEur=E=>E.reduce((t,x)=>t+x.eur,0);
const MAX_EUR=RANKS.reduce((t,r)=>t+r[2],0)+BADGES.reduce((t,b)=>t+bMax(b),0)+CM_STEPS.reduce((t,x)=>t+x[1],0);
const badgeSvg=(t,on)=>`<svg viewBox="0 0 60 66" aria-hidden="true"><path d="M30 3 L56 18 L56 48 L30 63 L4 48 L4 18 Z" fill="${on?"var(--accent)":"none"}" stroke="${on?"var(--accent)":"var(--line)"}" stroke-width="3" stroke-linejoin="round"/><text x="30" y="${t.length>3?39:41}" text-anchor="middle" font-family="var(--f-display)" font-weight="800" font-size="${t.length>3?15:t.length>2?17:21}" fill="${on?"var(--accent-ink)":"var(--muted)"}">${t}</text></svg>`;
function weekDots(ss){
  const days=new Set(ss.map(s=>s.d)), now=new Date(), dow=(now.getDay()+6)%7; let n=0;
  const html=["Po","Ut","St","Št","Pi","So","Ne"].map((nm,i)=>{const d=new Date(now);d.setDate(now.getDate()-dow+i);
    const k=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;const on=days.has(k);if(on)n++;
    return `<div class="dot${on?" on":""}${i===dow?" now":""}"><i></i><span>${nm}</span></div>`}).join("");
  return {html,n};
}
function rankBlock(xp){
  const r=rankOf(xp), cur=RANKS[r], nx=RANKS[r+1];
  const pct=nx?Math.round((xp-cur[0])/(nx[0]-cur[0])*100):100;
  return `<div class="rank"><div><small>Rank ${r+1}/${RANKS.length}</small><b>${cur[1]}</b></div><div class="xp"><b>${xp}</b><small>XP</small></div></div>
    <div class="xpbar"><i style="width:${pct}%"></i></div>
    <p class="note">${nx?`Do ranku <b>${nx[1]}</b> chýba ${nx[0]-xp} XP (približne ${Math.ceil((nx[0]-xp)/180)} tréningov). Odmena <b>${eur(nx[2])}</b>.`:"Najvyšší rank."}</p>`;
}

let PARENT_OK=false;
const fmtD=d=>d.split("-").reverse().join(".");
const dec=x=>String(x).replace(".",",");
function nextGoals(C){
  const g=[], r=rankOf(C.xp), nx=RANKS[r+1];
  if(nx) g.push({l:`Rank ${nx[1]}`,p:(C.xp-RANKS[r][0])/(nx[0]-RANKS[r][0]),t:`${C.xp-RANKS[r][0]} / ${nx[0]-RANKS[r][0]} XP`,e:nx[2]});
  BADGES.forEach(([ic,n,d,f,e])=>{
    const B=BADGES.find(z=>z[0]===ic);
    if(B[5]){ const n2=Math.min(B[5],C.full); if(n2<B[5]) g.push({l:`Celý tréning bez preskočenia`,p:.95,t:`${n2}× získané, ďalší celý tréning`,e}); return; }
    if(f(C)) return; let m;
    if((m=/^(\d+)D$/.exec(ic))) g.push({l:`Odznak ${n}`,p:C.streak/+m[1],t:`${C.streak} / ${m[1]} dní v rade`,e});
    else if(/^\d+$/.test(ic)) g.push({l:`Odznak ${n}`,p:C.total/+ic,t:`${C.total} / ${ic} tréningov`,e});
    else g.push({l:`Odznak ${n}`,p:.9,t:d,e});
  });
  const cm=CM_STEPS.find(([v])=>C.gain<v-1e-9);
  if(cm) g.push({l:`Zlepšenie +${dec(cm[0])} cm`,p:Math.max(0,C.gain)/cm[0],t:`${dec(Math.max(0,C.gain).toFixed(1))} / ${dec(cm[0])} cm`,e:cm[1]});
  return g.sort((a,b)=>b.p-a.p).slice(0,3);
}
function ringSvg(p,label){
  const r=40,c=2*Math.PI*r;
  return `<svg class="ring" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="${r}" fill="none" stroke="var(--line)" stroke-width="10"/>
   <circle cx="50" cy="50" r="${r}" fill="none" stroke="var(--accent)" stroke-width="10" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${c*(1-Math.min(1,p))}" transform="rotate(-90 50 50)"/>
   <text x="50" y="58" text-anchor="middle" font-family="var(--f-display)" font-weight="800" font-size="26" fill="var(--ink)">${label}</text></svg>`;
}
function chartSvg(){
  const b=baseline(); if(!b) return "";
  const pts=[{d:b.d,v:(b.kl+b.kr)/2,b:1},...[...hist().slice(0,-1),...meas()].map(m=>({d:m.d,v:(m.kl+m.kr)/2}))].sort((x,y)=>x.d<y.d?-1:x.d>y.d?1:(y.b||0)-(x.b||0));
  if(pts.length<2) return `<p class="note">Graf sa ukáže po prvom týždennom meraní. Východisko: ${dec(r1(pts[0].v))} cm ≈ ${degOf(pts[0].v)}°.</p>`;
  const W=320,Hh=170,L=34,R=12,T=14,B=26, ok=ktwOk(), lim=ktwLim();
  const vs=pts.map(p=>p.v), lo=Math.floor(Math.min(...vs,lim)-1), hi=Math.ceil(Math.max(...vs,ok)+1);
  const X=i=>L+(W-L-R)*(pts.length===1?0:i/(pts.length-1)), Y=v=>T+(Hh-T-B)*(1-(v-lo)/(hi-lo));
  const ticks=[]; for(let v=lo;v<=hi;v++) if((hi-lo)<=8||v%2===0) ticks.push(v);
  const last=pts[pts.length-1];
  return `<svg class="chart" viewBox="0 0 ${W} ${Hh}" role="img" aria-label="Vývoj testu koleno k stene">
    <rect x="${L}" y="${T}" width="${W-L-R}" height="${Y(ok)-T}" fill="var(--ok-soft)"/>
    ${ticks.map(v=>`<line x1="${L}" x2="${W-R}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)" stroke-width="1"/><text x="${L-6}" y="${Y(v)+4}" text-anchor="end" font-size="10" fill="var(--muted)">${v}</text>`).join("")}
    <text x="${W-R-4}" y="${T+12}" text-anchor="end" font-size="10" font-weight="700" fill="var(--ok)">NORMA od ${dec(ok)} cm</text>
    <line x1="${L}" x2="${W-R}" y1="${Y(pts[0].v)}" y2="${Y(pts[0].v)}" stroke="var(--muted)" stroke-dasharray="4 4"/>
    <polyline points="${pts.map((p,i)=>`${X(i)},${Y(p.v)}`).join(" ")}" fill="none" stroke="var(--accent)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>
    ${pts.map((p,i)=>`<circle cx="${X(i)}" cy="${Y(p.v)}" r="${i===pts.length-1?5.5:3.5}" fill="${i===pts.length-1?"var(--accent)":"var(--surface)"}" stroke="var(--accent)" stroke-width="2"/>`).join("")}
    <text x="${L}" y="${Hh-8}" font-size="10" fill="var(--muted)">${fmtD(pts[0].d)}</text>
    <text x="${W-R}" y="${Hh-8}" text-anchor="end" font-size="10" fill="var(--muted)">${fmtD(last.d)}</text>
  </svg>`;
}

