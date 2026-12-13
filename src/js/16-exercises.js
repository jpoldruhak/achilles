/* ---------- VLASTNÉ CVIKY (od fyzioterapeuta) ----------
   achilles-cex   = [{id,name,tag,sets,dur|reps,sides,back,how:[…],pose,photo,on}]
   achilles-exoff = [id zabudovaných cvikov, ktoré sú vypnuté]
   Dávky zabudovaných cvikov sa tu nemenia (CLAUDE.md). Fotky sú v IndexedDB, nie v zálohe.
   applyEx() sa volá už pri načítaní (13-trainer) – nesmie siahať na let/const z tohto súboru. */
const POSE_NAMES=["Lýtko pri stene","Achilovka pri stene","Schod","Chôdza po pätách","Drep","Stoj"];
function cexObj(c){
  const how=(c.how||[]).filter(Boolean);
  return {id:c.id,custom:true,name:c.name,tag:c.tag||"Od fyzioterapeuta",sets:c.sets,
    ...(c.dur?{dur:c.dur}:{reps:c.reps||"podľa pokynu"}),sides:!!c.sides,back:!!(c.sides&&c.back),
    how:how.length?how:[c.name],say:how[0]||"",photo:c.photo||null,fig:FIGS[c.pose>=0&&c.pose<FIGS.length?c.pose:5]};
}
function applyEx(){
  const off=LS(K("exoff"),[])||[], cus=(LS(K("cex"),[])||[]).filter(c=>c&&c.on!==false&&c.name);
  const list=[...BASE.filter(e=>!off.includes(e.id)),...cus.map(cexObj)];
  EX.splice(0,EX.length,...(list.length?list:BASE));
  buildPlan();
}
async function loadExPhotos(){
  const need=(LS(K("cex"),[])||[]).filter(c=>c.photo&&!EXPH[c.photo]); if(!need.length) return;
  let n=0; for(const c of need){try{const bl=await IDB.get(c.photo); if(bl){EXPH[c.photo]=URL.createObjectURL(bl);n++}}catch(e){}}
  if(n&&view==="home") render();
}
async function shrinkImg(f){
  try{const im=await createImageBitmap(f), s=Math.min(1,800/Math.max(im.width,im.height)), c=document.createElement("canvas");
    c.width=Math.round(im.width*s); c.height=Math.round(im.height*s); c.getContext("2d").drawImage(im,0,0,c.width,c.height);
    return await new Promise(r=>c.toBlob(b=>r(b||f),"image/jpeg",.8))}catch(e){return f}
}
const exDose=e=>`${e.sets} × ${e.dur?e.dur+" s":e.reps}${e.sides?" / noha":""}`;
let EXED=null, EXNEWPH=null; // rozpracovaný formulár, nová fotka (Blob) pred uložením

