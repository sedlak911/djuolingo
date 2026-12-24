# Co je v které verzi

## Hotové
- **1.0 až 1.2**: lekce, mise, cesta v Duolingo stylu, připojení DDJ-FLX4, vlastní songy, hlasitost, oprava jogu, šest cvičných tracků, ovládání bez myši
- **1.3**: přenos postupu souborem, Poznámky, číslo verze
- **1.4**: obrázek, co dělá která ruka, v jednu chvíli nejvýš dva pohyby

## 1.5 (hotovo)
- Freestyle, sám nebo s průvodcem
- ukázky transitionů, které hrají
- průvodce značkami u vlastních songů (první doba, intro, drop, drop 2, outro)
- import cues, gridu, BPM a key z rekordboxu (XML)
- Nastavení a angličtina

## 1.6 (hotovo): víc obsahu
- nové techniky, lekce a mise, i těžší (Kevin se učí rychle)
- hudební základy hned na začátek cesty: metronom, držení tempa, doby, takty, fráze, vyťukávání do rytmu na padech
- kontrola songu: volba, o kolik taktů dřív začne (4, 8, 16, 32), klik jede celou dobu
- vlastní songy: vybrat, u kterých taháků hrají, a cvičný track vypnout, když má náhradu
- Moje songy: Poslechnout projde značky songu, vedle je Tahák
- víc cvičení na stavbu setu: různá zadání, sady tracků a cíle
- pestřejší typy cvičení, ať to není monotónní
- další cvičné tracky, volitelné balíčky k přidání
- export do rekordboxu (XML s hot cues, gridem a BPM)
- Freestyle na dlouhé sessions: návrhy dalších tracků, výměna návrhu, nahrávání setu
- jiné pulty: devět nejpoužívanějších zkušebně, ostatní se appka naučí; na obrázku zůstává FLX4 (vlastní nákresy od 1.7.2)
- nápověda, jak appku ovládat jen pultem
- angličtina jako výchozí jazyk
- changelog v appce
- autoři: autor Dominik, Claude, hlavní tester Kevin, guru Jimmy

## 1.6.1 (hotovo)
- export ověřený v rekordboxu 7.3.0, návod upřesněný: import smaže staré hot cues a u songu, který v kolekci už je, se rekordbox ptá
- angličtina bez zbytků češtiny; test hledá české texty přímo v kódu, na stránkách i v oknech po kliknutí

## 1.6.2 (hotovo)
- web na GitHub Pages: úvodní stránka, appka v prohlížeči a ZIP
- Feedback otevře nový issue na GitHubu s předvyplněným textem, kopírování a soubor zůstaly

## 1.7 (hotovo)
- celý kód anglicky, i názvy souborů a adresy stránek; staré odkazy fungují. České zůstaly jen texty v appce a id uložená v postupu
- Moje songy: tlačítko „Nahradit cvičné tracky“ ukáže, kdo koho zastoupí, a jde to vrátit
- anglické názvy cvičných tracků (Midnight, Daybreak, Basement…), složka `practice-tracks`
- Můj klub: scéna s lenochodem a pěti dalšími zvířátky, která přibývají s hodností; oblečení a vybavení za žetony
- tři denní úkoly, 30 úspěchů, deset hodností; po pauze je v klubu zhasnuto, nic získaného se neztrácí
- opakování po dnech: co nešlo, vrátí se zítra, co šlo, až za čas
- nedokončená lekce pokračuje, kde skončila
- zvuky tlačítek, odpovědí a odměn, jdou vypnout; připomínka do kalendáře

## 1.7.1 (hotovo): bez čekání
- cvičné tracky se skládají mimo stránku, takže nezamrzne, a dvojice je hotová asi za 2 s místo 4
- Moje songy: waveformy cvičných tracků jsou hotové předem (`web/js/waves.js`)
- když hrají vlastní songy, cvičné tracky se neskládají v simulátoru ani v ukázkách

## 1.7.2 (hotovo): tvůj pult na obrazovce
- DDJ-GRV6, FLX2 a FLX10 zkušebně, celkem dvanáct dalších pultů
- každý pult má svůj nákres, vybere se podle připojeného nebo ručně (`web/js/boards.js`)
- Mixování ušima: tracky A a B mají barvu a stranu a jdou pustit zvlášť
- zvuk se při prvním kliknutí neseká, Trénink se vejde do okna, Feedback má jen tři tlačítka

## 1.7.3 (hotovo): bez padů
- lekce, mise a blok v cestě: CUE, PLAY a jog místo hot cues
- podržené CUE v simulátoru přehrává, po puštění se track vrátí
- Cizí pult a klub: malá tlačítka hot cues a mechanický jog na CDJ

