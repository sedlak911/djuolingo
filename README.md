# DJUOLINGO

Interaktivní trénink mixování drum and bass na DDJ-FLX4. Běží v Chromu nebo Edge přímo z disku, bez serveru a bez internetu.

**Spuštění:** otevři `web/START.html`.

| Složka | Obsah |
| --- | --- |
| `web/` | celá aplikace, tohle se posílá dál |
| `web/js/content*.js` | texty lekcí, mise a cvičení (`content3.js` je cesta v Tréninku) |
| `web/js/midi.js` | propojení s FLX4 přes Web MIDI |
| `web/js/sim.js`, `flx4.js` | simulátor a nákres pultu |
| `web/js/moment.js` | obrázek, co v danou chvíli dělá která ruka |
| `web/js/demo.js` | ukázky transitionů se zvukem |
| `web/js/free.js` | Freestyle a jeho průvodce |
| `web/js/marks.js` | průvodce značkami u vlastních songů |
| `web/js/rekordbox.js` | import kolekce z rekordboxu (XML) |
| `web/js/i18n.js`, `en.js` | angličtina: slovník a překlad při vložení do stránky |
| `web/js/notes.js` | Poznámky pro zpětnou vazbu |
| `web/js/save.js` | přenos postupu a songů souborem `.djuo` |
| `web/js/hands.js` | ovládání bez myši (LOAD 1, LOAD 2, otočný knoflík) |
| `web/js/songs.js` | rozbor vlastních songů, výběr cvičných tracků |
| `web/js/synth.js` | šest cvičných tracků složených kódem |
| `tools/` | pomocné skripty |

## Skripty

Spouštěj je z kořene projektu.

- `python tools/zip.py` zabalí `web/` do `DJUOLINGO-vX.Y.zip`, verzi bere z `web/js/version.js`. Před každým odesláním ji zvyš
- `node tools/wav.js` a potom `python tools/mp3.py` znovu vyrobí cvičné MP3 (potřebuje `pip install lameenc mutagen`)
- `node tools/test/run.mjs` otestuje jog, uložení a přenos postupu, ovládání bez myši a songy (potřebuje Node 22+ a Chrome)
- `node tools/test/run.mjs u1a u4x` nechá robota projít vybrané lekce přes MIDI zprávy

Na skutečném FLX4 zatím neotestováno, jen s napodobenými MIDI zprávami.

Neoficiální fanouškovský projekt, nesouvisí s AlphaTheta ani s Duolingo. Písma Barlow a Nunito mají licenci OFL (`web/css`).
