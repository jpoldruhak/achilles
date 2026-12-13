/* ---------- INŠTALÁCIA (PWA) ---------- */
// Chrome/Android: systémová výzva cez beforeinstallprompt; inak návod. Appka a stránka v prehliadači zdieľajú tie isté dáta.
let INST={ev:null,done:false};
const isStandalone=()=>{try{return matchMedia("(display-mode: standalone)").matches||matchMedia("(display-mode: fullscreen)").matches||navigator.standalone===true}catch(e){return false}};
const isIOS=()=>/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
addEventListener("beforeinstallprompt",e=>{e.preventDefault();INST.ev=e;if(view==="home"||view==="parent")render()});
addEventListener("appinstalled",()=>{INST.ev=null;INST.done=true;if(view==="home"||view==="parent")render()});
async function doInstall(){
  if(!INST.ev) return openInstallHelp();
  const e=INST.ev; INST.ev=null;
  try{await e.prompt(); const c=await e.userChoice; if(c&&c.outcome==="accepted") INST.done=true}catch(_){}
  render();
}
function installSteps(){
  if(isIOS()) return ["Otvor túto stránku v Safari.","Ťukni na Zdieľať (štvorec so šípkou).","Vyber „Pridať na plochu“ a potvrď."];
  return ["Otvor túto stránku v Chrome.","Vpravo hore ťukni na ⋮.","Vyber „Inštalovať aplikáciu“ (alebo „Pridať na plochu“ → Inštalovať).","Ikona Achilles sa objaví na ploche, spúšťa sa na celú obrazovku a funguje aj bez internetu."];
}
function openInstallHelp(){
  const m=document.createElement("div"); m.className="modal";
  m.innerHTML=`<div class="card" role="dialog" aria-label="Inštalácia"><span class="who">Inštalácia</span><h2>Achilles na plochu</h2>
    <ol class="find">${installSteps().map(x=>`<li>${esc(x)}</li>`).join("")}</ol>
    <p class="note">Dáta ostanú: aplikácia a stránka v prehliadači zdieľajú tie isté údaje. Adresa: <b>${esc(location.origin+location.pathname)}</b></p>
    <div class="nav"><button class="primary" id="instOk">Rozumiem</button></div></div>`;
  document.body.appendChild(m); m.querySelector("#instOk").onclick=()=>m.remove();
}
// tlačidlo na prehľade – len keď appka nie je nainštalovaná
function installBtn(){return isStandalone()||INST.done?"":`<button class="${INST.ev?"primary":"ghost"}" id="instBtn">Inštalovať aplikáciu</button>`}
// karta v rodičovskej zóne
function installCard(){
  const st=isStandalone()?"spustená ako nainštalovaná aplikácia":INST.done?"nainštalovaná – otvor ju ikonou na ploche":"beží v prehliadači";
  return `<div class="q"><span>Inštalácia</span><p class="note">Stav: <b>${st}</b>.${isStandalone()?"":" Nainštalovaná appka sa spúšťa z plochy, na celú obrazovku a bez panela prehliadača; upozornenia a offline režim fungujú spoľahlivejšie."}</p>
    ${isStandalone()||INST.done?"":`<div class="nav"><button class="${INST.ev?"primary":"ghost"} small" id="instBtnP">${INST.ev?"Inštalovať":"Ako nainštalovať"}</button></div>`}</div>`;
}
function bindInstall(){["instBtn","instBtnP"].forEach(id=>{const b=document.getElementById(id); if(b) b.onclick=doInstall})}
// skratka z ikony (dlhé podržanie): ?a=train
function startAction(){
  try{const a=new URLSearchParams(location.search).get("a"); if(!a) return; history.replaceState(null,"",location.pathname+location.hash);
    if(a==="train"&&access().ok&&hist().length){const rn=pendingRun(); if(rn) resumeRun(rn); else {newTraining();go("train")}}}catch(e){}
}
