# Achilles

Offline aplikácia (PWA) na tréning pohyblivosti členka pre dieťa so skrátenou Achillovou šľachou.

**Aplikácia:** https://jpoldruhak.github.io/achilles/ – v Chrome na Androide ⋮ → Inštalovať aplikáciu.

Všetky dáta (skríningy, tréningy, merania, fotky) zostávajú iba v telefóne.

## Vývoj
```
python tools/build.py        # zostaví index.html, sw.js… zo src/ a zvýši verziu
python tools/smoke_test.py   # test v Chrome na 390 px (pip install playwright; playwright install chromium)
python -m http.server 8771   # náhľad: http://localhost:8771/#test
```
Viac v `CLAUDE.md`, `SPEC.md`, `PLAN.md`, `DECISIONS.md`.
