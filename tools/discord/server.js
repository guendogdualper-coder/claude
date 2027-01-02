#!/usr/bin/env node
'use strict';
// Baut den Discord-Server aus tools/discord/plan.js auf. Man kann es beliebig oft starten: Was schon stimmt, bleibt,
// was fehlt, kommt dazu, was abweicht, wird angepasst. Gelöscht wird nichts.
//
//   node tools/discord/server.js einladen            Link, mit dem der Bot auf den Server kommt
//   node tools/discord/server.js bauen               aufbauen oder ausbessern
//   node tools/discord/server.js bauen --nur-zeigen  nur sagen, was sich ändern würde
//   node tools/discord/server.js neuigkeit text.md --en text-en.md [--bild bild.jpg] [--bild-en bild-en.jpg] [--rufen]
//                                                    Neuigkeit auf Deutsch und auf Englisch schreiben
//
// Weitere Angaben: --server <ID> (wenn der Bot auf mehreren Servern ist), --ergebnis datei.json (Links speichern).
// Der Bot-Schlüssel steht nie im Projekt. Er kommt aus DISCORD_BOT_TOKEN, oder der Netzwerk-Vermittler setzt ihn ein.
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const API = process.env.DISCORD_API || 'https://discord.com/api/v10';
const WURZEL = path.join(__dirname, '..', '..');
const BILDER = path.join(__dirname, 'bilder');
const PLAN = require('./plan.js');

const RECHTE = { CREATE_INSTANT_INVITE: 0, KICK_MEMBERS: 1, BAN_MEMBERS: 2, ADMINISTRATOR: 3, MANAGE_CHANNELS: 4, MANAGE_GUILD: 5, ADD_REACTIONS: 6,
  VIEW_AUDIT_LOG: 7, STREAM: 9, VIEW_CHANNEL: 10, SEND_MESSAGES: 11, SEND_TTS_MESSAGES: 12, MANAGE_MESSAGES: 13, EMBED_LINKS: 14, ATTACH_FILES: 15,
  READ_MESSAGE_HISTORY: 16, MENTION_EVERYONE: 17, USE_EXTERNAL_EMOJIS: 18, CONNECT: 20, SPEAK: 21, MUTE_MEMBERS: 22, DEAFEN_MEMBERS: 23,
  MOVE_MEMBERS: 24, USE_VAD: 25, CHANGE_NICKNAME: 26, MANAGE_NICKNAMES: 27, MANAGE_ROLES: 28, MANAGE_WEBHOOKS: 29, MANAGE_GUILD_EXPRESSIONS: 30,
  USE_APPLICATION_COMMANDS: 31, MANAGE_EVENTS: 33, MANAGE_THREADS: 34, CREATE_PUBLIC_THREADS: 35, CREATE_PRIVATE_THREADS: 36,
  USE_EXTERNAL_STICKERS: 37, SEND_MESSAGES_IN_THREADS: 38, USE_EMBEDDED_ACTIVITIES: 39, MODERATE_MEMBERS: 40, USE_SOUNDBOARD: 42,
  CREATE_GUILD_EXPRESSIONS: 43, CREATE_EVENTS: 44, SEND_VOICE_MESSAGES: 46, SEND_POLLS: 49, PIN_MESSAGES: 51, BYPASS_SLOWMODE: 52 };
const bits = (namen) => (namen || []).reduce((s, n) => {
  if (!(n in RECHTE)) throw new Error('Unbekanntes Recht: ' + n);
  return s | (1n << BigInt(RECHTE[n]));
}, 0n).toString();
const TYP = { text: 0, sprache: 2, kategorie: 4, news: 5, forum: 15 };
const GRUPPE = { 0: 'text', 5: 'text', 2: 'sprache', 4: 'kategorie', 15: 'forum' };

const warte = (ms) => new Promise((r) => setTimeout(r, ms));
const sag = (...t) => console.log(...t);
// „🤝・gruppensuche“, „Gruppensuche“ und „🔔 Gruppensuche“ haben denselben Schlüssel
const schluessel = (s) => String(s).normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}\s-]/gu, ' ').trim().replace(/[\s-]+/g, '-');
const datenUri = (datei, art) => `data:${art};base64,` + fs.readFileSync(datei).toString('base64');

// --- Anfragen an Discord ---------------------------------------------------------------------------------------------
class DiscordFehler extends Error {
  constructor(art, weg, status, antwort) {
    const einzeln = [];
    const lauf = (o, p) => { if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) { if (k === '_errors') v.forEach((e) => einzeln.push(`${p}: ${e.message}`)); else lauf(v, p ? `${p}.${k}` : k); } };
    lauf(antwort && antwort.errors, '');
    super(`${art} ${weg} → ${status} ${(antwort && antwort.message) || ''}${einzeln.length ? ' (' + einzeln.join('; ') + ')' : ''}`);
    this.status = status;
    this.code = antwort && antwort.code;
  }
}
const pausen = new Map();
async function ruf(art, weg, koerper, dateien) {
  const eimer = art + ' ' + weg.replace(/\/(messages|roles|emojis|threads)\/\d+/g, '/$1/x');
  for (let versuch = 0; ; versuch++) {
    const bis = pausen.get(eimer) || 0;
    if (bis > Date.now()) await warte(bis - Date.now());
    const kopf = { 'User-Agent': 'DiscordBot (https://discord.com, 1.0)' };
    if (process.env.DISCORD_BOT_TOKEN) kopf.Authorization = 'Bot ' + process.env.DISCORD_BOT_TOKEN;
    let body;
    if (dateien) {
      body = new FormData();
      if (dateien.felder) for (const [k, v] of Object.entries(dateien.felder)) body.append(k, v);
      else body.append('payload_json', JSON.stringify(koerper));
      for (const d of dateien.liste) body.append(d.feld, new Blob([d.inhalt || fs.readFileSync(d.datei)], { type: d.art }), d.name || path.basename(d.datei));
    } else if (koerper !== undefined) {
      kopf['Content-Type'] = 'application/json';
      body = JSON.stringify(koerper);
    }
    let a;
    try {
      a = await fetch(API + weg, { method: art, headers: kopf, body });
    } catch (e) {
      if (versuch < 3 && art !== 'POST') { await warte(1000 * 2 ** versuch); continue; }
      throw new Error(`${art} ${weg}: keine Verbindung (${(e.cause && e.cause.message) || e.message})`);
    }
    const text = await a.text();
    let j = null;
    try { j = text ? JSON.parse(text) : null; } catch (e) { j = { message: text.slice(0, 160) }; }
    if (a.headers.get('x-ratelimit-remaining') === '0') pausen.set(eimer, Date.now() + 1000 * Number(a.headers.get('x-ratelimit-reset-after') || 1) + 50);
    if (a.status === 429 && versuch < 12) {
      const s = Number((j && j.retry_after) || a.headers.get('retry-after') || 2);
      if (s > 20) sag(`  Discord bremst, weiter in ${Math.ceil(s)} Sekunden …`);
      if (s > 1200) throw new DiscordFehler(art, weg, 429, j);
      await warte(s * 1000 + 250);
      continue;
    }
    if (a.status >= 500 && versuch < 3 && art !== 'POST') { await warte(1500 * 2 ** versuch); continue; }
    if (!a.ok) throw new DiscordFehler(art, weg, a.status, j);
    return j;
  }
}

