// Zuhause bauen: der Bauladen (seit 16.61, Teil 15).
// - Abteilungen mit Bild: Ressourcen (Goldmine, Beete, Wasser …), Verteidigung, Mainbase, Wege, Natur, Deko, Möbel, Trophäen, Land
//   (ZG.kats in zuhause-grund.js, Inhalt: zbkListe in zuhause-baukasten.js).
// - Jedes Stück ist eine große Karte: Bild vor einer kleinen Kulisse, Name, wozu es gut ist, Preis, wie viele schon stehen.
// - Handy: „Bauen“ öffnet den Laden über das ganze Bild. Nach der Wahl ist er zu, und man sieht nur noch das Land: unten links
//   Versetzen, Abreißen, Rückgängig und Dach, in der Mitte das gewählte Stück mit seinen Knöpfen, unten rechts „Laden“ und „Fertig“.
// - PC und Tablet behalten die Leiste am unteren Rand (zbvDock in zuhause-bauansicht.js) mit denselben Karten.
// Klicks: data-b wie in der Leiste (zbvKlick), data-l nur hier (zlKlick).

const ZL = { el: null, teile: {}, h: {}, sig: '', offen: false, kat: 'res', tipp: 0, katAlt: '' };
const ZL_KULISSE = { res: 'wiese', wehr: 'abend', haus: 'wiese', boden: 'boden', natur: 'wiese', deko: 'morgen', moebel: 'zimmer', tro: 'halle', land: 'wiese' };
// Schildchen in der Ecke der Karte: worum geht es?
const ZL_MARKE = { goldmine: 'Gold', hof: 'Farm', beet: 'Garten', wasserblock: 'Wasser', turm3: 'Wasser', herd: 'Küche', presse: 'Küche', tonne: 'Hof', scheuche: 'Hof', bienen: 'Hof', krautkasten: 'Hof', heu: 'Hof' };

// wozu ist es gut? Kurz, eine Zeile
function zlNutzen(E) {
  const Z = zbkZ();
  const id = E.id;
  if (id === 'goldmine') return `+${zhGold(Z.gm && zaMineTeil(Z) ? ZA.mine.std[Z.gm[0] - 1] : ZA.mine.std[0])} Gold je Stunde`;
  if (id === 'hof') return Z.hof && zaHofTeil(Z) ? `${zaHofText(HOF.std[Z.hof[0] - 1])} je Stunde` : 'Eier, Honig, Milch';
  if (id === 'beet') return 'Obst und Gemüse';
  if (id === 'wasserblock') return `gießt ${ZA.wasser.beete} Beete`;
  if (id === 'turm3') return `gießt ${ztKomma(ZU.arten[3].stufen[0].giess)} Felder weit`;
  if (id === 'herd') return 'zum Kochen';
  if (id === 'presse') return 'Saft hilft 1 Stunde';
  if (id === 'mauer') return `hält ${zuStufe(Z.ms || 1).hp} Treffer`;
  if (id === 'mtor') return 'dein Durchgang';
  if (id === 'turm0') return 'schnell und weit';
  if (id === 'turm1') return 'bremst Gegner';
  if (id === 'turm2') return 'trifft mehrere';
  if (id === 'turm4') return 'Blitz springt weiter';
  if (id === 'turm5') return 'wirft Felsen';
  if (id === 'turm6') return 'speit Feuer';
  if (id === 'turm7') return 'Strahl wird stärker';
  if (id.slice(0, 6) === 'boden:') return '';
  const S = zgSt(id);
  return !S ? '' : S.boss ? 'Trophäe' : S.g ? `gemütlich +${S.g}` : '';
}
const zlBild = (id, hs) => {
  const u = zbvIcon(id, hs);
  return u && u[0] !== '?' ? `<img alt="" src="${u}">` : `<span class="zl-leer"${u ? ` data-ic="${zhEsc(u.slice(1))}"` : ''}></span>`;
};
const zlMuenze = '<i class="zl-mz"></i>';
// Karte eines Stücks (E aus zbkListe)
function zlKarte(E) {
  const p = game.player;
  const Z = zbkZ();
  const voll = !!zbkVoll(E);
  const eins = E.max === 1;
  const kat = zbkKatVon(E.id);
  let unten;
  let cls = '';
  if (E.zu) {
    unten = `<span class="zl-p zu">${ZHI.schloss}${E.zu.replace('erst die Mainbase setzen', 'erst Mainbase').replace('Stufe ', '')}</span>`;
    cls = ' zu';
  } else if (voll) {
    unten = `<span class="zl-p da">${E.id === 'goldmine' && Z.gm ? `Stufe ${Z.gm[0]}` : E.id === 'hof' && Z.hof ? `Stufe ${Z.hof[0]}` : eins ? 'steht schon' : E.voll && E.n < E.max ? 'Plätze voll' : 'alle gebaut'}</span>`;
    cls = ' voll';
  } else if (!E.preis) unten = `<span class="zl-p frei">${E.frei > 1 ? `${E.frei} gratis` : 'gratis'}</span>`;
  else {
    unten = `<span class="zl-p${p.gold < E.preis ? ' arm' : ''}">${zlMuenze}${zhGold(E.preis)}</span>`;
  }
  const zahl = E.max != null && !eins ? (E.max > 60 ? (E.n ? '×' + E.n : '') : `${E.n}/${E.max}`) : E.n && !eins ? '×' + E.n : '';
  const M = ZL_MARKE[E.id];
  const nutzen = zlNutzen(E);
  return `<button type="button" class="zl-k${cls}${ZBK.stk === E.id ? ' an' : ''}" data-b="st:${E.id}"><span class="zl-bild ${ZL_KULISSE[kat] || 'wiese'}">${zlBild(E.id)}</span>${M ? `<u>${M}</u>` : ''}${zahl ? `<em>${zahl}</em>` : ''}` +
    `<span class="zl-tx"><b>${zbvTrenn(E.name)}</b>${nutzen ? `<small>${nutzen}</small>` : ''}</span>${unten}</button>`;
}
// Karte einer Handlung (alle Mauern verbessern, Reparieren)
const zlTat = (b, icon, name, text, preis, o = '') => `<button type="button" class="zl-k tat" data-b="${b}"${o}><span class="zl-bild tat">${ZHI[icon]}</span><span class="zl-tx"><b>${name}</b><small>${text}</small></span>${preis}</button>`;
function zlTaten() {
  const p = game.player;
  const Z = zbkZ();
  let out = '';
  const zz = zuZaehlen(Z.mauer || []);
  if (zz.mauer || zz.tore) {
    const I = zaInfo(p, Z, { art: 'mauer' });
    if (I.job) out += zlTat('', 'auf', 'Alle Mauern', `Stufe ${I.job.z} wird gebaut`, `<span class="zl-p da" data-uhr="${I.job.e}">${zaUhr(I.job.e - Date.now())}</span>`, ' disabled');
    else if (I.n) out += zlTat('auf:ms', 'auf', 'Alle Mauern', `auf Stufe ${I.n.st}`, I.n.zu ? `<span class="zl-p zu">${ZHI.schloss}${I.n.zu.replace('Stufe ', '')}</span>` : `<span class="zl-p${p.gold < I.n.gold ? ' arm' : ''}">${zlMuenze}${zhGold(I.n.gold)}</span>`, I.n.zu ? ' disabled' : '');
  }
  const SD = zuSchaden(p);
  if (SD.summe > 0) out += zlTat('rep', 'flick', 'Reparieren', zuSchadenText(SD), `<span class="zl-p">${zlMuenze}${zhGold(SD.summe)}</span>`);
  return out;
}
// Karten einer Abteilung
const zlKarten = (kat) => zbkListe(kat).map(zlKarte).join('') + (kat === 'wehr' ? zlTaten() : '');
// Reiter einer Abteilung: Bild und Name
function zlReiter(k, an, attr) {
  const Z = zbkZ();
  const bild = k.id === 'haus' ? zlBild('haus', Z.hs || [0, 0].concat(zbkPlan())) : k.bild ? zlBild(k.bild) : ZHI.land;
  return `<button type="button" class="${an ? 'an' : ''}" ${attr}="kat:${k.id}">${bild}<span>${k.name}</span></button>`;
}

