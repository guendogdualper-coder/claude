#!/usr/bin/env node
'use strict';
// Zeichnet das Begrüßungsbild für neue Leute im Discord: Profilbild, Name und Nummer vor einer Szene aus dem Spiel. Wer
// beim Beitreten eine Klasse gewählt hat, bekommt seine Figur ins Bild. Benutzt wird es von bot.js.
//
//   node tools/discord/karte.js aus.jpg --name Mira --klasse ninja --sprache de --nummer 12 [--bild profil.png]   Probebild
//
// Gezeichnet wird mit Chromium ohne Fenster. Gesteuert wird es über zwei Leitungen, die nur dieses Programm kennt (kein
// offener Port), und es lädt nichts aus dem Netz: Bilder und Schrift stehen fertig in der Seite.
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');
const PLAN = require('./plan.js');

const BILDER = path.join(__dirname, 'bilder');
const SCHRIFT = path.join(__dirname, '..', '..', 'fonts');
const BREIT = 1000;
const HOCH = 340;
const KLASSEN = ['krieger', 'ninja', 'magier', 'schamane', 'nekromant'];

const uri = (datei, art) => `data:${art};base64,${fs.readFileSync(datei).toString('base64')}`;
const sauber = (t) => String(t).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
// Namen dürfen fast alles enthalten: unsichtbare Zeichen, umgedrehte Schreibrichtung und Türme aus Akzenten kommen weg
const nameSauber = (t) => [...String(t || '').normalize('NFC').replace(/[\p{Cc}\p{Cf}\p{Co}\p{Cn}\p{Zl}\p{Zp}]/gu, (c) => (c === '\u200d' ? c : '')).replace(/(\p{M}{2})\p{M}+/gu, '$1').replace(/\s+/g, ' ').trim()].slice(0, 32).join('') || '???';

function seite({ name, klasse, nummer, sprache, bild }) {
  const T = PLAN.begruessung.bild[sprache] || PLAN.begruessung.bild.beide;
  const K = KLASSEN.includes(klasse) ? PLAN.rollen.find((r) => r.key === klasse) : null;
  const kn = !K ? '' : sprache === 'beide' ? K.name : K.name.split(' · ')[sprache === 'en' ? 1 : 0] || K.name;
  const farbe = K ? '#' + K.farbe.toString(16).padStart(6, '0') : '#c9a35a';
  const schrift = (familie, gewicht, datei, bereich) => `@font-face{font-family:'${familie}';font-weight:${gewicht};src:url(${uri(path.join(SCHRIFT, datei), 'font/woff2')}) format('woff2');unicode-range:${bereich}}`;
  const LATEIN = 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122';
  const MEHR = 'U+0100-02BA,U+1E00-1E9F,U+1EF2-1EFF,U+2C60-2C7F,U+A720-A7FF';
  return `<!doctype html><html lang="${sprache === 'en' ? 'en' : 'de'}"><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; font-src data:; style-src 'unsafe-inline'">
<style>
${schrift('Marcellus SC', 400, 'marcellus-sc-400-latin.woff2', LATEIN)}
${schrift('Marcellus SC', 400, 'marcellus-sc-400-latin-ext.woff2', MEHR)}
${schrift('Alegreya Sans', 700, 'alegreya-sans-700-latin-lnum.woff2', LATEIN)}
*{box-sizing:border-box;margin:0}
body{position:relative;width:${BREIT}px;height:${HOCH}px;overflow:hidden;background:#1b1611;color:#ece2cb;font:700 29px 'Alegreya Sans','Noto Sans',sans-serif}
.szene{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.dunkel{position:absolute;inset:0;background:linear-gradient(90deg,rgba(24,19,14,.95) 0,rgba(24,19,14,.9) 45%,rgba(24,19,14,.6) 61%,rgba(24,19,14,0) 76%)}
.rahmen{position:absolute;inset:0;border:3px solid #6e5a34;box-shadow:inset 0 0 0 2px rgba(24,19,14,.8)}
.ich{position:absolute;left:42px;top:70px;width:200px;height:200px;border-radius:50%;padding:7px;background:linear-gradient(150deg,#ecd08a,#a97f36 55%,#e2bf72);box-shadow:0 8px 22px rgba(0,0,0,.55)}
.ich img{display:block;width:100%;height:100%;border-radius:50%;object-fit:cover;background:#2a2219;border:4px solid #1b1611}
.text{position:absolute;left:272px;top:0;height:100%;width:420px;display:flex;flex-direction:column;justify-content:center;gap:6px}
.oben{font:400 28px 'Marcellus SC','Noto Serif',serif;letter-spacing:.04em;color:#e0b965}
.name{font:400 68px/1.12 'Marcellus SC','Noto Serif','Noto Sans','Noto Sans CJK SC','Noto Sans CJK JP','Noto Color Emoji',serif;white-space:nowrap;width:max-content;text-shadow:0 3px 0 rgba(0,0,0,.45)}
.name.lang{white-space:normal;width:390px;max-height:2.24em;overflow:hidden;overflow-wrap:anywhere}
.unten{display:flex;align-items:center;gap:14px;color:#cfc3a8}
.klasse{padding:3px 14px 5px;border-radius:7px;background:rgba(0,0,0,.35);border:2px solid ${farbe};color:#fff6df}
</style></head><body>
<img class="szene" alt="" src="${uri(path.join(BILDER, `karte-${K ? klasse : 'dorf'}.jpg`), 'image/jpeg')}"><div class="dunkel"></div><div class="rahmen"></div>
${bild ? `<div class="ich"><img alt="" src="${bild}"></div>` : `<div class="ich"><img alt="" src="${uri(path.join(BILDER, 'server.png'), 'image/png')}"></div>`}
<div class="text"><div class="oben">${sauber(T.oben)}</div><div class="name" dir="auto">${sauber(nameSauber(name))}</div>
<div class="unten">${nummer ? `<span>${sauber(T.nummer.replace('{n}', nummer))}</span>` : ''}${kn ? `<span class="klasse">${sauber(kn)}</span>` : ''}</div></div>
</body></html>`;
}