// --- Wortfilter: die Liste aus dem Spiel, so umgebaut, dass Discord sie versteht --------------------------------------
// Im Spiel werden Umlaute und doppelte Buchstaben vorher entfernt, hier muss das Muster selbst beides erlauben. Manche
// Wörter der Liste stecken auch in harmlosen (weniger, Tischlampe, Honiggarten, Drecksauto, snigger, trafficking, Hürrem).
// Sie werden aus der Liste genommen und stehen dafür in GENAUER. Kein Lookbehind, das kann Discord (Rust) nicht.
const ZU_GROB = ['niger', 'niga', 'niqa', 'fagot', 'fag', 'nute', 'fik', 'fuk', 'fick', 'sex', 'porn', 'opfa', 'titen', 'kys', 'retard', 'mongo', 'spast',
  'schlampe', 'hitler', 'cunt', 'nazi', 'bastard', 'hure', 'drecksau'];
const GENAUER = ['(?:\\bn*|[^oöns]|\\Bs)ni+g{2,}(?:e+r|a)', '\\bni+[gq]+a[sz]?\\b', 'fag{2,}ot', '\\bfag(?:s|ots?)?\\b', '\\bnut{2,}en?\\b', '\\btit{2,}en',
  '\\bkys\\b', '\\bretard(?:ed|s)?\\b', '\\bmongos?\\b', '\\bspas(?:t|ti|tis|ten)\\b', '(?:\\bs*|[^aiouü])sc+h+l+[aä]mp+e', '(?:\\bf*|[^f])fi+c+k+(?:[^l]|$)',
  '\\bfi?u?k+ (?:dich|dir|euch|you|u|off)\\b', '(?:\\b|[^w])hi+t+l+e+r', '(?:\\b|[^s])c+[uü]+n+t+', '\\bn+[aä]+z+i+(?:s|\\b)', '\\bb+[aä]+s+t+[aä]+r+d+(?:e|en|s)?\\b',
  '\\bh+u+r+e+(?:n|\\b)', 'drecks+(?:au(?:en)?\\b|äue)'];
const spielListe = () => fs.readFileSync(path.join(WURZEL, 'js', 'spielerschutz.js'), 'utf8');
function spielMuster(js = spielListe()) {
  const a = js.indexOf('const SCHIMPF_VOLL');
  const b = js.indexOf('// harmlose Wörter', a);
  if (a < 0 || b < 0) throw new Error('Wortliste in js/spielerschutz.js nicht gefunden');
  const { V, A } = new Function(js.slice(a, b) + ';return { V: SCHIMPF_VOLL, A: SCHIMPF_ANFANG };')();
  const z = { a: '[aä]+', o: '[oö]+', u: '[uü]+', s: '[sß]+' };
  const eng = (w) => w.replace(/(.)\1+/g, '$1');
  const um = (w) => [...eng(w)].map((c) => z[c] || c + '+').join('');
  const teile = [];
  for (const w of new Set(V.map(eng))) if (!ZU_GROB.includes(w)) teile.push(um(w));
  for (const w of new Set(A.map(eng))) if (!ZU_GROB.includes(w)) teile.push('\\b' + um(w));
  teile.push(...GENAUER);
  const muster = [];
  let m = '';
  for (const t of teile) {
    if (m && (m + '|' + t).length > 250) { muster.push(m); m = ''; }
    m += (m ? '|' : '') + t;
  }
  muster.push(m);
  return muster.map((x) => '(?i)' + x);
}

// --- Termine ---------------------------------------------------------------------------------------------------------
// Zeitpunkt für eine Uhrzeit in Berlin (Sommer- und Winterzeit)
function berlin(j, m, t, h) {
  const roh = Date.UTC(j, m, t, h);
  const inBerlin = (d) => { const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'Europe/Berlin', hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric' }).formatToParts(d).map((x) => [x.type, Number(x.value)])); return Date.UTC(p.year, p.month - 1, p.day, p.hour); };
  return new Date(roh - (inBerlin(new Date(roh)) - roh));
}
// Erstes und drittes Wochenende im Monat: Freitag 18 Uhr bis Montag 0 Uhr, der Samstag liegt am 1.–7. oder 15.–21.
function doppelEp(jetzt, anzahl) {
  const aus = [];
  const d = new Date(jetzt);
  for (let i = -3; aus.length < anzahl && i < 90; i++) {
    const s = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + i));
    const t = s.getUTCDate();
    if (s.getUTCDay() !== 6 || !(t <= 7 || (t >= 15 && t <= 21))) continue;
    const von = berlin(s.getUTCFullYear(), s.getUTCMonth(), t - 1, 18);
    if (von.getTime() < jetzt + 300000) continue;
    aus.push({ von, bis: berlin(s.getUTCFullYear(), s.getUTCMonth(), t + 2, 0) });
  }
  return aus;
}
function termine(jetzt) {
  const E = PLAN.events;
  const l = doppelEp(jetzt, E.doppelEp.anzahl).map((x) => ({ ...E.doppelEp, ...x }));
  const jahr = new Date(jetzt).getUTCMonth() === 0 ? new Date(jetzt).getUTCFullYear() : new Date(jetzt).getUTCFullYear() + 1;
  const ende = berlin(jahr, 0, 7, 0);
  const start = berlin(jahr - 1, 11, 1, 0);
  if (jetzt < ende.getTime() - 3600000 && jetzt > start.getTime() - 21 * 86400000) l.push({ ...E.winterfest, von: new Date(Math.max(start.getTime(), jetzt + 120000)), bis: ende, laeuft: jetzt > start.getTime() });
  return l;
}