function exCard(){
  const off=LS(K("exoff"),[])||[], cus=LS(K("cex"),[])||[];
  const row=(e,on,cust)=>`<div class="exrow${on?"":" off"}">${figEx(cust?cexObj(e):e,"thumb","ahe"+e.id)}
     <div class="exi"><b>${esc(e.name)}</b><small>${esc(exDose(cust?cexObj(e):e))} · ${esc(cust?(e.tag||"Od fyzioterapeuta"):e.tag)}</small></div>
     <label class="chk"><input type="checkbox" class="exon" data-id="${esc(e.id)}" data-c="${cust?1:0}" ${on?"checked":""}> <span>zapnutý</span></label>
     ${cust?`<div class="exb"><button class="ghost small exed" data-id="${esc(e.id)}">Upraviť</button><button class="ghost small exdel" data-id="${esc(e.id)}">Zmazať</button></div>`:""}</div>`;
  return `<section class="card" id="exCard">
    <span class="who">Cviky</span><h2>Plán tréningu</h2>
    <p class="note">Cviky od fyzioterapeuta pridaj s dávkou presne podľa neho. Zabudované cviky sa dajú len vypnúť, ich dávky sa nemenia. Zmena zruší rozpracovaný dnešný tréning. Teraz: ${PLAN.length} sérií, asi ${Math.round(planSec/60)} min.</p>
    <div class="exlist">${BASE.map(e=>row(e,!off.includes(e.id),false)).join("")}${cus.map(c=>row(c,c.on!==false,true)).join("")}</div>
    <p class="hint" id="exMsg" hidden></p>
    ${EXED?exForm():`<div class="nav"><button class="ghost small" id="exAdd">Pridať cvik</button></div>`}
  </section>`;
}
function exForm(){
  const c=EXED, timed=c.dur!=null;
  return `<div class="exform">
    <div class="setf"><label for="exName">Názov</label><input id="exName" maxlength="40" value="${esc(c.name||"")}" placeholder="napr. Strečing lýtka na schode"></div>
    <div class="setf"><label for="exTag">Poznámka (krátko)</label><input id="exTag" maxlength="40" value="${esc(c.tag||"")}" placeholder="Od fyzioterapeuta"></div>
    <div class="q"><span>Séria</span>
      <label class="chk"><input type="radio" name="exMode" value="t" ${timed?"checked":""}> <span>Na čas (časovač)</span></label>
      <label class="chk"><input type="radio" name="exMode" value="r" ${timed?"":"checked"}> <span>Na počet (dieťa ťukne Hotovo)</span></label></div>
    <div class="exgrid">
      <div class="setf"><label for="exSets">Počet sérií (1–6)</label><input id="exSets" type="number" inputmode="numeric" min="1" max="6" value="${c.sets||2}"></div>
      <div class="setf" id="exDurF" ${timed?"":"hidden"}><label for="exDur">Sekúnd (5–180)</label><input id="exDur" type="number" inputmode="numeric" min="5" max="180" value="${c.dur||30}"></div>
      <div class="setf" id="exRepF" ${timed?"hidden":""}><label for="exReps">Počet</label><input id="exReps" maxlength="20" value="${esc(c.reps||"")}" placeholder="napr. 15 opakovaní"></div>
    </div>
    <div class="q"><span>Nohy</span>
      <label class="chk"><input type="radio" name="exSides" value="1" ${c.sides?"checked":""}> <span>Každá noha zvlášť (Ľ, potom P)</span></label>
      <label class="chk"><input type="radio" name="exSides" value="0" ${c.sides?"":"checked"}> <span>Obe naraz</span></label>
      <label class="chk" id="exBackF" ${c.sides?"":"hidden"}><input type="checkbox" id="exBack" ${c.back?"checked":""}> <span>Cvičená noha je vzadu (hlas povie „ľavá noha vzadu“)</span></label></div>
    <div class="setf"><label for="exHow">Postup – každý krok na nový riadok (prvý sa číta nahlas)</label><textarea id="exHow" rows="3" maxlength="400">${esc((c.how||[]).join("\n"))}</textarea></div>
    <div class="q"><span>Ilustrácia</span><div class="posel">
      ${POSE_NAMES.map((n,i)=>`<label class="pose"><input type="radio" name="exPose" value="${i}" ${!c.usePhoto&&(c.pose??5)===i?"checked":""}>${figEx({name:n,fig:FIGS[i]},"thumb","ahp"+i)}<span>${n}</span></label>`).join("")}
      <label class="pose"><input type="radio" name="exPose" value="ph" ${c.usePhoto?"checked":""}><span class="phprev" id="exPhPrev">${EXNEWPH?`<img src="${URL.createObjectURL(EXNEWPH)}" alt="">`:c.photo&&EXPH[c.photo]?`<img src="${EXPH[c.photo]}" alt="">`:"📷"}</span><span>Vlastná fotka</span></label>
    </div>
    <label class="ghost small btnghost" for="exPh">Odfotiť / vybrať fotku</label><input id="exPh" class="vh" type="file" accept="image/*">
    <p class="note">Napr. fotka z cvičenia u fyzioterapeuta. Ostane len v tomto telefóne, do zálohy sa neukladá.</p></div>
    <p class="hint" id="exErr" hidden></p>
    <div class="nav"><button class="ghost small" id="exCancel">Zrušiť</button><button class="primary small" id="exSave">Uložiť cvik</button></div>
  </div>`;
}
function exChanged(){dropRun(); applyEx(); render(); setTimeout(()=>{const c=document.getElementById("exCard"); if(c) c.scrollIntoView({block:"start"})},0)}
function bindEx($){
  const msg=t=>{const m=$("exMsg"); if(m){m.textContent=t;m.hidden=false}};
  document.querySelectorAll(".exon").forEach(i=>i.onchange=()=>{
    const id=i.dataset.id, cust=i.dataset.c==="1";
    const off=LS(K("exoff"),[])||[], cus=LS(K("cex"),[])||[];
    if(cust){const c=cus.find(x=>x.id===id); if(c) c.on=i.checked} else {const k=off.indexOf(id); if(i.checked&&k>=0) off.splice(k,1); if(!i.checked&&k<0) off.push(id)}
    const active=BASE.filter(e=>!off.includes(e.id)).length+cus.filter(c=>c.on!==false).length;
    if(!active){i.checked=true; return msg("Aspoň jeden cvik musí ostať zapnutý.")}
    LSset(K("exoff"),off); LSset(K("cex"),cus); exChanged()});
  document.querySelectorAll(".exdel").forEach(b=>b.onclick=()=>{
    const cus=LS(K("cex"),[])||[], c=cus.find(x=>x.id===b.dataset.id); if(!c) return;
    if(!confirm(`Zmazať cvik „${c.name}“?`)) return;
    const rest=cus.filter(x=>x!==c), off=LS(K("exoff"),[])||[];
    if(!(BASE.filter(e=>!off.includes(e.id)).length+rest.filter(x=>x.on!==false).length)) return msg("Aspoň jeden cvik musí ostať zapnutý. Najprv zapni iný cvik.");
    if(c.photo){IDB.del(c.photo); delete EXPH[c.photo]}
    LSset(K("cex"),rest); exChanged()});
  document.querySelectorAll(".exed").forEach(b=>b.onclick=()=>{const c=(LS(K("cex"),[])||[]).find(x=>x.id===b.dataset.id); if(!c) return; EXED={...c,usePhoto:!!c.photo}; EXNEWPH=null; render(); setTimeout(()=>$("exName")&&$("exName").scrollIntoView({block:"center"}),0)});
  if($("exAdd")) $("exAdd").onclick=()=>{EXED={sets:2,dur:30,sides:true,back:false,how:[],pose:5}; EXNEWPH=null; render(); setTimeout(()=>$("exName")&&$("exName").focus(),0)};
  if(!$("exSave")) return;
  document.querySelectorAll("input[name=exMode]").forEach(r=>r.onchange=()=>{const t=r.value==="t"; $("exDurF").hidden=!t; $("exRepF").hidden=t});
  document.querySelectorAll("input[name=exSides]").forEach(r=>r.onchange=()=>{$("exBackF").hidden=r.value!=="1"});
  $("exPh").onchange=async e=>{const f=e.target.files&&e.target.files[0]; if(!f) return; EXNEWPH=await shrinkImg(f);
    $("exPhPrev").innerHTML=`<img src="${URL.createObjectURL(EXNEWPH)}" alt="">`; const r=document.querySelector("input[name=exPose][value=ph]"); if(r) r.checked=true};
  $("exCancel").onclick=()=>{EXED=null; EXNEWPH=null; render()};
  $("exSave").onclick=async()=>{
    const err=t=>{$("exErr").textContent=t;$("exErr").hidden=false};
    const name=$("exName").value.trim(), timed=document.querySelector("input[name=exMode]:checked").value==="t";
    const sets=+$("exSets").value, dur=+$("exDur").value, reps=$("exReps").value.trim();
    const sides=document.querySelector("input[name=exSides]:checked").value==="1";
    const pv=(document.querySelector("input[name=exPose]:checked")||{}).value, usePhoto=pv==="ph";
    if(name.length<2) return err("Zadaj názov cviku.");
    if(!(Number.isInteger(sets)&&sets>=1&&sets<=6)) return err("Počet sérií 1–6.");
    if(timed&&!(Number.isInteger(dur)&&dur>=5&&dur<=180)) return err("Dĺžka série 5–180 sekúnd.");
    if(!timed&&!reps) return err("Zadaj počet, napr. 15 opakovaní.");
    if(usePhoto&&!EXNEWPH&&!EXED.photo) return err("Vyber fotku alebo ilustráciu.");
    const cus=LS(K("cex"),[])||[], old=cus.find(x=>x.id===EXED.id);
    const c={id:EXED.id||"c"+Date.now().toString(36),name,tag:$("exTag").value.trim(),sets,...(timed?{dur}:{reps}),sides,back:sides&&$("exBack").checked,
      how:$("exHow").value.split("\n").map(x=>x.trim()).filter(Boolean).slice(0,6),pose:usePhoto?5:+pv,photo:null,on:old?old.on!==false:true};
    if(usePhoto){
      if(EXNEWPH){const pid="x"+Date.now().toString(36); try{await IDB.put(pid,EXNEWPH)}catch(e){return err("Fotku sa nepodarilo uložiť.")} EXPH[pid]=URL.createObjectURL(EXNEWPH); c.photo=pid}
      else c.photo=EXED.photo;
    }
    if(old&&old.photo&&old.photo!==c.photo){IDB.del(old.photo); delete EXPH[old.photo]}
    if(old) cus[cus.indexOf(old)]=c; else cus.push(c);
    LSset(K("cex"),cus); EXED=null; EXNEWPH=null; exChanged()};
}
