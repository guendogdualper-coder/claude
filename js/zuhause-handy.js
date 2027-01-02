// Zuhause auf dem Handy (seit 16.61, Teil 15): aufgeräumter Bildschirm für daheim.
// - Ruhe: Solange niemand angreift, sind Angriff, Fertigkeiten, Tränke, Aufträge, Gruppenfinder und EP-Leiste weg. Unten
//   rechts liegt dafür „Bauen“ für den Daumen, daneben ein kleiner Knopf, der die Kampftasten zeigt; bei einem Überfall
//   kommen sie von selbst (zhhLage).
// - Neben „Bauen“ liegt seit 16.65 „Welle“: Welle aussuchen und starten (zuhause-wellen.js).
// - Das große Fenster „Dein Zuhause“ ist zu kleinen Schildern neben der Lebensanzeige geschrumpft (Mainbase, laufende
//   Bauten). Antippen klappt es auf. Was gerade zu tun ist (Ernten, Gießen, Ausruhen, Reparieren, Einsammeln), steht als
//   Knopf unten rechts.
// - Antippen eines Stücks: statt der großen Karte nur sein Name und eine Reihe großer Tasten am unteren Rand (zhhKarteHtml);
//   Werte und Preis der nächsten Stufe zeigt erst „Verbessern“.
// Gilt nur mit Touch-Bedienung; am PC bleibt alles, wie es war. Der Bauladen: zuhause-laden.js.