// --- Aufbau ----------------------------------------------------------------------------------------------------------
class Bau {
  constructor(o) { this.o = o; this.id = {}; this.rolle = {}; this.emoji = {}; this.neu = 0; this.anders = 0; this.offen = []; }

  // schreiben oder (mit --nur-zeigen) nur sagen, was passieren würde
  async schreib(was, art, weg, koerper, dateien) {
    if (art === 'POST') this.neu++; else this.anders++;
    sag(`  ${this.o.zeigen ? 'würde ' : ''}${was}`);
    if (this.o.zeigen) return { id: 'neu-' + (this.neu + this.anders), available_tags: (koerper && koerper.available_tags) || [] };
    return ruf(art, weg, koerper, dateien);
  }

  // Dinge, die schiefgehen dürfen, ohne dass der Rest liegen bleibt
  async wahlweise(was, tu) {
    try { return await tu(); } catch (e) {
      if (e.status === 401) throw e;
      this.offen.push(`${was}: ${e.message}`);
      sag(`  ausgelassen: ${was} (${e.message})`);
      return null;
    }
  }

  async anfang() {
    this.ich = await ruf('GET', '/users/@me');
    const alle = await ruf('GET', '/users/@me/guilds');
    let g = this.o.server ? alle.filter((x) => x.id === this.o.server) : alle;
    if (g.length > 1) { const s = g.filter((x) => schluessel(x.name) === schluessel(PLAN.server.name)); if (s.length === 1) g = s; }
    if (!g.length) throw new Error('Der Bot ist noch auf keinem Server. Zuerst mit dem Link aus „einladen“ hinzufügen.');
    if (g.length > 1) throw new Error('Der Bot ist auf mehreren Servern, bitte mit --server <ID> einen nennen: ' + g.map((x) => `${x.name} (${x.id})`).join(', '));
    if (!(BigInt(g[0].permissions) & (1n << 3n))) throw new Error('Dem Bot fehlt das Recht „Administrator“. Bitte noch einmal über den Link einladen und das Häkchen dort anlassen.');
    this.g = await ruf('GET', `/guilds/${g[0].id}`);
    this.w = `/guilds/${this.g.id}`;
    this.kanaele = await ruf('GET', this.w + '/channels');
    this.rollen = await ruf('GET', this.w + '/roles');
    sag(`Server „${this.g.name}“, ${this.kanaele.length} Kanäle, ${this.rollen.length} Rollen`);
  }

  async rollenBauen() {
    sag('Rollen');
    const frei = this.rollen.filter((r) => !r.managed && r.id !== this.g.id);
    // oben anfangen: Discord legt jede neue Rolle auf Platz 1, und bei gleichem Platz steht die ältere weiter oben
    for (const r of PLAN.rollen) {
      const da = frei.find((x) => schluessel(x.name) === schluessel(r.name) && !Object.values(this.rolle).includes(x.id));
      const soll = { name: r.name, permissions: bits(r.rechte), hoist: !!r.eigen, mentionable: !!r.rufbar };
      const farbe = { primary_color: r.farbe || 0, secondary_color: null, tertiary_color: null };
      if (!da) {
        const n = await this.schreib(`Rolle ${r.name}`, 'POST', this.w + '/roles', { ...soll, colors: farbe });
        this.rolle[r.key] = n.id;
        this.rollen.push({ ...n, position: n.position || 1 });
        continue;
      }
      this.rolle[r.key] = da.id;
      const istFarbe = da.colors ? da.colors.primary_color : da.color;
      if (da.name !== soll.name || String(da.permissions) !== soll.permissions || !!da.hoist !== soll.hoist || !!da.mentionable !== soll.mentionable || istFarbe !== farbe.primary_color) await this.schreib(`Rolle ${r.name} anpassen`, 'PATCH', `${this.w}/roles/${da.id}`, { ...soll, colors: farbe });
    }
    const alle = this.rollen.find((r) => r.id === this.g.id);
    if (String(alle.permissions) !== bits(PLAN.ALLE)) await this.schreib('Rechte für alle', 'PATCH', `${this.w}/roles/${this.g.id}`, { permissions: bits(PLAN.ALLE) });
    if (this.o.zeigen) return;
    // Reihenfolge, von unten gezählt
    const jetzt = await ruf('GET', this.w + '/roles');
    const ueber = (a, b) => a.position > b.position || (a.position === b.position && BigInt(a.id) < BigInt(b.id));
    const reihe = PLAN.rollen.map((r) => jetzt.find((x) => x.id === this.rolle[r.key]));
    if (reihe.some((r, i) => i && !ueber(reihe[i - 1], r))) {
      // geht nur, wenn die Rolle des Bots darüber steht und Platz lässt
      await this.wahlweise('Rollen sortieren – Server-Einstellungen, Rollen, die Rolle des Bots ganz nach oben ziehen und noch einmal bauen', () => this.schreib('Rollen sortieren', 'PATCH', this.w + '/roles', reihe.map((r, i) => ({ id: r.id, position: reihe.length - i }))));
    }
  }

