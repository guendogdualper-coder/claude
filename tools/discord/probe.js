#!/usr/bin/env node
'use strict';
// Probe für tools/discord/server.js: stellt Discord auf dem eigenen Rechner nach (mit den Grenzen aus der Doku) und baut
// den Server dort auf. Geprüft wird: Anlegen auf einem frischen deutschen und einem englischen Server, wer welche Sprache
// sieht, zweiter Lauf ohne Änderung, eigene Kanäle bleiben stehen, Abweichungen werden ausgebessert, fehlende Rechte
// werden erklärt, Neuigkeiten in beiden Sprachen, Wortfilter.
//
//   node tools/discord/probe.js                  alle Prüfungen
//   node tools/discord/probe.js --stand x.json   dazu den fertigen Server als Datei (für das Vorschaubild)
//
// Der Begrüßungs-Bot hat eine eigene Probe (probe-bot.js), sie benutzt dasselbe nachgestellte Discord.
const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const { PLAN, RECHTE, schluessel, spielListe, spielMuster } = require('./server.js');

const BOT = '900000000000000001';
const CHEFIN = '900000000000000002';
let zaehler = 1000000000000000000n;
const neueId = () => (zaehler += 4194304n).toString();
// welche Rolle weiter oben steht: der höhere Platz, bei gleichem Platz die ältere
const ueber = (x, y) => x.position > y.position || (x.position === y.position && BigInt(x.id) < BigInt(y.id));

