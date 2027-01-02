'use strict';
// Zuhause Teil 26 (17.07, docs/zuhause.md): Sterne je Welle und Truhen.
// - Jede abgewehrte Welle bringt bis zu drei Sterne, jeder hat seine eigene Bedingung: abgewehrt · am Ende steht die Mainbase noch
//   mindestens zur Hälfte · nichts zerstört (keine Mauer, kein Tor, kein Turm gefallen, kein Beet zertrampelt; was vor der Welle schon
//   Schutt war, zählt nicht). Man sammelt sie einzeln: Was eine Welle einmal gebracht hat, bleibt. Wer vor 17.07 schon Wellen geschafft
//   hat, hat für jede davon den ersten Stern.
// - Hat eine Welle zum ersten Mal alle drei, gibt es eine Sternentruhe, bei jeder fünften (mit Anführer) die große. Truhen warten im
//   Spielstand, bis man sie öffnet, und verfallen nicht. Die Tages- und die Wochentruhe (zuhause-aufgaben.js) liegen in derselben Liste.
// - Anzeige: nach der Welle eine Karte, in der die Sterne aufspringen; während der Welle drei kleine Sterne (am PC im Kasten, am Handy als
//   Schild), die gleich erlöschen, wenn etwas fällt; im Fenster „Wellen“ die Sterne je Welle und was noch fehlt.
// - Bestenliste (bestenliste.js, Reiter „Sterne“): alle Sterne zusammen und die höchste geschaffte Welle (zstRang)
// Spielstand: p.zuhause.sterne = eine Ziffer je Welle (1 abgewehrt + 2 Mainbase + 4 nichts zerstört), p.zuhause.tru = [[Art, Stufe, Welle], …]

const ZST = {
  haus: 50,                            // so viel Prozent muss die Mainbase am Ende für den zweiten Stern noch haben
  truhen: 200,                         // so viele Truhen warten höchstens; kommt eine dazu, öffnet sich die älteste von selbst
  farbe: { gold: '#ffd24a', samen: '#a6d65a', saft: '#ff9a5a', mat: '#8fd0ff', splitter: '#bfa8ff' },
  zahl: [0, 1, 1, 2, 1, 2, 2, 3],      // Sterne je Ziffer im Spielstand
  nr: 0, bilder: new Map(), summe: null, gut: null, karte: null, auf: null, uhren: []
};

// Pokal für den Weg zur Bestenliste (Fenster „Wellen“)
if (typeof ZHI !== 'undefined') {
  ZHI.pokal = zhiSvg('<path d="M13 11H5.500c0 7.500 3 12 9.500 13M35 11h7.500c0 7.500-3 12-9.500 13" fill="none" stroke="#2a1a0a" stroke-width="7" stroke-linecap="round"/><path d="M13 11H5.500c0 7.500 3 12 9.500 13M35 11h7.500c0 7.500-3 12-9.500 13" fill="none" stroke="#e8b03a" stroke-width="3.200" stroke-linecap="round"/>' +
    '<path class="o" fill="url(#miGold)" d="M20.500 27h7v9h-7z"/><path class="o" fill="url(#miGold)" d="M12 5h24v11c0 8.500-5 14-12 14s-12-5.500-12-14z"/><path class="o" fill="url(#miWood)" d="M14 35.500h20V43H14z"/><path d="M17 9v8c0 3.500 1.200 6 3 7.500" fill="none" stroke="#fff8d8" stroke-width="2.600" stroke-linecap="round" opacity=".8"/>');
}

// === Bilder ================================================================================================================
// Ein Stern aus zehn Flächen, das Licht kommt von links oben; ohne an: die leere Fassung
const zstStern = (() => {
  const P = (i) => {
    const r = i % 2 ? 12.6 : 28.5;
    const w = -Math.PI / 2 + (i * Math.PI) / 5;
    return [32 + r * Math.cos(w), 33.5 + r * Math.sin(w)];
  };
  const gold = ['#fff3b0', '#ffdf66', '#ffc933', '#eea321', '#c9760f'];
  const leer = ['#5d4a2f', '#4c3b24', '#3e2f1c', '#332615', '#271c0f'];
  const bau = (F, rand) => {
    let h = `<path d="M${Array.from({ length: 10 }, (_, i) => P(i).map((v) => v.toFixed(1)).join(' ')).join('L')}Z" fill="${F[2]}" stroke="${rand}" stroke-width="5.5" stroke-linejoin="round"/>`;
    for (let i = 0; i < 10; i++) {
      const a = P(i);
      const b = P((i + 1) % 10);
      // Richtung der Fläche: quer zur Außenkante
      const nx = b[1] - a[1];
      const ny = a[0] - b[0];
      const l = Math.hypot(nx, ny);
      const hell = (-nx * 0.55 - ny * 0.84) / l;
      h += `<path d="M32 33.5L${a[0].toFixed(1)} ${a[1].toFixed(1)}L${b[0].toFixed(1)} ${b[1].toFixed(1)}Z" fill="${F[Math.max(0, Math.min(4, Math.round(2 - hell * 2.1)))]}"/>`;
    }
    return h;
  };
  const an = bau(gold, '#4a2706') + '<path d="M29.4 13.5l-3.7 9.4-8.6 1.3" fill="none" stroke="#fffbe6" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" opacity=".9"/>';
  const aus = bau(leer, '#160d05') + '<path d="M12.5 26.5l10.5-2.2 7.2-13.3" fill="none" stroke="#120b04" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" opacity=".7"/>';
  return (da) => `<svg xmlns="http://www.w3.org/2000/svg" class="zst-s" viewBox="0 0 64 64" aria-hidden="true">${da ? an : aus}</svg>`;
})();

