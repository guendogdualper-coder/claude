#!/usr/bin/env node
'use strict';
// Instagram automatisch posten: veröffentlicht den ältesten fälligen Eintrag aus social/instagram/warteschlange.json
// als Reel über die offizielle Schnittstelle (Instagram API mit Instagram-Login, graph.instagram.com). Ablauf laut
// Meta-Doku: Container anlegen (media_type REELS, video_url) → Status abfragen, bis FINISHED → media_publish.
// Instagram holt das Video selbst ab: es liegt im Repo und ist über GitHub Pages öffentlich erreichbar.
// Läuft im Workflow .github/workflows/instagram.yml; Anleitung: docs/instagram/automatisch-posten.md.
//
//   node tools/instagram-posten.js                  ältesten fälligen Post veröffentlichen (höchstens einen je Lauf)
//   node tools/instagram-posten.js --probe          nur prüfen: Konto, Erlaubnis zum Posten, geplante Posts
//   node tools/instagram-posten.js --pruefen        nur die Warteschlange prüfen (ohne Schlüssel, ohne Netz)
//   node tools/instagram-posten.js --token-erneuern Schlüssel um 60 Tage verlängern (neuer Schlüssel → Secret per GH_SECRETS_TOKEN)
//
// Umgebung: INSTAGRAM_TOKEN (Pflicht), GH_SECRETS_TOKEN (optional), IG_MEDIA_BASE (woher Instagram das Video lädt),
// zum Testen IG_API, IG_ROOT, IG_POLL_MS, IG_POLL_MAX, IG_WARTE_MS, IG_WARTE_MAX. Der Schlüssel wird nie ausgegeben.
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = process.env.IG_ROOT || path.join(__dirname, '..');
const QUEUE = path.join(ROOT, 'social/instagram/warteschlange.json');
const LOG = path.join(ROOT, 'docs/instagram/log.md');
const API = (process.env.IG_API || 'https://graph.instagram.com/v27.0').replace(/\/$/, '');
const API_ROOT = API.replace(/\/v\d+(\.\d+)?$/, '');
const TOKEN = (process.env.INSTAGRAM_TOKEN || '').trim();
const MEDIA_BASE = (process.env.IG_MEDIA_BASE || 'https://guendogdualper-coder.github.io/claude').replace(/\/$/, '');
const zahl = (name, def) => +(process.env[name] || def);
const POLL_MS = zahl('IG_POLL_MS', 20000), POLL_MAX = zahl('IG_POLL_MAX', 30); // Verarbeitung bei Instagram: bis 10 min
const WARTE_MS = zahl('IG_WARTE_MS', 40000), WARTE_MAX = zahl('IG_WARTE_MAX', 15); // Video noch nicht auf der Seite: bis 10 min
const MAX_VERSUCHE = 3;
const ARGS = process.argv.slice(2);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const lesen = () => JSON.parse(fs.readFileSync(QUEUE, 'utf8'));
const schreiben = (q) => fs.writeFileSync(QUEUE, JSON.stringify(q, null, 2) + '\n');
const zeitVon = (p) => Date.parse(p.zeit);
const norm = (s) => (s || '').replace(/\s+/g, ' ').trim();

function melden(text) {
  console.log(text);
  if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, text + '\n\n');
}

