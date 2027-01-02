'use strict';
// Laden beim Öffnen (seit 17.01): läuft als allererste Datei, noch vor den Stilen (index.html, <head>).
//
// Das Spiel besteht aus rund 280 Skripten, die Teile voneinander umhüllen. Kam unterwegs auch nur eine Datei nicht an
// (Funkloch, Wechsel zwischen WLAN und Mobilfunk), lief das Spiel bisher still ohne sie: ein leerer Startbildschirm,
// Fenster ohne Funktion oder ein Speichern ohne die Felder der fehlenden Datei. Darum:
//   - Fehlende Dateien: LADEN.fehlt merkt sich jede eigene Datei, die nicht ankam. Ist die Seite durch, lädt sie bis zu
//     zweimal von selbst neu (was schon da ist, kommt aus dem Speicher des Browsers, nur das Fehlende reist noch einmal).
//     Hilft das nicht, steht oben ein Hinweis mit „Neu laden“. Solange etwas fehlt, startet kein Spiel (startGame).
//   - Wörterbücher (js/sprachen/, LADEN.worte) sind die Ausnahme: Ohne sie läuft alles, nur auf Deutsch oder Englisch.
//     Auch sie holt die Seite von selbst nach, danach aber darf man trotzdem spielen (etwa ohne Internet).
//   - Stillstand: Geht es LADEN.still lang gar nicht weiter, kommt derselbe Hinweis. Lädt es doch weiter, geht er weg.
//   - Fortschritt: Anteil der gelaufenen Skripte als Streifen im wartenden Knopf des Titels (css/titel.css). Die Zahl
//     aller Skripte steht als data-skripte am eigenen Skript-Tag; tools/komplett-liste.js hält sie aktuell.
//   - Früher Tipp: Wer im Titel tippt, bevor titel.js da ist, muss nicht noch einmal tippen (LADEN.tipp).
// Die Texte stehen hier selbst auf Deutsch und Englisch: Die fehlende Datei kann gerade das Wörterbuch sein.

const LADEN = {
  fehlt: [], worte: [], tipp: null, fertig: false, neu: false,
  von: Number(document.currentScript && document.currentScript.dataset.skripte) || 280,
  key: 'seelenstein.nachgeladen', tippKey: 'seelenstein.titelTipp', mal: 2, still: 25000,
  zahl: 0, seit: performance.now(), takt: 0
};
try {
  LADEN.tipp = sessionStorage.getItem(LADEN.tippKey);
  sessionStorage.removeItem(LADEN.tippKey);
} catch (e) { /* privat */ }

function ladenText(de, en) {
  let deutsch = /^de/i.test(navigator.language || '');
  try {
    if (typeof i18n !== 'undefined') deutsch = i18n.lang === 'de';
    else deutsch = (JSON.parse(localStorage.getItem('seelenstein.optionen') || '{}').lang || (deutsch ? 'de' : 'en')) === 'de';
  } catch (e) { /* bleibt bei der Sprache des Geräts */ }
  return deutsch ? de : en;
}

// Hinweis oben mit „Neu laden“: art 'fehlt' | 'worte' | 'still', ohne art wieder weg. Eigene Stile, denn auch style.css kann fehlen.
function ladenHinweis(art) {
  let box = document.getElementById('ladeHinweis');
  if (!art || !document.body) {
    if (box) box.remove();
    return;
  }
  if (box && box.dataset.art === art) return;
  if (box) box.remove();
  box = document.createElement('div');
  box.id = 'ladeHinweis';
  box.className = 'no-tr';
  box.dataset.art = art;
  box.setAttribute('role', 'alert');
  box.style.cssText = 'position:fixed;z-index:3000;left:50%;top:max(10px,env(safe-area-inset-top,0px));transform:translateX(-50%);display:flex;align-items:center;gap:14px;' +
    'box-sizing:border-box;width:max-content;max-width:calc(100vw - 24px);padding:10px 12px 10px 16px;border:1px solid #c9a35a;border-radius:10px;background:#1b1611;color:#ece2cb;' +
    'font:16px/1.3 "Alegreya Sans",sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.6)';
  const satz = document.createElement('span');
  satz.textContent = art === 'fehlt'
    ? ladenText('Ein Teil des Spiels ist nicht angekommen. Prüfe deine Internetverbindung.', 'Part of the game did not arrive. Check your internet connection.')
    : art === 'worte' ? ladenText('Die Übersetzung ist nicht angekommen. Du kannst trotzdem spielen.', 'The translation did not arrive. You can still play.')
    : ladenText('Das Laden stockt. Prüfe deine Internetverbindung.', 'Loading has stalled. Check your internet connection.');
  const knopf = document.createElement('button');
  knopf.type = 'button';
  knopf.textContent = ladenText('Neu laden', 'Reload');
  knopf.style.cssText = 'flex:none;min-height:40px;padding:6px 16px;border:1px solid #ffe7ad;border-radius:8px;background:linear-gradient(180deg,#f0cc7c,#b97f2c);color:#2a1906;font:700 16px/1.2 "Alegreya Sans",sans-serif;white-space:nowrap';
  knopf.addEventListener('click', () => {
    try { sessionStorage.removeItem(LADEN.key); } catch (e) { /* privat */ }
    ladenNeu();
  });
  box.append(satz, knopf);
  document.body.append(box);
}

