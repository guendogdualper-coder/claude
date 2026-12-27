'use strict';
// Umstellen (seit 16.64, Teil 18): etwas antippen, „Umstellen“ – und nur dieses eine Stück hängt am Zeiger. Kein Baumenü, kein anderer
// Ausschnitt, kein Laden: Das Spielbild bleibt, wie es ist, und danach geht es sofort weiter.
// - Maus: Das Stück folgt dem Zeiger, ein Klick stellt es ab. Rechte Taste ziehen oder WASD verschiebt das Bild, R dreht, Esc bricht ab.
// - Handy: Das Stück ziehen (oder auf den neuen Platz tippen); daneben stehen ✓, ✗ und ↻. Daneben ziehen verschiebt das Bild.
// Regeln, Vorschau und das Modell am Zeiger kommen aus dem Baukasten (ZBK in zuhause-baukasten.js, Bilder in zuhause-bauansicht.js).
// Dessen Gesten, Tasten, Leiste und Markierungen fragen zuerst hier nach (ZUM.an).
const ZUM = {
  an: false, el: null, h: '',
  f: null, // Finger auf dem Bild: { id, art: zieh | schwenk, x0, y0, bewegt }
  zwei: null, // zwei Finger: schieben und zoomen
  maus: null, // gedrückte Maustaste: { id, links, x, y, x0, y0 }
  wackel: 0
};

function zumStart(T) {
  const s = zbkEigen();
  if (!T || s < 0 || ZBK.an || (typeof MAPLOAD !== 'undefined' && MAPLOAD.on) || (typeof ZUL !== 'undefined' && ZUL)) return false;
  const p = game.player;
  const Z = zbkZ();
  if (T.art === 'haus' && zaBaustelle(Z)) {
    zhMsg('Solange an der Mainbase gebaut wird, bleibt sie, wo sie ist.', 'warn');
    return false;
  }
  if (typeof releaseInput === 'function') releaseInput();
  input.walkTo = null;
  if (typeof setTarget === 'function') setTarget(null);
  const drei = zbkDrei();
  const schulter = drei && v3Shoulder();
  ZBK.alt = drei ? { yaw: V3.yaw || 0, tilt: V3.orbitTilt || 0, schulter: V3.tilt || 0, zoom: V3.zoomMul || 1, kind: V3.camKind, max: ZOOM3.max } : { zoom2: zoom2dMul() };
  Object.assign(ZBK, {
    an: true, s, wz: 'hand', kat: 'res', stk: '', rot: 0, innen: T.art === 'moebel', sel: T.key, land: -1, v: null, maus: null, undo: [], meld: null, hilfe: 0, gleit: null
  });
  ZBK.weg.clear();
  ZBK.f.clear();
  ZBK.tasten.clear();
  ZBK.cam = { x: p.x, y: p.y };
  // wer über die Schulter schaut, sieht so lange von oben (sonst ließe sich nichts zielen)
  if (schulter) {
    V3.camKind = 'f';
    V3.yaw = V3.yawGoal = 0;
    V3.orbitTilt = V3.orbitNow = 0;
    V3.zoomMul = 1.2;
  }
  Object.assign(ZUM, { an: true, f: null, zwei: null, maus: null, h: '', wackel: 0 });
  document.body.classList.add('zbk-an', 'zum-an');
  document.body.classList.toggle('zum-pc', !input.touchUi);
  zumGriff(T);
  zh.key = '';
  zbkNeu();
  if (typeof anTon === 'function') anTon('schwung_leicht', { vol: 0.2 }, 'item');
  return true;
}
// Das Stück vom Boden nehmen: An seinem Platz ist es so lange weg, sein Modell schwebt am Zeiger (Geste „griff“ des Baukastens).
// welt: fester Ort (Mitte, Kacheln ab der Landmitte), solange kein Finger und keine Maus zieht
function zumGriff(T, welt, rot) {
  ZBK.sel = T.key;
  ZBK.g = {
    id: null, touch: false, art: 'griff', zieht: true, bewegt: false, T, rot: rot == null ? T.rot : rot, gx: 0, gy: 0, hoch: 0, cx: null, cy: null, cx0: 0, cy0: 0,
    welt: welt || { fx: T.x + T.w / 2, fy: T.y + T.h / 2 }
  };
  if (!game.world) return;
  game.world.zhVersteckt = [T.key, ...(T.art === 'haus' ? zbkImHaus(zbkZ()) : [])].join('§');
  zuAnwenden(ZBK.s);
  zh.showKey = '';
  zhShowUpdate();
}
// ✓: abstellen und zurück ins Spiel. Passt es hier nicht, wackelt die Leiste und sagt, warum
function zumFertig() {
  const V = ZBK.v;
  const G = ZBK.g;
  if (!ZUM.an || !V || !G) return false;
  const nein = () => {
    ZUM.wackel = performance.now();
    if (typeof anTon === 'function') anTon('treffer_stein', { vol: 0.16 }, 'item');
    return false;
  };
  if (!V.ok) return nein();
  zbkAbbruch();
  if (!zbkVersetze(V)) {
    // im letzten Augenblick verboten: Stück bleibt in der Hand
    zumGriff(G.T, { fx: V.x + V.w / 2, fy: V.y + V.h / 2 }, G.rot);
    return nein();
  }
  zumEnde();
  return true;
}
// ✗, Esc oder etwas kommt dazwischen (Überfall, Tod): alles bleibt, wie es war
function zumEnde() {
  if (ZUM.an) zhBauEnde();
}
// aus zhBauEnde
function zumAus() {
  if (!ZUM.an) return;
  Object.assign(ZUM, { an: false, f: null, zwei: null, maus: null });
  ZBK.wz = 'bauen';
  ZBK.sel = '';
  ZUB.wahl = null;
  document.body.classList.remove('zum-an', 'zum-pc');
  if (ZUM.el) ZUM.el.hidden = true;
}