// Was Instagram ablehnen würde, schon vorher finden (Grenzen laut Meta-Doku)
function pruefen(p) {
  const f = [];
  if (!p.id) f.push('id fehlt');
  if (!/^social\/instagram\/videos\/[^/]+\.(mp4|mov)$/i.test(p.video || '')) f.push('video muss als .mp4/.mov unter social/instagram/videos/ liegen');
  else if (!fs.existsSync(path.join(ROOT, p.video))) f.push(`Video fehlt: ${p.video}`);
  const text = p.text || '';
  if (!text.trim()) f.push('text fehlt');
  if (text.length > 2200) f.push(`text zu lang (${text.length} von 2200 Zeichen)`);
  if ((text.match(/#[\p{L}\p{N}_]+/gu) || []).length > 30) f.push('mehr als 30 Hashtags');
  if ((text.match(/(^|\s)@[\w.]+/g) || []).length > 20) f.push('mehr als 20 Erwähnungen');
  if (!/T\d\d:\d\d(:\d\d)?([+-]\d\d:\d\d|Z)$/.test(p.zeit || '') || isNaN(zeitVon(p))) f.push('zeit braucht Datum, Uhrzeit und Zeitzone, z. B. 2026-12-05T18:00:00+01:00');
  return f;
}

async function api(method, p, params = {}) {
  let url = `${API}/${p}`;
  const init = { method, headers: { Authorization: `Bearer ${TOKEN}` } };
  if (method === 'GET') url += '?' + new URLSearchParams(params);
  else {
    init.headers['Content-Type'] = 'application/json';
    init.body = JSON.stringify(params);
  }
  let res;
  try {
    res = await fetch(url, init);
  } catch (e) {
    throw new Error(`Instagram ${method} ${p}: keine Verbindung (${e.cause ? e.cause.code || e.cause.message : e.message})`);
  }
  const json = await res.json().catch(() => ({}));
  if (!res.ok || json.error) {
    const e = json.error || {};
    throw new Error(`Instagram ${method} ${p}: HTTP ${res.status}${e.message ? ' – ' + e.message : ''}${e.code ? ` (Code ${e.code}${e.error_subcode ? '/' + e.error_subcode : ''})` : ''}`);
  }
  return json;
}

async function konto() {
  const me = await api('GET', 'me', { fields: 'user_id,username' });
  const d = Array.isArray(me.data) ? me.data[0] || {} : me;
  if (!d.user_id) throw new Error('Instagram: keine user_id für diesen Schlüssel');
  return { id: String(d.user_id), name: d.username || '?' };
}

async function erneuern() {
  let res;
  try {
    res = await fetch(`${API_ROOT}/refresh_access_token?` + new URLSearchParams({ grant_type: 'ig_refresh_token', access_token: TOKEN }));
  } catch (e) {
    throw new Error('Erneuern: keine Verbindung zu Instagram');
  }
  const json = await res.json().catch(() => ({}));
  if (!res.ok || !json.access_token) {
    throw new Error(`Erneuern fehlgeschlagen: HTTP ${res.status}${json.error ? ' – ' + json.error.message : ''} (ein Schlüssel lässt sich erst 24 h nach dem Erzeugen verlängern)`);
  }
  const tage = Math.round((json.expires_in || 0) / 86400);
  if (json.access_token === TOKEN) return melden(`Schlüssel verlängert: gültig noch ${tage} Tage.`);
  if (process.env.GITHUB_ACTIONS === 'true') console.log(`::add-mask::${json.access_token}`);
  if (!process.env.GH_SECRETS_TOKEN) {
    melden(`⚠️ Instagram hat einen neuen Schlüssel ausgegeben (${tage} Tage gültig), ohne das Secret GH_SECRETS_TOKEN kann er nicht gespeichert werden. Der bisherige läuft 60 Tage nach dem Erzeugen ab – Anleitung: docs/instagram/automatisch-posten.md.`);
    process.exitCode = 1;
    return;
  }
  execFileSync('gh', ['secret', 'set', 'INSTAGRAM_TOKEN', '--repo', process.env.GITHUB_REPOSITORY], {
    input: json.access_token,
    env: { ...process.env, GH_TOKEN: process.env.GH_SECRETS_TOKEN },
    stdio: ['pipe', 'ignore', 'inherit']
  });
  melden(`Schlüssel erneuert und als Secret INSTAGRAM_TOKEN gespeichert: gültig noch ${tage} Tage.`);
}

// Ist das Video schon öffentlich da (Seite nach dem Push neu gebaut)? Gleiche Größe = richtige Fassung.
async function online(url, size) {
  try {
    const res = await fetch(url, { method: 'HEAD' });
    const len = res.headers.get('content-length');
    return res.ok && (!len || +len === size);
  } catch (e) {
    return false;
  }
}

// gepostet: Warteschlange und Log nachtragen, Video aus dem Repo nehmen (es liegt jetzt bei Instagram)
function erledigt(q, p, felder) {
  Object.assign(p, { status: 'gepostet' }, felder);
  delete p.fehler;
  delete p.fehler_am;
  const datei = path.join(ROOT, p.video);
  if (fs.existsSync(datei) && !q.posts.some((x) => x !== p && x.video === p.video && x.status !== 'gepostet')) fs.unlinkSync(datei);
  schreiben(q);
  const wann = String(p.gepostet_am).slice(0, 16).replace('T', ' ');
  fs.appendFileSync(LOG, `\n- ${wann} UTC: Instagram „${p.id}“ – ${p.permalink || 'Media ' + p.media_id}${p.notiz ? ` (${p.notiz})` : ''}\n`);
}

async function posten(q, p, ig) {
  const size = fs.statSync(path.join(ROOT, p.video)).size;
  const url = `${MEDIA_BASE}/${p.video.split('/').map(encodeURIComponent).join('/')}`;
  let da = await online(url, size);
  for (let k = 0; k < WARTE_MAX && !da; k++) {
    await sleep(WARTE_MS);
    da = await online(url, size);
  }
  if (!da) throw new Error(`Video ist nicht unter ${url} abrufbar (Seite noch nicht neu gebaut?)`);

  // Schutz vor doppelten Posts (z. B. wenn ein Lauf nach dem Veröffentlichen abbrach): gleicher Text unter den letzten Beiträgen
  let gleich = null;
  try {
    const zuletzt = await api('GET', `${ig}/media`, { fields: 'caption,permalink,timestamp', limit: '10' });
    gleich = (zuletzt.data || []).find((m) => norm(m.caption) === norm(p.text));
  } catch (e) {
    melden(`Hinweis: letzte Beiträge nicht lesbar (${e.message}) – poste ohne Doppelt-Prüfung.`);
  }
  if (gleich) {
    erledigt(q, p, { media_id: gleich.id, permalink: gleich.permalink || null, gepostet_am: gleich.timestamp || new Date().toISOString(), notiz: 'war schon auf Instagram' });
    return melden(`„${p.id}“ war schon gepostet (${gleich.permalink || gleich.id}) – nur die Warteschlange nachgetragen.`);
  }

  const body = { media_type: 'REELS', video_url: url, caption: p.text, share_to_feed: true };
  if (Number.isFinite(p.titelbild_ms)) body.thumb_offset = Math.round(p.titelbild_ms);
  const c = await api('POST', `${ig}/media`, body);
  let st = {};
  for (let k = 0; k < POLL_MAX && !['FINISHED', 'ERROR', 'EXPIRED'].includes(st.status_code); k++) {
    await sleep(POLL_MS);
    st = await api('GET', c.id, { fields: 'status_code' });
  }
  if (st.status_code !== 'FINISHED') {
    let grund = '';
    try {
      grund = (await api('GET', c.id, { fields: 'status' })).status || '';
    } catch (e) {
      grund = '';
    }
    throw new Error(`Instagram hat das Video nicht verarbeitet: ${st.status_code || 'keine Antwort'}${grund ? ' – ' + grund : ''}`);
  }
  const pub = await api('POST', `${ig}/media_publish`, { creation_id: c.id });
  let link = null;
  try {
    link = (await api('GET', pub.id, { fields: 'permalink' })).permalink || null;
  } catch (e) {
    link = null; // der Link ist nur zum Nachschauen
  }
  erledigt(q, p, { media_id: pub.id, permalink: link, gepostet_am: new Date().toISOString() });
  melden(`✅ „${p.id}“ gepostet: ${link || 'Media ' + pub.id}`);
}

function liste(q) {
  const offen = q.posts.filter((p) => p.status === 'geplant' || p.status === 'entwurf');
  let fehlerhaft = 0;
  for (const p of offen) {
    const f = pruefen(p);
    if (f.length) fehlerhaft++;
    melden(`- ${p.status} ${p.zeit || '?'} „${p.id || '?'}“${zeitVon(p) <= Date.now() && p.status === 'geplant' ? ' (fällig)' : ''}${f.length ? ' ⚠️ ' + f.join('; ') : ''}`);
  }
  for (const p of q.posts.filter((x) => x.status === 'fehler')) melden(`- ❌ „${p.id}“: ${p.fehler}`);
  return fehlerhaft;
}

(async () => {
  if (ARGS.includes('--pruefen')) {
    const q = lesen();
    melden(`Warteschlange: ${q.posts.length} Einträge.`);
    if (liste(q)) process.exitCode = 1;
    return;
  }
  if (!TOKEN) return melden('Kein Secret INSTAGRAM_TOKEN – nichts zu tun. Anleitung: docs/instagram/automatisch-posten.md');
  if (ARGS.includes('--token-erneuern')) return erneuern();
  const q = lesen();
  const ig = await konto();
  if (ARGS.includes('--probe')) {
    melden(`Verbunden mit dem Instagram-Konto @${ig.name}.`);
    try {
      const r = await api('GET', `${ig.id}/content_publishing_limit`, { fields: 'quota_usage,config' });
      const d = (r.data || [])[0] || {};
      melden(`Posten erlaubt: ${d.quota_usage ?? '?'} von ${(d.config || {}).quota_total ?? '?'} Posts in den letzten 24 h genutzt.`);
    } catch (e) {
      melden(`⚠️ Posten vermutlich nicht erlaubt (Berechtigung instagram_business_content_publish?): ${e.message}`);
      process.exitCode = 1;
    }
    if (liste(q)) process.exitCode = 1;
    return;
  }
  // ungültige zeit gilt als fällig, damit pruefen() den Eintrag gleich als Fehler markiert statt ihn still zu übergehen
  const offen = q.posts.filter((p) => p.status === 'geplant').sort((a, b) => (zeitVon(a) || 0) - (zeitVon(b) || 0));
  const faellig = offen.filter((p) => !(zeitVon(p) > Date.now()));
  if (!faellig.length) return melden(`@${ig.name}: kein Post fällig${offen.length ? ` – nächster: ${offen[0].zeit} „${offen[0].id}“` : ''}.`);
  const p = faellig[0];
  const probleme = pruefen(p);
  try {
    if (probleme.length) throw Object.assign(new Error(probleme.join('; ')), { endgueltig: true });
    await posten(q, p, ig.id);
  } catch (e) {
    p.versuche = (p.versuche || 0) + 1;
    p.fehler = e.message;
    p.fehler_am = new Date().toISOString();
    if (e.endgueltig || p.versuche >= MAX_VERSUCHE) p.status = 'fehler';
    schreiben(q);
    melden(`❌ „${p.id}“ (Versuch ${p.versuche}${p.status === 'fehler' ? ', angehalten – nach dem Beheben status wieder auf „geplant“ setzen' : ', nächster Versuch im nächsten Lauf'}): ${e.message}`);
    process.exitCode = 1;
  }
})().catch((e) => {
  melden(`❌ ${e.message}`);
  process.exitCode = 1;
});
