# PLAN – ďalší vývoj

## 0. Overiť hneď po presune
- [ ] GitHub Pages zapnuté (Settings → Pages → main, /) a `https://jpoldruhak.github.io/achilles/` sa načíta
- [ ] V telefóne nainštalovaná verzia z GitHub Pages; v Rodičovskej zóne verzia `2026-11-04-4` alebo novšia
- [ ] `python tools/build.py` a `python tools/smoke_test.py` prejdú na Janovom PC (v cloude Claude Code prešli 2026-12-12; Playwright pre Python musí mať rovnakú verziu ako nainštalovaný Chromium)

## 1. Otvorené rozhodnutia pre Jana (pýtať sa)
- **Synchronizácia rodič ↔ syn**: dnes všetko len v synovom telefóne, rodič schvaľuje na jeho telefóne. Možnosti: (a) FastAPI + SQLite na `impiqvps` s prihlásením rodiča (odporúčané, zdravotné dáta ostanú na Janovom serveri); (b) ponechať 1 zariadenie.
- **Zálohy**: automatická záloha na server alebo ostať pri ručnom JSON exporte.
- **Názov**: Achilles vs. pôvodný pracovný názov Pätička.

## 2. Funkcie (poradie)
- [x] Export PDF pre ortopéda: skríning, vývoj koleno k stene v cm a °, dochádzka, bolesť po tréningoch (2026-12-12, Rodičovská zóna → Skríning → Správa pre lekára; v telefóne overiť „Uložiť ako PDF“)
- [~] Progresia dávky (2026-12-12: len upozornenie pre rodiča pri stagnácii, dávkovanie sa nemení – čaká na rozhodnutie Jana/ortopéda): ak sa koleno k stene 4–6 týždňov nezlepší o ≥ 0,5 cm, ponúknuť strečing 2× denne / upozorniť na kontrolu u lekára (nočná dlaha)
- [x] Cviky predpísané fyzioterapeutom: editor cvikov v Rodičovskej zóne (názov, séria na čas/počet, strany, postup, ilustrácia/foto); zabudované sa dajú vypnúť, nie meniť (2026-12-13)
- [x] Meranie uhla telefónom (akcelerometer): špička k holeni v stupňoch s automatickým výberom odpovede, sklon holene pri koleno k stene, automatické zachytenie pri ustálení (2026-12-13). Overiť na Poco F5 proti uhlomeru.
- [x] Bezpečnejší PIN: PBKDF2/WebCrypto namiesto jednoduchého hashu, blokovanie po 5 pokusoch (2026-12-12)
- [x] História tréningov pre rodiča: tabuľka posledných 60 (dátum, hodina, série, preskočené, odchody, bolesť, stav) (2026-12-12; kalendárové zobrazenie nie)

## 3. Technický dlh
- [x] Rozdelené na `src/index.html`, `src/css/`, `src/js/01–13-*.js`; build ich spojí do 1 súboru, výstup overený bajt po bajte (2026-12-13)
- [x] Písma ako samostatné woff2 v `fonts/`, cache v SW, overené offline v smoke teste (2026-12-13)
- [x] Záloha: potvrdenie pred obnovou, dátum poslednej zálohy, pripomienka po 30 dňoch (2026-12-13)
- [ ] Pripomienky pri zavretej appke závisia od Periodic Background Sync (Chrome rozhoduje o frekvencii, Xiaomi obmedzuje pozadie) – pri serveri (bod 1a) prejsť na Web Push

## Známe limity
- Dáta zo starej localhost:8080 inštalácie sa do GitHub Pages verzie neprenesú (iný origin). Prenos len cez JSON zálohu.
- Vymazanie údajov stránky v Chrome zmaže všetko vrátane odmien.
- PIN a pravidlá sú len na klientovi – chránia pred bežným dieťaťom, nie pred niekým s DevTools.
