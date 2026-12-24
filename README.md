# DJUOLINGO

Interaktivní trénink mixování drum and bass na DDJ-FLX4. Běží v Chromu nebo Edge přímo z disku, bez serveru a bez internetu.

**Na webu:** https://sedlak911.github.io/djuolingo/

**Na telefonu:** https://sedlak911.github.io/djuolingo/mini/, jen dva decky na freestyle, bez lekcí

**Spuštění z disku:** otevři `web/START.html`.

| Složka | Obsah |
| --- | --- |
| `web/` | celá aplikace, tohle se posílá dál |
| `web/js/content*.js` | texty lekcí, mise a cvičení (`content3.js` je cesta v Tréninku, `content4.js` a `content5.js` přidávají 1.6) |
| `web/js/exercises.js`, `bank.js` | typy cvičení a zásoba úloh, ze které se losují |
| `web/js/sets.js`, `setlab.js` | Stavba setu: pravidla, zadání a stránka |
| `web/js/metro.js` | metronom |
| `web/js/midi.js` | propojení s pultem přes Web MIDI, cizí pult překládá na ovladače FLX4 |
| `web/js/controllers.js`, `learn.js` | čísla MIDI dvanácti dalších pultů a učení neznámého pultu |
| `web/js/boards.js` | nákresy těch dvanácti pultů a výběr, který je na obrazovce |
| `web/js/helper.js` | nápověda, jak appku ovládat bez myši: pult a klávesnice |
| `web/js/sim.js`, `flx4.js` | simulátor a kreslení pultu, samotný FLX4 je ve `flx4.js` |
| `web/js/moment.js` | obrázek, co v danou chvíli dělá která ruka |
| `web/js/demo.js` | ukázky transitionů se zvukem |
| `web/js/free.js` | Freestyle, průvodce, návrhy tracků a nahrávání |
| `web/js/marks.js` | průvodce značkami u vlastních songů, lupa s dobami kolem značky |
| `web/js/rekordbox.js` | import a export kolekce rekordboxu (XML) |
| `web/js/i18n.js`, `en.js` | angličtina: slovník a překlad při vložení do stránky |
| `web/js/notes.js` | Feedback: poznámky pro zpětnou vazbu |
| `web/js/save.js` | přenos postupu a songů souborem `.djuo` |
| `web/js/hands.js` | ovládání bez myši (LOAD 1, LOAD 2, otočný knoflík) a klávesové zkratky |
| `web/js/songs.js` | rozbor vlastních songů (BPM, key, části), výběr cvičných tracků |
| `web/js/synth.js`, `tracks2.js` | dvanáct cvičných tracků složených kódem |
| `web/js/waves.js` | hotové waveformy cvičných tracků, vyrábí je `tools/waves.js` |
| `web/js/rewards.js`, `club.js` | úkoly, úspěchy, hodnosti, žetony, opakování po dnech; Můj klub |
| `web/js/animals.js`, `sloth.js` | zvířátka v klubu a lenochod |
| `web/js/sfx.js` | zvuky tlačítek, odpovědí a odměn |
| `web/js/news.js` | Co je nového a autoři |
| `web/practice-tracks/` | dvanáct cvičných MP3 k importu do rekordboxu |
| `web/README.txt` | návod pro toho, kdo ZIP dostane |
| `site/` | úvodní stránka webu, česky i anglicky, výchozí je angličtina |
| `site/mini/` | DJUOLINGO mini, freestyle pro telefon, tablet a klávesnici |
| `site/mini/engine.js` | zvuk: dva decky v jednom tempu, start čeká na dobu |
| `site/mini/analyse.js`, `library.js` | BPM a značky songů, vlastní songy v databázi `djuolingo-mini` |
| `site/mini/guide.js` | průvodce v mini: najde místo na přechod a vede krok za krokem |
| `site/mini/board.js` | skutečný pult v mini, rozpoznání a čísla zpráv bere z `web/js/midi.js` a `controllers.js` |
| `site/mini/sw.js` | mini bez internetu a jeho aktualizace, verzi do něj píše `tools/site.py` |
| `tools/` | pomocné skripty |

## Skripty

Spouštěj je z kořene projektu.

- `python tools/zip.py` zabalí `web/` do `google-drive-exports/DJUOLINGO-vX.Y.zip`, verzi bere z `web/js/version.js`. Před každým odesláním ji zvyš
- `python tools/site.py` složí web do `build/site`. Na GitHubu to po změně v `main` udělá sám `.github/workflows/pages.yml`
- `node tools/serve.mjs` pustí web místně na http://localhost:4180/, mini je na `/mini/`. Mini ze souboru neběží, cvičné tracky si bere z `web/`
- `node tools/wav.js` a potom `python tools/mp3.py` znovu vyrobí cvičné MP3 (potřebuje `pip install lameenc mutagen`)
- `node tools/waves.js` znovu vyrobí waveformy cvičných tracků (`web/js/waves.js`), pusť ho po každé změně v `synth.js` nebo `tracks2.js`
- `node tools/test/run.mjs` otestuje jog, uložení a přenos postupu, ovládání bez myši a songy (potřebuje Node 22+ a Chrome)
- `node tools/test/run.mjs mini-sync mini-songs mini-hands mini-sizes mini-web mini-guide1 mini-guide2 mini-guide3 mini-guide4 mini-deck mini-deck1 mini-deck2 mini-deck3 mini-update` otestuje mini: decky v rytmu, vlastní songy, prsty a klávesy, velikosti obrazovek, jazyk, plochu a provoz bez internetu, průvodce, pult (simulovaný) a aktualizaci
- `node tools/test/run.mjs u1a u4x` nechá robota projít vybrané lekce přes MIDI zprávy, `BOARD=grv6` před tím vybere jiný nákres pultu

- `node tools/test/translations.mjs` vypíše texty bez angličtiny

Kód je anglicky, texty v appce česky. Id lekcí, misí v taháku a klíče v úložišti zůstaly, jak byly, drží se na nich uložený postup.

Testy posílají napodobené MIDI zprávy. Ostatní pulty než FLX4 zatím nikdo nezkusil naostro. Export je ověřený v rekordboxu 7.3.0.

Neoficiální fanouškovský projekt, nesouvisí s AlphaTheta ani s Duolingo. Písma Barlow a Nunito mají licenci OFL (`web/css`).

## Licence

[PolyForm Noncommercial 1.0.0](LICENSE): appku smíš zdarma používat, upravovat a sdílet, ale ne na ní vydělávat. Licence neplatí pro písma v `web/css` (OFL) a pro snímky z rekordboxu ve `web/img`, ty patří svým autorům.
