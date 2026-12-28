#!/usr/bin/env node
'use strict';
// Probe für tools/discord/server.js: stellt Discord auf dem eigenen Rechner nach (mit den Grenzen aus der Doku) und baut
// den Server dort auf. Geprüft wird: Anlegen auf einem frischen deutschen und einem englischen Server, zweiter Lauf ohne
// Änderung, eigene Kanäle bleiben stehen, Abweichungen werden ausgebessert, fehlende Rechte werden erklärt.
//
//   node tools/discord/probe.js                  alle Prüfungen
//   node tools/discord/probe.js --stand x.json   dazu den fertigen Server als Datei (für das Vorschaubild)
const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const { PLAN, RECHTE, schluessel, spielMuster } = require('./server.js');

const BOT = '900000000000000001';
const CHEFIN = '900000000000000002';
let zaehler = 1000000000000000000n;
const neueId = () => (zaehler += 4194304n).toString();

class Falsch extends Error { constructor(feld, was, code) { super(was); this.feld = feld; this.code = code || 50035; } }
const muss = (ok, feld, was, code) => { if (!ok) throw new Falsch(feld, was, code); };
const istText = (t, a, b) => typeof t === 'string' && [...t].length >= a && [...t].length <= b;
const istBits = (t) => /^\d+$/.test(String(t)) && BigInt(t) < 1n << 53n;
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
    for (const p of m.regex_patterns || []) new RegExp(p.replace(/^\(\?i\)/, ''), 'iu');
    if (m.mention_total_limit != null) muss(art === 5 && m.mention_total_limit > 0 && m.mention_total_limit <= 50, 'mention_total_limit', 'ungültig');
    muss((r.exempt_roles || []).length <= 20 && (r.exempt_roles || []).every(rolle), 'exempt_roles', 'ungültig');
    for (const a of r.actions) {
      if (a.type === 1) { muss(art !== 6, 'actions', 'bei Profilen nicht möglich'); muss(istText((a.metadata || {}).custom_message || '', 0, 150), 'custom_message', 'höchstens 150'); }
      if (a.type === 2) muss(kanal(a.metadata.channel_id), 'channel_id', 'Kanal gibt es nicht');
      if (a.type === 3) muss([1, 5].includes(art) && a.metadata.duration_seconds <= 2419200, 'duration_seconds', 'ungültig');
      if (a.type === 4) muss(art === 6, 'actions', 'nur bei Profilen');
    }
  };
  const nachricht = (kanalId, m, mehr) => { const n = { id: neueId(), type: 0, channel_id: kanalId, author: { id: BOT }, content: m.content, components: m.components || [], attachments: m.attachments || [], pinned: false, ...mehr }; (W.nachrichten[kanalId] = W.nachrichten[kanalId] || []).unshift(n); return n; };

  const wege = [
    ['GET', '/applications/@me', () => ({ id: BOT, name: 'Seelenstein' })],
    ['GET', '/users/@me', () => W.ich],
    ['PATCH', '/users/@me', (_, k) => { muss(!k.avatar || bildGroesse(k.avatar), 'avatar', 'kein Bild'); W.ich.avatar = 'x'; return W.ich; }],
    ['GET', '/users/@me/guilds', () => [{ id: G.id, name: G.name, permissions: W.admin ? '2251799813685247' : '2048' }]],
    ['GET', '/guilds/:g', () => G],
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
    ['POST', '/guilds/:g/channels', (_, k) => { const c = { id: neueId(), permission_overwrites: [], topic: null, position: W.kanaele.length, ...pruefKanal(k, null) }; muss(W.kanaele.length < 500, 'name', 'voll'); W.kanaele.push(c); return c; }],
    ['PATCH', '/guilds/:g/channels', (_, l) => { muss(l.filter((x) => 'parent_id' in x).length <= 1, 'parent_id', 'nur ein Kanal je Anfrage'); l.forEach((x) => { muss(kanal(x.id), 'id', 'gibt es nicht'); kanal(x.id).position = x.position; }); return null; }],
    ['PATCH', '/channels/:c', (p, k) => {
      const f = W.faeden.find((t) => t.id === p.c);
      if (f) { if (k.flags === 2) muss(!W.faeden.some((t) => t !== f && t.parent_id === f.parent_id && t.flags & 2), 'flags', 'nur ein angehefteter Beitrag je Forum'); return Object.assign(f, k); }
      const c = kanal(p.c); muss(c, 'id', 'gibt es nicht', 10003);
      return Object.assign(c, pruefKanal(k, c));
    }],
    ['GET', '/guilds/:g/roles', () => W.rollen],
    ['POST', '/guilds/:g/roles', (_, k) => { muss(istText(k.name, 1, 100) && istBits(k.permissions), 'name', 'ungültig'); muss(k.colors.primary_color >= 0 && k.colors.primary_color <= 0xffffff, 'colors', 'ungültig'); W.rollen.forEach((r) => { if (r.position >= 1) r.position++; }); const r = { id: neueId(), managed: false, position: 1, ...k }; W.rollen.push(r); return r; }],
    ['PATCH', '/guilds/:g/roles', (_, l) => { const bot = W.rollen.find((r) => r.managed); l.forEach((x) => { muss(rolle(x.id).position < bot.position, 'id', 'Missing Permissions', 50013); }); l.forEach((x) => { rolle(x.id).position = x.position; }); bot.position = Math.max(...W.rollen.filter((r) => r !== bot).map((r) => r.position)) + 1; return W.rollen; }],
    ['PATCH', '/guilds/:g/roles/:r', (p, k) => { const r = rolle(p.r); muss(r && !r.managed, 'id', 'geht nicht', 50013); muss(!k.permissions || istBits(k.permissions), 'permissions', 'ungültig'); return Object.assign(r, k); }],
    ['GET', '/guilds/:g/members/:u', (p) => { muss(W.mitglieder[p.u], 'id', 'gibt es nicht', 10007); return { user: { id: p.u }, roles: W.mitglieder[p.u] }; }],
    ['PUT', '/guilds/:g/members/:u/roles/:r', (p) => { muss(rolle(p.r), 'id', 'gibt es nicht'); W.mitglieder[p.u].push(p.r); return null; }],
    ['GET', '/guilds/:g/emojis', () => W.emojis],
    ['POST', '/guilds/:g/emojis', (_, k) => { const b = bildGroesse(k.image); muss(/^\w{2,32}$/.test(k.name), 'name', 'ungültig'); muss(b && b.b.length <= 262144, 'image', 'höchstens 256 KB'); muss(b.b.readUInt32BE(16) === 128 && b.b.readUInt32BE(20) === 128, 'image', 'nicht 128 × 128'); muss(W.emojis.length < 50, 'name', 'voll', 30008); const e = { id: neueId(), name: k.name }; W.emojis.push(e); return e; }],
    ['GET', '/guilds/:g/stickers', () => W.sticker],
    ['POST', '/guilds/:g/stickers', async (_, __, form) => { const f = form.get('file'); const b = Buffer.from(await f.arrayBuffer()); muss(istText(form.get('name'), 2, 30), 'name', '2 bis 30 Zeichen'); muss(istText(form.get('description'), 2, 100), 'description', 'ungültig'); muss(istText(form.get('tags'), 1, 200), 'tags', 'ungültig'); muss(b.length <= 512 * 1024 && b.readUInt32BE(16) === 320 && b.readUInt32BE(20) === 320, 'file', 'falsche Größe'); muss(W.sticker.length < 5, 'file', 'voll', 30039); const s = { id: neueId(), name: form.get('name') }; W.sticker.push(s); return s; }],
    ['GET', '/guilds/:g/soundboard-sounds', () => ({ items: W.klaenge })],
    ['POST', '/guilds/:g/soundboard-sounds', (_, k) => { const b = bildGroesse(k.sound); muss(istText(k.name, 2, 32), 'name', 'ungültig'); muss(b && b.b.length <= 512 * 1024 && mp3Sekunden(b.b) <= 5.2, 'sound', 'zu groß oder länger als 5,2 Sekunden'); muss(k.volume >= 0 && k.volume <= 1, 'volume', 'ungültig'); muss(W.klaenge.length < 8, 'name', 'voll', 30045); const s = { sound_id: neueId(), name: k.name }; W.klaenge.push(s); return s; }],
    ['GET', '/guilds/:g/invites', () => W.einladungen],
    ['POST', '/channels/:c/invites', (p, k) => { muss(k.max_age >= 0 && k.max_age <= 604800, 'max_age', 'höchstens 7 Tage'); muss(k.max_uses >= 0 && k.max_uses <= 100, 'max_uses', 'ungültig'); muss((k.role_ids || []).every(rolle), 'role_ids', 'ungültig'); const e = { code: 'Probe' + W.einladungen.length, channel: { id: p.c }, inviter: { id: BOT }, max_age: k.max_age, max_uses: k.max_uses, roles: (k.role_ids || []).map((id) => ({ id })), expires_at: k.max_age ? new Date(Date.now() + k.max_age * 1000).toISOString() : null }; W.einladungen.push(e); return e; }],
    ['GET', '/guilds/:g/auto-moderation/rules', () => W.schutz],
    ['POST', '/guilds/:g/auto-moderation/rules', (_, r) => { const viele = W.schutz.filter((x) => x.trigger_type === r.trigger_type).length; muss(viele < (r.trigger_type === 1 ? 6 : 1), 'trigger_type', 'davon gibt es schon genug'); muss(r.event_type === (r.trigger_type === 6 ? 2 : 1), 'event_type', 'ungültig'); pruefSchutz(r, r.trigger_type); const n = { id: neueId(), ...r }; W.schutz.push(n); return n; }],
    ['PATCH', '/guilds/:g/auto-moderation/rules/:r', (p, r) => { const a = W.schutz.find((x) => x.id === p.r); pruefSchutz({ ...a, ...r }, a.trigger_type); return Object.assign(a, r); }],
    ['GET', '/guilds/:g/onboarding', () => W.onboarding],
    ['PUT', '/guilds/:g/onboarding', (_, k) => {
      muss(hat('COMMUNITY'), 'enabled', 'nur auf Community-Servern');
      const zu = (c) => (c.permission_overwrites.find((o) => o.id === G.id) || { deny: '0' }).deny;
      const kann = (id, recht) => { const c = kanal(id); const alle = BigInt(rolle(G.id).permissions); const b = 1n << BigInt(RECHTE[recht]); return !!(alle & b) && !(BigInt(zu(c)) & b); };
      muss(k.default_channel_ids.every((id) => kanal(id) && kann(id, 'VIEW_CHANNEL')), 'default_channel_ids', 'nicht für alle sichtbar');
      muss(k.default_channel_ids.length >= 7, 'default_channel_ids', 'mindestens 7');
      muss(k.default_channel_ids.filter((id) => [0, 5, 15].includes(kanal(id).type) && kann(id, 'SEND_MESSAGES')).length >= 5, 'default_channel_ids', 'mindestens 5 zum Schreiben');
      k.prompts.forEach((p, i) => { muss(p.id && istText(p.title, 1, 100), `prompts.${i}.title`, 'ungültig'); muss(p.options.length >= 1 && p.options.length <= 50, `prompts.${i}.options`, 'ungültig'); p.options.forEach((o, n) => { muss(o.id && istText(o.title, 1, 50) && istText(o.description || '', 0, 100), `prompts.${i}.options.${n}`, 'ungültig'); muss(o.role_ids.length + o.channel_ids.length > 0, `prompts.${i}.options.${n}`, 'braucht Rolle oder Kanal'); muss(o.role_ids.every(rolle) && o.channel_ids.every(kanal), `prompts.${i}.options.${n}`, 'gibt es nicht'); muss(o.emoji_id ? W.emojis.some((e) => e.id === o.emoji_id) : o.emoji_name, `prompts.${i}.options.${n}.emoji`, 'Emoji fehlt'); }); });
      W.onboarding = { guild_id: G.id, enabled: k.enabled, mode: k.mode, default_channel_ids: k.default_channel_ids, prompts: k.prompts.map((p) => ({ ...p, options: p.options.map(({ emoji_id, emoji_name, emoji_animated, ...o }) => ({ ...o, emoji: { id: emoji_id, name: emoji_name, animated: emoji_animated } })) })) };
      return W.onboarding;
    }],
    ['GET', '/channels/:c/messages', (p) => W.nachrichten[p.c] || []],
    ['GET', '/channels/:c/messages/:m', (p) => { const n = (W.nachrichten[p.c] || []).find((m) => m.id === p.m); muss(n, 'id', 'gibt es nicht', 10008); return n; }],
    ['POST', '/channels/:c/messages', (p, k, form) => { muss([0, 5].includes((kanal(p.c) || {}).type), 'id', 'kein Textkanal'); pruefText(k, ''); if (k.attachments) muss(form && k.attachments.every((a) => form.get(`files[${a.id}]`) && form.get(`files[${a.id}]`).size < 10 * 1048576), 'attachments', 'Datei fehlt'); return nachricht(p.c, k); }],
    ['PATCH', '/channels/:c/messages/:m', (p, k) => { pruefText({ components: [], ...k }, ''); return Object.assign((W.nachrichten[p.c] || []).find((m) => m.id === p.m), k); }],
    ['DELETE', '/channels/:c/messages/:m', (p) => { const n = W.nachrichten[p.c].find((m) => m.id === p.m); muss(n.type === 6, 'id', 'Nur Hinweise dürfen weg'); W.nachrichten[p.c] = W.nachrichten[p.c].filter((m) => m !== n); return null; }],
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
    const weg = decodeURI(req.url.split('?')[0]).replace('/api/v10', '');
    const r = wege.find((x) => x.art === req.method && x.muster.test(weg));
    if (!r) return antwort(404, { message: `404: ${req.method} ${weg}`, code: 0 });
    const p = Object.fromEntries(r.muster.exec(weg).slice(1).map((v, i) => [r.namen[i], v]));
    try {
      const roh = Buffer.concat(teile);
      let form = null;
      let k = null;
      if (/multipart/.test(req.headers['content-type'] || '')) { form = await new Response(roh, { headers: { 'content-type': req.headers['content-type'] } }).formData(); if (form.get('payload_json')) k = JSON.parse(form.get('payload_json')); } else if (roh.length) k = JSON.parse(roh);
      if (p.g && p.g !== G.id) throw new Falsch('id', 'Unbekannter Server', 10004);
      const j = await r.tu(p, k, form);
      if (req.method !== 'GET') W.schreibt++;
      antwort(j == null ? 204 : 200, j, W.anfragen % 7 === 0 ? { 'X-RateLimit-Remaining': '0', 'X-RateLimit-Reset-After': '0.02' } : {});
    } catch (e) {
      if (!(e instanceof Falsch)) console.error('Probe selbst kaputt:', e);
      const errors = {};
      let z = errors;
      String(e.feld || 'x').split('.').forEach((t) => { z = z[t] = {}; });
      z._errors = [{ code: 'X', message: e.message }];
      antwort(e.code === 50013 ? 403 : 400, { message: 'Invalid Form Body', code: e.code || 50035, errors });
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

(async () => {
  const jeder = PLAN.kanaele.flatMap((k) => [k, ...k.kinder]);
  {
    const { pruef, raus } = bericht('Plan');
    const da = fs.readdirSync(path.join(__dirname, 'bilder', 'emoji')).map((f) => f.slice(0, -4));
    const benutzt = [...JSON.stringify([PLAN.nachrichten, PLAN.beitraege]).matchAll(/\{:(\w+):\}/g), ...JSON.stringify(PLAN.aufnahme).matchAll(/":(\w+):"/g)].map((m) => m[1]);
    pruef(benutzt.every((n) => da.includes(n)), `Alle ${new Set(benutzt).size} Emojis aus den Texten gibt es`, benutzt.filter((n) => !da.includes(n)).join(', '));
    // Harmloses darf der Wortfilter nicht treffen, Grobes muss er treffen
    const muster = [...spielMuster(), ...PLAN.schutz.flatMap((r) => r.muster || [])].map((m) => new RegExp(m.replace(/^\(\?i\)/, ''), /^\(\?i\)/.test(m) ? 'iu' : 'u'));
    const trifft = (t) => muster.some((m) => m.test(t));
    const harmlos = ['ich habe weniger Gold', 'einiger Zeit', 'Nutella', 'Fagott', 'Fukushima', 'Sechs Leute', 'Mongolei', 'Titanenkönig', 'Muscheln', 'Hurrikan', 'Penne', 'Ich brauche Gold für den Schmied', 'mein Konto geht nicht', 'Stufe 80, 150000 Gold', 'Version 16.68', 'um 18:30 Uhr', '2027-01-15', 'Klasse und Stufe: Ninja 45'];
    const grob = ['du Hurensohn', 'huuurensohn', 'Arschlöcher', 'Schlampe', 'fick dich', 'Spasti', 'Nutte', 'verkaufe Gold per PayPal', 'PayPal gegen Account', 'ruf an 0151 23456789', '+49 170 1234567'];
    pruef(!harmlos.some(trifft), 'Wortfilter lässt Harmloses durch', harmlos.filter(trifft).join(' | '));
    pruef(grob.every(trifft), 'Wortfilter stoppt Grobes, Verkauf und Telefonnummern', grob.filter((t) => !trifft(t)).join(' | '));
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
      pruef(W.rollen.length === PLAN.rollen.length + 2, `${W.rollen.length - 2} Rollen`);
      const pos = PLAN.rollen.map((r) => W.rollen.find((x) => x.name === r.name).position);
      pruef(pos.every((p, i) => !i || pos[i - 1] > p), 'Rollen in der richtigen Reihenfolge', pos.join(' '));
      const alle = BigInt(W.rollen.find((r) => r.id === W.guild.id).permissions);
      pruef(['ADMINISTRATOR', 'MENTION_EVERYONE', 'MANAGE_MESSAGES', 'CREATE_PRIVATE_THREADS', 'MANAGE_CHANNELS', 'KICK_MEMBERS'].every((r) => !(alle & (1n << BigInt(RECHTE[r])))), 'Mitglieder haben keine Team-Rechte');
      const zu = (n, r) => { const c = W.kanaele.find((x) => (x.type === 4) === (n === 'team') && schluessel(x.name) === n); const o = c.permission_overwrites.find((x) => x.id === W.guild.id); return !!o && !!(BigInt(o.deny) & (1n << BigInt(RECHTE[r]))); };
      pruef(['willkommen', 'regeln', 'neuigkeiten', 'erste-schritte'].every((n) => zu(n, 'SEND_MESSAGES') && zu(n, 'SEND_MESSAGES_IN_THREADS')), 'In den Lesekanälen schreibt nur die Leitung');
      pruef(['team-chat', 'team-protokoll', 'team'].every((n) => zu(n, 'VIEW_CHANNEL')), 'Teamkanäle sind für alle anderen unsichtbar');
      pruef(W.mitglieder[CHEFIN].length === 2, 'Wem der Server gehört, der hat die Rollen Spielleitung und Moderation');
      pruef(W.schutz.length === PLAN.schutz.length, `${W.schutz.length} Schutzregeln`);
      pruef(W.onboarding.enabled && W.onboarding.prompts.length === PLAN.aufnahme.length, 'Fragen beim Beitreten');
      pruef(W.faeden.length === Object.keys(PLAN.beitraege).length && W.faeden.every((f) => f.flags === 2 && f.locked), 'Startbeiträge in allen Foren angeheftet');
      pruef(!Object.values(W.nachrichten).flat().some((m) => m.type === 6), 'Keine „hat angeheftet“-Hinweise übrig');
      pruef(W.emojis.length > 20 && W.sticker.length === 5 && W.klaenge.length === 8, `${W.emojis.length} Emojis, ${W.sticker.length} Sticker, ${W.klaenge.length} Klänge`);
      pruef(W.events.length >= PLAN.events.doppelEp.anzahl, `${W.events.length} Events`);
      const eins = W.schreibt;
      const b = await lauf('bauen');
      pruef(b.code === 0 && W.schreibt === eins, 'Zweiter Lauf ändert nichts', b.t);
      if (sprache === 'de') {
        // von Hand verändert: eigener Kanal, anderer Text, andere Farbe, gelöschte Rolle, verdrehte Reihenfolge
        W.kanaele.push({ id: neueId(), type: 0, name: 'rezepte', position: 99, parent_id: null, permission_overwrites: [], topic: null });
        W.kanaele.find((c) => c.name.includes('plauderecke')).topic = 'Quatsch';
        W.rollen.find((r) => r.name === 'Magier').colors = { primary_color: 1 };
        W.nachrichten[W.kanaele.find((c) => c.name.includes('regeln')).id].find((m) => m.content.startsWith('# Regeln')).content = '# Regeln\nkeine';
        W.rollen = W.rollen.filter((r) => r.name !== 'Helfer');
        const [x, y] = ['ideen', 'fehler-melden'].map((n) => W.kanaele.find((c) => c.name.includes(n)));
        [x.position, y.position] = [y.position, x.position];
        const c = await lauf('bauen');
        pruef(c.code === 0 && W.kanaele.some((k) => k.name === 'rezepte') && /bleibt stehen: rezepte/.test(c.t), 'Eigener Kanal bleibt stehen', c.t);
        pruef(W.kanaele.find((k) => k.name.includes('plauderecke')).topic.startsWith('Einfach') && W.rollen.some((r) => r.name === 'Helfer') && W.nachrichten[W.kanaele.find((k) => k.name.includes('regeln')).id].some((m) => m.content.includes('Sei freundlich')), 'Abweichungen ausgebessert', c.t);
        const vier = W.schreibt;
        const d = await lauf('bauen');
        pruef(W.schreibt === vier, 'Danach wieder alles ruhig', d.t);
        const i = process.argv.indexOf('--stand');
        W.kanaele = W.kanaele.filter((k) => k.name !== 'rezepte');
        if (i > 0) fs.writeFileSync(process.argv[i + 1], JSON.stringify(W));
        const text = path.join(require('os').tmpdir(), `neu-${process.pid}.md`);
        fs.writeFileSync(text, '# Version 0.0\nNur eine Probe.');
        const n1 = await lauf('neuigkeit', text, '--rufen');
        const n2 = await lauf('neuigkeit', text);
        fs.unlinkSync(text);
        pruef(n1.code === 0 && n2.code === 1 && /steht schon dort/.test(n2.t), 'Neuigkeit wird geschrieben, aber nicht doppelt', n1.t + n2.t);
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
