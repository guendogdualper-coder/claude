// Zuhause Teil 6 (seit 16.50): Bauen wie in einem Aufbauspiel – Beete, Kübel und Schmuck im eigenen Tal frei auf das
// Kachelraster setzen (grün = frei, rot = belegt), vier Beete mehr zum Bauen, vier neue Saaten mit Gartenrezepten,
// Pflanzen mit eigener Gestalt je Art und einem Schild am Beet, Ernte mit aufsteigenden Früchten und feinerer Schmuck
// draußen (neu: Gartenlaterne, Gartenbank, Rosenbogen). Lädt nach zuhause.js.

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
function zbSchild3(A, cid) {
  const F = ZB_FARBE[cid] || ['#c8a060', '#4a8a3a'];
  const x = -1.27;
  const z = 0.29;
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

// --- Bauen-Modus ------------------------------------------------------------------------------------------------------
// Im eigenen Tal: Stücke greifen (Maus oder Finger), auf dem Raster ziehen und loslassen. Ein Raster zeigt, wo gebaut
// werden darf (hell), was schon steht (gold) und ob der neue Platz frei ist (grün) oder nicht (rot). In 3D folgt dem
// Zeiger das Modell des Stücks, in 2D sein Bild; das Stück selbst ist so lange ausgeblendet (zhVersteckt).
const ZHB = { an: false, s: -1, griff: null, cv: null, gitter: null, tex: null, geist: null, zoom: null, sig: '', hover: false, werkzeug: 'ziehen' };
function zbEigenesTal() {
  const p = game.player;
  if (!p || !game.running || p.dead || (typeof WAECHTER !== 'undefined' && WAECHTER)) return -1;
  const s = zhSlotAt(p.x, p.y);
  if (s < 0 || zhBesuchHier(p, s) || zhSlotOf(p.name) !== s) return -1;
  return s;
}
const zbDrei = () => typeof V3 !== 'undefined' && V3.on;
function zhBauStart() {
  const s = zbEigenesTal();
  if (s < 0 || ZHB.an) return;
  zbCss();
  ZHB.an = true;
  ZHB.s = s;
  ZHB.griff = null;
  ZHB.zoom = null;
  if (zbDrei() && typeof v3Shoulder === 'function' && !v3Shoulder() && typeof v3SetZoom === 'function') {
    ZHB.zoom = V3.zoomMul || 1;
    v3SetZoom(Math.max(ZHB.zoom, 1.7));
  }
  zbGitterNeu();
  zh.key = '';
  if (typeof zhMsg === 'function') zhMsg('Bauen · Beete, Kübel und Schmuck greifen und an einen freien Platz ziehen');
}
function zhBauEnde() {
  if (!ZHB.an) return;
  if (ZHB.griff) zbLoslassen(false);
  ZHB.an = false;
  ZHB.werkzeug = 'ziehen';
  zbGitterWeg();
  zbGeistWeg();
  if (ZHB.zoom != null && zbDrei() && typeof v3SetZoom === 'function') v3SetZoom(ZHB.zoom);
  ZHB.zoom = null;
  if (renderer && renderer.canvas) renderer.canvas.style.cursor = '';
  zh.key = '';
  if (typeof saveGame === 'function') saveGame();
}
function zbTeile() {
  const Z = zhState(game.player);
  return zhTeile(ZHB.s, Z.dk, Z.plus || 0);
}
// Zeiger → Kacheln ab der Mitte des Tals (mit Bruchteil)
function zbWelt(e) {
  const w = typeof screenToWorld === 'function' ? screenToWorld(e.clientX, e.clientY) : null;
  if (!w || !isFinite(w.x) || !isFinite(w.y)) return null;
  const R = zhRect(ZHB.s);
  return { fx: w.x / TILE - R.cx, fy: w.y / TILE - R.cy };
}
// welches Stück liegt unter dem Zeiger? Hohe Stücke auch etwas oberhalb ihrer Kachel (sie ragen ins Bild)
function zbTreffer(fx, fy) {
  let best = null;
  let bd = 0.5;
  for (const T of zbTeile()) {
    // seit 16.57 auch Haus, Goldmine, Mauern und Türme (zuhause-land.js): eigene Höhe T.hoch
    const hoch = T.hoch != null ? T.hoch : T.art === 'beet' ? 0.3 : T.art === 'kuebel' ? 0.6 : 1.1;
    const dx = Math.max(T.tx - fx, 0, fx - (T.tx + T.w));
    const dy = Math.max(T.ty - hoch - fy, 0, fy - (T.ty + T.h));
    const d = Math.hypot(dx, dy);
    if (d < bd) {
      bd = d;
      best = T;
    }
  }
  return best;
}
function zbPasst(T, tx, ty, mein) {
  if (T.passt) return T.passt(tx, ty);
  for (let y = 0; y < T.h; y++) for (let x = 0; x < T.w; x++) if (!zhKachelFrei(ZHB.s, tx + x, ty + y, mein)) return false;
  return true;
}
// Stück als Requisit an einer Stelle (wie zhDekoAnwenden es stellt)
function zbProp(T, tx, ty) {
  if (T.prop) return T.prop(tx, ty);
  const R = zhRect(ZHB.s);
  const Z = zhState(game.player);
  if (T.art === 'beet') return { type: 'zhbeet', roof: zhRahmen(zhGs(Z)), x: (R.cx + tx + ZH.beete.breit / 2) * TILE, y: (R.cy + ty + 0.5) * TILE };
  if (T.art === 'kuebel') return { type: 'planter', roof: T.stueck, x: (R.cx + tx + 0.5) * TILE, y: (R.cy + ty + 0.4) * TILE };
  const g = T.stueck === 'brunnen';
  return { type: 'zhdeko', roof: T.stueck, x: (R.cx + tx + (g ? 1 : 0.5)) * TILE, y: (R.cy + ty + (g ? 1.25 : 0.75)) * TILE };
}
function zbDown(e) {
  // seit 16.51: mit den Werkzeugen Mauer, Tor und Abreißen greift man keine Stücke (zuhause-ueberfall.js)
  if (!ZHB.an || ZHB.werkzeug !== 'ziehen' || !renderer || e.target !== renderer.canvas) return;
  if (e.pointerType === 'mouse' && e.button !== 0) return;
  if (zbEigenesTal() !== ZHB.s) return;
  // seit 16.57: ein angetipptes Stück hängt am nächsten Tippen – dorthin rückt es, beim Loslassen steht es (ziehen geht
  // dabei weiter); so geht Versetzen am Handy, ohne dass der Finger das Stück verdeckt
  const GT = ZHB.griff;
  if (GT) {
    if (!GT.trag || GT.id != null) return;
    const q = zbWelt(e);
    if (!q) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    try { renderer.canvas.setPointerCapture(e.pointerId); } catch (err) { /* Finger schon weg */ }
    GT.id = e.pointerId;
    GT.gx = GT.T.w / 2;
    GT.gy = GT.T.h / 2;
    zbZiel(GT, q);
    return;
  }
  const q = zbWelt(e);
  const T = q && zbTreffer(q.fx, q.fy);
  // daneben: das Spiel bekommt den Klick (laufen, Kamera drehen)
  if (!T) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  try { renderer.canvas.setPointerCapture(e.pointerId); } catch (err) { /* Finger schon weg */ }
  const R = zhRect(ZHB.s);
  const mein = new Set(T.blk.map(([dx, dy]) => (R.cy + dy) * MAP_W + (R.cx + dx)));
  ZHB.griff = { T, id: e.pointerId, gx: q.fx - T.tx, gy: q.fy - T.ty, tx: T.tx, ty: T.ty, ok: true, mein, trag: false, t0: performance.now() };
  game.world.zhVersteckt = T.key;
  zh.showKey = '';
  zhShowUpdate();
  zbGeistNeu(T);
  zbGitterMalen();
  renderer.canvas.style.cursor = 'grabbing';
  zh.key = '';
  if (typeof anTon === 'function') anTon('schwung_leicht', { vol: 0.25 }, 'item');
}
function zbMove(e) {
  if (!ZHB.an) return;
  const G = ZHB.griff;
  if (!G) {
    // Maus: Greifhand über einem Stück
    if (ZHB.werkzeug !== 'ziehen' || e.pointerType !== 'mouse' || !renderer || e.target !== renderer.canvas) return;
    const q = zbWelt(e);
    const h = !!(q && zbTreffer(q.fx, q.fy));
    if (h !== ZHB.hover) {
      ZHB.hover = h;
      renderer.canvas.style.cursor = h ? 'grab' : '';
    }
    return;
  }
  // getragen (seit 16.57): mit der Maus zeigt der Platz unter dem Zeiger schon, wo es hinkäme
  if (G.trag && G.id == null) {
    if (e.pointerType !== 'mouse' || !renderer || e.target !== renderer.canvas) return;
    const q = zbWelt(e);
    if (q) zbZiel(Object.assign(G, { gx: G.T.w / 2, gy: G.T.h / 2 }), q);
    return;
  }
  if (e.pointerId !== G.id) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  const q = zbWelt(e);
  if (!q) return;
  zbZiel(G, q);
}
// Ziel des gegriffenen Stücks unter dem Zeiger (Kacheln mit Bruchteil): Raster, Geist und Farbe neu
function zbZiel(G, q) {
  const T = G.T;
  const tx = Math.max(-ZH.hw, Math.min(ZH.hw - T.w + 1, Math.round(q.fx - G.gx)));
  const ty = Math.max(-ZH.hh, Math.min(ZH.hh - T.h, Math.round(q.fy - G.gy)));
  if (tx === G.tx && ty === G.ty) return;
  G.tx = tx;
  G.ty = ty;
  const ok = zbPasst(T, tx, ty, G.mein);
  if (ok !== G.ok) zh.key = '';
  G.ok = ok;
  if (ZHB.geist && ZHB.geistOk !== ok) zbGeistNeu(T, ok);
  zbGeistSetzen();
  zbGitterMalen();
}
function zbUp(e) {
  const G = ZHB.griff;
  if (!G || e.pointerId !== G.id) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  // seit 16.57: nur angetippt (nicht verschoben) – das Stück bleibt in der Hand, das nächste Tippen stellt es ab
  if (e.type === 'pointerup' && !G.trag && G.tx === G.T.tx && G.ty === G.T.ty) {
    G.trag = true;
    G.id = null;
    zh.key = '';
    return;
  }
  if (e.type === 'pointerup' && G.trag && !G.ok) {
    // getragen und kein Platz: weiter tragen
    G.id = null;
    if (typeof zhMsg === 'function') zhMsg('Hier ist kein Platz – tippe auf einen grünen Platz.');
    zh.key = '';
    return;
  }
  zbLoslassen(e.type === 'pointerup');
}
function zbLoslassen(setzen) {
  const G = ZHB.griff;
  ZHB.griff = null;
  if (!G) return;
  const p = game.player;
  const bewegt = G.tx !== G.T.tx || G.ty !== G.T.ty;
  if (setzen && G.ok && bewegt && p) {
    const Z = zhState(p);
    // Mauern und Türme (seit 16.57) stellen sich selbst um (T.setzen), alles andere über die Lage im Tal
    if (G.T.setzen) G.T.setzen(G.tx, G.ty);
    else Z.lage = Object.assign({}, Z.lage || {}, { [G.T.key]: [G.tx, G.ty] });
    const pr = zbProp(G.T, G.tx, G.ty);
    if (typeof particles === 'function') particles(pr.x, pr.y - 4, { count: 14, color: ['#d8c8a0', '#a8916a', '#fff6d8'], angle: -Math.PI / 2, spread: 2.4, speed: [14, 40], life: [0.4, 0.8], size: [1.4, 2.6], drag: 1.8, jitter: 18 });
    if (typeof anTon === 'function') anTon('block', { vol: 0.3 }, 'item');
    if (typeof saveGame === 'function') saveGame();
  } else if (setzen && !G.ok && typeof zhMsg === 'function') zhMsg('Hier ist kein Platz – das Stück bleibt, wo es war.');
  game.world.zhVersteckt = '';
  zh.showKey = '';
  zhShowUpdate();
  zbGeistWeg();
  zbGitterMalen();
  if (renderer && renderer.canvas) renderer.canvas.style.cursor = '';
  ZHB.hover = false;
  zh.key = '';
}
if (typeof window !== 'undefined') {
  window.addEventListener('pointerdown', (e) => { try { zbDown(e); } catch (err) { console.warn('Bauen:', err); } }, true);
  window.addEventListener('pointermove', (e) => { try { zbMove(e); } catch (err) { console.warn('Bauen:', err); } }, true);
  window.addEventListener('pointerup', (e) => { try { zbUp(e); } catch (err) { console.warn('Bauen:', err); } }, true);
  window.addEventListener('pointercancel', (e) => { try { zbUp(e); } catch (err) { console.warn('Bauen:', err); } }, true);
  window.addEventListener('keydown', (e) => {
    if (!ZHB.an || e.key !== 'Escape') return;
    if (ZHB.griff) zbLoslassen(false);
    else zhBauEnde();
  });
}

// Raster: eine Leinwand je Tal (16 Punkte je Kachel); 3D als flache Fläche knapp über dem Boden, 2D direkt in der Welt
function zbGitterNeu() {
  zbGitterWeg();
  const R = zhRect(ZHB.s);
  const cv = document.createElement('canvas');
  cv.width = R.w * 16;
  cv.height = R.h * 16;
  ZHB.cv = cv;
  if (zbDrei() && typeof THREE !== 'undefined' && V3.scene) {
    const tex = new THREE.CanvasTexture(cv);
    tex.anisotropy = 4;
    const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(R.w, R.h), mat);
    m.rotation.x = -Math.PI / 2;
    m.position.set(R.x + R.w / 2, 0.04, R.y + R.h / 2);
    m.renderOrder = 3;
    m.frustumCulled = false;
    V3.scene.add(m);
    ZHB.gitter = m;
    ZHB.tex = tex;
  }
  zbGitterMalen();
}
function zbGitterWeg() {
  if (ZHB.gitter) {
    if (ZHB.gitter.parent) ZHB.gitter.parent.remove(ZHB.gitter);
    ZHB.gitter.geometry.dispose();
    ZHB.gitter.material.dispose();
  }
  if (ZHB.tex) ZHB.tex.dispose();
  ZHB.gitter = null;
  ZHB.tex = null;
  ZHB.cv = null;
}
function zbGitterMalen() {
  const cv = ZHB.cv;
  if (!cv || ZHB.s < 0) return;
  const s = ZHB.s;
  const R = zhRect(s);
  const g = cv.getContext('2d');
  const K = 16;
  g.clearRect(0, 0, cv.width, cv.height);
  const teile = zbTeile();
  const G = ZHB.griff;
  const belegt = new Map();
  for (const T of teile) for (const [dx, dy] of T.blk) belegt.set(dx + ',' + dy, T);
  for (let y = 0; y < R.h; y++) {
    for (let x = 0; x < R.w; x++) {
      const ox = R.x + x - R.cx;
      const oy = R.y + y - R.cy;
      const T = belegt.get(ox + ',' + oy);
      if (T) {
        g.fillStyle = G && G.T.key === T.key ? 'rgba(255,255,255,0.14)' : 'rgba(255,206,100,0.3)';
        g.fillRect(x * K + 1, y * K + 1, K - 2, K - 2);
        continue;
      }
      if (!zhKachelFrei(s, ox, oy, null)) continue;
      g.fillStyle = 'rgba(255,255,255,0.08)';
      g.fillRect(x * K + 1, y * K + 1, K - 2, K - 2);
      g.strokeStyle = 'rgba(255,255,255,0.34)';
      g.lineWidth = 1;
      g.strokeRect(x * K + 1.5, y * K + 1.5, K - 3, K - 3);
    }
  }
  // Umrisse der Stücke (gold), das gegriffene gestrichelt an seinem alten Platz (Mauern und Türme malt zuGitterMalen)
  for (const T of teile) {
    const weg = G && G.T.key === T.key;
    if (T.rahmen === false && !weg) continue;
    g.strokeStyle = weg ? 'rgba(255,255,255,0.7)' : 'rgba(255,214,120,0.9)';
    g.lineWidth = 2;
    g.setLineDash(weg ? [4, 3] : []);
    g.strokeRect((T.tx + R.cx - R.x) * K + 1, (T.ty + R.cy - R.y) * K + 1, T.w * K - 2, T.h * K - 2);
  }
  g.setLineDash([]);
  if (G) {
    // Ziel: Fläche mit einem Saum ringsum, damit Grün oder Rot auch unter dem gegriffenen Stück hervorschaut
    const x0 = (G.tx + R.cx - R.x) * K;
    const y0 = (G.ty + R.cy - R.y) * K;
    const m = 5;
    g.fillStyle = G.ok ? 'rgba(70,225,110,0.42)' : 'rgba(240,70,60,0.5)';
    g.fillRect(x0 - m, y0 - m, G.T.w * K + 2 * m, G.T.h * K + 2 * m);
    g.fillStyle = G.ok ? 'rgba(70,225,110,0.5)' : 'rgba(240,70,60,0.55)';
    g.fillRect(x0, y0, G.T.w * K, G.T.h * K);
    g.strokeStyle = G.ok ? 'rgba(190,255,205,1)' : 'rgba(255,185,175,1)';
    g.lineWidth = 3;
    g.strokeRect(x0 - m + 1.5, y0 - m + 1.5, G.T.w * K + 2 * m - 3, G.T.h * K + 2 * m - 3);
  }
  // seit 16.51: Mauern, Tore und der gerade gezogene Mauerzug (zuhause-ueberfall.js)
  if (typeof zuGitterMalen === 'function') zuGitterMalen(g, R, K);
  if (ZHB.tex) ZHB.tex.needsUpdate = true;
  ZHB.sig = (game.world.zhSig && game.world.zhSig[s]) || '';
}
// 3D: das gegriffene Stück als eigenes Modell, etwas angehoben, grünlich (frei) oder rötlich (belegt) getönt
function zbGeistNeu(T, ok = true) {
  zbGeistWeg();
  if (!zbDrei() || typeof Bake3 === 'undefined' || typeof tplProp === 'undefined' || typeof PROP3 === 'undefined') return;
  // eigenes Modell (seit 16.57: das Haus)
  if (T.geist3) {
    const grp = T.geist3(ok);
    if (!grp) return;
    grp.frustumCulled = false;
    V3.scene.add(grp);
    ZHB.geist = grp;
    ZHB.geistOk = ok;
    zbGeistSetzen();
    return;
  }
  const pr = zbProp(T, T.tx, T.ty);
  if (!PROP3[pr.type]) return;
  const geos = new Bake3(false).addTemplate(tplProp(pr), placeAt(0, -0.25, 0), ok ? [0.88, 1.18, 0.9] : [1.45, 0.62, 0.58]).build();
  const grp = new THREE.Group();
  for (const key of Object.keys(geos)) if (geos[key]) worldMesh(grp, key, geos[key], false);
  grp.frustumCulled = false;
  V3.scene.add(grp);
  ZHB.geist = grp;
  ZHB.geistOk = ok;
  zbGeistSetzen();
}
function zbGeistSetzen() {
  const G = ZHB.griff;
  if (!ZHB.geist || !G) return;
  const pr = zbProp(G.T, G.tx, G.ty);
  ZHB.geist.position.set(pr.x * U3, 0.12, pr.y * U3);
}
function zbGeistWeg() {
  if (!ZHB.geist) return;
  if (typeof disposeTree === 'function') disposeTree(ZHB.geist);
  else if (ZHB.geist.parent) ZHB.geist.parent.remove(ZHB.geist);
  ZHB.geist = null;
}
// 2D: Raster und Bild des gegriffenen Stücks auf dem Boden (vor den Figuren gezeichnet)
if (typeof drawDuelArena === 'function') {
  const _zbDuel = drawDuelArena;
  // eslint-disable-next-line no-global-assign
  drawDuelArena = function (ctx, marksOnly) {
    _zbDuel(ctx, marksOnly);
    if (!ZHB.an || marksOnly || zbDrei() || !ZHB.cv) return;
    try {
      const R = zhRect(ZHB.s);
      ctx.save();
      ctx.drawImage(ZHB.cv, R.x * TILE, R.y * TILE, R.w * TILE, R.h * TILE);
      const G = ZHB.griff;
      if (G && typeof propSprite === 'function') {
        const pr = zbProp(G.T, G.tx, G.ty);
        if (typeof PROP_ART !== 'undefined' && typeof PROP_ART[pr.type] === 'function') {
          const sp = propSprite(pr);
          ctx.globalAlpha = 0.88;
          ctx.drawImage(sp.img, pr.x + sp.bounds.x, pr.y + sp.bounds.y - 5, sp.bounds.w, sp.bounds.h);
        }
      }
      ctx.restore();
    } catch (err) { /* nächstes Bild */ }
  };
}
// Anzeige oben links im Bauen-Modus: was zu tun ist, ein weiteres Beet bauen, Fertig
if (typeof zhHud === 'function') {
  const _zbHud = zhHud;
  // eslint-disable-next-line no-global-assign
  zhHud = function () {
    if (ZHB.an && zbEigenesTal() !== ZHB.s) zhBauEnde();
    if (!ZHB.an || !zh.el) {
      if (zh.el) {
        zh.el.classList.remove('zb-bau');
        zh.el.style.maxHeight = '';
      }
      return _zbHud();
    }
    const p = game.player;
    const Z = zhState(p);
    const k = Z.plus || 0;
    const K = ZH.beete.kauf[k];
    const gs = zhGs(Z);
    const G = ZHB.griff;
    const zu = typeof zuBauHud === 'function' ? zuBauHud(p) : null;
    const key = ['bau', k, gs, K && p.gold >= K.preis ? 1 : 0, G ? G.T.key + ':' + G.ok + ':' + !!G.trag : '', zu ? zu.key : ''].join('|');
    if (key !== zh.key) {
      zh.key = key;
      const nr = ZH.beete.basis + k + 1;
      const kauf = !K ? '' : gs >= K.gs ? `<button type="button" data-zh="beetkauf"${p.gold >= K.preis ? '' : ' disabled'}>Beet ${nr} bauen · ${zhGold(K.preis)} Gold</button>`
        : `<small class="zb-klein">Beet ${nr}: bauen ab Gartenstufe ${K.gs}</small>`;
      // seit 16.57: angetippt und getragen – „Tippe auf den neuen Platz“, Abbrechen
      const zeile = G && G.trag ? `${zhEsc(G.T.name || 'Stück')} · tippe auf den neuen Platz` : G ? (G.ok ? 'Loslassen zum Abstellen' : 'Hier ist kein Platz')
        : zu && zu.zeile ? zu.zeile : 'Antippen und auf einen freien Platz tippen – oder greifen und ziehen';
      const ab = G && G.trag ? '<div class="zh-b"><button type="button" data-zh="tragab">Abbrechen</button></div>' : '';
      zh.el.innerHTML = `<div class="zb-kopf"><div class="zh-t">Bauen</div><button type="button" data-zh="fertig">Fertig</button></div>${zu ? zu.oben : ''}` +
        `<div class="zh-l">${zeile}</div>${ab}${G && G.trag ? '' : (zu ? zu.unten : '') + (zu && zu.ohneBeet ? '' : `<div class="zh-b">${kauf}</div>`)}`;
      zh.el.classList.add('zb-bau');
      zh.placeAt = 0;
    }
    if (zh.el.hidden) {
      zh.el.hidden = false;
      zh.placeAt = 0;
    }
    // neues Beet gebaut oder etwas umgestellt: Raster neu
    const sig = (game.world.zhSig && game.world.zhSig[ZHB.s]) || '';
    if (sig !== ZHB.sig && !G) zbGitterMalen();
    const now = performance.now();
    if (!zh.placeAt || now - zh.placeAt > 2000) {
      zh.placeAt = now;
      zhHudPlace(zh.el);
      zh.el.style.maxHeight = Math.max(150, innerHeight - (parseFloat(zh.el.style.top) || 60) - 6) + 'px';
    }
  };
}