  rechteFuer(k, kat) {
    const alle = { id: this.g.id, type: 0, allow: '0', deny: '0' };
    const rolle = (key, ja) => ({ id: this.rolle[key], type: 0, allow: bits(ja), deny: '0' });
    if (k.team || (kat && kat.team)) return [{ ...alle, deny: bits(['VIEW_CHANNEL', 'CONNECT']) }, rolle('leitung', ['VIEW_CHANNEL', 'CONNECT']), rolle('moderation', ['VIEW_CHANNEL', 'CONNECT'])];
    if (k.nurLesen) {
      const zu = ['SEND_MESSAGES', 'CREATE_PUBLIC_THREADS', 'CREATE_PRIVATE_THREADS', 'SEND_MESSAGES_IN_THREADS'];
      return [{ ...alle, deny: bits(k.reagieren ? zu : [...zu, 'ADD_REACTIONS']) }, rolle('leitung', ['SEND_MESSAGES', 'ADD_REACTIONS'])];
    }
    return [];
  }

  kanalSoll(k, kat) {
    const s = { name: k.name, type: TYP[k.art || 'kategorie'], permission_overwrites: this.rechteFuer(k, kat) };
    if (!k.art) return s;
    s.parent_id = kat.ohneBereich ? null : this.id[kat.key];
    if (k.art === 'sprache') { s.user_limit = k.plaetze || 0; return s; }
    s.topic = k.thema;
    s.rate_limit_per_user = k.pause || 0;
    if (k.art === 'forum') {
      s.available_tags = k.schilder.map(([name, emoji, team]) => ({ name, moderated: !!team, emoji_id: null, emoji_name: emoji }));
      s.default_reaction_emoji = { emoji_id: null, emoji_name: k.reaktion };
      s.default_sort_order = 0;
      s.default_forum_layout = 1;
      s.default_auto_archive_duration = 10080;
      s.flags = k.schildPflicht ? 16 : 0;
    }
    return s;
  }

  finde(k, art) {
    const vergeben = Object.values(this.id);
    const passt = this.kanaele.filter((c) => GRUPPE[c.type] === art && !vergeben.includes(c.id));
    return passt.find((c) => schluessel(c.name) === schluessel(k.name)) || (k.alt && passt.find((c) => k.alt.includes(schluessel(c.name).replace(/-/g, ' ')) || k.alt.includes(c.name.toLowerCase())));
  }

  async kanalBauen(k, kat) {
    const art = k.art ? GRUPPE[TYP[k.art]] : 'kategorie';
    const soll = this.kanalSoll(k, kat);
    const da = this.finde(k, art);
    if (!da) {
      const n = await this.schreib(`${k.art ? 'Kanal' : 'Bereich'} ${k.name}`, 'POST', this.w + '/channels', soll);
      this.id[k.key] = n.id;
      this.kanaele.push({ ...soll, ...n });
      // „Schild ist Pflicht“ übergeht Discord beim Anlegen, das geht nur danach
      if (soll.flags && !this.o.zeigen) await ruf('PATCH', `/channels/${n.id}`, { flags: soll.flags });
      return;
    }
    this.id[k.key] = da.id;
    // Schilder behalten ihre Nummer, sonst verlieren alte Beiträge sie
    if (soll.available_tags) soll.available_tags = soll.available_tags.map((t) => { const alt = (da.available_tags || []).find((x) => x.name === t.name); return alt ? { ...t, id: alt.id } : t; });
    const anders = {};
    const gleich = (a, b) => JSON.stringify(a) === JSON.stringify(b);
    const ueber = (l) => (l || []).map((x) => [x.id, String(x.allow), String(x.deny)].join()).sort();
    const schild = (l) => (l || []).map((t) => [t.name, !!t.moderated, t.emoji_name || ''].join());
    for (const [f, v] of Object.entries(soll)) {
      const ist = da[f];
      if (f === 'permission_overwrites') { if (!gleich(ueber(ist), ueber(v))) anders[f] = v; }
      else if (f === 'available_tags') { if (!gleich(schild(ist), schild(v))) anders[f] = v; }
      else if (f === 'default_reaction_emoji') { if (((ist && ist.emoji_name) || '') !== v.emoji_name) anders[f] = v; }
      else if (f === 'flags') { if (((ist || 0) & 16) !== v) anders[f] = v; }
      else if (f === 'topic') { if ((ist || '') !== (v || '')) anders[f] = v; }
      else if (f === 'rate_limit_per_user' || f === 'user_limit') { if ((ist || 0) !== v) anders[f] = v; }
      else if (ist !== v) anders[f] = v;
    }
    if (Object.keys(anders).length) { await this.schreib(`${k.name} anpassen`, 'PATCH', `/channels/${da.id}`, anders); Object.assign(da, anders); }
  }

  async kanaeleBauen() {
    sag('Kanäle');
    const S = PLAN.server;
    const ist = (this.g.features || []).includes('COMMUNITY');
    for (const kat of PLAN.kanaele) if (!kat.ohneBereich) await this.kanalBauen(kat);
    const jeder = PLAN.kanaele.flatMap((kat) => kat.kinder.map((k) => [k, kat]));
    // Ankündigungen und Foren gibt es erst, wenn der Server ein „Community-Server“ ist, und der braucht zwei Kanäle
    const zuerst = [S.regeln, S.hinweise];
    for (const [k, kat] of jeder) if (zuerst.includes(k.key)) await this.kanalBauen(k, kat);
    if (!ist) {
      await this.schreib('Schutzstufe und Bilderprüfung', 'PATCH', this.w, { verification_level: S.pruefstufe, explicit_content_filter: S.inhaltsfilter });
      this.g.verification_level = S.pruefstufe;
      this.g.explicit_content_filter = S.inhaltsfilter;
      const n = await this.schreib('Community-Server einschalten', 'PATCH', this.w, { features: [...new Set([...(this.g.features || []), 'COMMUNITY'])], rules_channel_id: this.id[S.regeln], public_updates_channel_id: this.id[S.hinweise], preferred_locale: S.sprache });
      if (n.features) this.g = { ...this.g, ...n };
    }
    for (const [k, kat] of jeder) if (!zuerst.includes(k.key)) await this.kanalBauen(k, kat);
    // Reihenfolge
    if (!this.o.zeigen) this.kanaele = await ruf('GET', this.w + '/channels');
    const reihe = [];
    PLAN.kanaele.forEach((kat, i) => { if (!kat.ohneBereich) reihe.push([this.id[kat.key], i]); kat.kinder.forEach((k, n) => reihe.push([this.id[k.key], i * 20 + n])); });
    // nur die Reihenfolge zählt, nicht die genauen Zahlen (die vergibt Discord auch einmal neu)
    const platz = (id) => { const c = this.kanaele.find((x) => x.id === id); return c ? c.position : -1; };
    const steigt = (ids) => ids.every((id, i) => !i || platz(ids[i - 1]) < platz(id));
    const passt = steigt(PLAN.kanaele.filter((k) => !k.ohneBereich).map((k) => this.id[k.key])) && PLAN.kanaele.every((kat) => steigt(kat.kinder.map((k) => this.id[k.key])));
    if (!passt) await this.schreib('Kanäle sortieren', 'PATCH', this.w + '/channels', reihe.map(([id, position]) => ({ id, position })));
    const plan = new Set(Object.values(this.id));
    const fremd = this.kanaele.filter((c) => !plan.has(c.id));
    if (fremd.length) sag(`  Nicht aus dem Plan, bleibt stehen: ${fremd.map((c) => c.name).join(', ')}`);
  }

