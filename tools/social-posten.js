#!/usr/bin/env node
'use strict';
// Social-Posts automatisch: übergibt Einträge aus social/warteschlange.json an Zernio (zernio.com). Zernio
// veröffentlicht sie zur geplanten Zeit auf Instagram (als Reel) und TikTok. Die Konten sind bei Zernio verbunden;
// hier wird nur der API-Schlüssel gebraucht – kein Passwort, kein Facebook.
// Läuft im Workflow .github/workflows/social.yml; Anleitung: docs/instagram/automatisch-posten.md.
//
//   node tools/social-posten.js            Status übergebener Posts nachtragen, dann neue geplante Posts übergeben
//   node tools/social-posten.js --probe    nur prüfen: verbundene Konten, TikTok-Einstellungen, Warteschlange
//   node tools/social-posten.js --pruefen  nur die Warteschlange prüfen (ohne Schlüssel, ohne Netz)
//
// status eines Eintrags: entwurf → (nichts) · geplant → wird übergeben · uebergeben → liegt bei Zernio ·
// gepostet → online, Links in „links“ · fehler → Grund in „fehler“ · nochmal → Zernio versucht es erneut ·
// absagen → wird bei Zernio gelöscht (danach abgesagt). Neue zeit bei einem übergebenen Eintrag = neu einplanen.
// Umgebung: ZERNIO_API_KEY (Pflicht), zum Testen ZERNIO_API, SOCIAL_ROOT, SOCIAL_POLL_MS, SOCIAL_POLL_MAX.
const fs = require('fs');
const path = require('path');

const ROOT = process.env.SOCIAL_ROOT || path.join(__dirname, '..');
const QUEUE = path.join(ROOT, 'social/warteschlange.json');
const LOG = path.join(ROOT, 'docs/instagram/log.md');
const API = (process.env.ZERNIO_API || 'https://zernio.com/api/v1').replace(/\/$/, '');
const KEY = (process.env.ZERNIO_API_KEY || '').trim();
const POLL_MS = +(process.env.SOCIAL_POLL_MS || 15000);
const POLL_MAX = +(process.env.SOCIAL_POLL_MAX || 16); // sofort-Posts: bis 4 Minuten auf das Ergebnis warten
const PLATTFORMEN = ['instagram', 'tiktok'];
const MAX_VERSUCHE = 3;
const ARGS = process.argv.slice(2);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const lesen = () => JSON.parse(fs.readFileSync(QUEUE, 'utf8'));
const schreiben = (q) => fs.writeFileSync(QUEUE, JSON.stringify(q, null, 2) + '\n');
const zeitVon = (p) => Date.parse(p.zeit);
const norm = (s) => (s || '').replace(/\s+/g, ' ').trim();
const plattformenVon = (p) => p.plattformen || PLATTFORMEN;
const text = (x) => (x == null ? '' : typeof x === 'string' ? x : x.message || x.code || JSON.stringify(x));

function melden(t) {
  console.log(t);
  if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, t + '\n\n');
}

