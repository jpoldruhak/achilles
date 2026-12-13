# Achilles – pokyny pre Claude Code

Offline PWA pre 11-ročného chlapca: skríning pohyblivosti členka / skrátenej Achillovej šľachy, denný tréning s časovačom a hlasom, týždenné meranie, motivácia (XP, ranky, odznaky, eurá), rodičovská zóna za PIN.
Vlastník: Jan (jpoldruhak). Komunikácia a UI po slovensky, vecne, s číslami, bez motivačných fráz.

Podrobnosti: `SPEC.md` (čo appka robí, všetky pravidlá a čísla), `DECISIONS.md` (prečo je to tak), `PLAN.md` (čo ďalej).

## Štruktúra

```
src/index.html          ZDROJ – kostra stránky (HTML), značky <!--@FONTS-->, <!--@CSS-->, <!--@JS--> a @VER@
src/css/app.css         štýly; src/css/fonts.css = @font-face pre písma
src/js/NN-*.js          skript po moduloch, build ich spojí podľa čísla do 1 <script> (spoločný globálny priestor, bez importov):
                        01 core (dáta, skríning) · 02 player · 03 johnny · 04 reminders · 05 pin-media · 06 training-plan
                        07 figures · 08 rewards · 09 home · 10 parent · 11 report · 12 gain · 13 trainer · 14 install · 15 incline (meranie telefónom, sprievodca testom) · 16 exercises (vlastné cviky, editor) · 99 start (spustenie, musí byť posledný)
src/fonts/*.woff2       Saira + Saira Condensed (latin, latin-ext) → fonts/, cachuje service worker
src/sw.js               service worker (cache, pripomienky, periodic sync), značka @VER@
src/manifest.webmanifest, src/icon-*.png
tools/build.py          zostaví koreň repa z src/  (index.html, sw.js, fonts/, manifest, ikony, .nojekyll)
tools/smoke_test.py     Playwright test na 390 px: testovací režim, celý tréning, schválenie, správa pre lekára
tools/logic_test.py     test pravidiel cez funkcie appky (preskakovanie, PIN, merania, upozornenia, médiá, záloha)
tools/screenshots.py    snímky pre manifest z testovacích dát → src/screenshots/ (pri zmene vzhľadu spustiť a znova build)
src/icon-maskable-*.png ikony pre Android (orezanie do kruhu); INSTALL.md = návod na inštaláciu, docs/qr-install.png
index.html, sw.js, fonts/, …  ZOSTAVENÝ výstup v koreni – GitHub Pages servuje koreň vetvy main. Needitovať priamo.
```

## Postup pri zmene

1. Edituj `src/js/*.js`, `src/css/app.css`, `src/index.html` (prípadne `src/sw.js`). Nový modul = nový súbor s číslom podľa poradia.
2. `python tools/build.py` – vytvorí novú verziu (dátum-poradie, napr. `2026-12-12-1`). Verzia je v Rodičovskej zóne a mení názov cache.
3. `python tools/smoke_test.py` a `python tools/logic_test.py` – oba musia vypísať `OK`. Pri UI zmenách pozri aj `tools/smoke.png`.
4. Commit `feat: …` / `fix: …`. **Pred `git push` sa spýtaj Jana** – push = okamžité nasadenie do synovho telefónu.

Lokálny náhľad: `python -m http.server 8771` v koreni repa, otvoriť `http://localhost:8771/#test` (testovací režim so samostatnými dátami).

## Nasadenie

- GitHub Pages: `https://jpoldruhak.github.io/achilles/` z vetvy `main`, priečinok `/`.
- Telefón (Poco F5, Chrome): appka nainštalovaná cez ⋮ → Inštalovať aplikáciu. Pri otvorení s internetom si service worker stiahne novú verziu (network-first pre index.html) a stránka sa raz sama obnoví.
- Starý spôsob cez `adb reverse` + localhost:8080 je opustený (krehké Wi-Fi ladenie, iný origin = iné dáta).

## Pravidlá, ktoré nemeniť bez Jana

- Všetky dáta zostávajú v telefóne (localStorage + IndexedDB). Žiadny server ani tretia strana bez Janovho súhlasu – sú to údaje o dieťati (fotky, videá, zdravotné merania).
- Fotky a videá z kontroly sa po schválení/zamietnutí mažú. Syn o fotkách vie (upozornenie pred štartom) – nerobiť skryté snímanie.
- Súčet všetkých odmien = presne 1 000 € (overuje `MAX_EUR`). Pri zmene súm zachovať súčet a minimum 1 €.
- Maskot **Johnny Papaya** je originálna postavička (papája s čelenkou). Nepribližovať ho k Johnnymu Bravo ani inej chránenej postave.
- Zmeny dávkovania cvikov len po konzultácii s ortopédom/fyzioterapeutom (Jan rozhodne).
- Kľúče localStorage nepremenovávať – v telefóne sú reálne dáta. Pri zmene formátu napísať migráciu.

## Testovací režim

`#test` v URL alebo tlačidlo v Rodičovskej zóne. Kľúče `achilles-test-*`, IndexedDB `achilles-test`. Nástroje: ukážkový výsledok oranžová/červená, +7 dní tréningov, +2 merania, rýchle časovače (cvik 3 s, príprava 3 s), vymazanie testovacích dát.
