/* The controller as a clickable SVG. The DDJ-FLX4 is drawn here, the layouts of the others are in boards.js. Every board has the same control ids, so lessons don't care which one is on the screen. */
(function () {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const D = 608; // offset of the right deck

  // Labels of all controls: [name, what it does, what it does with SHIFT]
  const deckInfo = {
    in: ['IN', 'Začátek vlastního loopu.', 'Doladění začátku loopu'],
    out: ['OUT', 'Konec vlastního loopu. Loop se hned rozjede.', 'Doladění konce loopu'],
    beat4: ['4 BEAT / EXIT', 'Spustí loop na 4 doby. Druhý stisk ho ukončí.', 'Zapne nebo vypne aktivní loop'],
    callL: ['CUE/LOOP CALL ◄', 'Zkrátí loop na půlku. Bez loopu skočí na předchozí memory cue.', 'Smaže memory cue'],
    callR: ['CUE/LOOP CALL ►', 'Zdvojnásobí loop. Bez loopu skočí na další memory cue.', 'Uloží memory cue'],
    sync: ['BEAT SYNC', 'Srovná tempo i doby s druhým deckem. Podržením přes 1 s z tohoto decku uděláš MASTER.', 'Přepíná rozsah tempa ±6 / ±10 / ±16 / WIDE'],
    jog: ['Jog wheel', 'Boční kroužek track jemně popostrčí nebo přibrzdí. Vršek je na scratch a posouvání.', 'Rychlé přetáčení'],
    shift: ['SHIFT', 'Drž a zmáčkni něco dalšího. Spustíš funkci napsanou v rámečku pod tlačítkem.', ''],
    cue: ['CUE', 'V pauze uloží dočasný bod. Při hraní na něj skočí a zastaví.', 'Skok na začátek tracku'],
    play: ['PLAY/PAUSE', 'Spustí nebo zastaví track.', ''],
    mode1: ['HOT CUE', 'Přepne pady do režimu hot cue. Tenhle režim chceš skoro pořád.', 'Režim KEYBOARD'],
    mode2: ['PAD FX1', 'Pady spouští efekty, dokud je držíš.', 'PAD FX2'],
    mode3: ['BEAT JUMP', 'Pady skáčou o pár dob dopředu nebo dozadu.', 'BEAT LOOP'],
    mode4: ['SAMPLER', 'Pady pouští samply (houkačky a podobně).', 'KEY SHIFT'],
    tempo: ['TEMPO', 'Rychlost tracku. Pozor: dolů (+) je rychleji, nahoru (–) pomaleji.', '']
  };
  const mixInfo = {
    load1: ['LOAD (deck 1)', 'Nahraje vybraný track do levého decku.', ''],
    load2: ['LOAD (deck 2)', 'Nahraje vybraný track do pravého decku.', ''],
    browse: ['Výběr tracku', 'Otáčením listuješ v seznamu, stiskem potvrdíš.', 'Přiblížení waveformy'],
    trim: ['TRIM', 'Vstupní hlasitost kanálu. Srovnává potichu a nahlas nahrané tracky.', ''],
    hi: ['HI (výšky)', 'Činely a hi-haty. Na střed = beze změny.', ''],
    mid: ['MID (středy)', 'Melodie, vokál, snare.', ''],
    low: ['LOW (basy)', 'Kick a basa. Nejdůležitější knoflík v DnB transitionu.', ''],
    cfx: ['CFX', 'Filtr. Doleva pustí jen basy, doprava jen výšky. Na střed = vypnuto.', ''],
    ch: ['CUE (sluchátka)', 'Pustí kanál do sluchátek, i když má fader dole.', 'Vyťukání tempa'],
    fader: ['Fader kanálu', 'Hlasitost kanálu. Dole ticho, nahoře naplno.', ''],
    xf: ['Crossfader', 'Prolíná levý a pravý deck. Na dlouhé transitiony ho nech uprostřed.', ''],
    mic: ['MIC LEVEL', 'Hlasitost mikrofonu.', ''],
    smartcfx: ['SMART CFX', 'Z knoflíků CFX udělá kombinovaný efekt. Při učení nech vypnuté.', 'Výběr efektu'],
    hpmix: ['Sluchátka MIX', 'Doleva slyšíš jen CUE kanál, doprava to, co hraje ven.', ''],
    hplevel: ['Sluchátka LEVEL', 'Hlasitost sluchátek.', ''],
    smartfader: ['SMART FADER', 'Míchá za tebe: sám hýbe tempem, basy i echem. Při učení nech vypnuté.', ''],
    master: ['MASTER LEVEL', 'Celková hlasitost do beden.', ''],
    mcue: ['MASTER CUE', 'Pustí do sluchátek to, co hraje ven.', ''],
    fxch: ['BEAT FX kanál', 'Na který kanál efekt působí: 1, 2, nebo oba.', ''],
    fxsel: ['FX SELECT', 'Vybírá efekt, třeba ECHO.', 'O efekt zpět'],
    beatL: ['BEAT ◄', 'Kratší efekt.', 'AUTO tempo'],
    beatR: ['BEAT ►', 'Delší efekt.', 'TAP tempo'],
    depth: ['LEVEL/DEPTH', 'Síla efektu.', ''],
    fxon: ['BEAT FX ON/OFF', 'Zapne nebo vypne efekt.', 'RELEASE FX']
  };
  /* Labels differ between controllers: a board can rename a part (text) or describe it anew (array). What SHIFT does is known only for the FLX4. */
  function info(id, B = window.BOARD.cur()) {
    const side = id[1] === '.', m = side ? null : /^(trim|hi|mid|low|cfx|ch|fader)([12])$/.exec(id), key = side ? id.slice(2) : m ? m[1] : id, where = side ? (id[0] === 'L' ? 'levý deck' : 'pravý deck') : '';
    if (side && key.startsWith('pad')) return [`Pad ${key.slice(3)}`, `Uloží nebo spustí hot cue ${'ABCDEFGH'[key.slice(3) - 1]} (${where}).`, 'Smaže hot cue'];
    const d = (side ? deckInfo : mixInfo)[key], own = B.info && B.info[key], r = Array.isArray(own) ? own : [own || d[0], d[1], B.draw && key !== 'cue' ? '' : d[2]];
    return m ? [`${r[0]}, kanál ${m[2]}`, r[1], r[2]] : [...r];
  }

  function el(tag, a, parent, text) {
    const e = document.createElementNS(NS, tag);
    for (const k in a) e.setAttribute(k, a[k]);
    if (text != null) e.textContent = text;
    if (parent) parent.appendChild(e);
    return e;
  }

  class FLX4 {
    constructor(host, opt = {}) {
      this.opt = opt; this.parts = {}; this.vals = {}; const B = this.board = opt.board || window.BOARD.cur();
      const s = this.svg = el('svg', { viewBox: `-6 -14 941 ${B.vh}`, class: 'flx4', role: 'group', 'aria-label': 'Nákres pultu ' + B.short }); if (B.draw) s.style.aspectRatio = '941/' + B.vh;
      s.innerHTML = `<defs>
        <linearGradient id="fBody" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a4b4e"/><stop offset=".45" stop-color="#37383b"/><stop offset="1" stop-color="#2c2d2f"/></linearGradient>
        <linearGradient id="fRing" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3a3b3e"/><stop offset="1" stop-color="#101112"/></linearGradient>
        <linearGradient id="fPlate" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#48494c"/><stop offset="1" stop-color="#333437"/></linearGradient>
        <linearGradient id="fCap" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5b5c5f"/><stop offset=".5" stop-color="#1a1b1c"/><stop offset="1" stop-color="#3b3c3e"/></linearGradient>
        <linearGradient id="fMetal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8d8f92"/><stop offset=".5" stop-color="#5d5f62"/><stop offset="1" stop-color="#86888b"/></linearGradient></defs>`;
      if (B.draw) B.draw(this); else this.flx4();
      this.hl = el('g', { class: 'hl', 'pointer-events': 'none' }, s);
      host.appendChild(s); if (window.FLXMIDI && opt.midi !== false) window.FLXMIDI.view = this;
      if (opt.tip !== false) this.tips(host);
    }
    flx4() {
      const s = this.svg; el('rect', { x: 215, y: -10, width: 12, height: 14, rx: 2, fill: '#222' }, s);
      [314, 341].forEach(x => el('rect', { x, y: -9, width: 14, height: 12, rx: 2, fill: '#b9babb' }, s));
      el('rect', { x: 0, y: 0, width: 929, height: 514, rx: 16, fill: 'url(#fBody)' }, s);
      el('rect', { x: 316, y: 0, width: 297, height: 514, fill: '#29292b' }, s);
      el('path', { d: 'M316 0V514M613 0V514M390 60V446M540 60V446', stroke: '#151617', 'stroke-width': 1.2, fill: 'none' }, s);
      this.deck('L', 0); this.deck('R', D); this.mixer();
    }
    part(id, kind) {
      const g = el('g', { 'data-id': id, class: `p ${kind}`, tabindex: kind === 'deco' ? -1 : 0, role: kind === 'knob' || kind === 'fader' ? 'slider' : 'button', 'aria-label': info(id, this.board)[0] }, this.svg);
      this.parts[id] = g; return g;
    }
    lbl(x, y, t, c = 'lb') { el('text', { x, y, class: c }, this.svg, t); }
    box(x, y, t) { const w = t.length * 3.7 + 5; el('rect', { x: x - w / 2, y: y - 5.6, width: w, height: 7.6, fill: 'none', stroke: '#9b9b9b', 'stroke-width': .5, rx: 1 }, this.svg); this.lbl(x, y, t, 'lb s'); }
    knob(id, x, y, r) {
      const g = this.part(id, 'knob');
      el('path', { d: arc(x, y, r + 4, -140, 140), stroke: '#8c8c8c', 'stroke-width': .8, fill: 'none' }, g);
      el('circle', { cx: x, cy: y, r, fill: '#131415', stroke: '#47484a', 'stroke-width': 1 }, g);
      el('circle', { cx: x, cy: y, r: r * .62, fill: '#2a2b2d' }, g);
      const n = el('path', { d: `M${x} ${y - 1}V${y - r + 1}`, stroke: '#fff', 'stroke-width': 2.2, 'stroke-linecap': 'round' }, g);
      const gh = el('path', { d: `M${x} ${y - r * .4}V${y - r - 4}`, class: 'ghost' }, g); g._ghost = v => { gh.style.display = v == null ? 'none' : 'block'; if (v != null) gh.setAttribute('transform', `rotate(${v * 140} ${x} ${y})`); }; g._ghost(null);
      this.vals[id] = 0; g._set = v => { this.vals[id] = v; n.setAttribute('transform', `rotate(${v * 140} ${x} ${y})`); g.setAttribute('aria-valuenow', Math.round(v * 100)); };
      this.drag(g, id, () => this.vals[id], (v0, dx, dy) => clamp(v0 + (dx - dy) / 90, -1, 1));
      g._set(0); g._c = [x, y, r + 6];
    }
    vfader(id, x, y0, y1, w, init, bip) {
      const g = this.part(id, 'fader');
      el('rect', { x: x - w / 2 - 5, y: y0 - 10, width: w + 10, height: y1 - y0 + 20, fill: 'transparent' }, g);
      for (let i = 0; i <= 10; i++) el('path', { d: `M${x - w / 2} ${y0 + (y1 - y0) * i / 10}H${x + w / 2}`, stroke: '#77787a', 'stroke-width': i % 5 ? .6 : 1.4 }, g);
      el('rect', { x: x - 2.5, y: y0 - 4, width: 5, height: y1 - y0 + 8, fill: '#0c0c0d', rx: 2 }, g);
      const c = el('g', {}, g);
      el('rect', { x: x - w / 2 + 1, y: -8, width: w - 2, height: 16, rx: 2, fill: 'url(#fCap)', stroke: '#111' }, c); el('path', { d: `M${x - w / 2 + 1} 0H${x + w / 2 - 1}`, stroke: '#fff', 'stroke-width': 1.8 }, c);
      const toY = v => bip ? (y0 + y1) / 2 + v * (y1 - y0) / 2 : y1 - v * (y1 - y0);
      const gh = el('path', { d: `M${x - w / 2 - 4} 0H${x + w / 2 + 4}`, class: 'ghost' }, g); g._ghost = v => { gh.style.display = v == null ? 'none' : 'block'; if (v != null) gh.setAttribute('transform', `translate(0 ${toY(v)})`); }; g._ghost(null);
      g._set = v => { this.vals[id] = v; c.setAttribute('transform', `translate(0 ${toY(v)})`); g.setAttribute('aria-valuenow', Math.round(v * 100)); };
      this.drag(g, id, () => this.vals[id], (v0, dx, dy) => bip ? clamp(v0 + dy / ((y1 - y0) / 2) * (bip === 1 ? .35 : 1), -1, 1) : clamp(v0 - dy / (y1 - y0), 0, 1));
      g._set(init); g._r = [x - w / 2 - 5, y0 - 12, w + 10, y1 - y0 + 24];
    }
    round(id, x, y, r, fill, txt, tc) {
      const g = this.part(id, 'btn');
      el('circle', { cx: x, cy: y, r: r + 3, fill: '#1a1b1c', stroke: '#77787a', 'stroke-width': .8 }, g);
      el('circle', { cx: x, cy: y, r, fill, class: 'face' }, g);
      if (txt) String(txt).split('|').forEach((l, i, a) => el('text', { x, y: y + 2.4 + (i - (a.length - 1) / 2) * 6, class: r > 18 ? 'bt' : 'bt xs', fill: tc || '#ff9a3d' }, g, l));
      g._c = [x, y, r + 6]; this.press(g, id);
    }
    rect(id, x, y, w, h, txt, style = {}) {
      const g = this.part(id, 'btn');
      el('rect', { x: x - w / 2 - 2, y: y - h / 2 - 2, width: w + 4, height: h + 4, fill: 'transparent' }, g);
      el('rect', { x: x - w / 2, y: y - h / 2, width: w, height: h, rx: 1.6, class: 'face', fill: style.fill || '#141516', stroke: style.stroke || '#6d6e70', 'stroke-width': style.sw || 1 }, g);
      if (txt) { const t = el('text', { x, y: y + 2.4, class: 'bt xs', fill: style.tc || '#ff9a3d' }, g, txt), n = (w - 2) / (txt.length * 3.3); if (n < 1) t.style.fontSize = (5.8 * n).toFixed(1) + 'px'; }
      g._r = [x - w / 2 - 3, y - h / 2 - 3, w + 6, h + 6]; this.press(g, id);
    }
    jog(id, cx, cy, R, face) {
      const j = this.part(id, 'jog'), q = R / 136;
      el('circle', { cx, cy, r: R, fill: '#0d0e0f' }, j); el('circle', { cx, cy, r: 131 * q, fill: 'url(#fRing)' }, j);
      const rot = el('g', {}, j);
      for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2; el('ellipse', { cx: cx + 125 * q * Math.cos(a), cy: cy + 125 * q * Math.sin(a), rx: 9 * q, ry: 5 * q, fill: '#1b1c1d', transform: `rotate(${i / 26 * 360 + 90} ${cx + 125 * q * Math.cos(a)} ${cy + 125 * q * Math.sin(a)})` }, rot); }
      el('circle', { cx, cy, r: 115 * q, fill: face === 'metal' ? 'url(#fMetal)' : 'url(#fPlate)', stroke: '#1b1c1d', 'stroke-width': 2 }, j);
      const rot2 = el('g', {}, j);
      if (face === 'screen') { el('circle', { cx, cy, r: 45 * q, fill: '#07090b', stroke: '#5c5e61', 'stroke-width': 2 }, j); el('path', { d: `M${cx - 30 * q} ${cy}H${cx + 30 * q}`, stroke: '#4fa3ff', 'stroke-width': 9 * q, 'stroke-dasharray': '2 1.5', opacity: .55 }, j); }
      else { el('circle', { cx, cy, r: 43 * q, fill: 'none', stroke: '#c9c9c9', 'stroke-width': 5 * q, 'stroke-dasharray': '1 1.2' }, j); el('circle', { cx, cy, r: 37 * q, fill: '#3b3c3f', stroke: '#c9c9c9', 'stroke-width': 3 * q }, j); }
      el('path', { d: `M${cx} ${cy - 113 * q}V${cy - 92 * q}`, stroke: face === 'metal' ? '#111' : '#fff', 'stroke-width': 3, class: 'mark' }, rot2);
      j._rot = a => { rot.setAttribute('transform', `rotate(${a} ${cx} ${cy})`); rot2.setAttribute('transform', `rotate(${a} ${cx} ${cy})`); };
      let turn = 0; j._turn = d => { turn = (turn + d * 180 / Math.PI) % 360; j._rot(turn); };
      j._rot(0); j._c = [cx, cy, R + 2]; this.jogDrag(j, id, cx, cy);
    }
    pads(S, xs, ys, w, h = w, stroke = '#ff9a3d') {
      for (let i = 0; i < 8; i++) this.rect(`${S}.pad${i + 1}`, xs(i), ys(i), w, h, '', { stroke, sw: 1.8, fill: '#1d1e1f' });
      for (let i = 0; i < 8; i++) this.parts[`${S}.pad${i + 1}`]._t = el('text', { x: xs(i), y: ys(i) + 5, class: 'pt' }, this.parts[`${S}.pad${i + 1}`], '');
    }
    levels(at, y, n = 10, step = 8) { this.meters = at.map(x => [...Array(n)].map((_, i) => el('rect', { x: x - 2, y: y - i * step, width: 4, height: step - 2, fill: '#101112', 'data-c': i > n * .8 ? '#ff4b3e' : i > n / 2 ? '#ff9a3d' : '#a6e03a' }, this.svg))); }
    /* horizontal slider: crossfader and the TEMPO of the DDJ-REV1 */
    hfader(id, x, y, half, h = 40) {
      const g = this.part(id, 'fader'), n = h / 2; el('rect', { x: x - half - 14, y: y - n - 1, width: half * 2 + 28, height: h + 2, fill: 'transparent' }, g); el('rect', { x: x - half - 5, y: y - 2.5, width: half * 2 + 10, height: 5, rx: 2, fill: '#0c0c0d' }, g); el('path', { d: `M${x - half - 3} ${y - n + 1}V${y + n - 1}M${x + half + 3} ${y - n + 1}V${y + n - 1}`, stroke: '#8b8c8e', 'stroke-width': 1.3 }, g);
      const cap = el('g', {}, g); el('rect', { x: -8, y: y - n, width: 16, height: h, rx: 2, fill: 'url(#fCap)', stroke: '#111' }, cap); el('path', { d: `M0 ${y - n}V${y + n}`, stroke: '#fff', 'stroke-width': 1.8 }, cap);
      const gh = el('path', { d: `M0 ${y - n - 4}V${y + n + 4}`, class: 'ghost' }, g); g._ghost = v => { gh.style.display = v == null ? 'none' : 'block'; if (v != null) gh.setAttribute('transform', `translate(${x + v * half} 0)`); }; g._ghost(null);
      g._set = v => { this.vals[id] = v; cap.setAttribute('transform', `translate(${x + v * half} 0)`); g.setAttribute('aria-valuenow', Math.round(v * 100)); }; this.drag(g, id, () => this.vals[id], (v0, dx) => clamp(v0 + dx / half * (id === 'xf' ? 1 : .35), -1, 1)); g._set(0); g._r = [x - half - 15, y - n - 3, half * 2 + 30, h + 6];
    }
    chswitch(x, y) { const g = this.part('fxch', 'btn'); el('rect', { x: x - 18, y: y - 7, width: 36, height: 14, fill: '#0e0f10', stroke: '#6d6e70' }, g); const c = el('rect', { x: x - 17, y: y - 6, width: 12, height: 12, fill: '#6b6c6e', class: 'face' }, g); g._r = [x - 21, y - 10, 42, 20]; g._set = v => c.setAttribute('x', x - 17 + v * 11); this.press(g, 'fxch'); }
    /* one part from the description in boards.js */
    put(id, p, x, y, at) {
      if (p.t === 'k') { this.knob(id, x, y, p.r); if (p.l) this.lbl(x, y - p.r - 6, p.l); return; }
      if (p.t === 's') { this.lbl(x, y - 11, p.l); this.chswitch(x, y); return; }
      if (p.t === 'g') { /* BEAT FX channel as a group of buttons, a click takes the next one */
        const g = this.part(id, 'btn'), P = p.at.map(q => [at[0](q[0]), at[1](q[1]), q[2]]), F = P.map(q => { const r = el('rect', { x: q[0] - 8, y: q[1] - 5, width: 16, height: 10, rx: 1.6, fill: '#141516', stroke: '#8c8c8c', class: 'face' }, g); el('text', { x: q[0], y: q[1] + 2.2, class: 'bt xs', fill: '#fff' }, g, q[2]); return r; });
        p.dim.forEach(q => { const h = el('g', { class: 'dc' }, this.svg), x = at[0](q[0]), y = at[1](q[1]); el('rect', { x: x - 8, y: y - 5, width: 16, height: 10, rx: 1.6, fill: '#141516', stroke: '#8c8c8c' }, h); el('text', { x, y: y + 2.2, class: 'bt xs', fill: '#fff' }, h, q[2]); });
        const xs = P.map(q => q[0]), ys = P.map(q => q[1]), a = Math.min(...xs), b = Math.min(...ys); g._r = [a - 11, b - 8, Math.max(...xs) - a + 22, Math.max(...ys) - b + 16]; g._set = v => F.forEach((r, i) => r.setAttribute('fill', i === v ? '#b5651d' : '#141516')); g._set(0); this.press(g, id); return;
      }
      if (p.t === 'r') { this.round(id, x, y, p.r, p.f || '#121314', p.txt, p.c); if (p.l) this.lbl(x, y - p.r - 6, p.l); return; }
      this.rect(id, x, y, p.w, p.h, p.txt, { tc: p.c, fill: p.f, stroke: p.s }); if (p.l) this.lbl(x, y - p.h / 2 - 4.5, p.l);
    }
    deck(S, o) {
      const p = k => `${S}.${k}`;
      el('path', { d: `M${o + 43} 52H${o + 142}`, stroke: '#222', 'stroke-width': 2 }, this.svg);
      this.lbl(o + 43, 32, 'IN'); this.lbl(o + 92, 32, 'OUT'); this.lbl(o + 142, 36, '4 BEAT/EXIT'); this.lbl(o + 211, 30, 'CUE/LOOP CALL'); this.lbl(o + 278, 32, 'MASTER');
      this.round(p('in'), o + 43, 52, 12, '#ff9a3d'); this.round(p('out'), o + 92, 52, 12, '#ff9a3d');
      this.round(p('beat4'), o + 142, 52, 8, '#0f1011'); this.round(p('callL'), o + 191, 52, 7, '#0f1011', '◄', '#ddd'); this.round(p('callR'), o + 231, 52, 7, '#0f1011', '►', '#ddd');
      this.round(p('sync'), o + 278, 52, 11, '#1b1611', 'BEAT|SYNC'); this.box(o + 278, 76, 'TEMPO RANGE');
      this.jog(p('jog'), o + 160, 216, 136);
      this.lbl(o + 43, 337, 'SHIFT'); this.rect(p('shift'), o + 43, 351, 15, 15);
      this.round(p('cue'), o + 43, 403, 22, '#121314', 'CUE'); this.round(p('play'), o + 43, 457, 22, '#121314', '►/II', '#b6e34a'); this.lbl(o + 43, 491, 'PLAY/PAUSE');
      ['HOT CUE', 'PAD FX1', 'BEAT JUMP', 'SAMPLER'].forEach((t, i) => this.rect(p('mode' + (i + 1)), o + 96 + i * 43, 380, 34, 11, t, { stroke: '#ff9a3d' }));
      this.pads(S, i => o + 96 + (i % 4) * 43, i => i < 4 ? 424 : 467, 33);
      this.lbl(o + 252, 353, '–'); this.lbl(o + 252, 472, '+'); this.vfader(p('tempo'), o + 278, 350, 468, 36, 0, 1); this.lbl(o + 278, 491, 'TEMPO');
    }
    mixer() {
      this.lbl(402, 22, 'LOAD'); this.lbl(527, 22, 'LOAD');
      this.rect('load1', 402, 33, 30, 13); this.rect('load2', 527, 33, 30, 13); this.knob('browse', 465, 26, 14);
      this.lbl(354, 82, 'DDJ-FLX4', 'lb b');
      [[1, 426], [2, 503]].forEach(([n, x]) => {
        [['trim', 73, 11, 'TRIM'], ['hi', 119, 15, 'HI'], ['mid', 167, 15, 'MID'], ['low', 215, 15, 'LOW'], ['cfx', 262, 15, 'CFX']].forEach(([k, y, r, t]) => { this.knob(k + n, x, y, r); this.lbl(x, y - r - 6, t); });
        this.rect('ch' + n, x, 310, 27, 11, 'CUE', { stroke: '#ff9a3d' }); this.lbl(x, 332, n, 'lb b'); this.vfader('fader' + n, x, 350, 428, 42, 0);
      });
      this.levels([456, 474], 200);
      this.lbl(355, 146, 'MIC LEVEL'); this.knob('mic', 355, 167, 11);
      this.round('smartcfx', 355, 262, 9, '#1b1611', 'SMART|CFX'); this.lbl(355, 299, 'PHONES MIX'); this.knob('hpmix', 355, 319, 12);
      this.lbl(355, 350, 'PHONES LEVEL'); this.knob('hplevel', 355, 370, 12); this.round('smartfader', 355, 425, 9, '#1b1611', 'SMART|FADER');
      this.lbl(575, 50, 'MASTER LEVEL'); this.knob('master', 575, 73, 15); this.rect('mcue', 575, 120, 27, 11, 'CUE', { stroke: '#ff9a3d' });
      this.lbl(575, 171, 'BEAT FX', 'lb b'); this.lbl(575, 202, '1    2   1&2');
      this.chswitch(575, 215);
      this.lbl(575, 251, 'FX SELECT'); this.rect('fxsel', 575, 263, 28, 13, '▼', { tc: '#ddd' }); this.lbl(575, 299, 'BEAT'); this.rect('beatL', 560, 311, 20, 12, '◄', { tc: '#ddd' }); this.rect('beatR', 590, 311, 20, 12, '►', { tc: '#ddd' });
      this.lbl(575, 348, 'LEVEL/DEPTH'); this.knob('depth', 575, 371, 15); this.lbl(575, 405, 'ON/OFF'); this.round('fxon', 575, 426, 12, '#8a5626');
      const g = this.part('xf', 'fader'); el('rect', { x: 415, y: 460, width: 100, height: 42, fill: 'transparent' }, g); el('rect', { x: 424, y: 478, width: 82, height: 5, rx: 2, fill: '#0c0c0d' }, g); el('path', { d: 'M426 462V500M504 462V500', stroke: '#8b8c8e', 'stroke-width': 1.3 }, g);
      const cap = el('g', {}, g); el('rect', { x: -8, y: 461, width: 16, height: 40, rx: 2, fill: 'url(#fCap)', stroke: '#111' }, cap); el('path', { d: 'M0 461V501', stroke: '#fff', 'stroke-width': 1.8 }, cap);
      g._set = v => { this.vals.xf = v; cap.setAttribute('transform', `translate(${465 + v * 36} 0)`); }; this.drag(g, 'xf', () => this.vals.xf, (v0, dx) => clamp(v0 + dx / 36, -1, 1)); g._set(0); g._r = [414, 458, 102, 46];
    }
    /* the part of the picture with both channels, for the exercise with a copy of the mixer */
    crop(ids = []) { if (this.board.crop) return this.board.crop; const B = this.board, R = []; for (const q of ['trim', 'hi', 'mid', 'low', 'cfx', 'ch', 'fader']) for (const n of [1, 2]) { const id = q + n; if ((q !== 'trim' || B.rows.trim) || ids.includes(id)) R.push(id); } const box = [...new Set([...R, ...ids])].map(id => this.parts[id]).filter(Boolean).map(g => g._c ? [g._c[0] - g._c[2], g._c[1] - g._c[2] - 8, g._c[0] + g._c[2], g._c[1] + g._c[2]] : [g._r[0], g._r[1], g._r[0] + g._r[2], g._r[1] + g._r[3]]), a = Math.min(...box.map(q => q[0])) - 8, b = Math.max(-14, Math.min(...box.map(q => q[1])) - 6); return [a, b, Math.max(...box.map(q => q[2])) + 8 - a, Math.max(...box.map(q => q[3])) + 6 - b].map(Math.round); }
    scale() { return 941 / this.svg.getBoundingClientRect().width; }
    emit(type, id, v, o) { if (this.opt.on) this.opt.on(type, id, v, o); }
    press(g, id) {
      g.addEventListener('pointerdown', e => { e.preventDefault(); g.classList.add('down'); this.emit('press', id); const up = () => { g.classList.remove('down'); this.emit('release', id); removeEventListener('pointerup', up); }; addEventListener('pointerup', up); });
      this.enter(g, () => { this.emit('press', id); this.emit('release', id); });
    }
    enter(g, f) { g.addEventListener('keydown', e => { if (e.key !== 'Enter') return; e.preventDefault(); if (!e.repeat) f(); }); }
    /* arrow keys: to the nearest control in that direction, or along the given list */
    walk([dx, dy], list) {
      const at = document.activeElement && document.activeElement.closest('[data-id]'), cur = at && this.svg.contains(at) ? at : null, go = g => { if (g) g.focus({ preventScroll: true }); };
      if (list) { const L = list.filter(id => this.parts[id]), i = cur ? L.indexOf(cur.dataset.id) : -1; go(this.parts[L[i < 0 ? 0 : (i + dx + dy + L.length) % L.length]]); return; }
      if (!cur) { go(this.parts['L.play']); return; }
      const mid = g => { const r = g.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, [x, y] = mid(cur); let best, m = 1e9;
      for (const g of Object.values(this.parts)) { if (g === cur || g.getAttribute('tabindex') !== '0') continue; const p = mid(g), a = (p[0] - x) * dx + (p[1] - y) * dy, b = Math.abs((p[0] - x) * dy) + Math.abs((p[1] - y) * dx); if (a > 3 && a + b * 2.5 < m) { m = a + b * 2.5; best = g; } } go(best);
    }
    drag(g, id, get, calc) {
      g.addEventListener('pointerdown', e => {
        e.preventDefault(); const v0 = get(), x0 = e.clientX, y0 = e.clientY, k = this.scale(); let moved = false; g.classList.add('down'); this.emit('press', id);
        const mv = ev => { const dx = (ev.clientX - x0) * k, dy = (ev.clientY - y0) * k; if (Math.hypot(dx, dy) > 3) moved = true; if (moved && this.opt.live) { g._set(calc(v0, dx, dy)); this.emit('value', id, this.vals[id]); } };
        const up = () => { g.classList.remove('down'); removeEventListener('pointermove', mv); removeEventListener('pointerup', up); if (!moved) this.emit('tap', id); };
        addEventListener('pointermove', mv); addEventListener('pointerup', up);
      });
      g.addEventListener('dblclick', () => this.emit('reset', id)); this.enter(g, () => { this.emit('press', id); this.emit('tap', id); });
      g.addEventListener('wheel', e => { if (!this.opt.live) return; e.preventDefault(); const f = id.startsWith('fader'), t = id.endsWith('tempo'); const st = t ? .0083 : .08; const s = e.deltaY > 0 ? (t ? 1 : -1) : (t ? -1 : 1); g._set(clamp(get() + s * st, f ? 0 : -1, 1)); this.emit('value', id, this.vals[id]); }, { passive: false });
      g.addEventListener('keydown', e => { const s = { ArrowUp: 1, ArrowDown: -1 }[e.key]; if (!s) return; if (!this.opt.live) return; e.preventDefault(); e.stopPropagation(); const f = id.startsWith('fader'), t = id.endsWith('tempo'); g._set(clamp(get() + s * (t ? -.0083 : .1), f ? 0 : -1, 1)); this.emit('value', id, this.vals[id]); });
    }
    jogDrag(g, id, cx, cy) {
      this.enter(g, () => { this.emit('press', id); this.emit('release', id); });
      g.addEventListener('pointerdown', e => {
        e.preventDefault(); this.emit('press', id); const pt = ev => { const r = this.svg.getBoundingClientRect(), k = this.scale(); return [(ev.clientX - r.left) * k - 6 - cx, (ev.clientY - r.top) * k - 14 - cy]; };
        let a = Math.atan2(...pt(e).reverse());
        const mv = ev => { const b = Math.atan2(...pt(ev).reverse()); let d = b - a; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; a = b; this.spin(id, d); if (this.opt.live) this.emit('jog', id, d); };
        const up = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); this.emit('release', id); };
        addEventListener('pointermove', mv); addEventListener('pointerup', up);
      });
      g.addEventListener('wheel', e => { if (!this.opt.live) return; e.preventDefault(); const d = e.deltaY > 0 ? -.12 : .12; this.spin(id, d); this.emit('jog', id, d); }, { passive: false });
    }
    set(id, v) { const g = this.parts[id]; if (g && g._set) g._set(v); if (this.picked) this.picked[id] = false; }
    /* Input from the real controller. In the simulator soft takeover works like in rekordbox:
       a knob starts working once it passes the value on the screen. */
    external(type, id, v, o) {
      const g = this.parts[id]; if (!g || !this.svg.isConnected) return;
      if (type === 'press') g.classList.add('down'); if (type === 'release') g.classList.remove('down');
      if (type === 'value') {
        if (this.opt.takeover) { this.picked = this.picked || {}; this.lastP = this.lastP || {}; const cur = this.vals[id], l = this.lastP[id] ?? o.prev; this.lastP[id] = v; if (!this.picked[id]) { if (Math.abs(cur - v) < .05 || (l !== undefined && (l - cur) * (v - cur) <= 0)) this.picked[id] = true; else { if (g._ghost) g._ghost(v); return; } } if (g._ghost) g._ghost(null); }
        if (g._set) g._set(v); if (o.first && !this.opt.takeover) return;
      }
      if (type === 'jog') this.spin(id, v);
      this.emit(type, id, v, o);
    }
    /* The jog wheel on the screen always follows the hand. In the simulator it is turned by the simulator, following the track. */
    spin(id, d) { if (!this.opt.takeover) this.parts[id]._turn(d); }
    light(id, on) { const g = this.parts[id]; if (g) g.classList.toggle('on', !!on); }
    pad(id, letter, color) { const g = this.parts[id], f = g.querySelector('.face'); if (g._k === letter + color) return; g._k = letter + color; g._t.textContent = letter || ''; f.setAttribute('fill', color || '#1d1e1f'); f.setAttribute('stroke', color || '#ff9a3d'); }
    meter(ch, v) { const n = Math.round(clamp(v, 0, 1) * 10); if (this['m' + ch] === n) return; this['m' + ch] = n; this.meters[ch].forEach((r, i) => r.setAttribute('fill', i < n ? r.dataset.c : '#101112')); }
    highlight(ids = []) {
      const key = ids.join(); if (this._hk === key) return; this._hk = key; this.hl.innerHTML = ''; if (window.FLXMIDI) window.FLXMIDI.blink(ids);
      ids.forEach(id => { const g = this.parts[id]; if (!g) return; if (g._c) el('circle', { cx: g._c[0], cy: g._c[1], r: g._c[2] + 3 }, this.hl); else { const r = g._r; el('rect', { x: r[0] - 3, y: r[1] - 3, width: r[2] + 6, height: r[3] + 6, rx: 6 }, this.hl); } });
      /* two things at once: which hand takes what */
      const two = ids.map(id => /^(trim|hi|mid|low|cfx|fader)([12])$/.exec(id)); if (ids.length === 2 && two.every(Boolean) && two[0][2] !== two[1][2]) ids.forEach((id, i) => { const g = this.parts[id], l = two[i][2] === '1', c = g._c ? [g._c[0], g._c[1], g._c[2]] : [g._r[0] + g._r[2] / 2, g._r[1] + g._r[3] / 2, g._r[2] / 2], x = c[0] + (l ? -1 : 1) * (c[2] + 17); el('circle', { cx: x, cy: c[1], r: 12, class: 'hnd' }, this.hl); const t = el('text', { x, y: c[1] + 5, class: 'hndt' }, this.hl); t.textContent = l ? 'L' : 'P'; });
      this.svg.classList.toggle('dim', false);
    }
    flash(id, ok) { const g = this.parts[id]; if (!g) return; const c = ok ? 'good' : 'bad'; g.classList.add(c); setTimeout(() => g.classList.remove(c), 600); }
    tips(host) {
      const t = document.createElement('div'); t.className = 'tip'; t.hidden = true; host.appendChild(t); let timer;
      const show = g => { const i = info(g.dataset.id, this.board); t.replaceChildren(); const b = document.createElement('b'); b.textContent = i[0]; t.append(b, i[1]); if (i[2]) { const s = document.createElement('span'); s.textContent = 'SHIFT + : ' + i[2]; t.append(s); } t.hidden = false; const r = g.getBoundingClientRect(), h = host.getBoundingClientRect(); const x = clamp(r.left + r.width / 2 - h.left - 140, 0, h.width - 280); t.style.left = x + 'px'; const above = r.top - h.top > 130 || r.height > 200; t.style.top = (r.height > 200 ? r.top - h.top + 20 : above ? r.top - h.top - t.offsetHeight - 10 : r.bottom - h.top + 10) + 'px'; };
      this.svg.addEventListener('pointerover', e => { const g = e.target.closest('[data-id]'); clearTimeout(timer); if (!g) { t.hidden = true; return; } timer = setTimeout(() => show(g), this.opt.tipDelay ?? 350); });
      this.svg.addEventListener('pointerleave', () => { clearTimeout(timer); t.hidden = true; }); this.svg.addEventListener('pointerdown', () => { clearTimeout(timer); t.hidden = true; });
    }
  }
  function arc(x, y, r, a0, a1) { const p = a => [x + r * Math.sin(a * Math.PI / 180), y - r * Math.cos(a * Math.PI / 180)]; const [ax, ay] = p(a0), [bx, by] = p(a1); return `M${ax} ${ay}A${r} ${r} 0 1 1 ${bx} ${by}`; }
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  FLX4.el = el; FLX4.MIX = [1, 2].flatMap(n => ['trim', 'hi', 'mid', 'low', 'cfx', 'fader'].map(k => k + n)).concat('xf'); window.FLX4 = FLX4; window.FLX4info = info;
})();