// === Symbole (bunt, wie die des Menüs) =====================================================================================
const zhiSvg = (d) => `<svg class="zhi" viewBox="0 0 48 48" aria-hidden="true">${d}</svg>`;
const ZHI = {
  bauen: zhiSvg('<path class="o" fill="#c9764c" d="M22 31h22v13H22z"/><path class="d" d="M22 37.5h22M31 31v6.5M39 31v6.5M27 37.5V44M35 37.5V44"/><path class="o" fill="url(#miWood)" d="M8.6 43.4l-4-4L25 19l4 4z"/>' +
    '<path class="o" fill="url(#miSteel)" d="M18.5 14.6l8.3-8.3c5.4-3.4 11.6-2 15.4 3.2l-3 3 3.4 3.4-6.8 6.8-3.4-3.4-3.2 3.2z"/><path class="hl" d="M23 13.6l5.6-5.4c2.6-1.4 5-1.4 7.4-.2"/>'),
  schwerter: zhiSvg('<path class="o" fill="url(#miSteel)" d="M5 4h7l21 22-6 6L5 11z"/><path class="o" fill="url(#miSteel)" d="M43 4h-7L15 26l6 6 22-21z"/><path class="o" fill="url(#miGold)" d="M22.5 34.5L33.6 23.4l3.4 3.4L25.9 37.9zM25.5 34.5L14.4 23.4 11 26.8 22.1 37.9z"/>' +
    '<path class="o" fill="url(#miWood)" d="M31.5 33.5l3-3 8.5 8.5-3 3zM16.5 33.5l-3-3L5 39l3 3z"/>'),
  horn: zhiSvg('<path class="o" fill="url(#miParch)" d="M4 12.5c1.500 16 11 27 25.500 27.500 6 .2 10.500-1.500 13.500-5.500L32.500 23.500c-1.500 2.500-3.500 3.500-6.500 3-6-1-11-6.500-13.500-16.500z"/><path class="o" fill="url(#miGold)" d="M30.500 40.200c-1.700-5 -1-11.200 2-16.700 1.700-2 4-1.500 6.500 1 4.500 4.500 6.500 8.800 4.500 11.300-3 3.800-7.500 5-13 4.400z"/><ellipse class="o" cx="38.600" cy="30.800" rx="3.400" ry="6.400" transform="rotate(-42 38.600 30.800)" fill="#3a2412"/>' +
    '<path class="o" fill="url(#miGold)" d="M3 9.200l9.200-3 1.300 5.300-9.200 3zM13.800 27.800l6.400-6 3.500 3.300-6.200 6.300z"/><path class="hl" d="M8 17c1.500 6 4 10.500 7 13.500"/>'),
  muenzen: zhiSvg('<path class="o" fill="#c98a1e" d="M6 31v7c0 3.3 6 6 13.5 6S33 41.3 33 38v-7z"/><ellipse class="o" cx="19.5" cy="31" rx="13.5" ry="6" fill="url(#miGold)"/><path class="o" fill="#c98a1e" d="M15 19v7c0 3.3 6 6 13.5 6S42 29.3 42 26v-7z"/>' +
    '<ellipse class="o" cx="28.5" cy="19" rx="13.5" ry="6" fill="url(#miGold)"/><circle class="o" cx="16" cy="10.5" r="7" fill="url(#miGold)"/><circle cx="16" cy="10.5" r="4" fill="none" stroke="#a8701a" stroke-width="1.5"/><path class="hl" d="M20 17.5c4-2 10-2.5 15-.5"/>'),
  auf: zhiSvg('<path class="o" fill="#7cc23e" d="M24 4l17 18h-9.5v13h-15V22H7z"/><path fill="#c9f08a" d="M24 7.6l5.6 6H24z"/><rect class="o" x="16.5" y="38" width="15" height="6" rx="1.5" fill="#b6e06a"/>'),
  flick: zhiSvg('<path class="o" fill="#c89a62" d="M4 30l27-9 3.5 9.5-27 9z"/><path class="d" d="M10 29.5l1.5 4M27 24l1.5 4"/><path class="o" fill="url(#miWood)" d="M20 45l-4-3.5L31 23l4 3.5z"/>' +
    '<path class="o" fill="url(#miSteel)" d="M24.5 16.5l7-8.5c4.5-3 9.5-2.5 13.5 1l-2.5 3 2 4-5.5 6.5-3.5-2.5-2.5 3z"/>'),
  stern: zhiSvg('<path class="o" fill="url(#miGold)" d="M24 4l6 13 14 1.8-10.3 9.7L36.4 43 24 35.8 11.6 43l2.7-14.5L4 18.8 18 17z"/><path class="hl" d="M22.5 12l-3 7.5-7 1"/>'),
  farben: zhiSvg('<path class="o" fill="#d8cbb0" d="M9 20h26v18c0 3.5-6 6-13 6S9 41.5 9 38z"/><ellipse class="o" cx="22" cy="20" rx="13" ry="5" fill="#d84a3a"/><path class="o" fill="#d84a3a" d="M9 21c0 3 2 3 2 8s4 5 4 0 1.5-4 4-3.5 3 7.5 6 7.5 1.5-9 5-8.5 5-1 5-3.5z"/>' +
    '<path class="o" fill="url(#miWood)" d="M31 13L41 3l4 4-10 10z"/><path class="o" fill="#4a9ad8" d="M25 21c0-5 2.5-8 6-8l4 4c0 3.5-3 6-10 4z"/>'),
  tuer: zhiSvg('<path class="o" fill="#a9a596" d="M8 45V13C8 7 14 3 24 3s16 4 16 10v32z"/><path class="o" fill="url(#miWood)" d="M14 45V16c0-4 4-6.500 10-6.500s10 2.500 10 6.500v29z"/><path class="d" d="M20.500 11v34M27.500 11v34"/><circle class="o" cx="30.500" cy="29" r="2" fill="#ffd76a"/>'),
  platz: zhiSvg('<path class="o" fill="#6fb8ec" d="M24 3l8 9h-5v9h9v-5l9 8-9 8v-5h-9v9h5l-8 9-8-9h5v-9h-9v5l-9-8 9-8v5h9v-9h-5z"/><path class="hl" d="M24 6.5l3.5 4M10.5 21l-3.5 3"/>'),
  ernten: zhiSvg('<path class="o" fill="#e8842a" d="M13 22c-2-7 0-12 3-14 4 1 7 6 5 14zM28 22c-2-8 1-13 5-15 4 3 5 9 2 15z"/><path fill="none" stroke="#5aa83a" stroke-width="3" stroke-linecap="round" d="M16 8c-1-3-3-4-5-4M16 8c1-3 2-4 4-5M33 7c-1-2-2-3-4-4M33 7c1-3 3-4 5-4"/>' +
    '<path class="o" fill="url(#miWood)" d="M5 21h38l-5 21c-.5 2-1.5 3-3.5 3h-21c-2 0-3-1-3.5-3z"/><path class="d" d="M7 28h34M9 35h30M17 21l2 23M31 21l-2 23"/>'),
  giessen: zhiSvg('<path class="o" fill="none" stroke-width="7" d="M33 22c10-6 12 12 0 13"/><path fill="none" stroke="#8fc8ea" stroke-width="3.5" d="M33 22c10-6 12 12 0 13"/><path class="o" fill="url(#miBlue)" d="M14 18h20v20c0 3-2 5-5 5H19c-3 0-5-2-5-5z"/><path class="o" fill="url(#miBlue)" d="M14 34L5 19l3.5-2L14 24z"/>' +
    '<path class="o" fill="#d8f0ff" d="M1.5 18.5l8-5 1.8 3-8 5z"/><path class="hl" d="M18 22v14"/><path fill="none" stroke="#9fdcff" stroke-width="2.2" stroke-linecap="round" d="M4 9v3M9 6v3M1.5 14v1"/>'),
  // gefasster Wasserblock (seit 16.66)
  block: zhiSvg('<path class="o" fill="#a9a596" d="M4 19l20-10 20 10v15L24 45 4 34z"/><path class="d" d="M4 19l20 10.500L44 19M24 29.500V45M4 26.500L24 37l20-10.500M14 24.500v7M34 24.500v7M9 29.500V37M39 29.500V37"/><path class="o" fill="url(#miBlue)" d="M9.500 19L24 11.800 38.500 19 24 26.500z"/>' +
    '<path class="hl" d="M16 18.500l8-4"/><path class="o" fill="#8fd6ff" d="M24 1.500c2.800 3.400 4.400 5.400 4.400 7.800a4.400 4.400 0 0 1-8.800 0c0-2.400 1.600-4.400 4.400-7.800z"/>'),
  samen: zhiSvg('<path class="o" fill="url(#miLeather)" d="M12 16h24c5 8 7 15 5 22-1 4-4 6-8 6H15c-4 0-7-2-8-6-2-7 0-14 5-22z"/><path class="o" fill="#e8c46a" d="M11 13h26v5H11z"/><path class="o" fill="#7cc23e" d="M24 38V27M24 30c-8 1-9-4-9-7 6 0 9 2 9 7zM24 28c0-6 4-8 9-8 0 5-3 8-9 8z"/>' +
    '<path class="d" d="M16 13c-2-4-1-7 1-9 3 2 5 2 7 0 2 2 4 2 7 0 2 2 3 5 1 9"/>'),
  info: zhiSvg('<path class="o" fill="url(#miParch)" d="M11 6h26v36H11z"/><rect class="o" x="7" y="3" width="34" height="7" rx="3.5" fill="url(#miParchD)"/><rect class="o" x="7" y="38" width="34" height="7" rx="3.5" fill="url(#miParchD)"/><path class="d" stroke-width="2" d="M16 17h16M16 23h16M16 29h10"/>'),
  ruhen: zhiSvg('<path class="o" fill="url(#miWood)" d="M4 12h5v30H4zM39 24h5v18h-5z"/><path class="o" fill="#c84a3a" d="M9 27h31v10H9z"/><path class="o" fill="#fff4dc" d="M9 21h11v7H9z"/><path class="hl" d="M23 30h14"/><path fill="none" stroke="#ffe9a0" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" d="M27 14h6l-6 6h6M36 5h5l-5 5h5"/>'),
  raus: zhiSvg('<path class="o" fill="url(#miWood)" d="M7 4h22v40H7z"/><path class="d" d="M14.5 4v40M22 4v40"/><circle class="o" cx="25" cy="25" r="2" fill="url(#miGold)"/><path class="o" fill="#7cc23e" d="M27 20h8v-6l10 10-10 10v-6h-8z"/>'),
  haus: zhiSvg('<path class="o" fill="url(#miParch)" d="M9 22h30v21H9z"/><path class="o" fill="url(#miRed)" d="M24 4L3 23l4 4 17-14 17 14 4-4z"/><path class="o" fill="url(#miWood)" d="M19 29h10v14H19z"/><path class="hl" d="M23 9L9 21"/>'),
  leute: zhiSvg('<circle class="o" cx="32" cy="15" r="6" fill="url(#miGold)"/><path class="o" fill="url(#miGold)" d="M21 38c1-9 5-14 11-14s10 5 11 14z"/><circle class="o" cx="16" cy="18" r="7" fill="url(#miBlue)"/><path class="o" fill="url(#miBlue)" d="M3 43c1-10 6-15 13-15s12 5 13 15z"/>'),
  // Bauladen und Werkzeuge
  laden: zhiSvg('<path class="o" fill="url(#miParch)" d="M8 22h32v21H8z"/><path class="o" fill="url(#miWood)" d="M25 28h10v15H25z"/><path class="o" fill="#8fc8ea" d="M12 28h9v8h-9z"/><path class="o" fill="#fff4dc" d="M7 6h34l4 13c0 4-6 5-8.4 1.5C34.5 25 29 25 26.5 20.5 24 25 18.5 25 16 20.5 13 25 3 24 3 19z"/>' +
    '<path class="o" fill="url(#miRed)" d="M14.5 6h9v14.5c-1.5 3.5-7 4-10 0zM32 6h9l4 13c0 4-7 5-9.4 1.5z"/>'),
  weg: zhiSvg('<path class="o" fill="url(#miWood)" d="M21.5 14h5v31h-5z"/><path class="o" fill="url(#miSteel)" d="M4 17C10 6 17 3 24 3s14 3 20 14c-6-4-13-5.5-20-5.5S10 13 4 17z"/><path class="hl" d="M12 9.5C18 6 28 5.5 35 9"/>'),
  undo: zhiSvg('<path class="o" fill="#ffd76a" d="M18 5v9c14-1 25 6 25 17 0 7-5 11-12 12 4-3 5-6 4-9-2-5-8-7-17-6v9L4 21z"/>'),
  dreh: zhiSvg('<path class="o" fill="#6fd0a8" d="M25 6c5 0 9.5 2 13 5l5-5v17H27l5.5-6C30.5 15 28 14 25 14c-6 0-10.5 4.5-10.5 10.5S19 35 25 35c4 0 7.5-2 9.3-5.5l7.2 3.5C38.5 39 32 43 25 43 14.5 43 6.5 35 6.5 24.5S14.5 6 25 6z"/>'),
  ok: zhiSvg('<path class="o" fill="#8fdc4a" d="M4 25l8-8 8.5 8.5L37 8l7.5 7.5L21 40z"/><path class="hl" d="M12 20.5l8.5 8.5L37 12"/>'),
  land: zhiSvg('<path class="o" fill="#7cb84a" d="M3 34L24 22l21 12-21 11z"/><path class="o" fill="#8a5a34" d="M3 34v4l21 10V45zM45 34v4L24 48v-3z"/><path class="o" fill="url(#miWood)" d="M22.5 6h3v28h-3z"/><path class="o" fill="url(#miRed)" d="M25.5 6l15 5.5-15 6z"/>'),
  zu: zhiSvg('<path class="o" fill="#fff4dc" d="M11 5l13 13L37 5l6 6-13 13 13 13-6 6-13-13-13 13-6-6 13-13L5 11z"/>'),
  schloss: zhiSvg('<path class="o" fill="none" stroke-width="7" d="M14 23v-7c0-13 20-13 20 0v7"/><path fill="none" stroke="#cfd6dc" stroke-width="3.5" d="M14 23v-7c0-13 20-13 20 0v7"/><rect class="o" x="8" y="21" width="32" height="23" rx="4" fill="url(#miGold)"/><circle cx="24" cy="31" r="3.5" fill="#4a2e10"/><path fill="#4a2e10" d="M22.5 32h3v7h-3z"/>')
};

