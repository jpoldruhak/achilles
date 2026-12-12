#!/usr/bin/env python3
"""Zostaví nasaditeľnú PWA z priečinka src/ do koreňa repozitára (GitHub Pages servuje koreň vetvy main).

Použitie:  python tools/build.py              -> verzia = dnešný dátum + poradové číslo (napr. 2026-12-12-1)
           python tools/build.py 2026-12-12-3  -> konkrétna verzia
Verzia sa zobrazí v Rodičovskej zóne a mení názov cache v service workeri, takže telefón po otvorení stiahne novú verziu.
"""
import datetime, pathlib, re, shutil, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / "src"

def next_version():
    today = datetime.date.today().isoformat()
    cur = re.search(r'window\.APP_VER="([^"]+)"', (ROOT / "index.html").read_text(encoding="utf-8")) if (ROOT / "index.html").exists() else None
    n = 1
    if cur and cur.group(1).startswith(today + "-"):
        n = int(cur.group(1).rsplit("-", 1)[1]) + 1
    return f"{today}-{n}"

def main():
    ver = sys.argv[1] if len(sys.argv) > 1 else next_version()
    app = (SRC / "app.html").read_text(encoding="utf-8")
    fonts = (SRC / "fonts.html").read_text(encoding="utf-8")
    assert app.count("<!--@FONTS-->") == 1 and app.count("@VER@") == 1, "chýba značka @FONTS alebo @VER v src/app.html"
    (ROOT / "index.html").write_text(app.replace("<!--@FONTS-->", fonts).replace("@VER@", ver), encoding="utf-8")
    sw = (SRC / "sw.js").read_text(encoding="utf-8")
    assert sw.count("@VER@") == 1
    (ROOT / "sw.js").write_text(sw.replace("@VER@", ver), encoding="utf-8")
    for f in ("manifest.webmanifest", "icon-192.png", "icon-512.png"):
        shutil.copy(SRC / f, ROOT / f)
    (ROOT / ".nojekyll").touch()
    print("Zostavené, verzia", ver)

if __name__ == "__main__":
    main()
