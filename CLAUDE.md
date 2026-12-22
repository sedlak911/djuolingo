# DJUOLINGO

Offline trenažér DnB mixování na DDJ-FLX4 pro začátečníka (Kevin). Otevírá se jako soubor `web/START.html`. Co kde je, popisuje `README.md`, plán je v `ROADMAP.md`, ohlasy v `docs/feedback.md`.

## Pravidla
- Čisté HTML, CSS a JS bez buildu. Běží z `file://`: žádné moduly, `fetch` ani internet.
- Texty česky, tykání, krátké věty, anglické DJ termíny jsou v pořádku. Full HD, čtenář má ADHD: na stránce jedna hlavní věc.
- V jednu chvíli po uživateli chtít nejvýš dva pohyby: levá ruka kanál 1 (A), pravá kanál 2 (B). Hlídá to test `pages`.
- Každý nový český text potřebuje anglický protějšek v `web/js/en.js`. Co chybí, vypíše `node tools/test/translations.mjs` a test `english`; `UI=en` u ostatních testů hlídá češtinu na obrazovce. Názvy songů a poznámky se nepřekládají (`data-raw`).
- Kód, komentáře, názvy souborů a adresy stránek anglicky. Id lekcí, taháků a úkolů, která jsou v uloženém postupu, zůstávají i česky.
- Porovnávat text s DOM nejde, v angličtině je přeložený. Použij `dataset`.
- MIDI čísla jsou z mapování Mixxx (GPL): brát jen fakta, nekopírovat kód.
- Uložený postup se nesmí ztratit. Klíče v localStorage a databázi `djuolingo` neměnit bez převodu.

## Testy
`node tools/test/run.mjs` pustí všechno, `node tools/test/run.mjs pages fs-drop u5x` jen vybrané sady nebo lekce. Chrome běží bez okna. `SHOTS=slozka` uloží snímky, `PORT=20` posune porty, když běží dva testy vedle sebe.

## Vydání
Skill `vydani`. ZIP se jmenuje `DJUOLINGO-vX.Y.zip`, ukládá se do `google-drive-exports/` a do gitu nepatří, stejně jako `build/`.
