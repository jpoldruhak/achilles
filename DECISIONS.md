# DECISIONS

| Dátum | Rozhodnutie | Dôvod |
|---|---|---|
| 2026-11-03 | PWA v 1 súbore, vanilla JS, bez frameworku a servera | osobný nástroj na mobil, offline, Janov štandard |
| 2026-11-03 | Skríning s 3 výsledkami (zelená/oranžová/červená), nie diagnóza | appka nevie diagnostikovať; varovné znaky → najprv lekár |
| 2026-11-03 | Cieľový vek 11 r.: športový vzhľad, prahy dospievajúcich, otázky na rast, Severovu chorobu, klenbu | pôvodná verzia bola pre malé dieťa |
| 2026-11-03 | Hlas cez TTS telefónu (Web Speech), nie nahrávky | Jan si nastaví slovenský hlas v telefóne; bez služieb tretích strán |
| 2026-11-03 | Maskot Johnny Papaya = originálny dizajn | Johnny Bravo je chránená postava Cartoon Network |
| 2026-11-03 | Odmeny v eurách, max 1 000 €, polovica viazaná na reálne zlepšenie v cm | dochádzka sa dá predstierať, zlepšenie nie |
| 2026-11-03 | Zlepšenie po 0,5 cm, potvrdené 2 meraniami, 3 merania/nohu (medián), normy podľa výšky | chyba merania ±0,63–0,70 cm, MDC ~1,8 cm; bez toho by šum vyplácal odmeny (simulácia: 43 % šanca na +1 cm za pol roka) |
| 2026-11-03 | Kontrolné video + pauza mimo appky + PIN | overenie, že syn naozaj cvičí; gyroskop/senzory odložené |
| 2026-11-04 | Viac tréningov denne povolených, limit do XP 2 (nastaviteľné 1–3) | Jan chce; strečing 2× denne má zmysel, viac nie |
| 2026-11-04 | Opakovaná odmena 1 € za celý tréning (max 100×), jednorazové odznaky znížené na 150 € | odmena za každý tréning pri zachovaní súčtu 1 000 € a minima 1 € |
| 2026-11-04 | Náhodné fotky z prednej kamery, syn o nich vie | Jan chce overenie; transparentnosť voči dieťaťu |
| 2026-11-04 | Rodičovská zóna celá za PIN, synov prehľad len na čítanie | dieťa nesmie meniť peniaze ani pravidlá |
| 2026-11-04 | Service worker network-first pre index.html + auto-reload | stará verzia v telefóne sa neaktualizovala |
| 2026-11-05 | Hosting GitHub Pages (jpoldruhak/achilles) namiesto localhost cez adb | adb cez Wi-Fi na Poco F5 nespoľahlivé; Pages = automatické aktualizácie |
| 2026-12-12 | Zdroj v `src/`, zostavenie `tools/build.py`, test `tools/smoke_test.py` | presun do Claude Code; build je reprodukovateľný (overené byte-po-byte s nasadenou verziou) |
| 2026-12-12 | Správa pre lekára cez `window.print()` → Uložiť ako PDF, nie PDF knižnica | offline, 0 kB navyše, text v PDF ostane vyhľadateľný; dáta neopúšťajú telefón, kým ich Jan sám nepošle |
| 2026-12-12 | Preskočená séria (zostáva > 20 % času) sa neráta | inak sa dal „celý tréning“ (+50 XP, +1 €) získať preklikaním za pár sekúnd |
| 2026-12-12 | Limit uložených tréningov 400 → 5 000, skríningov 30 → 200 | XP, odznaky a odmeny sa rátajú z celej histórie; orezanie by po ~200 dňoch znížilo zarobené pod vyplatené a posunulo východisko |
| 2026-12-12 | Zlepšenie: 1 hodnota na deň; termín merania od najnovšieho záznamu | 2 záznamy z jedného dňa nie sú 2 nezávislé potvrdenia (chyba merania ±0,6 cm) |
| 2026-12-12 | Stagnácia a opakovaná bolesť = upozornenie rodičovi, nie automatická zmena tréningu | dávkovanie mení len Jan po porade s lekárom |
| 2026-12-12 | Siroty médií (fotky/videá bez čakajúceho tréningu) sa mažú pri štarte | fotky dieťaťa nesmú zostať v telefóne po zrušenom alebo prerušenom tréningu |
| 2026-12-13 | Zdroj rozdelený na moduly, ktoré build spojí do 1 `<script>` (bez ES modulov a bundlera) | kód sa dá čítať po častiach, nasadenie ostáva 1 HTML súbor; spoločný globálny priestor = žiadna zmena správania (overené zhodou výstupu) |
| 2026-12-13 | Písma ako súbory v cache SW namiesto base64 | index.html 331 → 157 kB; network-first s limitom 2,5 s na mobilnom pripojení častejšie stihne novú verziu |
| 2026-12-13 | Rozpracovaný tréning sa ukladá priebežne | Xiaomi zabíja appky v pozadí; strata 10 minút cvičenia demotivuje |
| 2026-12-13 | Obnova stránky po aktualizácii len na prehľade | aktualizácia sa kontroluje pri každom návrate do appky – uprostred tréningu by ho zmazala |
| 2026-12-13 | Inštalácia ostáva PWA (tlačidlo v appke, snímky v manifeste, návod s QR), nie APK | APK (TWA) potrebuje Android SDK, podpisový kľúč a `assetlinks.json`; PWA z Chrome sa inštaluje rovnako ako appka a aktualizuje sa sama |
| 2026-12-13 | Automatizácia skríningu telefónom ako sklonomerom (akcelerometer), nie kamerou s AI | sklonomer na holeni je overená metóda (weight-bearing lunge), funguje offline bez modelov a bez snímania dieťaťa; kamera by potrebovala MB modelov a fotky |
| 2026-12-13 | Pri koleno k stene rozhodujú cm, uhol telefónom je kontrola | odmeny a história stoja na cm; prepočet uhol → cm závisí od odhadu rozmerov tela |
| 2026-12-13 | Tréning na 1 obrazovku: časovač v rohu ilustrácie, postup zbalený, Johnny skrytý | syn cvičí s telefónom opretým o stenu – skrolovanie počas výdrže nie je možné |
| 2026-12-13 | Ilustrácie ako plochá postava (SVG, končatiny s objemom, oblečenie), nie fotky | realistickejšie než paličkové postavy, 0 kB navyše, offline, farba zvýrazní pracujúci sval |
| 2026-12-13 | Lýtkové cviky „čelom k stene“, chôdza po pätách = posilnenie predkolenia | presný popis polohy (dlane na stene, noha vzadu); chôdza po pätách precvičuje predný sval holene, nie lýtko. Dávky bez zmeny |
| 2026-12-13 | Editor cvikov: vlastné cviky sa pridávajú, zabudované sa dajú len vypnúť | dávky zabudovaných cvikov mení len Jan po porade s lekárom – editor slúži na zadanie predpisu fyzioterapeuta, nie na ladenie dávok |
| 2026-12-13 | Fotka vlastného cviku v IndexedDB, nie v zálohe | údaje o dieťati ostávajú v telefóne; záloha JSON by s fotkami narástla na MB |