// Truhen: drei Bretter mit Maserung, Beschläge mit Nieten, gewölbter Deckel. zu und auf liegen übereinander, beim Öffnen klappt der
// Deckel um (zstTruheAuf)
const ZST_ART = {
  1: { name: 'Sternentruhe', holz: ['#7fa0cf', '#557bb0', '#39578a', '#22365c'], fuge: '#14203a', metall: ['#ffffff', '#d3dce6', '#94a3b4', '#56636f'], linie: '#26303b', stoff: ['#8e3346', '#5c1a2b'], licht: '#cfe6ff' },
  2: { name: 'Große Sternentruhe', holz: ['#d0695a', '#a53f38', '#772526', '#481214'], fuge: '#270808', metall: ['#fffbe0', '#ffd968', '#d99a26', '#8a560e'], linie: '#40240a', stoff: ['#4d3c92', '#2a1f58'], licht: '#ffe9a0' },
  3: { name: 'Tagestruhe', holz: ['#dca766', '#b57c41', '#865427', '#553113'], fuge: '#2c1808', metall: ['#f6eede', '#c9bda2', '#8d8068', '#574c3a'], linie: '#2c2416', stoff: ['#3a7a62', '#1e4a3a'], licht: '#fff0c0' },
  4: { name: 'Wochentruhe', holz: ['#63b59c', '#388572', '#215c4f', '#0f3831'], fuge: '#071f1a', metall: ['#fffbe0', '#ffd968', '#d99a26', '#8a560e'], linie: '#40240a', stoff: ['#8a3a78', '#571f4b'], licht: '#e4ffd8' }
};
function zstZeichen(art, x, y) {
  const g = (d) => `<g transform="translate(${x} ${y})">${d}</g>`;
  const stern = (cx, cy, k) => {
    const p = Array.from({ length: 10 }, (_, i) => { const r = (i % 2 ? 4.3 : 9.6) * k; const w = -Math.PI / 2 + (i * Math.PI) / 5; return (cx + r * Math.cos(w)).toFixed(1) + ' ' + (cy + r * Math.sin(w)).toFixed(1); });
    return `<path d="M${p.join('L')}Z" fill="#ffd23c" stroke="#4a2706" stroke-width="2" stroke-linejoin="round"/><path d="M${(cx - 1.2 * k).toFixed(1)} ${(cy - 5.6 * k).toFixed(1)}l${(-1.5 * k).toFixed(1)} ${(3.7 * k).toFixed(1)} ${(-3.3 * k).toFixed(1)} ${(0.6 * k).toFixed(1)}" fill="none" stroke="#fffbe0" stroke-width="1.5" stroke-linecap="round"/>`;
  };
  if (art === 1) return g(stern(0, 0, 1.15));
  if (art === 2) return g(stern(-9.5, 3.5, 0.72) + stern(9.5, 3.5, 0.72) + stern(0, -4.5, 1));
  if (art === 3) {
    const s = Array.from({ length: 8 }, (_, i) => { const w = (i * Math.PI) / 4 + 0.2; return `<path d="M${(8.6 * Math.cos(w)).toFixed(1)} ${(8.6 * Math.sin(w)).toFixed(1)}L${(12.8 * Math.cos(w)).toFixed(1)} ${(12.8 * Math.sin(w)).toFixed(1)}"/>`; }).join('');
    return g(`<g stroke="#4a2706" stroke-width="5" stroke-linecap="round">${s}</g><g stroke="#ffc02e" stroke-width="2.6" stroke-linecap="round">${s}</g><circle r="6.6" fill="#ffd23c" stroke="#4a2706" stroke-width="1.9"/><path d="M-3.6-2.2a4.2 4.2 0 0 1 3-2" fill="none" stroke="#fffbe0" stroke-width="1.5" stroke-linecap="round"/>`);
  }
  return g('<path d="M-11.5 7.5l-2-14 7.3 5.6L0-10l6.2 9.1 7.3-5.6-2 14z" fill="#ffd23c" stroke="#4a2706" stroke-width="2" stroke-linejoin="round"/><path d="M-10 4h20" stroke="#a8660e" stroke-width="1.8"/><circle cx="0" cy=".6" r="2" fill="#e8484a" stroke="#4a2706" stroke-width=".9"/><path d="M-10.8-3.300l1 7" stroke="#fffbe0" stroke-width="1.4" stroke-linecap="round"/>');
}
// nurZu: ohne den offenen Deckel (kleine Bilder)
function zstTruheBild(art, nurZu) {
  const A = ZST_ART[art] || ZST_ART[1];
  // Verläufe brauchen je Bild eine eigene Kennung: Steckt das erste Bild in einem verborgenen Kasten, blieben die übrigen sonst leer
  const id = `zstT${art}n${++ZST.nr}x`;
  const [h0, h1, h2, h3] = A.holz;
  const [m0, m1, m2, m3] = A.metall;
  const L = A.linie;
  const niet = (x, y, r = 2.5) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${m1}" stroke="${L}" stroke-width="1.1"/><circle cx="${x - r * 0.3}" cy="${y - r * 0.35}" r="${r * 0.36}" fill="${m0}"/>`;
  // Kasten: linke und rechte Kante laufen nach unten etwas zusammen
  const xl = (y) => 25 + ((y - 98) * 6) / 78;
  const xr = (y) => 195 - ((y - 98) * 6) / 78;
  const brett = (y0, y1, f, adern) => `<path d="M${xl(y0)} ${y0}L${xr(y0)} ${y0}L${xr(y1)} ${y1}L${xl(y1)} ${y1}Z" fill="${f}"/><path d="M${xl(y0) + 1} ${y0 + 1.7}L${xr(y0) - 1} ${y0 + 1.3}" stroke="${h0}" stroke-width="1.7" opacity=".75"/>` +
    `<g fill="none" stroke="${h3}" stroke-linecap="round" opacity=".5">${adern}</g><path d="M${xl(y1)} ${y1}L${xr(y1)} ${y1 - 0.4}" stroke="${A.fuge}" stroke-width="2.2"/>`;
  const kasten = `<path d="M25 98L195 98L189 176L31 176Z" fill="${h2}" stroke="${A.fuge}" stroke-width="5" stroke-linejoin="round"/>` +
    brett(98, 124, `url(#${id}b)`, '<path stroke-width="1.3" d="M48 107c16-2.5 27 2 42-.5M132 110c13 2.5 26-2 42 .8"/><path stroke-width=".9" d="M52 114c11 1.6 20-1.6 33 .6M138 116.5c11-1.6 18 1 30-.4"/>') +
    brett(124, 150, h1, '<path stroke-width="1.3" d="M49 132.5c10 2.6 17-3 30-.8M134 143.5c16-2.6 23 1.6 37-.6"/><path stroke-width=".9" d="M50 142c13-1.7 22 1.7 36 0M136 131c9 1.7 19-1.3 33 .3"/><ellipse cx="156" cy="137.5" rx="5.4" ry="2.7" stroke-width="1.2"/><ellipse cx="156" cy="137.5" rx="2" ry="1" stroke-width="1"/>') +
    brett(150, 176, h2, '<path stroke-width="1.3" d="M51 158c15 2 24-2.3 37 .4M133 160c14-2 25 2 37-.3"/><path stroke-width=".9" d="M53 166c12-1.4 21 1.3 31-.2M137 167c10 1.5 19-1.2 31 .2"/>') +
    `<path d="M25 98L195 98L193.7 112L26.3 112Z" fill="#000" opacity=".28"/>`;
  const ecke = (s) => {
    // s: 1 links, -1 rechts (gespiegelt)
    const X = (x) => (s > 0 ? x : 220 - x);
    return `<path d="M${X(23.5)} 98L${X(46)} 98L${X(48)} 180L${X(30)} 180Z" fill="url(#${id}${s > 0 ? 'm' : 'n'})" stroke="${L}" stroke-width="2.4" stroke-linejoin="round"/>` +
      `<path d="M${X(27.5)} 101L${X(33)} 176" stroke="${m0}" stroke-width="1.7" opacity="${s > 0 ? 0.9 : 0.35}"/>` + niet(X(36.5), 114) + niet(X(38), 138) + niet(X(39.5), 160) +
      `<path d="M${X(27)} 176L${X(50)} 176L${X(50)} 184c0 3-2 4-4 4L${X(33)} 188c-3 0-5-1-5.5-4z" fill="${m2}" stroke="${L}" stroke-width="2.4" stroke-linejoin="round"/><path d="M${X(31)} 180L${X(45)} 180" stroke="${m0}" stroke-width="1.6" opacity=".7"/>`;
  };
  const leiste = `<path d="M47 168L173 168L173 178L47 178Z" fill="${m2}" stroke="${L}" stroke-width="2.2" stroke-linejoin="round"/><path d="M49 170.3L171 170" stroke="${m0}" stroke-width="1.5" opacity=".75"/>` + [64, 87, 133, 156].map((x) => niet(x, 173.3, 2)).join('');
  // Deckel, geschlossen: gewölbt, drei Bretterbögen, drei Bänder, unten ein Randbeschlag
  const wolbung = 'M20 92L20 70C22 41 57 23 110 23C163 23 198 41 200 70L200 92Z';
  const band = (x, b) => `<path d="M${x} 18h${b}v76h-${b}z" fill="url(#${id}d)"/><path d="M${x} 18v76M${x + b} 18v76" stroke="${L}" stroke-width="2.2"/><path d="M${x + 3} 18v76" stroke="${m0}" stroke-width="1.5" opacity=".7"/>` + [42, 62, 79].map((y) => niet(x + b / 2, y)).join('');
  const zu = `<path d="${wolbung}" fill="url(#${id}h)" stroke="${A.fuge}" stroke-width="5" stroke-linejoin="round"/><g clip-path="url(#${id}k)">` +
    `<path d="M14 62C48 39 172 39 206 62M14 80C50 62 170 62 206 80" fill="none" stroke="${A.fuge}" stroke-width="2.2"/><path d="M14 64.4C48 41.4 172 41.4 206 64.4M14 82.3C50 64.3 170 64.3 206 82.3" fill="none" stroke="${h0}" stroke-width="1.3" opacity=".6"/>` +
    `<g fill="none" stroke="${h3}" stroke-linecap="round" opacity=".45"><path stroke-width="1.2" d="M58 41c13-4 22-3.5 32-5.5M134 35c13 1.5 22 3.5 31 7.5M52 61c13-5 24-4.5 36-6.5M136 54c13 1 23 3.5 34 7.5M54 78c11-4 22-4.5 34-5.5M138 73c11 1 21 2 32 5"/></g>` +
    band(28, 19) + band(173, 19) + band(97, 26) + `<path d="M34 50C58 32 84 28 108 28" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" opacity=".34"/></g>`;
  const rand = `<path d="M17 88c0-2 1-3 3-3h180c2 0 3 1 3 3v9c0 2-1 3-3 3H20c-2 0-3-1-3-3z" fill="url(#${id}r)" stroke="${L}" stroke-width="2.4" stroke-linejoin="round"/><path d="M21 88.3h178" stroke="${m0}" stroke-width="1.7" opacity=".85"/>` + [26, 60, 77, 143, 160, 194].map((x) => niet(x, 93.3, 1.9)).join('');
  const schloss = `<path d="M90 80h40v25c0 12-10 18-20 22-10-4-20-10-20-22z" fill="url(#${id}r)" stroke="${L}" stroke-width="2.8" stroke-linejoin="round"/><path d="M93.5 83.3h33" stroke="${m0}" stroke-width="1.7" opacity=".9"/><path d="M94.5 86v18.5c0 8 6.5 13 15.5 17" fill="none" stroke="${m0}" stroke-width="1.3" opacity=".55"/>` + zstZeichen(art, 110, 101.5);
  // Deckel, offen: man schaut in das gesteppte Futter; darunter die Öffnung voller Münzen
  const offen = `<path d="M33 72L20 27C34 8 76 1 110 1C144 1 186 8 200 27L187 72Z" fill="url(#${id}r)" stroke="${L}" stroke-width="3" stroke-linejoin="round"/><path d="M23.5 27.5C38 11 77 5 110 5C143 5 182 11 196.5 27.5" fill="none" stroke="${m0}" stroke-width="1.7" opacity=".8"/>` +
    `<path d="M42 72L31 32C44 17 79 11 110 11C141 11 176 17 189 32L178 72Z" fill="url(#${id}f)" stroke="${L}" stroke-width="2.2" stroke-linejoin="round"/><g clip-path="url(#${id}l)" fill="none" stroke-width="1.3"><path stroke="#000" opacity=".3" d="M20 52L62 4M44 74L106 2M82 74L148 0M120 74L182 2M158 74L204 20M200 52L158 4M176 74L114 2M138 74L72 0M100 74L38 2M62 74L16 20"/></g>` +
    [[53, 38], [91, 23], [129, 23], [167, 38], [72, 52], [110, 46], [148, 52]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2" fill="${m1}" stroke="${L}" stroke-width=".8"/>`).join('') + '<path d="M42 72L39 61L181 61L178 72Z" fill="#000" opacity=".35"/>';
  const muenze = (x, y, r, k = 0.5) => `<ellipse cx="${x}" cy="${y + 2}" rx="${r}" ry="${r * k}" fill="#a8640e" stroke="#4a2706" stroke-width="1.3"/><ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * k}" fill="#ffcf3e" stroke="#4a2706" stroke-width="1.3"/><ellipse cx="${x}" cy="${y}" rx="${r * 0.62}" ry="${r * k * 0.6}" fill="#ffe27a" stroke="#c98a1e" stroke-width=".9"/><path d="M${x - r * 0.55} ${y - r * k * 0.45}q${r * 0.3} -${r * k * 0.3} ${r * 0.7} -${r * k * 0.3}" fill="none" stroke="#fffbe0" stroke-width="1.2" stroke-linecap="round"/>`;
  const stein = (x, y, a, b) => `<path d="M${x - 9} ${y}l4.5-7h9l4.5 7-9 11z" fill="${a}" stroke="#2a1030" stroke-width="1.4" stroke-linejoin="round"/><path d="M${x - 9} ${y}h18M${x - 3.4} ${y}L${x} ${y + 10}L${x + 3.4} ${y}L${x + 1.8} ${y - 6.6}" fill="none" stroke="#2a1030" stroke-width=".8" opacity=".6"/><path d="M${x - 6} ${y - 1.7}l2.6-4h3.4" fill="none" stroke="${b}" stroke-width="1.5" stroke-linecap="round"/>`;
  const schatz = `<path d="M25 99L38 69L182 69L195 99Z" fill="#1c0f06" stroke="${L}" stroke-width="2.4" stroke-linejoin="round"/><path d="M38 99C46 80 70 72 110 71C150 72 174 80 182 99Z" fill="#b8741a"/>` +
    muenze(78, 78, 11) + muenze(104, 75, 11.5, 0.46) + muenze(139, 78, 11) + muenze(58, 86, 11) + muenze(163, 87, 11) + stein(122, 78, '#e8484a', '#ffd0c8') + muenze(90, 86, 12) + muenze(145, 89, 12) + stein(72, 88, '#4aa8e8', '#dff4ff') + muenze(49, 95, 11.5) + muenze(109, 90, 12.5) + muenze(128, 96, 12) + muenze(172, 96, 11) + stein(156, 95, '#6fcf5a', '#e6ffd8') + muenze(87, 96, 12.5);
  const V = (n, x1, y1, x2, y2, s) => `<linearGradient id="${id}${n}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${s.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;
  const defs = '<defs>' + V('b', 0, 98, 0, 124, [[0, h1], [1, h1]]) + V('h', 60, 20, 90, 96, [[0, h0], [0.45, h1], [1, h2]]) + V('m', 24, 0, 48, 0, [[0, m1], [0.5, m1], [1, m2]]) + V('n', 172, 0, 197, 0, [[0, m1], [0.55, m2], [1, m3]]) +
    V('d', 0, 20, 0, 94, [[0, m0], [0.3, m1], [1, m2]]) + V('r', 0, 84, 0, 128, [[0, m1], [0.35, m1], [1, m2]]) + V('f', 0, 11, 0, 72, [[0, A.stoff[0]], [1, A.stoff[1]]]) +
    `<clipPath id="${id}k"><path d="${wolbung}"/></clipPath><clipPath id="${id}l"><path d="M42 72L31 32C44 17 79 11 110 11C141 11 176 17 189 32L178 72Z"/></clipPath><radialGradient id="${id}g"><stop offset="0" stop-color="${A.licht}" stop-opacity=".95"/><stop offset=".4" stop-color="${A.licht}" stop-opacity=".4"/><stop offset="1" stop-color="${A.licht}" stop-opacity="0"/></radialGradient></defs>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" class="zst-truhe" viewBox="0 0 220 194" aria-hidden="true">${defs}<ellipse cx="110" cy="186" rx="94" ry="7" fill="#000" opacity=".4"/>` +
    (nurZu ? '' : `<g class="zst-o">${offen}</g><g class="zst-i"><ellipse cx="110" cy="80" rx="108" ry="62" fill="url(#${id}g)"/>${schatz}<ellipse cx="110" cy="84" rx="80" ry="26" fill="url(#${id}g)" opacity=".55"/></g>`) +
    `<g>${kasten}${leiste}${ecke(1)}${ecke(-1)}<path d="M23 97h174v7H23z" fill="url(#${id}r)" stroke="${L}" stroke-width="2.2" stroke-linejoin="round"/></g><g class="zst-d">${zu}${rand}${schloss}</g></svg>`;
}
// Dasselbe als Bilddatei für Knöpfe und kleine Anzeigen (einmal je Sorte)
function zstBild(was) {
  let u = ZST.bilder.get(was);
  if (!u) {
    const svg = was === 'an' ? zstStern(1) : was === 'aus' ? zstStern(0) : zstTruheBild(+was, true);
    u = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    ZST.bilder.set(was, u);
  }
  return u;
}
const zstTruheKlein = (art) => `<img class="zst-tb" src="${zstBild(String(art))}" alt="" draggable="false">`;
// drei kleine Sterne: 1 abgewehrt, 2 Mainbase, 4 nichts zerstört
const zstDrei = (b) => `<span class="zst-drei" aria-label="${zstZahl(b)} von 3 Sternen">${[1, 2, 4].map((q) => `<i${b & q ? ' class="an"' : ''}></i>`).join('')}</span>`;

// Knopf daheim, solange Truhen warten (Handy: Ecke unten rechts, PC: Kasten „Dein Zuhause“)
function zstPille(Z, cls) {
  const n = zstTruhen(Z);
  return `<button type="button" class="${cls}" data-zst="auf">${zstTruheKlein(Z.tru[n - 1][0])}<span>${n === 1 ? 'Truhe öffnen' : n + ' Truhen öffnen'}</span></button>`;
}

// === Zählen ================================================================================================================
const zstZahl = (b) => ZST.zahl[b & 7];
const zstBits = (Z, w) => (Z && typeof Z.sterne === 'string' && Z.sterne.charCodeAt(w - 1) - 48) || 0;
// alle Sterne zusammen (gemerkt, bis sich die Ziffern ändern)
function zstSumme(Z) {
  const t = (Z && Z.sterne) || '';
  if (!ZST.summe || ZST.summe[0] !== t) ZST.summe = [t, [...t].reduce((a, c) => a + zstZahl(+c), 0)];
  return ZST.summe[1];
}
const zstTruheGut = (t) => Array.isArray(t) && t.length === 3 && !!ZST_ART[t[0]] && Number.isInteger(t[1]) && t[1] >= 1 && t[1] <= MAX_LEVEL && Number.isInteger(t[2]) && t[2] >= 0 && t[2] <= 999;
const zstTruhen = (Z) => (Z && Array.isArray(Z.tru) ? Z.tru.length : 0);
// Die Ziffern, aufgeräumt: genau eine je geschaffter Welle, der erste Stern ist immer dabei
function zstZiffern(Z) {
  const n = Number.isInteger(Z.welle) ? Math.max(0, Math.min(998, Z.welle - 1)) : 0;
  const t = typeof Z.sterne === 'string' && /^[0-7]*$/.test(Z.sterne) ? Z.sterne : '';
  return t.slice(0, n).padEnd(n, '1').replace(/[0246]/g, (c) => String(+c + 1));
}
// Für die Bestenliste aus einem Spielstand (auch von einem anderen Platz): s0123w041 = 123 Sterne, höchste Welle 41; null: keine Sterne
function zstRang(sv) {
  const t = sv && sv.zuhause && typeof sv.zuhause === 'object' ? zstZiffern(sv.zuhause) : '';
  if (!t) return null;
  return 's' + String([...t].reduce((a, c) => a + zstZahl(+c), 0)).padStart(4, '0') + 'w' + String(t.length).padStart(3, '0');
}
function zstPruefen(Z) {
  if (Z.sterne !== ZST.gut || (Z.sterne || '').length !== Math.max(0, (Z.welle || 1) - 1)) {
    const t = zstZiffern(Z);
    if (t) Z.sterne = t;
    else delete Z.sterne;
    ZST.gut = Z.sterne;
  }
  if (Z.tru === undefined) return;
  if (!Array.isArray(Z.tru)) delete Z.tru;
  else if (Z.tru.length > ZST.truhen || !Z.tru.every(zstTruheGut)) Z.tru = Z.tru.filter(zstTruheGut).slice(-ZST.truhen);
}
{
  const _zstPruefen0 = zhDekoPruefen;
  // eslint-disable-next-line no-global-assign
  zhDekoPruefen = function (Z) {
    _zstPruefen0(Z);
    zstPruefen(Z);
  };
}
// Was vor der Welle schon Schutt war (zuEnde)
const zstSchutt = (Z) => new Set([...(Z.mauer || []), ...(Z.turm || [])].filter((e) => e[3] === 0).map((e) => e[0] + ',' + e[1]));
// Während der Welle: welche Sterne sind noch drin?
function zstNoch(L) {
  const hh = Number.isFinite(L.hh) ? L.hh : 100;
  return 1 | (hh >= ZST.haus ? 2 : 0) | (L.kaputt.size || L.zertreten || (hh <= 0 && L.hh0 > 0) ? 0 : 4);
}
// Nach der abgewehrten Welle, der Schaden steht schon im Stand. alt: Schutt von vorher (zstSchutt)
function zstWertung(Z, L, alt) {
  const hh = Number.isInteger(Z.hausHp) ? Z.hausHp : 100;
  const weg = new Set(L.kaputt);
  for (const k of zstSchutt(Z)) if (!alt.has(k)) weg.add(k);
  const n = weg.size + (L.zertreten || 0) + (hh <= 0 && L.hh0 > 0 ? 1 : 0);
  return { b: 1 | (hh >= ZST.haus ? 2 : 0) | (n ? 0 : 4), hh, weg: n };
}
// Sterne eintragen; gibt zurück, was es vorher gab, was es jetzt gibt und ob eine Truhe dabei ist (ihre Art)
function zstEintragen(p, Z, w, st) {
  const alt = zstBits(Z, w);
  const b = alt | st.b;
  if (b !== alt) {
    const t = (Z.sterne || '').padEnd(w, '0');
    Z.sterne = t.slice(0, w - 1) + b + t.slice(w);
  }
  const truhe = b === 7 && alt !== 7 ? (w % 5 ? 1 : 2) : 0;
  if (truhe) zstTruheNeu(p, Z, truhe, w);
  return { alt, b, truhe };
}

// === Truhen ================================================================================================================
function zstTruheNeu(p, Z, art, w) {
  if (!Array.isArray(Z.tru)) Z.tru = [];
  Z.tru.push([art, Math.max(1, Math.min(MAX_LEVEL, p.level | 0)), w || 0]);
  while (Z.tru.length > ZST.truhen) zstGeben(p, Z, zstInhalt(Z, Z.tru.shift()));
}
// Was drin ist, entscheidet sich beim Öffnen; Gold nach der Stufe, mit der man sie bekommen hat
function zstInhalt(Z, [art, lv, w]) {
  const wuerfel = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const eins = (L) => L[Math.floor(Math.random() * L.length)];
  const L = [];
  const g = monsterStats(wlStufe(lv)).gold;
  const je = (g[0] + g[1]) / 2;
  const lohn = wlLohn({ level: lv }, Math.max(1, w), true).gold;
  L.push({ a: 'gold', n: Math.max(1, Math.round(art === 1 ? lohn : art === 2 ? lohn * 2.5 : je * (art === 3 ? 60 : 250))) });
  const sorten = ZH.saat.filter((c) => zsOffen(c, zhGs(Z))).map((c) => c.id);
  const samen = (n, arten) => {
    for (let i = sorten.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [sorten[i], sorten[j]] = [sorten[j], sorten[i]]; }
    const S = sorten.slice(0, arten);
    S.forEach((id, i) => L.push({ a: 'samen', id, n: Math.floor(n / S.length) + (i < n % S.length ? 1 : 0) }));
  };
  const saft = (L0) => { const id = eins(L0.filter((q) => fangDef(q))); if (id) L.push({ a: 'saft', id, n: 1 }); };
  const mat = (id, n) => { if (matDef(id)) L.push({ a: 'mat', id, n }); };
  const einfach = ['moehrensaft', 'kraeuterlimo', 'tomatensaft', 'sonnenbeersaft'];
  if (art === 1) {
    samen(wuerfel(3, 5), wuerfel(1, 2));
    if (Math.random() < 0.35) saft(einfach);
  } else if (art === 2) {
    samen(wuerfel(6, 8), wuerfel(2, 3));
    saft(['erdbeermilch', 'kuerbispunsch', 'goldmost', 'weisheitssaft']);
    if (Math.random() < 0.5) mat('boniPlus', wuerfel(1, 2));
    else L.push({ a: 'splitter', n: wuerfel(2, 5) });
  } else if (art === 3) {
    samen(wuerfel(3, 5), 2);
    if (Math.random() < 0.5) saft([...einfach, 'erdbeermilch', 'kuerbispunsch']);
  } else {
    samen(10, 3);
    saft(['seelennektar']);
    saft(['weisheitssaft', 'goldmost']);
    L.push({ a: 'splitter', n: 6 });
    mat(lv >= MAX_LEVEL ? 'aetherkern' : 'epring', 1);
  }
  return L;
}
function zstGeben(p, Z, L) {
  for (const e of L) {
    if (e.a === 'gold') p.gold += e.n;
    else if (e.a === 'samen') zsGeben(Z, e.id, e.n);
    else if (e.a === 'saft') fangAdd(p, e.id, e.n);
    else if (e.a === 'mat') p.materials[e.id] = (p.materials[e.id] || 0) + e.n;
    else if (e.a === 'splitter') p.splinters = (p.splinters || 0) + e.n;
  }
}
// gleiche Dinge zusammenzählen (mehrere Truhen auf einmal), Gold zuerst
function zstBuendeln(L) {
  const M = new Map();
  for (const e of L) {
    const k = e.a + ':' + (e.id || '');
    if (M.has(k)) M.get(k).n += e.n;
    else M.set(k, Object.assign({}, e));
  }
  const rang = { gold: 0, splitter: 1, mat: 2, saft: 3, samen: 4 };
  return [...M.values()].sort((a, b) => rang[a.a] - rang[b.a]);
}
const zstName = (e) => (e.a === 'gold' ? 'Gold' : e.a === 'splitter' ? 'Seelensplitter' : e.a === 'samen' ? zsName(e.id) : e.a === 'saft' ? fangDef(e.id).name : matDef(e.id).name);
const zstSymbol = (e) => (e.a === 'gold' ? lootIconUrl('gold') : e.a === 'splitter' ? lootIconUrl('splinter') : e.a === 'samen' ? zsIcon(e.id) : e.a === 'saft' ? fangIconUrl(e.id) : materialIconUrl(e.id));
const zstListe = (L) => L.map((e) => (e.a === 'gold' ? `${zhGold(e.n)} Gold` : `${e.n} × ${zstName(e)}`)).join(' · ');

// Erfahrung geben; zurück kommt, was wirklich ankommt (Doppel-EP, Säfte, Gilde: spieler.js sammelt es für die Zahl über dem Kopf)
function zstXp(p, xp) {
  if (typeof gainXp !== 'function') return xp;
  const vor = p.xpPop > 0 ? p.xpPop : 0;
  gainXp(xp);
  const n = (p.xpPop || 0) - vor;
  return n > 0 ? Math.round(n) : xp;
}

// === Karte nach der Welle ==================================================================================================
const ZST_X = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>';
// Kasten, der Tippen und Rollen nicht ans Spiel weitergibt
function zstKasten(id) {
  const el = document.createElement('div');
  el.id = id;
  el.hidden = true;
  for (const t of ['pointerdown', 'touchstart', 'mousedown', 'wheel']) el.addEventListener(t, (e) => e.stopPropagation(), { passive: true });
  document.body.appendChild(el);
  return el;
}
const zstSpaeter = (ms, fn) => ZST.uhren.push(setTimeout(() => { try { fn(); } catch (err) { console.warn('Sterne:', err); } }, ms));
function zstUhrenAus() {
  for (const t of ZST.uhren) clearTimeout(t);
  ZST.uhren.length = 0;
}
// o: w Welle, gold, xp, st Wertung dieser Welle, E Eintrag (zstEintragen)
function zstKarteZeigen(o) {
  zstCss();
  zstUhrenAus();
  if (!ZST.karte) ZST.karte = { el: zstKasten('zstKarte') };
  const K = ZST.karte;
  Object.assign(K, { o, an: true, seit: performance.now(), bis: performance.now() + 16000, truhe: o.E.truhe > 0, mehr: null, kn: null });
  const unter = ['Geschafft', `Mainbase ${o.st.hh} %`, o.st.weg ? `${o.st.weg} zerstört` : 'Nichts zerstört'];
  K.el.innerHTML = `<div class="zst-kranz">${[1, 2, 4].map((q, i) => `<div class="zst-platz${o.st.b & q ? '' : ' nein'}">${zstStern(0)}<span class="zst-an${o.st.b & q ? ' jetzt' : o.E.b & q ? ' schon' : ' leer'}">${zstStern(1)}</span><small>${unter[i]}</small></div>`).join('')}</div>` +
    `<button type="button" class="zst-x" data-zst="zu" aria-label="Schließen">${ZST_X}</button><div class="zst-blatt"><h3>Welle ${o.w} abgewehrt!</h3>` +
    `<div class="zst-lohn"><span>${ZA_MUENZE}+${zhGold(o.gold)}</span><span class="ep"><i>EP</i>+${zhGold(o.xp)}</span></div><div class="zst-mehr"></div><div class="zst-kn"></div></div>`;
  zstKarteKnoepfe();
  K.el.hidden = false;
  document.body.classList.add('zst-karte');
  // die Sterne springen nacheinander auf
  const neu = [...K.el.querySelectorAll('.zst-an.jetzt')];
  neu.forEach((e, i) => {
    if (!e.animate || zgxRuhig()) return;
    e.animate([{ transform: 'scale(0) rotate(-150deg)', opacity: 0 }, { transform: 'scale(1.5) rotate(14deg)', opacity: 1, offset: 0.5 }, { transform: 'scale(.9) rotate(-5deg)', offset: 0.76 }, { transform: 'none' }],
      { duration: 560, delay: 260 + i * 430, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'backwards' });
    zstSpaeter(260 + i * 430 + 210, () => {
      const voll = i === neu.length - 1 && o.st.b === 7;
      zgxFunken(e, voll ? 30 : 15, voll ? 120 : 74);
      zgxKlang((i + 1) / 3, voll);
      zgxVibrieren(voll);
    });
  });
  if (zgxRuhig()) zgxKlang(zstZahl(o.st.b) / 3, o.st.b === 7);
}
// Truhe und Knöpfe: ändern sich nach dem Öffnen und nach dem Reparieren
function zstKarteKnoepfe() {
  const K = ZST.karte;
  const p = game.player;
  if (!K || !K.an || !p) return;
  const Z = zhState(p);
  const fehlt = 3 - zstZahl(K.o.E.b);
  const mehr = K.truhe && zstTruhen(Z) ? `<button type="button" class="zst-truheknopf" data-zst="auf">${zstTruheKlein(K.o.E.truhe)}<span>Truhe öffnen</span></button>`
    : fehlt ? `<div class="zst-fehlt">${zstTruheKlein(K.o.w % 5 ? 1 : 2)}<span>${fehlt === 1 ? 'Noch ein Stern bis zur Truhe' : 'Noch zwei Sterne bis zur Truhe'}</span></div>` : '';
  const SD = zuSchaden(p);
  const links = SD.summe ? `<button type="button" data-zst="rep">${ZHI.flick}Reparieren<i class="za-mz"></i>${zhhKurz(SD.summe)}</button>` : fehlt ? `<button type="button" data-zst="welle:${K.o.w}">Nochmal</button>` : '';
  const html = links + `<button type="button" class="rot" data-zst="welle:${Z.welle}">${ZHI.horn}Welle ${Z.welle}</button>`;
  if (K.mehr !== mehr) K.el.querySelector('.zst-mehr').innerHTML = K.mehr = mehr;
  if (K.kn !== html) K.el.querySelector('.zst-kn').innerHTML = K.kn = html;
}
function zstKarteZu() {
  const K = ZST.karte;
  if (!K || !K.an) return;
  K.an = false;
  K.el.hidden = true;
  document.body.classList.remove('zst-karte');
}

// === Truhe öffnen ==========================================================================================================
// Erst einpacken und speichern, dann wird gezeigt: Wer mittendrin schließt, verliert nichts
function zstOeffnen(alle) {
  const p = game.player;
  const Z = p && zhState(p);
  if (!Z || !zstTruhen(Z)) return zstAufZu();
  if (ZUL) return zhMsg('Erst die Welle, dann die Truhe.', 'warn');
  // beim Bauen setzt „Rückgängig“ auch die Samen zurück
  if (ZBK.an) return zhMsg('Bau erst fertig, dann öffne die Truhe.', 'warn');
  const T = alle ? Z.tru.splice(0) : [Z.tru.pop()];
  const L = zstBuendeln(T.flatMap((t) => zstInhalt(Z, t)));
  zstGeben(p, Z, L);
  if (typeof saveGame === 'function') saveGame();
  zh.key = '';
  const art = T.reduce((a, t) => (t[0] === 2 || t[0] === 4 ? t[0] : a), T[T.length - 1][0]);
  const name = T.length > 1 ? `${T.length} Truhen` : ZST_ART[art].name;
  zuChat(`${name} geöffnet · ${zstListe(L)}`);
  zstZeigen(art, name, T.length === 1 && T[0][2] ? `Welle ${T[0][2]}` : '', L, zstTruhen(Z));
}
function zstZeigen(art, name, unter, L, rest) {
  zstCss();
  zstUhrenAus();
  if (!ZST.auf) ZST.auf = { el: zstKasten('zstAuf') };
  const A = ZST.auf;
  const el = A.el;
  const gross = art === 2 || art === 4;
  Object.assign(A, { an: true, fertig: false });
  const fest = ZST.farbe;
  el.innerHTML = `<div class="zst-titel"><b>${name}</b>${unter ? `<small>${unter}</small>` : ''}</div><div class="zst-buehne">${zstTruheBild(art)}</div>` +
    `<div class="zst-gut">${L.map((e) => `<div class="zst-ding" style="--f:${fest[e.a]}"><span><img src="${zstSymbol(e)}" alt="" draggable="false"><b>${e.a === 'gold' ? zhhKurz(e.n) : '×' + e.n}</b></span><small>${zhEsc(zstName(e))}</small></div>`).join('')}</div>` +
    `<div class="zst-fuss">${rest ? `<button type="button" class="gold" data-zst="auf">Nächste Truhe${rest > 1 ? ` · noch ${rest}` : ''}</button>${rest > 2 ? '<button type="button" data-zst="alle">Alle öffnen</button>' : ''}` : ''}<button type="button"${rest ? '' : ' class="gold"'} data-zst="fertig">${rest ? 'Später' : 'Einpacken'}</button></div>`;
  el.classList.toggle('viel', L.length > 8);
  el.hidden = false;
  document.body.classList.add('zst-offen');
  const kiste = el.querySelector('.zst-truhe');
  const dinge = [...el.querySelectorAll('.zst-ding')];
  if (!kiste.animate || zgxRuhig()) {
    zstFertig();
    zgxKlang(1, gross);
    return;
  }
  // herunterfallen, rütteln, aufspringen, alles fliegt heraus
  kiste.animate([{ transform: 'translateY(-60vh) scale(.9)' }, { transform: 'translateY(0) scale(1.08,.9)', offset: 0.6 }, { transform: 'translateY(-16px) scale(.98,1.03)', offset: 0.78 }, { transform: 'none' }], { duration: 430, easing: 'cubic-bezier(.5,.1,.7,1)' });
  zstSpaeter(250, () => { anTon('block', { vol: 0.34, rate: 0.72, vary: 0 }, 'item'); zgxVibrieren(false); });
  const w = gross ? 5 : 3.4;
  kiste.animate([{ transform: 'none' }, ...[1, -1, 1.1, -1.1, 1.3, -1.3].map((q) => ({ transform: `rotate(${q * w}deg) translateY(${-3 * Math.abs(q)}px)` })), { transform: 'none' }], { duration: gross ? 620 : 460, delay: 520, easing: 'ease-in-out' });
  zstSpaeter(540, () => anTon('treffer_knochen', { vol: 0.2, rate: 0.8, vary: 0 }));
  const auf = 520 + (gross ? 620 : 460);
  zstSpaeter(auf, () => zstDeckel(art));
  dinge.forEach((e, i) => {
    const r = e.getBoundingClientRect();
    const q = kiste.getBoundingClientRect();
    const dx = q.left + q.width / 2 - r.left - r.width / 2;
    const dy = q.top + q.height * 0.42 - r.top - r.height / 2;
    const d = auf + 90 + i * 95;
    e.animate([{ transform: `translate(${dx}px,${dy}px) scale(.15)`, opacity: 0 }, { transform: `translate(${dx * 0.6}px,${dy - 46}px) scale(1.1)`, opacity: 1, offset: 0.4 }, { transform: 'translate(0,0) scale(1.12)', offset: 0.82 }, { transform: 'none' }],
      { duration: 520, delay: d, easing: 'cubic-bezier(.3,.6,.4,1)', fill: 'backwards' });
    zstSpaeter(d + 400, () => anTon('gold', { vol: 0.2, rate: 1 + Math.min(8, i) * 0.06, vary: 0 }, 'item'));
  });
  zstSpaeter(auf + 90 + dinge.length * 95 + 430, zstFertig);
}
function zstDeckel(art) {
  const el = ZST.auf.el;
  const gross = art === 2 || art === 4;
  el.classList.add('offen');
  const d = el.querySelector('.zst-d');
  const o = el.querySelector('.zst-o');
  const i = el.querySelector('.zst-i');
  d.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateY(-34px) scale(1.02,.7)', opacity: 1, offset: 0.55 }, { transform: 'translateY(-52px) scale(1,.2)', opacity: 0 }], { duration: 190, easing: 'ease-out', fill: 'forwards' });
  o.animate([{ transform: 'translateY(0) scale(1,.1)', opacity: 0 }, { transform: 'scale(1.03,1.12)', opacity: 1, offset: 0.6 }, { transform: 'none', opacity: 1 }], { duration: 300, delay: 90, easing: 'ease-out', fill: 'backwards' });
  i.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160, delay: 60, fill: 'backwards' });
  const b = el.querySelector('.zst-buehne');
  zgxFunken(b, gross ? 46 : 28, gross ? 190 : 140);
  if (gross) zstSpaeter(170, () => zgxFunken(b, 30, 150));
  anTon(gross ? 'schmied_erfolg' : 'stufe', { vol: gross ? 0.42 : 0.36, vary: 0 }, 'item');
  anTon('beute', { vol: 0.4, vary: 0, delay: 0.05 }, 'item');
  zgxVibrieren(true);
}
// alles liegt da: Knöpfe zeigen (auch, wenn man die Bewegung mit einem Tippen überspringt)
function zstFertig() {
  const A = ZST.auf;
  if (!A || !A.an || A.fertig) return;
  A.fertig = true;
  zstUhrenAus();
  A.el.classList.add('offen', 'fertig');
  for (const e of A.el.querySelectorAll('.zst-truhe,.zst-truhe g,.zst-ding')) for (const a of e.getAnimations ? e.getAnimations() : []) a.finish();
}
function zstAufZu() {
  const A = ZST.auf;
  if (!A || !A.an) return;
  A.an = false;
  A.el.hidden = true;
  A.el.classList.remove('offen', 'fertig');
  document.body.classList.remove('zst-offen');
  zstUhrenAus();
  const K = ZST.karte;
  if (K && K.an) {
    K.truhe = false;
    K.bis = performance.now() + 9000;
    zstKarteKnoepfe();
  }
  zhHud();
  if (typeof zhhTick === 'function') zhhTick();
}