  async einstellungen() {
    sag('Einstellungen');
    const S = PLAN.server;
    const soll = { name: S.name, description: S.beschreibung, preferred_locale: S.sprache, verification_level: S.pruefstufe, explicit_content_filter: S.inhaltsfilter,
      default_message_notifications: S.nurErwaehnungen, rules_channel_id: this.id[S.regeln], public_updates_channel_id: this.id[S.hinweise],
      safety_alerts_channel_id: this.id[S.hinweise], system_channel_id: this.id[S.begruessung], system_channel_flags: 4, afk_channel_id: this.id[S.abwesend], afk_timeout: S.abwesendNach };
    const anders = Object.fromEntries(Object.entries(soll).filter(([k, v]) => this.g[k] !== v));
    if (!this.g.icon) anders.icon = datenUri(path.join(BILDER, S.bild), 'image/png');
    if (Object.keys(anders).length) await this.schreib('Name, Bild, Sprache und Schutz', 'PATCH', this.w, anders);
    // Der Bot bekommt dasselbe Bild
    if (!this.ich.avatar) await this.wahlweise('Bild des Bots', () => this.schreib('Bild des Bots', 'PATCH', '/users/@me', { avatar: datenUri(path.join(BILDER, S.bild), 'image/png') }));
    // Wem der Server gehört, der ist Spielleitung und wird auch gerufen, wenn jemand die Moderation ruft
    await this.wahlweise('Rollen für die Spielleitung', async () => {
      const m = await ruf('GET', `${this.w}/members/${this.g.owner_id}`);
      for (const k of ['leitung', 'moderation']) if (!m.roles.includes(this.rolle[k])) await this.schreib(`Rolle ${PLAN.rollen.find((r) => r.key === k).name} an die Person geben, der der Server gehört`, 'PUT', `${this.w}/members/${this.g.owner_id}/roles/${this.rolle[k]}`);
    });
  }

  async emojis() {
    sag('Emojis, Sticker und Klänge');
    const da = await ruf('GET', this.w + '/emojis');
    for (const e of da) this.emoji[e.name] = e.id;
    for (const f of fs.readdirSync(path.join(BILDER, 'emoji')).filter((x) => x.endsWith('.png')).sort()) {
      const name = f.slice(0, -4);
      if (this.emoji[name]) continue;
      const n = await this.wahlweise('Emoji ' + name, () => this.schreib(`Emoji ${name}`, 'POST', this.w + '/emojis', { name, image: datenUri(path.join(BILDER, 'emoji', f), 'image/png') }));
      if (n) this.emoji[name] = n.id;
    }
    const st = await ruf('GET', this.w + '/stickers');
    for (const s of PLAN.sticker) {
      if (st.some((x) => x.name === s.name)) continue;
      await this.wahlweise('Sticker ' + s.name, () => this.schreib(`Sticker ${s.name}`, 'POST', this.w + '/stickers', undefined, { felder: { name: s.name, description: s.text, tags: s.tags }, liste: [{ feld: 'file', datei: path.join(BILDER, s.datei), art: 'image/png' }] }));
    }
    const kl = ((await ruf('GET', this.w + '/soundboard-sounds')) || {}).items || [];
    for (const k of PLAN.klaenge) {
      if (kl.some((x) => x.name === k.name)) continue;
      await this.wahlweise('Klang ' + k.name, () => this.schreib(`Klang ${k.name}`, 'POST', this.w + '/soundboard-sounds', { name: k.name, sound: datenUri(path.join(WURZEL, k.datei), 'audio/mpeg'), volume: 0.6, emoji_id: null, emoji_name: k.emoji }));
    }
  }

  async einladungen() {
    sag('Einladungen');
    const da = await ruf('GET', this.w + '/invites');
    const ziel = this.id.willkommen;
    const mein = da.filter((i) => i.inviter && i.inviter.id === this.ich.id);
    let fest = mein.find((i) => !i.max_age && !i.max_uses && !(i.roles || []).length);
    if (!fest) fest = await this.schreib('Dauerhafte Einladung', 'POST', `/channels/${ziel}/invites`, { max_age: 0, max_uses: 0, unique: true });
    this.fest = fest.code;
    const G = PLAN.gruender;
    let erst = mein.find((i) => (i.roles || []).length);
    if (!erst && !this.o.ohneGruender) {
      erst = await this.wahlweise('Einladung für Gründungsmitglieder', () => this.schreib(`Einladung für Gründungsmitglieder (${G.tage} Tage)`, 'POST', `/channels/${ziel}/invites`, { max_age: G.tage * 86400, max_uses: 0, unique: true, role_ids: [this.rolle[G.rolle]] }));
      // Nur versprechen, was die Einladung wirklich kann
      if (erst && !this.o.zeigen && !(erst.roles || []).length) {
        const pruef = (await ruf('GET', this.w + '/invites')).find((i) => i.code === erst.code);
        if (!pruef || !(pruef.roles || []).length) { this.offen.push('Die Einladung vergibt die Rolle Gründungsmitglied nicht.'); erst = null; }
      }
    }
    if (erst) { this.gruender = erst.code; this.gruenderBis = erst.expires_at || new Date(Date.now() + G.tage * 86400000).toISOString(); }
  }

