#!/usr/bin/env node
'use strict';
// Der Begrüßungs-Bot: Wer neu auf den Discord-Server kommt, steht gleich darauf im Kanal „neu-dabei“, mit Bild, Nummer und
// der gewählten Klasse. Er läuft dauernd auf dem eigenen Server, server/discord-bot.sh richtet ihn dort ein.
//
//   node tools/discord/bot.js             starten (Node 20: dazu --experimental-websocket)
//   node tools/discord/bot.js --pruefen   nur nachsehen, ob Schlüssel und Rechte stimmen
//
// Discord schreibt jeden Beitritt selbst als schlichte Zeile in den Kanal für Systemnachrichten. Der Bot sieht dort nach
// (gleich, wenn sich etwas tut, sonst alle zwei Minuten), schreibt seine Begrüßung und nimmt die schlichte Zeile weg. Läuft
// er einmal nicht, bleiben die Zeilen stehen, und er holt die Begrüßungen nach. Eine Sonderfreigabe bei Discord braucht er
// nicht. Er bekommt keine Chattexte zu sehen und vergisst neue Leute nach einer Stunde.
//
// Der Bot-Schlüssel steht nie im Projekt. Er kommt aus der Datei, die DISCORD_BOT_TOKEN_DATEI nennt, oder aus
// DISCORD_BOT_TOKEN. Auf mehreren Servern sagt DISCORD_SERVER, welcher gemeint ist.
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createHash } = require('crypto');
const { Bau, ruf, PLAN, schluessel, spielMuster } = require('./server.js');
const { karte, KLASSEN } = require('./karte.js');

const CDN = process.env.DISCORD_CDN || 'https://cdn.discordapp.com';
const ORDNER = process.env.STATE_DIRECTORY || path.join(os.homedir(), '.seelenstein-bot');
const DATEI = path.join(ORDNER, 'stand.json');
const TEMPO = Number(process.env.BOT_TEMPO || 1); // die Probe läuft schneller
const sek = (s) => s * 1000 * TEMPO;
const NOCHMAL = [45, 120, 300, 900, 3600]; // Sekunden nach der Begrüßung: Sind Sprache und Klasse inzwischen gewählt?
const VIELE = 8; // mehr Beitritte in einer Minute sind ein Überfall, dann bleibt es bei Discords Zeilen
const FALSCH = 78; // Schlüssel ungültig: damit startet systemd ihn nicht immer wieder
const B = PLAN.begruessung;

const warte = (ms) => new Promise((r) => setTimeout(r, ms));
const sag = (...t) => console.log(...t);
const kurz = (x) => createHash('sha1').update(JSON.stringify(x)).digest('hex').slice(0, 12);
const groesser = (x, y) => (BigInt(x) > BigInt(y) ? x : y);
const ende = (code, warum) => { console.error(warum); process.exit(code); };
let laeuft = false; // im Betrieb erst neu starten (1) und noch einmal prüfen, bevor der Schlüssel als ungültig gilt
const PRUEFEN = process.argv.includes('--pruefen');
const UNGUELTIG = PRUEFEN ? 'Dieser Bot-Schlüssel stimmt nicht.' : 'Der Bot-Schlüssel stimmt nicht mehr. Bitte server/discord-bot.sh noch einmal starten und den neuen einfügen.';
function melde(e) {
  if (e && e.status === 401) ende(laeuft ? 1 : FALSCH, UNGUELTIG);
  console.error('Fehler: ' + ((e && e.message) || e));
}

// --- Stand: was schon erledigt ist ------------------------------------------------------------------------------------
// bis = letzte erledigte Zeile, nummer = letzte vergebene Nummer, offen = Begrüßungen der letzten Stunde (ohne Namen)
let stand = { fertig: false, bis: '0', nummer: 0, offen: [] };
function laden() { try { stand = { ...stand, ...JSON.parse(fs.readFileSync(DATEI, 'utf8')) }; } catch (e) { if (e.code !== 'ENOENT') sag('Stand nicht lesbar, fange neu an: ' + e.message); } }
function merken() {
  try { fs.mkdirSync(ORDNER, { recursive: true }); fs.writeFileSync(DATEI + '.neu', JSON.stringify(stand)); fs.renameSync(DATEI + '.neu', DATEI); } catch (e) { console.error('Stand nicht gespeichert: ' + e.message); }
}