// === Lage ==================================================================================================================
const ZHH = { an: false, ruhe: false, kampf: false, auf: false, warUeb: false, chips: null, ecke: null, key: '', eckKey: '', platz: 0 };
// Fenster der Karte in Handygröße (Tablets haben Platz für die große)
const zhhKlein = () => !!input.touchUi && (innerHeight < 480 || innerWidth < 480);
// Wo ist die Figur, und wird gekämpft? null: nicht daheim (oder am PC)
function zhhLage() {
  const p = game.player;
  if (!p || !game.running || !input.touchUi || (typeof WAECHTER !== 'undefined' && WAECHTER)) return null;
  if (typeof hudLayout !== 'undefined' && hudLayout.editing) return null;
  const s = zhSlotAt(p.x, p.y);
  if (s < 0) return null;
  const B = zhBesuchHier(p, s);
  const own = !B && zhSlotOf(p.name) === s;
  const ueb = (own && !!ZUL) || ZUH.has(s) || (!!B && !!B.ueb) || (!own && game.monsters.some((m) => m.zuR && !m.dead));
  return { p, s, B, own, ueb, kampf: ueb || !!game.duel || !!p.dead || ZHH.kampf };
}

function zhhCss() {
  if (zhhCss.da) return;
  zhhCss.da = true;
  const st = document.createElement('style');
  st.textContent = `
.zhi{width:28px;height:28px;display:block;flex:none;overflow:visible;fill:none;stroke:none;filter:drop-shadow(0 1px 1.2px rgba(0,0,0,.6))}
.zhi .o{stroke:#1d1209;stroke-width:2.4;stroke-linejoin:round;stroke-linecap:round}
.zhi .d{stroke:#1d1209;stroke-width:1.6;stroke-linecap:round}.zhi path.d:not([fill]){fill:none}
.zhi .hl{fill:none;stroke:#fff;stroke-opacity:.6;stroke-width:2;stroke-linecap:round}
body.zhh #questTrack,body.zhh #btnGf:not(.gf-pulse),body.zhh .hud-bottom>.xp{display:none!important}
body.zhh-ruhe .hud-bottom,body.zhh-ruhe #btnAttack{display:none!important}
body.zhh:not(.zhh-auf) #zhHud{display:none!important}
body.zhh-ruhe .banner{margin-top:34px}
#zhhChips,#zhhEcke{position:absolute;z-index:4;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
#zhhChips[hidden],#zhhEcke[hidden]{display:none}
#zhhChips{display:flex;flex-wrap:wrap;gap:5px 6px;pointer-events:none}
#hud .zhh-chip{position:relative;display:flex;align-items:center;gap:5px;height:26px;margin:0;padding:0 10px 1px 5px;border:1.5px solid #c9a35a;border-radius:13px;overflow:hidden;pointer-events:auto;cursor:pointer;
 background:linear-gradient(180deg,rgba(58,46,28,.93),rgba(26,19,11,.95));box-shadow:0 0 0 1.5px rgba(18,12,8,.85),0 2px 6px rgba(0,0,0,.45);color:#fff0cc;font:700 12px/1 inherit;font-family:inherit;white-space:nowrap;-webkit-tap-highlight-color:transparent}
#hud .zhh-chip .zhi{width:17px;height:17px;position:relative}#hud .zhh-chip span{position:relative;text-shadow:0 1px 2px #000;font-variant-numeric:tabular-nums}
#hud .zhh-chip>i{position:absolute;left:0;top:0;bottom:0;background:linear-gradient(180deg,rgba(232,176,60,.62),rgba(176,112,22,.62))}
#hud .zhh-chip.ueb>i{background:linear-gradient(180deg,rgba(214,84,52,.7),rgba(146,38,24,.7))}
#hud .zhh-chip.hp>i{background:linear-gradient(180deg,rgba(130,206,76,.75),rgba(62,132,44,.75))}
#hud .zhh-chip.hp.tief>i{background:linear-gradient(180deg,rgba(240,110,70,.8),rgba(168,40,28,.8))}
#hud .zhh-chip.warn{border-color:#ffb45a;animation:zhh-puls .9s ease-in-out infinite}
@keyframes zhh-puls{50%{filter:brightness(1.4)}}
#zhhEcke{right:calc(var(--arc-r) + 4px);bottom:calc(var(--edge-b) + 4px);display:flex;flex-direction:column;align-items:flex-end;gap:9px;pointer-events:none}
#zhhEcke>div{display:flex;align-items:flex-end;justify-content:flex-end;flex-wrap:wrap;gap:10px}#zhhEcke>div:empty{display:none}
#hud .zhh-rund{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;margin:0;padding:0;border:0;border-radius:50%;pointer-events:auto;cursor:pointer;-webkit-tap-highlight-color:transparent;
 width:46px;height:46px;color:#fff0cc;font:700 10px/1 inherit;font-family:inherit;text-shadow:0 1px 2px #000;
 background:radial-gradient(circle at 38% 28%,#5a4830,#20170d 72%);box-shadow:0 0 0 1.5px #120c08,0 0 0 3.5px #c9a35a,0 0 0 5px #120c08,0 4px 10px rgba(0,0,0,.55);transition:transform .1s}
#hud .zhh-rund:active,#hud .zhh-pille:active{transform:scale(.93)}
#hud .zhh-rund.gross{width:76px;height:76px;font-size:13px;letter-spacing:.02em;background:radial-gradient(circle at 40% 26%,#ffe7a2,#dfa336 62%,#9a6418);color:#fff8e2;text-shadow:0 1px 0 #6a3e08,0 0 4px #5a3206,0 0 3px #5a3206}
#hud .zhh-rund.gross .zhi{width:42px;height:42px;margin-top:-3px}
#hud .zhh-rund.aus .zhi{opacity:.75}
#hud .zhh-rund.gold{width:52px;height:52px;background:radial-gradient(circle at 40% 28%,#6a5426,#2a1d0c 72%);margin-bottom:0}
#hud .zhh-rund.gold .zhi{width:31px;height:31px;margin-top:-7px}
#hud .zhh-rund.gold b{position:absolute;left:50%;bottom:-4px;transform:translateX(-50%);padding:2px 6px 2.5px;border-radius:8px;background:#2a1c0a;border:1px solid #e8b84a;color:#ffe08a;font-size:10.5px;line-height:1;white-space:nowrap}
#hud .zhh-rund.wasser{background:radial-gradient(circle at 40% 28%,#8fd6ff,#2f86cf 58%,#154a7e);animation:zhh-durst 1.4s ease-in-out infinite}#hud .zhh-rund.wasser b{border-color:#8fd0ff;background:#0f2c48;color:#d8f0ff}
@keyframes zhh-durst{50%{transform:translateY(-4px) scale(1.05)}}@media (prefers-reduced-motion:reduce){#hud .zhh-rund.wasser{animation:none}}
#hud .zhh-pille{display:flex;align-items:center;gap:6px;height:38px;margin:0;padding:0 14px 0 8px;border-radius:19px;border:0;pointer-events:auto;cursor:pointer;-webkit-tap-highlight-color:transparent;color:#2a1c08;font:700 14px/1 inherit;font-family:inherit;
 background:linear-gradient(180deg,#fff0bc,#e8bc52);box-shadow:0 0 0 1.5px #120c08,0 0 0 3px #a87a2c,0 3px 8px rgba(0,0,0,.5);white-space:nowrap;transition:transform .1s}
#hud .zhh-pille.blau{background:linear-gradient(180deg,#dcf2ff,#8cc4ec);box-shadow:0 0 0 1.5px #120c08,0 0 0 3px #3c78a6,0 3px 8px rgba(0,0,0,.5)}
#hud .zhh-pille .zhi{width:25px;height:25px}#hud .zhh-pille .za-mz{display:inline-block;width:13px;height:13px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff0b0,#e0a83a 60%,#9a6a1a);box-shadow:0 0 0 1px #5a3e10}
#zhhEcke.kampf{right:calc(var(--arc-r) + 238px)}#zhhEcke.kampf .zhh-rund{width:34px;height:34px}#zhhEcke.kampf .zhh-rund .zhi{width:21px;height:21px}
@media (orientation:portrait){#zhhEcke.kampf{right:auto;left:calc(50vw - 17px);bottom:calc(var(--edge-b) + 8px)}}
/* aufgeklapptes Fenster „Dein Zuhause“ */
body.zhh #zhHud{z-index:7;min-width:210px;max-width:min(300px,calc(100vw - 20px));padding:9px 12px 11px;border:1.5px solid #c9a35a;border-radius:13px;animation:zhh-auf .14s ease-out}
@keyframes zhh-auf{from{transform:translateY(-6px);opacity:0}}
body.zhh #zhHud [data-zh=bauen],body.zhh #zhHud [data-zh=raus]{display:none}body.zhh #zhHud .zh-b:not(:has(button:not([data-zh=bauen]):not([data-zh=raus]))){display:none}
body.zhh #zhHud button{min-height:36px;padding:5px 14px}
/* angetipptes Stück: Name und Tasten statt der großen Karte */
#zaKarte.handy{width:auto;max-width:none;padding:0;border:0;border-radius:0;background:none;box-shadow:none;pointer-events:none;overflow:visible!important;max-height:none!important;display:flex;flex-direction:column;align-items:center;gap:6px;font-size:12px}
#zaKarte.handy[hidden]{display:none}#zaKarte.handy>*{pointer-events:auto}
#zaKarte .zhh-titel{pointer-events:none;max-width:100%;padding:3px 14px 4px;border-radius:15px;text-align:center;background:radial-gradient(closest-side,rgba(14,10,6,.66),rgba(14,10,6,.5) 60%,rgba(14,10,6,0));white-space:nowrap}
#zaKarte .zhh-titel b{display:block;font-size:16px;line-height:1.15;color:#fff3cf;text-shadow:0 1px 0 #2a1808,0 0 4px #1a0f04,0 0 3px #1a0f04}
#zaKarte .zhh-titel small{display:block;font-size:11.5px;font-weight:700;line-height:1.2;color:#ffe2a0;text-shadow:0 0 3px #1a0f04,0 1px 2px #1a0f04}
#zaKarte .zhh-titel small.rot{color:#ffb4a0}#zaKarte .zhh-titel small.gruen{color:#c8f59a}#zaKarte .zhh-titel small.blau{color:#b4e2ff}
#zaKarte.handy>.za-bar{width:min(230px,100%);height:18px;margin:0;border-radius:9px;border:1.5px solid #1a1008;box-shadow:0 0 0 1px rgba(232,196,106,.55)}
#zaKarte .zhh-tasten{display:flex;gap:7px;max-width:100%;padding:3px 4px 4px;overflow-x:auto;scrollbar-width:none;touch-action:pan-x}
#zaKarte .zhh-tasten::-webkit-scrollbar{display:none}
#zaKarte .zhh-taste{position:relative;flex:none;width:68px;height:66px;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:1px;padding:0 2px 5px;border-radius:14px;border:2px solid #1a1008;color:#fff3cf;font-weight:700;
 background:linear-gradient(180deg,#7a6038,#4a361c 52%,#33240f);box-shadow:inset 0 0 0 1.5px #d8ae5a,inset 0 9px 12px -6px rgba(255,236,180,.45),0 3px 8px rgba(0,0,0,.5);transition:transform .1s}
#zaKarte .zhh-taste:active{transform:scale(.94)}
#zaKarte .zhh-taste svg.zhi{width:31px;height:31px}#zaKarte .zhh-taste img{width:38px;height:36px;object-fit:contain;filter:drop-shadow(0 1px 2px rgba(0,0,0,.6))}
#zaKarte .zhh-taste span{font-size:11px;line-height:1;white-space:nowrap;text-shadow:0 1px 2px #000,0 0 2px #000}
#zaKarte .zhh-taste em{position:absolute;left:50%;top:-1px;transform:translateX(-50%);display:flex;align-items:center;gap:3px;padding:1px 6px 2px;border-radius:0 0 8px 8px;background:#1a1008;font-style:normal;font-size:11px;line-height:1.1;color:#ffe08a;white-space:nowrap}
#zaKarte .zhh-taste em .za-mz{width:10px;height:10px}#zaKarte .zhh-taste.arm em{color:#ff9a86}
#zaKarte .zhh-taste.preis{height:66px;padding-top:10px}#zaKarte .zhh-taste.preis svg.zhi{width:27px;height:27px}
#zaKarte .zhh-taste.gruen{background:linear-gradient(180deg,#a8d85a,#5c9a2c 52%,#3c7018);box-shadow:inset 0 0 0 1.5px #d8f59a,inset 0 9px 12px -6px rgba(255,255,220,.6),0 3px 8px rgba(0,0,0,.5)}
#zaKarte .zhh-taste.gold{background:linear-gradient(180deg,#ffdc7a,#d8982a 52%,#a06a14);box-shadow:inset 0 0 0 1.5px #fff0bc,inset 0 9px 12px -6px rgba(255,255,230,.7),0 3px 8px rgba(0,0,0,.5)}
#zaKarte .zhh-taste.blau{background:linear-gradient(180deg,#8ccaf0,#4488bc 52%,#2a6090);box-shadow:inset 0 0 0 1.5px #d4efff,inset 0 9px 12px -6px rgba(255,255,255,.6),0 3px 8px rgba(0,0,0,.5)}
#zaKarte .zhh-taste.an{box-shadow:inset 0 0 0 2.5px #fff,0 3px 8px rgba(0,0,0,.5)}
#zaKarte .zhh-kopf{display:flex;align-items:center;justify-content:center;gap:2px;width:max-content;pointer-events:none}#zaKarte .zhh-kopf>i{width:50px}
#zaKarte .zhh-werk{pointer-events:auto;flex:none;width:50px;height:42px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;padding:0;border-radius:12px;border:1.5px solid #1a1008;color:#fff3cf;font-weight:700;
 background:linear-gradient(180deg,#7a6038,#4a361c 52%,#33240f);box-shadow:inset 0 0 0 1px #d8ae5a,0 2px 6px rgba(0,0,0,.45);transition:transform .1s}
#zaKarte .zhh-werk:active{transform:scale(.94)}#zaKarte .zhh-werk svg.zhi{width:22px;height:22px}#zaKarte .zhh-werk span{font-size:9.5px;line-height:1;letter-spacing:-.1px;text-shadow:0 1px 2px #000}
#zaKarte.handy>.za-satz{order:-1;margin:0;width:max-content;max-width:min(290px,72vw);padding:4px 12px;border-radius:12px;background:rgba(18,12,6,.86);text-align:center;text-wrap:balance;pointer-events:none}
#zaKarte.handy>.za-bar.wasser{margin-top:-2px}#zaKarte .za-bar>span{white-space:nowrap}
#zaKarte .zhh-pille{display:flex;align-items:center;gap:4px;height:32px;padding:0 10px 0 7px;border-radius:16px;border:1.5px solid #1a1008;color:#fff3cf;font-weight:700;font-size:11.5px;white-space:nowrap;text-shadow:0 1px 2px #000;
 background:linear-gradient(180deg,#7a6038,#4a361c 52%,#33240f);box-shadow:inset 0 0 0 1px #d8ae5a,0 2px 6px rgba(0,0,0,.45);transition:transform .1s}
#zaKarte .zhh-pille:active{transform:scale(.95)}#zaKarte .zhh-pille svg.zhi{width:21px;height:21px}
#zaKarte .zhh-pille.an{background:linear-gradient(180deg,#a8d85a,#5c9a2c 52%,#3c7018);box-shadow:inset 0 0 0 1.5px #eaffc0,0 2px 6px rgba(0,0,0,.45)}
#zaKarte .zhh-taste.zu{filter:grayscale(.8);opacity:.85}
#zaKarte .zhh-taste.saat{width:58px;background:linear-gradient(180deg,#fff6d8,#dcc48c);color:#2a1c08;box-shadow:inset 0 0 0 1.5px #a87a3c,0 3px 8px rgba(0,0,0,.5)}#zaKarte .zhh-taste.saat span{text-shadow:none;font-size:10.5px;max-width:54px;overflow:hidden;text-overflow:ellipsis}
#zaKarte .zhh-taste.saat em{left:auto;right:-1px;transform:none;border-radius:0 11px 0 8px;color:#fff3cf}
#zaKarte .zhh-stufen{width:max-content;max-width:100%;padding:2px 9px;border-radius:11px;background:rgba(18,12,6,.8);pointer-events:none}#zaKarte .zhh-stufen .zg-leiste:not(.wenig){width:min(236px,70vw)}
/* Seiten darüber: Werte, Skills, Farben */
#zaKarte .zhh-blatt{width:min(400px,100%);max-height:calc(100vh - 34px);overflow-y:auto;padding:8px 10px 10px;border-radius:14px;border:1.5px solid #c9a35a;color:#f4ecd0;font-size:12.5px;
 background:linear-gradient(180deg,rgba(66,52,32,.97),rgba(28,20,11,.98));box-shadow:0 0 0 1.5px #120c08,0 6px 20px rgba(0,0,0,.6),inset 0 1px 0 rgba(255,240,190,.2)}
#zaKarte .zhh-bk{display:flex;align-items:center;gap:8px;min-height:34px}
#zaKarte .zhh-bk b{font-size:15px;color:#ffe6a0;line-height:1.1}#zaKarte .zhh-bk small{font-size:12px;opacity:.95}#zaKarte .zhh-bk .za-leute{margin-left:auto}
#zaKarte .zhh-bk button{width:36px;height:34px;padding:0;border:1px solid #8a6a2a;border-radius:10px;background:linear-gradient(180deg,#e8dcbc,#b9a67c);display:flex;align-items:center;justify-content:center}#zaKarte .zhh-bk button svg{width:20px;height:20px}
#zaKarte .zhh-werte{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:4px 8px;margin-top:6px}
#zaKarte .zhh-werte div{display:flex;align-items:baseline;gap:5px;padding:3px 8px 4px;border-radius:8px;background:rgba(0,0,0,.3);white-space:nowrap}#zaKarte .zhh-werte i{font-style:normal;opacity:.8;margin-right:auto}#zaKarte .zhh-werte b{color:#a8f08a}
#zaKarte .zhh-blatt .za-ja{width:100%;min-height:46px;margin-top:8px;flex-direction:row;gap:12px;font-size:14px}
#zaKarte .zhh-blatt .zf-f{height:34px}#zaKarte .zhh-blatt .zt-fks{margin-top:6px}
`;
  document.head.appendChild(st);
}

