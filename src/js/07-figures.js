/* ---------- ILUSTRÁCIE ---------- */
// Postava z bočného pohľadu (tvárou doprava ku stene): končatiny ako zúžené tvary, oblečenie, chodidlá, hlava s vlasmi.
// Bližšia noha/ruka = jasnejšie farby, vzdialenejšia = tmavšie. Naťahovaný sval je zvýraznený (trieda .mus, v tréningu pulzuje).
// Pravá noha sa kreslí zrkadlovo (trieda .flip v tréningu).
const FC={skin:"#e9b48f",skinD:"#c98d69",shirt:"var(--accent)",shirtD:"#08479f",shorts:"#2c3546",shortsD:"#1c2330",hair:"#4a3022",line:"#1f1a17"};
const P2=(a,b,f)=>[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f];
const f1=n=>Math.round(n*10)/10;
// zúžená končatina: lichobežník + okrúhle konce
function limb(a,b,wa,wb,fill){
  const dx=b[0]-a[0], dy=b[1]-a[1], L=Math.hypot(dx,dy)||1, nx=-dy/L, ny=dx/L;
  const p=[[a[0]+nx*wa/2,a[1]+ny*wa/2],[b[0]+nx*wb/2,b[1]+ny*wb/2],[b[0]-nx*wb/2,b[1]-ny*wb/2],[a[0]-nx*wa/2,a[1]-ny*wa/2]];
  return `<g fill="${fill}"><polygon points="${p.map(q=>q.map(f1).join(",")).join(" ")}"/><circle cx="${f1(a[0])}" cy="${f1(a[1])}" r="${wa/2}"/><circle cx="${f1(b[0])}" cy="${f1(b[1])}" r="${wb/2}"/></g>`;
}
// sval ako elipsa pozdĺž úseku (f = poloha 0–1, off = posun do strany: + dozadu pri postave tvárou doprava)
function muscle(a,b,f,len,w,off,fill,cls=""){
  const c=P2(a,b,f), ang=Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI, L=Math.hypot(b[0]-a[0],b[1]-a[1])||1;
  const nx=(b[1]-a[1])/L, ny=-(b[0]-a[0])/L; // normála smerom „dozadu“ (doľava pri zvislej holeni)
  return `<ellipse class="${cls}" cx="${f1(c[0]+nx*off)}" cy="${f1(c[1]+ny*off)}" rx="${len/2}" ry="${w/2}" transform="rotate(${f1(ang)} ${f1(c[0]+nx*off)} ${f1(c[1]+ny*off)})" fill="${fill}"/>`;
}
// bosé chodidlo: päta, členok, špička (na zemi alebo zdvihnutá)
function foot(heel,ankle,toe,fill){
  const L=Math.hypot(toe[0]-heel[0],toe[1]-heel[1])||1, ux=(toe[0]-heel[0])/L, uy=(toe[1]-heel[1])/L, nx=uy, ny=-ux; // n = hore od chodidla
  const q=(p,a,b)=>`${f1(p[0]+ux*a+nx*b)},${f1(p[1]+uy*a+ny*b)}`;
  return `<path d="M${q(heel,1,0)} Q${q(heel,-3,1)} ${q(heel,-2,5)} L${f1(ankle[0]-3)},${f1(ankle[1])} Q${f1(ankle[0]+3)},${f1(ankle[1]-1)} ${q(toe,-9,5)} Q${q(toe,-2,4.5)} ${q(toe,1,1.5)} Q${q(toe,1,0)} ${q(toe,-2,0)} Z" fill="${fill}" stroke="${FC.line}" stroke-width=".9" stroke-linejoin="round"/>`;
}
function head(c,dir=1){
  const [x,y]=c;
  return `<g><circle cx="${x}" cy="${y}" r="9.5" fill="${FC.skin}" stroke="${FC.line}" stroke-width=".9"/>
    <path d="M${x-9.6} ${y+1} Q${x-10} ${y-11} ${x+1} ${y-10.5} Q${x+8} ${y-10} ${x+9.4} ${y-3} Q${x+4} ${y-6} ${x-1} ${y-4} Q${x-4} ${y+2} ${x-9.6} ${y+1} Z" fill="${FC.hair}"/>
    <rect x="${x-10}" y="${y-6.5}" width="20" height="3.2" rx="1.5" fill="var(--accent)" transform="rotate(-8 ${x} ${y})"/>
    <circle cx="${x+5*dir}" cy="${y-0.5}" r="1.2" fill="${FC.line}"/><circle cx="${x-2.5}" cy="${y+1}" r="1.8" fill="${FC.skinD}"/>
    <path d="M${x+9.3} ${y+1} l2 2.4 l-2 .6" fill="${FC.skin}" stroke="${FC.line}" stroke-width=".7" stroke-linejoin="round"/></g>`;
}
// celá postava z kĺbov. P: hip, sh (rameno), head, n/f = bližšia/vzdialenejšia strana: knee, ankle, heel, toe, elbow, hand
function person(P,hi={}){
  const leg=(s,near)=>{const sk=near?FC.skin:FC.skinD, sh=near?FC.shorts:FC.shortsD;
    return limb(P.hip,s.knee,15,11,sk)+limb(s.knee,s.ankle,10.5,6.5,sk)
      +muscle(s.knee,s.ankle,.32,17,8,2.6,sk)                                                     // lýtko
      +(near&&hi.calf?muscle(s.knee,s.ankle,.34,19,9,2.8,"var(--warn)","mus"):"")
      +(near&&hi.achil?muscle(s.knee,s.ankle,.82,13,5,2.2,"var(--warn)","mus"):"")
      +(near&&hi.shin?muscle(s.knee,s.ankle,.42,20,5.5,-3.6,"var(--warn)","mus"):"")
      +foot(s.heel,s.ankle,s.toe,sk)+limb(P.hip,P2(P.hip,s.knee,.5),17,14,sh)};
  const arm=(s,near)=>{const sk=near?FC.skin:FC.skinD;
    return limb(P.sh,s.elbow,8.5,7,sk)+limb(s.elbow,s.hand,7,5.5,sk)+`<circle cx="${s.hand[0]}" cy="${s.hand[1]}" r="3.8" fill="${sk}"/>`
      +limb(P.sh,P2(P.sh,s.elbow,.45),10.5,9.5,near?FC.shirt:FC.shirtD)};
  const neck=P2(P.sh,P.head,.55);
  return `<g stroke-linejoin="round">${arm(P.f,false)}${leg(P.f,false)}
    ${limb(P.sh,neck,7,7,FC.skin)}${limb(P.hip,P.sh,19,23,FC.shirt)}${limb(P.hip,P2(P.hip,P.sh,.14),20,19,FC.shorts)}
    ${leg(P.n,true)}${arm(P.n,true)}${head(P.head)}</g>`;
}
const GROUND=`<rect x="0" y="147" width="200" height="13" fill="var(--line)" opacity=".55"/><line x1="0" y1="147" x2="200" y2="147" stroke="var(--line)" stroke-width="2"/>`;
const WALL=`<rect x="172" y="0" width="28" height="147" fill="var(--line)" opacity=".7"/><line x1="172" y1="0" x2="172" y2="147" stroke="var(--muted)" stroke-width="1.5" opacity=".6"/>`;
const ar=(d,id)=>`<path d="${d}" fill="none" stroke="var(--warn)" stroke-width="3" stroke-linecap="round" marker-end="url(#${id})"/>`;
const POSES=[
 // 0 Lýtko čelom k stene: zadná noha vystretá, päta na zemi, ruky na stene
 {bg:WALL+GROUND,hi:{calf:1},P:{hip:[108,84],sh:[139,50],head:[149,37],
   n:{knee:[89,112],ankle:[71,139],heel:[64,147],toe:[90,147],elbow:[156,62],hand:[169,55]},
   f:{knee:[134,108],ankle:[129,139],heel:[122,147],toe:[148,147],elbow:[153,58],hand:[169,50]}},arrow:"M78 70 Q96 60 114 64"},
 // 1 Achilovka čelom k stene: zadná noha pokrčená, päta na zemi
 {bg:WALL+GROUND,hi:{achil:1},P:{hip:[108,82],sh:[136,46],head:[145,33],
   n:{knee:[101,112],ankle:[84,139],heel:[77,147],toe:[103,147],elbow:[153,58],hand:[169,51]},
   f:{knee:[136,106],ankle:[131,139],heel:[124,147],toe:[150,147],elbow:[150,54],hand:[169,46]}},arrow:"M62 100 Q70 116 84 114"},
 // 2 Päty zo schodu: špičky na hrane schodu, päty dole, ruka na zábradlí
 {bg:GROUND+`<rect x="80" y="112" width="120" height="35" fill="var(--line)"/><rect x="80" y="112" width="120" height="3" fill="var(--muted)" opacity=".5"/><rect x="102" y="40" width="4" height="72" rx="2" fill="var(--muted)"/>`,
  hi:{calf:1},scale:[80,112,.78],dx:30,P:{hip:[76,75],sh:[79,30],head:[81,17],
   n:{knee:[74,108],ankle:[72,140],heel:[63,150],toe:[96,147],elbow:[95,46],hand:[111,62]},
   f:{knee:[78,108],ankle:[77,140],heel:[68,150],toe:[100,147],elbow:[99,44],hand:[113,58]}},arrow:"M52 104 L52 128"},
 // 3 Chôdza po pätách: špičky hore
 {bg:GROUND,hi:{shin:1},P:{hip:[100,77],sh:[102,33],head:[104,20],
   n:{knee:[110,110],ankle:[116,139],heel:[112,147],toe:[136,133],elbow:[94,57],hand:[95,79]},
   f:{knee:[92,110],ankle:[86,139],heel:[82,147],toe:[106,137],elbow:[110,57],hand:[113,78]}},arrow:"M150 120 L178 120"},
 // 4 Drep s pätami dole
 {bg:GROUND,hi:{achil:1,calf:1},P:{hip:[84,110],sh:[103,70],head:[110,57],
   n:{knee:[121,113],ankle:[101,139],heel:[93,147],toe:[120,147],elbow:[126,78],hand:[148,76]},
   f:{knee:[125,110],ankle:[105,138],heel:[98,146],toe:[124,146],elbow:[128,74],hand:[150,72]}},arrow:"M62 92 L62 120"},
 // 5 Stoj – neutrálna postava pre vlastné cviky bez fotky
 {bg:GROUND,hi:{},P:{hip:[100,80],sh:[101,36],head:[103,22],
   n:{knee:[104,113],ankle:[105,140],heel:[99,147],toe:[124,147],elbow:[97,60],hand:[98,82]},
   f:{knee:[96,113],ankle:[94,140],heel:[88,147],toe:[113,147],elbow:[106,60],hand:[107,82]}}}
];
const FIGS=POSES.map(o=>id=>{
  const fig=person(o.P,o.hi), s=o.scale;
  const all=o.bg+(s?`<g transform="translate(${s[0]} ${s[1]}) scale(${s[2]}) translate(${-s[0]} -147)">${fig}</g>`:fig)+(o.arrow?ar(o.arrow,id):"");
  return o.dx?`<g transform="translate(${o.dx} 0)">${all}</g>`:all;
});
const EXPH={}; // id fotky vlastného cviku -> objectURL (fotky sú v IndexedDB)
function figSvg(i,cls=""){return figEx(EX[i],cls,`ah${i}${cls}`)}
function figEx(e,cls="",id="ahx"){
  if(e.photo&&EXPH[e.photo]) return `<svg class="${cls} photo" viewBox="0 0 200 160" role="img" aria-label="${esc(e.name)}"><image href="${EXPH[e.photo]}" x="0" y="0" width="200" height="160" preserveAspectRatio="xMidYMid meet"/></svg>`;
  return `<svg class="${cls}" viewBox="0 0 200 160" role="img" aria-label="${esc(e.name)}"><defs><marker id="${id}" markerUnits="userSpaceOnUse" markerWidth="11" markerHeight="11" refX="6" refY="5.5" orient="auto"><path d="M0 0L11 5.5L0 11Z" fill="var(--warn)"/></marker></defs>${e.fig(id)}</svg>`;
}
