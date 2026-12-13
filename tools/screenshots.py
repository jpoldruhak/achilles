#!/usr/bin/env python3
"""Snímky obrazovky pre manifest (rozšírené inštalačné okno Chrome) z testovacích dát – žiadne reálne údaje.

Spustenie:  python tools/screenshots.py   (po python tools/build.py)  -> src/screenshots/*.png, potom znova build
"""
import asyncio, pathlib
from smoke_test import serve, PORT, ROOT
from playwright.async_api import async_playwright

OUT = ROOT / "src" / "screenshots"
HIDE = "#testbar{display:none!important} .jbub{display:none!important}"

async def main():
    OUT.mkdir(exist_ok=True); srv = serve()
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, color_scheme="dark")
        pg = await ctx.new_page()
        await pg.goto(f"http://localhost:{PORT}/#test"); await pg.wait_for_timeout(500)
        E = pg.evaluate
        await E("""['draft','hist','sessions','meas','run','paid'].forEach(k=>localStorage.removeItem('achilles-test-'+k));
          localStorage.setItem('achilles-test-introSeen','true'); localStorage.setItem('achilles-test-height','146')""")
        await pg.reload(); await pg.wait_for_timeout(400)
        await pg.add_style_tag(content=HIDE)
        # východisko pred 5 týždňami, tréningy a merania so zlepšením
        await E("""A={...SAMPLE};save();store();
          const D=n=>{const x=new Date();x.setDate(x.getDate()-n);return isoD(x)};
          const h=hist(); h[0].d=D(35); localStorage.setItem(K('hist'),JSON.stringify(h));
          const ss=[]; for(let n=34;n>=1;n--) if(n%7!==3) ss.unshift({id:n,d:D(n),h:n%2?7:17,sets:17,of:17,pain:'pull',status:'ok'});
          LSset(K('sessions'),ss);
          LSset(K('meas'),[{d:D(0),kl:7.2,kr:8.4},{d:D(7),kl:7,kr:8.4},{d:D(14),kl:6.6,kr:8},{d:D(21),kl:6.5,kr:7.9},{d:D(28),kl:6.2,kr:7.7}]);
          J.closed=true; go('home')""")
        await pg.wait_for_timeout(500)
        await pg.screenshot(path=str(OUT / "home.png"))
        await E("newTraining();go('train')"); await pg.wait_for_timeout(300)
        await E("T.i=PLAN.findIndex(p=>EX[p.ei].dur&&p.side==='L');T.phase='work';T.left=18;T.end=Date.now()+18000;T.run=false;renderTrain()")
        await pg.wait_for_timeout(300)
        await pg.screenshot(path=str(OUT / "train.png"))
        await E("PARENT_OK=true;go('parent')"); await pg.wait_for_timeout(300)
        await E("[...document.querySelectorAll('h2')].find(h=>h.textContent.includes('Koleno')).closest('section').scrollIntoView()")
        await pg.wait_for_timeout(200)
        await pg.screenshot(path=str(OUT / "parent.png"))
        await E("['draft','hist','sessions','meas','run','paid','height'].forEach(k=>localStorage.removeItem('achilles-test-'+k))")
        await b.close()
    srv.shutdown()
    print("Snímky:", ", ".join(sorted(f.name for f in OUT.glob("*.png"))))

if __name__ == "__main__":
    asyncio.run(main())