// === Klick, Tasten, Takt ===================================================================================================
if (typeof window !== 'undefined') {
  window.addEventListener('click', (e) => {
    const t = e.target && e.target.closest ? e.target : null;
    const b = t && t.closest('[data-zst]');
    if (!b) {
      // daneben getippt: Bewegung überspringen, danach schließen
      if (ZST.auf && ZST.auf.an && t && t.closest('#zstAuf')) {
        e.stopPropagation();
        if (!ZST.auf.fertig) zstFertig();
        else if (!ZST.auf.el.querySelector('[data-zst="auf"]')) zstAufZu();
      }
      return;
    }
    e.stopPropagation();
    if (typeof ZHH !== 'undefined') ZHH.druck = 0;
    const [a, w] = b.dataset.zst.split(':');
    const K = ZST.karte;
    if (a === 'auf') {
      ZST.auf && ZST.auf.el.classList.remove('offen', 'fertig');
      zstOeffnen();
    } else if (a === 'alle') {
      ZST.auf.el.classList.remove('offen', 'fertig');
      zstOeffnen(true);
    } else if (a === 'fertig') zstAufZu();
    else if (a === 'zu') zstKarteZu();
    else if (a === 'rep') {
      zuReparieren();
      if (K) K.bis = performance.now() + 9000;
      zstKarteKnoepfe();
    } else if (a === 'welle' && wlStarten(+w)) zstKarteZu();
    zhHud();
  }, true);
  document.addEventListener('pointerdown', (e) => {
    const K = ZST.karte;
    if (!K || !K.an || (e.target.closest && e.target.closest('#zstKarte,#zstAuf,[data-zst]'))) return;
    // im Gefecht hat man den Finger noch auf den Tasten: erst nach den Sternen zugehen
    if (performance.now() - K.seit > 2600) zstKarteZu();
  }, true);
  window.addEventListener('keydown', (e) => {
    if (e.code !== 'Escape') return;
    if (ZST.auf && ZST.auf.an) zstAufZu();
    else if (ZST.karte && ZST.karte.an) zstKarteZu();
    else return;
    e.stopPropagation();
  }, true);
  setInterval(() => { try { zstTick(); } catch (err) { console.warn('Sterne:', err); } }, 300);
}
function zstTick() {
  if (typeof game === 'undefined' || !game.player) return;
  const K = ZST.karte;
  const A = ZST.auf;
  if (!game.running) {
    if (A) zstAufZu();
    if (K) zstKarteZu();
    return;
  }
  if (K && K.an) {
    if (ZUL || ZBK.an || (!(A && A.an) && performance.now() > K.bis)) zstKarteZu();
    else zstKarteKnoepfe();
  }
  if (A && A.an && ZUL) zstAufZu();
  // geht während der Welle ein Stern verloren, kurz sagen, woran es lag
  if (ZUL && ZUL.ph === 'lauf') {
    const b = zstNoch(ZUL);
    const alt = ZUL.noch == null ? 7 : ZUL.noch;
    ZUL.noch = b;
    if (alt & ~b & 2) zhMsg(`Stern verloren · Mainbase unter ${ZST.haus} %`, 'warn');
    if (alt & ~b & 4) zhMsg('Stern verloren · Etwas wurde zerstört', 'warn');
  }
  zstHinweis();
}
// Einmal Bescheid sagen, wer schon Wellen geschafft hat oder gerade anfängt
function zstHinweis() {
  const p = game.player;
  const Z = p.zuhause;
  if (!Z || Z.zstTipp || !Z.hs || Z.tut !== 9 || ZBK.an || ZUL || !zaDaheim(p)) return;
  Z.zstTipp = 1;
  zuChat('Neu: Jede Welle bringt bis zu drei Sterne – abgewehrt, Mainbase mindestens zur Hälfte heil, nichts zerstört. Alle drei geben eine Truhe.' + ((Z.welle || 1) > 1 ? ' Für jede geschaffte Welle hast du schon einen Stern, die anderen kannst du nachholen.' : ''));
}

