/* ---------- ILUSTRÁCIE ---------- */
const pl=(pts,c="var(--ink)",w=9)=>`<polyline points="${pts}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const hd=(x,y)=>`<circle cx="${x}" cy="${y}" r="10" fill="var(--ink)"/>`;
const ar=(d,id)=>`<path d="${d}" fill="none" stroke="var(--warn)" stroke-width="3.5" stroke-linecap="round" marker-end="url(#${id})"/>`;
const GROUND=`<line x1="8" y1="147" x2="192" y2="147" stroke="var(--line)" stroke-width="3"/>`;
const WALL=`<rect x="172" y="8" width="12" height="139" fill="var(--line)"/>`;
const FIGS=[
 id=>WALL+GROUND+pl("100,82 62,140")+pl("54,144 80,144",undefined,7)+pl("77,117 64,137","var(--accent)",11)
   +pl("100,82 132,108 128,141")+pl("124,144 148,144",undefined,7)+pl("100,82 136,44")+hd(146,32)+pl("134,48 172,50",undefined,7)
   +ar("M84 66 Q98 56 114 60",id),
 id=>WALL+GROUND+pl("104,84 90,114 76,141")+pl("70,144 94,144",undefined,7)+pl("84,126 77,139","var(--accent)",11)
   +pl("104,84 134,108 130,141")+pl("126,144 150,144",undefined,7)+pl("104,84 138,46")+hd(148,34)+pl("136,50 172,50",undefined,7)
   +ar("M66 96 Q74 110 86 108",id),
 id=>GROUND+`<rect x="80" y="112" width="112" height="35" fill="var(--line)"/><line x1="168" y1="40" x2="168" y2="112" stroke="var(--muted)" stroke-width="4"/>`
   +pl("86,62 79,116")+pl("72,125 79,116 101,112",undefined,7)+pl("82,88 79,110","var(--accent)",11)
   +pl("86,62 88,26")+hd(90,14)+pl("88,32 122,46 166,48",undefined,7)+ar("M58 100 L58 126",id),
 id=>GROUND+pl("100,72 112,104 120,136")+pl("116,145 120,136 140,128",undefined,7)+pl("113,107 119,130","var(--accent)",11)
   +pl("100,72 92,104 82,136")+pl("78,145 82,136 100,130",undefined,7)+pl("100,72 102,28")+hd(104,15)
   +pl("102,34 88,58 82,74",undefined,7)+pl("102,34 116,56 126,68",undefined,7)+ar("M152 142 Q162 128 152 114",id),
 id=>GROUND+pl("90,144 122,144",undefined,7)+pl("100,140 126,110")+pl("104,135 118,119","var(--accent)",11)
   +pl("126,110 86,114")+pl("86,114 104,66")+hd(112,53)+pl("102,72 134,84 154,84",undefined,7)+ar("M64 90 L64 118",id)
];
function figSvg(i,cls=""){
  const id=`ah${i}${cls}`;
  return `<svg class="${cls}" viewBox="0 0 200 160" role="img" aria-label="${esc(EX[i].name)}"><defs><marker id="${id}" markerWidth="8" markerHeight="8" refX="5" refY="4" orient="auto"><path d="M0 0L8 4L0 8Z" fill="var(--warn)"/></marker></defs>${EX[i].fig(id)}</svg>`;
}

