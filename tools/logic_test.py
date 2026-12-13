#!/usr/bin/env python3
"""Test pravidiel appky priamo cez jej funkcie (testovací režim, Playwright).

Spustenie:  python tools/logic_test.py   (po python tools/build.py)
Overí: preskočená séria sa neráta, PIN (PBKDF2, prevod starého formátu, blokovanie po 5 pokusoch),
1 meranie za deň v zlepšení, termín merania podľa najnovšieho záznamu, upozornenia na bolesť a stagnáciu,
mazanie osirelých médií.
"""
import asyncio, sys
from smoke_test import serve, PORT
from playwright.async_api import async_playwright

def d(n):  # dátum pred n dňami v JS
    return f"(()=>{{const x=new Date();x.setDate(x.getDate()-({n}));return isoD(x)}})()"

async def main():
    srv = serve(); errs = []
    def check(name, ok):
        print(("ok   " if ok else "CHYBA"), name)
        if not ok: errs.append(name)
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await (await b.new_context(viewport={"width": 390, "height": 844})).new_page()
        pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.goto(f"http://localhost:{PORT}/#test"); await pg.wait_for_timeout(500)
        await pg.evaluate("""['draft','hist','sessions','meas','pin','pinfail','paid','run','lastbk'].forEach(k=>localStorage.removeItem('achilles-test-'+k));
          localStorage.setItem('achilles-test-introSeen','true');localStorage.setItem('achilles-test-fast','1');localStorage.setItem('achilles-test-verify','"off"');
          localStorage.setItem('achilles-test-photo','{"on":false,"n":2}')""")
        await pg.reload(); await pg.wait_for_timeout(400)
        E = pg.evaluate

        # 1. preskočená séria
        await E("A={...SAMPLE};save();store();newTraining();go('train')")
        await pg.click("#go"); await pg.wait_for_timeout(300)
        async def to_work():  # dostane sa na začiatok série s časovačom
            for _ in range(100):
                ph = await E("T.phase")
                if ph == "work": return
                if ph == "prep": await pg.click("#skip")
                elif ph == "manual" and await pg.is_enabled("#doneReps"): await pg.click("#doneReps")
                await pg.wait_for_timeout(150)
        await to_work(); d0 = await E("T.done||0")
        await pg.click("#skip")                       # cvik hneď na začiatku -> nezaráta sa
        check("preskočená séria sa neráta", await E(f"(T.done||0)==={d0} && T.skipped===1"))
        await to_work(); await pg.wait_for_timeout(2700)   # rýchly časovač 3 s, ostáva < 20 %
        await pg.click("#skip")
        check("séria dotiahnutá na > 80 % sa ráta", await E(f"T.done==={d0}+1 && T.skipped===1"))
        check("počas tréningu sa nová verzia nenačíta (appBusy)", await E("appBusy()===true"))
        await to_work(); r1 = await E("remainSec()"); await pg.wait_for_timeout(1200)
        lab = await pg.text_content("#stepLabel")
        check("zvyšný čas klesá a je v hlavičke", await E(f"remainSec()<{r1}") and f"{await E('T.i')+1}/{await E('PLAN.length')}" in lab and "ešte" in lab)
        check("ukazovateľ: 1 dielik na sériu, hotové/aktuálny", await E("document.querySelectorAll('#bar i').length===PLAN.length && document.querySelectorAll('#bar i.on').length===T.i && !!document.querySelector('#bar i.cur')"))

        # 1b. zabitie appky počas tréningu -> pokračovanie
        await to_work(); i0, d1 = await E("T.i"), await E("T.done")
        await pg.reload(); await pg.wait_for_timeout(500)
        check("rozpracovaný tréning ostal po zavretí appky", await E(f"!!pendingRun() && pendingRun().done==={d1} && pendingRun().i==={i0}") and await pg.is_visible("#runGo"))
        await pg.click("#runGo"); await pg.wait_for_timeout(200)
        check("pokračuje od tej istej série, odchod sa zaráta", await E(f"view==='train' && T.i==={i0} && T.done==={d1} && T.skipped===1 && T.away>=1"))
        await E("clearInterval(tick);T.run=false;hush();T.done=PLAN.length;saveRun(true);go('home')")
        check("dokončený neuložený tréning ponúkne uloženie", await E("pendingRun().fin===true") and "Uložiť" in await pg.text_content("#runGo"))
        await pg.click("#runGo"); await pg.wait_for_timeout(200)
        await pg.check("#tp-pull"); await pg.click("#saveS"); await pg.wait_for_timeout(200)
        check("po uložení rozpracovaný tréning zmizne", await E("LS(K('run'),null)===null && sessions()[0].skip===1"))
        await E("go('home')")

        # 1c. obnova zo zálohy sa pýta
        pg.once("dialog", lambda dlg: asyncio.ensure_future(dlg.dismiss()))
        await E("PARENT_OK=true;go('parent')")
        n0 = await E("sessions().length")
        await pg.set_input_files("#bkImp", files=[{"name": "z.json", "mimeType": "application/json", "buffer": b'{"app":"achilles","v":1,"d":"2026-01-01","data":{"sessions":[]}}'}])
        await pg.wait_for_timeout(300)
        check("zrušená obnova zo zálohy nič neprepíše", await E(f"sessions().length==={n0}"))
        check("pripomienka zálohy (nikdy nestiahnutá)", await E("localStorage.removeItem(K('lastbk')); LSset(K('sessions'),[1,2,3].map(i=>({id:i,d:today(),sets:1,of:1}))); !!backupAge()"))
        check("bez pripomienky po čerstvej zálohe", await E("LSset(K('lastbk'),today()); backupAge()===null"))
        await E("localStorage.removeItem(K('lastbk')); PARENT_OK=false; go('home')")

        # 2. PIN
        await E("localStorage.setItem(K('pin'),JSON.stringify(ph('1234')))")   # starý formát
        await E("askPin(()=>window.__in=1,'x')"); await pg.fill("#pinIn", "1234"); await pg.click("#pinOk"); await pg.wait_for_timeout(600)
        check("starý PIN prijatý a prevedený na PBKDF2", await E("window.__in===1 && LS(K('pin')).v===2"))
        await E("askPin(()=>window.__in=2,'x')")
        for _ in range(5):
            await pg.fill("#pinIn", "0000"); await pg.click("#pinOk"); await pg.wait_for_timeout(250)
        await pg.fill("#pinIn", "1234"); await pg.click("#pinOk"); await pg.wait_for_timeout(400)
        check("po 5 zlých pokusoch blokované aj so správnym PIN", await E("window.__in===1 && pinLock()>0"))
        await E("document.querySelector('.modal').remove();LSset(K('pinfail'),{n:0,until:0});localStorage.removeItem(K('pin'))")

        # 3. merania
        await E(f"""localStorage.setItem(K('hist'),JSON.stringify([{{d:{d(0)},level:'orange',kl:8,kr:8}},{{d:{d(60)},level:'orange',kl:6,kr:6}}]));
          LSset(K('meas'),[{{d:{d(0)},kl:6.2,kr:6.2}},{{d:{d(7)},kl:6.1,kr:6.1}}])""")
        check("1 hodnota na deň (meranie prepíše skríning z toho dňa)", await E("gainSeries().length===2 && bestGain()<0.5"))
        check("termín merania od najnovšieho záznamu (skríning dnes)", await E(f"measDueDate()==={d(-7)}"))

        # 4. stagnácia: východisko pred 60 dňami, merania bez zlepšenia
        await E(f"""localStorage.setItem(K('hist'),JSON.stringify([{{d:{d(60)},level:'orange',kl:6,kr:6}}]));
          LSset(K('meas'),[{{d:{d(1)},kl:6.3,kr:6.2}},{{d:{d(8)},kl:6.2,kr:6.3}},{{d:{d(35)},kl:6.1,kr:6}}])""")
        check("upozornenie na stagnáciu", await E("!!stallAlert() && stallAlert().dg<0.5"))
        await E(f"LSset(K('meas'),[{{d:{d(1)},kl:7,kr:7}},{{d:{d(8)},kl:6.9,kr:7}},{{d:{d(35)},kl:6.1,kr:6}}])")
        check("bez upozornenia pri zlepšení ≥ 0,5 cm", await E("stallAlert()===null"))

        # 5. bolesť
        await E(f"LSset(K('sessions'),[{{id:1,d:{d(0)},sets:17,of:17,pain:'hurt',status:'ok'}},{{id:2,d:{d(1)},sets:17,of:17,pain:'hurt',status:'ok'}}])")
        check("2× bolelo po sebe = zastaviť", await E("painAlert()&&painAlert().lvl==='bad'"))
        await E(f"LSset(K('sessions'),[1,2,3,4,5].map(i=>({{id:i,d:{d(0)},sets:17,of:17,pain:i%2?'mild':'pull',status:'ok'}})))")
        check("3 z 5 s bolesťou = sledovať", await E("painAlert()&&painAlert().lvl==='warn'"))

        # 6. osirelé médiá
        await E("IDB.put('pORPHAN',new Blob(['x']))")
        await E("LSset(K('sessions'),[{id:9,d:today(),sets:1,of:17,status:'pending',photos:[{id:'pKEEP'}]}]);IDB.put('pKEEP',new Blob(['y']))")
        await E("cleanMedia()"); await pg.wait_for_timeout(300)
        check("osirelá fotka zmazaná, čakajúca ostala", await E("Promise.all([IDB.get('pORPHAN'),IDB.get('pKEEP')]).then(([a,b])=>!a&&!!b)"))

        # 6b. meranie telefónom (simulovaný akcelerometer)
        await E("""window.feed=async(a,ms)=>{const t0=performance.now(); while(performance.now()-t0<ms){
            dispatchEvent(new DeviceMotionEvent('devicemotion',{accelerationIncludingGravity:{x:0.3,y:9.81*Math.cos(a*Math.PI/180),z:9.81*Math.sin(a*Math.PI/180)}}));
            await new Promise(r=>setTimeout(r,40))}}""")
        check("uhol: sklon roviny od zvislice, natočenie nevadí", await E(
            "Math.abs(incAngle({x:0,y:9.81*Math.cos(35*Math.PI/180),z:9.81*Math.sin(35*Math.PI/180)},'tibia')-35)<0.01"
            " && Math.abs(incAngle({x:9.81*Math.cos(35*Math.PI/180),y:0,z:9.81*Math.sin(35*Math.PI/180)},'tibia')-35)<0.01"
            " && incAngle({x:0,y:9.81,z:-1.7},'sole')<-9"))
        check("stupne → kategória špička k holeni", await E("dfCat(12)==='good'&&dfCat(5)==='slight'&&dfCat(0)==='exact'&&dfCat(-6)==='under'"))
        await E("localStorage.removeItem(K('sessions')); A={...SAMPLE}; delete A.dfSL; save(); st=STEPS.findIndex(x=>x.id==='df'); go('screen')")
        await pg.click(".incb[data-k='dfSL']"); await pg.wait_for_timeout(200)
        await E("(async()=>{await feed(12,2300);await feed(30,500);await feed(11,2300);await feed(30,500);await feed(13,2300)})()")
        check("3 merania zachytené automaticky", await E("!document.getElementById('incOk').disabled"))
        await pg.click("#incOk"); await pg.wait_for_timeout(200)
        check("medián +12° → „10° a viac“ vybrané samo", await E("Math.abs(A.dfSLdeg-12)<0.6 && A.dfSL==='good' && document.getElementById('dfSL-good').checked"))
        await pg.click(".incb[data-k='dfSL']"); await pg.wait_for_timeout(200)
        await E("feed(12,600)"); await pg.click("#incNo")
        check("zrušené meranie nič nezmení, senzor sa odpojí", await E("Math.abs(A.dfSLdeg-12)<0.6 && !document.querySelector('.incm')"))
        await E("st=STEPS.findIndex(x=>x.id==='wall'); go('screen')")
        await pg.click(".incb[data-k='angL']"); await pg.wait_for_timeout(200)
        await E("(async()=>{for(const a of [44,43,45]){await feed(a,2300);await feed(20,500)}})()")
        await pg.click("#incOk"); await pg.wait_for_timeout(200)
        check("uhol holene uložený, nesúlad s cm hlásený", await E("Math.abs(A.angL-44)<0.6 && document.body.textContent.includes('nesedí')"))
        await E("A.ktwL1='5';A.ktwL2='7.5';A.ktwL3='6';save();render()"); await pg.click("#next"); await pg.wait_for_timeout(200)
        check("rozptyl > 1,5 cm v skríningu → výzva zopakovať", await E("STEPS[st].id==='wall' && document.getElementById('hint').textContent.includes('líšia')"))
        await E("evaluate().info.some(x=>x.includes('nesedí'))") and None
        check("nesúlad uhla a cm je v nálezoch", await E("evaluate().info.some(x=>x.includes('uhol telefónom'))"))
        await E("A={}; save(); localStorage.removeItem(K('hist')); go('home')")

        # 7. rodičovská zóna sa vykreslí s upozorneniami a históriou
        await E("PARENT_OK=true;go('parent')"); await pg.wait_for_timeout(300)
        check("rodičovská zóna: história tréningov", await E("document.body.textContent.includes('Posledné tréningy')"))
        check("súčet odmien 1000 €", await E("MAX_EUR===1000"))
        await E("LSset(K('paid'),{'cm0.5':today()})")
        check("vyplatená odmena za cm nezmizne", await E("earned({...ctx(),gain:0}).some(x=>x.id==='cm0.5')"))
        await E("localStorage.removeItem(K('paid'))")

        # 8. vlastné cviky od fyzioterapeuta
        await E("['cex','exoff'].forEach(k=>localStorage.removeItem(K(k)));applyEx()")
        n0 = await E("PLAN.length"); await E("render()"); await pg.wait_for_timeout(200)
        await pg.click("#exAdd"); await pg.fill("#exName", "Mostík"); await pg.click("input[name=exMode][value=r]")
        await pg.fill("#exReps", "15 opakovaní"); await pg.fill("#exSets", "2"); await pg.click("input[name=exSides][value='0']")
        await pg.fill("#exHow", "Ľahni si na chrbát.\nZdvihni boky.")
        await pg.click("#exSave"); await pg.wait_for_timeout(200)
        check("vlastný cvik uložený a v pláne (+2 série na počet)", await E(f"LS(K('cex'),[]).length===1 && EX.at(-1).name==='Mostík' && !EX.at(-1).dur && PLAN.length==={n0}+2 && EX.at(-1).say==='Ľahni si na chrbát.'"))
        await pg.click(".exon[data-id='step']"); await pg.wait_for_timeout(200)
        check("zabudovaný cvik sa dá vypnúť, dávky ostatných bez zmeny", await E(f"!EX.some(e=>e.id==='step') && PLAN.length==={n0} && EX.find(e=>e.id==='calf').dur===30 && LS(K('exoff'),[]).includes('step')"))
        await E("LSset(K('exoff'),BASE.map(e=>e.id).filter(i=>i!=='calf'));LSset(K('cex'),LS(K('cex'),[]).map(c=>({...c,on:false})));applyEx();render()"); await pg.wait_for_timeout(150)
        await pg.click(".exon[data-id='calf']"); await pg.wait_for_timeout(150)
        check("posledný zapnutý cvik sa nedá vypnúť", await E("EX.length===1 && EX[0].id==='calf' && !document.getElementById('exMsg').hidden"))
        await E("localStorage.removeItem(K('exoff'));LSset(K('cex'),LS(K('cex'),[]).map(c=>({...c,on:true})));applyEx();render()"); await pg.wait_for_timeout(150)
        await pg.click(".exed"); await pg.wait_for_timeout(150)
        await pg.click("input[name=exMode][value=t]"); await pg.fill("#exDur", "40"); await pg.click("input[name=exSides][value='1']")
        png = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=="
        import base64
        await pg.set_input_files("#exPh", files=[{"name":"f.png","mimeType":"image/png","buffer":base64.b64decode(png)}]); await pg.wait_for_timeout(400)
        await pg.click("#exSave"); await pg.wait_for_timeout(400)
        c = await E("LS(K('cex'),[])[0]")
        check("úprava: na čas 40 s, každá noha, fotka v IndexedDB", c["dur"] == 40 and c["sides"] and c["photo"] and await E(f"IDB.get('{c['photo']}').then(b=>!!b)"))
        await E("cleanMedia()"); await pg.wait_for_timeout(300)
        check("fotka cviku prežije čistenie médií", await E(f"IDB.get('{c['photo']}').then(b=>!!b)"))
        await E("newTraining();T.i=PLAN.findIndex(p=>EX[p.ei].custom);go('train')"); await pg.wait_for_timeout(200)
        check("tréning zobrazí vlastný cvik s fotkou", await E("!!document.querySelector('.figbig svg.photo image') && document.querySelector('.trainc h1').textContent==='Mostík'"))
        await E("PARENT_OK=true;go('parent')"); await pg.wait_for_timeout(200)
        pg.once("dialog", lambda d: asyncio.ensure_future(d.accept()))
        await pg.click(".exdel"); await pg.wait_for_timeout(300)
        check("zmazanie cviku zmaže aj fotku", await E(f"LS(K('cex'),[]).length===0 && EX.length===5 && IDB.get('{c['photo']}').then(b=>!b)"))
        await E("['hist','sessions','meas','pin','pinfail','draft','run','lastbk'].forEach(k=>localStorage.removeItem('achilles-test-'+k))")
        await b.close()
    srv.shutdown()
    print("OK" if not errs else "CHYBY: " + "; ".join(errs))
    sys.exit(1 if errs else 0)

asyncio.run(main())
