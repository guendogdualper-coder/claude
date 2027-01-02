#!/usr/bin/env node
'use strict';
// Schreibt seelenstein.online/discord: eine kleine Seite mit einem großen Knopf auf den Server, auf Deutsch und Englisch.
// Die Einladungen kommen aus der Ergebnisdatei von server.js (bauen --ergebnis datei.json). Bis „gruenderBis“ führt der
// Knopf auf die Einladung mit der Rolle Gründungsmitglied, danach von selbst auf die dauerhafte.
//
//   node tools/discord/seite.js ergebnis.json [zielordner]      (Zielordner sonst: discord)
const fs = require('fs');
const path = require('path');

const [datei, ziel] = [process.argv[2], process.argv[3] || path.join(__dirname, '../../discord')];
if (!datei) { console.error('Aufruf: node tools/discord/seite.js ergebnis.json [zielordner]'); process.exit(1); }
const E = JSON.parse(fs.readFileSync(datei, 'utf8'));
const LINK = /^https:\/\/discord\.gg\/[A-Za-z0-9-]{2,32}$/;
if (!LINK.test(E.einladung || '')) { console.error('In der Datei steht keine dauerhafte Einladung.'); process.exit(1); }
const gruender = E.gruender && LINK.test(E.gruender) && Date.parse(E.gruenderBis) > 0 ? { url: E.gruender, bis: new Date(E.gruenderBis).toISOString() } : null;
const tag = (spr) => new Intl.DateTimeFormat(spr, { day: 'numeric', month: 'long', timeZone: 'Europe/Berlin' }).format(new Date(gruender.bis));

