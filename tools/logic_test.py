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
        await pg.evaluate("""['draft','hist','sessions','meas','pin','pinfail','paid'].forEach(k=>localStorage.removeItem('achilles-test-'+k));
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
        await E("clearInterval(tick);T.run=false;hush();go('home')")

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

        # 7. rodičovská zóna sa vykreslí s upozorneniami a históriou
        await E("PARENT_OK=true;go('parent')"); await pg.wait_for_timeout(300)
        check("rodičovská zóna: história tréningov", await E("document.body.textContent.includes('Posledné tréningy')"))
        check("súčet odmien 1000 €", await E("MAX_EUR===1000"))
        await E("LSset(K('paid'),{'cm0.5':today()})")
        check("vyplatená odmena za cm nezmizne", await E("earned({...ctx(),gain:0}).some(x=>x.id==='cm0.5')"))
        await E("localStorage.removeItem(K('paid'))")
        await E("['hist','sessions','meas','pin','pinfail','draft'].forEach(k=>localStorage.removeItem('achilles-test-'+k))")
        await b.close()
    srv.shutdown()
    print("OK" if not errs else "CHYBY: " + "; ".join(errs))
    sys.exit(1 if errs else 0)

asyncio.run(main())
