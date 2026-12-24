/* What's new and who is behind it. Add a new version at the top. */
(function () {
  'use strict';
  const { h } = window.W, A = window.APP;
  const LOG = [
    ['1.7.5', 'Tvoje songy v lekcích', ['Tvoje songy hrají i v malých cvičeních, stačí i krátké outro', 'Moje songy: key se odhadne sám a appka poradí, co k sobě sedí', 'Kontrola značek má lupu, na dropu blikne vlajka', 'Bez pultu stačí klávesnice, zkratky ukáže klávesa ?', 'Lekce Potmě: hudba hraje dál, zhasne jen počítadlo']],
    ['1.7.4', 'Na menší notebook', ['Na menším notebooku se všechno vejde do okna', 'Camelot wheel: vybrané pole zůstane žluté']],
    ['1.7.3', 'Bez padů', ['Nová lekce Bez padů: CUE, PLAY a jog místo hot cues, když se kolem tebe tancuje', 'Mise: drop swap bez jediného padu', 'Podržené CUE v simulátoru přehrává track, dokud ho nepustíš']],
    ['1.7.2', 'Tvůj pult na obrazovce', ['Nové pulty zkušebně: DDJ-GRV6, DDJ-FLX2 a DDJ-FLX10', 'Na obrázku je tvůj pult, ne vždycky FLX4. Vybereš ho na stránce Můj pult', 'Mixování ušima: track A i B si pustíš zvlášť, ať víš, který je který', 'První kliknutí se zvukem se už neseká', 'Trénink: pravý sloupec se vejde do okna']],
    ['1.7.1', 'Bez čekání', ['Songy a cvičné tracky jsou připravené rychleji a appka při tom nezamrzne', 'Moje songy: vlna cvičného tracku je vidět hned', 'Když hrají tvoje songy, cvičné tracky se vůbec nechystají']],
    ['1.7', 'Můj klub', ['Můj klub: lenochod a pět dalších zvířátek, která přibývají s hodností', 'Žetony za úkoly a úspěchy, za ně oblečení a vybavení klubu', 'Tři úkoly na každý den a 30 úspěchů', 'Co ti nešlo, vrátí se zítra. Co ti šlo, až za čas', 'Nedokončená lekce pokračuje, kde skončila', 'Zvuky tlačítek, odpovědí a odměn', 'Moje songy: cvičné tracky nahradíš vlastními jedním tlačítkem', 'Cvičné tracky mají anglické názvy', 'Připomínka tréninku do kalendáře']],
    ['1.6.2', 'Na webu', ['DJUOLINGO běží i na webu, bez stahování', 'Feedback jde poslat jako issue na GitHub']],
    ['1.6.1', 'Export vyzkoušený', ['Export do rekordboxu je ověřený v rekordboxu 7.3', 'Návod u exportu říká, co import udělá se starými hot cues', 'Angličtina bez zbytků češtiny']],
    ['1.6', 'Víc obsahu', ['Hudební základy: metronom, doby, takty a ťukání do rytmu', 'Stavba setu: 15 úkolů a náhodné sety', '15 nových misí a 4 nové taháky', '8 nových typů cvičení a Namíchaný trénink', '6 nových cvičných tracků', 'Vlastní songy: vyber si taháky, vypni cvičné tracky, které nahradíš', 'Kontrola songu umí začít až o 32 taktů dřív', 'Jiné pulty: 9 dalších zkušebně, ostatní se appka naučí', 'Nápověda, jak ovládat všechno jen pultem', 'Appka mluví česky i anglicky, nový uživatel začíná v angličtině', 'Freestyle zvládne celý set: navrhuje další tracky, každý jde vyměnit, a umí ho nahrát', 'Export do rekordboxu: hot cues, grid a BPM', 'Poznámky se teď jmenují Feedback', 'Legendární jako ta druhá 1.6. Rush B, ale vždycky na první dobu!']],
    ['1.5', 'Freestyle a angličtina', ['Freestyle, sám nebo s průvodcem', 'Ukázky transitionů hrají', 'Průvodce značkami u vlastních songů', 'Cues, grid a BPM z rekordboxu', 'Nastavení a angličtina']],
    ['1.4', 'Dvě ruce stačí', ['V jednu chvíli děláš nejvýš dvě věci', 'Obrázek, co dělá která ruka']],
    ['1.3', 'Postup jde s tebou', ['Přenos postupu do jiného prohlížeče nebo počítače', 'Poznámky', 'Číslo verze vpravo dole']],
    ['1.2', 'Bez myši', ['Celý trénink jde odehrát z pultu', 'Šest cvičných tracků v různých stylech']],
    ['1.1', 'Vlastní songy', ['Trénink na vlastních songách', 'Hlasitost', 'Jog se točí, jak má']],
    ['1.0', 'Začátek', ['Lekce, mise, tahák a simulátor FLX4', 'Připojení pultu přes USB']]];
  const WHO = [['Autor', 'Dominik', 'Nápad, zadání a všechna „ještě by bylo cool, kdyby“.'], ['Spoluautor', 'Claude', 'Kód, texty, tracky a lenochod.'], ['Hlavní tester', 'Kevin', 'Hraje to na opravdovém FLX4 a hned řekne, co nedává smysl.'], ['Guru', 'Jimmy', 'DJ, který Kevinovi dal hudbu na trénink.']];
  const HONOR = ['DJ Qvosty'];
  const KEY = 'dj-seen', seen = () => { try { return localStorage.getItem(KEY); } catch (e) { return window.VERSION; } };
  window.NEWS = { fresh: () => seen() !== window.VERSION };
  window.PAGES.news = () => {
    try { localStorage.setItem(KEY, window.VERSION); } catch (e) {} document.querySelector('.ver')?.classList.remove('new'); const p = h('div', 'page wide nws'), g = h('div', 'nws-g'), l = h('div', 'nws-l'), r = h('div', 'nws-r'); p.append(h('h1', '', 'Co je nového'), g); g.append(l, r); LOG.forEach(([v, t, items], i) => { const d = h('details'); d.name = 'version'; d.open = !i; const s = h('summary'); s.append(h('b', '', v), h('span', '', t)); const u = h('ul'); items.forEach(x => u.append(h('li', '', x))); d.append(s, u); l.append(d); });
    r.append(h('h2', '', 'Kdo za tím stojí')); WHO.forEach(([a, n, t]) => { const d = h('div', 'nws-w'); d.append(h('span', '', a), h('b', '', n), h('p', '', t)); r.append(d); }); r.append(h('h2', '', 'Honorable mentions')); HONOR.forEach(n => { const d = h('div', 'nws-w'), b = h('b', '', n); b.dataset.raw = 1; d.append(b); r.append(d); }); A.main.replaceChildren(p); return () => {};
  };
  document.addEventListener('DOMContentLoaded', () => { const v = document.querySelector('.ver'); if (v) { v.style.pointerEvents = 'auto'; v.style.cursor = 'pointer'; v.title = 'Co je nového'; v.classList.toggle('new', window.NEWS.fresh()); v.onclick = () => A.go('news'); } });
})();