// === Aussehen ==============================================================================================================
function zlCss() {
  if (zlCss.da) return;
  zlCss.da = true;
  zhhCss();
  zbvCss();
  const st = document.createElement('style');
  st.textContent = `
.zl-mz{display:inline-block;flex:none;width:13px;height:13px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff6c8,#f0b83a 55%,#a8701a);box-shadow:0 0 0 1px #4a300a,inset 0 0 0 1.5px rgba(120,70,10,.35)}
:is(#zbkDock,#zlHandy) .zl-k{position:relative;flex:none;display:flex;flex-direction:column;align-items:stretch;padding:0;border-radius:12px;border:2px solid #1a1008;overflow:hidden;text-align:center;color:#fff3d4;
 background:linear-gradient(180deg,#6e5232,#4a3219 60%,#352210);box-shadow:inset 0 0 0 1.5px rgba(232,190,108,.75),0 2px 5px rgba(0,0,0,.45);transition:transform .1s}
:is(#zbkDock,#zlHandy) .zl-k:active{transform:scale(.96)}
:is(#zbkDock,#zlHandy) .zl-bild{position:relative;display:flex;align-items:center;justify-content:center;height:74px;margin:3px 3px 0;border-radius:8px 8px 3px 3px;overflow:hidden;box-shadow:inset 0 0 0 1px rgba(40,22,6,.5),inset 0 -8px 12px -8px rgba(0,0,0,.4)}
:is(#zbkDock,#zlHandy) .zl-bild::before{content:"";position:absolute;left:14%;right:14%;bottom:6%;height:26%;border-radius:50%;background:radial-gradient(closest-side,rgba(20,30,8,.42),rgba(20,30,8,0))}
:is(#zbkDock,#zlHandy) .zl-bild img,:is(#zbkDock,#zlHandy) .zl-bild .zl-leer{position:relative;width:78px;height:70px;object-fit:contain;display:block;filter:drop-shadow(0 2px 2px rgba(0,0,0,.35));pointer-events:none}
.zl-bild.wiese{background:linear-gradient(180deg,#9fd6f2 0,#dff3ea 50%,#a8d26e 51%,#74ac45 100%)}
.zl-bild.abend{background:linear-gradient(180deg,#e8895c 0,#fbd49a 50%,#a3a458 51%,#6f7a3c 100%)}
.zl-bild.morgen{background:linear-gradient(180deg,#c9c2f0 0,#fbe3e0 50%,#9cce78 51%,#6ea64c 100%)}
.zl-bild.zimmer{background:linear-gradient(180deg,#e9d6ae 0,#d9bf90 56%,#7a4f2a 57%,#a87444 60%,#8a5a32 100%)}
.zl-bild.boden{background:linear-gradient(180deg,#bfe0a0,#86b85c)}
.zl-bild.halle{background:linear-gradient(180deg,#5d6596 0,#a3a9cc 55%,#6c6a78 56%,#54525f 100%)}
.zl-bild.tat{background:radial-gradient(circle at 50% 40%,#7c5a30,#3c2812)}:is(#zbkDock,#zlHandy) .zl-bild.tat svg.zhi{width:46px;height:46px}
:is(#zbkDock,#zlHandy) .zl-tx{display:block;height:31px;overflow:hidden;padding:2px 4px 0}
:is(#zbkDock,#zlHandy) .zl-tx b{display:block;font-size:12.5px;line-height:14px;font-weight:700;color:#fff3cf;text-shadow:0 1px 1px #1a0f04}
:is(#zbkDock,#zlHandy) .zl-tx small{display:block;font-size:11px;line-height:14px;color:#ffd98a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
:is(#zbkDock,#zlHandy) .zl-k>u{position:absolute;left:4px;top:4px;padding:1px 7px 2px;border-radius:7px 0 8px 0;background:rgba(40,22,6,.78);color:#ffe29a;font-size:10px;line-height:1.2;font-weight:700;text-decoration:none}
:is(#zbkDock,#zlHandy) .zl-k>em{position:absolute;right:4px;top:4px;padding:1px 6px 2px;border-radius:0 7px 0 8px;background:rgba(40,22,6,.78);color:#fff3cf;font-style:normal;font-size:10.5px;line-height:1.2;font-weight:700}
:is(#zbkDock,#zlHandy) .zl-p{display:flex;align-items:center;justify-content:center;gap:4px;height:23px;margin:auto 3px 3px;padding:0 3px;border-radius:3px 3px 8px 8px;background:#1f1307;color:#ffe08a;font-size:12.5px;line-height:1;font-weight:700;white-space:nowrap}
:is(#zbkDock,#zlHandy) .zl-p.frei{background:linear-gradient(180deg,#7dbb3c,#4c8620);color:#f6ffe4;text-shadow:0 1px 1px #21420a}
:is(#zbkDock,#zlHandy) .zl-p.arm{color:#ff9c86}
:is(#zbkDock,#zlHandy) .zl-p.zu{background:#2b2823;color:#d6cbb4;font-size:11px}:is(#zbkDock,#zlHandy) .zl-p.zu svg{width:14px;height:14px}
:is(#zbkDock,#zlHandy) .zl-p.da{background:linear-gradient(180deg,#4a86b8,#2a5a86);color:#eaf6ff}
:is(#zbkDock,#zlHandy) .zl-k.zu .zl-bild img{filter:grayscale(.75) brightness(.8)}:is(#zbkDock,#zlHandy) .zl-k.zu .zl-bild{filter:saturate(.45) brightness(.82)}
:is(#zbkDock,#zlHandy) .zl-k.an{box-shadow:inset 0 0 0 2.5px #ffe08a,0 0 0 1.5px #ffd24a,0 2px 7px rgba(0,0,0,.5)}
:is(#zbkDock,#zlHandy) .zl-k[disabled]{cursor:default}
/* Leiste am PC und am Tablet: Reiter mit Bild */
#zbkDock .zbk-kats{gap:6px}
#zbkDock .zbk-kats button{display:flex;align-items:center;gap:6px;padding:3px 12px 3px 6px;border-radius:12px;border:1.5px solid rgba(232,190,108,.4);background:linear-gradient(180deg,rgba(92,68,38,.75),rgba(40,28,14,.8));color:#f2e2b8;font-weight:700}
#zbkDock .zbk-kats button.an{background:linear-gradient(180deg,#ffe9a8,#e0b552);border-color:#8a6a2a;color:#2a2010}
#zbkDock .zbk-kats button>img,#zbkDock .zbk-kats button>.zl-leer,#zbkDock .zbk-kats button>svg.zhi{width:32px;height:30px;object-fit:contain;flex:none;display:block;filter:drop-shadow(0 1px 1px rgba(0,0,0,.5));pointer-events:none}
#zbkDock .zbk-kasten{background:linear-gradient(180deg,rgba(70,50,28,.97),rgba(30,20,10,.98));border-color:#c9a35a}
#zbkDock .zbk-li{align-items:flex-start;gap:7px;padding:2px 1px}#zbkDock .zl-k{width:106px;height:134px}
@media (min-width:1000px) and (min-height:640px){#zbkDock .zbk-li{max-height:172px}}
@media (min-width:1000px) and (min-height:900px){#zbkDock .zbk-li{max-height:276px}}
@media (max-height:480px){#zbkDock .zl-k{width:92px;height:108px}#zbkDock .zl-bild{height:50px}#zbkDock .zl-bild img,#zbkDock .zl-bild .zl-leer{width:54px;height:47px}#zbkDock .zbk-kats button>img,#zbkDock .zbk-kats button>.zl-leer,#zbkDock .zbk-kats button>svg.zhi{display:none}}
/* === Handy === */
#zlHandy{position:fixed;inset:0;z-index:40;pointer-events:none;color:#f8ecd0;font-size:13px;line-height:1.2;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;
 --rl:var(--corner-l,10px);--rr:var(--arc-r,10px);--ru:env(safe-area-inset-bottom,0px)}
#zlHandy[hidden],#zlHandy [hidden]{display:none!important}#zlHandy *{box-sizing:border-box}
#zlHandy button{font:inherit;color:inherit;margin:0;cursor:pointer;-webkit-tap-highlight-color:transparent}
#zlHandy .zl-oben{position:absolute;left:50%;top:max(7px,env(safe-area-inset-top));transform:translateX(-50%);max-width:calc(100vw - 300px);display:flex;flex-direction:column;align-items:center;gap:6px}
#zlHandy .zl-info{padding:5px 14px 6px;border-radius:15px;background:rgba(26,18,9,.86);border:1px solid rgba(232,190,108,.6);font-size:13px;font-weight:600;text-align:center;text-shadow:0 1px 1px rgba(0,0,0,.6);transition:opacity .15s}
#zlHandy .zl-info:empty{display:none}
#zlHandy .zl-info.warn{background:rgba(96,24,14,.94);border-color:#ff9a86;color:#ffe2da}#zlHandy .zl-info.gut{background:rgba(30,72,22,.94);border-color:#a8e884;color:#eaffdc}
#zlHandy .zl-gold{position:absolute;right:calc(var(--corner-r,10px) + 4px);top:max(8px,env(safe-area-inset-top));display:flex;align-items:center;gap:6px;height:28px;padding:0 12px 0 7px;border-radius:14px;background:rgba(26,18,9,.86);border:1.5px solid #c9a35a;color:#ffe08a;font-weight:700;font-size:13.5px}
#zlHandy .zl-gold .zl-mz{width:16px;height:16px}
#zlHandy .zl-wz{position:absolute;left:var(--rl);bottom:calc(max(8px,var(--ru)) + 2px);display:flex;gap:9px;pointer-events:auto}
#zlHandy .zl-re{position:absolute;right:var(--rr);bottom:calc(max(8px,var(--ru)) + 2px);display:flex;align-items:flex-end;gap:11px;pointer-events:auto}
#zlHandy .zl-r{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;width:46px;height:46px;padding:0;border:0;border-radius:50%;background:radial-gradient(circle at 38% 28%,#5a4830,#20170d 72%);
 box-shadow:0 0 0 1.5px #120c08,0 0 0 3.5px #c9a35a,0 0 0 5px #120c08,0 4px 10px rgba(0,0,0,.5);color:#fff0cc;font-weight:700;font-size:11.5px;text-shadow:0 1px 2px #000;transition:transform .1s}
#zlHandy .zl-r:active{transform:scale(.93)}#zlHandy .zl-r .zhi{width:27px;height:27px}#zlHandy .zl-r[disabled]{opacity:.45}
#zlHandy .zl-r.an{background:radial-gradient(circle at 40% 28%,#ffe9a8,#d89a30 75%)}#zlHandy .zl-r.an.rot{background:radial-gradient(circle at 40% 28%,#ffb49c,#c8402a 75%)}
#zlHandy .zl-r.ok{width:58px;height:58px;background:radial-gradient(circle at 40% 26%,#c4ee80,#5c9c2a 70%,#386a14)}#zlHandy .zl-r.ok .zhi{width:29px;height:29px;margin-top:-2px}
#zlHandy .zl-r.laden{width:76px;height:76px;font-size:13px;background:radial-gradient(circle at 40% 26%,#ffe7a2,#dfa336 62%,#9a6418);color:#fff8e2;text-shadow:0 1px 0 #6a3e08,0 0 4px #5a3206,0 0 3px #5a3206}#zlHandy .zl-r.laden .zhi{width:42px;height:42px;margin-top:-3px}
#zlHandy .zl-pille{position:absolute;left:50%;bottom:calc(max(8px,var(--ru)) - 1px);transform:translateX(-50%);display:flex;align-items:center;gap:7px;max-width:100vw;padding:5px 8px 5px 6px;border-radius:16px;pointer-events:auto;overflow-x:auto;scrollbar-width:none;touch-action:pan-x;
 background:linear-gradient(180deg,rgba(74,54,30,.95),rgba(30,20,10,.96));border:1.5px solid #c9a35a;box-shadow:0 0 0 1.5px #120c08,0 4px 12px rgba(0,0,0,.5)}
#zlHandy .zl-pille:empty{display:none}#zlHandy .zl-pille::-webkit-scrollbar{display:none}
#zlHandy .zl-pk{display:flex;align-items:center;gap:7px;flex:none;min-width:0;padding-right:3px}
#zlHandy .zl-pk>img,#zlHandy .zl-pk>.zl-leer{width:48px;height:46px;object-fit:contain;display:block;filter:drop-shadow(0 2px 2px rgba(0,0,0,.5))}
#zlHandy .zl-pk b{display:block;max-width:122px;font-size:13.5px;line-height:1.1;color:#fff3cf}#zlHandy .zl-pk small{display:flex;align-items:center;gap:4px;margin-top:3px;font-size:12px;font-weight:700;color:#ffe08a;white-space:nowrap}#zlHandy .zl-pk small.arm{color:#ff9c86}#zlHandy .zl-pk small.frei{color:#b8f08a}
#zlHandy .zl-t{position:relative;flex:none;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;min-width:50px;height:50px;padding:0 5px;border-radius:11px;border:1.5px solid #1a1008;background:linear-gradient(180deg,#6e5432,#3c2a14);box-shadow:inset 0 0 0 1px rgba(232,190,108,.55);font-size:11px;font-weight:700;line-height:1;white-space:nowrap}
#zlHandy .zl-t svg:not(.zhi){width:21px;height:21px;color:#ffe6a8}#zlHandy .zl-t .zhi{width:25px;height:25px}
#zlHandy .zl-t.an{background:linear-gradient(180deg,#ffe9a8,#dca840);color:#2a1c08}#zlHandy .zl-t.an svg:not(.zhi){color:#4a2e08}
#zlHandy .zl-t.gruen{background:linear-gradient(180deg,#a8d85a,#4c8a22);text-shadow:0 1px 1px #21420a}#zlHandy .zl-t.rot{background:linear-gradient(180deg,#f08a70,#a8321e);text-shadow:0 1px 1px #4a0c04}#zlHandy .zl-t.gold{background:linear-gradient(180deg,#ffdc7a,#c88a24);color:#2a1c08}
#zlHandy .zl-t[disabled]{filter:grayscale(.7);opacity:.7}#zlHandy .zl-t em{display:flex;align-items:center;gap:3px;font-style:normal;color:#fff0b0;font-size:11.5px}#zlHandy .zl-t .zl-mz{width:11px;height:11px}
#zlHandy.zieht .zl-wz,#zlHandy.zieht .zl-re,#zlHandy.zieht .zl-pille,#zlHandy.zieht .zl-hilfe{opacity:.22;pointer-events:none}#zlHandy.zieht .zl-info{opacity:0}
#zlHandy .zl-hilfe{display:grid;grid-template-columns:auto 1fr auto;gap:0 9px;align-items:center;padding:6px 9px 7px;border-radius:13px;pointer-events:auto;background:linear-gradient(180deg,rgba(84,62,32,.97),rgba(36,25,12,.97));border:1.5px solid #e8c060;box-shadow:0 4px 14px rgba(0,0,0,.5)}
#zlHandy .zl-hilfe i{grid-row:1/3;width:30px;height:30px;display:flex;align-items:center;justify-content:center;border-radius:50%;background:linear-gradient(180deg,#ffe9a8,#e0b552);color:#2a2010;font-style:normal;font-weight:800;font-size:16px}
#zlHandy .zl-hilfe b{color:#ffe6a0;font-size:14px}#zlHandy .zl-hilfe span{grid-column:2;font-size:12px}
#zlHandy .zl-hilfe button{grid-row:1/3;grid-column:3;min-height:36px;padding:0 6px;background:none;border:0;color:#e0cc92;font-size:11.5px;text-decoration:underline}#zlHandy .zl-hilfe button.los{padding:0 14px;border-radius:10px;background:linear-gradient(180deg,#ffe9a8,#e0b552);color:#2a2010;font-weight:700;font-size:13px;text-decoration:none}
/* der Laden selbst */
#zlHandy .zl-laden{position:absolute;inset:0;display:flex;flex-direction:column;pointer-events:auto;animation:zl-auf .16s ease-out;
 background:repeating-linear-gradient(90deg,rgba(0,0,0,.16) 0 1.5px,rgba(0,0,0,0) 1.5px 92px),repeating-linear-gradient(90deg,rgba(255,220,150,.05) 0 1px,rgba(0,0,0,0) 1px 23px),linear-gradient(180deg,#5c4122,#38260f 60%,#271909)}
@keyframes zl-auf{from{transform:translateY(26px);opacity:0}}
#zlHandy .zl-kopf{flex:none;display:flex;align-items:center;gap:9px;padding:max(5px,env(safe-area-inset-top)) calc(var(--corner-r,10px) + 4px) 4px max(14px,env(safe-area-inset-left))}
#zlHandy .zl-kopf>.zhi{width:27px;height:27px}#zlHandy .zl-kopf>b{font:400 20px/1 var(--font-display);color:#ffe2a0;text-shadow:0 1.5px 0 #241405;margin-right:auto}
#zlHandy .zl-kopf .zl-geld{display:flex;align-items:center;gap:6px;height:28px;padding:0 12px 0 7px;border-radius:14px;background:#1f1307;border:1.5px solid #c9a35a;color:#ffe08a;font-weight:700;font-size:14px}#zlHandy .zl-kopf .zl-geld .zl-mz{width:16px;height:16px}
#zlHandy .zl-kopf button{width:40px;height:34px;padding:0;display:flex;align-items:center;justify-content:center;border-radius:11px;border:2px solid #1a1008;background:linear-gradient(180deg,#f08a70,#a8321e);box-shadow:inset 0 0 0 1.5px rgba(255,214,190,.6)}#zlHandy .zl-kopf button .zhi{width:21px;height:21px}
#zlHandy .zl-kats{flex:none;display:grid;grid-template-columns:repeat(9,minmax(0,1fr));gap:4px;padding:0 max(9px,env(safe-area-inset-right)) 0 max(9px,env(safe-area-inset-left))}
#zlHandy .zl-kats button{position:relative;display:flex;flex-direction:column;align-items:center;gap:0;height:52px;padding:2px 0 0;border-radius:11px 11px 0 0;border:2px solid #1a1008;border-bottom:0;background:linear-gradient(180deg,#77592f,#4a3318);box-shadow:inset 0 0 0 1.5px rgba(232,190,108,.4);overflow:hidden}
#zlHandy .zl-kats img,#zlHandy .zl-kats .zl-leer,#zlHandy .zl-kats svg.zhi{width:38px;height:32px;object-fit:contain;display:block;filter:drop-shadow(0 1px 1px rgba(0,0,0,.5))}
#zlHandy .zl-kats span:last-child{font-size:clamp(9px,1.33vw,12px);line-height:13px;font-weight:700;color:#f4e2b6;white-space:nowrap;text-shadow:0 1px 1px #1a0f04}
#zlHandy .zl-kats button.an{background:linear-gradient(180deg,#ffe6a0,#dfae4c);box-shadow:inset 0 0 0 1.5px #fff4cc}#zlHandy .zl-kats button.an span:last-child{color:#3a2206;text-shadow:none}
#zlHandy .zl-seite{flex:1;min-height:0;overflow-y:auto;scrollbar-width:none;touch-action:pan-y;-webkit-overflow-scrolling:touch;border-top:3px solid #dfae4c;box-shadow:inset 0 7px 9px -6px rgba(0,0,0,.6);
 background:linear-gradient(180deg,rgba(20,12,4,.42),rgba(20,12,4,.2));padding:8px max(9px,env(safe-area-inset-right)) calc(8px + var(--ru)) max(9px,env(safe-area-inset-left))}
#zlHandy .zl-seite::-webkit-scrollbar{display:none}
#zlHandy .zl-karten{display:grid;grid-template-columns:repeat(auto-fill,minmax(113px,1fr));gap:8px}
#zlHandy .zl-karten .zl-k{height:134px}
#zlHandy .zl-satz{margin:0 2px 8px;font-size:13px;color:#f6e6bf}#zlHandy .zl-satz b{color:#ffe08a}
#zlHandy .zl-toast{position:absolute;left:50%;bottom:calc(14px + var(--ru));transform:translateX(-50%);z-index:2;max-width:min(520px,calc(100vw - 40px));padding:8px 18px 9px;border-radius:17px;background:rgba(96,24,14,.96);border:1.5px solid #ff9a86;color:#fff0ea;font-weight:700;font-size:14px;text-align:center;box-shadow:0 4px 14px rgba(0,0,0,.5);pointer-events:none}
#zlHandy .zl-toast.gut{background:rgba(30,72,22,.96);border-color:#a8e884;color:#eaffdc}
/* Seite der Mainbase: links das Haus, rechts alles zum Ändern */
#zlHandy .zl-haus{display:grid;grid-template-columns:minmax(190px,250px) minmax(0,1fr);gap:12px;align-items:start}
#zlHandy .zl-hl{position:sticky;top:0;display:flex;flex-direction:column;gap:7px;text-align:center}
#zlHandy .zl-hl .zl-bild{height:148px;margin:0;border-radius:12px;border:2px solid #1a1008;box-shadow:inset 0 0 0 1.5px rgba(232,190,108,.8)}#zlHandy .zl-hl .zl-bild img,#zlHandy .zl-hl .zl-bild .zl-leer{width:176px;height:142px}
#zlHandy .zl-hl b{font-size:15px;color:#ffe6a0}#zlHandy .zl-hl small{font-size:12px}
#zlHandy .zl-ja{display:flex;align-items:center;justify-content:center;gap:9px;min-height:46px;border-radius:12px;border:2px solid #1a1008;background:linear-gradient(180deg,#a8d85a,#4c8a22);box-shadow:inset 0 0 0 1.5px #d8f59a;font-size:14px;font-weight:700;text-shadow:0 1px 1px #21420a}#zlHandy .zl-ja span{display:flex;align-items:center;gap:4px}#zlHandy .zl-ja.arm span{color:#ffd0c4}
#zlHandy .zl-ja[disabled]{filter:grayscale(.75);opacity:.8}
#zlHandy .zl-hr h4{margin:0 0 5px;font-size:13px;color:#ffe08a}#zlHandy .zl-hr>div{margin-bottom:11px}
#zlHandy .zl-farben{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:6px}#zlHandy .zl-farben .zf-f{height:36px}
#zlHandy .zl-formen{display:flex;flex-wrap:wrap;gap:7px}#zlHandy .zl-formen button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;min-width:78px;min-height:40px;padding:4px 8px;border-radius:11px;border:2px solid #1a1008;background:linear-gradient(180deg,#6e5432,#3c2a14);box-shadow:inset 0 0 0 1px rgba(232,190,108,.5);font-weight:700;font-size:11.5px}
#zlHandy .zl-formen button.an{background:linear-gradient(180deg,#ffe9a8,#dca840);color:#2a1c08;box-shadow:inset 0 0 0 1.5px #fff4cc}#zlHandy .zl-formen img,#zlHandy .zl-formen .zl-leer{width:58px;height:46px;object-fit:contain;display:block}
#zlHandy .zl-seiten{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:9px}#zlHandy .zl-seiten .zl-k{height:150px}#zlHandy .zl-seiten .zl-bild{height:88px}#zlHandy .zl-seiten .zl-bild svg{width:56px;height:56px;position:relative;filter:drop-shadow(0 2px 2px rgba(0,0,0,.4))}
@media (max-width:760px){#zlHandy .zl-pk b{max-width:84px;font-size:12px}#zlHandy .zl-t{min-width:43px;font-size:10px;padding:0 3px}#zlHandy .zl-wz{gap:7px}#zlHandy .zl-r{width:42px;height:42px}#zlHandy .zl-r.laden{width:66px;height:66px;font-size:12px}#zlHandy .zl-r.ok{width:50px;height:50px;font-size:10.5px}#zlHandy .zl-r.laden .zhi{width:35px;height:35px}#zlHandy .zl-re{gap:9px}}
@media (max-width:700px){#zlHandy .zl-pk>img,#zlHandy .zl-pk>.zl-leer{display:none}#zlHandy .zl-oben{max-width:calc(100vw - 220px)}}
`;
  document.head.appendChild(st);
}