## 1.7.4 (hotovo): na menší notebook
- rozložení pro nízké okno (MacBook Air 13"), hlídá ho test `laptop`
- Camelot wheel: vybrané pole zůstane žluté i pod myší

## 1.7.5 (hotovo): tvoje songy v lekcích
- vlastní songy hrají i v malých cvičeních a cvičný track nahradí i song s krátkým outrem
- key se odhaduje ze zvuku (ověřeno jen na cvičných trackách), u songu i dvojice je vidět, jestli sedí BPM a key
- kontrola značek má lupu s dobami a odpočtem do dropu; Moje songy radí, které songy se k sobě hodí
- bez pultu jde všechno z klávesnice, zkratky ukáže klávesa ?
- lekce Potmě: hudba hraje dál, zhasne jen počítadlo

## DJUOLINGO mini (jen na webu, `site/mini/`)
- freestyle bez lekcí: telefon, tablet, na notebooku klávesnice
- tempo i doby se srovnají samy, jogy nejsou potřeba
- vlastní songy ze souborů, na iPhonu z aplikace Soubory; BPM, první doba a drop se najdou samy a jdou opravit
- jde přidat na plochu a běží bez internetu, návod je pod otazníkem
- průvodce, zapíná se pod otazníkem: říká, co a kdy udělat (phrase cut, echo out, filter out, drop swap, bass swap, double drop) a navrhne další track
- skutečný pult: mini ho pozná (FLX4 a dvanáct dalších), na displeji nechá jen křivky a hraje se na pultu, průvodce mluví o faderech a knobech. Android v Chromu, iPhone přes aplikaci MIDIWeb, protože Safari neumí Web MIDI. Poslech ve sluchátkách jen tam, kde zařízení pustí čtyři výstupy
- nová verze se stáhne na pozadí; spustí se sama, když nikdo nehraje, jinak při dalším otevření
- odkaz na poslání: `mini/#deck` otevře nápovědu rovnou u pultu
- web je výchozí v angličtině

## 1.8 (plán): na web a každý den
- webová verze (běží od 1.6.2): jde nainstalovat a běží offline; ZIP a spouštění z disku zůstávají
- přenos postupu z verze na disku na web (soubor `.djuo`), appka to při prvním otevření nabídne
- denní pětiminutovka podle toho, co nejde
- trénink ucha: rozjeté beaty, kolize basy, fráze

K webu ještě rozhodnout:
- název a maskot připomínají Duolingo: jestli web nechat pod tímhle jménem
- zeptat se Kevina, Jimmyho a DJ Qvostyho, jestli můžou být v autorech veřejně

## 1.9 (návrh)
- rozbor nahrávky z Freestylu: kde ujel beat a kde se praly basy
- tempo jako vlastnost stylu, příprava na 2.0

## 2.0 (plán): house, rap a pop
- house (kolem 128 BPM): dlouhé přechody, většina technik z DnB platí dál; dělat první
- rap a pop jako jedna společná cesta: krátké přechody, skoro všude vokál, sloka a refrén místo dropu, každý song jiné BPM
- nové taháky pro rap a pop: střih na první dobu, echo out, přechod přes instrumentálku, skok mezi různými BPM
- styl se vybere na začátku a jde přepnout; ovládání pultu, EQ, hot cues a Camelot jsou společné, dosavadní postup zůstane
- každý styl: vlastní cvičné tracky, taháky, mise, sety a pár lekcí o stavbě tracku
- později přechody mezi styly, třeba z house do DnB
- příprava v kódu: tempo jako vlastnost stylu. Teď je 174 napevno v `synth.js`, `songs.js`, `sim.js` a `metro.js`, rozbor songů hledá jen 160 až 184 BPM a čeká snare na 2 a 4, `save.js` bere jen 100 až 200 BPM
- pro rap a pop navíc: tempo podle songu (od 70 BPM), značky sloka a refrén

## Nápady na dál
- další styly: dubstep (140 BPM), techno
- lekce na mobilu a tabletu, i na webu (freestyle tam jde v mini, lekce zatím zavržené, pult k nim připojí málokdo): cesta, cvičení a tahák bez pultu. Rozsypané je rozložení na výšku a na mobilu, simulátor musí rozlišovat prsty (`pointerId` ve `flx4.js`), Safari na iPhonu a iPadu neumí Web MIDI
- přenos postupu QR kódem, bez songů
- výzva pro kamaráda: stejné zadání setu přes krátký kód
- opravit mapování pultů podle toho, kdo je vyzkouší
- export do rekordboxu: upozornit na hot cues, které přibyly v rekordboxu a DJUOLINGO je nezná
- vyměnit obrázky z rekordboxu: `list.jpg` a `cue-colors.jpg` ukazují skutečnou kolekci, `avalanche.jpg` cizí song. Nafotit s cvičnými tracky a upravit místa kliknutí a texty v `content.js` a `content3.js` (Najdi drop, Runaway 87 BPM)
