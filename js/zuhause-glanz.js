'use strict';
// Zuhause Teil 23 (16.69, docs/zuhause.md): Verbessern macht Freude – was man beim Skillen und beim fertigen Ausbau sieht und hört.
// - Steine: Jede Stufe einer Fähigkeit und jede Stufe eines Gebäudes ist ein Stein in einer dunklen Fassung. Erreichte sind golden,
//   der nächste pulsiert. Bis 16.68 waren es winzige beige Striche auf beigem Knopf, und nach dem Skillen wurde die Karte grau.
// - Beim Skillen (zgxSkill, gerufen von ztFkAusbauen): Der neue Stein springt golden auf, ein Lichtstreif läuft über die Karte,
//   goldene Funken fliegen heraus, der Gewinn steigt als Text auf, der Klang wird mit jeder Stufe höher, das Handy vibriert kurz.
//   Ist die Fähigkeit voll, leuchten alle Steine nacheinander.
// - Beim Ausbau (zgxBau, gerufen von zaTick): dasselbe an der Leiste des Gebäudes. Seit 16.70 sind die Stufen mit neuem Look (I.look in
//   zaInfo) große Steine und werden größer gefeiert.
// Alles sind kurze DOM-Animationen (transform und opacity), sie laufen neben dem Spielbild und kosten kein neues 3D.

