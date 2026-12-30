// Zuhause Teil 6 (seit 16.50): vier Saaten mit Gartenrezepten, ein Schild am Beet, Ernte mit aufsteigenden Früchten und
// feinerer Schmuck draußen (Gartenlaterne, Gartenbank, Rosenbogen). Das Setzen auf dem Kachelraster macht seit 16.57 der
// Baukasten (zuhause-baukasten.js). Lädt nach zuhause.js.

// --- Neue Saaten, Zutaten und Gartenrezepte ----------------------------------------------------------------------------
if (typeof ZH !== 'undefined' && ZH.saat) {
  for (const c of [
    // seit 16.53 Minuten statt Stunden (dafür gießen), weniger Garten-Erfahrung je Ernte
    { id: 'erdbeeren', name: 'Erdbeeren', ernte: 'erdbeere', n: 4, min: 5, kauf: 80, gxp: 2, gs: 2 },
    { id: 'tomaten', name: 'Tomaten', ernte: 'tomate', n: 4, min: 6, kauf: 50, gxp: 2, gs: 3 },
    { id: 'mais', name: 'Mais', ernte: 'mais', n: 3, min: 10, kauf: 60, gxp: 3, gs: 5 },
    { id: 'sonnenblumen', name: 'Sonnenblumen', ernte: 'sonnenkerne', n: 3, min: 15, kauf: 90, gxp: 5, gs: 7 }
  ]) {
    if (ZH.saatBy[c.id]) continue;
    ZH.saat.push(c);
    ZH.saatBy[c.id] = c;
  }
}
if (typeof FANG !== 'undefined') {
  const her = 'Aus dem eigenen Garten (Zuhause → Gemüsegarten).';
  for (const [id, d] of Object.entries({
    erdbeere: { name: 'Erdbeeren', form: 'erdbeere', r: 1, preis: 14, text: 'Rot, saftig und süß. ' + her },
    tomate: { name: 'Tomate', form: 'tomate', r: 0, preis: 10, text: 'In der Sonne gereift. ' + her },
    mais: { name: 'Maiskolben', form: 'mais', r: 1, preis: 16, text: 'Goldgelbe Körner unter grünen Blättern. ' + her },
    sonnenkerne: { name: 'Sonnenblumenkerne', form: 'kerne', r: 2, preis: 24, text: 'Aus der großen gelben Blüte. ' + her }
  })) if (!FANG[id]) FANG[id] = Object.assign({ id, art: 'zutat' }, d);
}
if (typeof KOCH_REZEPTE !== 'undefined' && typeof KOCH_BY_ID !== 'undefined' && typeof FANG !== 'undefined') {
  for (const R of [
    { id: 'tomatensuppe', name: 'Tomatensuppe', stufe: 22, garten: 1, zut: [['zutat', 'tomate', 2], ['zutat', 'zwiebel', 1], ['zutat', 'kraeuter', 1]], w: { hp: 0.025, regen: 0.003 }, form: 'schale', c: ['#d8402a', '#f4e8d0'] },
    { id: 'gemuesespiess', name: 'Gemüsespieß', stufe: 40, garten: 1, zut: [['zutat', 'mais', 1], ['zutat', 'tomate', 1], ['zutat', 'zwiebel', 1], ['zutat', 'wildfleisch', 1]], w: { hp: 0.03, def: 0.025 }, form: 'gspiess', c: ['#f0c830', '#d8402a'] },
    { id: 'koernerbrot', name: 'Körnerbrot', stufe: 58, garten: 1, zut: [['zutat', 'sonnenkerne', 2], ['zutat', 'mais', 1], ['zutat', 'butter', 1]], w: { xp: 0.04, def: 0.02 }, form: 'kbrot', c: ['#c88a48', '#4a4038'] },
    { id: 'erdbeertorte', name: 'Erdbeertorte', stufe: 80, garten: 1, zut: [['zutat', 'erdbeere', 3], ['zutat', 'butter', 1], ['zutat', 'fladenbrot', 1]], w: { xp: 0.05, hp: 0.04 }, form: 'kuchen', c: ['#f6ecdc', '#e0283a'] }
  ]) {
    if (KOCH_BY_ID[R.id]) continue;
    KOCH_REZEPTE.push(R);
    KOCH_BY_ID[R.id] = R;
    FANG[R.id] = { id: R.id, art: 'mahl', name: R.name, form: R.form, c: R.c, r: R.stufe < 15 ? 1 : R.stufe < 40 ? 2 : R.stufe < 70 ? 3 : 4, preis: Math.round(15 + R.stufe * 1.5) };
  }
  KOCH_REZEPTE.sort((a, b) => a.stufe - b.stufe);
}
// Bilder der neuen Zutaten und Gerichte (64 × 64 wie die anderen)
if (typeof FANG_KUNST !== 'undefined' && typeof anOval === 'function' && typeof anPoly === 'function') {
  const U = typeof AN_UMRISS !== 'undefined' ? AN_UMRISS : '#2a1a10';
  const kelch = (g, x, y, r) => {
    const pts = [];
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * Math.PI * 2 - Math.PI / 2;
      const rr = k % 2 ? r * 0.35 : r;
      pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.6]);
    }
    anPoly(g, pts, '#4a9a3a', U, 0.8);
  };
  FANG_KUNST.erdbeere = (g) => {
    for (const [x, y, s] of [[22, 34, 0.9], [43, 33, 0.95], [32, 46, 1]]) {
      g.save(); g.translate(x, y); g.scale(s, s);
      g.beginPath(); g.moveTo(0, 15); g.quadraticCurveTo(-14, 2, -10, -7); g.quadraticCurveTo(-5, -12, 0, -9); g.quadraticCurveTo(5, -12, 10, -7); g.quadraticCurveTo(14, 2, 0, 15); g.closePath();
      g.fillStyle = '#e0283a'; g.fill(); g.strokeStyle = U; g.lineWidth = 1.2; g.stroke();
      anOval(g, -4.5, -3.5, 2.6, 3.6, 'rgba(255,205,205,0.45)');
      for (const [sx, sy] of [[-5, -2], [0, -4], [5, -2], [-3, 4], [3, 4], [0, 9], [-7, 3], [7, 3], [0, 1]]) anOval(g, sx, sy, 0.9, 1.2, '#f8e070');
      kelch(g, 0, -10, 8);
      g.restore();
    }
  };
  FANG_KUNST.tomate = (g) => {
    for (const [x, y, r] of [[23, 33, 13], [41, 41, 15]]) {
      anOval(g, x, y, r, r * 0.86, '#e03a2a', U, 1.3);
      g.strokeStyle = 'rgba(140,20,10,0.4)'; g.lineWidth = 1;
      for (const k of [-0.45, 0.45]) { g.beginPath(); g.moveTo(x + k * r, y - r * 0.7); g.quadraticCurveTo(x + k * r * 1.3, y, x + k * r * 0.8, y + r * 0.75); g.stroke(); }
      anOval(g, x - r * 0.42, y - r * 0.36, r * 0.28, r * 0.2, 'rgba(255,230,210,0.65)');
      kelch(g, x, y - r * 0.8, r * 0.48);
    }
  };
  FANG_KUNST.mais = (g) => {
    g.save(); g.translate(33, 34); g.rotate(-0.55);
    anPoly(g, [[-3, 20], [-14, 6], [-12, -12], [-5, 4]], '#7aa040', U, 1);
    anPoly(g, [[3, 20], [14, 6], [11, -14], [5, 4]], '#6a9a38', U, 1);
    anOval(g, 0, -3, 8, 19, '#f0c830', U, 1.3);
    g.save(); g.beginPath(); g.ellipse(0, -3, 7.3, 18.3, 0, 0, Math.PI * 2); g.clip();
    for (let r = 0; r < 11; r++) for (let c = 0; c < 6; c++) anOval(g, -8 + c * 3.2 + (r % 2 ? 1.6 : 0), -21 + r * 3.6, 1.45, 1.55, '#fbe27a', 'rgba(160,110,20,0.55)', 0.6);
    g.restore();
    anPoly(g, [[-2, 21], [-10, 10], [-8, 0], [1, 14]], '#9ac060', U, 1);
    g.strokeStyle = '#a0602a'; g.lineWidth = 1;
    for (const k of [-2, 0, 2]) { g.beginPath(); g.moveTo(k * 0.5, -21); g.quadraticCurveTo(k * 2, -26, k * 3, -29); g.stroke(); }
    g.restore();
  };
  FANG_KUNST.kerne = (g) => {
    for (const [x, y, a] of [[18, 48, -1.2], [46, 48, 1.1], [22, 39, -0.6], [32, 43, 0.1], [42, 38, 0.7], [27, 30, -0.2], [38, 28, 0.45], [32, 52, 1.5]]) {
      g.save(); g.translate(x, y); g.rotate(a);
      g.beginPath(); g.moveTo(0, -9); g.quadraticCurveTo(6.5, -2, 0, 9); g.quadraticCurveTo(-6.5, -2, 0, -9); g.closePath();
      g.fillStyle = '#3a3430'; g.fill(); g.strokeStyle = U; g.lineWidth = 1; g.stroke();
      g.strokeStyle = 'rgba(235,230,215,0.85)'; g.lineWidth = 0.9;
      for (const k of [-2, 0, 2]) { g.beginPath(); g.moveTo(k * 0.6, -6); g.lineTo(k, 6); g.stroke(); }
      g.restore();
    }
  };
  // Gemüsespieß: Mais, Tomate, Zwiebel und Fleisch im Wechsel
  FANG_KUNST.gspiess = (g) => {
    g.strokeStyle = '#8a6a3a'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(8, 54); g.lineTo(56, 10); g.stroke();
    const teile = [['#f0c830', 6.5], ['#e03a2a', 7], ['#e8d8b0', 6], ['#8a4a2a', 6.5], ['#f0c830', 6]];
    teile.forEach(([c, r], k) => {
      const t = 0.22 + k * 0.14;
      const x = 8 + 48 * t;
      const y = 54 - 44 * t;
      anOval(g, x, y, r, r * 0.9, c, U, 1.1);
      if (c === '#f0c830') for (const [dx, dy] of [[-2, -2], [2, -2], [0, 1.5], [-2.5, 2], [2.5, 2]]) anOval(g, x + dx, y + dy, 1, 1, '#fbe27a');
      if (c === '#e8d8b0') anOval(g, x, y, r * 0.55, r * 0.5, 'rgba(160,120,60,0.35)');
      if (c === '#e03a2a') anOval(g, x - 2, y - 2.5, 1.8, 1.3, 'rgba(255,230,210,0.6)');
    });
  };
  // Körnerbrot: Laib mit Kernen und Einschnitten
  FANG_KUNST.kbrot = (g) => {
    anOval(g, 32, 38, 23, 14, '#b8783a', U, 1.4);
    anOval(g, 32, 34, 20, 9.5, '#d09050');
    g.strokeStyle = 'rgba(90,50,20,0.6)'; g.lineWidth = 1.3;
    for (const x of [22, 31, 40]) { g.beginPath(); g.moveTo(x - 3, 29); g.lineTo(x + 3, 39); g.stroke(); }
    for (const [x, y, a] of [[19, 33, 0.3], [26, 30, -0.4], [35, 29, 0.6], [43, 33, -0.2], [28, 38, 1.1], [37, 37, -0.8], [46, 38, 0.4]]) {
      g.save(); g.translate(x, y); g.rotate(a);
      anOval(g, 0, 0, 1.4, 2.6, '#3a3430');
      anOval(g, 0.3, 0, 0.4, 1.8, 'rgba(235,230,215,0.8)');
      g.restore();
    }
  };
}