  async schutz() {
    sag('Schutz');
    const da = await ruf('GET', this.w + '/auto-moderation/rules');
    const alarm = { type: 2, metadata: { channel_id: this.id['team-protokoll'] } };
    for (const r of PLAN.schutz) {
      const stopp = { type: 1, metadata: r.hinweis ? { custom_message: r.hinweis } : {} };
      const s = { name: r.name, event_type: 1, enabled: true, actions: [stopp, alarm], exempt_roles: [this.rolle.leitung, this.rolle.moderation], exempt_channels: [] };
      if (r.art === 'spam') { s.trigger_type = 3; }
      else if (r.art === 'liste') { s.trigger_type = 4; s.trigger_metadata = { presets: r.listen, allow_list: r.erlaubt || [] }; }
      else if (r.art === 'erwaehnungen') { s.trigger_type = 5; s.trigger_metadata = { mention_total_limit: r.grenze, mention_raid_protection_enabled: true }; s.actions.push({ type: 3, metadata: { duration_seconds: r.auszeit } }); }
      else if (r.art === 'profil') { s.trigger_type = 6; s.event_type = 2; s.trigger_metadata = { keyword_filter: r.woerter, regex_patterns: [], allow_list: [] }; s.actions = [{ type: 4, metadata: {} }, alarm]; }
      else {
        const erlaubt = [...(r.erlaubt || [])];
        if (r.eigeneEinladung) for (const c of [this.fest, this.gruender]) if (c) erlaubt.push('discord.gg/' + c, 'discord.com/invite/' + c);
        s.trigger_type = 1;
        s.trigger_metadata = { keyword_filter: r.woerter || [], regex_patterns: [...(r.ausSpiel ? spielMuster() : []), ...(r.muster || [])], allow_list: erlaubt };
      }
      const alt = da.find((x) => x.name === r.name);
      if (!alt) { await this.wahlweise('Schutz ' + r.name, () => this.schreib(`Schutz: ${r.name}`, 'POST', this.w + '/auto-moderation/rules', s)); continue; }
      // Discord gibt Listen in eigener Reihenfolge zurück
      const kern = (x) => { const m = x.trigger_metadata || {}; const l = (y) => [...(y || [])].sort(); return JSON.stringify([x.enabled, l(m.keyword_filter), l(m.regex_patterns), l(m.presets), l(m.allow_list), m.mention_total_limit || 0, (x.actions || []).map((a) => [a.type, (a.metadata && (a.metadata.custom_message || a.metadata.channel_id || a.metadata.duration_seconds)) || 0]).sort(), l(x.exempt_roles)]); };
      if (kern(alt) !== kern(s)) { const { trigger_type, event_type, ...rest } = s; await this.wahlweise('Schutz ' + r.name, () => this.schreib(`Schutz: ${r.name} anpassen`, 'PATCH', `${this.w}/auto-moderation/rules/${alt.id}`, rest)); }
    }
  }

  // alle Kanäle einer Sprache, mit null die gemeinsamen
  kanaeleFuer(sprache) { return PLAN.kanaele.filter((k) => !k.team && (k.sprache || null) === sprache).flatMap((k) => k.kinder.map((x) => this.id[x.key])); }

  async aufnahme() {
    sag('Aufnahme');
    const da = await ruf('GET', this.w + '/onboarding');
    let lauf = 0;
    const nummer = () => ((BigInt(Date.now() - 1420070400000) << 22n) + BigInt(++lauf)).toString();
    const zeichen = (e) => { const m = /^:(\w+):$/.exec(e); return m ? (this.emoji[m[1]] ? { emoji_id: this.emoji[m[1]], emoji_name: m[1], emoji_animated: false } : { emoji_id: null, emoji_name: null, emoji_animated: false }) : { emoji_id: null, emoji_name: e, emoji_animated: false }; };
    const fragen = PLAN.aufnahme.map((f) => {
      const alt = (da.prompts || []).find((p) => p.title === f.titel);
      return { id: alt ? alt.id : nummer(), type: 0, title: f.titel, single_select: !!f.eine, required: !!f.pflicht, in_onboarding: true,
        options: f.antworten.map((a) => { const o = alt && alt.options.find((x) => x.title === a.titel); return { id: o ? o.id : nummer(), title: a.titel, description: a.text, role_ids: (a.rollen || []).map((r) => this.rolle[r]), channel_ids: a.sprache ? this.kanaeleFuer(a.sprache) : [], ...zeichen(a.emoji) }; }) };
    });
    // Jeder sieht die gemeinsamen Kanäle, dazu die der gewählten Sprache. Modus 1: Discord zählt für seine Mindestzahl
    // (sieben Kanäle, fünf davon zum Schreiben) auch die Kanäle an den Antworten mit.
    const offen = this.kanaeleFuer(null);
    const menge = (l) => [...(l || [])].sort();
    const kern = (o) => JSON.stringify([!!o.enabled, o.mode, menge(o.default_channel_ids), (o.prompts || []).map((f) => [f.title, f.single_select, f.required, f.in_onboarding, f.options.map((a) => [a.title, a.description, menge(a.role_ids), menge(a.channel_ids), (a.emoji && (a.emoji.name || a.emoji.id)) || a.emoji_name || ''])])]);
    const soll = { prompts: fragen, default_channel_ids: offen, enabled: true, mode: 1 };
    if (kern(da) === kern(soll)) return;
    await this.wahlweise('Fragen beim Beitreten', () => this.schreib('Fragen beim Beitreten', 'PUT', this.w + '/onboarding', soll));
  }