const ZGX = { css: false, folge: 0, at: 0 };
const zgxRuhig = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
function zgxCss() {
  if (ZGX.css) return;
  ZGX.css = true;
  const st = document.createElement('style');
  const W = ':is(#zhHud,#zbkDock,#zaKarte)';
  st.textContent = `
/* Steine: eine Raute je Stufe auf einer Schiene */
${W} .zg-st{position:relative;display:flex;align-items:center;gap:8px;width:max-content;padding:1px 3px;height:20px}
${W} .zg-st::before{content:'';position:absolute;left:8px;right:8px;top:50%;height:2px;margin-top:-1px;background:rgba(0,0,0,.45);border-radius:1px}
${W} .zg-st i{position:relative;box-sizing:border-box;width:13px;height:13px;flex:none;transform:rotate(45deg);border-radius:2.5px;border:1.5px solid #9a7a42;background:#1d1409;box-shadow:inset 0 1px 2px #000}
${W} .zg-st i.an{border-color:#fff3bd;background:linear-gradient(135deg,#fffbe2,#ffd546 44%,#e48d14);box-shadow:0 0 7px rgba(255,190,50,.9),inset 0 0 3px rgba(255,255,255,.9)}
${W} .zg-st i.dran{border-color:#ffd97a;animation:zg-dran 1.5s ease-in-out infinite}
${W} .zg-st i.zu{border-color:#6a5636;opacity:.75}
@keyframes zg-dran{50%{box-shadow:0 0 8px rgba(255,205,90,.95),inset 0 0 5px rgba(255,205,90,.75)}}
/* Leiste der Gebäude: bis zu 20 Stufen, ein großer Stein, wo es einen neuen Look gibt */
${W} .zg-leiste{justify-content:space-between;gap:1px;width:100%;height:16px}
${W} .zg-leiste i{width:7px;height:7px;border-width:1px;border-radius:1.5px}
${W} .zg-leiste i.gr{width:12px;height:12px;border-width:1.5px;border-radius:2.5px}
${W} .zg-leiste.wenig{justify-content:flex-start;gap:9px;width:max-content}${W} .zg-leiste.wenig i{width:12px;height:12px;border-width:1.5px;border-radius:2.5px}
#zaKarte .zhh-blatt>.zg-leiste{margin:7px 2px 2px;width:calc(100% - 4px)}#zaKarte .zhh-blatt>.zg-leiste.wenig{width:max-content}#zaKarte>.zg-leiste{margin:8px 2px 0;width:calc(100% - 4px)}#zaKarte>.zg-leiste.wenig{width:max-content}
/* Karten der Fähigkeiten */
${W} .zt-fk.zt-fk{position:relative;overflow:hidden;display:grid;grid-template-columns:34px 1fr;gap:0 7px;align-content:start;align-items:center;text-align:left;padding:6px 8px 7px;min-height:78px;line-height:1.2;
 color:#f8ebc6;background:linear-gradient(180deg,#5d472a,#3b2b17 58%,#2a1d0e);border:1.5px solid #c9a35a;border-radius:11px;box-shadow:inset 0 1px 0 rgba(255,236,180,.28),0 2px 5px rgba(0,0,0,.4);opacity:1}
${W} .zt-fk.zt-fk:active{transform:scale(.975)}
${W} .zt-fk.zt-fk .zg-ic{display:flex;align-items:center;justify-content:center;width:34px;height:34px;grid-row:1/3;border-radius:50%;background:radial-gradient(circle at 38% 30%,#fff0b8,#e8b13c 58%,#9a6414);box-shadow:0 0 0 1.5px #1a1008,inset 0 0 0 1.5px rgba(255,248,210,.65)}
${W} .zt-fk.zt-fk .zg-ic svg{width:21px;height:21px;grid-row:auto;fill:none;stroke:#4a2a08;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
${W} .zt-fk.zt-fk b{grid-column:2;font-size:13px;color:#ffe6a0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
${W} .zt-fk.zt-fk .zg-st{grid-column:2}
${W} .zt-fk.zt-fk .zg-u{grid-column:1/3;display:flex;align-items:center;gap:6px;margin-top:4px;min-height:22px}
${W} .zt-fk.zt-fk small{flex:1;min-width:0;margin:0;font-size:11px;font-weight:600;line-height:1.15;opacity:1;color:#f1e4c0}
${W} .zt-fk.zt-fk em{flex:none;display:flex;align-items:center;gap:4px;padding:3px 8px 3px 6px;border-radius:9px;font-style:normal;font-weight:800;font-size:12px;color:#2a1a06;background:linear-gradient(180deg,#ffe88f,#eeb035 55%,#cf8a1c);box-shadow:inset 0 0 0 1px rgba(255,250,215,.7),0 1px 3px rgba(0,0,0,.5)}
${W} .zt-fk.zt-fk em .za-mz{display:inline-block;width:12px;height:12px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff6cc,#e8b040 60%,#9a6a1a);box-shadow:0 0 0 1px #5a3e10}
${W} .zt-fk.arm em{color:#ffc4a8;background:#4b3420;box-shadow:inset 0 0 0 1px #8a5a34}
${W} .zt-fk.zt-fk[disabled]{cursor:default;background:linear-gradient(180deg,#5d472a,#3b2b17 58%,#2a1d0e);opacity:1}
${W} .zt-fk.wartet em{color:#e9dcb8;background:rgba(0,0,0,.4);box-shadow:inset 0 0 0 1px rgba(201,163,90,.6)}
${W} .zt-fk.wartet em svg{width:12px;height:12px;fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round}
${W} .zt-fk.voll[disabled]{border-color:#ffd97a;background:linear-gradient(180deg,#8a6420,#5c3f12 58%,#3c280b);box-shadow:inset 0 0 0 1px rgba(255,226,140,.55),0 0 9px rgba(255,190,60,.45)}
${W} .zt-fk.voll em{background:linear-gradient(180deg,#fff2b8,#f2bf4a)}
/* Freude */
.zg-licht{position:absolute;top:-20%;bottom:-20%;left:0;width:42%;pointer-events:none;background:linear-gradient(100deg,rgba(255,190,70,0),rgba(255,214,110,.55) 38%,rgba(255,244,196,.8) 50%,rgba(255,214,110,.55) 62%,rgba(255,190,70,0));will-change:transform}
.zg-funke{position:fixed;left:0;top:0;z-index:60;pointer-events:none;border-radius:50%;will-change:transform,opacity}
.zg-plus{position:fixed;left:0;top:0;z-index:61;pointer-events:none;white-space:nowrap;font-weight:800;color:#ffe9a0;text-shadow:0 0 6px #b86a00,0 1px 2px #000,0 0 2px #000;will-change:transform,opacity}
`;
  document.head.appendChild(st);
}