// === Schilder oben: Mainbase, laufende Bauten, Gäste ======================================================================
// Ein Schild: { a: Kennung, icon, t: Text, k: Balken 0–1 oder null, cls }
function zhhSchilder(L) {
  const { p, B, own } = L;
  const now = Date.now();
  const C = [];
  // der eigene Überfall oder (seit 16.95) der beim Gastgeber
  const W = zuLauf(L.s);
  if (W && W.ph === 'lauf') {
    const hh = Math.max(0, Math.round(Number.isFinite(W.hh) ? W.hh : 100));
    C.push({ a: 'mehr', icon: 'schwerter', t: `Noch ${W.rest} von ${W.gesamt} · ${zuUhrText(Math.max(0, (W.endAt - now) / 1000))}`, k: W.gesamt ? W.rest / W.gesamt : 0, cls: 'ueb' });
    C.push({ a: 'mehr', icon: 'haus', t: hh > 0 ? `${hh} %` : 'zerstört', k: hh / 100, cls: 'hp' + (hh < 35 ? ' tief' : '') });
    // seit 17.07: die Sterne, die noch drin sind
    if (W === ZUL) C.push({ a: 'mehr', h: zstDrei(zstNoch(W)), t: '', k: null, cls: 'sterne' });
    return C;
  }
  if (B) return [{ a: 'mehr', icon: 'haus', t: `Bei ${B.name} daheim`, k: null, cls: '' }];
  if (!own) return C;
  const Z = zhState(p);
  if (ZUL) C.push({ a: 'mehr', icon: 'schwerter', t: ZUL.ph === 'warn' ? `Welle ${ZUL.n} in ${Math.max(0, Math.ceil((ZUL.at - now) / 1000))} s` : 'Die Plünderer kommen', k: 1, cls: 'ueb warn' });
  else {
    C.push({ a: 'mehr', icon: 'haus', t: Z.hs ? `Mainbase Stufe ${zaMb(Z)}` : 'Dein Zuhause', k: null, cls: '' });
    // seit 16.65 nur noch, wenn die Wellen von selbst kommen sollen
    if (Z.hs && Z.wauto && Number.isFinite(Z.ueb)) {
      const Q = zuLeiste(Z, now);
      C.push({ a: 'welle', icon: 'schwerter', t: Q.voll ? `Welle ${Z.welle || 1} · gleich` : `Welle ${Z.welle || 1} · ${zuDauerText(Q.at - now)}`, k: Q.k, cls: 'ueb' + (Q.voll ? ' warn' : '') });
    }
  }
  // seit 17.07: die Tagesaufgaben, bis alle drei geschafft sind (zuhause-aufgaben.js)
  const A = !ZUL && zauSchild(p);
  if (A) C.push(A);
  for (const J of zaJobs(Z).slice().sort((a, b) => a.e - b.e).slice(0, 3)) {
    C.push({ a: `job:${J.a}|${J.x == null ? '' : J.x}|${J.y == null ? '' : J.y}`, icon: 'bauen', t: `${zaJobName(Z, J)} ${zaUhr(J.e - now)}`, k: zaKlemm((now - J.s) / Math.max(1, J.e - J.s), 0, 1), cls: '' });
  }
  if (zh.gaeste && zh.gaeste.size) C.push({ a: 'mehr', icon: 'leute', t: [...zh.gaeste.keys()].slice(0, 2).join(', ') + (zh.gaeste.size > 2 ? ` +${zh.gaeste.size - 2}` : ''), k: null, cls: '' });
  return C;
}
function zhhChipsZeigen(L) {
  const el = ZHH.chips;
  const C = zhhSchilder(L);
  const key = C.map((c) => c.a + (c.h || c.icon) + c.cls + (c.k == null ? '-' : '+')).join('¦');
  if (key !== ZHH.key) {
    ZHH.key = key;
    el.innerHTML = C.map((c) => `<button type="button" class="zhh-chip ${c.cls}" data-zhh="${zhEsc(c.a)}">${c.k == null ? '' : '<i></i>'}${c.h || ZHI[c.icon]}<span></span></button>`).join('');
    ZHH.platz = 0;
  }
  C.forEach((c, i) => {
    const b = el.children[i];
    if (!b) return;
    const s = b.lastElementChild;
    if (s.textContent !== c.t) s.textContent = c.t;
    if (c.k != null) {
      const w = (zaKlemm(c.k, 0, 1) * 100).toFixed(1) + '%';
      const q = b.querySelector('i');
      if (q.style.width !== w) q.style.width = w;
    }
  });
  // neben der Lebensanzeige, wenn bis zum Menü Platz ist (Handy quer), sonst darunter; im Kampf immer darunter – oben in
  // der Mitte steht dann das Ziel
  const now = performance.now();
  if (ZHH.platz && now - ZHH.platz < 1000) return;
  ZHH.platz = now;
  const box = (id) => {
    const e = document.getElementById(id);
    if (!e || e.hidden || e.closest('[hidden]')) return null;
    const r = e.getBoundingClientRect();
    return r.width > 0 && r.height > 0 ? r : null;
  };
  const c = box('hudChar');
  if (!c) return;
  const M = [...document.querySelectorAll('#hud > .menu > *, #hud .hud-map')].map((e) => e.getBoundingClientRect()).filter((r) => r.width > 0 && r.left > c.right);
  const re = Math.min(innerWidth, ...M.map((r) => r.left));
  let x = c.left;
  let y = c.bottom + 4;
  let w = Math.min(330, innerWidth - c.left - 8);
  if (!L.kampf && re - c.right > 250) {
    x = c.right + 14;
    y = Math.max(5, c.top);
    w = re - x - 12;
  } else {
    for (const id of ['buffList', 'partyFrame']) {
      const r = box(id);
      if (r && r.left < c.right) y = Math.max(y, r.bottom + 4);
    }
    // seit 17.07: nicht unter die Ansage „8 Spinnen aus Osten“ in der Mitte; ist es zu eng, rutschen Mainbase und Sterne in
    // eine zweite Zeile
    if (zuLauf(L.s)) { w = Math.min(w, innerWidth / 2 - 132 - c.left); if (w < 320) w = Math.min(w, 205); }
  }
  Object.assign(el.style, { left: Math.round(x) + 'px', top: Math.round(y) + 'px', maxWidth: Math.round(w) + 'px' });
}