// === Zeiger ================================================================================================================
// das Stück folgt der Stelle (cx, cy) auf dem Bildschirm
function zumHin(cx, cy, touch) {
  const G = ZBK.g;
  if (!G || G.art !== 'griff') return;
  G.welt = null;
  G.touch = !!touch;
  G.cx = cx;
  G.cy = cy;
}
// Ort festhalten: Das Stück bleibt liegen, auch wenn das Bild darunter wandert
function zumFest() {
  const G = ZBK.g;
  const V = ZBK.v;
  if (!G || G.art !== 'griff') return;
  if (V) G.welt = { fx: V.x + V.w / 2, fy: V.y + V.h / 2 };
  else if (!G.welt) G.welt = { fx: G.T.x + G.T.w / 2, fy: G.T.y + G.T.h / 2 };
  Object.assign(G, { gx: 0, gy: 0, hoch: 0, bewegt: false, touch: false });
}
function zumDown(e) {
  if (!renderer || e.target !== renderer.canvas) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  if (zbkEigen() !== ZBK.s) return zumEnde();
  const akt = document.activeElement;
  if (akt && akt.blur && akt !== document.body) akt.blur();
  try { renderer.canvas.setPointerCapture(e.pointerId); } catch (err) { /* Finger schon weg */ }
  ZBK.f.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (e.pointerType === 'mouse') {
    if (ZUM.maus) return;
    ZUM.maus = { id: e.pointerId, links: e.button === 0, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY };
    if (e.button === 0) zumHin(e.clientX, e.clientY, false);
    else zumFest();
    return;
  }
  if (ZBK.f.size === 2) {
    zumFest();
    ZUM.f = null;
    const [a, b] = [...ZBK.f.values()];
    ZUM.zwei = { d0: Math.max(20, Math.hypot(a.x - b.x, a.y - b.y)), z0: zbkDrei() ? V3.zoomMul || 1 : zoom2dMul(), mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2 };
    return;
  }
  if (ZBK.f.size > 2 || ZUM.zwei) return;
  const q = zbkWelt(e.clientX, e.clientY);
  const G = ZBK.g;
  if (!q || !G) return;
  const V = ZBK.v || G.T;
  // greifen lässt es sich auch oben am Dach und knapp daneben
  const oben = zbkHoch(G.T) * (zbkDrei() ? 1 / Math.tan(V3.pitch + (V3.orbitNow || 0)) : 0.8);
  const nah = q.fx > V.x - 0.9 && q.fx < V.x + V.w + 0.9 && q.fy > V.y - 0.6 - oben && q.fy < V.y + V.h + 0.9;
  ZUM.f = { id: e.pointerId, art: nah ? 'zieh' : 'schwenk', x0: e.clientX, y0: e.clientY, bewegt: false };
  if (nah) Object.assign(G, { gx: q.fx - (V.x + V.w / 2), gy: q.fy - (V.y + V.h / 2), cx0: e.clientX, cy0: e.clientY });
}
function zumMove(e) {
  const F = ZBK.f.get(e.pointerId);
  if (!F) {
    // Maus ohne Taste: Das Stück hängt am Zeiger (über der Leiste bleibt es, wo es ist)
    if (e.pointerType !== 'mouse' || !renderer || ZUM.maus) return;
    if (e.target === renderer.canvas) {
      e.stopImmediatePropagation();
      zumHin(e.clientX, e.clientY, false);
    } else zumFest();
    return;
  }
  e.preventDefault();
  e.stopImmediatePropagation();
  const [px, py] = [F.x, F.y];
  F.x = e.clientX;
  F.y = e.clientY;
  if (e.pointerType === 'mouse') {
    const M = ZUM.maus;
    if (!M || M.id !== e.pointerId) return;
    if (M.links) zumHin(F.x, F.y, false);
    else zbkSchwenk(px, py, F.x, F.y);
    return;
  }
  if (ZUM.zwei) {
    const [a, b] = [...ZBK.f.values()];
    if (!a || !b) return;
    const W = ZUM.zwei;
    const [mx, my] = [(a.x + b.x) / 2, (a.y + b.y) / 2];
    zbkSchwenk(W.mx, W.my, mx, my);
    W.mx = mx;
    W.my = my;
    const d = Math.max(20, Math.hypot(a.x - b.x, a.y - b.y));
    if (zbkDrei()) v3SetZoom((W.z0 * W.d0) / d);
    else zoom2dSet((W.z0 * d) / W.d0);
    return;
  }
  const Q = ZUM.f;
  if (!Q || Q.id !== e.pointerId) return;
  const weit = Math.hypot(F.x - Q.x0, F.y - Q.y0);
  if (!Q.bewegt && weit <= 9) return;
  Q.bewegt = true;
  if (Q.art === 'schwenk') return zbkSchwenk(px, py, F.x, F.y);
  const G = ZBK.g;
  zumHin(F.x, F.y, true);
  // unter dem Finger wäre es nicht zu sehen: es rückt beim Ziehen darüber
  G.bewegt = true;
  G.hoch = Math.min(ZBK_FINGER, Math.max(G.hoch || 0, (weit - 9) * 1.1));
}
function zumUp(e) {
  if (!ZBK.f.has(e.pointerId)) return;
  ZBK.f.delete(e.pointerId);
  e.preventDefault();
  e.stopImmediatePropagation();
  const weg = e.type === 'pointercancel';
  if (e.pointerType === 'mouse') {
    const M = ZUM.maus;
    if (!M || M.id !== e.pointerId) return;
    ZUM.maus = null;
    if (M.links && !weg) {
      zumHin(e.clientX, e.clientY, false);
      zbkZiehAktuell();
      zumFertig();
    }
    return;
  }
  if (ZUM.zwei) {
    if (!ZBK.f.size) ZUM.zwei = null;
    return;
  }
  const Q = ZUM.f;
  if (!Q || Q.id !== e.pointerId) return;
  ZUM.f = null;
  if (Q.art === 'zieh') {
    if (Q.bewegt) zbkZiehAktuell();
    return zumFest();
  }
  if (Q.bewegt || weg) return;
  // auf den neuen Platz getippt
  const q = zbkWelt(e.clientX, e.clientY);
  if (!q) return;
  ZBK.g.welt = { fx: q.fx, fy: q.fy };
  zbkZiehAktuell();
  zumFest();
}
function zumTaste(e) {
  if (typeof MOVE_KEYS !== 'undefined' && MOVE_KEYS[e.code]) {
    e.preventDefault();
    ZBK.tasten.add(e.code);
    return;
  }
  if (e.repeat) return;
  if (e.code === 'Escape') zumEnde();
  else if (e.code === 'KeyR') zbkDrehe();
  else if (e.code === 'Enter' || e.code === 'Space') {
    e.preventDefault();
    zumFertig();
  }
}

