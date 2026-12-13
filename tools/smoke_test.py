#!/usr/bin/env python3
"""Rýchly test zostavenej appky v Chrome (Playwright) na šírke telefónu 390 px.

Spustenie:  python tools/smoke_test.py
Predpoklad: pip install playwright && playwright install chromium
Prejde testovací režim: ukážkový skríning (oranžová), celý tréning s rýchlymi časovačmi,
uloženie, schválenie v rodičovskej zóne, správa pre lekára (tools/report.png, tools/report.pdf),
písma a offline štart zo service workera. Skončí chybou pri JS chybe alebo vodorovnom posúvaní.
"""
import asyncio, functools, http.server, pathlib, sys, threading
from playwright.async_api import async_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
PORT = 8771

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass

def serve():
    h = functools.partial(Quiet, directory=str(ROOT))
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", PORT), h)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv

async def main():
    srv = serve(); errs = []
    async with async_playwright() as p:
        b = await p.chromium.launch(args=["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream"])
        ctx = await b.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True)
        await ctx.grant_permissions(["camera", "notifications"], origin=f"http://localhost:{PORT}")
        pg = await ctx.new_page()
        pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.goto(f"http://localhost:{PORT}/#test"); await pg.wait_for_timeout(800)
        await pg.evaluate("""localStorage.setItem('achilles-test-introSeen','true');
          localStorage.setItem('achilles-test-fast','1');localStorage.setItem('achilles-test-verify','"off"');""")
        await pg.reload(); await pg.wait_for_timeout(500)
        await pg.click("#parentBtn"); await pg.click("#tOrange"); await pg.wait_for_timeout(200)
        await pg.click("#home"); await pg.click("#startTrain"); await pg.click("#go")
        for _ in range(600):
            await pg.wait_for_timeout(200)
            if await pg.is_visible("#doneReps") and await pg.is_enabled("#doneReps"): await pg.click("#doneReps")
            if await pg.is_visible("#saveS"): break
        else:
            errs.append("tréning nedobehol")
        await pg.check("#tp-pull"); await pg.click("#saveS"); await pg.wait_for_timeout(300)
        await pg.click("#home"); await pg.click("#parentBtn"); await pg.wait_for_timeout(800)
        if await pg.is_visible(".apr"): await pg.click(".apr")
        # správa pre lekára: doplní ukážkové týždne a merania, otvorí, uloží PDF a zavrie
        await pg.click("#tWeek"); await pg.click("#tMeas"); await pg.click("#report"); await pg.wait_for_timeout(300)
        if not await pg.is_visible("#rpt"): errs.append("správa sa neotvorila")
        if await pg.evaluate("document.documentElement.scrollWidth > innerWidth"): errs.append("správa: vodorovné posúvanie")
        await pg.screenshot(path=str(ROOT / "tools" / "report.png"), full_page=True)
        await pg.emulate_media(media="print"); await pg.pdf(path=str(ROOT / "tools" / "report.pdf"), format="A4"); await pg.emulate_media(media="screen")
        await pg.click("#rClose"); await pg.wait_for_timeout(200)
        await pg.click("#lockBtn"); await pg.wait_for_timeout(300)
        if await pg.evaluate("document.documentElement.scrollWidth > innerWidth"): errs.append("vodorovné posúvanie")
        await pg.screenshot(path=str(ROOT / "tools" / "smoke.png"), full_page=True)
        # písma zo súborov a offline štart zo service workera
        FONTS_OK = "document.fonts.ready.then(()=>['Saira','Saira Condensed'].every(n=>[...document.fonts].some(f=>f.family.replace(/[\"']/g,'')===n&&f.status==='loaded')))"
        if not await pg.evaluate(FONTS_OK): errs.append("písma sa nenačítali")
        await pg.evaluate("navigator.serviceWorker.ready"); await pg.wait_for_timeout(500)
        await ctx.set_offline(True); await pg.reload(); await pg.wait_for_timeout(800)
        if not await pg.is_visible("#parentBtn"): errs.append("offline štart zlyhal")
        if not await pg.evaluate(FONTS_OK): errs.append("offline bez písiem")
        await ctx.set_offline(False)
        # inštalovateľnosť podľa Chrome (manifest, ikony, service worker)
        cdp = await ctx.new_cdp_session(pg)
        ie = (await cdp.send("Page.getInstallabilityErrors"))["installabilityErrors"]
        if ie: errs.append("neinštalovateľné: " + ", ".join(e["errorId"] for e in ie))
        if (await cdp.send("Page.getAppManifest")).get("errors"): errs.append("chyby v manifeste")
        await b.close()
    srv.shutdown()
    print("OK" if not errs else "CHYBY: " + "; ".join(errs))
    sys.exit(1 if errs else 0)

if __name__ == "__main__":
    asyncio.run(main())