// === Unten rechts: Bauen, Welle, Kampftasten, Einsammeln und was hier gerade zu tun ist=========================================
// Was liegt bereit? { gold, reif, hof (Eier, Honig und Milch zusammen), trocken (Beete, in denen ohne Wasser nichts wächst) }
function zhhErtrag(Z) {
  const M = Z.gm && !zaJob(Z, 'gm') && zaMineTeil(Z) ? zaMine(Z) : null;
  let reif = 0;
  let trocken = 0;
  for (let i = 0; i < ZH.beete.n; i++) {
    if (!Z.beet[i] || !zhBeetDa(i, Z.plus)) continue;
    const S = zhBeetStand(Z.beet[i]);
    if (S.reif) reif++;
    else if (S.trocken) trocken++;
  }
  return { gold: M && (M.voll || M.k * ZA.mine.lager >= 0.5) ? M.menge : 0, reif, hof: (zaHofReif(Z) || { summe: 0 }).summe, trocken };
}
const zhhKurz = (n) => (n >= 1e6 ? `${(n / 1e6).toFixed(1).replace('.', ',')} Mio.` : n >= 1e5 ? `${Math.floor(n / 1e3)}k` : zhGold(n));
function zhhEckeZeigen(L) {
  const el = ZHH.ecke;
  const { p, own, B, ueb, kampf } = L;
  let nah = '';
  let gr = '';
  const rund = (a, icon, cls, text, name) => `<button type="button" class="zhh-rund ${cls}" data-zhh="${a}" aria-label="${name || text}">${ZHI[icon]}${text ? `<span>${text}</span>` : ''}</button>`;
  if (!kampf && own) {
    const Z = zhState(p);
    // Knöpfe der Anzeige, die nur in der Nähe eines Betts oder Beets da sind
    for (const b of zh.el && !zh.el.hidden ? zh.el.querySelectorAll('.zh-b [data-zh]') : []) {
      const a = b.dataset.zh;
      const N = { ernten: ['Ernten', 'ernten', ''], giessen: ['Gießen', 'giessen', 'blau'], ruhen: ['Ausruhen', 'ruhen', ''] }[a];
      if (N) nah += `<button type="button" class="zhh-pille ${N[2]}" data-zhh="nah:${a}">${ZHI[N[1]]}${N[0]}</button>`;
    }
    const SD = zuSchaden(p);
    if (zstTruhen(Z)) nah += zstPille(Z, 'zhh-pille zst-pille');
    if (SD.summe) nah += `<button type="button" class="zhh-pille" data-zhh="rep">${ZHI.flick}Reparieren<i class="za-mz"></i>${zhhKurz(SD.summe)}</button>`;
    const E = zhhErtrag(Z);
    // seit 16.70: gießt alle trockenen Beete auf einmal
    if (E.trocken) gr += `<button type="button" class="zhh-rund gold wasser" data-zhh="giessen" aria-label="Trockene Beete gießen">${ZHI.giessen}<b>Gießen${E.trocken > 1 ? ' ×' + E.trocken : ''}</b></button>`;
    if (E.gold || E.reif || E.hof) gr += `<button type="button" class="zhh-rund gold" data-zhh="sammeln" aria-label="Einsammeln">${ZHI[E.gold ? 'muenzen' : E.reif ? 'ernten' : 'ei']}<b>${E.gold ? '+' + zhhKurz(E.gold) : E.reif ? E.reif + ' reif' : '+' + E.hof}</b></button>`;
    gr += rund('kampf', 'schwerter', '', '', 'Kampftasten zeigen') + (Z.hs ? rund('welle', 'horn', 'welle', 'Welle', 'Welle aussuchen und starten') : '') + rund('bauen', 'bauen', 'gross', 'Bauen');
  } else if (!kampf && B) gr = rund('kampf', 'schwerter', '', '', 'Kampftasten zeigen') + rund('raus', 'raus', 'gross', 'Verlassen');
  else if (own && ZUL && ZUL.ph === 'warn') nah = '<button type="button" class="zhh-pille rot" data-wl="weg">Abbrechen</button>';
  else if (!ueb && !game.duel && !p.dead) gr = rund('kampf', 'haus', '', '', 'Kampftasten weg');
  const key = nah + '¦' + gr + '¦' + kampf;
  if (key === ZHH.eckKey) return;
  // solange ein Finger auf einem Knopf liegt, nichts austauschen (der Klick ginge sonst verloren)
  if (ZHH.druck && performance.now() - ZHH.druck < 900) return;
  ZHH.eckKey = key;
  el.classList.toggle('kampf', kampf);
  el.innerHTML = `<div class="zhh-nah">${nah}</div><div class="zhh-gr">${gr}</div>`;
}
function zhhSammeln() {
  const p = game.player;
  const Z = zhState(p);
  const E = zhhErtrag(Z);
  if (E.gold) zaMineLeeren();
  if (E.hof) zaHofLeeren();
  if (E.reif) {
    const t = zhAllesErnten().join(' · ');
    if (t) zhMsg(t, 'level');
    zhShowUpdate();
  }
}
function zhhKlick(e) {
  // der Klick ist da: ab jetzt darf wieder getauscht werden (auch bei „Abbrechen“, das den Wellen gehört)
  ZHH.druck = 0;
  const b = e.target.closest('[data-zhh]');
  if (!b) return;
  e.stopPropagation();
  const [a, w] = b.dataset.zhh.split(/:(.*)/s);
  if (a === 'mehr') ZHH.auf = !ZHH.auf;
  else {
    ZHH.auf = false;
    if (a === 'bauen') zhBauStart();
    else if (a === 'welle') wlOeffnen();
    else if (a === 'aufgaben') zauOeffnen();
    else if (a === 'raus') zhLeave();
    else if (a === 'kampf') {
      ZHH.kampf = !ZHH.kampf;
      zaZu();
    } else if (a === 'rep') zuReparieren();
    else if (a === 'sammeln') zhhSammeln();
    else if (a === 'giessen') {
      zhMsg(zhAllesGiessen(), 'level');
      zhShowUpdate();
    }
    else if (a === 'nah') {
      const q = zh.el && zh.el.querySelector(`.zh-b [data-zh="${w}"]`);
      if (q) q.click();
    } else if (a === 'job') {
      // Schild einer Baustelle: das Stück auswählen
      const [art, x, y] = w.split('|');
      const T = zbkTeile(zhState(game.player)).find((q) => (art === 'mb' ? q.art === 'haus' : art === 'gm' ? q.id === 'goldmine' : art === 'hf' ? q.id === 'hof' : art === 'ms' ? q.art === 'mauer' : q.art === 'turm' && q.x === +x && q.y === +y));
      if (T) zaOeffnen(T);
    }
  }
  zhhTick();
}

