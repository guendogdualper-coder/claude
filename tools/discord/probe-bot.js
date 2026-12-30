#!/usr/bin/env node
'use strict';
// Probe für tools/discord/bot.js: Das nachgestellte Discord aus probe.js bekommt eine Leitung (Gateway) und Leute, die
// beitreten. Geprüft wird: erster Start auf einem Server wie dem echten, Begrüßung auf Deutsch, Englisch und zweisprachig,
// Sprache und Klasse erst später gewählt, verpasste Beitritte, Verbindungsabbrüche, Überfall, falscher Schlüssel.
//
//   node tools/discord/probe-bot.js                    alle Prüfungen (Chromium-Pfad notfalls in CHROMIUM)
//   node tools/discord/probe-bot.js --bilder ordner    dazu die Bilder ablegen, die der Bot geschickt hat
//   node tools/discord/probe-bot.js --laufen 8123      nur das nachgestellte Discord laufen lassen, der Schlüssel dort heißt
//                                                      „probe“ (um server/discord-bot.sh auf einem Testrechner auszuprobieren)
const http = require('http');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');
const { createHash } = require('crypto');
const { PLAN, schluessel } = require('./server.js');
const { BOT, CHEFIN, neueId, frisch, discord, bericht, fehler } = require('./probe.js');

const CHROMIUM = [process.env.CHROMIUM, '/usr/bin/chromium', '/opt/pw-browsers/chromium'].find((x) => x && fs.existsSync(x));
const ABLAGE = process.argv.includes('--bilder') ? process.argv[process.argv.indexOf('--bilder') + 1] : null;
const warte = (ms) => new Promise((r) => setTimeout(r, ms));
async function bis(tu, ms = 25000) { for (const ende = Date.now() + ms; Date.now() < ende; await warte(60)) if (tu()) return true; return false; }