// === Aussehen ==============================================================================================================
function zstCss() {
  if (zstCss.da) return;
  zstCss.da = true;
  if (typeof zhhCss === 'function') zhhCss();
  const st = document.createElement('style');
  st.textContent = `
.zst-drei{display:inline-flex;align-items:center;gap:1px;vertical-align:middle}
.zst-drei i{display:block;width:15px;height:15px;flex:none;background:url("${zstBild('aus')}") center/contain no-repeat}.zst-drei i.an{background-image:url("${zstBild('an')}")}
.zst-tb{display:block;width:30px;height:auto;flex:none;-webkit-user-drag:none}
#zstKarte,#zstAuf{position:fixed;box-sizing:border-box;color:#f4ecd0;line-height:1.2;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
#zstKarte[hidden],#zstAuf[hidden]{display:none}#zstKarte *,#zstAuf *{box-sizing:border-box}
:is(#zstKarte,#zstAuf) button{font:inherit;font-weight:700;margin:0;cursor:pointer;-webkit-tap-highlight-color:transparent;touch-action:manipulation;transition:transform .1s}:is(#zstKarte,#zstAuf) button:active{transform:scale(.97)}
#zstKarte{z-index:31;left:50%;top:48%;transform:translate(-50%,-50%);width:min(348px,calc(100vw - 20px));padding-top:42px;animation:zst-her .2s ease-out}
@keyframes zst-her{from{transform:translate(-50%,-44%) scale(.94);opacity:0}}
body.zst-karte #zhhEcke .zhh-nah{visibility:hidden}
#zstKarte .zst-kranz{position:absolute;z-index:1;left:0;right:0;top:0;display:flex;justify-content:center;gap:5px}
#zstKarte .zst-platz{position:relative;width:96px;padding-top:9px;text-align:center}#zstKarte .zst-platz:nth-child(2){padding-top:0}
#zstKarte .zst-s{display:block;width:78px;height:78px;margin:0 auto;filter:drop-shadow(0 3px 3px rgba(0,0,0,.55));overflow:visible}#zstKarte .zst-platz:nth-child(2) .zst-s{width:88px;height:88px}
#zstKarte .zst-platz small{display:block;margin-top:-1px;font-size:11.5px;font-weight:700;line-height:1.15;color:#ffe6a0}#zstKarte .zst-platz:nth-child(2) small{margin-top:-2px}#zstKarte .zst-platz.nein small{color:#ffae90}
#zstKarte .zst-an{position:absolute;left:0;top:9px;width:100%}#zstKarte .zst-platz:nth-child(2) .zst-an{top:0}
#zstKarte .zst-an.leer{visibility:hidden}#zstKarte .zst-an.schon{opacity:.6;filter:saturate(.75)}
#zstKarte .zst-blatt{padding:66px 13px 13px;border-radius:17px;border:1.5px solid #c9a35a;text-align:center;background:linear-gradient(180deg,rgba(72,56,34,.97),rgba(28,20,11,.98));box-shadow:0 0 0 1.5px #120c08,0 10px 34px rgba(0,0,0,.6),inset 0 1px 0 rgba(255,240,190,.22)}
#zstKarte h3{margin:0;font-size:20px;line-height:1.15;color:#ffe6a0;text-shadow:0 2px 3px rgba(0,0,0,.55)}
#zstKarte .zst-lohn{display:flex;justify-content:center;gap:18px;margin-top:5px;font-size:15.5px;font-weight:700;color:#ffe08a}#zstKarte .zst-lohn span{display:flex;align-items:center;gap:6px}#zstKarte .zst-lohn .ep{color:#d4baff}#zstKarte .zst-lohn i{font-style:normal;font-size:13px}
:is(#zstKarte,#zstAuf,#zauBlatt,#zauZeile) .za-mz{display:inline-block;width:14px;height:14px;flex:none;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff0b0,#e0a83a 60%,#9a6a1a);box-shadow:0 0 0 1px #5a3e10}
#zstKarte .zst-x{position:absolute;z-index:2;right:6px;top:48px;width:32px;height:32px;padding:0;border:0;border-radius:50%;background:rgba(0,0,0,.34);color:#f0dfae;display:flex;align-items:center;justify-content:center}#zstKarte .zst-x svg{width:15px;height:15px}
#zstKarte .zst-truheknopf{position:relative;display:flex;align-items:center;justify-content:center;gap:12px;width:100%;min-height:62px;margin-top:11px;padding:3px 14px 4px;border:0;border-radius:14px;overflow:hidden;font-size:19px;color:#3a2206;
 background:linear-gradient(180deg,#fff3c4,#ffcf52 52%,#dd9320);box-shadow:0 0 0 1.5px #120c08,inset 0 0 0 1.5px #fff8dc,0 4px 12px rgba(0,0,0,.5),0 0 18px rgba(255,200,70,.45)}
#zstKarte .zst-truheknopf .zst-tb{width:62px;margin:-4px 0;filter:drop-shadow(0 2px 2px rgba(60,30,0,.5));animation:zst-zappel 1.7s ease-in-out infinite}
@keyframes zst-zappel{0%,58%,100%{transform:none}64%{transform:rotate(-7deg) translateY(-3px)}71%{transform:rotate(7deg) translateY(-4px)}78%{transform:rotate(-5deg) translateY(-2px)}85%{transform:rotate(3deg)}}
#zstKarte .zst-fehlt{display:flex;align-items:center;justify-content:center;gap:9px;margin-top:9px;font-size:13px;color:#e6d4a6}#zstKarte .zst-fehlt .zst-tb{width:36px;filter:grayscale(.55) brightness(.8)}
#zstKarte .zst-kn{display:flex;gap:9px;margin-top:11px}
#zstKarte .zst-kn button{flex:1 1 0;display:flex;align-items:center;justify-content:center;gap:6px;min-height:44px;padding:3px 9px 5px;border:0;border-radius:12px;font-size:14.5px;white-space:nowrap;color:#2a1c08;background:linear-gradient(180deg,#fff0bc,#e8bc52);box-shadow:0 0 0 1.5px #120c08,0 3px 8px rgba(0,0,0,.45)}
#zstKarte .zst-kn button.rot{color:#fff6e0;text-shadow:0 1px 2px #4a0e04,0 0 3px #4a0e04;background:linear-gradient(180deg,#f0744a,#c43c20 55%,#8e2412);box-shadow:0 0 0 1.5px #120c08,inset 0 0 0 1.5px #ffb48a,0 3px 8px rgba(0,0,0,.45)}
#zstKarte .zst-kn .zhi{width:24px;height:24px}
#zstAuf{z-index:32;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:8px 10px;overflow:hidden;text-align:center;background:radial-gradient(circle at 50% 44%,rgba(74,50,18,.8),rgba(8,5,2,.9) 72%);animation:zst-dunkel .2s ease-out}
@keyframes zst-dunkel{from{opacity:0}}
#zstAuf .zst-titel b{display:block;font-size:22px;line-height:1.1;color:#ffe6a0;text-shadow:0 2px 4px #000}#zstAuf .zst-titel small{display:block;margin-top:1px;font-size:13px;color:#e6d4a6}
#zstAuf .zst-buehne{position:relative;width:min(232px,46vh,66vw);margin:8px 0 2px}#zstAuf .zst-truhe{display:block;width:100%;height:auto;overflow:visible;filter:drop-shadow(0 10px 14px rgba(0,0,0,.5))}
#zstAuf .zst-o,#zstAuf .zst-d{transform-box:fill-box;transform-origin:50% 100%}
#zstAuf .zst-o,#zstAuf .zst-i{visibility:hidden}#zstAuf.offen .zst-o,#zstAuf.offen .zst-i{visibility:visible}#zstAuf.fertig .zst-d{visibility:hidden}
#zstAuf .zst-gut{display:flex;flex-wrap:wrap;justify-content:center;gap:8px 9px;max-width:min(680px,100%);min-height:86px;margin-top:4px;overflow-y:auto;padding:4px}
#zstAuf .zst-ding{width:70px}#zstAuf .zst-ding span{position:relative;display:block;width:58px;height:58px;margin:0 auto;border-radius:14px;background:radial-gradient(circle at 50% 32%,#7d6a44,#33261400 92%),#2c2013;box-shadow:0 0 0 1.5px #120c08,0 0 0 3.5px var(--f),0 4px 9px rgba(0,0,0,.5)}
#zstAuf .zst-ding img{position:absolute;inset:6px 6px 8px;width:46px;height:44px;object-fit:contain;filter:drop-shadow(0 2px 2px rgba(0,0,0,.6))}
#zstAuf .zst-ding b{position:absolute;right:-7px;bottom:-5px;min-width:24px;padding:2px 6px 3px;border-radius:9px;background:#1a1008;border:1.5px solid var(--f);color:#fff3cf;font-size:12.5px;line-height:1;white-space:nowrap}
#zstAuf .zst-ding small{display:block;margin-top:9px;font-size:11px;line-height:1.1;color:#f0dfae;overflow-wrap:break-word;hyphens:auto}
#zstAuf .zst-fuss{display:flex;flex-wrap:wrap;justify-content:center;gap:10px;margin-top:10px;visibility:hidden;opacity:0;transition:opacity .15s}#zstAuf.fertig .zst-fuss{visibility:visible;opacity:1}
#zstAuf .zst-fuss button{min-height:44px;padding:5px 20px 7px;border:0;border-radius:13px;font-size:16px;color:#f4ecd0;background:linear-gradient(180deg,#6b5534,#3b2b17);box-shadow:0 0 0 1.5px #120c08,inset 0 0 0 1.5px #a08048,0 3px 9px rgba(0,0,0,.5)}
#zstAuf .zst-fuss button.gold{color:#3a2206;background:linear-gradient(180deg,#fff3c4,#ffcf52 52%,#dd9320);box-shadow:0 0 0 1.5px #120c08,inset 0 0 0 1.5px #fff8dc,0 3px 9px rgba(0,0,0,.5)}
@media (max-height:420px){#zstKarte{top:50%;padding-top:30px}#zstKarte .zst-s{width:66px;height:66px}#zstKarte .zst-platz:nth-child(2) .zst-s{width:74px;height:74px}#zstKarte .zst-blatt{padding:62px 12px 10px}#zstKarte .zst-x{top:36px}
 #zstKarte .zst-truheknopf{min-height:50px;margin-top:8px}#zstKarte .zst-truheknopf .zst-tb{width:52px}#zstKarte .zst-kn{margin-top:9px}#zstKarte .zst-kn button{min-height:40px}#zstAuf .zst-titel{display:flex;gap:10px;align-items:baseline}#zstAuf .zst-buehne{width:min(190px,43vh);margin-top:4px}#zstAuf .zst-fuss{margin-top:6px}}
@media (max-height:520px){#zstAuf.viel .zst-buehne{width:27vh}#zstAuf.viel .zst-gut{max-width:min(860px,100%);gap:5px 6px}#zstAuf.viel .zst-ding{width:60px}#zstAuf.viel .zst-ding span{width:48px;height:48px;border-radius:12px}
 #zstAuf.viel .zst-ding img{inset:5px 5px 6px;width:38px;height:37px}#zstAuf.viel .zst-ding b{font-size:11px;padding:1px 5px 2px}#zstAuf.viel .zst-ding small{margin-top:7px;font-size:10px}}
@media (prefers-reduced-motion:reduce){#zstKarte,#zstAuf,#zstKarte .zst-truheknopf .zst-tb{animation:none}}
`;
  document.head.appendChild(st);
}