// === Handy: Seiten des Ladens ==============================================================================================
function zlHausSeite() {
  const p = game.player;
  const Z = zbkZ();
  if (!Z.hs) {
    return `<div class="zl-satz">Deine Mainbase fängt als kleine Holzhütte an und wird mit jeder Stufe schöner.</div><div class="zl-karten"><button type="button" class="zl-k" data-b="st:haus"><span class="zl-bild wiese">${zlBild('haus', [0, 0].concat(zbkPlan()))}</span><span class="zl-tx"><b>Mainbase</b><small>dein Haus</small></span><span class="zl-p frei">gratis</span></button></div>`;
  }
  const hs = Z.hs;
  const mb = zaMb(Z);
  const I = zaInfo(p, Z, { art: 'haus' });
  const mit = (i, v) => { const q = hs.slice(); q[i] = v; return q; };
  const formen = (i, L) => `<div class="zl-formen">${L.map(([n, name]) => `<button type="button" class="${hs[i] === n ? 'an' : ''}" data-b="ha:${i},${n}">${zlBild('haus', mit(i, n))}${name}</button>`).join('')}</div>`;
  const N = I.n;
  const zu = !N ? 'Höchste Stufe erreicht' : I.job ? '' : N.zu ? zaZuSatz(p, N) : zaFrei(Z) < 1 ? 'Alle Bauarbeiter sind beschäftigt' : '';
  return `<div class="zl-haus"><div class="zl-hl"><span class="zl-bild wiese">${zlBild('haus', hs)}</span><div><b>Mainbase · Stufe ${mb} von ${ZA.base.length}</b><br><small>${zhEsc(zaBase(mb).name)}</small></div>` +
    (I.job ? `<button type="button" class="zl-ja" disabled>Stufe ${I.job.z} · noch <span data-uhr="${I.job.e}">${zaUhr(I.job.e - Date.now())}</span></button>`
      : zu ? `<small>${zu}</small>` : `<button type="button" class="zl-ja${p.gold < N.gold ? ' arm' : ''}" data-b="auf:mb">Verbessern<span>${zlMuenze}${zhGold(N.gold)}</span></button>`) + '</div><div class="zl-hr">' +
    `<div><h4>Wände streichen</h4><div class="zl-farben">${zfFarbKnoepfe(hs, mb, 8, 'data-b')}</div></div><div><h4>Dach streichen</h4><div class="zl-farben">${zfFarbKnoepfe(hs, mb, 6, 'data-b')}</div></div>` +
    `<div><h4>Dachform</h4>${formen(5, ZG.haus.dach.map((e, n) => [n, e[1]]))}</div>` + (mb > 1 ? `<div><h4>Baustoff</h4>${formen(4, zfWahl(mb))}</div>` : '') +
    `<div><h4>Haustür</h4><div class="zl-formen">${[['Links', 0], ['Mitte', 1], ['Rechts', 2]].map(([t, n]) => `<button type="button" class="${hs[7] === n ? 'an' : ''}" data-b="ha:7,${n}">${t}</button>`).join('')}</div></div></div></div>`;
}
const ZL_PFEIL = zhiSvg('<path class="o" fill="url(#miGold)" d="M24 4l18 20H32v20H16V24H6z"/>');
function zlLandSeite() {
  const p = game.player;
  const Z = zbkZ();
  const preis = zgLandPreis(Z.land);
  const dreh = [-90, 0, 90, 180];
  return `<div class="zl-satz">Dein Land: <b>${Z.land[0] + Z.land[2]} × ${Z.land[1] + Z.land[3]} Felder</b>. Auf welcher Seite sollen ${ZH.landSchritt} Felder dazukommen?</div><div class="zl-seiten">` + ZG.seiten.map(([name], n) => {
    const geht = zgLandGeht(Z.land, n);
    return `<button type="button" class="zl-k${geht ? '' : ' zu'}" data-l="land:${n}"><span class="zl-bild wiese">${ZL_PFEIL.replace('<svg', `<svg style="transform:rotate(${dreh[n]}deg)"`)}</span><span class="zl-tx"><b>${name}</b><small>${geht ? `+${ZH.landSchritt} Felder` : 'weiter geht es nicht'}</small></span>` +
      (geht ? `<span class="zl-p${p.gold < preis ? ' arm' : ''}">${zlMuenze}${zhGold(preis)}</span>` : '<span class="zl-p da">fertig</span>') + '</button>';
  }).join('') + '</div>';
}
function zlSeite() {
  if (ZL.kat === 'haus') return zlHausSeite();
  if (ZL.kat === 'land') return zlLandSeite();
  if (ZL.kat === 'moebel' && !zbkZ().hs) return '<div class="zl-satz">Möbel stehen im Haus. <b>Setz zuerst deine Mainbase.</b></div>';
  return `<div class="zl-karten">${zlKarten(ZL.kat)}</div>`;
}