  // Platzhalter einsetzen
  text(t) {
    return t.replace(/\{\?gruender\}([\s\S]*?)\{\/gruender\}/g, (_, x) => (this.gruender ? x : ''))
      .replace(/\{#([\w-]+)\}/g, (_, k) => { if (!this.id[k]) throw new Error('Unbekannter Kanal im Text: ' + k); return `<#${this.id[k]}>`; })
      .replace(/\{@([\w-]+)\}/g, (_, k) => { if (!this.rolle[k]) throw new Error('Unbekannte Rolle im Text: ' + k); return `<@&${this.rolle[k]}>`; })
      .replace(/\{:(\w+):\} ?/g, (_, k) => (this.emoji[k] ? `<:${k}:${this.emoji[k]}> ` : ''));
  }

  botschaft(n) {
    const b = { content: this.text(n.text), allowed_mentions: { parse: [] }, flags: 4 };
    if (b.content.length > 2000) throw new Error(`Text zu lang (${b.content.length}): ${b.content.slice(0, 40)}`);
    b.components = n.knoepfe ? [{ type: 1, components: n.knoepfe.map(([label, url]) => ({ type: 2, style: 5, label, url })) }] : [];
    return b;
  }

  // Bild anhängen, wenn es eins gibt
  mitBild(n, b) {
    if (!n.bild) return undefined;
    b.attachments = [{ id: 0, filename: path.basename(n.bild) }];
    return { liste: [{ feld: 'files[0]', datei: path.isAbsolute(n.bild) ? n.bild : path.join(BILDER, n.bild), art: n.bild.endsWith('.png') ? 'image/png' : 'image/jpeg' }] };
  }

  async nachrichten() {
    sag('Nachrichten');
    const knopf = (c) => JSON.stringify((c || []).map((r) => r.components.map((k) => [k.label, k.url])));
    for (const [k, liste] of Object.entries(PLAN.nachrichten)) {
      const weg = `/channels/${this.id[k]}/messages`;
      const da = this.o.zeigen && String(this.id[k]).startsWith('neu') ? [] : (await ruf('GET', weg + '?limit=100')).filter((m) => m.author.id === this.ich.id && (m.type === 0 || m.type === undefined));
      let gepinnt = false;
      for (const n of liste) {
        const b = this.botschaft(n);
        const kopf = b.content.split('\n')[0];
        let m = da.find((x) => x.content.split('\n')[0] === kopf);
        if (!m) {
          m = await this.schreib(`${k}: ${kopf.replace(/[#*]/g, '').trim()}`, 'POST', weg, b, this.mitBild(n, b));
          if (n.veroeffentlichen) await this.wahlweise('Neuigkeit an folgende Server weitergeben', () => this.schreib('  weitergeben', 'POST', `${weg}/${m.id}/crosspost`));
        } else if (m.content !== b.content || knopf(m.components) !== knopf(b.components)) await this.schreib(`${k}: ${kopf.replace(/[#*]/g, '').trim()} ausbessern`, 'PATCH', `${weg}/${m.id}`, { content: b.content, components: b.components, allowed_mentions: b.allowed_mentions });
        if (n.pin && !m.pinned) { await this.schreib('  anheften', 'PUT', `${weg}/pins/${m.id}`); gepinnt = true; }
      }
      // Den Hinweis „… hat eine Nachricht angeheftet“ wegräumen (nur den eigenen)
      if (gepinnt && !this.o.zeigen) for (const m of await ruf('GET', weg + '?limit=10')) if (m.type === 6 && m.author.id === this.ich.id) await ruf('DELETE', `${weg}/${m.id}`);
    }
  }

  async beitraege() {
    sag('Foren');
    const aktiv = ((await ruf('GET', this.w + '/threads/active')) || {}).threads || [];
    for (const [k, p] of Object.entries(PLAN.beitraege)) {
      const kanal = this.kanaele.find((c) => c.id === this.id[k]);
      const b = this.botschaft(p);
      let t = aktiv.find((x) => x.parent_id === this.id[k] && x.name === p.titel);
      if (!t && !this.o.zeigen) t = (((await ruf('GET', `/channels/${this.id[k]}/threads/archived/public?limit=100`)) || {}).threads || []).find((x) => x.name === p.titel);
      if (!t) {
        const schild = (kanal.available_tags || []).find((x) => x.name === p.schild);
        t = await this.schreib(`${k}: ${p.titel}`, 'POST', `/channels/${this.id[k]}/threads`, { name: p.titel, auto_archive_duration: 10080, applied_tags: schild && schild.id ? [schild.id] : [], message: b });
        await this.schreib('  oben anheften und schließen', 'PATCH', `/channels/${t.id}`, { flags: 2, locked: true });
      } else if (t.owner_id === this.ich.id) {
        const m = await ruf('GET', `/channels/${t.id}/messages/${t.id}`);
        if (m.content !== b.content) await this.schreib(`${k}: ${p.titel} ausbessern`, 'PATCH', `/channels/${t.id}/messages/${t.id}`, { content: b.content, components: b.components, allowed_mentions: b.allowed_mentions });
      }
    }
  }

  async termine() {
    sag('Events');
    const da = await ruf('GET', this.w + '/scheduled-events');
    for (const e of termine(Date.now())) {
      if (da.some((x) => x.name === e.name && (e.laeuft || Math.abs(new Date(x.scheduled_start_time) - e.von) < 60000))) continue;
      await this.wahlweise('Event ' + e.name, () => this.schreib(`Event ${e.name} ab ${e.von.toLocaleString('de-DE', { timeZone: 'Europe/Berlin', dateStyle: 'short', timeStyle: 'short' })}`, 'POST', this.w + '/scheduled-events', { name: e.name, privacy_level: 2, entity_type: 3, entity_metadata: { location: e.ort }, scheduled_start_time: e.von.toISOString(), scheduled_end_time: e.bis.toISOString(), description: e.text, image: datenUri(path.join(BILDER, e.bild), 'image/jpeg') }));
    }
  }

  async alles() {
    await this.anfang();
    await this.rollenBauen();
    await this.kanaeleBauen();
    await this.einstellungen();
    await this.emojis();
    await this.einladungen();
    await this.schutz();
    await this.aufnahme();
    await this.nachrichten();
    await this.beitraege();
    await this.termine();
    const e = { server: this.g.id, einladung: this.fest ? 'https://discord.gg/' + this.fest : null, gruender: this.gruender ? 'https://discord.gg/' + this.gruender : null, gruenderBis: this.gruenderBis || null, neu: this.neu, angepasst: this.anders, offen: this.offen };
    sag(`\nFertig: ${this.neu} neu, ${this.anders} angepasst${this.offen.length ? `, ${this.offen.length} ausgelassen` : ''}.`);
    this.offen.forEach((x) => sag('  - ' + x));
    if (!this.o.zeigen) sag(`Einladung: ${e.einladung}${e.gruender ? `\nEinladung mit Rolle Gründungsmitglied: ${e.gruender} (bis ${e.gruenderBis})` : ''}`);
    if (this.o.ergebnis) fs.writeFileSync(this.o.ergebnis, JSON.stringify(e, null, 2) + '\n');
    return e;
  }
}

// --- Befehle ---------------------------------------------------------------------------------------------------------
async function main(argv) {
  const [befehl, ...rest] = argv;
  const o = {};
  const frei = [];
  for (let i = 0; i < rest.length; i++) {
    if (rest[i] === '--server') o.server = rest[++i];
    else if (rest[i] === '--ergebnis') o.ergebnis = rest[++i];
    else if (rest[i] === '--bild') o.bild = path.resolve(rest[++i]);
    else if (rest[i] === '--bild-en') o.bildEn = path.resolve(rest[++i]);
    else if (rest[i] === '--en') o.en = rest[++i];
    else if (rest[i] === '--nur-zeigen') o.zeigen = true;
    else if (rest[i] === '--rufen') o.rufen = true;
    else if (rest[i] === '--ohne-gruender') o.ohneGruender = true;
    else if (rest[i].startsWith('--')) throw new Error('Unbekannte Angabe: ' + rest[i]);
    else frei.push(rest[i]);
  }
  if (befehl === 'einladen') {
    const a = await ruf('GET', '/applications/@me');
    sag(`https://discord.com/oauth2/authorize?client_id=${a.id}&scope=bot&permissions=8`);
  } else if (befehl === 'bauen') {
    await new Bau(o).alles();
  } else if (befehl === 'neuigkeit') {
    const b = new Bau(o);
    await b.anfang();
    for (const r of PLAN.rollen) { const x = b.rollen.find((y) => schluessel(y.name) === schluessel(r.name)); if (x) b.rolle[r.key] = x.id; }
    for (const kat of PLAN.kanaele) for (const k of kat.kinder) { const x = b.finde(k, GRUPPE[TYP[k.art]]); if (x) b.id[k.key] = x.id; }
    for (const e of await ruf('GET', b.w + '/emojis')) b.emoji[e.name] = e.id;
    if (!frei[0]) throw new Error('Bitte die Textdatei nennen: neuigkeit text.md --en text-en.md');
    const teile = [{ in: 'Deutsch', kanal: 'neuigkeiten', rolle: 'r-neu', datei: frei[0], bild: o.bild, knopf: 'Jetzt spielen' }];
    if (o.en) teile.push({ in: 'Englisch', kanal: 'news', rolle: 'r-neu-en', datei: o.en, bild: o.bildEn || o.bild, knopf: 'Play now' });
    // erst beide Texte prüfen, dann schreiben, damit nicht nur eine Hälfte ankommt
    for (const x of teile) {
      const n = { text: fs.readFileSync(x.datei, 'utf8').trim(), bild: x.bild, knoepfe: [[x.knopf, PLAN.SEITE]] };
      if (o.rufen) n.text += `\n\n{@${x.rolle}}`;
      x.p = b.botschaft(n);
      if (o.rufen) x.p.allowed_mentions = { roles: [b.rolle[x.rolle]] };
      x.anhang = b.mitBild(n, x.p);
      x.weg = `/channels/${b.id[x.kanal]}/messages`;
      x.kopf = x.p.content.split('\n')[0];
      x.da = (await ruf('GET', x.weg + '?limit=50')).some((m) => m.author.id === b.ich.id && m.content.split('\n')[0] === x.kopf);
    }
    if (teile.every((x) => x.da)) throw new Error('Diese Neuigkeit steht schon dort: ' + teile[0].kopf);
    for (const x of teile) {
      if (x.da) { sag(`${x.in}: steht schon dort`); continue; }
      const m = await ruf('POST', x.weg, x.p, x.anhang);
      await b.wahlweise('An folgende Server weitergeben', () => ruf('POST', `${x.weg}/${m.id}/crosspost`));
      sag(`${x.in} geschrieben: ${x.kopf}`);
    }
    if (!o.en) sag('Nur auf Deutsch geschrieben. Für den englischen Kanal gibt es --en text-en.md.');
  } else {
    const zeilen = fs.readFileSync(__filename, 'utf8').split('\n').slice(2);
    sag(zeilen.slice(0, zeilen.findIndex((z) => !z.startsWith('//'))).map((z) => z.replace(/^\/\/ ?/, '')).join('\n'));
    process.exitCode = befehl ? 1 : 0;
  }
}

if (require.main === module) {
  // Node nimmt den Netzwerk-Vermittler nur, wenn man es beim Start sagt
  if (process.env.HTTPS_PROXY && !process.env.NODE_USE_ENV_PROXY && API.startsWith('https:')) {
    process.exit(spawnSync(process.execPath, process.argv.slice(1), { env: { ...process.env, NODE_USE_ENV_PROXY: '1' }, stdio: 'inherit' }).status);
  }
  main(process.argv.slice(2)).catch((e) => {
    console.error('Fehler: ' + e.message);
    if (e.status === 401) console.error('Der Bot-Schlüssel fehlt oder stimmt nicht.');
    if (e.code === 50013) console.error('Dem Bot fehlt ein Recht. Meist hilft: Server-Einstellungen, Rollen, die Rolle des Bots ganz nach oben ziehen.');
    process.exit(1);
  });
}
module.exports = { Bau, ruf, PLAN, RECHTE, TYP, bits, schluessel, spielListe, spielMuster, termine, doppelEp, berlin };