// --- Schild am Beet -----------------------------------------------------------------------------------------------------
// Farben je Saat: Frucht und Laub (Schild am Beet, Ernte). Die Pflanzen selbst: zuhause-pflanzen.js (seit 16.54)
const ZB_FARBE = {
  kraeuter: ['#8a5ad0', '#4f9a36'], moehren: ['#f0832a', '#5aa83a'], zwiebeln: ['#d49048', '#6aa860'], kartoffeln: ['#c8a060', '#4a8a3a'],
  beeren: ['#ffa41a', '#3f7a30'], kuerbis: ['#e8822a', '#4f8f3a'], erdbeeren: ['#e0283a', '#4a9a3a'], tomaten: ['#e03a2a', '#4a9a3a'],
  mais: ['#f0c830', '#7aa040'], sonnenblumen: ['#ffc820', '#5a3a1a']
};
// Schild am Beet (links vorn): Pfosten und Brett mit der Frucht – so erkennt man die Saat schon beim Keimen
function zbSchild3(A, cid, lang) {
  const F = ZB_FARBE[cid] || ['#c8a060', '#4a8a3a'];
  // im längs gestellten Beet (seit 16.66) am vorderen Ende
  const x = lang ? 0.24 : -1.27;
  const z = lang ? 1.27 : 0.29;
  A(wbox(0.026, 0.22, 0.026, 0.004), '#8a6a44', { bone: 0, p: [x, 0.11, z] });
  const t = -0.28;
  const nb = [0, -Math.sin(t), Math.cos(t)];
  const c = [x, 0.24, z + 0.01];
  A(wbox(0.18, 0.12, 0.02, 0.006), '#dcc496', { bone: 0, p: c, r: [t, 0, 0] });
  A(sphere3(1, 10, 6), F[0], { bone: 0, p: [c[0] - 0.012, c[1] + nb[1] * 0.012, c[2] + nb[2] * 0.012], s: [0.04, 0.04, 0.008], r: [t, 0, 0], mat: 'face' });
  A(sphere3(1, 6, 4), F[1], { bone: 0, p: [c[0] + 0.035, c[1] + 0.035 + nb[1] * 0.012, c[2] + nb[2] * 0.012], s: [0.026, 0.014, 0.006], r: [t, 0, 0.5], mat: 'face' });
}
function zbSchild2(ctx, cid) {
  const F = ZB_FARBE[cid] || ['#c8a060', '#4a8a3a'];
  box(ctx, -43.5, -13, 2, 13, 0.4, '#8a6a44');
  box(ctx, -48, -21, 11, 9, 1.4, '#dcc496');
  box(ctx, -48, -21, 11, 1.4, 0.4, lighter('#dcc496', 0.15));
  oval(ctx, -42.8, -16.3, 2.8, 2.7, F[0]);
  oval(ctx, -40.6, -19, 1.6, 0.9, F[1]);
}