// === Takt ==================================================================================================================
function zhhTick() {
  const L = zhhLage();
  const an = !!L;
  const cl = document.body.classList;
  if (!an) {
    if (!ZHH.an) return;
    ZHH.an = ZHH.ruhe = ZHH.kampf = ZHH.auf = false;
    cl.remove('zhh', 'zhh-ruhe', 'zhh-auf');
    ZHH.chips.hidden = ZHH.ecke.hidden = true;
    return;
  }
  zhhCss();
  wlCss();
  const hud = document.getElementById('hud');
  if (!ZHH.chips) {
    ZHH.chips = document.createElement('div');
    ZHH.chips.id = 'zhhChips';
    ZHH.ecke = document.createElement('div');
    ZHH.ecke.id = 'zhhEcke';
    for (const el of [ZHH.chips, ZHH.ecke]) {
      el.addEventListener('click', zhhKlick);
      el.addEventListener('pointerdown', () => { ZHH.druck = performance.now(); }, { passive: true });
      hud.appendChild(el);
    }
    // woanders hintippen klappt das Fenster wieder zu
    document.addEventListener('pointerdown', (e) => {
      if (!ZHH.auf || (e.target.closest && e.target.closest('#zhHud,#zhhChips'))) return;
      ZHH.auf = false;
      cl.remove('zhh-auf');
    }, true);
  }
  // ein Überfall räumt auf: Kampftasten da, Fenster zu; danach ist wieder Ruhe
  if (L.ueb && !ZHH.warUeb) ZHH.kampf = ZHH.auf = false;
  ZHH.warUeb = L.ueb;
  if (!ZHH.an) ZHH.chips.hidden = ZHH.ecke.hidden = false;
  if (ZHH.ruhe !== !L.kampf) ZHH.platz = 0;
  ZHH.an = true;
  ZHH.ruhe = !L.kampf;
  cl.add('zhh');
  cl.toggle('zhh-ruhe', ZHH.ruhe);
  cl.toggle('zhh-auf', ZHH.auf);
  if (ZBK.an) return;
  zhhChipsZeigen(L);
  zhhEckeZeigen(L);
  if (ZHH.auf && zh.el) {
    // das Fenster hängt unter den Schildern
    const r = ZHH.chips.getBoundingClientRect();
    zh.el.style.left = Math.round(Math.max(6, Math.min(r.left, innerWidth - 230))) + 'px';
    zh.el.style.top = Math.round(r.bottom + 7) + 'px';
  }
}
if (typeof zhTick === 'function') {
  const _zhhZhTick = zhTick;
  // eslint-disable-next-line no-global-assign
  zhTick = function () {
    const r = _zhhZhTick.apply(this, arguments);
    zhhTick();
    return r;
  };
}