// --- Server, Rollen, Kanäle -------------------------------------------------------------------------------------------
const b = new Bau({ server: process.env.DISCORD_SERVER });
let gelesen = 0; // 0 = neu einlesen
async function auffrischen() {
  if (gelesen && Date.now() - gelesen < 1800000) return;
  [b.g, b.kanaele, b.rollen] = [await ruf('GET', b.w), await ruf('GET', b.w + '/channels'), await ruf('GET', b.w + '/roles')];
  zuordnen();
}
function zuordnen() {
  gelesen = Date.now();
  b.id = {};
  b.rolle = {};
  for (const r of PLAN.rollen) { const da = b.rollen.find((x) => !x.managed && schluessel(x.name) === schluessel(r.name)); if (da) b.rolle[r.key] = da.id; }
  for (const k of PLAN.kanaele.flatMap((kat) => kat.kinder)) { const da = b.finde(k, 'text'); if (da) b.id[k.key] = da.id; }
}
// Menschen auf dem Server: Jeder Bot bringt eine eigene Rolle mit, daran lassen sie sich abziehen
async function menschen() {
  const g = await ruf('GET', b.w + '?with_counts=true');
  return Math.max(1, (g.approximate_member_count || 1) - b.rollen.filter((r) => r.tags && r.tags.bot_id).length);
}

