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
- jiné pulty: devět nejpoužívanějších zkušebně, ostatní se appka naučí; na obrázku zůstává FLX4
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

## Nápady na dál
- opravit mapování pultů podle toho, kdo je vyzkouší
- export do rekordboxu: upozornit na hot cues, které přibyly v rekordboxu a DJUOLINGO je nezná
