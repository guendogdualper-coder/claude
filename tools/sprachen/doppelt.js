// Welche fertigen Übersetzungen würden beim zweiten Durchgang noch einmal (falsch) übersetzt? (seit 16.71.1)
// Aufruf: node tools/sprachen/doppelt.js en fr es   (N=40: so viele Beispiele je Sprache zeigen)
'use strict';
const fs = require('fs'), vm = require('vm'); const R = require('path').resolve(__dirname, '../..') + '/';
const src = fs.readFileSync(R + 'js/sprache.js', 'utf8');
for (const code of process.argv.slice(2)) {
  const w = { LANG_DATA: {} }; vm.runInNewContext(fs.readFileSync(R + 'js/sprachen/en.js', 'utf8'), { window: w }); if (code !== 'en') vm.runInNewContext(fs.readFileSync(R + 'js/sprachen/' + code + '.js', 'utf8'), { window: w });
  const c = { window: w, i18n: { lang: code, cache: new Map(), dict: code === 'en' ? w.LANG_DATA.en : Object.assign({}, w.LANG_DATA.en, w.LANG_DATA[code], { und: 'and' }) } }; vm.createContext(c);
  vm.runInContext(src.slice(src.indexOf('const I18N_ZAHL_EN'), src.indexOf('const I18N_ATTRS')) + 'this.trText = trText;', c);
  const D = []; for (const k of Object.keys(w.LANG_DATA.en)) { const t = k.replace(/\{(\d)\}/g, (_, i) => String(3 + +i * 4)).replace(/\{[a-d]\}/g, 'Rowan'); const a = c.trText(t); if (a === t) continue; const b = c.trText(a); if (b !== a) D.push([t, a, b]); }
  console.log(code, 'doppelt übersetzt:', D.length); D.slice(0, +(process.env.N || 40)).forEach((x) => console.log('   ' + x.map((q) => q.slice(0, 60)).join('  |  ')));
}