// === Steine ================================================================================================================
// Steine einer Fähigkeit: da erreicht, max gibt es, bis hierhin geht es gerade (Turmstufe)
const zgxSteine = (da, max, geht) => `<span class="zg-st" aria-label="Stufe ${da} von ${max}">${Array.from({ length: max }, (_, q) => `<i class="${q < da ? 'an' : q === da && q < geht ? 'dran' : q >= geht ? 'zu' : ''}"></i>`).join('')}</span>`;
// Leiste eines Gebäudes: st erreicht, max Stufen, bau: gerade wird an der nächsten gebaut, look: Stufen mit neuem Aussehen
function zgxLeiste(st, max, bau, look = []) {
  zgxCss();
  return `<div class="zg-st zg-leiste${max <= 8 ? ' wenig' : ''}" data-zg="leiste" aria-label="Stufe ${st} von ${max}">${Array.from({ length: max }, (_, q) => `<i class="${q < st ? 'an' : q === st && bau ? 'dran' : ''}${max > 8 && look.includes(q + 1) ? ' gr' : ''}"></i>`).join('')}</div>`;
}

// === Freude ================================================================================================================
// Funken aus der Mitte von el (Bildschirm): n Stück, weit in CSS-Pixeln
function zgxFunken(el, n, weit = 70) {
  if (!el || !el.animate || zgxRuhig()) return;
  const r = el.getBoundingClientRect();
  if (!r.width) return;
  const x = r.left + r.width / 2;
  const y = r.top + r.height / 2;
  const F = ['#fffbe0', '#ffe27a', '#ffc23a', '#ff9f2a'];
  for (let i = 0; i < n; i++) {
    const e = document.createElement('i');
    e.className = 'zg-funke';
    const d = 3 + Math.random() * 4;
    const f = F[i % F.length];
    e.style.cssText = `width:${d.toFixed(1)}px;height:${d.toFixed(1)}px;background:${f};box-shadow:0 0 ${(d * 1.6).toFixed(0)}px ${f}`;
    document.body.appendChild(e);
    const w = -Math.PI / 2 + (Math.random() - 0.5) * 4.6;
    const s = weit * (0.45 + Math.random() * 0.75);
    const dx = Math.cos(w) * s;
    const dy = Math.sin(w) * s;
    const fall = 16 + Math.random() * 34;
    const A = e.animate([
      { transform: `translate(${x - d / 2}px,${y - d / 2}px) scale(1.2)`, opacity: 1 },
      { transform: `translate(${x + dx * 0.8}px,${y + dy * 0.8}px) scale(1)`, opacity: 1, offset: 0.45, easing: 'ease-in' },
      { transform: `translate(${x + dx}px,${y + dy + fall}px) scale(.2)`, opacity: 0 }
    ], { duration: 520 + Math.random() * 460, easing: 'cubic-bezier(.1,.75,.35,1)' });
    A.onfinish = A.oncancel = () => e.remove();
  }
}
// Text, der in der Karte el aufsteigt: rechts neben dem Namen, groß („Voll ausgebaut!“) in der Mitte
function zgxPlus(el, text, gross) {
  if (!el || !el.animate || !text) return;
  const r = el.getBoundingClientRect();
  if (!r.width) return;
  const e = document.createElement('div');
  e.className = 'zg-plus';
  e.style.fontSize = (gross ? 20 : 18) + 'px';
  e.textContent = text;
  document.body.appendChild(e);
  const b = e.offsetWidth;
  const x = Math.max(6, Math.min(innerWidth - b - 6, gross ? r.left + (r.width - b) / 2 : r.right - b - 9));
  const y = gross ? r.top + r.height * 0.36 : r.top + 5;
  const A = e.animate([
    { transform: `translate(${x}px,${y + 26}px) scale(.5)`, opacity: 0 },
    { transform: `translate(${x}px,${y + 4}px) scale(1.16)`, opacity: 1, offset: 0.2 },
    { transform: `translate(${x}px,${y}px) scale(1)`, opacity: 1, offset: 0.34 },
    { transform: `translate(${x}px,${y}px) scale(1)`, opacity: 1, offset: 0.72 },
    { transform: `translate(${x}px,${y - 12}px) scale(1)`, opacity: 0 }
  ], { duration: gross ? 1700 : 1350, easing: 'ease-out' });
  A.onfinish = A.oncancel = () => e.remove();
}
// Ein Stein springt golden auf
function zgxStein(i, warten = 0, stark = 1) {
  if (!i || !i.animate || zgxRuhig()) return;
  i.animate([
    { transform: 'rotate(45deg) scale(.3)', filter: 'brightness(3)' },
    { transform: `rotate(225deg) scale(${1 + 1.1 * stark})`, filter: 'brightness(2.2)', offset: 0.42 },
    { transform: 'rotate(405deg) scale(.86)', filter: 'brightness(1.25)', offset: 0.76 },
    { transform: 'rotate(405deg) scale(1)', filter: 'brightness(1)' }
  ], { duration: 620, delay: warten, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'backwards' });
}
// Lichtstreif über eine Karte, die dabei kurz aufspringt
function zgxStreif(karte) {
  if (!karte || !karte.animate || zgxRuhig()) return;
  const L = document.createElement('span');
  L.className = 'zg-licht';
  karte.appendChild(L);
  const A = L.animate([{ transform: 'translateX(-110%) skewX(-14deg)' }, { transform: 'translateX(290%) skewX(-14deg)' }], { duration: 560, delay: 90, easing: 'ease-in-out', fill: 'both' });
  A.onfinish = A.oncancel = () => L.remove();
  karte.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.045)', offset: 0.3 }, { transform: 'scale(.99)', offset: 0.65 }, { transform: 'scale(1)' }], { duration: 420, easing: 'ease-out' });
}
// Klang: mit jeder Stufe etwas höher; schnell hintereinander steigt er noch dazu
function zgxKlang(k, voll) {
  if (typeof anTon !== 'function') return;
  const now = performance.now();
  ZGX.folge = now - ZGX.at < 4000 ? Math.min(5, ZGX.folge + 1) : 0;
  ZGX.at = now;
  const rate = 0.92 + 0.3 * Math.max(0, Math.min(1, k)) + ZGX.folge * 0.03;
  anTon('gold', { vol: 0.3, rate: rate * 1.05, vary: 0 }, 'item');
  anTon(voll ? 'schmied_erfolg' : 'stufe', { vol: voll ? 0.42 : 0.34, rate: voll ? 1 : rate, vary: 0, delay: 0.06 });
  if (voll) anTon('seele', { vol: 0.3, vary: 0, delay: 0.16 });
}
const zgxVibrieren = (voll) => { if (typeof buzz === 'function') buzz(voll ? [18, 40, 18, 40, 70] : [14, 34, 26]); };