// Was Instagram oder TikTok ablehnen würden, schon vorher finden
function pruefen(p) {
  const f = [];
  if (!p.id) f.push('id fehlt');
  const pl = plattformenVon(p);
  if (!Array.isArray(pl) || !pl.length || pl.some((x) => !PLATTFORMEN.includes(x))) f.push(`plattformen: nur ${PLATTFORMEN.join(', ')}`);
  if (!/^social\/videos\/[^/]+\.(mp4|mov)$/i.test(p.video || '')) f.push('video muss als .mp4/.mov unter social/videos/ liegen');
  else if (!fs.existsSync(path.join(ROOT, p.video))) f.push(`Video fehlt: ${p.video}`);
  for (const feld of ['text', 'text_tiktok']) {
    if (feld === 'text_tiktok' && p[feld] == null) continue;
    const t = String(p[feld] || '');
    if (!t.trim()) f.push(`${feld} fehlt`);
    else if (t.length > 2200) f.push(`${feld} zu lang (${t.length} von 2200 Zeichen)`);
  }
  if ((String(p.text || '').match(/#[\p{L}\p{N}_]+/gu) || []).length > 30) f.push('mehr als 30 Hashtags (Grenze von Instagram)');
  if (!/T\d\d:\d\d(:\d\d)?([+-]\d\d:\d\d|Z)$/.test(p.zeit || '') || isNaN(zeitVon(p))) f.push('zeit braucht Datum, Uhrzeit und Zeitzone, z. B. 2026-12-05T18:00:00+01:00');
  return f;
}

async function api(method, p, body) {
  let res;
  try {
    res = await fetch(`${API}/${p}`, {
      method,
      headers: { Authorization: `Bearer ${KEY}`, ...(body ? { 'Content-Type': 'application/json' } : {}) },
      body: body ? JSON.stringify(body) : undefined
    });
  } catch (e) {
    throw new Error(`Zernio ${method} ${p}: keine Verbindung (${e.cause ? e.cause.code || e.cause.message : e.message})`);
  }
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    const grund = [text(json.error), text(json.message), text(json.details).slice(0, 300)].filter(Boolean).join(' – ');
    throw new Error(`Zernio ${method} ${p.split('?')[0]}: HTTP ${res.status}${grund ? ' – ' + grund : ''}`);
  }
  return json;
}

// das erste aktive Konto je Plattform
async function konten() {
  const r = await api('GET', 'accounts');
  const k = {};
  for (const a of r.accounts || []) {
    if (a.isActive !== false && PLATTFORMEN.includes(a.platform) && !k[a.platform]) k[a.platform] = { id: a._id || a.id, name: String(a.username || a.displayName || '?').replace(/^@/, '') };
  }
  return k;
}

// TikTok verlangt, dass Sichtbarkeit und Interaktionen zu den Einstellungen des Kontos passen.
// tiktok_entwurf: Das Video landet als Entwurf in der TikTok-App. Dort kommen Sound aus der TikTok-Bibliothek und Text
// dazu, und der Post geht erst mit dem Tippen auf „Posten“ raus. Über die Schnittstelle lässt sich kein Sound wählen.
async function tiktokEinstellungen(accountId, p) {
  const info = await api('GET', `accounts/${accountId}/tiktok/creator-info?mediaType=video`);
  const stufen = (info.privacyLevels || []).map((x) => x.value);
  if (!p.tiktok_entwurf && !stufen.includes('PUBLIC_TO_EVERYONE')) {
    throw Object.assign(new Error(`TikTok erlaubt hier kein öffentliches Posten (möglich: ${stufen.join(', ') || 'nichts'}) – ist das Konto privat?`), { endgueltig: true });
  }
  if (info.creator && info.creator.canPostMore === false) throw new Error('TikTok: für heute sind keine weiteren Posts über die Schnittstelle möglich');
  const an = (name) => (((info.postingLimits || {}).interactionSettings || {})[name] || {}).enabled !== false;
  const s = {
    privacy_level: 'PUBLIC_TO_EVERYONE',
    allow_comment: an('allow_comment'),
    allow_duet: an('allow_duet'),
    allow_stitch: an('allow_stitch'),
    content_preview_confirmed: true,
    express_consent_given: true
  };
  if (Number.isFinite(p.titelbild_ms)) s.video_cover_timestamp_ms = Math.round(p.titelbild_ms);
  if (p.eigenwerbung) s.commercialContentType = 'brand_organic';
  if (p.tiktok_entwurf) s.draft = true;
  return s;
}

async function hochladen(p) {
  const typ = /\.mov$/i.test(p.video) ? 'video/quicktime' : 'video/mp4';
  const m = await api('POST', 'media/presign', { filename: path.basename(p.video), contentType: typ });
  let res;
  try {
    res = await fetch(m.uploadUrl, { method: 'PUT', headers: { 'Content-Type': typ }, body: fs.readFileSync(path.join(ROOT, p.video)) });
  } catch (e) {
    throw new Error(`Video-Upload: keine Verbindung (${e.cause ? e.cause.code || e.cause.message : e.message})`);
  }
  if (!res.ok) throw new Error(`Video-Upload: HTTP ${res.status}`);
  return m.publicUrl;
}

// Schutz vor doppelten Posts, falls ein Lauf nach dem Übergeben abbrach: gleicher Text für dieselben Plattformen bei
// Zernio in den letzten 3 Tagen (abgesagte und neu eingeplante Termine ausgenommen)
async function schonDa(q, p) {
  const ziel = [...plattformenVon(p)].sort().join();
  // Beiträge, die schon zu einem anderen Eintrag gehören (z. B. eine ältere Fassung mit gleichem Text), zählen nicht
  const alt = new Set(q.posts.flatMap((x) => [...(x.alte_zernio_ids || []), ...(x !== p && x.zernio_id ? [x.zernio_id] : [])]));
  try {
    const r = await api('GET', 'posts?limit=50');
    return (r.posts || []).find((x) => !alt.has(x._id || x.id) && norm(x.content) === norm(p.text) && x.status !== 'failed' && Date.now() - Date.parse(x.createdAt || 0) < 3 * 86400000 &&
      (x.platforms || []).map((y) => y.platform).sort().join() === ziel) || null;
  } catch (e) {
    melden(`Hinweis: Posts bei Zernio nicht lesbar (${e.message}) – übergebe ohne Doppelt-Prüfung.`);
    return null;
  }
}

function erledigt(q, p, links) {
  Object.assign(p, { status: 'gepostet', links, gepostet_am: new Date().toISOString() });
  delete p.fehler;
  delete p.fehler_am;
  const datei = path.join(ROOT, p.video);
  if (fs.existsSync(datei) && !q.posts.some((x) => x !== p && x.video === p.video && x.status !== 'gepostet')) fs.unlinkSync(datei);
  schreiben(q);
  fs.appendFileSync(LOG, `\n- ${p.gepostet_am.slice(0, 16).replace('T', ' ')} UTC: über Zernio „${p.id}“ – ${links.join(' · ') || 'ohne Link'}\n`);
}

const stand = (post) => `${post.status || '?'}${(post.platforms || []).length ? ' (' + post.platforms.map((x) => `${x.platform} ${x.status || '?'}`).join(', ') + ')' : ''}`;

// Zernio-Status eines Posts in die Warteschlange übernehmen; true = abgeschlossen (gepostet oder Fehler)
function verbuchen(q, p, post) {
  const pl = post.platforms || [];
  const links = pl.map((x) => (x.platformPostUrl ? `${x.platform}: ${x.platformPostUrl}` : (x.platformSpecificData || {}).isDraft ? `${x.platform}: Entwurf in der App` : '')).filter(Boolean);
  if (post.status === 'published') {
    erledigt(q, p, links);
    melden(`✅ „${p.id}“ erledigt: ${links.join(' · ') || 'ohne Link'}`);
    return true;
  }
  if (post.status === 'failed' || post.status === 'partial') {
    const fehler = pl.filter((x) => x.status === 'failed' || x.errorMessage || x.error).map((x) => `${x.platform}: ${text(x.errorMessage || x.error) || x.status}`);
    Object.assign(p, { status: 'fehler', fehler: fehler.join('; ') || post.status, fehler_am: new Date().toISOString() });
    if (links.length) p.links = links;
    schreiben(q);
    melden(`❌ „${p.id}“: ${p.fehler}${links.length ? ` (online: ${links.join(' · ')})` : ''} – nach dem Beheben status auf „nochmal“ setzen`);
    process.exitCode = 1;
    return true;
  }
  return false;
}

async function loeschen(id) {
  try {
    await api('DELETE', `posts/${id}`);
  } catch (e) {
    if (!/HTTP 404/.test(e.message)) throw e; // schon weg
  }
}

async function aktualisieren(q) {
  const nieUebergeben = q.posts.filter((x) => x.status === 'absagen' && !x.zernio_id);
  for (const p of nieUebergeben) p.status = 'abgesagt';
  if (nieUebergeben.length) schreiben(q);
  for (const p of q.posts.filter((x) => ['uebergeben', 'nochmal', 'absagen'].includes(x.status) && x.zernio_id)) {
    try {
      const neueZeit = p.status === 'uebergeben' && p.uebergeben_zeit && p.zeit !== p.uebergeben_zeit;
      if (p.status === 'absagen' || neueZeit) {
        await loeschen(p.zernio_id);
        p.alte_zernio_ids = [...(p.alte_zernio_ids || []), p.zernio_id];
        for (const k of ['zernio_id', 'uebergeben_am', 'uebergeben_zeit']) delete p[k];
        p.status = neueZeit ? 'geplant' : 'abgesagt';
        schreiben(q);
        melden(neueZeit ? `„${p.id}“: neue Zeit ${p.zeit} – alter Termin bei Zernio gelöscht.` : `„${p.id}“ bei Zernio abgesagt.`);
        continue;
      }
      if (p.status === 'nochmal') {
        await api('POST', `posts/${p.zernio_id}/retry`);
        p.status = 'uebergeben';
        delete p.fehler;
        delete p.fehler_am;
        schreiben(q);
        melden(`„${p.id}“: Zernio versucht es erneut.`);
        continue;
      }
      const r = await api('GET', `posts/${p.zernio_id}`);
      if (!verbuchen(q, p, r.post || r)) melden(`„${p.id}“ bei Zernio: ${stand(r.post || r)}`);
    } catch (e) {
      melden(`Hinweis zu „${p.id}“: ${e.message}`);
    }
  }
}

async function uebergeben(q, k) {
  const neu = q.posts.filter((p) => p.status === 'geplant').sort((a, b) => (zeitVon(a) || 0) - (zeitVon(b) || 0));
  for (const p of neu) {
    const pl = plattformenVon(p);
    try {
      const probleme = pruefen(p);
      const fehlt = Array.isArray(pl) ? pl.filter((x) => PLATTFORMEN.includes(x) && !k[x]) : [];
      if (fehlt.length) probleme.push(`bei Zernio nicht verbunden: ${fehlt.join(', ')}`);
      if (probleme.length) throw Object.assign(new Error(probleme.join('; ')), { endgueltig: true });
      const sofort = !(zeitVon(p) > Date.now() + 120000);
      let post = await schonDa(q, p);
      const warDa = !!post;
      if (!post) {
        const body = {
          content: p.text,
          mediaItems: [{ type: 'video', url: await hochladen(p) }],
          platforms: pl.map((x) => ({ platform: x, accountId: k[x].id, ...(x === 'tiktok' && p.text_tiktok ? { customContent: p.text_tiktok } : {}) })),
          timezone: 'Europe/Berlin'
        };
        if (pl.includes('tiktok')) body.tiktokSettings = await tiktokEinstellungen(k.tiktok.id, p);
        if (sofort) body.publishNow = true;
        else body.scheduledFor = new Date(zeitVon(p)).toISOString();
        const r = await api('POST', 'posts', body);
        post = r.post || r;
      }
      Object.assign(p, { status: 'uebergeben', zernio_id: post._id || post.id, uebergeben_am: new Date().toISOString(), uebergeben_zeit: p.zeit });
      delete p.fehler;
      delete p.fehler_am;
      schreiben(q);
      melden(`„${p.id}“ an Zernio übergeben${warDa ? ' (lag schon dort)' : ''}: ${sofort ? 'wird jetzt gepostet' : 'geplant für ' + p.zeit} – ${pl.join(' und ')}.`);
      // bei sofort-Posts kurz auf das Ergebnis warten, damit die Links gleich in der Warteschlange stehen
      let fertig = verbuchen(q, p, post);
      for (let i = 0; sofort && !fertig && i < POLL_MAX; i++) {
        await sleep(POLL_MS);
        const r = await api('GET', `posts/${p.zernio_id}`);
        post = r.post || r;
        fertig = verbuchen(q, p, post);
      }
      if (!fertig) melden(`„${p.id}“ bei Zernio: ${stand(post)}`);
    } catch (e) {
      p.versuche = (p.versuche || 0) + 1;
      Object.assign(p, { fehler: e.message, fehler_am: new Date().toISOString() });
      if (e.endgueltig || p.versuche >= MAX_VERSUCHE) p.status = 'fehler';
      schreiben(q);
      melden(`❌ „${p.id}“ (Versuch ${p.versuche}${p.status === 'fehler' ? ', angehalten – nach dem Beheben status wieder auf „geplant“ setzen' : ', nächster Versuch im nächsten Lauf'}): ${e.message}`);
      process.exitCode = 1;
    }
  }
}

function liste(q) {
  let fehlerhaft = 0;
  for (const p of q.posts.filter((x) => x.status !== 'gepostet')) {
    const f = p.status === 'entwurf' || p.status === 'geplant' ? pruefen(p) : [];
    if (f.length) fehlerhaft++;
    melden(`- ${p.status} ${p.zeit || '?'} „${p.id || '?'}“${p.status === 'fehler' ? ' ❌ ' + p.fehler : ''}${f.length ? ' ⚠️ ' + f.join('; ') : ''}`);
  }
  return fehlerhaft;
}

(async () => {
  if (ARGS.includes('--pruefen')) {
    const q = lesen();
    melden(`Warteschlange: ${q.posts.length} Einträge.`);
    if (liste(q)) process.exitCode = 1;
    return;
  }
  if (!KEY) return melden('Kein Secret ZERNIO_API_KEY – nichts zu tun. Anleitung: docs/instagram/automatisch-posten.md');
  const q = lesen();
  const k = await konten();
  melden(`Zernio: ${PLATTFORMEN.map((x) => `${x} ${k[x] ? '@' + k[x].name : 'nicht verbunden'}`).join(', ')}.`);
  if (ARGS.includes('--probe')) {
    if (k.tiktok) {
      try {
        const s = await tiktokEinstellungen(k.tiktok.id, {});
        melden(`TikTok: öffentlich posten möglich (Kommentare ${s.allow_comment ? 'an' : 'aus'}, Duett ${s.allow_duet ? 'an' : 'aus'}, Stitch ${s.allow_stitch ? 'an' : 'aus'}).`);
      } catch (e) {
        melden(`⚠️ TikTok: ${e.message}`);
        process.exitCode = 1;
      }
    }
    if (liste(q)) process.exitCode = 1;
    return;
  }
  await aktualisieren(q);
  await uebergeben(q, k);
  const offen = q.posts.filter((p) => p.status === 'uebergeben').length;
  if (offen) melden(`Bei Zernio geplant: ${offen}.`);
})().catch((e) => {
  melden(`❌ ${e.message}`);
  process.exitCode = 1;
});