// Discords Ende der Leitung: WebSocket von Hand, damit nichts installiert werden muss
function leitung(srv) {
  const L = { offen: new Set(), takt: 300, stumm: false, anmeldung: [], wieder: [], zu: [], folge: 0, kam: 0, sitzung: null };
  srv.on('upgrade', (req, s) => {
    s.write(['HTTP/1.1 101 Switching Protocols', 'Upgrade: websocket', 'Connection: Upgrade', 'Sec-WebSocket-Accept: ' + createHash('sha1').update(req.headers['sec-websocket-key'] + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64'), '', ''].join('\r\n'));
    const rahmen = (art, b) => { const k = b.length < 126 ? Buffer.from([b.length]) : b.length < 65536 ? Buffer.from([126, b.length >> 8, b.length & 255]) : Buffer.concat([Buffer.from([127]), (() => { const x = Buffer.alloc(8); x.writeBigUInt64BE(BigInt(b.length)); return x; })()]); if (!s.destroyed) s.write(Buffer.concat([Buffer.from([128 | art]), k, b])); };
    const c = { bereit: false, sag: (op, d, t) => { rahmen(1, Buffer.from(JSON.stringify({ op, d, s: op === 0 ? ++L.folge : null, t: t || null }))); if (op === 0 && !s.destroyed) L.kam = L.folge; }, schluss: (code) => { rahmen(8, Buffer.from([code >> 8, code & 255])); s.end(); }, weg: () => s.destroy() };
    let p = Buffer.alloc(0);
    s.on('error', () => {});
    s.on('close', () => L.offen.delete(c));
    s.on('data', (d) => {
      p = Buffer.concat([p, d]);
      for (;;) {
        if (p.length < 2) return;
        let n = p[1] & 127;
        let i = 2;
        if (n === 126) { if (p.length < 4) return; n = p.readUInt16BE(2); i = 4; }
        if (p.length < i + 4 + n) return;
        const inhalt = Buffer.from(p.subarray(i + 4, i + 4 + n).map((x, k) => x ^ p[i + (k & 3)]));
        const art = p[0] & 15;
        p = p.subarray(i + 4 + n);
        if (art === 8) { L.zu.push(inhalt.length > 1 ? inhalt.readUInt16BE(0) : 1005); rahmen(8, inhalt); s.end(); return; }
        if (art !== 1) continue;
        const { op, d: k } = JSON.parse(inhalt);
        if (op === 1 && !L.stumm) c.sag(11);
        if (op === 2) {
          if (k.token !== 'probe') { c.schluss(4004); return; }
          L.anmeldung.push(k);
          L.sitzung = 'sitzung' + L.anmeldung.length;
          c.bereit = true;
          c.sag(0, { session_id: L.sitzung, resume_gateway_url: L.adresse + '/wieder', user: { id: BOT }, guilds: [] }, 'READY');
        }
        if (op === 6) { L.wieder.push({ ...k, weg: req.url, stimmt: k.session_id === L.sitzung && k.seq === L.kam }); if (k.session_id !== L.sitzung) { c.sag(9, false); continue; } c.bereit = true; c.sag(0, {}, 'RESUMED'); }
      }
    });
    L.offen.add(c);
    c.sag(10, { heartbeat_interval: L.takt });
  });
  L.melde = (t, d) => { for (const c of L.offen) if (c.bereit) c.sag(0, d, t); };
  L.da = () => [...L.offen].some((c) => c.bereit);
  return L;
}

// Eine Welt: Discord, Leitung, Profilbilder, dazu der Bot als eigenes Programm mit eigenem Ordner
async function welt(tu, { fertig = true, port = 0 } = {}) {
  const W = frisch('de');
  W.leute = { [CHEFIN]: { username: 'chefin', global_name: 'Aki' }, [BOT]: { username: 'Seelenstein', bot: true } };
  W.rollen.find((r) => r.managed).tags = { bot_id: BOT };
  const srv = discord(W);
  const L = leitung(srv);
  const profil = { wege: [], verraten: 0 };
  const cdn = http.createServer((q, a) => { profil.wege.push(q.url); if (q.headers.authorization) profil.verraten++; if (q.url.includes('kaputt')) { a.writeHead(404); a.end(); return; } a.writeHead(200, { 'Content-Type': 'image/png' }); a.end(fs.readFileSync(path.join(__dirname, 'bilder', 'emoji', 'ninja.png'))); });
  for (const [x, wo] of [[srv, port], [cdn, port && port + 1]]) await new Promise((ok) => x.listen(wo, '127.0.0.1', ok));
  port = srv.address().port;
  L.adresse = `ws://127.0.0.1:${port}`;
  W.leitung = L.adresse;
  const ordner = fs.mkdtempSync(path.join(os.tmpdir(), 'probe-bot-'));
  fs.writeFileSync(path.join(ordner, 'schluessel'), 'probe\n');
  // steht statt Chromium da und schreibt mit, was der Browser zu sehen bekäme
  fs.writeFileSync(path.join(ordner, 'chromium'), `#!/bin/sh\nenv >> '${ordner}/umgebung'\necho "$@" >> '${ordner}/umgebung'\nexec '${CHROMIUM}' "$@"\n`, { mode: 0o755 });
  const umwelt = { PATH: process.env.PATH, HOME: ordner, DISCORD_API: `http://127.0.0.1:${port}/api/v10`, DISCORD_CDN: `http://127.0.0.1:${cdn.address().port}` };
  const lauf = (datei, a, mehr) => {
    const k = spawn(process.execPath, ['--experimental-websocket', path.join(__dirname, datei), ...a], { env: { ...umwelt, ...mehr } });
    k.t = '';
    k.stdout.on('data', (d) => { k.t += d; });
    k.stderr.on('data', (d) => { k.t += d; });
    k.aus = new Promise((ok) => k.on('close', (code) => { k.code = code; ok(code); }));
    laeufe.push(k);
    return k;
  };
  const laeufe = [];
  const bot = (mehr, ...a) => lauf('bot.js', a, { DISCORD_BOT_TOKEN_DATEI: path.join(ordner, 'schluessel'), STATE_DIRECTORY: ordner, BOT_TEMPO: '0.05', CHROMIUM: path.join(ordner, 'chromium'), ...mehr });
  const stopp = async (k) => { k.kill('SIGTERM'); const zeit = setTimeout(() => k.kill('SIGKILL'), 5000); const c = await k.aus; clearTimeout(zeit); return c; };
  const rolle = (key) => W.rollen.find((r) => r.name === PLAN.rollen.find((x) => x.key === key).name).id;
  const kanal = (n) => W.kanaele.find((c) => c.type !== 4 && schluessel(c.name) === n);
  const in_ = (c) => W.nachrichten[c.id] || (W.nachrichten[c.id] = []);
  const tritt = (name, rollen = [], o = {}) => {
    const id = neueId();
    W.mitglieder[id] = rollen.map(rolle);
    W.leute[id] = { username: name.toLowerCase(), global_name: name, avatar: o.avatar || 'a_bild', bot: o.bot };
    const c = { id: o.wo ? o.wo.id : W.guild.system_channel_id };
    const m = { id: neueId(), type: 7, channel_id: c.id, author: { id, ...W.leute[id] }, content: '', timestamp: new Date().toISOString(), reactions: o.reagiert ? [{ count: 1 }] : [] };
    in_(c).unshift(m);
    if (o.geht) delete W.mitglieder[id];
    if (!o.leise) L.melde('MESSAGE_CREATE', { ...m, guild_id: W.guild.id });
    return { id, m, zeile: () => in_(c).includes(m), gruss: () => Object.values(W.nachrichten).flat().filter((x) => x.author.id === BOT && x.type === 0 && x.content.includes(`<@${id}>`)) };
  };
  try {
    if (fertig) { const k = lauf('server.js', ['bauen'], { DISCORD_BOT_TOKEN: 'probe' }); if (await k.aus) throw new Error('Aufbau ging nicht:\n' + k.t); }
    await tu({ W, L, profil, ordner, bot, stopp, rolle, kanal, in: in_, tritt });
  } finally {
    for (const k of laeufe) if (k.exitCode === null) k.kill('SIGKILL');
    srv.closeAllConnections();
    srv.close();
    cdn.close();
    fs.rmSync(ordner, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  }
}
// So sieht der echte Server vor dem ersten Start aus: ohne „neu-dabei“, Discord meldet Neue in „vorstellen“
function wieFrueher({ W, kanal }) {
  const c = kanal('neu-dabei-new-here');
  W.kanaele = W.kanaele.filter((x) => x !== c);
  W.guild.system_channel_id = kanal('vorstellen').id;
  W.onboarding.default_channel_ids = W.onboarding.default_channel_ids.filter((x) => x !== c.id);
}
const nummer = (m) => Number((/(?:Nr\.|no\.) (\d+)/.exec(m && m.attachments[0] && m.attachments[0].description) || [])[1]);
const bildGut = async (m) => { const f = m.bilder && m.bilder[0]; if (!f) return false; const b = Buffer.from(await f.arrayBuffer()); return b[0] === 0xff && b[1] === 0xd8 && b.length > 40000 && b.length < 400000; };
async function ablegen(name, m) { if (ABLAGE && m && m.bilder && m.bilder[0]) { fs.mkdirSync(ABLAGE, { recursive: true }); fs.writeFileSync(path.join(ABLAGE, name + '.jpg'), Buffer.from(await m.bilder[0].arrayBuffer())); } }
const satzAus = (s, m) => PLAN.begruessung[s].some((x) => m.content.split('\n')[0].replace(/<@\d+>/g, '{m}') === x);

const faelle = {
  'Erster Start und Alltag': (pruef) => welt(async (w) => {
    const { W, L, profil, ordner, bot, stopp, rolle, kanal, tritt } = w;
    wieFrueher(w);
    const vorstellen = kanal('vorstellen');
    const juna = tritt('Juna', ['sp-en', 'magier'], { wo: vorstellen });
    const ole = tritt('Ole', [], { wo: vorstellen, geht: true });
    const fragen = JSON.stringify(W.onboarding.prompts);
    let k = bot();
    pruef(await bis(() => L.da()), 'Bot kommt online', k.t);
    const c = kanal('neu-dabei-new-here');
    pruef(c && c.parent_id === null && W.guild.system_channel_id === c.id && W.guild.system_channel_flags === 4, 'Legt „neu-dabei“ ganz oben an, Discord meldet Neue ab jetzt dort', k.t);
    pruef(W.onboarding.default_channel_ids[0] === c.id && W.onboarding.enabled && JSON.stringify(W.onboarding.prompts) === fragen, 'Jeder Neue sieht den Kanal, die Fragen beim Beitreten bleiben gleich', JSON.stringify(W.onboarding.default_channel_ids));
    const a = L.anmeldung[0];
    pruef(a.intents === 513 && a.presence.status === 'online' && a.presence.activities[0].name === 'Seelenstein', 'Online mit „Spielt Seelenstein“, ohne Sonderfreigabe');
    const chefin = () => w.in(c).filter((m) => m.content.includes(`<@${CHEFIN}>`));
    pruef(chefin().length === 1 && nummer(chefin()[0]) === 1 && chefin()[0].gerufen.join() === CHEFIN && await bildGut(chefin()[0]), 'Zum Start wird begrüßt, wem der Server gehört: Nr. 1, mit Bild', k.t);
    pruef(juna.gruss().length === 1 && nummer(juna.gruss()[0]) === 2 && !juna.gruss()[0].gerufen.length && satzAus('en', juna.gruss()[0]) && juna.zeile() && !ole.gruss().length, 'Wer schon da war, wird ohne Ping nachgetragen, wer weg ist, nicht', k.t);

    const mira = tritt('Mira', ['sp-de', 'ninja', 'abenteurer']);
    pruef(await bis(() => mira.gruss().length && !mira.zeile()), 'Neu dabei: Begrüßung kommt, Discords schlichte Zeile ist weg', k.t);
    const m = mira.gruss()[0];
    await ablegen('mira', m);
    pruef(nummer(m) === 3 && m.gerufen.join() === mira.id && satzAus('de', m) && m.content.includes(`<#${vorstellen.id}>`) && await bildGut(m) && m.reactions.some((r) => r.emoji.name === '👋'), 'Auf Deutsch, Nr. 3, genau einmal erwähnt, mit Bild, Winken und Weg zum Vorstellen', JSON.stringify(m));
    pruef(profil.wege.some((x) => x === `/avatars/${mira.id}/a_bild.png?size=256`) && !profil.verraten, 'Profilbild geladen, der Schlüssel geht dabei nicht mit', profil.wege.join('\n'));

    const tom = tritt('Tom');
    await bis(() => tom.gruss().length);
    const t = tom.gruss()[0];
    pruef(t && satzAus('beide', t) && nummer(t) === 4, 'Noch keine Sprache gewählt: zweisprachig', t && t.content);
    await ablegen('tom-vorher', t);
    const bild1 = t.bilder[0].size;
    W.mitglieder[tom.id].push(rolle('sp-en'), rolle('krieger'));
    pruef(await bis(() => t.geaendert && satzAus('en', t)) && tom.gruss().length === 1 && t.bilder[0].size !== bild1 && nummer(t) === 4 && !(t.allowed_mentions.users || []).length, 'Später gewählt: dieselbe Begrüßung wird englisch und zeigt den Krieger, ohne zweiten Ping', JSON.stringify(t));
    await ablegen('tom-nachher', t);

    const anderer = tritt('Hilfsbot', [], { bot: true });
    const kurz = tritt('Kurz', [], { geht: true });
    const uta = tritt('Uta', ['sp-de'], { leise: true });
    pruef(await bis(() => uta.gruss().length) && nummer(uta.gruss()[0]) === 5, 'Kommt keine Meldung, sieht er trotzdem nach. Die Nummern haben keine Lücken', k.t);
    pruef(anderer.zeile() && !anderer.gruss().length && kurz.zeile() && !kurz.gruss().length, 'Andere Bots und wer gleich wieder geht, bekommen keine Begrüßung');

    // Verbindung: abgerissen, von Discord gebeten, ohne Herzschlag, Sitzung weg
    const ab = async (tu) => { const [w1, a1] = [L.wieder.length, L.anmeldung.length]; await tu(); await bis(() => L.wieder.length + L.anmeldung.length > w1 + a1 && L.da()); return [L.wieder.length - w1, L.anmeldung.length - a1]; };
    let ina;
    const r1 = await ab(() => { for (const x of L.offen) x.weg(); ina = tritt('Ina', ['sp-de', 'schamane']); });
    pruef(r1.join() === '1,0' && L.wieder.at(-1).stimmt && L.wieder.at(-1).weg.startsWith('/wieder?v=10&encoding=json') && await bis(() => ina.gruss().length), 'Verbindung reißt ab: macht an derselben Stelle weiter und holt nach', k.t);
    const r2 = await ab(() => L.melde && [...L.offen].forEach((x) => x.sag(7)));
    pruef(r2.join() === '1,0' && L.zu.at(-1) === 4000, 'Discord bittet um neue Verbindung: macht er, die Sitzung bleibt', JSON.stringify([r2, L.zu]));
    const r3 = await ab(() => [...L.offen].forEach((x) => x.sag(9, false)));
    pruef(r3.join() === '0,1', 'Sitzung ungültig: meldet sich neu an', JSON.stringify(r3));
    L.stumm = true;
    const r4 = await ab(async () => { await bis(() => !L.da(), 4000); L.stumm = false; });
    pruef(r4[0] + r4[1] >= 1 && L.da(), 'Bleibt der Herzschlag ohne Antwort, verbindet er neu', JSON.stringify(r4));
    const r5 = await ab(() => [...L.offen].forEach((x) => x.schluss(4009)));
    pruef(r5.join() === '0,1', 'Sitzung abgelaufen (4009): meldet sich neu an', JSON.stringify(r5));

    // jemand stellt den Kanal für Systemnachrichten in Discord um
    const plauder = kanal('plauderecke');
    W.guild.system_channel_id = plauder.id;
    L.melde('GUILD_UPDATE', { id: W.guild.id });
    const leo = tritt('Leo', ['sp-de']);
    pruef(await bis(() => leo.gruss().length) && leo.gruss()[0].channel_id === plauder.id, 'In Discord umgestellt: Er begrüßt im neuen Kanal', k.t);
    W.guild.system_channel_id = c.id;
    L.melde('GUILD_UPDATE', { id: W.guild.id });
    await bis(() => !leo.zeile());

    pruef(await stopp(k) === 0 && await bis(() => L.zu.at(-1) === 1000), 'Beenden geht sauber, der Bot ist sofort offline', k.t);
    pruef(!k.t.includes('probe') && !/Mira|Tom|Juna/.test(k.t), 'Im Protokoll stehen weder Schlüssel noch Namen', k.t);
    const stand = fs.readFileSync(path.join(ordner, 'stand.json'), 'utf8');
    pruef(!/Mira|Tom|Juna|probe/.test(stand), 'Im gespeicherten Stand auch nicht', stand);
    const umgebung = fs.readFileSync(path.join(ordner, 'umgebung'), 'utf8');
    pruef(!/DISCORD|probe(?!-bot)/.test(umgebung.replaceAll(ordner, '')) && !/no-sandbox/.test(umgebung.split('\n').filter((x) => x.startsWith('--headless'))[0]), 'Der Browser für die Bilder bekommt den Schlüssel nie und versucht es zuerst mit Sandkasten', umgebung.slice(0, 600));

    const [eva, jan] = [tritt('Eva', ['sp-de', 'nekromant']), tritt('Jan', ['sp-de', 'sp-en'], { reagiert: true })];
    const vorher = nummer(leo.gruss()[0]);
    k = bot();
    pruef(await bis(() => eva.gruss().length && jan.gruss().length && !eva.zeile()), 'War er aus, holt er alles nach', k.t);
    pruef(nummer(eva.gruss()[0]) === vorher + 1 && nummer(jan.gruss()[0]) === vorher + 2 && satzAus('beide', jan.gruss()[0]) && jan.zeile(), 'Der Reihe nach, beide Sprachen gewählt = zweisprachig. Hat schon jemand reagiert, bleibt die Zeile stehen', k.t);
    pruef(chefin().length === 1 && [mira, tom, uta, ina, leo, juna].every((x) => x.gruss().length === 1), 'Nach dem Neustart niemand doppelt', k.t);

    const horde = Array.from({ length: 25 }, (_, i) => tritt('Horde' + i, [], { leise: true }));
    L.melde('MESSAGE_CREATE', { ...horde[0].m, guild_id: W.guild.id });
    await warte(2500);
    pruef(horde.every((x) => x.zeile() && !x.gruss().length), 'Überfall: 25 auf einmal bekommen keine Begrüßung, die Zeilen bleiben für die Moderation stehen', k.t);
    const ida = tritt('Ida', ['sp-de']);
    pruef(await bis(() => ida.gruss().length) && nummer(ida.gruss()[0]) === vorher + 3, 'Danach geht es normal weiter', k.t);
    await stopp(k);
  }),

  'Server frisch nach Plan gebaut, Stand verloren, ohne Chromium': (pruef) => welt(async (w) => {
    const { L, ordner, bot, stopp, kanal, tritt } = w;
    const c = kanal('neu-dabei-new-here');
    const wartet = tritt('Pia', ['sp-de', 'magier']);
    let k = bot({ CHROMIUM: '/gibt/es/nicht' });
    pruef(await bis(() => wartet.gruss().length && !wartet.zeile() && L.da()) && w.in(c).filter((m) => m.author.id === BOT).length === 2, 'Kanal gibt es schon: wird genommen, Wartende werden begrüßt', k.t);
    pruef(!wartet.gruss()[0].bilder && /Bild ging nicht/.test(k.t), 'Ohne Chromium kommt der Text allein', k.t);
    await stopp(k);
    k = bot();
    pruef(await bis(() => wartet.gruss()[0].bilder), 'Ist Chromium da, kommt das Bild dazu', k.t);
    await stopp(k);
    fs.unlinkSync(path.join(ordner, 'stand.json'));
    const fritz = tritt('Fritz', ['sp-de']);
    k = bot();
    pruef(await bis(() => fritz.gruss().length) && w.in(c).filter((m) => m.author.id === BOT).length === 3, 'Server neu aufgesetzt: niemand wird ein zweites Mal begrüßt', k.t);
    const frech = tritt('du Hurensohn', ['sp-de'], { avatar: 'kaputt' });
    pruef(await bis(() => frech.gruss().length) && !/huren/i.test(JSON.stringify(frech.gruss()[0].attachments)) && await bildGut(frech.gruss()[0]), 'Schimpfname kommt nicht aufs Bild, fehlendes Profilbild macht nichts', k.t);
    await ablegen('schimpfname', frech.gruss()[0]);
    const lang = tritt('<b>Zoë</b> „Ñandú“ 山田 🐉 & Söhne', ['sp-en', 'nekromant']);
    await bis(() => lang.gruss().length);
    await ablegen('sonderzeichen', lang.gruss()[0]);
    pruef(lang.gruss().length === 1 && await bildGut(lang.gruss()[0]), 'Namen mit Sonderzeichen gehen', k.t);
    await stopp(k);
  }),

  'Schlüssel und Rechte': (pruef) => welt(async ({ W, L, ordner, bot }) => {
    const gut = bot({}, '--pruefen');
    pruef(await gut.aus === 0 && /Schlüssel und Rechte stimmen/.test(gut.t) && W.schreibt === 0 && !L.anmeldung.length, 'Prüfen verändert nichts', gut.t);
    fs.writeFileSync(path.join(ordner, 'falsch'), 'falsch');
    for (const a of [['--pruefen'], []]) { const k = bot({ DISCORD_BOT_TOKEN_DATEI: path.join(ordner, 'falsch') }, ...a); pruef(await k.aus === 78 && /Schlüssel stimmt nicht/.test(k.t) && !k.t.includes('falsch\n'), `Falscher Schlüssel: klare Meldung und Schluss${a.length ? ' (Prüfen)' : ''}`, k.code + k.t); }
    W.admin = false;
    const ohne = bot({}, '--pruefen');
    pruef(await ohne.aus === 1 && /Administrator/.test(ohne.t), 'Fehlt ihm das Recht, sagt er welches', ohne.t);
  }, { fertig: false })
};

// Jede halbe Minute kommt jemand dazu
const laufen = (port) => welt(async (w) => {
  wieFrueher(w);
  console.log(`DISCORD_API=http://127.0.0.1:${port}/api/v10 DISCORD_CDN=http://127.0.0.1:${port + 1}`);
  for (let i = 1; ; i++) {
    await bis(() => w.L.da(), 3600000);
    await warte(i === 1 ? 3000 : 30000);
    const x = w.tritt('Gast ' + i, i % 2 ? ['sp-de', 'krieger'] : ['sp-en']);
    const gut = await bis(() => x.gruss().length && !x.zeile());
    console.log(`Gast ${i}: ${gut ? 'begrüßt' : 'NICHT begrüßt'}${gut && await bildGut(x.gruss()[0]) ? ', mit Bild' : ''}`);
    await ablegen('gast' + i, x.gruss()[0]);
  }
}, { port });

(async () => {
  const i = process.argv.indexOf('--laufen');
  if (i > 0) return laufen(Number(process.argv[i + 1]));
  if (!CHROMIUM) throw new Error('Kein Chromium gefunden, Pfad bitte in CHROMIUM angeben');
  await Promise.all(Object.entries(faelle).map(async ([titel, tu]) => { const { pruef, raus } = bericht(titel); try { await tu(pruef); } catch (e) { pruef(false, 'Probe abgebrochen', e.stack); } raus(); }));
  console.log(fehler.length ? `\n${fehler.length} Fehler` : '\nAlles gut.');
  process.exit(fehler.length ? 1 : 0);
})();