// === Handy: Knöpfe über dem Land ===========================================================================================
const zlT = (b, svg, t, cls = '', o = '') => `<button type="button" class="zl-t ${cls}" ${b}${o}>${svg}${t}</button>`;
const zlKopfP = (bild, name, unter, cls = '') => `<div class="zl-pk">${bild}<div><b>${zhEsc(name)}</b><small class="${cls}">${unter}</small></div></div>`;
// Bild eines gebauten Stücks
function zlTeilBild(T) {
  const Z = zbkZ();
  if (T.art === 'haus') return zlBild('haus', Z.hs);
  if (T.art === 'turm') return zlBild(`turm${zuTAi(T.e[2])}:${zuTSt(T.e[2])}`);
  if (T.id === 'goldmine') return zlBild('goldmine:' + zaMineBild(Z));
  if (T.id === 'hof') return zlBild('hof:' + zaHofBild(Z));
  return zlBild(T.art === 'mauer' || T.art === 'mtor' || T.art === 'beet' ? T.art : T.id);
}
function zlPille() {
  const p = game.player;
  const Z = zbkZ();
  if (ZBK.wz === 'weg') {
    const W = zbkAbrissWert(ZBK.weg);
    const n = W.n + W.boden;
    if (!n) return zlT('data-b="wegart:stk"', ZHI.haus, 'Stücke', ZBK.wegArt === 'stk' ? 'an' : '') + zlT('data-b="wegart:boden"', ZBV_SVG.flaeche, 'Boden', ZBK.wegArt === 'boden' ? 'an' : '');
    const T = ZBK.weg.size === 1 ? zbkTeil(Z, [...ZBK.weg][0]) : null;
    return zlKopfP('', T ? T.name : [W.n ? `${W.n} ${W.n === 1 ? 'Stück' : 'Stücke'}` : '', W.boden ? `${W.boden} Boden` : ''].filter(Boolean).join(', '), W.gold ? `${zlMuenze}+${zhGold(W.gold)}` : 'bringt nichts zurück') +
      zlT('data-b="abriss"', ZHI.weg, 'Abreißen', 'rot') + zlT('data-b="wegleer"', ZHI.zu, 'Doch nicht');
  }
  if (ZBK.wz === 'hand') {
    const T = zbkTeil(Z, ZBK.sel);
    if (!T) return '';
    const I = zaInfo(p, Z, T);
    const N = I && I.n;
    const frei = zaFrei(Z) > 0;
    let t = '';
    if (I && !I.job && N && !N.zu) t += zlT(`data-b="auf:${T.art === 'haus' ? 'mb' : I.a}"`, ZHI.auf, `<em>${zlMuenze}${zhhKurz(N.gold)}</em>`, 'gruen', frei && p.gold >= N.gold ? ' aria-label="Verbessern"' : ' disabled aria-label="Verbessern"');
    if (T.art === 'haus') t += zlT('data-l="kat:haus"', ZHI.farben, 'Farben');
    if (zqDrehbar(T)) t += zlT('data-b="dreh"', T.art === 'haus' ? ZHI.tuer : ZHI.dreh, T.art === 'haus' ? 'Tür' : 'Drehen');
    if (T.art === 'haus') t += zlT('data-b="wegwahl"', ZHI.weg, 'Abreißen', 'rot');
    else if (!(T.S && T.S.fest)) t += zlT('data-b="weg1"', ZHI.weg, 'Abreißen', 'rot');
    const unter = I ? (I.job ? `Stufe ${I.job.z} · <span data-uhr="${I.job.e}">${zaUhr(I.job.e - Date.now())}</span>` : `Stufe ${I.st}${N && N.zu ? ` · ${N.zu.replace('Mainbase Stufe', 'Mainbase')}` : ''}`) : T.art === 'beet' ? '' : T.S && T.S.g ? `gemütlich +${T.S.g}` : '';
    return zlKopfP(zlTeilBild(T), T.art === 'beet' ? 'Beet' : T.name, unter) + t;
  }
  if (ZBK.kat === 'land') {
    const preis = zgLandPreis(Z.land);
    const i = ZBK.land;
    return i >= 0 ? zlKopfP(ZHI.land, `Mehr Land: ${ZG.seiten[i][0]}`, `${zlMuenze}${zhGold(preis)}`, p.gold < preis ? 'arm' : '') + zlT('data-b="landkauf"', ZHI.ok, 'Kaufen', 'gruen', p.gold >= preis ? '' : ' disabled')
      : ZG.seiten.map(([name], n) => zlT(`data-b="land:${n}"`, ZL_PFEIL.replace('<svg', `<svg style="transform:rotate(${[-90, 0, 90, 180][n]}deg)"`), name, '', zgLandGeht(Z.land, n) ? '' : ' disabled')).join('');
  }
  if (!ZBK.stk) return '';
  const E = ZBK.stk === 'haus' ? { name: 'Mainbase', preis: 0 } : zbkEintrag(ZBK.stk);
  if (!E) return '';
  const art = zbkZugArt(ZBK.stk);
  let t = '';
  if (art) {
    const F = art === 'baum' ? [['einzeln', 'Einzeln'], ['linie', 'Reihe'], ['flaeche', 'Fläche']] : [['linie', 'Linie'], ['rahmen', 'Rahmen'], ...(art === 'boden' ? [['flaeche', 'Fläche']] : []), ['frei', 'Frei']];
    t = F.map(([id, n]) => zlT(`data-b="form:${id}"`, ZBV_SVG[id], n, zbkForm() === id ? 'an' : '')).join('');
    if (art === 'boden' && (ZBK.form === 'linie' || ZBK.form === 'frei')) t += zlT('data-l="breit"', `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="${[3, 7, 12][ZBK.breit - 1]}"><path d="M5 12h14"/></svg>`, `${ZBK.breit} breit`);
  } else {
    if (zqSeiten(ZBK.stk) > 1) t = zlT('data-b="dreh"', ZHI.dreh, 'Drehen');
  }
  return zlKopfP(ZBK.stk === 'haus' ? zlBild('haus', [0, 0].concat(zbkPlan())) : zlBild(ZBK.stk), E.name, E.preis ? zlMuenze + zhGold(E.preis) : E.frei > 1 ? `${E.frei} gratis` : 'gratis', E.preis ? (p.gold < E.preis ? 'arm' : '') : 'frei') + t;
}
function zlInfo() {
  const M = ZBK.meld;
  if (M && performance.now() < M.bis) return [M.t, M.art === 'gut' ? 'gut' : 'warn'];
  if (ZBK.hilfe) return ['', ''];
  if (ZBK.wz === 'hand') return [ZBK.sel ? 'Zieh es an seinen neuen Platz.' : 'Tippe etwas an, um es zu versetzen.', ''];
  if (ZBK.wz === 'weg') return [ZBK.weg.size ? 'Rot kommt weg.' : 'Tippe an, was weg soll, oder zieh einen Rahmen.', ''];
  if (ZBK.kat === 'land') return [ZBK.land >= 0 ? 'Der helle Streifen kommt dazu.' : 'Auf welcher Seite soll dein Land wachsen?', ''];
  if (!ZBK.stk) return ['Such dir im Laden etwas aus.', ''];
  const art = zbkZugArt(ZBK.stk);
  const mehr = ZL.tipp < 4 ? ' Zwei Finger schieben das Bild.' : '';
  if (art) {
    const f = zbkForm();
    return [{ linie: 'Ziehen baut eine Reihe.', rahmen: 'Ziehen baut einen Rahmen.', flaeche: 'Ziehen füllt eine Fläche.', frei: 'Mal mit dem Finger.', einzeln: 'Tippe auf eine freie Stelle.' }[f] + mehr, ''];
  }
  return [(ZBK.stk === 'mtor' ? 'Tippe auf eine Mauer oder eine freie Stelle.' : 'Tippe auf eine freie Stelle.') + mehr, ''];
}
// Stück aus dem Laden nehmen: Der Laden geht zu, das Stück hängt am Finger. Steht es schon (Goldmine), wird es ausgewählt
function zlNimm(id) {
  const Z = zbkZ();
  if (id !== 'haus') {
    const E = zbkEintrag(id);
    if (!E) return;
    if (E.zu) return zbkMeld(`${E.name}: ${E.zu}.`);
    if (zbkVoll(E)) {
      const T = E.max === 1 && zbkTeile(Z).find((q) => q.id === id);
      if (!T) return zbkMeld(zbkVoll(E));
      ZL.offen = false;
      zbkWerkzeug('hand');
      zbkWaehle(T.key);
      return zbkZeige(T.x + T.w / 2, T.y + T.h / 2, 0);
    }
    if (E.preis > game.player.gold) return zbkMeld(`Zu wenig Gold – ${E.name} kostet ${zhGold(E.preis)}.`);
  }
  zbkAbbruch();
  const kat = zbkKatVon(id);
  Object.assign(ZBK, { wz: 'bauen', kat, stk: id, rot: 0, land: -1, v: null, sel: '', meld: null });
  ZUB.wahl = null;
  ZBK.weg.clear();
  zbkDach(kat === 'moebel');
  ZL.offen = false;
  ZL.tipp++;
  zbkNeu();
}
function zlOeffnen(kat) {
  zbkAbbruch();
  if (kat) ZL.kat = kat;
  ZL.offen = true;
  ZBK.meld = null;
  zbkTon('schwung_leicht', 0.18);
  zbkNeu();
}
function zlZu() {
  ZL.offen = false;
  // ohne Wahl: Stücke antippen und versetzen
  if (!ZBK.stk && ZBK.wz === 'bauen' && ZBK.kat !== 'land') zbkWerkzeug('hand');
  zbkNeu();
}
function zlKlick(e) {
  const b = e.target.closest('[data-l],[data-b]');
  if (!b || !ZBK.an) return;
  if (!b.dataset.l) {
    if (b.disabled || !b.dataset.b) return;
    const [a, w] = b.dataset.b.split(/:(.*)/s);
    if (a === 'st') {
      e.stopPropagation();
      return zlNimm(w);
    }
    return zbvKlick(e);
  }
  e.stopPropagation();
  if (b.disabled) return;
  const [a, w] = b.dataset.l.split(/:(.*)/s);
  if (a === 'kat') zlOeffnen(w);
  else if (a === 'laden') zlOeffnen('');
  else if (a === 'zu') zlZu();
  else if (a === 'breit') ZBK.breit = (ZBK.breit % 3) + 1;
  else if (a === 'land') {
    if (!zgLandGeht(zbkZ().land, +w)) return zbkMeld(`Im ${ZG.seiten[+w][0]} geht es nicht weiter.`);
    zbkAbbruch();
    Object.assign(ZBK, { wz: 'bauen', kat: 'land', stk: '', sel: '', land: -1, v: null, meld: null });
    ZBK.weg.clear();
    zbkDach(false);
    ZL.offen = false;
    zbkLandWahl(+w);
  } else if (a === 'dach') {
    zbkDach(!ZBK.innen);
    if (!ZBK.innen && zbkTeil(zbkZ(), ZBK.sel) && zbkTeil(zbkZ(), ZBK.sel).art === 'moebel') zbkWaehle('');
  }
  zbkNeu();
}
function zlZeigen() {
  zlCss();
  let el = ZL.el;
  if (!el) {
    el = ZL.el = document.createElement('div');
    el.id = 'zlHandy';
    el.innerHTML = '<div class="zl-oben"><div data-r="hilfe"></div><div data-r="info" class="zl-info"></div></div><div data-r="gold" class="zl-gold"></div><div data-r="wz" class="zl-wz"></div><div data-r="pille" class="zl-pille"></div><div data-r="re" class="zl-re"></div>' +
      `<div class="zl-laden" data-r="laden" hidden><div class="zl-kopf">${ZHI.laden}<b>Bauladen</b><span class="zl-geld" data-r="geld"></span><button type="button" data-l="zu" aria-label="Schließen">${ZHI.zu}</button></div><div data-r="kats" class="zl-kats"></div><div data-r="seite" class="zl-seite"></div><div data-r="toast" class="zl-toast" hidden></div></div>`;
    document.body.appendChild(el);
    for (const q of el.querySelectorAll('[data-r]')) ZL.teile[q.dataset.r] = q;
    el.addEventListener('click', zlKlick);
    for (const t of ['pointerdown', 'touchstart', 'mousedown']) el.addEventListener(t, (e) => e.stopPropagation(), { passive: true });
  }
  const R = ZL.teile;
  if (el.hidden || !ZL.an) {
    el.hidden = false;
    ZL.an = true;
    ZL.h = {};
    ZL.sig = '';
    // Abstände zum Rand wie in der Spielanzeige (Aussparung der Kamera)
    const cs = getComputedStyle(document.getElementById('hud'));
    for (const v of ['--corner-l', '--corner-r', '--arc-r']) el.style.setProperty(v, cs.getPropertyValue(v) || '10px');
  }
  const G = ZBK.g;
  el.classList.toggle('zieht', !!(G && G.bewegt && G.art !== 'schwenk' && G.art !== 'zwei' && G.art !== 'rest'));
  const setz = (r, html) => {
    if (ZL.h[r] === html) return false;
    ZL.h[r] = html;
    R[r].innerHTML = html;
    return true;
  };
  // eine Meldung steht im offenen Laden unten, sonst oben
  const [info, art] = zlInfo();
  const toast = ZL.offen && art ? info : '';
  if (ZL.h.info !== info + art + toast) {
    ZL.h.info = info + art + toast;
    R.info.textContent = ZL.offen ? '' : info;
    R.info.className = 'zl-info' + (art ? ' ' + art : '');
    R.toast.textContent = toast;
    R.toast.className = 'zl-toast' + (art === 'gut' ? ' gut' : '');
    R.toast.hidden = !toast;
  }
  for (const q of el.querySelectorAll('[data-uhr]')) {
    const u = zaUhr(+q.dataset.uhr - Date.now());
    if (q.textContent !== u) q.textContent = u;
  }
  const p = game.player;
  const Z = zbkZ();
  const sig = [ZBK.nr, p.gold, ZBK.undo.length, ZBK.hilfe, zaJobs(Z).length, ZL.offen, ZL.kat].join('|');
  if (sig === ZL.sig) return;
  ZL.sig = sig;
  R.laden.hidden = !ZL.offen;
  const zeige = !ZL.offen;
  R.gold.hidden = R.wz.hidden = R.pille.hidden = R.re.hidden = !zeige;
  if (ZL.offen) {
    setz('geld', zlMuenze + zhGold(p.gold));
    // die Bilder dieser Seite zuerst
    if (ZL.katAlt !== ZL.kat) {
      ZL.katAlt = ZL.kat;
      ZBV.warte = [];
      R.seite.scrollTop = 0;
    }
    const y = R.seite.scrollTop;
    if (setz('seite', zlSeite())) R.seite.scrollTop = y;
    setz('kats', ZG.kats.map((k) => zlReiter(k, ZL.kat === k.id, 'data-l')).join(''));
  } else {
    setz('gold', zlMuenze + zhGold(p.gold));
    const rund = (attr, icon, name, cls = '', text = '') => `<button type="button" class="zl-r ${cls}" ${attr} aria-label="${name}">${ZHI[icon]}${text}</button>`;
    setz('wz', rund('data-b="wz:hand"', 'platz', 'Versetzen', ZBK.wz === 'hand' ? 'an' : '') + rund('data-b="wz:weg"', 'weg', 'Abreißen', ZBK.wz === 'weg' ? 'an rot' : '') +
      rund(`data-b="undo"${ZBK.undo.length ? '' : ' disabled'}`, 'undo', 'Rückgängig') + (Z.hs ? rund('data-l="dach"', 'haus', ZBK.innen ? 'Dach zeigen' : 'Dach abnehmen', ZBK.innen ? 'an' : '') : ''));
    setz('re', rund('data-b="fertig"', 'ok', 'Fertig', 'ok', 'Fertig') + rund('data-l="laden"', 'laden', 'Laden', 'laden', 'Laden'));
    setz('pille', zlPille());
    // die Mitte zwischen den Knöpfen links und rechts
    const li = R.wz.getBoundingClientRect().right + 10;
    const re = R.re.getBoundingClientRect().left - 12;
    R.pille.style.left = Math.round((li + re) / 2) + 'px';
    R.pille.style.maxWidth = Math.round(re - li) + 'px';
  }
  const H = ZBK.hilfe && !ZL.offen && ZBK_HILFE[ZBK.hilfe - 1];
  if (H && ZBK.gruss != null) {
    setz('hilfe', `<div class="zl-hilfe"><i>!</i><b>Neues, größeres Land für dich</b><span>Ab jetzt baust du alles selbst.${ZBK.gruss ? ` Für dein altes Zuhause hast du ${zhGold(ZBK.gruss)} Gold zurück.` : ''}</span><button type="button" class="los" data-b="gruss">Los geht’s</button></div>`);
  } else setz('hilfe', H ? `<div class="zl-hilfe"><i>${ZBK.hilfe}</i><b>${H.t}</b><span>${H.x()}</span><button type="button" data-b="hilfeaus">${ZBK.hilfe < ZBK_HILFE.length ? 'Überspringen' : 'Verstanden'}</button></div>` : '');
}

