# SPEC – Achilles (stav k verzii 2026-12-13-3)

## Účel a používatelia
- **Syn (11 r.)**: robí skríning a denný tréning, vidí postup, ranky, odznaky a zarobené eurá.
- **Rodič (Jan)**: meria, schvaľuje tréningy (video/fotky), vypláca odmeny, nastavuje pravidlá. Všetko za 4-miestnym PIN (po 5 zlých pokusoch blokovanie 5 min, ďalej 10, 20, 40, max 60 min).
- Jedno zariadenie (synov telefón). Rodič pracuje na tom istom telefóne.

## Obrazovky (`view`)
| view | obsah |
|---|---|
| `home` | Prehľad pre syna: dnešný tréning (CTA), týždeň 5/7, dlaždice (dni v rade, tréningy, potvrdené cm), rank s kruhom, peniaze + 3 najbližšie odmeny, graf koleno k stene, odznaky, odkazy (úvod, „Čo hrozí“, Rodičovská zóna) |
| `screen` | Skríning v 7 krokoch (`STEPS`): úvod, dotazník, chôdza po pätách, drep, špička k holeni, koleno k stene, výsledok |
| `train` | Tréning na 1 obrazovku bez skrolovania (overené 360×640 až 412×915): banner strany (Ľ modrá / P purpurová / 2 obe), ilustrácia postavy (pracujúci sval pulzuje, šípka smeru pohybu, pri pravej nohe zrkadlovo) s časovačom v rohu, priebeh (hlavička „Cvik 2/4 · 3/17 · ešte 9:54“, pásik s 1 dielikom na sériu, medzera medzi cvikmi, aktuálna oranžová; pri poslednej sérii cviku „Potom: …“; odhad = zvyšok aktuálnej série + 10 s príprava a výdrž za každú ďalšiu, cvik na počet 25 s, kontrolné video 40 s), pokyn „Ako na to“ zbalený, hlas, kontrolné video/fotky. Johnny sa počas tréningu nezobrazuje. |
| `done` | „Ako to bolo?“ (ťahalo / mierne bolelo / bolelo) |
| `gain` | Výsledok: +XP, +€, nový rank, nové odznaky |
| `parent` | Rodičovská zóna (po PIN): schvaľovanie, upozornenia (bolesť, stagnácia), týždenné meranie, posledné tréningy, vyplácanie, skríning, správa pre lekára, pripomienky, pravidlá, záloha, testovací režim |

Prekryvné prvky: Johnny Papaya (dok vpravo dole s bublinou podľa kontextu), prehrávač animácií (úvod 8 scén, „Čo hrozí“ 6 scén) so slovenským TTS, hudbou a titulkami, PIN modal.

## Skríning
- Dotazník 12 otázok, testy: chôdza po pätách 20 krokov, hlboký drep 10 s, špička k holeni (vystreté/pokrčené koleno, ľavá/pravá, 4 stupne), koleno k stene (výška + 3 merania na nohu → medián).
- **Červená** (stačí 1): jednostranná chôdza po špičkách (len ak po špičkách chodí), neskorý začiatok, zhoršovanie, bolesť v pokoji/noci, vysoká klenba/skrčené prsty, slabosť (beh/skoky/schody), oneskorený vývin, rozdiel strán ≥ 2 stupne škály, rozdiel koleno k stene ≥ 3 cm. → tréning zamknutý, kým rodič nepotvrdí „lekár povolil“ (nový červený výsledok povolenie zruší).
- **Oranžová**: časté chodenie po špičkách, chôdza po pätách alebo drep nezvládnutý, vystreté koleno ≤ 90°, pokrčené < 90°, koleno k stene pod limitom.
- **Zelená**: inak; tréning voliteľný.
- **Meranie telefónom (sklonomer, akcelerometer):** uhol = sklon roviny displeja od zvislice (nezávisí od natočenia telefónu). Zmeria sám, keď je uhol 1,5 s stabilný (rozptyl ≤ 1,2°), pípne a ohlási; ďalšie meranie až po pohybe (> 6°). 3 merania → medián.
  - Špička k holeni: telefón na chodidle displejom k dlani, holeň vodorovne (vystreté koleno: noha na zemi; pokrčené: lýtka na stoličke). Stupne nad 90° → odpoveď sa vyberie sama: ≥ 10° „10° a viac“, ≥ 3° „trochu za 90°“, ≥ −2° „presne 90°“, inak „nedosiahne 90°“. Rodič ju môže zmeniť. Uložené `dfSLdeg`…
  - Koleno k stene: telefón na prednej strane holene pod kolenom = sklon holene (weight-bearing lunge). Voliteľné, rozhoduje cm (odmeny); rozdiel > 6° od odhadu z cm → upozornenie skontrolovať meranie. Uložené v `hist` a `meas` ako `al`, `ar`; v správe pre lekára „tel.“.
