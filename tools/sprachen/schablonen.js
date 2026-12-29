const ROOT = require('path').resolve(__dirname, '../..') + '/'; // Repo-Ordner
// Textstücke genau so zerlegen, wie sie im Spiel als einzelne Textknoten stehen (seit 16.71, für das Zuhause):
// liest die Dateien mit einem JavaScript-Parser, löst Verzweigungen (a ? 'x' : 'y') auf, trennt an HTML-Tags und setzt für
// Zahlen „7“ und für Namen oder Dauern „Qname“ ein. Findet damit auch Meldungen, die im Spiel nur selten erscheinen.
// Aufruf: node --expose-internals schablonen.js <code> [datei-muster]     z. B. en zuhause
//   meldet jedes Stück ohne Eintrag als Schlüssel ({0} Zahl, {a} Name) mit Datei und Zeile; --alle: auch die mit Eintrag
const fs = require('fs'), path = require('path'), vm = require('vm');
const acorn = require('internal/deps/acorn/acorn/dist/acorn');
const args = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const ALLE = process.argv.includes('--alle');
const code = args[0] || 'en', muster = new RegExp(args[1] || 'zuhause');
const src = fs.readFileSync(ROOT + 'js/sprache.js', 'utf8');
const teil = (a, b) => src.slice(src.indexOf(a), src.indexOf(b));
const ctx = { window: {} };
vm.createContext(ctx);
vm.runInContext(teil('const I18N_NUM', 'function trText(') + '\nthis.trOne = trOne;', ctx);
const w = { LANG_DATA: {} };
vm.runInNewContext(fs.readFileSync(ROOT + `js/sprachen/${code}.js`, 'utf8'), { window: w });
const dict = Object.assign({ Qname: 'Qname' }, w.LANG_DATA[code]);
const ignore = new Set(fs.readFileSync(path.join(__dirname, 'ignorieren.txt'), 'utf8').split('\n').map((x) => x.trim()));

const NAME = 'Qname';
const DAUER = /^(zhDauerText|zaDauer|zuDauerText|wlAutoText|zhRuheText|saftText|saftUnter|zaHofText|zuSchadenText|wlPlan)$/;
const ZAHL = /^(zhGold|anDe|zaUhr|zuUhr|zuUhrText|ztKomma|zhhKurz|zhPct|fangPreis|wlZahl|zuFmt)$/;
const HTML = /^(icon|zaSvg|zlBild|wlBild|tuete|zbvIcon|zfFarbKnoepfe|zgSteine)$/;
const NAMEN = /^(name|titel|text|unter|kurz|art|nm|was|wort|von|wo|name1|who|wer|grund|reif|info|t|h|satz|mehr|why|label|warum|N\.name|zu|erstes)$/i;
const max = 48;
const kreuz = (A, B) => { const o = []; for (const a of A) for (const b of B) { if (o.length >= max) return o; o.push(a + b); } return o; };
const einmal = (l) => [...new Set(l)];
const istText = (n) => n && ((n.type === 'Literal' && typeof n.value === 'string') || n.type === 'TemplateLiteral' || (n.type === 'BinaryExpression' && n.operator === '+' && (istText(n.left) || istText(n.right))) ||
  (n.type === 'ConditionalExpression' && (istText(n.consequent) || istText(n.alternate))) || (n.type === 'LogicalExpression' && (istText(n.right) || istText(n.left))) || (n.type === 'ParenthesizedExpression' && istText(n.expression)));