// --- Ernte: Früchte steigen aus dem Beet auf ----------------------------------------------------------------------------
function zbBildschirm(wx, wy, h) {
  if (typeof V3 !== 'undefined' && V3.on && typeof v3Project === 'function') return v3Project(wx, wy, h || 0.4, {});
  if (typeof worldToScreen2d === 'function') return worldToScreen2d(wx, wy, {});
  return { x: (wx - renderer.camX) * renderer.zoom, y: (wy - renderer.camY) * renderer.zoom };
}
function zbCss() {
  if (zbCss.da) return;
  zbCss.da = true;
  const st = document.createElement('style');
  st.textContent = '.zb-flug{position:fixed;left:0;top:0;width:38px;height:38px;pointer-events:none;z-index:25;opacity:0;' +
    'filter:drop-shadow(0 2px 2px rgba(0,0,0,.5));will-change:transform,opacity}' +
    '#zhHud .zh-b button[disabled]{opacity:.5;cursor:default}#zhHud.zb-bau .zh-t{color:#ffd76a}' +
    '#zhHud .zb-klein{display:block;font-size:11px;opacity:.85;margin:2px 0}' +
    // seit 16.54: „Fertig“ oben rechts; auf kleinen Bildschirmen rollt das Fenster statt unten abzuschneiden
    '#zhHud.zb-bau{box-sizing:border-box;overflow-y:auto;scrollbar-width:thin}#zhHud .zb-kopf{display:flex;align-items:center;justify-content:space-between;gap:10px}' +
    '#zhHud .zb-kopf button{padding:3px 12px;font-size:12px}';
  document.head.appendChild(st);
}
function zbErnteFlug(s, i, c, n, samen) {
  const B = zhBeetAt(s, i);
  const F = ZB_FARBE[c.id] || ['#ffd34d', '#6ab04a'];
  if (typeof particles === 'function') {
    particles(B.x, B.y - 8, { count: 18, color: [F[0], F[1], '#fff6d8'], angle: -Math.PI / 2, spread: 1.7, speed: [22, 64], life: [0.5, 1.0], size: [1.6, 3], drag: 1.6, jitter: 34 });
  }
  if (typeof fangIconUrl !== 'function' || typeof document === 'undefined') return;
  zbCss();
  const url = fangIconUrl(c.ernte);
  // seit 16.54 fliegen am Rand auch die Samentüten mit, die zurückkommen
  const tueten = typeof zsIcon === 'function' ? Math.min(2, samen || 0) : 0;
  const k = Math.min(5, Math.max(1, n)) + tueten;
  for (let j = 0; j < k; j++) {
    const el = document.createElement('img');
    el.src = j === 0 && tueten || j === k - 1 && tueten > 1 ? zsIcon(c.id) : url;
    el.alt = '';
    el.className = 'zb-flug';
    document.body.appendChild(el);
    // Fächer: jede Frucht springt in eigenem Bogen aus dem Beet, schwebt kurz und steigt dann ausblendend weiter
    const t0 = performance.now() + j * 70;
    const off = j - (k - 1) / 2;
    const peak = 62 + ((j * 2) % 3) * 13;
    const vx = off * 28 + (j % 2 ? 5 : -5);
    const step = (now) => {
      const t = (now - t0) / 1000;
      if (t > 1.3 || !el.isConnected) {
        el.remove();
        return;
      }
      if (t >= 0) {
        const q = zbBildschirm(B.x, B.y, 0.35);
        const a = Math.min(1, t / 0.5);
        const up = peak * (1 - (1 - a) * (1 - a) * (1 - a)) + Math.max(0, t - 0.5) * 34;
        const sx = vx * (1 - (1 - a) * (1 - a));
        const sc = t < 0.18 ? 0.4 + 0.75 * (t / 0.18) : t < 0.3 ? 1.15 - 0.15 * ((t - 0.18) / 0.12) : 1;
        el.style.opacity = String(t < 0.1 ? t / 0.1 : t > 0.9 ? Math.max(0, (1.3 - t) / 0.4) : 1);
        el.style.transform = `translate(${(q.x - 19 + sx).toFixed(1)}px,${(q.y - 19 - up).toFixed(1)}px) scale(${sc.toFixed(3)}) rotate(${(off * 9 * a).toFixed(1)}deg)`;
      }
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
}
if (typeof zhErnten === 'function') {
  const _zbErnten = zhErnten;
  // eslint-disable-next-line no-global-assign
  zhErnten = function (i) {
    const p = game.player;
    const Z = p ? zhState(p) : null;
    const b = Z && Z.beet[i];
    const c = b ? ZH.saatBy[b.c] : null;
    const vorher = c && typeof fangN === 'function' ? fangN(p, c.ernte) : null;
    const msg = _zbErnten(i);
    if (msg && c) {
      const n = vorher != null ? fangN(p, c.ernte) - vorher : c.n;
      try { zbErnteFlug(zhSlotOf(p.name), i, c, n || c.n, zh.ernte && zh.ernte.c === c ? zh.ernte.samen : 0); } catch (err) { /* ohne Bild */ }
    }
    return msg;
  };
}

// --- Schmuck draußen: neu (Laterne, Bank, Rosenbogen) und feiner ---------------------------------------------------------
if (typeof ZH_DEKO3 !== 'undefined') {
  const alt3 = Object.assign({}, ZH_DEKO3);
  Object.assign(ZH_DEKO3, {
    laterne(b, M) {
      const eisen = '#34302a';
      b.add(wbox(0.3, 0.07, 0.3, 0.015), '#8e8a80', { parent: M, p: [0, 0.035, 0], shade: 0.3 });
      b.add(wbox(0.2, 0.05, 0.2, 0.012), '#a8a498', { parent: M, p: [0, 0.095, 0] });
      b.add(cyl3(0.032, 0.042, 1.08, 8), eisen, { parent: M, p: [0, 0.66, 0], shine: 0.5 });
      b.add(cyl3(0.05, 0.05, 0.04, 8), eisen, { parent: M, p: [0, 0.2, 0], shine: 0.5 });
      // Arm mit Schnörkel und hängender Laterne
      b.add(tinyBox(0.26, 0.026, 0.026), eisen, { parent: M, p: [0.11, 1.15, 0], shine: 0.5 });
      b.add(torus3(0.055, 0.011, Math.PI * 1.4, 4, 10), eisen, { parent: M, p: [0.07, 1.085, 0], r: [0, 0, 0.6], mat: 'detail' });
      b.add(sphere3(0.035, 8, 6), eisen, { parent: M, p: [0, 1.22, 0], shine: 0.5 });
      const lx = 0.22;
      b.add(tinyBox(0.012, 0.05, 0.012), eisen, { parent: M, p: [lx, 1.115, 0] });
      b.add(cyl3(0.012, 0.095, 0.07, 6), eisen, { parent: M, p: [lx, 1.06, 0], shine: 0.4 });
      b.add(cyl3(0.07, 0.07, 0.15, 6), '#ffcf70', { parent: M, p: [lx, 0.95, 0], mat: 'glow' });
      b.add(cyl3(0.08, 0.065, 0.025, 6), eisen, { parent: M, p: [lx, 0.865, 0] });
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * Math.PI * 2;
        b.add(tinyBox(0.012, 0.16, 0.012), eisen, { parent: M, p: [lx + Math.cos(a) * 0.072, 0.95, Math.sin(a) * 0.072], mat: 'detail' });
      }
      b.add(sphere3(0.02, 6, 4), eisen, { parent: M, p: [lx, 0.84, 0] });
      // Efeu am Pfosten
      for (let k = 0; k < 7; k++) b.add(sphere3(1, 6, 4), k % 2 ? '#3f7a30' : '#4f8f3a', { parent: M, p: [Math.cos(k * 2) * 0.045, 0.16 + k * 0.07, Math.sin(k * 2) * 0.045 + 0.01], s: [0.04, 0.012, 0.035], r: [0.4, k * 2, 0], mat: 'detail' });
    },
    bank(b, M) {
      const holz = '#8a5a34';
      const eisen = '#34302a';
      for (const sx of [-1, 1]) {
        b.add(tinyBox(0.04, 0.4, 0.04), eisen, { parent: M, p: [sx * 0.41, 0.2, 0.15] });
        b.add(tinyBox(0.04, 0.76, 0.04), eisen, { parent: M, p: [sx * 0.41, 0.38, -0.15], r: [-0.1, 0, 0] });
        b.add(tinyBox(0.04, 0.04, 0.36), eisen, { parent: M, p: [sx * 0.41, 0.37, 0] });
        b.add(tinyBox(0.04, 0.035, 0.32), eisen, { parent: M, p: [sx * 0.41, 0.57, 0.01] });
        b.add(torus3(0.05, 0.01, Math.PI * 1.5, 4, 10), eisen, { parent: M, p: [sx * 0.41, 0.15, 0], r: [0, Math.PI / 2, 0], mat: 'detail' });
        b.add(torus3(0.035, 0.008, Math.PI * 1.5, 4, 10), eisen, { parent: M, p: [sx * 0.41, 0.6, 0.14], r: [0, Math.PI / 2, 0], mat: 'detail' });
      }
      for (let k = 0; k < 4; k++) b.add(wbox(0.88, 0.03, 0.075, 0.008), k % 2 ? holz : lighter(holz, 0.07), { parent: M, p: [0, 0.4, 0.13 - k * 0.088], top: lighter(holz, 0.14), topK: 0.4 });
      for (let k = 0; k < 3; k++) b.add(wbox(0.88, 0.075, 0.03, 0.008), k % 2 ? holz : lighter(holz, 0.07), { parent: M, p: [0, 0.52 + k * 0.1, -0.165 - k * 0.01], r: [-0.1, 0, 0] });
      // Kissen und eine kleine Gießkanne daneben
      b.add(wbox(0.26, 0.06, 0.22, 0.03), '#8a3a3a', { parent: M, p: [-0.22, 0.445, 0.02], top: '#a84a4a', topK: 0.5 });
      b.add(cyl3(0.06, 0.065, 0.12, 10), '#7a8a86', { parent: M, p: [0.34, 0.06, 0.3], shine: 0.6 });
      stick3(b, [0.38, 0.05, 0.3], [0.48, 0.15, 0.3], 0.012, 0.008, '#7a8a86', { parent: M, shine: 0.6 });
    },
    rosen(b, M) {
      const holz = '#ece6d8';
      for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) b.add(wbox(0.05, 1.0, 0.05, 0.01), holz, { parent: M, p: [sx * 0.42, 0.5, sz * 0.1] });
        for (let k = 0; k < 4; k++) b.add(tinyBox(0.02, 0.02, 0.22), holz, { parent: M, p: [sx * 0.42, 0.18 + k * 0.22, 0] });
      }
      for (const sz of [-1, 1]) b.add(torus3(0.42, 0.024, Math.PI, 5, 18), holz, { parent: M, p: [0, 1.0, sz * 0.1] });
      for (let k = 1; k < 8; k++) {
        const a = (k / 8) * Math.PI;
        b.add(tinyBox(0.02, 0.02, 0.22), holz, { parent: M, p: [Math.cos(a) * 0.42, 1.0 + Math.sin(a) * 0.42, 0] });
      }
      // Ranken mit Blättern und Rosen den Pfosten und dem Bogen entlang
      const pkt = [];
      for (let k = 0; k < 6; k++) for (const sx of [-1, 1]) pkt.push([sx * 0.42, 0.12 + k * 0.17, 0]);
      for (let k = 0; k <= 10; k++) {
        const a = (k / 10) * Math.PI;
        pkt.push([Math.cos(a) * 0.42, 1.0 + Math.sin(a) * 0.42, 0]);
      }
      pkt.forEach((p0, k) => {
        for (const [dx, dz] of [[0.05, 0.1], [-0.04, -0.1], [0.02, 0.12]]) b.add(sphere3(1, 6, 4), k % 3 ? '#3f7a30' : '#4f8f3a', { parent: M, p: [p0[0] + dx * 0.6, p0[1] + 0.02 * (k % 2), p0[2] + dz], s: [0.055, 0.02, 0.045], r: [0.3 * (k % 2 ? 1 : -1), k, 0], mat: 'detail' });
        if (k % 2 === 0) {
          const c = k % 4 ? '#d8283a' : '#f06a8a';
          b.add(sphere3(0.042, 8, 6), c, { parent: M, p: [p0[0], p0[1] + 0.03, p0[2] + 0.13], mat: 'detail' });
          b.add(sphere3(0.022, 6, 4), darker(c, 0.25), { parent: M, p: [p0[0], p0[1] + 0.045, p0[2] + 0.16], mat: 'detail' });
        }
      });
      // Rosenbüsche an den Füßen
      for (const sx of [-1, 1]) b.add(sphere3(1, 9, 6), '#3f7a30', { parent: M, p: [sx * 0.42, 0.1, 0.05], s: [0.16, 0.12, 0.14] });
    },
    // feiner: Vogeltränke mit Moos und Steinen, zweiter Vogel
    vogel(b, M, pr) {
      alt3.vogel(b, M, pr);
      for (const [x, z, r] of [[0.28, 0.16, 0.06], [-0.26, 0.12, 0.05], [0.1, -0.27, 0.05]]) b.add(sphere3(1, 7, 5), '#8e8a80', { parent: M, p: [x, 0.03, z], s: [r * 1.2, r * 0.7, r] });
      for (const [x, z] of [[0.12, 0.2], [-0.18, -0.12]]) b.add(sphere3(1, 7, 4), '#5a7a3a', { parent: M, p: [x, 0.085, z], s: [0.07, 0.015, 0.05], mat: 'detail' });
      b.add(sphere3(0.05, 8, 6), '#6a7a8a', { parent: M, p: [-0.3, 0.86, -0.08], s: [1.3, 0.9, 0.9] });
      b.add(sphere3(0.034, 8, 6), '#6a7a8a', { parent: M, p: [-0.36, 0.91, -0.08] });
      b.add(horn3(0.035, 0.01, 4), '#e8a040', { parent: M, p: [-0.395, 0.91, -0.08], r: [0, 0, Math.PI / 2] });
    },
    // feiner: Sonnenuhr auf zwei Stufen, mit Blumen am Fuß
    uhr(b, M, pr) {
      b.add(wbox(0.64, 0.05, 0.64, 0.02), '#8e8678', { parent: M, p: [0, 0.025, 0], shade: 0.3 });
      alt3.uhr(b, M, pr);
      for (const [x, z, c] of [[0.27, 0.27, '#f0d040'], [-0.27, 0.25, '#e86a8a'], [0.28, -0.24, '#a080e0'], [-0.26, -0.27, '#f0f0e8']]) {
        b.add(sphere3(1, 7, 5), '#4f8f3a', { parent: M, p: [x, 0.08, z], s: [0.07, 0.05, 0.07] });
        for (let k = 0; k < 3; k++) b.add(sphere3(0.018, 5, 4), c, { parent: M, p: [x + Math.cos(k * 2.1) * 0.035, 0.12, z + Math.sin(k * 2.1) * 0.035], mat: 'detail' });
      }
    },
    // feiner: Regentonne mit Deckel halb offen und Blumentopf
    tonne(b, M, pr) {
      alt3.tonne(b, M, pr);
      b.add(cyl3(0.23, 0.23, 0.03, 14), '#6a4a2e', { parent: M, p: [-0.06, 0.66, -0.06], r: [0.25, 0, 0.12] });
      b.add(cyl3(0.07, 0.055, 0.1, 10), '#b86a3a', { parent: M, p: [-0.34, 0.05, 0.22] });
      for (let k = 0; k < 4; k++) b.add(sphere3(0.026, 6, 4), k % 2 ? '#e8d040' : '#f08040', { parent: M, p: [-0.34 + Math.cos(k * 1.6) * 0.035, 0.14, 0.22 + Math.sin(k * 1.6) * 0.035], mat: 'detail' });
      b.add(sphere3(1, 7, 5), '#4f8f3a', { parent: M, p: [-0.34, 0.11, 0.22], s: [0.06, 0.03, 0.06] });
    },
    // feiner: Vogelscheuche mit Halstuch und einer Krähe auf dem Arm
    scheuche(b, M, pr) {
      alt3.scheuche(b, M, pr);
      b.add(cyl3(0.12, 0.13, 0.05, 10), '#c83a3a', { parent: M, p: [0, 1.32, 0] });
      b.add(tinyBox(0.05, 0.12, 0.012), '#c83a3a', { parent: M, p: [0.06, 1.24, 0.12], r: [0, 0, 0.3] });
      const kx = -0.42;
      b.add(sphere3(0.07, 9, 7), '#22201e', { parent: M, p: [kx, 1.33, 0], s: [1.3, 0.9, 0.9] });
      b.add(sphere3(0.045, 8, 6), '#22201e', { parent: M, p: [kx - 0.08, 1.4, 0] });
      b.add(horn3(0.05, 0.013, 4), '#5a5048', { parent: M, p: [kx - 0.12, 1.4, 0], r: [0, 0, Math.PI / 2] });
      b.add(tinyBox(0.12, 0.02, 0.05), '#22201e', { parent: M, p: [kx + 0.1, 1.33, 0], r: [0, 0, 0.3] });
      b.add(sphere3(0.008, 4, 3), '#e8d040', { parent: M, p: [kx - 0.105, 1.41, 0.03], mat: 'detail' });
    },
    // feiner: Bienenstock mit Blumen ringsum und Honigtopf
    bienen(b, M, pr) {
      alt3.bienen(b, M, pr);
      for (const [x, z, c] of [[0.3, 0.26, '#f0d040'], [-0.3, 0.24, '#a080e0'], [0.32, -0.2, '#f08040']]) {
        b.add(sphere3(1, 7, 5), '#4f8f3a', { parent: M, p: [x, 0.07, z], s: [0.08, 0.06, 0.08] });
        for (let k = 0; k < 4; k++) b.add(sphere3(0.02, 5, 4), c, { parent: M, p: [x + Math.cos(k * 1.6) * 0.045, 0.12, z + Math.sin(k * 1.6) * 0.045], mat: 'detail' });
      }
      b.add(cyl3(0.06, 0.07, 0.1, 10), '#c8a060', { parent: M, p: [-0.3, 0.05, -0.18] });
      b.add(cyl3(0.065, 0.065, 0.02, 10), '#8a5a34', { parent: M, p: [-0.3, 0.11, -0.18] });
      for (const [x, y, z] of [[0.1, 0.98, 0.2], [-0.24, 0.7, 0.26], [0.36, 0.86, -0.06]]) b.add(sphere3(0.02, 5, 4), '#e8b830', { parent: M, p: [x, y, z], s: [1.3, 1, 1], mat: 'detail' });
    }
  });
}
if (typeof ZH_DEKO2 !== 'undefined') {
  const alt2 = Object.assign({}, ZH_DEKO2);
  Object.assign(ZH_DEKO2, {
    laterne(ctx) {
      box(ctx, -7, -4, 14, 4, 1, '#8e8a80');
      box(ctx, -5, -6, 10, 2.4, 0.6, '#a8a498');
      box(ctx, -1.3, -42, 2.6, 37, 0.6, '#34302a');
      box(ctx, -1.3, -42, 10, 1.6, 0.4, '#34302a');
      stroke(ctx, '#34302a', 0.9, [[1, -40], [3, -37], [1.5, -35]]);
      box(ctx, 6.4, -41, 1, 3, 0.3, '#34302a');
      poly(ctx, [[4, -36], [10, -36], [7, -39]], '#34302a');
      box(ctx, 4.3, -36, 5.4, 7, 1, '#ffcf70');
      oval(ctx, 7, -32.5, 1.4, 2.2, '#fff4c8');
      stroke(ctx, '#34302a', 0.7, [[5.6, -36], [5.6, -29]]);
      stroke(ctx, '#34302a', 0.7, [[8.4, -36], [8.4, -29]]);
      box(ctx, 3.8, -29.4, 6.4, 1.4, 0.4, '#34302a');
      for (let k = 0; k < 5; k++) oval(ctx, (k % 2 ? 1.6 : -1.6), -8 - k * 5, 2, 1.3, k % 2 ? '#3f7a30' : '#4f8f3a');
    },
    bank(ctx) {
      const holz = '#8a5a34';
      const eisen = '#34302a';
      for (const x of [-14, 13]) {
        box(ctx, x, -12, 1.6, 12, 0.4, eisen);
        box(ctx, x, -24, 1.6, 12, 0.4, eisen);
        stroke(ctx, eisen, 0.9, [[x + 0.8, -4], [x + 3, -6], [x + 0.8, -8]]);
      }
      for (let k = 0; k < 3; k++) box(ctx, -15, -24 + k * 3.4, 30, 2.8, 0.8, k % 2 ? holz : lighter(holz, 0.08));
      box(ctx, -15, -13, 30, 3.6, 1, lighter(holz, 0.1));
      box(ctx, -15, -9.6, 30, 1.2, 0.4, darker(holz, 0.2));
      box(ctx, -11, -15.4, 8, 3, 1.2, '#8a3a3a');
      box(ctx, 9, -4, 4, 4, 1, '#7a8a86');
      stroke(ctx, '#7a8a86', 0.9, [[12.6, -3], [15, -6]]);
    },
    rosen(ctx) {
      const holz = '#ece6d8';
      for (const x of [-14, 12]) box(ctx, x, -34, 2.4, 34, 0.6, holz);
      ctx.save();
      ctx.strokeStyle = holz;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(-0.8, -34, 13.6, Math.PI, 0);
      ctx.stroke();
      ctx.restore();
      for (let k = 0; k < 4; k++) for (const x of [-14.5, 11.5]) box(ctx, x, -6 - k * 8, 3.4, 1, 0.3, holz);
      const pkt = [];
      for (let k = 0; k < 6; k++) for (const x of [-12.8, 13.2]) pkt.push([x, -4 - k * 5.4]);
      for (let k = 0; k <= 8; k++) {
        const a = Math.PI + (k / 8) * Math.PI;
        pkt.push([-0.8 + Math.cos(a) * 13.6, -34 + Math.sin(a) * 13.6]);
      }
      pkt.forEach(([x, y], k) => {
        oval(ctx, x + 1.6, y, 2.2, 1.4, k % 3 ? '#3f7a30' : '#4f8f3a');
        oval(ctx, x - 1.6, y + 1, 2, 1.3, '#356a28');
        if (k % 2 === 0) {
          const c = k % 4 ? '#d8283a' : '#f06a8a';
          oval(ctx, x, y - 0.6, 1.9, 1.7, c);
          dot(ctx, x, y - 0.8, 0.8, 0.7, darker(c, 0.28));
        }
      });
      for (const x of [-12.8, 13.2]) oval(ctx, x, -2.5, 5, 3.4, '#3f7a30');
    },
    vogel(ctx, pr) {
      alt2.vogel(ctx, pr);
      for (const [x, r] of [[-10, 2.4], [9, 2]]) oval(ctx, x, -1, r * 1.2, r * 0.8, '#8e8a80');
      oval(ctx, -9, -28.5, 3.2, 2.3, '#6a7a8a');
      dot(ctx, -11.4, -30.4, 1.9, 1.9, '#6a7a8a');
      poly(ctx, [[-13, -30.8], [-15.4, -30.2], [-13, -29.6]], '#e8a040');
    },
    uhr(ctx, pr) {
      box(ctx, -12, -2.5, 24, 2.5, 0.8, '#8e8678');
      alt2.uhr(ctx, pr);
      for (const [x, c] of [[-11, '#e86a8a'], [11, '#f0d040']]) {
        oval(ctx, x, -3.5, 3, 2.2, '#4f8f3a');
        dot(ctx, x - 1, -4.5, 1, 1, c);
        dot(ctx, x + 1.2, -4, 1, 1, c);
      }
    },
    tonne(ctx, pr) {
      alt2.tonne(ctx, pr);
      poly(ctx, [[-9, -24], [9, -27], [9, -25.4], [-9, -22.6]], '#6a4a2e');
      box(ctx, -17, -5, 6, 5, 1, '#b86a3a');
      for (const [x, c] of [[-15.5, '#e8d040'], [-12.5, '#f08040']]) dot(ctx, x, -6.5, 1.3, 1.3, c);
    },
    scheuche(ctx, pr) {
      alt2.scheuche(ctx, pr);
      box(ctx, -6, -46.5, 12, 2.6, 1, '#c83a3a');
      oval(ctx, -15, -47.5, 3.6, 2.4, '#22201e');
      dot(ctx, -18, -49.5, 2.1, 2.1, '#22201e');
      poly(ctx, [[-19.6, -50], [-22.5, -49.3], [-19.6, -48.6]], '#5a5048');
      dot(ctx, -18.4, -50, 0.5, 0.5, '#e8d040');
    },
    bienen(ctx, pr) {
      alt2.bienen(ctx, pr);
      for (const [x, c] of [[-14, '#a080e0'], [14, '#f0d040']]) {
        oval(ctx, x, -3, 3.4, 2.6, '#4f8f3a');
        dot(ctx, x - 1.2, -4, 1.1, 1.1, c);
        dot(ctx, x + 1.2, -3.6, 1.1, 1.1, c);
      }
      box(ctx, -19, -6, 4, 5, 1, '#c8a060');
    }
  });
}