// === Angetipptes Stück: Name und große Tasten ==============================================================================
const zhhTaste = (a, icon, text, o = {}) => `<button type="button" class="zhh-taste ${o.em ? 'preis ' : ''}${o.cls || ''}" data-za="${a}"${o.mehr || ''}${o.name ? ` aria-label="${zhEsc(o.name)}"` : ''}>${o.em ? `<em>${o.em}</em>` : ''}${o.bild || ZHI[icon]}<span>${zhEsc(text)}</span></button>`;
const zhhTitel = (name, unter, cls = '') => `<div class="zhh-titel"><b>${zhEsc(name)}</b>${unter ? `<small class="${cls}">${unter}</small>` : ''}</div>`;
const zhhReihe = (h) => `<div class="zhh-tasten">${h}</div>`;
// Drehen und Umstellen stehen klein links und rechts neben dem Namen (seit 16.66). So bleiben unten die Tasten, die man oft braucht,
// und nichts versteckt sich rechts außerhalb des Bildes. Hat ein Stück sonst keine Tasten, sind die beiden unten und groß
const zhhKlein2 = (a, icon, text) => `<button type="button" class="zhh-werk" data-za="${a}">${ZHI[icon]}<span>${zhEsc(text)}</span></button>`;
const zhhKopf = (T, titel) => `<div class="zhh-kopf">${zqTaste(T, zhhKlein2) || '<i></i>'}${titel}${zhhKlein2('platz', 'platz', 'Umstellen')}</div>`;
const zhhNurWerk = (T) => zhhReihe(zqTaste(T, zhhTaste) + zhhTaste('platz', 'platz', 'Umstellen'));
// Schalter in einer eigenen Zeile („in alle freien Beete“)
const zhhPille = (a, icon, text, o = {}) => `<button type="button" class="zhh-pille ${o.cls || ''}" data-za="${a}"${o.name ? ` aria-label="${zhEsc(o.name)}"` : ''}>${ZHI[icon]}<span>${zhEsc(text)}</span></button>`;
function zhhBlatt(zurueck, name, unter, inhalt, Z) {
  const n = Z ? zaFrei(Z) : 0;
  return `<div class="zhh-blatt"><div class="zhh-bk"><button type="button" data-za="${zurueck}" aria-label="Zurück">${zaSvg('<path d="M15 5l-7 7 7 7" stroke-width="3"/>')}</button><b>${zhEsc(name)}</b><small>${zhEsc(unter)}</small>` +
    (Z ? `<span class="za-leute${n ? '' : ' voll'}" title="Bauarbeiter: ${n} von ${zaBauer(Z)} frei">${ZA_SVG.hammer}${n}/${zaBauer(Z)}</span>` : '') + `</div>${inhalt}</div>`;
}
// was Stufen hat: Mainbase, Goldmine, Bauernhof, Türme, Mauern
function zhhStufenHtml(p, Z, T, I) {
  const N = I.n;
  const S = zuSchaden(p);
  const zustand = T.art === 'haus' ? S.haus : T.art === 'turm' && T.e[3] != null ? T.e[3] : 100;
  const kaputt = zustand < 100 || ((T.art === 'mauer' || T.art === 'mtor') && S.liste.some((e) => e.art === 'mauer' || e.art === 'tor'));
  if (zaK.seite === 'farbe' && T.art === 'haus') return zhhBlatt('farbe', 'Farben', 'kostet nichts', zaFarbHtml(Z).replace(/<div class="za-tun">.*?<\/div>$/s, ''));
  if (zaK.seite === 'fk' && T.art === 'turm') return zhhBlatt('fk', 'Skills', I.name, ztFkHtml(p, T.e));
  if (zaK.seite === 'werte') {
    const zu = zaZuSatz(p, N);
    return zhhBlatt('werte', I.name, N && !I.job ? `Stufe ${I.st} → ${N.st}` : `Stufe ${I.st} von ${I.max}`, zgxLeiste(I.st, I.max, N && !N.zu, I.look) +
      `<div class="zhh-werte">${I.zeilen.map(([t, a, b]) => `<div><i>${t}</i>${a}${N && b && String(b) !== String(a) ? `<b>→ ${b}</b>` : ''}</div>`).join('')}${zustand < 100 ? `<div><i>Zustand</i>${zustand} %</div>` : ''}</div>` + zaLookHtml(I) +
      (N && I.neu.length ? `<div class="za-neu">Neu mit Stufe ${N.st}: ${zhEsc(I.neu.join(', '))}</div>` : '') +
      (N && !I.job && !N.zu ? zaJaKnopf(p, N, N.alle ? `Alle auf Stufe ${N.st}` : 'Verbessern') : '') + (zu ? zaSatz(zu) : '') + (N ? '' : zaSatz('Höchste Stufe erreicht.', 'gut')), Z);
  }
  let t = '';
  if (I.mine && I.mine.k > 0.02) t += zhhTaste('geld', 'muenzen', 'Einsammeln', { cls: 'gold' });
  if (I.hof && I.hof.summe) t += zhhTaste('hofein', 'ei', 'Einsammeln', { cls: 'gold' });
  if (kaputt) t += zhhTaste('rep', 'flick', 'Reparieren', { cls: 'gold', em: ZA_MUENZE + zhhKurz(S.summe) });
  if (N && !I.job) t += N.zu ? zhhTaste('werte', 'schloss', 'Verbessern', { cls: 'zu', em: N.lv ? `ab Stufe ${N.lv}` : '' }) : zhhTaste('werte', 'auf', 'Verbessern', { cls: 'gruen' + (p.gold < N.gold ? ' arm' : ''), em: ZA_MUENZE + zhhKurz(N.gold) });
  else t += zhhTaste('werte', 'info', 'Werte');
  if (T.art === 'turm') t += zhhTaste('fk', 'stern', 'Skills');
  if (T.art === 'haus') t += zhhTaste('farbe', 'farben', 'Farben');
  const unter = zustand < 100 ? [`beschädigt · ${zustand} %`, 'rot'] : I.mine ? [`Stufe ${I.st} · ${zhGold(I.mine.std)} Gold je Stunde`, ''] : I.hof ? [`Stufe ${I.st} · ${I.unter}`, ''] : [`Stufe ${I.st} von ${I.max}`, ''];
  // seit 16.69 die Stufen als goldene Steine (zuhause-glanz.js)
  return zhhKopf(T, zhhTitel(I.name, ...unter)) + `<div class="zhh-stufen">${zgxLeiste(I.st, I.max, I.job && I.job.z > I.st, I.look)}</div>` +
    (I.job ? `<div class="za-bar"><i data-za-live="jk"></i><span>${ZA_SVG.hammer}<span data-za-live="jt"></span></span></div>` : I.mine ? '<div class="za-bar gold"><i data-za-live="mk"></i><span data-za-live="mt"></span></div>' : I.hof ? zaHofLagerHtml(I.hof) : '') + zhhReihe(t);
}
function zhhBeetHtml(p, Z, T) {
  const b = Z.beet && Z.beet[T.i];
  const G = zhBeetGedeckt(p, Z);
  const nass = !!(G && G.has(T.i));
  let frei = 0;
  let reif = 0;
  let durst = 0;
  for (let i = 0; i < ZH.beete.n; i++) {
    if (!zhBeetDa(i, Z.plus)) continue;
    const q = Z.beet[i];
    if (!q) { frei++; continue; }
    const S = zhBeetStand(q);
    if (S.reif) reif++;
    else if (zhDurst(q, S)) durst++;
  }
  const block = nass || (b && b.gz) ? null : zaBlockEintrag();
  const blockTaste = block ? zhhTaste('wblock', 'block', 'Wasserblock', { cls: 'blau', em: block.preis ? ZA_MUENZE + zhGold(block.preis) : 'gratis', name: `Wasserblock daneben stellen, ${block.preis ? zhGold(block.preis) + ' Gold' : 'gratis'}` }) : '';
  let t = '';
  if (!b) {
    const gs = zhGs(Z);
    const L = ZH.saat.filter((c) => zsOffen(c, gs) && zsZahl(Z, c.id) > 0);
    const alle = zaK.alle && frei > 1;
    if (reif) t += zhhTaste('alleernten', 'ernten', 'Alles ernten', { cls: 'gold', em: String(reif) });
    // ohne Wasser steht der Wasserblock vorn, dahinter die Samen
    t += blockTaste + L.map((c) => zhhTaste('saat', '', c.name, { cls: 'saat', em: '×' + zsZahl(Z, c.id), bild: `<img alt="" src="${zsIcon(c.id)}">`, mehr: ` data-c="${c.id}"`, name: `${c.name} einpflanzen, reif in ${zhDauerText(zhWachsZeit(c, Z) * 60000)}` })).join('');
    if (!L.length) t += zhhTaste('saatgut', 'samen', 'Samen', { cls: 'gruen' });
    return zhhKopf(T, zhhTitel(`Beet ${T.i + 1}`, !L.length ? 'keine Samen mehr' : nass ? 'Was soll hier wachsen?' : 'kein Wasser – ohne wächst hier nichts', !L.length || !nass ? 'rot' : '')) +
      (L.length && frei > 1 ? zhhPille('alle', 'samen', alle ? `in alle ${frei} ✓` : `in alle ${frei} Beete`, { cls: alle ? 'an' : '', name: `in alle ${frei} freien Beete auf einmal` }) : '') + zhhReihe(t);
  }
  const S = zhBeetStand(b);
  if (S.reif) t += zhhTaste('ernten', 'ernten', 'Ernten', { cls: 'gold' });
  else if (zhDurst(b, S)) t += zhhTaste('giessen', 'giessen', 'Gießen', { cls: 'blau' });
  if (reif > (S.reif ? 1 : 0)) t += zhhTaste('alleernten', 'ernten', 'Alles ernten', { cls: 'gold', em: String(reif) });
  if (durst > 1) t += zhhTaste('allegiessen', 'giessen', 'Alle gießen', { cls: 'blau', em: String(durst) });
  if (!S.reif) t += blockTaste;
  const titel = zhhTitel(S.c.name, S.reif ? 'reif' : S.trocken ? 'kein Wasser – wächst nicht' : b.gz ? 'immer feucht' : 'feucht', S.reif ? 'gruen' : S.trocken ? 'rot' : 'blau');
  return t ? zhhKopf(T, titel) + zaBeetBalken(S) + zhhReihe(t) : titel + zaBeetBalken(S) + zhhNurWerk(T);
}
function zhhKarteHtml(p, Z, T, I) {
  if (I) return zhhStufenHtml(p, Z, T, I);
  if (T.art === 'beet') return zhhBeetHtml(p, Z, T);
  if (T.id === 'presse' && typeof saftHandyHtml === 'function') return saftHandyHtml(p, Z, T);
  const n = T.id === 'wasserblock' ? zaBlockBeete(Z, T.x, T.y).length : 0;
  return zhhTitel(T.name, T.id === 'wasserblock' ? `bewässert ${n} von ${ZA.wasser.beete} Beeten` : T.S && T.S.art === 'tro' ? 'Trophäe' : T.S && T.S.g ? `Schmuck · ${T.S.g} Gemütlichkeit` : 'Schmuck', n ? 'blau' : '') + zhhNurWerk(T);
}
// Platz: unten in der Mitte zwischen Steuerknüppel und Knöpfen, hochkant darüber
function zhhKartePlatz(el) {
  const W = innerWidth;
  const H = innerHeight;
  const box = (e) => {
    if (!e || e.hidden || e.closest('[hidden]')) return null;
    const r = e.getBoundingClientRect();
    return r.width > 0 && r.height > 0 ? r : null;
  };
  const K = [...document.querySelectorAll('#skillBar .slot,#btnAttack,#quick1,#quick2,#btnAuto,#hud .potion,#zhhEcke .zhh-rund')].map(box).filter(Boolean);
  const st = box(document.getElementById('stick'));
  const chat = [...document.querySelectorAll('#btnLoot,#chatOpen,#emoteBtn')].map(box).filter(Boolean);
  const sb = parseFloat(getComputedStyle(document.getElementById('hud')).getPropertyValue('--edge-b')) || 0;
  let li = 8;
  let re = W - 8;
  let unten = Math.max(6, sb);
  const blatt = !!el.querySelector('.zhh-blatt');
  if (W > H) {
    const chatRand = Math.max(8, ...chat.map((r) => r.right + 8));
    li = Math.max(chatRand, st ? st.right + 8 : 0);
    re = Math.min(W - 8, ...K.filter((r) => r.left > W * 0.4).map((r) => r.left - 10));
    // ein aufgeklapptes Blatt darf über den Knüppel ragen
    if (blatt && re - li < 400) li = Math.max(8, re - 400);
    // ebenso viele Tasten: lieber über den Knüppel als rechts außerhalb versteckt (seit 16.66)
    const R = el.querySelector('.zhh-tasten');
    const G = el.querySelector('.sf-gitter');
    const soll = R ? [...R.children].reduce((s, e) => s + e.offsetWidth + 7, 1) : G ? 338 : 0;
    if (soll > re - li) li = Math.max(chatRand, re - soll);
  } else unten = Math.max(12, H - Math.min(H, ...K.filter((r) => r.top > H * 0.4).map((r) => r.top), st ? st.top : H, ...chat.map((r) => r.top)) + 8);
  Object.assign(el.style, { left: Math.round((li + re) / 2) + 'px', width: Math.round(re - li) + 'px', bottom: Math.round(unten) + 'px', maxHeight: '', overflowY: '' });
}