// Seite neu laden und einen wartenden Knopf im Titel mitnehmen (er wartet danach von selbst weiter)
function ladenNeu() {
  try {
    const b = document.querySelector('.titel-knopf.warte');
    if (b) sessionStorage.setItem(LADEN.tippKey, b.id);
  } catch (e) { /* privat */ }
  location.reload();
}

// Die Seite ist durch, aber es fehlt etwas: höchstens LADEN.mal-mal von selbst neu, danach der Hinweis
function ladenNochmal() {
  console.warn('Nicht angekommen:', LADEN.fehlt.concat(LADEN.worte).join(', '));
  // nur die Übersetzung: nie mitten im Spiel neu laden, und der Hinweis geht von selbst wieder
  const nurWorte = !LADEN.fehlt.length;
  const neu = () => { if (!nurWorte || typeof game === 'undefined' || !game.running) ladenNeu(); };
  // Welt-Wächter (waechter.js): dort tippt niemand, also in Ruhe immer wieder
  if (/[?&]waechter\b/.test(location.search)) {
    setTimeout(ladenNeu, 30000);
    return;
  }
  let n = LADEN.mal; // ohne Merkzettel (privates Fenster) nie von selbst, sonst womöglich endlos
  try { n = Number(sessionStorage.getItem(LADEN.key)) || 0; } catch (e) { /* privat */ }
  if (n < LADEN.mal && navigator.onLine !== false) {
    try {
      sessionStorage.setItem(LADEN.key, String(n + 1));
      LADEN.neu = true;
      setTimeout(neu, 500 + n * 1500);
      return;
    } catch (e) { /* privat: Hinweis */ }
  }
  ladenHinweis(nurWorte ? 'worte' : 'fehlt');
  if (nurWorte) setTimeout(() => ladenHinweis(null), 12000);
  addEventListener('online', neu, { once: true });
}

// Dateien, die nicht ankommen (Skripte und Stile der Seite selbst, keine später nachgeladenen)
addEventListener('error', (e) => {
  const el = e.target;
  if (LADEN.fertig || !el || !el.tagName) return;
  if (!(el.tagName === 'SCRIPT' && !el.async) && !(el.tagName === 'LINK' && el.rel === 'stylesheet')) return;
  const url = el.src || el.href || '';
  if (!url.startsWith(location.origin + '/')) return;
  const datei = url.slice(location.origin.length + 1).split('?')[0];
  (/(^|\/)js\/sprachen\//.test(datei) ? LADEN.worte : LADEN.fehlt).push(datei);
}, true);

// Tipp im Titel, bevor titel.js da ist: merken und den Knopf schon als „lädt“ zeigen
document.addEventListener('click', (e) => {
  if (typeof TITEL !== 'undefined') return;
  const b = e.target && e.target.closest && e.target.closest('.titel-knopf');
  if (!b) return;
  LADEN.tipp = b.id;
  document.querySelectorAll('.titel-knopf.warte').forEach((x) => x.classList.remove('warte'));
  b.classList.add('warte');
}, true);

LADEN.takt = setInterval(() => {
  const n = document.scripts.length;
  if (n !== LADEN.zahl) {
    LADEN.zahl = n;
    LADEN.seit = performance.now();
    ladenHinweis(null);
  } else if (performance.now() - LADEN.seit > LADEN.still) ladenHinweis('still');
  const b = document.querySelector('.titel-knopf.warte');
  if (b) b.style.setProperty('--geladen', Math.min(1, n / LADEN.von).toFixed(3));
}, 300);

document.addEventListener('DOMContentLoaded', () => {
  LADEN.fertig = true;
  clearInterval(LADEN.takt);
  if (LADEN.fehlt.length || LADEN.worte.length) {
    ladenHinweis(null);
    ladenNochmal();
    return;
  }
  ladenHinweis(null);
  try { sessionStorage.removeItem(LADEN.key); } catch (e) { /* privat */ }
});
