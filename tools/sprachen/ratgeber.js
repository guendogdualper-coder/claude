'use strict';
// Antworten der Ratgeberin auf Englisch prüfen (seit 16.75): Gehört zu jeder deutschen Frage eine englische Fassung in
// js/sprachen/ratgeber-en.js, und hat sich eine deutsche Antwort seit dem Übersetzen geändert?
// Aufruf: node --expose-internals tools/sprachen/ratgeber.js            meldet: fehlt, zu viel, geändert (Ende mit 1, wenn etwas offen ist)
//         node --expose-internals tools/sprachen/ratgeber.js --stand    merkt sich den jetzigen Stand (nach dem Übersetzen)
// Die Prüfsummen der deutschen Antworten stehen in tools/sprachen/ratgeber-stand.json.
const fs = require('fs'), path = require('path'), vm = require('vm'), crypto = require('crypto');
const acorn = require('internal/deps/acorn/acorn/dist/acorn');
const JS = path.resolve(__dirname, '../../js') + '/';
const STAND = path.join(__dirname, 'ratgeber-stand.json');

// alle Einträge: die Liste in daten/ratgeber-wissen.js und jedes RATGEBER_WISSEN.push({ … }) in js/
const eintraege = new Map(); // Frage → { ort, summe }
const dateien = ['daten/ratgeber-wissen.js'].concat(fs.readdirSync(JS).filter((f) => f.endsWith('.js') && !/^(blender-modelle|three\.min|peerjs\.min|ratgeber)\.js$/.test(f)));
for (const f of dateien) {
  const src = fs.readFileSync(JS + f, 'utf8');
  if (!src.includes('RATGEBER_WISSEN')) continue;
  const lies = (o) => {
    const feld = (n) => { const p = o.properties.find((x) => (x.key.name || x.key.value) === n); return p && src.slice(p.value.start, p.value.end); };
    const q = vm.runInNewContext(feld('q'));
    eintraege.set(q, { ort: `js/${f}:${src.slice(0, o.start).split('\n').length}`, summe: crypto.createHash('sha1').update(feld('a').replace(/\s+/g, ' ')).digest('hex').slice(0, 10) });
  };
  const geh = (n) => {
    if (!n || typeof n !== 'object') return;
    if (Array.isArray(n)) { n.forEach(geh); return; }
    if (n.type === 'VariableDeclarator' && n.id.name === 'RATGEBER_WISSEN' && n.init) { n.init.elements.forEach(lies); return; }
    if (n.type === 'CallExpression' && n.callee.type === 'MemberExpression' && n.callee.object.name === 'RATGEBER_WISSEN' && n.callee.property.name === 'push') { n.arguments.forEach(lies); return; }
    for (const k in n) if (k !== 'start' && k !== 'end' && k !== 'type') geh(n[k]);
  };
  geh(acorn.parse(src, { ecmaVersion: 'latest', sourceType: 'script' }).body);
}

const w = {};
vm.runInNewContext(fs.readFileSync(JS + 'sprachen/ratgeber-en.js', 'utf8'), { window: w });
const en = w.RATGEBER_EN.w;
if (process.argv.includes('--stand')) {
  fs.writeFileSync(STAND, JSON.stringify(Object.fromEntries([...eintraege].map(([q, e]) => [q, e.summe])), null, 1) + '\n');
  console.log('Stand gemerkt:', eintraege.size, 'Fragen');
}
const stand = fs.existsSync(STAND) ? JSON.parse(fs.readFileSync(STAND, 'utf8')) : {};
const fehlt = [...eintraege].filter(([q]) => !Object.prototype.hasOwnProperty.call(en, q));
const zuviel = Object.keys(en).filter((q) => !eintraege.has(q));
const neu = [...eintraege].filter(([q, e]) => en[q] && stand[q] !== e.summe);
const leer = Object.entries(en).filter(([, e]) => !e.q || !e.a).map(([q]) => q);
for (const [q, e] of fehlt) console.log('fehlt auf Englisch:', q, '·', e.ort);
for (const q of zuviel) console.log('gibt es auf Deutsch nicht mehr:', q);
for (const [q, e] of neu) console.log('deutsche Antwort geändert – englische nachziehen, dann --stand:', q, '·', e.ort);
for (const q of leer) console.log('ohne Frage oder Antwort:', q);
console.log(`${eintraege.size} Fragen, ${Object.keys(en).length} auf Englisch: ${fehlt.length} fehlen, ${zuviel.length} zu viel, ${neu.length} geändert`);
process.exitCode = fehlt.length || zuviel.length || neu.length || leer.length ? 1 : 0;