// === Markierung und Leiste =================================================================================================
// aus zbvSchichten: nur ein Stück Raster rund um das Ding und was dort schon steht (nicht das ganze Land)
function zumRaster(Z, V, teile) {
  if (!V) return [];
  const n = 3;
  const innen = V.art === 'moebel' && Z.hs;
  const y = innen ? 0.1 : 0.035;
  const Q = innen ? zgHausInnen(Z.hs) : [Math.max(-Z.land[0], Math.floor(V.x) - n), Math.max(-Z.land[1], Math.floor(V.y) - n), Math.min(Z.land[2], Math.ceil(V.x + V.w) + n), Math.min(Z.land[3], Math.ceil(V.y + V.h) + n)];
  const out = [];
  if (Q[2] > Q[0] && Q[3] > Q[1]) out.push({ raster: [...Q, innen ? 0.5 : 1], k: '#ffffff', ka: 0.26, d: 0.5, y });
  const nah = teile.filter((T) => (T.art === 'moebel') === !!innen && T.key !== ZBK.sel && T.x < Q[2] && T.x + T.w > Q[0] && T.y < Q[3] && T.y + T.h > Q[1]).map((T) => [T.x, T.y, T.w, T.h]);
  if (nah.length) out.push({ r: nah, f: ZBV_F.belegt[0], a: 0.12, k: ZBV_F.belegt[1], ka: 0.5, d: 0.7, einzeln: true, y });
  return out;
}
function zumCss() {
  if (zumCss.da) return;
  zumCss.da = true;
  zbvCss(); // blendet die Spielanzeige aus
  const s = document.createElement('style');
  s.textContent = `
body.zum-an.zum-pc #hud{visibility:visible!important;opacity:.28}
#zumLeiste{position:fixed;z-index:62;left:0;top:0;display:flex;align-items:center;gap:10px;user-select:none;-webkit-user-select:none;touch-action:none;pointer-events:none;font:600 14px/1.25 var(--font-ui,system-ui,sans-serif);color:#f6ecd2}
#zumLeiste[hidden]{display:none}
#zumLeiste .t{padding:8px 15px;border-radius:13px;background:linear-gradient(#2b3a22f2,#1b2717f2);border:1px solid #d6b25e80;box-shadow:0 4px 14px #0007;text-align:center;white-space:nowrap}
#zumLeiste .t b{display:block;color:#ffe08a;font-size:15px}
#zumLeiste .t.nein{border-color:#ff7a5c;background:linear-gradient(#4a2119f2,#331611f2)}
#zumLeiste .t.nein span{color:#ffc9b8}
#zumLeiste .k{display:flex;gap:9px;pointer-events:auto}
#zumLeiste button{width:46px;height:46px;padding:7px;border-radius:50%;border:2px solid #d6b25e;background:linear-gradient(#4a3a22,#2c2113);box-shadow:0 3px 10px #0008;cursor:pointer;touch-action:manipulation}
#zumLeiste button svg{width:100%;height:100%;display:block;pointer-events:none}
#zumLeiste button.ok{border-color:#a5e36a;background:linear-gradient(#5b8f34,#35601d)}
#zumLeiste button.zu{border-color:#e58a74;background:linear-gradient(#8a3a2b,#5a2016)}
#zumLeiste button.aus{filter:grayscale(.85);opacity:.6}
#zumLeiste button:active{transform:scale(.92)}
#zumLeiste.pc .k button{width:auto;height:auto;border-radius:10px;padding:9px 14px;color:#f6ecd2;font:inherit}
#zumLeiste.wackel{animation:zumWackel .34s}
#zumLeiste.touch{display:block;width:0;height:0}
#zumLeiste.touch[hidden]{display:none}
#zumLeiste.touch .t{position:fixed;left:50%;top:calc(8px + env(safe-area-inset-top,0px));transform:translateX(-50%);padding:6px 14px;font-size:13px}
#zumLeiste.touch .k{position:absolute;transform:translateX(-50%);transition:opacity .12s}
#zumLeiste.touch .k button{width:52px;height:52px}
#zumLeiste.touch.zieht .k{opacity:0;pointer-events:none}
@keyframes zumWackel{0%,100%{margin-left:0}20%{margin-left:-9px}40%{margin-left:8px}60%{margin-left:-6px}80%{margin-left:4px}}`;
  document.head.appendChild(s);
}
const zumDrehbar = (T) => T.art === 'mtor' || !!(T.S && T.S.dreh);
// jedes Bild (aus zbvBild, statt der Leiste des Baukastens): Name, Hinweis und Knöpfe; am Handy stehen die Knöpfe unter dem Stück
function zumBild() {
  zumCss();
  let el = ZUM.el;
  if (!el) {
    el = ZUM.el = document.createElement('div');
    el.id = 'zumLeiste';
    document.body.appendChild(el);
    for (const t of ['pointerdown', 'touchstart', 'mousedown']) el.addEventListener(t, (e) => e.stopPropagation(), { passive: true });
    el.addEventListener('click', (e) => {
      const b = e.target.closest('[data-u]');
      if (!b || !ZUM.an) return;
      if (b.dataset.u === 'ok') zumFertig();
      else if (b.dataset.u === 'zu') zumEnde();
      else zbkDrehe();
    });
  }
  const G = ZBK.g;
  const V = ZBK.v;
  if (!G || G.art !== 'griff' || zbkFenster()) {
    el.hidden = true;
    return;
  }
  el.hidden = false;
  const touch = input.touchUi;
  const T = G.T;
  const now = performance.now();
  const M = ZBK.meld && now < ZBK.meld.bis && ZBK.meld.art === 'warn' ? ZBK.meld.t : '';
  const nein = M || (V && !V.ok ? ZBK_GRUND[V.grund] || 'Hier ist kein Platz' : '');
  const nass = V && V.ok ? zbvNass(V).replace(/^ · /, '') : '';
  const weg = V && (V.x !== T.x || V.y !== T.y || (V.rot | 0) !== (T.rot | 0));
  const text = nein || nass || (touch ? (weg ? '✓ stellt es hier ab' : 'Zieh es an seinen neuen Platz') : `Klick stellt es ab${zumDrehbar(T) ? ' · R dreht' : ''} · Esc bricht ab`);
  const knopf = (u, icon, name, cls = '') => `<button type="button" class="${u} ${cls}" data-u="${u}" aria-label="${name}" title="${name}">${touch ? ZHI[icon] : name}</button>`;
  const html = `<div class="t${nein ? ' nein' : ''}"><b>${T.name} umstellen</b><span>${text}</span></div><div class="k">` +
    (touch ? knopf('zu', 'zu', 'Abbrechen') + (zumDrehbar(T) ? knopf('dreh', 'dreh', 'Drehen') : '') + knopf('ok', 'ok', 'Hier abstellen', nein ? 'aus' : '')
      : (zumDrehbar(T) ? knopf('dreh', 'dreh', 'Drehen') : '') + knopf('zu', 'zu', 'Abbrechen')) + '</div>';
  if (ZUM.h !== html) {
    ZUM.h = html;
    el.innerHTML = html;
  }
  el.className = (touch ? 'touch' : 'pc') + (ZUM.f && ZUM.f.art === 'zieh' && ZUM.f.bewegt ? ' zieht' : '') + (now - ZUM.wackel < 340 && ZUM.wackel ? ' wackel' : '');
  if (!touch) {
    const w = el.offsetWidth;
    el.style.transform = `translate(${Math.round((innerWidth - w) / 2)}px,${Math.round(innerHeight - el.offsetHeight - 118)}px)`;
    renderer.canvas.style.cursor = 'grabbing';
    return;
  }
  if (!V) return;
  // Knöpfe unter dem Stück, immer ganz im Bild
  const R = zhRect(ZBK.s);
  const q = zbkDrei() ? v3Project((R.cx + V.x + V.w / 2) * TILE, (R.cy + V.y + V.h) * TILE, 0, {}) : worldToScreen2d((R.cx + V.x + V.w / 2) * TILE, (R.cy + V.y + V.h) * TILE, {});
  const k = el.querySelector('.k');
  const halb = k.offsetWidth / 2 + 10;
  k.style.left = Math.round(Math.max(halb, Math.min(innerWidth - halb, q.x))) + 'px';
  k.style.top = Math.round(Math.max(64, Math.min(innerHeight - 66, q.y + 16))) + 'px';
}