- Chôdza po pätách (20 s) a drep (10 s): tlačidlo „Spustiť s hlasom a časovačom“.
- Koleno k stene v skríningu: rozptyl 3 meraní > 1,5 cm → výzva zopakovať (druhé Ďalej uloží). Výsledok porovná s predchádzajúcim skríningom.
- Pásma koleno k stene podľa výšky H: obmedzené pod `9·H/175` cm, norma od `10·H/175` cm (146 cm → 7,5 / 8,3 cm).
- Odhad uhla holene: `d = 0,246H·sinθ + 0,03H·cosθ − 0,114H` (≈ 2,1° na 1 cm pri 145 cm).
- Poznámky: Severova choroba pri bolesti päty, rastový skok, typ skrátenia (gastrocnemius vs. celá šľacha). Pri bolesti päty sa vynechá cvik „Päty zo schodu“.
- Pri oranžovej/červenej sekcia + animácia „Čo hrozí, ak sa to nerieši“.

## Tréning (`EX`, poradie)
| cvik | dávka | poznámka |
|---|---|---|
| Chôdza po pätách | 2 × 20 krokov | rozcvička, tlačidlo Hotovo až po 15 s |
| Lýtko čelom k stene (zadné koleno vystreté) | 3 × 30 s / noha | hlásenie „… noha vzadu“ |
| Achilovka čelom k stene (zadné koleno pokrčené) | 3 × 30 s / noha | hlásenie „… noha vzadu“ |
| Päty zo schodu | 2 × 30 s | vynechané pri bolesti päty (`heelLoad`) |
| Drep s pätami dole | 3 × 20 s | |

- Vlastné cviky (Rodičovská zóna → Cviky): Jan pridá cvik od fyzioterapeuta – názov, poznámka, séria na čas (5–180 s, časovač) alebo na počet (tlačidlo Hotovo), 1–6 sérií, každá noha zvlášť / obe naraz, „noha vzadu“, postup (1. riadok číta hlas), ilustrácia (6 póz vrátane neutrálneho stoja) alebo vlastná fotka (zmenšená na 800 px, IndexedDB `x…`, pri pravej nohe sa nezrkadlí). Pridávajú sa za zabudované cviky. Zabudované cviky sa dajú len vypnúť, ich dávky editor nemení. Aspoň 1 cvik musí ostať zapnutý. Každá zmena zahodí rozpracovaný dnešný tréning.
- Zabudovaný plán: 19 sérií (17 bez schodu), cca 12 min. Pred každou sériou 10 s príprava, posledných 10 s cviku odpočet hlasom.
- Hlas (Web Speech API, slovenský hlas telefónu): pri prvej sérii cviku názov + inštrukcia + strana, pri ďalších len strana. Vypínateľné.
- Odchod z appky (visibilitychange) pozastaví časovač a zaráta sa do „odišiel z appky“.
- „Preskočiť“ počas cviku: séria sa zaráta len ak ostáva ≤ 20 % času (tlačidlo sa zmení na „Ďalej“), inak sa zapíše ako preskočená (`skip`) a nepočíta sa do XP ani do celého tréningu. Hodina tréningu (`h`) = čas štartu.
- Wake Lock počas tréningu. Ukončenie po ≥ polovici sérií sa uloží ako čiastočný tréning.
- Rozpracovaný tréning (`run`) sa ukladá pred každou sériou. Ak sa appka zavrie (Xiaomi zabíja appky v pozadí), prehľad a Johnny ponúknu „Pokračovať“ od tej istej série (odchod z appky +1) alebo „Uložiť“, ak bol dokončený a neuložený. Platí len v ten istý deň; „Začať odznova“ / „Zahodiť“ ho zmaže aj s médiami.