// Nach dem Skillen: Fähigkeit i steht jetzt auf Stufe n von max; text: was es bringt („+10 %“)
function zgxSkill(i, n, max, text) {
  const voll = n >= max;
  zgxKlang(n / max, voll);
  zgxVibrieren(voll);
  const karte = document.querySelector(`#zaKarte:not([hidden]) .zt-fk[data-fk="${i}"],#zbkDock .zt-fk[data-fk="${i}"],#zhHud .zt-fk[data-fk="${i}"]`);
  if (!karte) return;
  const S = karte.querySelectorAll('.zg-st i');
  const stein = S[n - 1];
  zgxStreif(karte);
  if (voll) S.forEach((e, q) => zgxStein(e, q * 70, 0.7));
  else zgxStein(stein);
  zgxFunken(stein, voll ? 30 : 16, voll ? 95 : 66);
  zgxPlus(karte, voll ? 'Voll ausgebaut!' : text, voll);
  const ic = karte.querySelector('.zg-ic');
  if (ic && ic.animate && !zgxRuhig()) ic.animate([{ transform: 'scale(1)', filter: 'brightness(1)' }, { transform: 'scale(1.22)', filter: 'brightness(1.6)', offset: 0.35 }, { transform: 'scale(1)', filter: 'brightness(1)' }], { duration: 460, easing: 'ease-out' });
}
// Ein Ausbau ist fertig: ist die Karte des Stücks offen, springt der neue Stein der Leiste auf. st: neue Stufe, max: höchste,
// look: Er sieht jetzt anders aus
function zgxBau(st, max, look) {
  const gross = st > 1 && (look || st >= max);
  zgxKlang(st / Math.max(1, max), gross);
  zgxVibrieren(gross);
  const L = document.querySelector('#zaKarte:not([hidden]) [data-zg="leiste"]');
  const S = L ? L.querySelectorAll('i') : [];
  if (S.length !== max || !S[st - 1]) return;
  if (gross) for (let q = Math.max(0, st - 5); q < st; q++) zgxStein(S[q], (q - st + 5) * 70, 0.8);
  else zgxStein(S[st - 1]);
  zgxFunken(S[st - 1], gross ? 34 : 16, gross ? 105 : 66);
  if (look) zgxPlus(L, 'Neuer Look!', true);
}