// Chromium, wie es auf dem Server heißt. Liegt es woanders, steht der Weg in CHROMIUM.
const finde = () => (process.env.CHROMIUM ? [process.env.CHROMIUM] : ['/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/google-chrome']).find((x) => fs.existsSync(x));

function zeichne(html, ohneSandkasten) {
  return new Promise((gut, schlecht) => {
    const programm = finde();
    if (!programm) { schlecht(new Error('Chromium ist nicht installiert')); return; }
    const ordner = fs.mkdtempSync(path.join(os.tmpdir(), 'karte-'));
    const k = spawn(programm, ['--headless=new', '--remote-debugging-pipe', '--no-first-run', '--no-default-browser-check', '--disable-gpu', '--disable-dev-shm-usage', '--disable-extensions',
      '--disable-background-networking', '--disable-component-update', '--disable-sync', '--mute-audio', '--hide-scrollbars', ...(ohneSandkasten ? ['--no-sandbox'] : []), `--user-data-dir=${path.join(ordner, 'profil')}`, 'about:blank'],
    { stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'], env: { PATH: '/usr/bin:/bin', HOME: ordner, LANG: 'C.UTF-8' } });
    let fertig = false;
    const ende = (fehler, wert) => {
      if (fertig) return;
      fertig = true;
      clearTimeout(uhr);
      k.kill('SIGKILL');
      setTimeout(() => fs.rm(ordner, { recursive: true, force: true, maxRetries: 3 }, () => {}), 400);
      if (fehler) schlecht(fehler); else gut(wert);
    };
    const uhr = setTimeout(() => ende(new Error('Chromium braucht zu lange')), 40000);
    k.on('error', ende);
    k.on('exit', (c) => ende(new Error('Chromium ist gleich wieder zu (' + c + ')')));
    let rest = '';
    let nr = 0;
    const wartet = new Map();
    k.stdio[3].on('error', () => {});
    k.stdio[4].on('data', (d) => {
      rest += d.toString('utf8');
      for (let i = rest.indexOf('\0'); i >= 0; i = rest.indexOf('\0')) {
        const j = JSON.parse(rest.slice(0, i));
        rest = rest.slice(i + 1);
        const w = j.id && wartet.get(j.id);
        if (!w) continue;
        wartet.delete(j.id);
        if (j.error) w[1](new Error(j.error.message)); else w[0](j.result);
      }
    });
    const sag = (method, params, sessionId) => new Promise((ok, nein) => { const id = ++nr; wartet.set(id, [ok, nein]); k.stdio[3].write(JSON.stringify({ id, method, params, sessionId }) + '\0'); });
    (async () => {
      const { targetId } = await sag('Target.createTarget', { url: 'about:blank' });
      const { sessionId: s } = await sag('Target.attachToTarget', { targetId, flatten: true });
      await sag('Emulation.setDeviceMetricsOverride', { width: BREIT, height: HOCH, deviceScaleFactor: 1.5, mobile: false }, s);
      const { frameTree } = await sag('Page.getFrameTree', {}, s);
      await sag('Page.setDocumentContent', { frameId: frameTree.frame.id, html }, s);
      // auf Schrift und Bilder warten, dann lange Namen kleiner machen, notfalls auf zwei Zeilen
      const { result } = await sag('Runtime.evaluate', { awaitPromise: true, returnByValue: true, expression: `(async () => {
        await document.fonts.ready; await Promise.all([...document.images].map((b) => b.decode().catch(() => {})));
        const n = document.querySelector('.name'); let g = 68; while (n.getBoundingClientRect().width > 390 && g > 36) n.style.fontSize = (g -= 2) + 'px';
        if (n.getBoundingClientRect().width > 390) n.classList.add('lang');
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); return document.images.length; })()` }, s);
      if (!result || result.value !== 2) throw new Error('Die Seite ist nicht fertig geworden');
      const { data } = await sag('Page.captureScreenshot', { format: 'jpeg', quality: 88 }, s);
      return Buffer.from(data, 'base64');
    })().then((b) => ende(null, b), ende);
  });
}

// Auf manchen Servern startet der Sandkasten von Chromium nicht. Dann (und nur dann) ohne ihn, das wird gemerkt.
let ohne = false;
async function karte(d) {
  const html = seite(d);
  try { return await zeichne(html, ohne); } catch (e) {
    if (ohne) throw e;
    const b = await zeichne(html, true);
    ohne = true;
    return b;
  }
}
module.exports = { karte, nameSauber, KLASSEN };

if (require.main === module) {
  const a = process.argv.slice(2);
  const o = (n) => { const i = a.indexOf('--' + n); return i < 0 ? undefined : a[i + 1]; };
  const profil = o('bild');
  karte({ name: o('name') || 'Mira', klasse: o('klasse'), sprache: o('sprache') || 'de', nummer: o('nummer') || 12, bild: profil && uri(profil, 'image/png') })
    .then((b) => { fs.writeFileSync(a[0] || 'karte.jpg', b); console.log(`${a[0] || 'karte.jpg'} geschrieben, ${Math.round(b.length / 1024)} KB`); })
    .catch((e) => { console.error('Fehler: ' + e.message); process.exit(1); });
}