// --- Schilder über den Beeten (seit 16.53, Teil 9): was wächst und wie lange noch, „Gießen!“ oder „Reif!“ -------------
// Kleine Schilder (HTML) über jedem bepflanzten Beet im eigenen Tal und zu Besuch; Lage jedes Bild (nach render), Text
// nur bei Änderung. Nicht im Bauen-Modus und nicht beim Laden einer Karte. Sie liegen über der Welt und unter allen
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
    '#zbSchilder .zb-sl s i{display:block;height:100%;background:linear-gradient(90deg,#7ed0ff,#3f9de8)}' +
    '#zbSchilder .zb-sl.zb-tr{color:#ffd9a0;border-color:rgba(255,170,90,.7);background:rgba(64,30,8,.8)}' +
    '#zbSchilder .zb-sl.zb-tr s i{background:#a08a70}' +
    '#zbSchilder .zb-sl.zb-reif{color:#e2ffbe;border-color:rgba(150,230,110,.7);background:rgba(20,46,12,.8)}';
  document.head.appendChild(st);
}
function zbSchilder() {
  const p = game.player;
  const s = p && game.running && !p.dead ? zhSlotAt(p.x, p.y) : -1;
  const B = s >= 0 && typeof zhBesuchHier === 'function' ? zhBesuchHier(p, s) : null;
  const own = s >= 0 && !B && zhSlotOf(p.name) === s;
  const beet = own ? zhState(p).beet : B && B.dat ? B.dat.beet : null;
  const plus = own ? zhState(p).plus || 0 : B && B.dat ? B.dat.plus || 0 : 0;
  // während eines Überfalls im Tal aus (16.53.2): die Schilder liegen über der Welt und verdeckten die Plünderer
  const kampf = typeof ZUL !== 'undefined' && ZUL && ZUL.s === s && ZUL.ph === 'lauf';
  const aus = !beet || !ZH.beete || ZHB.an || kampf || (typeof MAPLOAD !== 'undefined' && MAPLOAD.on);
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
  const now = Date.now();
  const W = innerWidth;
  const H = innerHeight;
  const v3 = typeof V3 !== 'undefined' && V3.on;
  for (let i = 0; i < ZH.beete.n; i++) {
    let el = ZB_SCHILD.k[i];
    const b = beet[i];
    const da = b && ZH.saatBy[b.c] && zhBeetDa(i, plus) && !(game.world && game.world.zhVersteckt === 'b' + i);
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
      el.innerHTML = '<span></span><s><i></i></s>';
      box0.appendChild(el);
      ZB_SCHILD.k[i] = el;
    }
    if (el.style.display === 'none') el.style.display = '';
    const S = zhBeetStand(b, now);
    const t = S.reif ? `${S.c.name} · Reif!` : S.trocken ? `${S.c.name} · Gießen!` : `${S.c.name} ${zhUhr(S.rest)}`;
    const cls = 'zb-sl' + (S.reif ? ' zb-reif' : S.trocken ? ' zb-tr' : '');
    if (el.__t !== t) {
      el.__t = t;
      el.firstChild.textContent = t;
    }
    if (el.className !== cls) el.className = cls;
    const w = S.reif ? '100%' : (S.k * 100).toFixed(1) + '%';
    if (el.__w !== w) {
      el.__w = w;
      el.lastChild.firstChild.style.width = w;
      el.lastChild.style.display = S.reif ? 'none' : '';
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
