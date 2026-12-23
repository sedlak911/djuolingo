# Ohlasy

| Od | Co | Stav |
|---|---|---|
| Kevin | jog se občas neotáčí | opraveno |
| Kevin | jak udělat tři věci v jednu chvíli (Drop swap) | 1.4: stačí dvě, obrázek rukou |
| autor | tracky trhají uši | šest nových, hlasitost v menu |
| autor | hands-free ovládání z pultu | LOAD 1, LOAD 2, otočný knoflík |
| autor | postup přenášet mezi verzemi | 1.3 |
| autor | nastavení, angličtina, Freestyle, rekordbox XML | 1.5 |
| autor | ukázky mají hrát a jít i na vlastních songách | 1.5 |
| autor | líbí se stavba setu, chce víc procvičování a méně monotónní cvičení | 1.6 |
| autor | changelog a autoři | 1.6 |
| autor | na začátek hudební základy a metronom | 1.6 |
| autor | kontrola songu má jít začít o víc taktů dřív | 1.6 |
| autor | u vlastních songů vybrat taháky, vypínat cvičné tracky, jen když mají náhradu | 1.6 |
| autor | „Poslechnout ukázku“ mate: Poslechnout má projít značky, odkaz se má jmenovat Tahák | 1.6 |
| autor | k autorům Honorable mentions: DJ Qvosty | 1.6 |
| autor | tlačítko Poznámky přejmenovat na Feedback | 1.6 |
| autor | Freestyle na dlouhé sessions: návrhy dalších tracků, výměna návrhu, nahrávání setu | 1.6 |
| autor | export do rekordboxu | 1.6 |
| autor | angličtina jako výchozí jazyk | 1.6 |
| autor | appka má reagovat i na jiné pulty, stačí nejpoužívanější, na obrázku zůstane FLX4 | 1.6: devět zkušebně, ostatní se naučí |
| autor | nápověda, jak appku ovládat jen pultem | 1.6 |
| autor | verze 1.6 legendární jako CS 1.6 | 1.6: vtip v Co je nového |
| autor | v anglické verzi zůstala čeština (šedý text ve Feedbacku, návod k exportu) | 1.6.1: doplněno, test čte zdrojáky i obrazovku |
| autor | web a Feedback jako odkaz na nový issue | 1.6.2 |
| autor | odměny, úspěchy, upgrady, zvuky tlačítek a věci, které přivedou hráče zpátky; další animovaná zvířátka | 1.7 |
| autor | první kliknutí se zvukem seká, některá kliknutí zní useknutě | 1.7.2 |
| autor | Trénink: pravý sloupec nejde scrollovat, připojení pultu je schované dole | 1.7.2 |
| autor | Feedback: stačí Zavřít, Na GitHub a Vymazat | 1.7.2 |
| autor | bílý rámeček po kliknutí na lenochoda | 1.7.2 |
| autor | podpora DDJ-GRV6 i s nákresem, nákresy dalších pultů | 1.7.2: GRV6, FLX2, FLX10 a nákresy všech dvanácti pultů, naostro nevyzkoušené |
| autor | Mixování ušima: není poznat, co je track B | 1.7.2: A a B mají barvu, stranu a jdou pustit zvlášť |
| Jimmy (přes autora) | v klubu mají hot cues malá tlačítka, a když tancuje s lidmi kolem, blbě se na ně trefuje | 1.7.3: lekce Bez padů, mise bez padů, podržení CUE v simulátoru |
| autor | na MacBooku Air je design rozbitý (uříznutá lišta, úzké texty, malý seznam songů) | 1.7.4: rozložení pro nízké okno, hlídá ho test `laptop` |
| autor | Camelot: vybrané pole po najetí myší zezelená | 1.7.4: zůstane žluté |
| autor | malý web na telefon: freestyle s vlastní hudbou, bez lekcí; na notebooku klávesnice, jogy nejsou potřeba | DJUOLINGO mini |
| autor | web má být výchozí v angličtině | hotovo |
| autor | mini: pod otazníkem návod, jak ho dát na plochu iPhonu, a zap/vyp režim, který říká, co dělat | průvodce a Přidat na plochu v nápovědě |
| autor | mini: po připojení pultu k telefonu jen křivky, pult se pozná sám a hraje se na něm; Kevin má jen pevné PC a na party by djoval z telefonu | pult v mini, Android i iPhone (přes MIDIWeb) |
| autor | návod, jak to nainstalovat, a ať se nainstalovaná aplikace s internetem aktualizuje | návod na webu a v nápovědě, aktualizace sama |
| autor | lekce Potmě je moc těžká; nechat hrát hudbu a schovat jen počítadlo | hotovo, vyjde v další verzi: ticho až v pozdějších lekcích, po chybách pomůže počítadlo, jde nechat na později |

## Ověřeno v rekordboxu 7.3.0 (22. 12. 2026, jeden cvičný track)
- hot cues: názvy, pořadí i časy na tisícinu, barvy skoro stejné; grid a BPM taky
- názvy v menu a nastavení odpovídají návodu
- song, který v kolekci už je: rekordbox se zeptá, po Yes smaže všechny jeho hot cues a dá tam ty z XML
- nezkoušeno: memory cues, tónina, víc songů naráz

## Neověřeno na skutečném zařízení
- podržení CUE a mise bez padů (1.7.3)
- celý Freestyle a nové ukázky na pravém FLX4
- XML z Kevinova rekordboxu (testy používají vyrobený soubor)
- DJUOLINGO mini na iPhonu a iPadu (Safari): zvuk, přidání songů ze Souborů, plocha, provoz bez internetu; rozbor BPM na opravdových songách
- pult v mini: FLX4 s Androidem (Chrome) i iPhonem (MIDIWeb), jestli zvuk jde do MASTER na pultu, sluchátka zvlášť, zpoždění zvuku, uložení songů v MIDIWeb a jestli pult po připojení sám řekne polohu faderů
- všech dvanáct dalších pultů včetně DDJ-GRV6; směr TEMPO u Hercules a Numarku je odhad, citlivost jogů u většiny taky