const ZB_TROPF = '<svg class="zb-tropf" viewBox="0 0 30 36"><path d="M15 1.5C22.6 1.5 28.5 7 28.5 14S22.6 26.5 15 26.5c-.9 0-1.8-.1-2.6-.2L8.6 33.6 8 24.9C4 22.7 1.5 18.7 1.5 14 1.5 7 7.4 1.5 15 1.5z" fill="#fffdf4" stroke="#241608" stroke-width="2"/>' +
  '<path d="M15 5c3.6 4.4 5.6 7 5.6 10a5.6 5.6 0 0 1-11.2 0C9.4 12 11.4 9.4 15 5z" fill="#3fa9f5" stroke="#12518c" stroke-width="1.5"/><path d="M12.2 15.2a2.9 2.9 0 0 0 2 2.8" fill="none" stroke="#e2f5ff" stroke-width="1.5" stroke-linecap="round"/></svg>';
// --- Schilder über den Beeten (seit 16.53, Teil 9): was wächst und wie lange noch, „Gießen!“ oder „Reif!“ -------------
// Kleine Schilder (HTML) über jedem bepflanzten Beet daheim und zu Besuch; Lage jedes Bild (nach render), Text
// nur bei Änderung. Nicht beim Bauen und nicht beim Laden einer Karte. Sie liegen über der Welt und unter allen
// Fenstern und Anzeigen (vor #hud im Dokument).
const ZB_SCHILD = { el: null, k: [] };
function zbSchildCss() {
  if (zbSchildCss.da) return;
  zbSchildCss.da = true;
  const st = document.createElement('style');
  st.textContent = '#zbSchilder{position:fixed;left:0;top:0;width:0;height:0;pointer-events:none}' +
    '#zbSchilder .zb-sl{position:absolute;left:0;top:0;white-space:nowrap;font-weight:700;font-size:11px;line-height:1.15;color:#f6eed6;' +
    'background:rgba(22,18,10,.74);border:1px solid rgba(232,210,150,.38);border-radius:7px;padding:2px 6px 3px;text-align:center;' +
    'text-shadow:0 1px 1px rgba(0,0,0,.6);will-change:transform}' +
    '#zbSchilder .zb-sl s{display:block;height:3px;margin-top:2px;border-radius:2px;background:rgba(255,255,255,.16);overflow:hidden;text-decoration:none}' +
    // oben grün das Wachstum, darunter blau das Wasser in der Erde (seit 16.66); hat es Wasser daneben, steht ein Tropfen davor
    '#zbSchilder .zb-sl s i{display:block;height:100%;background:linear-gradient(90deg,#c4ee7e,#74bf42)}' +
    '#zbSchilder .zb-sl s+s i{background:linear-gradient(90deg,#8cd8ff,#3f9de8)}' +
    '#zbSchilder .zb-gz span::before,#zbSchilder .zb-tr span::before{content:"";display:inline-block;width:8px;height:10px;margin:0 3px -1px 0;background:url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 16 20\'%3E%3Cpath d=\'M8 1.5C12 6.6 14.4 9.6 14.4 13a6.4 6.4 0 0 1-12.8 0C1.6 9.6 4 6.6 8 1.5z\' fill=\'%2358b4f4\' stroke=\'%23123a5c\' stroke-width=\'1.6\'/%3E%3C/svg%3E") center/contain no-repeat}' +
    '#zbSchilder .zb-tr span::before{background-image:url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 16 20\'%3E%3Cpath d=\'M8 1.5C12 6.6 14.4 9.6 14.4 13a6.4 6.4 0 0 1-12.8 0C1.6 9.6 4 6.6 8 1.5z\' fill=\'none\' stroke=\'%23ffb45a\' stroke-width=\'2\'/%3E%3Cpath d=\'M1.5 18.5L14.5 3.5\' stroke=\'%23ff7a4a\' stroke-width=\'2.2\'/%3E%3C/svg%3E")}' +
    '#zbSchilder .zb-sl.zb-tr{color:#ffd9a0;border-color:rgba(255,170,90,.7);background:rgba(64,30,8,.8)}' +
    '#zbSchilder .zb-sl.zb-tr s i{background:#a08a70}' +
    // seit 16.70: über trockenen Beeten hüpft ein großer Wassertropfen in einer Blase
    '#zbSchilder .zb-tropf{display:none;position:absolute;left:50%;bottom:100%;width:30px;height:36px;margin:0 0 1px -15px;animation:zb-durst 1.15s ease-in-out infinite}' +
    '#zbSchilder .zb-tr .zb-tropf{display:block}' +
    // in 2D liegen die Beete dicht hintereinander: nur der Tropfen, ohne Schild
    '#zbSchilder .zb-sl.zb-nur{background:none;border-color:transparent}#zbSchilder .zb-nur>:not(.zb-tropf){visibility:hidden}#zbSchilder .zb-nur .zb-tropf{bottom:2px}' +
    '#zbSchilder.zb-gast .zb-tropf{display:none}' + // gießen kann nur, wem das Beet gehört
    '@keyframes zb-durst{0%,100%{transform:translateY(0) scale(1)}45%{transform:translateY(-6px) scale(1.07,1.03)}}@media (prefers-reduced-motion:reduce){#zbSchilder .zb-tropf{animation:none}}' +
    '#zbSchilder .zb-sl.zb-reif{color:#e2ffbe;border-color:rgba(150,230,110,.7);background:rgba(20,46,12,.8)}';
  document.head.appendChild(st);
}
function zbSchilder() {
  const p = game.player;
  const s = p && game.running && !p.dead ? zhSlotAt(p.x, p.y) : -1;
  const B = s >= 0 && typeof zhBesuchHier === 'function' ? zhBesuchHier(p, s) : null;
  const own = s >= 0 && !B && zhSlotOf(p.name) === s;
  // während eines Überfalls daheim aus (16.53.2): die Schilder liegen über der Welt und verdeckten die Plünderer
  const L = typeof zuLauf === 'function' ? zuLauf(s) : null;
  const kampf = !!L && L.ph === 'lauf';
  let aus = s < 0 || !ZH.beete || (typeof ZBK !== 'undefined' && ZBK.an) || kampf || (typeof MAPLOAD !== 'undefined' && MAPLOAD.on);
  const D = aus ? null : own ? zhLesen(p) : B && B.dat;
  const beet = D ? D.beet : null;
  const plus = D ? D.plus || 0 : 0;
  if (!beet) aus = true;
  if (aus) {
    if (ZB_SCHILD.el && !ZB_SCHILD.el.hidden) ZB_SCHILD.el.hidden = true;
    return;
  }
  if (!ZB_SCHILD.el) {
    zbSchildCss();
    ZB_SCHILD.el = document.createElement('div');
    ZB_SCHILD.el.id = 'zbSchilder';
    // über der Welt, unter der Oberfläche (#hud und alles danach): gleiche Ebene, Reihenfolge im Dokument
    const hud = document.getElementById('hud');
    if (hud && hud.parentNode) hud.parentNode.insertBefore(ZB_SCHILD.el, hud);
    else document.body.appendChild(ZB_SCHILD.el);
  }
  const box0 = ZB_SCHILD.el;
  if (box0.hidden) box0.hidden = false;
  if (box0.className !== (B ? 'zb-gast' : '')) box0.className = B ? 'zb-gast' : '';
  const now = Date.now();
  const W = innerWidth;
  const H = innerHeight;
  const v3 = typeof V3 !== 'undefined' && V3.on;
  const weg = zgWegSet();
  for (let i = 0; i < ZH.beete.n; i++) {
    let el = ZB_SCHILD.k[i];
    const b = beet[i];
    const da = b && ZH.saatBy[b.c] && zhBeetDa(i, plus) && !weg.has('b' + i);
    if (!da) {
      if (el && el.style.display !== 'none') el.style.display = 'none';
      continue;
    }
    const L = zhBeetAt(s, i);
    const q = v3 ? zbBildschirm(L.x, L.y, 0.95) : zbBildschirm(L.x, L.y - 26, 0);
    if (!q || !Number.isFinite(q.x) || q.x < -80 || q.x > W + 80 || q.y < -40 || q.y > H + 40) {
      if (el && el.style.display !== 'none') el.style.display = 'none';
      continue;
    }
    if (!el) {
      el = document.createElement('div');
      el.className = 'zb-sl';
      el.innerHTML = '<span></span><s><i></i></s><s><i></i></s>' + ZB_TROPF;
      box0.appendChild(el);
      ZB_SCHILD.k[i] = el;
    }
    if (el.style.display === 'none') el.style.display = '';
    const S = zhBeetStand(b, now);
    // längs gedreht ist ein Beet schmal, daneben steht oft gleich das nächste: ohne Namen, was wächst, sieht man ja
    // (seit 16.70 auch, wenn der lange Text breiter wäre als das Beet auf dem Bildschirm – sonst läge er über dem Nachbarn)
    const lang = S.reif ? `${S.c.name} · Reif!` : S.trocken ? `${S.c.name} · kein Wasser` : `${S.c.name} ${zhUhr(S.rest)}`;
    const r = L.lang ? null : v3 ? zbBildschirm(L.x + 1.5 * TILE, L.y, 0.95) : zbBildschirm(L.x + 1.5 * TILE, L.y - 26, 0);
    const platz = r ? (r.x - q.x) * 2 : 0;
    el.__k = !r || platz < lang.length * 5.7 + (S.trocken ? 26 : 14) + (el.__k ? 8 : 0);
    const t = !el.__k ? lang : S.reif ? 'Reif!' : S.trocken ? 'trocken' : zhUhr(S.rest);
    const cls = 'zb-sl' + (S.reif ? ' zb-reif' : S.trocken ? (el.__k && !v3 && !B ? ' zb-tr zb-nur' : ' zb-tr') : b.gz ? ' zb-gz' : '');
    if (el.__t !== t) {
      el.__t = t;
      el.firstChild.textContent = t;
    }
    if (el.className !== cls) el.className = cls;
    const w = S.reif ? '100%' : (S.k * 100).toFixed(1) + '%';
    if (el.__w !== w) {
      el.__w = w;
      el.children[1].firstChild.style.width = w;
      el.children[1].style.display = S.reif ? 'none' : '';
    }
    const n = S.nass && !b.gz ? Math.ceil(S.feucht * 40) * 2.5 + '%' : '';
    if (el.__n !== n) {
      el.__n = n;
      el.children[2].firstChild.style.width = n || '0';
      el.children[2].style.display = n ? '' : 'none';
    }
    el.style.transform = `translate(${q.x.toFixed(1)}px,${q.y.toFixed(1)}px) translate(-50%,-100%)`;
  }
}
if (typeof render === 'function') {
  const _zbRender = render;
  // eslint-disable-next-line no-global-assign
  render = function () {
    const r = _zbRender.apply(this, arguments);
    try { zbSchilder(); } catch (err) { /* ohne Schilder */ }
    return r;
  };
}