// === Bilder der Trophäen ===================================================================================================
// Auf dem Bild steht die Bronzestatue des Endbosses auf ihrem Sockel und die Rüstung am Ständer – im Spiel kommen beide erst
// als Figuren dazu (zuhause.js).
let ZL_BRONZE3 = null;
function zlStatue3(grp, id) {
  const m = model3('zhtro:' + id, (b) => monsterBuild(b, id));
  if (!m) return;
  if (!ZL_BRONZE3) {
    ZL_BRONZE3 = toonMat({});
    ZL_BRONZE3.onBeforeCompile = zhBronze3().onBeforeCompile;
    ZL_BRONZE3.customProgramCacheKey = () => 'zlbronze';
  }
  const gr = (m.geos.lit || m.geos.face).boundingBox || (m.geos.lit || m.geos.face).computeBoundingBox() || (m.geos.lit || m.geos.face).boundingBox;
  const s = Math.min(ZH_STATUE.h3 / Math.max(0.05, gr.max.y - gr.min.y), ZH_STATUE.w3 / Math.max(0.05, gr.max.x - gr.min.x, gr.max.z - gr.min.z)) * 1.15;
  const fig = new THREE.Group();
  for (const k of ['lit', 'face', 'outline']) {
    if (!m.geos[k]) continue;
    // eigene Hülle um dieselben Daten: das Modell selbst bleibt beim Aufräumen des Bildes heil. Die Lage steckt schon in der Figur
    const g = new THREE.BufferGeometry();
    for (const a of Object.keys(m.geos[k].attributes)) if (a.slice(0, 4) !== 'skin') g.setAttribute(a, m.geos[k].attributes[a]);
    if (m.geos[k].index) g.setIndex(m.geos[k].index);
    g.boundingBox = gr.clone();
    g.boundingBox.min.set(gr.min.x * s, ZH_SOCKEL3, gr.min.z * s);
    g.boundingBox.max.set(gr.max.x * s, ZH_SOCKEL3 + (gr.max.y - gr.min.y) * s, gr.max.z * s);
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 99);
    g.shared = true;
    fig.add(new THREE.Mesh(g, k === 'outline' ? mat3('zlKante', () => outlineMat(0.02, false, 0, 0x1a1210)) : ZL_BRONZE3));
  }
  fig.scale.setScalar(s);
  fig.position.y = ZH_SOCKEL3 - gr.min.y * s;
  grp.add(fig);
}
// Ständer mit Wams, Schulterplatten, Helm, Schild und Schwert
function zlRuestung3(grp) {
  const b = new Bake3(false);
  const H = '#8a5c34';
  const E = '#a9b2bc';
  const L = '#7a4a28';
  const z = 0.25;
  b.add(new THREE.CylinderGeometry(0.045, 0.055, 1.1, 8), H, { p: [0, 0.6, z] });
  b.add(new THREE.CylinderGeometry(0.035, 0.035, 0.78, 7), H, { p: [0, 1.07, z], r: [0, 0, Math.PI / 2] });
  b.add(new THREE.CylinderGeometry(0.27, 0.19, 0.34, 12), E, { p: [0, 0.98, z], s: [1, 1, 0.74], shade: 0.25 });
  b.add(new THREE.CylinderGeometry(0.2, 0.3, 0.3, 12), '#8f2f2c', { p: [0, 0.67, z], s: [1, 1, 0.78], shade: 0.35 });
  b.add(new THREE.CylinderGeometry(0.213, 0.213, 0.075, 12), L, { p: [0, 0.81, z], s: [1, 1, 0.78] });
  b.add(wbox(0.09, 0.09, 0.04, 0.01), '#e0b04c', { p: [0, 0.81, z + 0.17] });
  b.add(wbox(0.05, 0.3, 0.03, 0.01), '#d8dee4', { p: [0, 0.98, z + 0.195], r: [-0.12, 0, 0] });
  for (const s of [-1, 1]) {
    b.add(new THREE.SphereGeometry(0.15, 10, 7, 0, Math.PI * 2, 0, Math.PI / 2), '#c3cad2', { p: [s * 0.3, 1.06, z], r: [0, 0, -s * 0.35], s: [1.05, 0.95, 1], shade: 0.2, inner: 0.5 });
    b.add(new THREE.TorusGeometry(0.15, 0.018, 5, 14), '#e0b04c', { p: [s * 0.3, 1.065, z], r: [Math.PI / 2, -s * 0.35, 0] });
  }
  b.add(new THREE.CylinderGeometry(0.15, 0.17, 0.22, 12), E, { p: [0, 1.36, z] });
  b.add(new THREE.SphereGeometry(0.152, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), '#c3cad2', { p: [0, 1.46, z], s: [1, 0.95, 1] });
  b.add(wbox(0.2, 0.035, 0.03, 0.008), '#20242a', { p: [0, 1.4, z + 0.15] });
  b.add(wbox(0.035, 0.22, 0.03, 0.008), '#e0b04c', { p: [0, 1.38, z + 0.165] });
  for (let i = 0; i < 6; i++) b.add(new THREE.SphereGeometry(0.055, 7, 6), i % 2 ? '#b8332c' : '#d2483a', { p: [0, 1.6 + Math.sin(i * 0.62) * 0.05, z + 0.12 - i * 0.055], s: [0.8, 1.3, 1] });
  // Schild und Schwert am Fuß
  b.add(new THREE.CylinderGeometry(0.21, 0.21, 0.04, 14), '#345f8e', { p: [0.3, 0.27, z + 0.24], r: [1.25, 0, 0.12] });
  b.add(new THREE.TorusGeometry(0.21, 0.022, 5, 18), '#c9a35a', { p: [0.3, 0.27, z + 0.255], r: [-0.32, 0.03, 0] });
  b.add(new THREE.SphereGeometry(0.06, 8, 6), '#e0b04c', { p: [0.3, 0.28, z + 0.28], s: [1, 1, 0.6] });
  b.add(wbox(0.05, 0.66, 0.016, 0.006), '#d8dee4', { p: [-0.33, 0.43, z + 0.17], r: [-0.14, 0, 0.16] });
  b.add(wbox(0.2, 0.035, 0.04, 0.01), '#c9a35a', { p: [-0.385, 0.77, z + 0.12], r: [-0.14, 0, 0.16] });
  b.add(new THREE.CylinderGeometry(0.018, 0.018, 0.13, 6), L, { p: [-0.4, 0.85, z + 0.11], r: [-0.14, 0, 0.16] });
  const geos = b.build();
  for (const k of Object.keys(geos)) if (geos[k]) worldMesh(grp, k, geos[k], false);
}