// === Ratgeber und Ladebild =================================================================================================
if (typeof RATGEBER_WISSEN !== 'undefined') {
  RATGEBER_WISSEN.push({
    c: 'karten', q: 'Wie bekomme ich Sterne und Truhen?',
    a: () => 'Mit den Wellen bei dir zu Hause. Jede Welle bringt bis zu <b>drei Sterne</b>: einen, wenn du sie abwehrst, einen, wenn deine Mainbase am Ende noch ' +
      `mindestens ${ZST.haus} % hat, und einen, wenn nichts zerstört wurde: keine Mauer, kein Tor, kein Turm, und kein Beet zertrampelt. ` +
      'Du sammelst sie einzeln. Was du einmal geholt hast, bleibt, und fehlende holst du jederzeit nach: [[Klick im Kasten „Dein Zuhause“ auf „Aussuchen“|Tippe daheim auf „Welle“]] und starte die Welle noch einmal. ' +
      'Hat eine Welle alle drei, bekommst du dafür einmal eine <b>Sternentruhe</b>, bei jeder fünften Welle eine große. Darin sind Gold und Samen, oft auch Säfte, in der großen dazu Seelensplitter oder Material für deine Ausrüstung. ' +
      'Truhen warten daheim, bis du sie öffnest. Wer die meisten Sterne hat, steht in der <b>Bestenliste</b> unter „Sterne“ ganz oben.',
    k: 'stern sterne truhe truhen sternentruhe welle wellen bestenliste mainbase nichts zerstört belohnung'
  });
}
if (typeof MAPLOAD_TIPPS !== 'undefined') MAPLOAD_TIPPS.push(['', () => 'Bleibt bei einer Welle alles heil, holst du drei Sterne und bekommst eine Truhe.', ZH.minLevel]);