function stuecke(n) {
  if (!n) return [''];
  switch (n.type) {
    case 'Literal': return [typeof n.value === 'string' ? n.value : typeof n.value === 'number' ? '7' : ''];
    case 'TemplateLiteral': {
      let o = [n.quasis[0].value.cooked];
      n.expressions.forEach((e, i) => { o = kreuz(kreuz(o, stuecke(e)), [n.quasis[i + 1].value.cooked]); });
      return o;
    }
    case 'BinaryExpression': return n.operator === '+' && istText(n) ? kreuz(stuecke(n.left), stuecke(n.right)) : ['7'];
    case 'ConditionalExpression': return einmal(stuecke(n.consequent).concat(stuecke(n.alternate)));
    case 'LogicalExpression': return einmal(n.operator === '&&' ? stuecke(n.right).concat(['']) : stuecke(n.left).concat(stuecke(n.right)));
    case 'CallExpression': {
      const c = n.callee, f = c.type === 'Identifier' ? c.name : c.property && c.property.name;
      if (/^(zhEsc|esc|anEsc|String|escapeHtml|htmlEsc)$/.test(f)) return stuecke(n.arguments[0]);
      if (/^(toLowerCase|replace|trim|toUpperCase|slice)$/.test(f) && c.object) return stuecke(c.object);
      if (f === 'join') return [NAME];
      if (HTML.test(f)) return ['<i></i>'];
      if (DAUER.test(f)) return [NAME];
      if (ZAHL.test(f) || /^(round|ceil|floor|min|max|toFixed|toLocaleString)$/.test(f)) return ['7'];
      if (/Name|Titel|Text$/.test(f)) return [NAME];
      return ['7'];
    }
    case 'MemberExpression': return [!n.computed && NAMEN.test(n.property.name) ? NAME : '7'];
    case 'Identifier': return [/^(name|titel|was|wort|von|wo|text|grund|warum|why|satz|unter|zsWo|t|schaden|nm|wer)$/.test(n.name) ? NAME : /SVG|MUENZE|SCHLOSS|EI$/.test(n.name) ? '<i></i>' : '7'];
    default: return ['7'];
  }
}
const DE = /[äöüßÄÖÜ]|\b(der|die|das|und|ist|sind|nicht|mit|für|auf|ein|eine|einen|dem|den|des|zu|zum|zur|im|in|von|vom|bei|noch|kein|keine|du|dein|deine|dich|dir|wird|werden|kann|hat|aus|ab|bis|je|oder|auch|nur|alle|mehr|schon|hier|jetzt|frei|fertig|voll|leer|Gold|Stufe|unter|andere|sonst)\b|^[A-ZÄÖÜ][a-zäöüß]{2,}/;
// Wörter, die im Wörterbuch nur auf der deutschen Seite stehen: daran erkennt das Werkzeug deutsche Stücke ohne Umlaut
const worte = (s) => String(s).toLowerCase().split(/[^a-zäöüß]+/).filter((x) => x.length > 2);
const nurDeutsch = new Set(Object.keys(dict).flatMap(worte)); Object.values(dict).forEach((v) => worte(v).forEach((x) => nurDeutsch.delete(x)));
const nurDe = (s) => worte(s.replace(/Qname/g, '')).some((x) => nurDeutsch.has(x));
const KLEIN = process.argv.includes('--klein'); // einzelne kleingeschriebene Wörter („reif“, „trocken“) getrennt zeigen (viele davon sind Namen im Code)
const klein = new Map();
const fund = new Map();
const nimm = (t, ort) => {
  t = t.replace(/\{n\}/g, '7').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&shy;/g, '').replace(/\s+/g, ' ').trim();
  const ohne = t.replace(/Qname/g, '');
  if (!/[A-Za-zÄÖÜäöüß]{2}/.test(ohne) || !(DE.test(ohne.trim()) || nurDe(ohne))) return;
  if (/[{}]|=>|^\.|^#|^https?:|\.(js|png|webp|svg)$|px;|^[a-z]+:[a-z0-9]*$/.test(t)) return;
  if (!/\s/.test(t) && !/^[A-ZÄÖÜ+–(„]/.test(t)) { if (KLEIN && nurDe(t)) klein.set(t, ort); return; }
  if (!fund.has(t)) fund.set(t, ort);
};
function zerlegen(s, ort) {
  if (/[<>]/.test(s)) {
    for (const m of s.matchAll(/(?:title|aria-label|placeholder)="([^"]+)"/g)) nimm(m[1], ort);
    s = s.replace(/<style[\s\S]*?<\/style>/g, '').replace(/<[^>]*>/g, '\u0000');
  }
  for (const t of s.split('\u0000')) nimm(t, ort);
}
const gehe = (n, f, ort) => {
  if (!n || typeof n.type !== 'string') return;
  if (istText(n)) {
    for (const s of stuecke(n)) zerlegen(s, `${ort}:${n.loc.start.line}`);
    // in den Ausdrücken stecken eigene Texte (map(…), Funktionsaufrufe)
    const tief = (m) => { if (m.type === 'TemplateLiteral') m.expressions.forEach(tief2); else if (m.type === 'BinaryExpression' || m.type === 'LogicalExpression') { tief2(m.left); tief2(m.right); } else if (m.type === 'ConditionalExpression') { gehe(m.test, f, ort); tief2(m.consequent); tief2(m.alternate); } };
    // lange Fenster haben mehr Verzweigungen, als stuecke() durchspielt: innere HTML-Stücke darum auch einzeln ansehen (vom ersten bis zum letzten Tag)
    const innen = (m) => { for (const s of stuecke(m)) { const a = s.indexOf('<'), b = s.lastIndexOf('>'); if (a >= 0 && b > a) zerlegen(s.slice(a, b + 1), `${ort}:${m.loc.start.line}`); } };
    const tief2 = (m) => { if (istText(m)) { innen(m); tief(m); } else gehe(m, f, ort); };
    tief(n);
    return;
  }
  // console-Ausgaben und das Wissen der Ratgeberin (bleibt deutsch, siehe ratgeber.js) auslassen
  if (n.type === 'CallExpression') { const c = n.callee; if (c.type === 'MemberExpression' && c.object.type === 'Identifier' && /^(console|RATGEBER_WISSEN)$/.test(c.object.name)) return; }
  for (const k in n) {
    if (k === 'type' || k === 'loc' || k === 'start' || k === 'end') continue;
    const v = n[k];
    if (Array.isArray(v)) v.forEach((x) => gehe(x, f, ort)); else if (v && typeof v.type === 'string') { if (n.type === 'Property' && k === 'key') continue; gehe(v, f, ort); }
  }
};
// auch die Datentabellen (js/daten) und die feste Seite (index.html, ohne die Versionsliste in der Hilfe)
const DATEIEN = fs.readdirSync(ROOT + 'js').concat(fs.readdirSync(ROOT + 'js/daten').map((f) => 'daten/' + f));
if (muster.test('index.html')) {
  const html = fs.readFileSync(ROOT + 'index.html', 'utf8').replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<!--[\s\S]*?-->/g, (x) => x.replace(/[^\n]/g, ' '));
  html.split('\n').forEach((z, i) => { if (!/^\s*<li>Version \d/.test(z)) zerlegen(z, 'index.html:' + (i + 1)); });
}
for (const f of DATEIEN.filter((f) => f.endsWith('.js') && muster.test(f) && !/blender-modelle|three\.min|peerjs|ratgeber/.test(f))) {
  gehe(acorn.parse(fs.readFileSync(ROOT + 'js/' + f, 'utf8'), { ecmaVersion: 'latest', locations: true, sourceType: 'script', allowReturnOutsideFunction: true }), f, f);
}
const schluessel = (t) => { let i = 0, j = 0; return t.replace(/\d+(?:[.,]\d+)*/g, () => `{${i++}}`).replace(/Qname/g, () => `{${'abcdefgh'[j++]}}`); };
// übersetzt? Bleibt ein deutsches Wort stehen („All Mauern“), zählt das Stück als fehlend
const GLEICH = /^(Gold|Mana|Elite|Endgame|Frost|Level|Host|Farm|Wall|Meteor|Golem|Skills|Element|Start|Position|Name|Team|Boss|Rest|Orange|Sand|Land|Land:|PvP|AFK|Qname|und|Look|Trophy|Horn|Reif|min|Min|Sek|die|in|an|am|was|her|hat|so|man|also|den|war|Tor|Arm|Art|Hut|Hand|Wind|Ring|Rose|Bus|warm|mild|kind|bald|fast|wild|Tag|Bad|Rat|Gift|See|Kin|Turn|Hall|Bank|Block|Winter|Sommer|Ball|Finger|Name|Note|Rock|Butter|Bett|Extra|Tier|Bonus|Combo|Kombo|Aura|Quest|Kapitel|Chat|WASD|Esc|Statue|Silo|orange|Vase)$/;
const da = (t) => {
  if (!/[A-Za-zÄÖÜäöüß]{2}/.test(t.replace(/Qname/g, ''))) return true;
  const h = ctx.trOne(dict, t);
  if (h === undefined) return false;
  const W = new Set(h.split(/[^A-Za-zÄÖÜäöüß]+/));
  return h === t || !t.split(/[^A-Za-zÄÖÜäöüß]+/).some((x) => x.length > 2 && !GLEICH.test(x) && W.has(x));
};
const aus = new Map();
for (const [t, ort] of fund) {
  if (da(t)) { if (ALLE) aus.set(schluessel(t), ort + '\t= ' + ctx.trOne(dict, t)); continue; }
  for (const x of t.includes(' · ') ? t.split(' · ') : [t]) { const k = schluessel(x); if (!da(x) && (DE.test(x.replace(/Qname/g, '').trim()) || nurDe(x)) && !ignore.has(k) && !aus.has(k)) aus.set(k, ort); }
}
// --jetzt: dahinter die heutige Übersetzung (leer = kein Eintrag) und die Wörter, die darin deutsch geblieben sind
const JETZT = process.argv.includes('--jetzt');
const stand = (k) => {
  const t = k.replace(/\{\d+\}/g, '7').replace(/\{[a-h]\}/g, 'Qname'), h = ctx.trOne(dict, t);
  if (h === undefined) return '\t';
  const W = new Set(h.split(/[^A-Za-zÄÖÜäöüß]+/));
  return '\t' + h + '\t' + t.split(/[^A-Za-zÄÖÜäöüß]+/).filter((x) => x.length > 2 && !GLEICH.test(x) && W.has(x)).join(' ');
};
for (const [k, ort] of aus) console.log(k + '\t' + ort + (JETZT && !ALLE ? stand(k) : ''));
if (KLEIN) for (const [k, ort] of klein) if (!da(k)) console.log('klein: ' + k + '\t' + ort);
console.error(`${code}: ${fund.size} Stücke, ${aus.size} ${ALLE ? 'gezeigt' : 'ohne Eintrag'}`);
