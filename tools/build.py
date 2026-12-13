#!/usr/bin/env python3
"""Zostaví nasaditeľnú PWA z priečinka src/ do koreňa repozitára (GitHub Pages servuje koreň vetvy main).

Použitie:  python tools/build.py              -> verzia = dnešný dátum + poradové číslo (napr. 2026-12-12-1)
           python tools/build.py 2026-12-12-3  -> konkrétna verzia
Verzia sa zobrazí v Rodičovskej zóne a mení názov cache v service workeri, takže telefón po otvorení stiahne novú verziu.

Zdroj:  src/index.html   kostra stránky so značkami <!--@FONTS-->, <!--@CSS-->, <!--@JS--> a @VER@
        src/css/*.css    štýly (abecedne)                 -> vložené do <style>
        src/js/*.js      skript po moduloch (podľa čísla) -> spojené do jedného <script>, zdieľajú globálny priestor
        src/fonts/*.woff2 + src/css/fonts.css            -> fonts/ (cache v service workeri)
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

def read(p):
    return p.read_text(encoding="utf-8")

def main():
    ver = sys.argv[1] if len(sys.argv) > 1 else next_version()
    page = read(SRC / "index.html")
    for mark in ("<!--@FONTS-->", "<!--@CSS-->", "<!--@JS-->", "@VER@"):
        assert page.count(mark) == 1, f"chýba značka {mark} v src/index.html"
    css = "".join(read(p) for p in sorted((SRC / "css").glob("*.css")) if p.name != "fonts.css").rstrip("\n")
    js = "".join(read(p) for p in sorted((SRC / "js").glob("*.js"))).rstrip("\n")
    fonts = (SRC / "css" / "fonts.css")
    fonts = f"<style>{read(fonts).strip()}</style>" if fonts.exists() else read(SRC / "fonts.html")
    out = page.replace("<!--@FONTS-->", fonts).replace("<!--@CSS-->", css).replace("<!--@JS-->", js).replace("@VER@", ver)
    (ROOT / "index.html").write_text(out, encoding="utf-8")

    fdir = SRC / "fonts"
    font_files = sorted(fdir.glob("*.woff2")) if fdir.exists() else []
    if (ROOT / "fonts").exists():
        shutil.rmtree(ROOT / "fonts")
    if font_files:
        (ROOT / "fonts").mkdir()
        for f in font_files:
            shutil.copy(f, ROOT / "fonts" / f.name)
    sw = read(SRC / "sw.js")
    assert sw.count("@VER@") == 1 and sw.count("@FONTS@") <= 1
    sw = sw.replace("@VER@", ver).replace('"@FONTS@"', ",".join(f'"fonts/{f.name}"' for f in font_files) or '""')
    (ROOT / "sw.js").write_text(sw, encoding="utf-8")
    for f in ("manifest.webmanifest", "icon-192.png", "icon-512.png", "icon-maskable-192.png", "icon-maskable-512.png"):
        shutil.copy(SRC / f, ROOT / f)
    if (ROOT / "screenshots").exists():
        shutil.rmtree(ROOT / "screenshots")
    if (SRC / "screenshots").exists():
        shutil.copytree(SRC / "screenshots", ROOT / "screenshots")
    (ROOT / ".nojekyll").touch()
    kb = (ROOT / "index.html").stat().st_size // 1024
    print(f"Zostavené, verzia {ver} · index.html {kb} kB · písma {len(font_files)}")

if __name__ == "__main__":
    main()