## Overovanie
- **Kontrolné video**: 1 náhodná séria s časovačom, systémová kamera (`input capture=user`), uloženie do IndexedDB. Režim: prvých 14 dní (predvolené) / vždy / vypnuté.
- **Kontrolné fotky**: 0–3 (predvolené 2) náhodné série s časovačom, predná kamera (getUserMedia) v náhodnom momente 30–70 % série, 480 px JPEG. Syn vidí upozornenie pred štartom.
- Pri zapnutom videu alebo fotkách tréning čaká na schválenie; XP/€/série sa počítajú len zo schválených. Po rozhodnutí sa médiá zmažú.
- 2 bolestivé tréningy po sebe → výzva prerušiť a ísť k ortopédovi (syn aj rodič). 3 z posledných 5 s bolesťou (mierne/bolelo) → upozornenie pre rodiča.
- Médiá neuloženého tréningu (ukončený pod polovicou) sa hneď zmažú; pri štarte appky sa zmažú všetky médiá, ktoré nepatria čakajúcemu tréningu.

## Motivácia a odmeny (spolu 1 000 €)
- **XP**: 5 za sériu, +50 za celý tréning, +5 × dni v rade (max 50) raz denne. Do XP sa počíta max `maxday` tréningov denne (1/2/3, predvolené 2).
- **Ranky (250 €)**: Rookie 0 · Starter 540 XP/3 € · Challenger 1260/7 · Contender 2160/12 · Semi-Pro 3600/18 · Pro 5400/25 · All-Star 7560/30 · Elite 10080/40 · Champion 13500/55 · Legend 18000/60.
- **Jednorazové odznaky (150 €)**: Prvý krok 1, Ranné vtáča (pred 8:00) 1, 3/7/14/30 dní v rade 2/5/10/25, 10/25/50/75/100 tréningov 3/8/15/30/50.
- **Bez skratiek (100 €)**: 1 € za každý celý schválený tréning v dennom limite, max 100×.
- **Zlepšenie koleno k stene (500 €)**: +0,5/1/1,5/2/2,5/3/3,5/4 cm = 20/30/40/60/70/80/100/100 €. Zlepšenie = priemer oboch nôh oproti 1. skríningu, platí až keď ho potvrdia 2 merania po sebe (berie sa menšia hodnota).
- Vyplácanie: rodič označí položky „Vyplatiť“ (opakované sa zoskupujú do 1 riadku).

## Týždenné meranie
- 3 merania na nohu + výška, medián. Rozptyl > 1,5 cm → výzva zopakovať. Skok > 3 cm oproti poslednému → druhé potvrdenie (po úprave hodnôt sa varovania resetujú). Na rade 7 dní po najnovšom meraní alebo skríningu.
- Do zlepšenia ide 1 hodnota na deň (týždenné meranie má prednosť pred skríningom z toho istého dňa), aby sa 2 záznamy z jedného dňa nerátali ako 2 potvrdenia.
- Stagnácia: ak oproti stavu spred ≥ 28 dní 2 posledné merania neukážu zlepšenie o 0,5 cm, rodič dostane upozornenie s dochádzkou za 28 dní (pod 20 dní → najprv pravidelnosť; inak poradiť sa s ortopédom). Dávkovanie appka sama nemení.