// 2D: dasselbe gemalt
const ZL_BILD2 = { x: -34, y: -66, w: 68, h: 74 };
const zlTro2 = (id, links) => getSprite('zltro:' + id + (links ? ':l' : ''), ZL_BILD2, (c) => {
  PROP_ART.zhsockel(c);
  const sp = zhStatueSprite(id);
  if (links) c.scale(-1, 1);
  if (sp) c.drawImage(sp.img, sp.bounds.x, sp.bounds.y - ZH_STATUE.top2, sp.bounds.w, sp.bounds.h);
});
const zlPuppe2 = () => getSprite('zlpuppe', ZL_BILD2, (c) => {
  const k = (x, y, w, h, r, f) => box(c, x, y, w, h, r, f);
  if (PROP_ART.zhpuppe) PROP_ART.zhpuppe(c);
  k(-1.6, -30, 3.2, 28, 1, '#8a5c34');
  k(-9, -22, 18, 12, 3, '#8f2f2c');
  k(-9.5, -36, 19, 15, 4, '#a9b2bc');
  k(-9.5, -22.5, 19, 3, 1, '#7a4a28');
  k(-1.8, -23, 3.6, 4, 0.8, '#e0b04c');
  k(-15.5, -38, 9, 7, 3, '#c3cad2');
  k(6.5, -38, 9, 7, 3, '#c3cad2');
  k(-6.5, -53, 13, 14, 5, '#b6bfc8');
  k(-4.5, -47, 9, 2.4, 0.6, '#20242a');
  k(-1, -50, 2, 10, 0.6, '#e0b04c');
  k(-2.4, -60, 4.8, 9, 2.4, '#c93c32');
  for (const [r, f] of [[7.4, '#c9a35a'], [5.9, '#345f8e'], [2, '#e0b04c']]) k(13 - r, -9 - r, r * 2, r * 2, r, f);
  k(-14.5, -27, 2.4, 24, 0.8, '#d8dee4');
  k(-17, -28.5, 7.4, 2.4, 0.8, '#c9a35a');
});