// --- Begrüßen ---------------------------------------------------------------------------------------------------------
const grob = spielMuster().map((m) => new RegExp(m.replace(/^\(\?i\)/, ''), 'iu'));
async function person(id) {
  let m;
  try { m = await ruf('GET', `${b.w}/members/${id}`); } catch (e) { if (e.status === 404 || e.code === 10007) return null; throw e; }
  const u = m.user;
  const hat = (key) => !!b.rolle[key] && m.roles.includes(b.rolle[key]);
  const name = m.nick || u.global_name || u.username;
  return { id, bot: !!u.bot, name: grob.some((r) => r.test(name)) ? '' : name, sprache: hat('sp-de') === hat('sp-en') ? 'beide' : hat('sp-de') ? 'de' : 'en', klasse: KLASSEN.find(hat) || '',
    bild: m.avatar ? `/guilds/${b.g.id}/users/${id}/avatars/${m.avatar}.png?size=256` : u.avatar ? `/avatars/${id}/${u.avatar}.png?size=256` : `/embed/avatars/${(BigInt(id) >> 22n) % 6n}.png` };
}
async function profilbild(weg) {
  try {
    const a = await fetch(CDN + weg, { signal: AbortSignal.timeout(10000) });
    const art = a.headers.get('content-type') || '';
    const inhalt = Buffer.from(await a.arrayBuffer());
    if (a.ok && /^image\/(?:png|jpeg|webp|gif)$/.test(art) && inhalt.length < 4e6) return `data:${art};base64,${inhalt.toString('base64')}`;
  } catch (e) { /* dann das Serverbild */ }
  return null;
}
// Text und Bild zu einer Begrüßung. Geht das Bild nicht, kommt der Text allein, das Bild folgt beim nächsten Nachsehen.
async function botschaft(e, wer) {
  const s = wer.sprache;
  const fuss = B.fuss[s].replace(/\{#([\w-]+)\}/g, (x, k) => (b.id[k] ? `<#${b.id[k]}>` : x));
  const p = { content: B[s][e.satz % B[s].length].replace(/\{m\}/g, `<@${wer.id}>`) + (fuss.includes('{#') ? '' : '\n-# ' + fuss), allowed_mentions: { parse: [] } };
  let bild = null;
  try { bild = await karte({ name: wer.name || B.bild[s].ohneName, klasse: wer.klasse, nummer: e.n, sprache: s, bild: await profilbild(wer.bild) }); } catch (x) { console.error('Bild ging nicht: ' + x.message); }
  if (bild) p.attachments = [{ id: 0, filename: 'neu-dabei.jpg', description: [B.bild[s].oben, wer.name, B.bild[s].nummer.replace('{n}', e.n)].filter(Boolean).join(', ') }];
  e.wie = bild ? kurz([wer.name, s, wer.klasse, wer.bild]) : '';
  return [p, bild ? { liste: [{ feld: 'files[0]', name: 'neu-dabei.jpg', inhalt: bild, art: 'image/jpeg' }] } : undefined];
}
async function begruesse(wer, kanal, nummer, nonce, leise) {
  const e = { id: wer.id, n: nummer, satz: Math.floor(Math.random() * B.de.length), kanal };
  const [p, bild] = await botschaft(e, wer);
  if (!leise) p.allowed_mentions.users = [wer.id];
  // gleiche Nummer = Discord schreibt es nur einmal, auch wenn die Antwort unterwegs verloren ging
  const m = await ruf('POST', `/channels/${kanal}/messages`, { ...p, nonce, enforce_nonce: true }, bild);
  e.nachricht = m.id;
  e.seit = Date.now();
  e.stufe = 0;
  stand.offen.push(e);
  stand.nummer = Math.max(stand.nummer, nummer);
  merken();
  sag(`Begrüßt: Nr. ${nummer} (${wer.sprache}${wer.klasse ? ', ' + wer.klasse : ''})`);
  await b.wahlweise('Winken', () => ruf('PUT', `/channels/${kanal}/messages/${m.id}/reactions/${encodeURIComponent('👋')}/@me`));
}

// Neue Zeilen im Kanal für Systemnachrichten abarbeiten, die ältesten zuerst
let letzte = []; // wann in der letzten Minute jemand kam
async function nachsehen() {
  await auffrischen();
  const kanal = b.g.system_channel_id;
  if (!kanal) { sag('Kein Kanal für Systemnachrichten eingestellt. Ein Neustart des Bots richtet ihn wieder ein.'); return; }
  const neue = [];
  let bis = stand.bis;
  for (let l = null; !l || l.length === 100;) {
    l = await ruf('GET', `/channels/${kanal}/messages?limit=100&after=${bis}`);
    for (const m of l) { bis = groesser(m.id, bis); if (m.type === 7 && !m.author.bot) neue.push(m); }
  }
  neue.sort((x, y) => (BigInt(x.id) < BigInt(y.id) ? -1 : 1));
  const zeiten = [...letzte, ...neue.map((m) => Date.parse(m.timestamp))];
  const ueberfall = (t) => zeiten.filter((x) => Math.abs(x - t) < sek(30)).length > VIELE;
  for (const m of neue) {
    const wer = ueberfall(Date.parse(m.timestamp)) || stand.offen.some((e) => e.id === m.author.id) ? null : await person(m.author.id);
    if (wer) await begruesse(wer, kanal, stand.nummer + 1, m.id);
    stand.bis = m.id;
    merken();
    // hat schon jemand darauf reagiert, bleibt die Zeile stehen
    if (wer && !(m.reactions || []).length) await b.wahlweise('Schlichte Zeile wegnehmen', () => ruf('DELETE', `/channels/${kanal}/messages/${m.id}`));
  }
  letzte = zeiten.filter((t) => Date.now() - t < sek(60));
  if (bis !== stand.bis) { stand.bis = groesser(bis, stand.bis); merken(); }
}
let gerufen = false;
let kette = Promise.resolve(); // eins nach dem anderen
const dran = (tu) => { kette = kette.then(tu).catch(melde); };
const gleichNachsehen = () => { if (!gerufen) { gerufen = true; dran(() => { gerufen = false; return nachsehen(); }); } };

// Sprache oder Klasse erst nach dem Beitritt gewählt, neuer Name, neues Profilbild: Begrüßung anpassen (ohne neuen Ping)
async function nachbessern() {
  for (const e of stand.offen.filter((x) => Date.now() - x.seit >= sek(NOCHMAL[x.stufe]))) {
    await auffrischen();
    const wer = await person(e.id);
    if (wer && e.wie !== kurz([wer.name, wer.sprache, wer.klasse, wer.bild])) {
      const [p, bild] = await botschaft(e, wer);
      await b.wahlweise(`Begrüßung Nr. ${e.n} anpassen`, () => ruf('PATCH', `/channels/${e.kanal}/messages/${e.nachricht}`, p, bild));
    }
    e.stufe++;
    if (!wer || e.stufe >= NOCHMAL.length) stand.offen = stand.offen.filter((x) => x !== e);
    merken();
  }
}

// --- Erster Start: Kanal anlegen, alle sehen ihn, Discord meldet Neue ab jetzt dort ------------------------------------
async function einrichten() {
  const kat = PLAN.kanaele.find((x) => x.kinder.some((k) => k.key === PLAN.server.begruessung));
  const k = kat.kinder.find((x) => x.key === PLAN.server.begruessung);
  const vorher = b.g.system_channel_id;
  const alte = vorher ? (await ruf('GET', `/channels/${vorher}/messages?limit=100`)).filter((m) => m.type === 7 && !m.author.bot).reverse() : [];
  let kanal = b.id[k.key];
  if (!kanal) {
    const soll = b.kanalSoll(k, kat);
    soll.permission_overwrites = soll.permission_overwrites.filter((o) => o.id);
    kanal = b.id[k.key] = (await ruf('POST', b.w + '/channels', { ...soll, position: 0 })).id;
    sag(`Kanal ${k.name} angelegt`);
  }
  // Bit 1 = Beitritte nicht melden (aus), Bit 4 = keine Einrichtungstipps
  const zeichen = ((b.g.system_channel_flags || 0) & ~1) | 4;
  if (vorher !== kanal || zeichen !== b.g.system_channel_flags) b.g = { ...b.g, ...(await ruf('PATCH', b.w, { system_channel_id: kanal, system_channel_flags: zeichen })) };
  await b.wahlweise('Kanal für alle Neuen sichtbar machen', async () => {
    const o = await ruf('GET', b.w + '/onboarding');
    if (!o.enabled || o.default_channel_ids.includes(kanal)) return;
    const fragen = o.prompts.map((f) => ({ ...f, options: f.options.map(({ emoji: z, ...a }) => ({ ...a, emoji_id: (z && z.id) || null, emoji_name: (z && z.name) || null, emoji_animated: !!(z && z.animated) })) }));
    await ruf('PUT', b.w + '/onboarding', { enabled: true, mode: o.mode, prompts: fragen, default_channel_ids: [kanal, ...o.default_channel_ids] });
  });
  // Hat er hier schon einmal begrüßt (Server neu aufgesetzt), macht er einfach weiter. Sonst kommen zuerst alle, die schon
  // da sind: Nummer 1 ist, wem der Server gehört, dann ohne Ping die Beigetretenen, deren Zeile noch zu finden ist.
  const alle = await menschen();
  const schon = (await ruf('GET', `/channels/${kanal}/messages?limit=100`)).find((m) => m.author.id === b.ich.id);
  if (schon) { stand.nummer = Math.max(stand.nummer, alle); stand.bis = groesser(stand.bis, schon.id); } else {
    const chef = await person(b.g.owner_id);
    if (chef && !chef.bot) await begruesse(chef, kanal, 1, '1');
    const da = [];
    for (const m of alte.slice(-20)) { const wer = m.author.id !== b.g.owner_id && !da.some((x) => x.wer.id === m.author.id) && await person(m.author.id); if (wer) da.push({ wer, m }); }
    for (const [i, { wer, m }] of da.entries()) {
      await begruesse(wer, kanal, Math.max(1, alle - da.length) + 1 + i, m.id, true);
      if (vorher === kanal) await b.wahlweise('Schlichte Zeile wegnehmen', () => ruf('DELETE', `/channels/${kanal}/messages/${m.id}`));
    }
    stand.nummer = Math.max(stand.nummer, alle);
    stand.bis = [kanal, ...(vorher === kanal ? alte.map((m) => m.id) : [])].reduce(groesser, stand.bis);
  }
  stand.fertig = true;
  merken();
}

// --- Leitung zu Discord: zeigt den Bot als online und meldet, wenn sich etwas tut ----------------------------------------
const L = { lauf: 0, ws: null, folge: null, sitzung: null, wohin: null, versuch: 0, lebt: true, uhr: null };
const schick = (op, d) => { if (L.ws && L.ws.readyState === 1) L.ws.send(JSON.stringify({ op, d })); };
async function verbinde() {
  const nr = ++L.lauf;
  let wohin = L.sitzung && L.wohin;
  if (!wohin) {
    const g = await ruf('GET', '/gateway/bot');
    const frei = g.session_start_limit;
    if (frei && frei.remaining < 1) { sag('Heute schon zu oft angemeldet, weiter in ' + Math.ceil(frei.reset_after / 60000) + ' Minuten'); await warte(frei.reset_after); }
    wohin = g.url;
    if (nr !== L.lauf) return;
  }
  const url = new URL(wohin);
  url.searchParams.set('v', '10');
  url.searchParams.set('encoding', 'json');
  const ws = L.ws = new WebSocket(url.href);
  const meins = () => nr === L.lauf;
  L.uhr = setTimeout(() => { if (meins()) neu('keine Antwort beim Verbinden'); }, sek(20));
  const herzschlag = (ms) => {
    if (!meins()) return;
    if (!L.lebt) { neu('Herzschlag ohne Antwort'); return; }
    L.lebt = false;
    schick(1, L.folge);
    L.uhr = setTimeout(herzschlag, ms, ms);
  };
  ws.onmessage = (x) => {
    if (!meins()) return;
    const { op, d, s, t } = JSON.parse(x.data);
    if (s != null) L.folge = s;
    if (op === 10) {
      clearTimeout(L.uhr);
      L.lebt = true;
      L.uhr = setTimeout(herzschlag, d.heartbeat_interval * Math.random(), d.heartbeat_interval);
      const token = process.env.DISCORD_BOT_TOKEN;
      if (L.sitzung) schick(6, { token, session_id: L.sitzung, seq: L.folge });
      // 1 = Server, Kanäle und Rollen, 512 = Nachrichten (ohne deren Text)
      else schick(2, { token, intents: 1 | 512, properties: { os: 'linux', browser: 'seelenstein', device: 'seelenstein' }, presence: { since: null, activities: [{ name: PLAN.server.name, type: 0 }], status: 'online', afk: false } });
    } else if (op === 11) L.lebt = true;
    else if (op === 1) schick(1, L.folge);
    else if (op === 7) neu('Discord bittet darum', 0.2);
    else if (op === 9) neu('Sitzung abgelaufen', 1 + 4 * Math.random(), !d);
    else if (op === 0) ereignis(t, d);
  };
  ws.onerror = () => {}; // danach kommt immer onclose
  ws.onclose = ({ code }) => {
    if (!meins()) return;
    if (code === 4004) ende(1, UNGUELTIG);
    if (code >= 4010 && code <= 4014) ende(FALSCH, `Discord lässt den Bot so nicht zu (${code}).`);
    neu(`Verbindung zu (${code})`, undefined, [4003, 4007, 4009].includes(code));
  };
}
function neu(warum, s = Math.min(60, 2 ** L.versuch++) * (0.5 + Math.random()), vonVorn) {
  if (vonVorn) { L.sitzung = null; L.folge = null; }
  const alt = L.ws;
  const nr = ++L.lauf;
  L.ws = null;
  clearTimeout(L.uhr);
  // nicht 1000: Damit wäre die Sitzung weg und verpasste Meldungen kämen nicht nach
  try { if (alt) alt.close(4000); } catch (e) { /* war schon zu */ }
  sag(`Verbinde neu: ${warum}`);
  setTimeout(() => { if (nr === L.lauf) verbinde().catch((e) => { melde(e); neu('ging nicht'); }); }, sek(s));
}
function ereignis(t, d) {
  if (t === 'READY') { L.sitzung = d.session_id; L.wohin = d.resume_gateway_url; L.versuch = 0; sag('Online'); gleichNachsehen(); }
  if (t === 'RESUMED') { L.versuch = 0; gleichNachsehen(); }
  // kurz warten: Wer gerade die Fragen beantwortet hat, bekommt seine Rollen im selben Moment
  if (t === 'MESSAGE_CREATE' && d.type === 7) setTimeout(gleichNachsehen, sek(3));
  if (/^(?:GUILD_UPDATE|GUILD_ROLE_|CHANNEL_)/.test(t)) gelesen = 0;
}

async function start() {
  const datei = process.env.DISCORD_BOT_TOKEN_DATEI;
  if (datei) process.env.DISCORD_BOT_TOKEN = fs.readFileSync(datei, 'utf8').trim();
  await b.anfang();
  if (PRUEFEN) { sag('Schlüssel und Rechte stimmen'); return; }
  if (typeof WebSocket === 'undefined') throw new Error('Dieses Node kennt WebSocket erst mit --experimental-websocket');
  laeuft = true;
  laden();
  zuordnen();
  if (!stand.fertig || !b.g.system_channel_id) await einrichten();
  for (const s of ['SIGTERM', 'SIGINT']) process.on(s, () => { L.lauf++; try { L.ws.close(1000); } catch (e) { /* nicht verbunden */ } setTimeout(() => process.exit(0), 300); });
  setInterval(() => dran(nachbessern), sek(10));
  setInterval(gleichNachsehen, sek(120));
  await verbinde();
}
start().catch((e) => { melde(e); process.exit(1); });