## Inštalácia
- PWA z GitHub Pages. Manifest: `id`, popis, kategórie, ikony `any` + `maskable` (postavička na 82 % kvôli orezaniu do kruhu), 3 snímky obrazovky (rozšírené inštalačné okno Chrome, `tools/screenshots.py` z testovacích dát), skratka „Začať tréning“ (`?a=train`, pokračuje v rozpracovanom tréningu).
- Tlačidlo „Inštalovať aplikáciu“ na prehľade (systémová výzva cez `beforeinstallprompt`, inak návod pre Chrome/Safari); v nainštalovanej appke sa skryje. Stav inštalácie v Rodičovskej zóne → Nastavenia.
- Návod pre rodiča vrátane nastavení Xiaomi a QR kódu: `INSTALL.md`.

## Správa pre lekára
- Rodičovská zóna → Skríning → „Správa pre lekára (PDF)“. Otvorí tlačovú stránku (`#rpt`, vždy svetlá) a cez systémovú tlač Chrome sa uloží ako PDF (A4). Bez knižníc, offline, nič sa neodosiela.
- Obsah: posledný skríning (výsledok, varovné znaky, obmedzenia, poznámky, všetky odpovede a merania – detail len ak uložený `draft` zodpovedá poslednému záznamu v `hist`), história skríningov, koleno k stene (graf, tabuľka cm a °, potvrdené zlepšenie), dochádzka po týždňoch (max 8, od prvého tréningu), bolesť po tréningoch, aktuálny cvičebný program.
- Počítajú sa len schválené tréningy (čakajúce a zamietnuté nie; počet zamietnutých sa uvedie).

## Pripomienky
- Čas (predvolené 17:00), voliteľne aj meranie. Systémové notifikácie cez service worker: presne v čase, kým appka žije; pri zavretej appke Periodic Background Sync (min. 3 h, rozhoduje Chrome). Najspoľahlivejšie: odkazy na opakované udalosti v Google Kalendári.
- V appke: štítok „Dnes meranie s rodičom“, Johnny.

## Dáta (všetko lokálne)
- localStorage `achilles-<kľúč>` (test: `achilles-test-<kľúč>`): `draft` (rozpracovaný skríning), `hist` (skríningy, max 200, najnovší prvý: d, level, kl, kr, hp), `sessions` (tréningy, max 5 000: id, d, h, sets, of, skip, pain, status ok/pending/rejected, vid, novid, away, photos[], photoFail, photoPlan), `meas` (d, kl, kr, raw), `paid` (id položky → dátum), `pin` ({v:2,s,i,h} PBKDF2-SHA256; starý reťazcový hash sa prevedie pri prvom správnom zadaní), `pinfail` (zlé pokusy, blokovanie), `run` (rozpracovaný tréning), `lastbk` (dátum poslednej zálohy), `cex` (vlastné cviky: id, name, tag, sets, dur|reps, sides, back, how[], pose, photo, on), `exoff` (id vypnutých zabudovaných cvikov: heelwalk, calf, achil, step, squat), `verify`, `photo`, `maxday`, `height`, `remind`, `bgsync`, `docok`, `introSeen`; mimo prefixu: `achilles-mode`, `achilles-test-fast`, `achilles-voice`.
- IndexedDB `achilles` / `achilles-test`, store `v`: videá (`v…`), kontrolné fotky (`p…`) a fotky vlastných cvikov (`x…`, čistenie médií ich nemaže). IndexedDB `achilles-sw`, store `s`: `state` a `flags` pre pripomienky v service workeri.
- Záloha: JSON export/import v Rodičovskej zóne (bez médií; vlastné cviky áno, ich fotky nie). Pred obnovou potvrdenie s počtami (záloha vs. telefón). Dátum poslednej zálohy `lastbk`; upozornenie, ak záloha nikdy nebola (pri ≥ 3 tréningoch) alebo je staršia ako 30 dní.
- Aktualizácia: nový service worker obnoví stránku hneď len na prehľade; inde (tréning, skríning, rodičovská zóna, animácia, PIN) až pri návrate na prehľad.
- Písma sú samostatné woff2 súbory v cache service workera (index.html ~157 kB namiesto ~330 kB → rýchlejšie network-first načítanie s limitom 2,5 s).