// === In den Baukasten einhängen ============================================================================================
{
  const _zlDock = zbvDock;
  // eslint-disable-next-line no-global-assign
  zbvDock = function () {
    if (!zhhKlein()) {
      zlCss();
      if (ZL.el && !ZL.el.hidden) {
        ZL.el.hidden = true;
        ZL.an = false;
      }
      return _zlDock.apply(this, arguments);
    }
    if (ZBV.dock) ZBV.dock.hidden = true;
    return zlZeigen();
  };
  const _zlGruppe = zbvGruppe;
  // eslint-disable-next-line no-global-assign
  zbvGruppe = function (T, voll, innen, zweck) {
    const grp = _zlGruppe.apply(this, arguments);
    if (zweck === 'bild' && T.S && (T.S.art === 'tro' || T.S.art === 'puppe')) {
      try {
        if (T.S.art === 'puppe') zlRuestung3(grp);
        else zlStatue3(grp, T.S.id.slice(4));
      } catch (e) { zbkFehler(e); }
    }
    return grp;
  };
  const _zlAus = zbvAus;
  // eslint-disable-next-line no-global-assign
  zbvAus = function () {
    if (ZL.el) ZL.el.hidden = true;
    ZL.an = ZL.offen = false;
    return _zlAus.apply(this, arguments);
  };
  const _zlStart = zhBauStart;
  // eslint-disable-next-line no-global-assign
  zhBauStart = function () {
    const r = _zlStart.apply(this, arguments);
    // am Handy gleich in den Laden; die Anleitung zeigt ihre Schritte auf dem Land
    if (r) {
      ZL.offen = zhhKlein() && !ZBK.hilfe;
      ZL.katAlt = '';
      if (!zbkZ().hs) ZL.kat = 'haus';
      else if (ZL.kat === 'haus') ZL.kat = 'res';
    }
    return r;
  };
  // Ist das letzte Stück gesetzt, hat man am Handy wieder die Hand frei
  const _zlStueck = zbkBaueStueck;
  // eslint-disable-next-line no-global-assign
  zbkBaueStueck = function () {
    const vor = ZBK.stk;
    const r = _zlStueck.apply(this, arguments);
    if (r && vor && !ZBK.stk && !ZBK.hilfe && zhhKlein()) zbkWerkzeug('hand');
    return r;
  };
}