const TEXT = {
  de: {
    titel: 'Der Seelenstein-Discord', satz: 'Der Treffpunkt für alle, die Seelenstein spielen. Beim Beitreten wählst du deine Sprache und siehst die Kanäle auf Deutsch oder auf Englisch.',
    knopf: 'Discord beitreten', punkte: [['krieger', 'Finde Mitspieler', 'für Dungeons, Bosse und deine Gilde'], ['mainbase', 'Zeig deine Mainbase', 'und deine besten Screenshots'],
      ['buch', 'Lies Updates zuerst', 'mit allem, was neu im Spiel ist'], ['schmied', 'Bestimme mit', 'melde Fehler und schlag Ideen vor']],
    frueh: () => `Wer bis zum ${tag('de-DE')} beitritt, behält für immer die Rolle <b>Gründungsmitglied</b>.`,
    klein: 'Discord ist ein eigener Dienst mit eigenen Regeln, eigenem Mindestalter und eigener Datenschutzerklärung.',
    unten: [['../', 'Spielen'], ['../wiki/', 'Wiki'], ['../regeln.html', 'Verhaltensregeln'], ['../datenschutz.html', 'Datenschutz']], andere: 'English'
  },
  en: {
    titel: 'The Seelenstein Discord', satz: 'The place to meet for everyone who plays Seelenstein. You pick your language when you join and see the channels in English or in German.',
    knopf: 'Join the Discord', punkte: [['krieger', 'Find other players', 'for dungeons, bosses and your guild'], ['mainbase', 'Show your main base', 'and your best screenshots'],
      ['buch', 'Read updates first', 'with everything new in the game'], ['schmied', 'Have a say', 'report bugs and suggest ideas']],
    frueh: () => `Join by ${tag('en-GB')} and you keep the role <b>Founding member</b> forever.`,
    klein: 'Discord is a separate service with its own rules, its own minimum age and its own privacy policy.',
    unten: [['../', 'Play'], ['../wiki/', 'Wiki (German)'], ['../regeln.html#en', 'Code of conduct'], ['../datenschutz.html#en', 'Privacy']], andere: 'Deutsch'
  }
};
const teil = (s) => {
  const T = TEXT[s];
  return `  <section lang="${s}">
    <h1>${T.titel}</h1>
    <p class="satz">${T.satz}</p>
    <ul>${T.punkte.map(([b, t, u]) => `<li><img src="${b}.webp" alt="" width="48" height="48"><span><b>${t}</b>${u}</span></li>`).join('')}</ul>
    <a class="los" href="${E.einladung}" rel="noopener">${T.knopf}</a>${gruender ? `
    <p class="frueh" hidden>${T.frueh()}</p>` : ''}
    <p class="klein">${T.klein}</p>
    <nav>${T.unten.map(([u, t]) => `<a href="${u}">${t}</a>`).join('')}<button type="button" data-andere="${s === 'de' ? 'en' : 'de'}" lang="${s === 'de' ? 'en' : 'de'}">${T.andere}</button></nav>
  </section>`;
};
const html = `<!DOCTYPE html>
<!-- seelenstein.online/discord, geschrieben von tools/discord/seite.js – dort ändern, nicht hier -->
<html lang="de">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Seelenstein auf Discord</title>
  <meta name="description" content="Der Discord-Server zu Seelenstein, auf Deutsch und Englisch: Mitspieler finden, Mainbase zeigen, Updates lesen, Ideen vorschlagen.">
  <meta name="theme-color" content="#12100c">
  <meta property="og:title" content="Seelenstein auf Discord">
  <meta property="og:description" content="Mitspieler finden, Mainbase zeigen, Updates lesen. Auf Deutsch und Englisch.">
  <meta property="og:image" content="https://seelenstein.online/discord/bild.jpg">
  <link rel="icon" href="../icons/icon-192.png" type="image/png">
  <link rel="stylesheet" href="../css/schriften.css">
  <style>
    :root { --night: #12100c; --brass: #c9a35a; --brass-dim: #6e5a34; --text: #ece2cb; --muted: #b3a486; color-scheme: dark; }
    * { box-sizing: border-box; }
    body { margin: 0; background: var(--night); color: var(--text); font: 17px/1.45 "Alegreya Sans", "Segoe UI", system-ui, sans-serif; }
    .bild { width: min(100%, 750px); margin: 0 auto; aspect-ratio: 5 / 2; background: url(bild.jpg) center / cover; -webkit-mask-image: linear-gradient(#000 70%, transparent); mask-image: linear-gradient(#000 70%, transparent); }
    main { width: min(640px, 100%); margin: 0 auto; padding: 0 18px 36px; }
    h1 { font: 400 clamp(25px, 7vw, 36px)/1.15 "Marcellus SC", Georgia, serif; color: var(--brass); margin: 6px 0 8px; text-align: center; text-wrap: balance; }
    .satz { margin: 0 auto 18px; max-width: 520px; text-align: center; text-wrap: pretty; }
    ul { list-style: none; margin: 0 0 20px; padding: 0; display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 10px 18px; }
    li { display: flex; align-items: center; gap: 11px; line-height: 1.25; color: var(--muted); }
    li img { flex: none; width: 48px; height: 48px; object-fit: contain; }
    li b { display: block; color: var(--text); font-size: 18px; }
    .los { display: block; width: min(340px, 100%); margin: 0 auto; padding: 14px 20px; border: 2px solid #8a6a2a; border-radius: 10px; text-align: center; text-decoration: none;
      font-weight: 700; font-size: 21px; color: #2a2010; background: linear-gradient(180deg, #ffe9a8, #e0b552); box-shadow: 0 6px 18px rgba(0, 0, 0, .5); }
    .los:hover { filter: brightness(1.07); } .los:active { transform: translateY(1px); }
    .los:focus-visible, nav a:focus-visible, nav button:focus-visible { outline: 3px solid #fff3c8; outline-offset: 2px; }
    .frueh { margin: 12px auto 0; text-align: center; color: #ffe08a; }
    .klein { margin: 16px auto 0; max-width: 460px; text-align: center; font-size: 14.5px; color: var(--muted); }
    nav { display: flex; flex-wrap: wrap; justify-content: center; gap: 4px 18px; margin-top: 18px; padding-top: 12px; border-top: 1px solid rgba(201, 163, 90, .3); }
    nav a, nav button { padding: 8px 2px; font: inherit; color: #f0cf6a; background: none; border: 0; cursor: pointer; text-decoration: underline; text-underline-offset: 3px; }
    :root:not([data-spr]) section + section { margin-top: 44px; } /* ohne Skript stehen beide Sprachen untereinander */
    [data-spr="de"] section[lang="en"], [data-spr="en"] section[lang="de"] { display: none; }
    @media (min-width: 560px) { .bild { -webkit-mask-image: linear-gradient(#000 70%, transparent), linear-gradient(90deg, transparent, #000 14%, #000 86%, transparent); -webkit-mask-composite: source-in; mask-image: linear-gradient(#000 70%, transparent), linear-gradient(90deg, transparent, #000 14%, #000 86%, transparent); mask-composite: intersect; } }
    @media (max-height: 480px) and (orientation: landscape) { .bild { width: 260px; } h1 { margin: 0 0 4px; font-size: 26px; } .satz { margin-bottom: 10px; font-size: 15.5px; line-height: 1.3; } ul { gap: 6px 18px; margin-bottom: 12px; } li img { width: 38px; height: 38px; } li b { font-size: 16px; } li { font-size: 15px; } .los { padding: 10px 20px; } }
  </style>
</head>
<body>
<div class="bild" role="img" aria-label="Seelenstein"></div>
<main>
${teil('de')}
${teil('en')}
</main>
<script>
  (function () {
    var wurzel = document.documentElement;
    function sprache(s) { wurzel.dataset.spr = s; wurzel.lang = s; document.title = s === 'de' ? 'Seelenstein auf Discord' : 'Seelenstein on Discord'; }
    sprache(/^de/i.test(navigator.language || 'de') ? 'de' : 'en');
    document.querySelectorAll('[data-andere]').forEach(function (b) { b.onclick = function () { sprache(b.dataset.andere); window.scrollTo(0, 0); }; });${gruender ? `
    if (Date.now() < Date.parse('${gruender.bis}') - 6e5) {
      document.querySelectorAll('.los').forEach(function (a) { a.href = '${gruender.url}'; });
      document.querySelectorAll('.frueh').forEach(function (p) { p.hidden = false; });
    }` : ''}
  })();
</script>
</body>
</html>
`;
fs.mkdirSync(ziel, { recursive: true });
fs.writeFileSync(path.join(ziel, 'index.html'), html);
console.log(`Geschrieben: ${path.join(ziel, 'index.html')} · ${E.einladung}${gruender ? ` · bis ${gruender.bis} ${gruender.url}` : ''}`);