class Falsch extends Error { constructor(feld, was, code) { super(was); this.feld = feld; this.code = code || 50035; } }
const muss = (ok, feld, was, code) => { if (!ok) throw new Falsch(feld, was, code); };
const istText = (t, a, b) => typeof t === 'string' && [...t].length >= a && [...t].length <= b;
const istBits = (t) => /^\d+$/.test(String(t)) && BigInt(t) < 1n << 53n;
// Discord liest die Muster mit Rust: kein Lookaround, keine Rückverweise, und \\b kennt auch ä, ö, ü, ß (in JavaScript nicht)
const WORT = '[\\p{L}\\p{M}\\p{N}_]';
const muster = (p) => {
  if (/\(\?(?:[=!]|<[=!])|\\[1-9]/.test(p)) throw new Error('Das kann Rust nicht: ' + p);
  const j = p.replace(/^\(\?i\)/, '').replace(/\\b/g, `(?:(?<=${WORT})(?!${WORT})|(?<!${WORT})(?=${WORT}))`).replace(/\\B/g, `(?:(?<=${WORT})(?=${WORT})|(?<!${WORT})(?!${WORT}))`);
  return new RegExp(j, /^\(\?i\)/.test(p) ? 'iu' : 'u');
};
// Stichwörter: * am Anfang oder Ende heißt „geht im Wort weiter“
const stichwort = (w) => new RegExp((w.startsWith('*') ? '' : `(?<!${WORT})`) + w.replace(/^\*|\*$/g, '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + (w.endsWith('*') ? '' : `(?!${WORT})`), 'giu');
const bildGroesse = (uri) => { const m = /^data:([\w/]+);base64,(.*)$/.exec(uri || ''); return m ? { art: m[1], b: Buffer.from(m[2], 'base64') } : null; };

// Ein nachgestellter Server, so wie Discord ihn frisch anlegt
function frisch(sprache) {
  const id = neueId();
  const de = sprache === 'de';
  const S = { id, name: de ? 'Mein Server' : "my server", owner_id: CHEFIN, icon: null, description: null, features: [], preferred_locale: 'en-US', verification_level: 0,
    explicit_content_filter: 0, default_message_notifications: 0, rules_channel_id: null, public_updates_channel_id: null, safety_alerts_channel_id: null,
    system_channel_id: null, system_channel_flags: 0, afk_channel_id: null, afk_timeout: 300 };
  const kat = (name, position) => ({ id: neueId(), type: 4, name, position, permission_overwrites: [], parent_id: null });
  const t = kat(de ? 'Textkanäle' : 'Text Channels', 0);
  const v = kat(de ? 'Sprachkanäle' : 'Voice Channels', 1);
  const a = { id: neueId(), type: 0, name: de ? 'allgemein' : 'general', position: 0, parent_id: t.id, permission_overwrites: [], topic: null, rate_limit_per_user: 0 };
  const b = { id: neueId(), type: 2, name: de ? 'Allgemein' : 'General', position: 0, parent_id: v.id, permission_overwrites: [], user_limit: 0 };
  S.system_channel_id = a.id;
  return { guild: S, kanaele: [t, v, a, b], rollen: [{ id, name: '@everyone', permissions: '2248473465835073', position: 0, managed: false, hoist: false, mentionable: false, color: 0 },
    { id: neueId(), name: 'Seelenstein', permissions: '8', position: 1, managed: true, hoist: false, mentionable: false, color: 0 }], emojis: [], sticker: [], klaenge: [],
  einladungen: [], schutz: [], onboarding: { guild_id: id, prompts: [], default_channel_ids: [], enabled: false, mode: 0 }, nachrichten: {}, faeden: [], events: [],
  mitglieder: { [CHEFIN]: [], [BOT]: [] }, ich: { id: BOT, username: 'Seelenstein', avatar: null }, admin: true, schreibt: 0, anfragen: 0 };
}

function discord(W) {
  const G = W.guild;
  const hat = (f) => G.features.includes(f);
  const kanal = (id) => W.kanaele.find((c) => c.id === id);
  const rolle = (id) => W.rollen.find((r) => r.id === id);
  // Länge einer MP3 aus Bitrate und Größe (die Klänge haben feste Bitrate)
  const mp3Sekunden = (b) => { for (let i = 0; i < b.length - 3; i++) if (b[i] === 0xff && (b[i + 1] & 0xe0) === 0xe0) { const v1 = (b[i + 1] >> 3 & 3) === 3; const kb = (v1 ? [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320] : [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160])[b[i + 2] >> 4]; if (kb) return (b.length - i) * 8 / (kb * 1000); } return 99; };
  const pruefRechte = (l) => (l || []).forEach((o, i) => { muss(o.type === 0 ? rolle(o.id) : W.mitglieder[o.id], `permission_overwrites.${i}.id`, 'Rolle gibt es nicht'); muss(istBits(o.allow) && istBits(o.deny), `permission_overwrites.${i}`, 'ungültige Rechte'); });
  function pruefKanal(k, alt) {
    const typ = k.type == null ? alt.type : k.type;
    if ('name' in k) { muss(istText(k.name, 1, 100), 'name', 'Must be between 1 and 100 in length.'); if ([0, 5, 15].includes(typ)) k.name = k.name.toLowerCase().replace(/\s/g, '-'); }
    if (alt && k.type != null && k.type !== alt.type) muss([0, 5].includes(k.type) && [0, 5].includes(alt.type), 'type', 'Diese Umwandlung gibt es nicht');
    if ([5, 15].includes(typ)) muss(hat('COMMUNITY'), 'type', 'Kanalart nur auf Community-Servern');
    if (k.topic != null) muss(istText(k.topic, 0, typ === 15 ? 4096 : 1024), 'topic', 'zu lang');
    if (k.parent_id) muss(kanal(k.parent_id) && kanal(k.parent_id).type === 4, 'parent_id', 'kein Bereich');
    if (k.rate_limit_per_user != null) muss(k.rate_limit_per_user >= 0 && k.rate_limit_per_user <= 21600, 'rate_limit_per_user', 'ungültig');
    if (k.user_limit != null) muss(typ === 2 && k.user_limit >= 0 && k.user_limit <= 99, 'user_limit', 'ungültig');
    pruefRechte(k.permission_overwrites);
    if (k.available_tags) {
      muss(typ === 15 && k.available_tags.length <= 20, 'available_tags', 'höchstens 20');
      muss(new Set(k.available_tags.map((t) => t.name)).size === k.available_tags.length, 'available_tags', 'doppelt');
      k.available_tags = k.available_tags.map((t, i) => { muss(istText(t.name, 1, 20), `available_tags.${i}.name`, 'höchstens 20 Zeichen'); muss(!(t.emoji_id && t.emoji_name), `available_tags.${i}`, 'nur ein Emoji'); return { ...t, id: t.id || neueId() }; });
    }
    if (k.default_reaction_emoji) muss(!(k.default_reaction_emoji.emoji_id && k.default_reaction_emoji.emoji_name), 'default_reaction_emoji', 'nur eins');
    return k;
  }
  function pruefText(m, wo) {
    muss(istText(m.content, 1, 2000), wo + 'content', 'Must be 2000 or fewer in length.');
    muss(!/\{[#@:?/]/.test(m.content), wo + 'content', 'Platzhalter übrig: ' + (/.{0,20}\{[#@:?/].{0,20}/.exec(m.content) || [''])[0]);
    muss(!/undefined|null|NaN/.test(m.content), wo + 'content', 'leerer Wert im Text');
    for (const [, id] of m.content.matchAll(/<#(\d+)>/g)) muss(kanal(id), wo + 'content', 'Kanal gibt es nicht');
    for (const [, id] of m.content.matchAll(/<@&(\d+)>/g)) muss(rolle(id), wo + 'content', 'Rolle gibt es nicht');
    for (const [, name, id] of m.content.matchAll(/<:(\w+):(\d+)>/g)) muss(W.emojis.some((e) => e.id === id && e.name === name), wo + 'content', 'Emoji gibt es nicht');
    muss((m.components || []).length <= 5, wo + 'components', 'höchstens 5 Reihen');
    for (const r of m.components || []) { muss(r.type === 1 && r.components.length >= 1 && r.components.length <= 5, wo + 'components', 'höchstens 5 Knöpfe'); for (const k of r.components) muss(k.type === 2 && k.style === 5 && istText(k.label, 1, 80) && /^https?:\/\//.test(k.url), wo + 'components', 'Knopf ungültig'); }
    muss(!m.flags || (m.flags & ~(4 | 4096)) === 0, wo + 'flags', 'ungültig');
  }
  const pruefSchutz = (r, art) => {
    muss(istText(r.name, 1, 100), 'name', 'ungültig');
    const m = r.trigger_metadata || {};
    muss((m.keyword_filter || []).length <= 1000 && (m.keyword_filter || []).every((w) => istText(w, 1, 60)), 'keyword_filter', 'zu lang');
    muss((m.regex_patterns || []).length <= 10 && (m.regex_patterns || []).every((w) => istText(w, 1, 260)), 'regex_patterns', 'zu lang');
    muss((m.allow_list || []).length <= (art === 4 ? 1000 : 100) && (m.allow_list || []).every((w) => istText(w, 1, 60)), 'allow_list', 'zu lang');
    if (art === 1) muss((m.keyword_filter || []).length + (m.regex_patterns || []).length > 0, 'trigger_metadata', 'leer');
    for (const p of m.regex_patterns || []) muster(p);
    if (m.mention_total_limit != null) muss(art === 5 && m.mention_total_limit > 0 && m.mention_total_limit <= 50, 'mention_total_limit', 'ungültig');
    muss((r.exempt_roles || []).length <= 20 && (r.exempt_roles || []).every(rolle), 'exempt_roles', 'ungültig');
    for (const a of r.actions) {
      if (a.type === 1) { muss(art !== 6, 'actions', 'bei Profilen nicht möglich'); muss(istText((a.metadata || {}).custom_message || '', 0, 150), 'custom_message', 'höchstens 150'); }
      if (a.type === 2) muss(kanal(a.metadata.channel_id), 'channel_id', 'Kanal gibt es nicht');
      if (a.type === 3) muss([1, 5].includes(art) && a.metadata.duration_seconds <= 2419200, 'duration_seconds', 'ungültig');
      if (a.type === 4) muss(art === 6, 'actions', 'nur bei Profilen');
    }
  };
  const nachricht = (kanalId, m, mehr) => { const n = { id: neueId(), type: 0, channel_id: kanalId, author: { id: BOT }, timestamp: new Date().toISOString(), content: m.content, components: m.components || [], attachments: m.attachments || [], pinned: false, reactions: [], gerufen: [...((m.allowed_mentions || {}).roles || []), ...((m.allowed_mentions || {}).users || [])], ...mehr }; (W.nachrichten[kanalId] = W.nachrichten[kanalId] || []).unshift(n); return n; };
  const dateien = (k, form) => (form ? { bilder: (k.attachments || []).map((a) => form.get(`files[${a.id}]`)).filter(Boolean) } : {});

  const wege = [
    ['GET', '/applications/@me', () => ({ id: BOT, name: 'Seelenstein' })],
    ['GET', '/users/@me', () => W.ich],
    ['PATCH', '/users/@me', (_, k) => { muss(!k.avatar || bildGroesse(k.avatar), 'avatar', 'kein Bild'); W.ich.avatar = 'x'; return W.ich; }],
    ['GET', '/users/@me/guilds', () => [{ id: G.id, name: G.name, permissions: W.admin ? '2251799813685247' : '2048' }]],
    ['GET', '/guilds/:g', (_, __, ___, q) => (q.get('with_counts') ? { ...G, approximate_member_count: Object.keys(W.mitglieder).length } : G)],
    ['GET', '/gateway/bot', () => ({ url: W.leitung, shards: 1, session_start_limit: { total: 1000, remaining: 1000, reset_after: 0, max_concurrency: 1 } })],
    ['PATCH', '/guilds/:g', (_, k) => {
      if (k.name) muss(istText(k.name, 2, 100), 'name', 'ungültig');
      if (k.description != null) muss(istText(k.description, 0, 120), 'description', 'höchstens 120');
      if (k.icon) { muss(bildGroesse(k.icon) && bildGroesse(k.icon).b.length < 10 * 1048576, 'icon', 'kein Bild'); k.icon = 'x'; }
      if (k.afk_timeout != null) muss([60, 300, 900, 1800, 3600].includes(k.afk_timeout), 'afk_timeout', 'ungültig');
      if (k.afk_channel_id) muss(kanal(k.afk_channel_id).type === 2, 'afk_channel_id', 'kein Sprachkanal');
      for (const f of ['rules_channel_id', 'public_updates_channel_id', 'system_channel_id', 'safety_alerts_channel_id']) if (k[f]) muss([0, 5].includes((kanal(k[f]) || {}).type), f, 'kein Textkanal');
      const n = { ...G, ...k };
      if (n.features.includes('COMMUNITY')) { muss(n.verification_level >= 1, 'verification_level', 'für Community zu niedrig'); muss(n.explicit_content_filter === 2, 'explicit_content_filter', 'für Community nötig'); muss(n.rules_channel_id && n.public_updates_channel_id, 'rules_channel_id', 'für Community nötig'); if (!n.features.includes('NEWS')) n.features = [...n.features, 'NEWS']; }
      Object.assign(G, n);
      return G;
    }],
    ['GET', '/guilds/:g/channels', () => W.kanaele],
    ['POST', '/guilds/:g/channels', (_, k) => { const c = { id: neueId(), permission_overwrites: [], topic: null, position: W.kanaele.length, ...pruefKanal(k, null), flags: 0 }; muss(W.kanaele.length < 500, 'name', 'voll'); W.kanaele.push(c); return c; }],
    ['PATCH', '/guilds/:g/channels', (_, l) => { muss(l.filter((x) => 'parent_id' in x).length <= 1, 'parent_id', 'nur ein Kanal je Anfrage'); l.forEach((x) => { muss(kanal(x.id), 'id', 'gibt es nicht'); kanal(x.id).position = x.position; }); return null; }],
    ['PATCH', '/channels/:c', (p, k) => {
      const f = W.faeden.find((t) => t.id === p.c);
      if (f) { if (k.flags === 2) muss(!W.faeden.some((t) => t !== f && t.parent_id === f.parent_id && t.flags & 2), 'flags', 'nur ein angehefteter Beitrag je Forum'); return Object.assign(f, k); }
      const c = kanal(p.c); muss(c, 'id', 'gibt es nicht', 10003);
      return Object.assign(c, pruefKanal(k, c));
    }],
    ['GET', '/guilds/:g/roles', () => W.rollen],
    ['POST', '/guilds/:g/roles', (_, k) => { muss(istText(k.name, 1, 100) && istBits(k.permissions), 'name', 'ungültig'); muss(k.colors.primary_color >= 0 && k.colors.primary_color <= 0xffffff, 'colors', 'ungültig'); const r = { id: neueId(), managed: false, ...k, position: 1 }; W.rollen.push(r); return r; }],
    ['PATCH', '/guilds/:g/roles', (_, l) => { const bot = W.rollen.find((r) => r.managed); l.forEach((x) => { muss(ueber(bot, rolle(x.id)) && x.position <= bot.position, 'id', 'Missing Permissions', 50013); }); l.forEach((x) => { rolle(x.id).position = x.position; }); return W.rollen; }],
    ['PATCH', '/guilds/:g/roles/:r', (p, k) => { const r = rolle(p.r); muss(r && !r.managed, 'id', 'geht nicht', 50013); muss(!k.permissions || istBits(k.permissions), 'permissions', 'ungültig'); return Object.assign(r, k); }],
    ['GET', '/guilds/:g/members/:u', (p) => { muss(W.mitglieder[p.u], 'id', 'gibt es nicht', 10007); return { user: { id: p.u, username: 'x' + p.u.slice(-6), global_name: null, avatar: null, ...(W.leute || {})[p.u] }, nick: null, avatar: null, roles: W.mitglieder[p.u] }; }],
    ['PUT', '/guilds/:g/members/:u/roles/:r', (p) => { muss(rolle(p.r), 'id', 'gibt es nicht'); W.mitglieder[p.u].push(p.r); return null; }],
    ['GET', '/guilds/:g/emojis', () => W.emojis],
    ['POST', '/guilds/:g/emojis', (_, k) => { const b = bildGroesse(k.image); muss(/^\w{2,32}$/.test(k.name), 'name', 'ungültig'); muss(b && b.b.length <= 262144, 'image', 'höchstens 256 KB'); muss(b.b.readUInt32BE(16) === 128 && b.b.readUInt32BE(20) === 128, 'image', 'nicht 128 × 128'); muss(W.emojis.length < 50, 'name', 'voll', 30008); const e = { id: neueId(), name: k.name }; W.emojis.push(e); return e; }],
    ['GET', '/guilds/:g/stickers', () => W.sticker],
    ['POST', '/guilds/:g/stickers', async (_, __, form) => { const f = form.get('file'); const b = Buffer.from(await f.arrayBuffer()); muss(istText(form.get('name'), 2, 30), 'name', '2 bis 30 Zeichen'); muss(istText(form.get('description'), 2, 100), 'description', 'ungültig'); muss(istText(form.get('tags'), 1, 200), 'tags', 'ungültig'); muss(b.length <= 512 * 1024 && b.readUInt32BE(16) === 320 && b.readUInt32BE(20) === 320, 'file', 'falsche Größe'); muss(W.sticker.length < 5, 'file', 'voll', 30039); const s = { id: neueId(), name: form.get('name') }; W.sticker.push(s); return s; }],
    ['GET', '/guilds/:g/soundboard-sounds', () => ({ items: W.klaenge })],
    ['POST', '/guilds/:g/soundboard-sounds', (_, k) => { const b = bildGroesse(k.sound); muss(istText(k.name, 2, 32), 'name', 'ungültig'); muss(b && b.b.length <= 512 * 1024 && mp3Sekunden(b.b) <= 5.2, 'sound', 'zu groß oder länger als 5,2 Sekunden'); muss(k.volume >= 0 && k.volume <= 1, 'volume', 'ungültig'); muss(W.klaenge.length < 8, 'name', 'voll', 30045); const s = { sound_id: neueId(), name: k.name }; W.klaenge.push(s); return s; }],
    ['GET', '/guilds/:g/invites', () => W.einladungen],
    ['POST', '/channels/:c/invites', (p, k) => { muss(k.max_age >= 0 && k.max_age <= 604800, 'max_age', 'höchstens 7 Tage'); muss(k.max_uses >= 0 && k.max_uses <= 100, 'max_uses', 'ungültig'); muss((k.role_ids || []).every(rolle), 'role_ids', 'ungültig'); const e = { code: 'Probe' + W.einladungen.length, channel: { id: p.c }, inviter: { id: BOT }, max_age: k.max_age, max_uses: k.max_uses, roles: (k.role_ids || []).map((id) => ({ id })), expires_at: k.max_age ? new Date(Date.now() + k.max_age * 1000).toISOString() : null }; W.einladungen.push(e); return e; }],
    ['GET', '/guilds/:g/auto-moderation/rules', () => W.schutz.map((x) => ({ ...x, exempt_roles: [...x.exempt_roles].reverse() }))],
    ['POST', '/guilds/:g/auto-moderation/rules', (_, r) => { const viele = W.schutz.filter((x) => x.trigger_type === r.trigger_type).length; muss(viele < (r.trigger_type === 1 ? 6 : 1), 'trigger_type', 'davon gibt es schon genug'); muss(r.event_type === (r.trigger_type === 6 ? 2 : 1), 'event_type', 'ungültig'); pruefSchutz(r, r.trigger_type); const n = { id: neueId(), ...r }; W.schutz.push(n); return n; }],
    ['PATCH', '/guilds/:g/auto-moderation/rules/:r', (p, r) => { const a = W.schutz.find((x) => x.id === p.r); pruefSchutz({ ...a, ...r }, a.trigger_type); return Object.assign(a, r); }],
    ['GET', '/guilds/:g/onboarding', () => W.onboarding],
    ['PUT', '/guilds/:g/onboarding', (_, k) => {
      muss(hat('COMMUNITY'), 'enabled', 'nur auf Community-Servern');
      const zu = (c) => (c.permission_overwrites.find((o) => o.id === G.id) || { deny: '0' }).deny;
      const kann = (id, recht) => { const c = kanal(id); const alle = BigInt(rolle(G.id).permissions); const b = 1n << BigInt(RECHTE[recht]); return !!(alle & b) && !(BigInt(zu(c)) & b); };
      // Doku: „at least 7 Default Channels and at least 5 of them must allow sending messages to the @everyone role“.
      // Modus 0 zählt nur die Standardkanäle, Modus 1 „Default Channels and Questions“.
      muss([0, 1].includes(k.mode), 'mode', 'ungültig');
      const zaehlt = [...new Set([...k.default_channel_ids, ...(k.mode === 1 ? k.prompts.flatMap((p) => p.options.flatMap((o) => o.channel_ids)) : [])])];
      muss(zaehlt.every((id) => kanal(id) && kann(id, 'VIEW_CHANNEL')), 'default_channel_ids', 'nicht für alle sichtbar');
      muss(zaehlt.length >= 7, 'default_channel_ids', 'mindestens 7');
      muss(zaehlt.filter((id) => [0, 5, 15].includes(kanal(id).type) && kann(id, 'SEND_MESSAGES')).length >= 5, 'default_channel_ids', 'mindestens 5 zum Schreiben');
      k.prompts.forEach((p, i) => { muss(p.id && istText(p.title, 1, 100), `prompts.${i}.title`, 'ungültig'); muss(p.options.length >= 1 && p.options.length <= 50, `prompts.${i}.options`, 'ungültig'); p.options.forEach((o, n) => { muss(o.id && istText(o.title, 1, 50) && istText(o.description || '', 0, 100), `prompts.${i}.options.${n}`, 'ungültig'); muss(o.role_ids.length + o.channel_ids.length > 0, `prompts.${i}.options.${n}`, 'braucht Rolle oder Kanal'); muss(o.role_ids.every(rolle) && o.channel_ids.every(kanal), `prompts.${i}.options.${n}`, 'gibt es nicht'); muss(o.emoji_id ? W.emojis.some((e) => e.id === o.emoji_id) : o.emoji_name, `prompts.${i}.options.${n}.emoji`, 'Emoji fehlt'); }); });
      W.onboarding = { guild_id: G.id, enabled: k.enabled, mode: k.mode, default_channel_ids: k.default_channel_ids, prompts: k.prompts.map((p) => ({ ...p, options: p.options.map(({ emoji_id, emoji_name, emoji_animated, ...o }) => ({ ...o, emoji: { id: emoji_id, name: emoji_name, animated: emoji_animated } })) })) };
      return W.onboarding;
    }],
    // mit after kommen die ältesten danach, die Liste beginnt trotzdem mit der neuesten
    ['GET', '/channels/:c/messages', (p, _, __, q) => {
      muss(kanal(p.c) || W.nachrichten[p.c], 'id', 'gibt es nicht', 10003);
      const zahl = Number(q.get('limit') || 50); muss(zahl >= 1 && zahl <= 100, 'limit', '1 bis 100');
      const l = [...(W.nachrichten[p.c] || [])].sort((x, y) => (BigInt(x.id) > BigInt(y.id) ? -1 : 1));
      return q.get('after') ? l.filter((m) => BigInt(m.id) > BigInt(q.get('after'))).slice(-zahl) : l.slice(0, zahl);
    }],
    ['GET', '/channels/:c/messages/:m', (p) => { const n = (W.nachrichten[p.c] || []).find((m) => m.id === p.m); muss(n, 'id', 'gibt es nicht', 10008); return n; }],
    ['POST', '/channels/:c/messages', (p, k, form) => { muss([0, 5].includes((kanal(p.c) || {}).type), 'id', 'kein Textkanal'); pruefText(k, ''); if (k.attachments) muss(form && k.attachments.every((a) => form.get(`files[${a.id}]`) && form.get(`files[${a.id}]`).size < 10 * 1048576), 'attachments', 'Datei fehlt'); if (k.nonce) muss(istText(k.nonce, 1, 25), 'nonce', 'höchstens 25 Zeichen'); const schon = k.enforce_nonce && (W.nachrichten[p.c] || []).find((m) => m.nonce === k.nonce); return schon || nachricht(p.c, k, { nonce: k.nonce, ...dateien(k, form) }); }],
    ['PATCH', '/channels/:c/messages/:m', (p, k, form) => { pruefText({ components: [], ...k }, ''); const n = (W.nachrichten[p.c] || []).find((m) => m.id === p.m); muss(n, 'id', 'gibt es nicht', 10008); muss(n.author.id === BOT, 'id', 'fremde Nachricht', 50005); return Object.assign(n, k, dateien(k, form), { geaendert: (n.geaendert || 0) + 1 }); }],
    ['PUT', '/channels/:c/messages/:m/reactions/:e/@me', (p) => { const n = (W.nachrichten[p.c] || []).find((m) => m.id === p.m); muss(n, 'id', 'gibt es nicht', 10008); muss(/^\p{Emoji}/u.test(p.e), 'emoji', 'Unknown Emoji', 10014); n.reactions.push({ emoji: { name: p.e }, count: 1, me: true }); return null; }],
    ['DELETE', '/channels/:c/messages/:m', (p) => { const n = (W.nachrichten[p.c] || []).find((m) => m.id === p.m); muss(n, 'id', 'gibt es nicht', 10008); muss([6, 7].includes(n.type), 'id', 'Nur Hinweise dürfen weg'); W.nachrichten[p.c] = W.nachrichten[p.c].filter((m) => m !== n); return null; }],
    ['PUT', '/channels/:c/messages/pins/:m', (p) => { const n = W.nachrichten[p.c].find((m) => m.id === p.m); n.pinned = true; nachricht(p.c, { content: '' }, { type: 6 }); return null; }],
    ['POST', '/channels/:c/messages/:m/crosspost', (p) => { muss(kanal(p.c).type === 5, 'id', 'kein Ankündigungskanal'); return W.nachrichten[p.c].find((m) => m.id === p.m); }],
    ['GET', '/guilds/:g/threads/active', () => ({ threads: W.faeden })],
    ['GET', '/channels/:c/threads/archived/public', () => ({ threads: [], has_more: false })],
    ['POST', '/channels/:c/threads', (p, k) => {
      const c = kanal(p.c); muss(c && c.type === 15, 'id', 'kein Forum'); muss(istText(k.name, 1, 100), 'name', 'ungültig'); muss([60, 1440, 4320, 10080].includes(k.auto_archive_duration), 'auto_archive_duration', 'ungültig');
      muss((k.applied_tags || []).length <= 5 && (k.applied_tags || []).every((t) => c.available_tags.some((x) => x.id === t)), 'applied_tags', 'gibt es nicht'); if (c.flags & 16) muss(k.applied_tags.length, 'applied_tags', 'Schild fehlt', 40067);
      pruefText(k.message, 'message.'); const n = nachricht('faden', k.message); const f = { id: n.id, parent_id: p.c, name: k.name, owner_id: BOT, flags: 0, applied_tags: k.applied_tags }; W.nachrichten[f.id] = [n]; W.faeden.push(f); return f;
    }],
    ['GET', '/guilds/:g/scheduled-events', () => W.events],
    ['POST', '/guilds/:g/scheduled-events', (_, k) => { muss(k.entity_type === 3 && istText(k.entity_metadata.location, 1, 100) && k.scheduled_end_time, 'entity_metadata', 'ungültig'); muss(new Date(k.scheduled_start_time) > Date.now() && new Date(k.scheduled_end_time) > new Date(k.scheduled_start_time), 'scheduled_start_time', 'liegt in der Vergangenheit'); muss(istText(k.name, 1, 100) && istText(k.description, 1, 1000) && k.privacy_level === 2, 'name', 'ungültig'); muss(bildGroesse(k.image), 'image', 'kein Bild'); const e = { id: neueId(), ...k, image: 'x' }; W.events.push(e); return e; }]
  ].map(([art, weg, tu]) => { const namen = []; return { art, tu, namen, muster: new RegExp('^' + weg.replace(/:(\w+)/g, (_, n) => { namen.push(n); return '([^/]+)'; }) + '$') }; });

  return http.createServer(async (req, res) => {
    const teile = [];
    for await (const t of req) teile.push(t);
    const antwort = (status, j, kopf) => { res.writeHead(status, { 'Content-Type': 'application/json', ...kopf }); res.end(j == null ? undefined : JSON.stringify(j)); };
    if (req.headers.authorization !== 'Bot probe') return antwort(401, { message: '401: Unauthorized', code: 0 });
    W.anfragen++;
    // ab und zu bremsen, wie das echte Discord
    if (W.anfragen % 23 === 0) return antwort(429, { message: 'You are being rate limited.', retry_after: 0.03, global: false });
    const [roherWeg, frage] = req.url.split('?');
    const weg = decodeURI(roherWeg).replace('/api/v10', '');
    const r = wege.find((x) => x.art === req.method && x.muster.test(weg));
    if (!r) return antwort(404, { message: `404: ${req.method} ${weg}`, code: 0 });
    const p = Object.fromEntries(r.muster.exec(weg).slice(1).map((v, i) => [r.namen[i], v]));
    try {
      const roh = Buffer.concat(teile);
      let form = null;
      let k = null;
      if (/multipart/.test(req.headers['content-type'] || '')) { form = await new Response(roh, { headers: { 'content-type': req.headers['content-type'] } }).formData(); if (form.get('payload_json')) k = JSON.parse(form.get('payload_json')); } else if (roh.length) k = JSON.parse(roh);
      if (p.g && p.g !== G.id) throw new Falsch('id', 'Unbekannter Server', 10004);
      const j = await r.tu(p, k, form, new URLSearchParams(frage));
      if (req.method !== 'GET') W.schreibt++;
      antwort(j == null ? 204 : 200, j, W.anfragen % 7 === 0 ? { 'X-RateLimit-Remaining': '0', 'X-RateLimit-Reset-After': '0.02' } : {});
    } catch (e) {
      if (!(e instanceof Falsch)) console.error('Probe selbst kaputt:', e);
      const errors = {};
      let z = errors;
      String(e.feld || 'x').split('.').forEach((t) => { z = z[t] = {}; });
      z._errors = [{ code: 'X', message: e.message }];
      antwort(e.code === 50013 ? 403 : e.code >= 10003 && e.code <= 10014 ? 404 : 400, { message: 'Invalid Form Body', code: e.code || 50035, errors });
    }
  });
}

async function mit(W, tu) {
  const srv = discord(W);
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const lauf = (...a) => new Promise((ok) => {
    const k = spawn(process.execPath, [path.join(__dirname, 'server.js'), ...a], { env: { ...process.env, DISCORD_API: `http://127.0.0.1:${srv.address().port}/api/v10`, DISCORD_BOT_TOKEN: 'probe' } });
    let t = '';
    k.stdout.on('data', (d) => { t += d; });
    k.stderr.on('data', (d) => { t += d; });
    k.on('close', (code) => ok({ code, t }));
  });
  try { return await tu(lauf); } finally { srv.close(); }
}

const fehler = [];
// Die Fälle laufen gleichzeitig, jeder sammelt seine Ausgabe
function bericht(titel) {
  const zeilen = [titel];
  const pruef = (ok, was, mehr) => { zeilen.push(`${ok ? '  gut ' : '  FEHLER '} ${was}`); if (!ok) { fehler.push(was); if (mehr) zeilen.push(String(mehr).split('\n').slice(-25).join('\n')); } };
  return { pruef, raus: () => console.log(zeilen.join('\n')) };
}

module.exports = { BOT, CHEFIN, neueId, frisch, discord, bericht, fehler };

if (require.main === module) (async () => {
  const jeder = PLAN.kanaele.flatMap((k) => [...(k.ohneBereich ? [] : [k]), ...k.kinder]);
  {
    const { pruef, raus } = bericht('Plan');
    const da = fs.readdirSync(path.join(__dirname, 'bilder', 'emoji')).map((f) => f.slice(0, -4));
    const benutzt = [...JSON.stringify([PLAN.nachrichten, PLAN.beitraege]).matchAll(/\{:(\w+):\}/g), ...JSON.stringify(PLAN.aufnahme).matchAll(/":(\w+):"/g)].map((m) => m[1]);
    pruef(benutzt.every((n) => da.includes(n)), `Alle ${new Set(benutzt).size} Emojis aus den Texten gibt es`, benutzt.filter((n) => !da.includes(n)).join(', '));
    // Zwei Sprachen: zu jedem deutschen Kanal gibt es einen englischen, der genauso funktioniert
    const von = (s) => PLAN.kanaele.filter((k) => (k.sprache || null) === s && !k.team).flatMap((k) => k.kinder);
    const kanal = (key) => jeder.find((k) => k.key === key);
    pruef(JSON.stringify(Object.keys(PLAN.paare)) === JSON.stringify(von('de').map((k) => k.key)) && JSON.stringify(Object.values(PLAN.paare)) === JSON.stringify(von('en').map((k) => k.key)), `Alle ${von('de').length} deutschen Kanäle haben ein englisches Gegenstück und umgekehrt`, JSON.stringify(PLAN.paare));
    const bau = (k) => JSON.stringify([k.art, !!k.nurLesen, !!k.reagieren, k.pause || 0, !!k.schildPflicht, k.reaktion || '', [...k.name][0], (k.schilder || []).map((x) => [x[1], !!x[2]])]);
    const texte = (key) => JSON.stringify([(PLAN.nachrichten[key] || []).map((n) => [!!n.bild, !!n.pin, !!n.veroeffentlichen, !!n.knoepfe]), key in PLAN.beitraege]);
    const schief = Object.entries(PLAN.paare).filter(([d, e]) => bau(kanal(d)) !== bau(kanal(e)) || texte(d) !== texte(e)).map((x) => x.join(' ≠ '));
    pruef(!schief.length, 'Beide Seiten gleich gebaut: Art, Rechte, Schilder, Nachrichten', schief.join(', '));
    // Verweise bleiben in der eigenen Sprache (nur die Begrüßung zeigt einmal auf die andere)
    const falsch = [];
    for (const [s, andere] of [['de', 'en'], ['en', 'de']]) for (const k of von(s)) {
      const l = [k.thema, ...(PLAN.nachrichten[k.key] || []).map((n) => n.text), ...(PLAN.beitraege[k.key] ? [PLAN.beitraege[k.key].titel, PLAN.beitraege[k.key].text] : []), ...(k.schilder || []).map((x) => x[0])];
      for (const z of l.join('\n').split('\n').filter((x) => !/^(🇬🇧|🇩🇪) /u.test(x))) {
        for (const [, x] of z.matchAll(/\{#([\w-]+)\}/g)) if (von(andere).some((o) => o.key === x)) falsch.push(`${k.key} → ${x}`);
        if (s === 'en' && /[äöüß„]|\b(?:und|oder|nicht|dein|deine|mit|für|wird|ist)\b/i.test(z)) falsch.push(`${k.key}: ${z}`);
      }
    }
    pruef(!falsch.length, 'Englische Texte sind englisch, Verweise bleiben in der eigenen Sprache', falsch.join('\n'));
    const f1 = PLAN.aufnahme[0];
    pruef(f1.pflicht && !f1.eine && f1.antworten.map((a) => a.sprache).join() === 'de,en', 'Die erste Frage beim Beitreten ist die Sprache, Pflicht, beide gehen auch');
    // Harmloses darf der Wortfilter nicht treffen, Grobes muss er treffen: mit der Liste, wie sie heute im Spiel steht, und
    // mit vier Wörtern dazu, die früher auch mitten im Wort zählten
    const js = spielListe();
    const frueher = js.replace('const SCHIMPF_VOLL = [', "const SCHIMPF_VOLL = ['niger', 'niga', 'niqa', 'fagot', ");
    const harmlos = ['ich habe weniger Gold', 'einiger Zeit', 'Nutella', 'Fagott', 'Fukushima', 'Sechs Leute', 'Mongolei', 'Titanenkönig', 'Muscheln', 'Hurrikan', 'Penne', 'Ich brauche Gold für den Schmied', 'mein Konto geht nicht', 'Stufe 80, 150000 Gold', 'Version 16.68', 'um 18:30 Uhr', '2027-01-15', 'Klasse und Stufe: Ninja 45',
      'Tischlampe', 'Schreibtischlampe', 'Fischlampe', 'Froschlampe', 'Schlammpeitzger gefangen', 'Honiggarten', 'Honiggericht', 'Königgericht', 'alleiniger Boss', 'sonniger Tag', 'Nigeria', 'fiktiv', 'Fikus', 'Gratifikation', 'Spastik', 'Mongolisch', 'Bastardschwert', 'Waschlampe', 'Drecksauto', 'Drecksaufgabe', 'Spaßturnier', 'Fukuoka', 'Nazim und Nazire', 'Nazik', 'Nigar', 'Hürrem', 'Hurrem', 'Ebu Hureyre', 'Fikret',
      'minigame', 'shenanigans', 'snigger', 'sniggered', 'mongoose', 'my account', 'I lost my account and my gold', 'fickle', 'trafficking', 'traffic king', 'whittler', 'niqab', 'Scunthorpe', 'nutter', 'flame retardant', 'bastard sword', 'document', 'discount', 'assassin', 'class', 'grape', 'Is there anything to buy for real money?', 'the fastest route', 'cockpit', 'Dickens'];
    const grob = ['du Hurensohn', 'huuurensohn', 'du Hure', 'Hurenbock', 'du Drecksau', 'Dreckssau', 'Arschlöcher', 'Schlampe', 'du Schlampe', 'Drecksschlampe', 'fick dich', 'fik dich', 'ffick dich', 'Kinderficker', 'Spasti', 'Nutte', 'nigger', 'nigga', 'niga', 'Drecksnigger', 'faggot', 'fagot', 'Nazi', 'Nazis', 'Nazischwein', 'Hitler', 'du Bastard', 'cunt', 'fuck you', 'asshole', 'retard', 'kys', 'kill yourself',
      'verkaufe Gold per PayPal', 'PayPal gegen Account', 'selling gold, paypal only', 'ruf an 0151 23456789', '+49 170 1234567', 'free nitro here', 'komm auf discord.gg/abc'];
    for (const [was, liste] of [['heutige Liste', js], ['frühere Liste', frueher]]) {
      const regeln = PLAN.schutz.filter((r) => r.art === 'woerter').map((r) => ({ erlaubt: (r.erlaubt || []).map(stichwort), alle: [...(r.ausSpiel ? spielMuster(liste) : []), ...(r.muster || [])].map(muster).concat((r.woerter || []).map(stichwort)) }));
      const trifft = (x) => regeln.some((r) => { const rest = r.erlaubt.reduce((y, e) => y.replace(e, ' '), x); return r.alle.some((m) => { m.lastIndex = 0; return m.test(rest); }); });
      pruef(!harmlos.some(trifft), `Wortfilter lässt ${harmlos.length} harmlose Beispiele durch (${was})`, harmlos.filter(trifft).join(' | '));
      pruef(grob.every(trifft), `Wortfilter stoppt ${grob.length} grobe Beispiele (${was})`, grob.filter((x) => !trifft(x)).join(' | '));
    }
    raus();
  }
  const frischer = async (sprache) => {
    const { pruef, raus } = bericht(`Frischer Server (${sprache})`);
    const W = frisch(sprache);
    await mit(W, async (lauf) => {
      const vor = W.schreibt;
      const z = await lauf('bauen', '--nur-zeigen');
      pruef(z.code === 0 && W.schreibt === vor, 'Nur zeigen ändert nichts', z.t);
      const a = await lauf('bauen');
      pruef(a.code === 0 && /0 ausgelassen|Fertig: \d+ neu, \d+ angepasst\./.test(a.t), 'Aufbau ohne Fehler', a.t);
      pruef(W.kanaele.length === jeder.length, `${W.kanaele.length} Kanäle und Bereiche, keiner doppelt oder übrig`, W.kanaele.map((c) => c.name).join(', '));
      pruef(jeder.every((k) => W.kanaele.some((c) => c.name === k.name)), 'Alle Namen wie im Plan', W.kanaele.map((c) => c.name).join(', '));
      const neu = W.kanaele.find((c) => c.name.includes('neu-dabei'));
      pruef(neu && neu.parent_id === null && W.guild.system_channel_id === neu.id && !(W.guild.system_channel_flags & 1) && W.onboarding.default_channel_ids[0] === neu.id, '„neu-dabei“ steht ganz oben, für alle, und Discord meldet Neue dort', JSON.stringify(neu));
      pruef(W.rollen.length === PLAN.rollen.length + 2, `${W.rollen.length - 2} Rollen`);
      const reihe = () => W.rollen.filter((r) => r.position && !r.managed).sort((x, y) => (ueber(x, y) ? -1 : 1)).map((r) => r.name).join(', ');
      const sollReihe = PLAN.rollen.map((r) => r.name).join(', ');
      pruef(reihe() === sollReihe, 'Rollen in der richtigen Reihenfolge', reihe());
      const alle = BigInt(W.rollen.find((r) => r.id === W.guild.id).permissions);
      pruef(['ADMINISTRATOR', 'MENTION_EVERYONE', 'MANAGE_MESSAGES', 'CREATE_PRIVATE_THREADS', 'MANAGE_CHANNELS', 'KICK_MEMBERS'].every((r) => !(alle & (1n << BigInt(RECHTE[r])))), 'Mitglieder haben keine Team-Rechte');
      const zu = (n, r) => { const c = W.kanaele.find((x) => (x.type === 4) === (n === 'team') && schluessel(x.name) === n); const o = c.permission_overwrites.find((x) => x.id === W.guild.id); return !!o && !!(BigInt(o.deny) & (1n << BigInt(RECHTE[r]))); };
      pruef(['neu-dabei-new-here', 'willkommen', 'regeln', 'neuigkeiten', 'erste-schritte', 'welcome', 'rules', 'news', 'first-steps'].every((n) => zu(n, 'SEND_MESSAGES') && zu(n, 'SEND_MESSAGES_IN_THREADS')), 'In den Lesekanälen schreibt nur die Leitung');
      pruef(['team-chat', 'team-protokoll', 'team'].every((n) => zu(n, 'VIEW_CHANNEL')), 'Teamkanäle sind für alle anderen unsichtbar');
      pruef(W.mitglieder[CHEFIN].length === 2, 'Wem der Server gehört, der hat die Rollen Spielleitung und Moderation');
      pruef(W.schutz.length === PLAN.schutz.length, `${W.schutz.length} Schutzregeln`);
      const O = W.onboarding;
      pruef(O.enabled && O.prompts.length === PLAN.aufnahme.length, `${O.prompts.length} Fragen beim Beitreten`);
      // Wer sieht was? Verglichen werden die Namen der Kanäle, wie sie nach der Antwort in der Liste stehen
      const namen = (ids) => ids.map((id) => W.kanaele.find((c) => c.id === id).name).sort().join(', ');
      const plan = (s) => PLAN.kanaele.filter((k) => !k.team && (k.sprache || null) === s).flatMap((k) => k.kinder.map((x) => x.name)).sort().join(', ');
      const S1 = O.prompts[0] || { options: [] };
      pruef(S1.title === 'Sprache · Language' && S1.required && !S1.single_select && S1.in_onboarding, 'Zuerst die Sprache: Pflicht, vor dem Beitritt, beide Antworten möglich');
      pruef(namen(O.default_channel_ids) === plan(null), `Für alle: ${O.default_channel_ids.length} gemeinsame Kanäle`, namen(O.default_channel_ids));
      ['de', 'en'].forEach((s, i) => {
        const a = S1.options[i] || { title: PLAN.aufnahme[0].antworten[i].titel, channel_ids: [], role_ids: [] };
        pruef(namen(a.channel_ids) === plan(s) && a.role_ids.length === 1 && a.role_ids[0] === W.rollen.find((r) => r.name === a.title).id, `„${a.title}“ schaltet genau die ${a.channel_ids.length} ${s === 'de' ? 'deutschen' : 'englischen'} Kanäle frei und gibt die Rolle`, namen(a.channel_ids));
        const sieht = [...new Set([...O.default_channel_ids, ...a.channel_ids])].map((id) => W.kanaele.find((c) => c.id === id));
        const schreibt = sieht.filter((c) => [0, 5, 15].includes(c.type) && !c.permission_overwrites.some((x) => x.id === W.guild.id && BigInt(x.deny) & (1n << BigInt(RECHTE.SEND_MESSAGES))));
        pruef(sieht.length >= 7 && schreibt.length >= 5, `Auch mit einer Sprache allein genug Kanäle: ${sieht.length}, davon ${schreibt.length} Textkanäle zum Schreiben`);
      });
      pruef(O.prompts.slice(1).every((p) => p.options.every((o) => !o.channel_ids.length)), 'Die anderen Fragen schalten keine Kanäle der falschen Sprache frei');
      pruef(W.kanaele.every((c) => c.permission_overwrites.every((x) => x.id !== W.guild.id || !(BigInt(x.deny) & (1n << BigInt(RECHTE.VIEW_CHANNEL))) || /team/i.test(c.name))), 'Außer den Teamkanälen ist nichts gesperrt, jeder kann später umschalten');
      pruef(W.faeden.length === Object.keys(PLAN.beitraege).length && W.faeden.every((f) => f.flags === 2 && f.locked), 'Startbeiträge in allen Foren angeheftet');
      pruef(!Object.values(W.nachrichten).flat().some((m) => m.type === 6), 'Keine „hat angeheftet“-Hinweise übrig');
      pruef(W.emojis.length > 20 && W.sticker.length === 5 && W.klaenge.length === 8, `${W.emojis.length} Emojis, ${W.sticker.length} Sticker, ${W.klaenge.length} Klänge`);
      pruef(W.events.length >= PLAN.events.doppelEp.anzahl, `${W.events.length} Events`);
      const eins = W.schreibt;
      const b = await lauf('bauen');
      pruef(b.code === 0 && W.schreibt === eins, 'Zweiter Lauf ändert nichts', b.t);
      if (sprache === 'de') {
        // eine Rolle gelöscht: Die neue landet ganz unten. Sortieren darf der Bot erst, wenn seine Rolle oben steht
        const ohneHelfer = () => { W.rollen = W.rollen.filter((r) => !r.name.startsWith('Helfer')); };
        ohneHelfer();
        const h = await lauf('bauen');
        pruef(h.code === 0 && /ausgelassen: Rollen sortieren/.test(h.t) && reihe() !== sollReihe, 'Darf der Bot nicht sortieren, fehlt nur das', h.t);
        // zieht jemand die Rolle des Bots nach oben, zählt Discord alle Plätze neu durch
        W.rollen.filter((r) => r.position).sort((x, y) => x.managed - y.managed || (ueber(x, y) ? 1 : -1)).forEach((r, i) => { r.position = i + 1; });
        const o = await lauf('bauen');
        pruef(o.code === 0 && !/ausgelassen/.test(o.t) && reihe() === sollReihe, 'Steht die Rolle des Bots oben, stimmt die Reihenfolge wieder', o.t);
        // von Hand verändert: eigener Kanal, anderer Text, andere Farbe, gelöschte Rolle, verdrehte Reihenfolge
        W.kanaele.push({ id: neueId(), type: 0, name: 'rezepte', position: 99, parent_id: null, permission_overwrites: [], topic: null });
        W.kanaele.find((c) => c.name.includes('plauderecke')).topic = 'Quatsch';
        W.rollen.find((r) => r.name.startsWith('Magier')).colors = { primary_color: 1 };
        W.nachrichten[W.kanaele.find((c) => c.name.includes('regeln')).id].find((m) => m.content.startsWith('# Regeln')).content = '# Regeln\nkeine';
        ohneHelfer();
        W.onboarding.prompts[0].options[1].channel_ids.pop();
        const [x, y] = ['ideen', 'fehler-melden'].map((n) => W.kanaele.find((c) => c.name.includes(n)));
        [x.position, y.position] = [y.position, x.position];
        const c = await lauf('bauen');
        pruef(c.code === 0 && W.kanaele.some((k) => k.name === 'rezepte') && /bleibt stehen: rezepte/.test(c.t), 'Eigener Kanal bleibt stehen', c.t);
        pruef(W.kanaele.find((k) => k.name.includes('plauderecke')).topic.startsWith('Einfach') && W.rollen.some((r) => r.name.startsWith('Helfer')) && W.onboarding.prompts[0].options[1].channel_ids.length === Object.keys(PLAN.paare).length && W.nachrichten[W.kanaele.find((k) => k.name.includes('regeln')).id].some((m) => m.content.includes('Sei freundlich')), 'Abweichungen ausgebessert', c.t);
        const vier = W.schreibt;
        const d = await lauf('bauen');
        pruef(W.schreibt === vier, 'Danach wieder alles ruhig', d.t);
        const i = process.argv.indexOf('--stand');
        W.kanaele = W.kanaele.filter((k) => k.name !== 'rezepte');
        if (i > 0) fs.writeFileSync(process.argv[i + 1], JSON.stringify(W));
        // Neuigkeiten: beide Sprachen, jede ruft ihre eigene Rolle
        const datei = (n, x) => { const d = path.join(require('os').tmpdir(), `${n}-${process.pid}.md`); fs.writeFileSync(d, x); return d; };
        const de = datei('neu', '# Version 0.0\nNur eine Probe.');
        const en = datei('new', '# Version 0.0 is here\nJust a test.');
        const zwei = datei('neu2', '# Version 0.1\nNoch eine Probe.');
        const post = (n) => W.nachrichten[W.kanaele.find((c) => c.name.endsWith('・' + n)).id];
        const rolle = (key) => W.rollen.find((r) => r.name === PLAN.rollen.find((x) => x.key === key).name).id;
        const bild = path.join(__dirname, 'bilder', 'neuigkeiten.jpg');
        const n1 = await lauf('neuigkeit', de, '--en', en, '--bild', bild, '--rufen');
        const [d0, e0] = [post('neuigkeiten')[0], post('news')[0]];
        pruef(n1.code === 0 && d0.content.includes(`<@&${rolle('r-neu')}>`) && d0.gerufen.join() === rolle('r-neu') && e0.content.includes(`<@&${rolle('r-neu-en')}>`) && e0.gerufen.join() === rolle('r-neu-en') && d0.components[0].components[0].label === 'Jetzt spielen' && e0.components[0].components[0].label === 'Play now' && e0.attachments.length === 1, 'Neuigkeit kommt in beide Kanäle und ruft je die passende Rolle', n1.t);
        const n2 = await lauf('neuigkeit', de, '--en', en);
        pruef(n2.code === 1 && /steht schon dort/.test(n2.t), 'Dieselbe Neuigkeit kommt nicht zweimal', n2.t);
        const wieViele = post('news').length;
        const n3 = await lauf('neuigkeit', zwei);
        pruef(n3.code === 0 && /Nur auf Deutsch/.test(n3.t) && post('news').length === wieViele && !post('neuigkeiten')[0].gerufen.length, 'Ohne --en nur auf Deutsch, mit Hinweis', n3.t);
        const vorher = post('neuigkeiten').length;
        const n4 = await lauf('neuigkeit', zwei, '--en', datei('new2', '# Version 0.1 is here\nAnother test.'));
        pruef(n4.code === 0 && /Deutsch: steht schon dort/.test(n4.t) && post('news').length === wieViele + 1 && post('neuigkeiten').length === vorher, 'Fehlt nur die englische, kommt nur sie dazu', n4.t);
        for (const n of ['neu', 'new', 'neu2', 'new2']) fs.unlinkSync(path.join(require('os').tmpdir(), `${n}-${process.pid}.md`));
        const e = await lauf('einladen');
        pruef(/client_id=\d+&scope=bot&permissions=8/.test(e.t), 'Einladungslink für den Bot', e.t);
      }
    });
    raus();
  };
  const ohneRechte = async () => {
    const { pruef, raus } = bericht('Bot ohne Rechte');
    const W = frisch('de');
    W.admin = false;
    await mit(W, async (lauf) => { const a = await lauf('bauen'); pruef(a.code === 1 && /Administrator/.test(a.t) && W.schreibt === 0, 'Verständliche Meldung, nichts verändert', a.t); });
    raus();
  };
  await Promise.all([frischer('de'), frischer('en'), ohneRechte()]);
  console.log(fehler.length ? `\n${fehler.length} Fehler` : '\nAlles gut.');
  process.exit(fehler.length ? 1 : 0);
})();
