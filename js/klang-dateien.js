// Klänge und Musik aus Dateien (seit 14.8): mit ElevenLabs erzeugte Aufnahmen. Liste, Prompts und Schnitt stehen
// in tools/klang-liste.json, gebaut mit tools/klang-erzeugen.py; die Lage der Laute in js/daten/klang-dateien.js.
//
// Soundeffekte (sfxFiles): je Klang eine kleine Datei snd/sfx/<id>.mp3 mit mehreren Varianten hintereinander. Gespielt
// wird ein Ausschnitt mit leicht zufälliger Höhe und Lautstärke (nie zweimal dieselbe Variante hintereinander) über
// snd.out (Ort, Entfernung, Hall, Begrenzer). Kampf, Fertigkeiten und Welt laden nach der ersten Berührung im
// Hintergrund, die Laute einer Monsterfamilie erst, wenn ein solches Monster in der Nähe ist. Dekodiert wird einmal
// beim Laden (32 kHz, spart Speicher), nie beim Treffer. Gruppen begrenzen gleichzeitige Stimmen (viele Monster
// matschen nicht).
//
// Musik (musicFiles): je Stimmung eine Datei snd/musik/<stimmung>.mp3 (Vorspiel, Schleife A–B, kurzer Nachlauf).
// Geladen wird nur die gerade gebrauchte Stimmung, die der Umgebung wird vorab geholt (nur die Bytes). Wechsel
// blenden gleichmäßig über (gleiche Leistung); die alte Datei spielt weiter, bis die neue dekodiert ist. Fehlt eine
// Datei (oder lädt sie nach kurzer Wartezeit noch), spielt die im Browser erzeugte Musik (musik.js) – nie beides.
// Die Schleifen liegen auf Taktgrenzen und sind in der Datei vorbereitet (tools/klang-erzeugen.py, docs/musik-prompts.md).
// Eine Stimmung kann auch mehrere Stücke im Wechsel spielen (MUSIC_REIHE, Feuerberg): jedes einmal ganz, dann das nächste.
//
// Fehlt eine Datei oder lädt sie nicht (offline, ohne Speicher), bleibt alles beim erzeugten Klang – ohne Fehler.

const SFXF_RATE = 32000;
// Gruppe → [höchstens gleichzeitig, Mindestabstand in s]
const SFXF_GROUPS = { hit: [4, 0.025], hit2: [2, 0.05], imp: [4, 0.05], mob: [5, 0.06], swing: [3, 0.03], skill: [6, 0], welt: [3, 0] };

// AudioBuffer aus MP3-Bytes (alte Safari-Versionen kennen nur die Rückruf-Form)
function sndDecode(ctx, ab) {
  return new Promise((res, rej) => {
    try {
      const p = ctx.decodeAudioData(ab, res, rej);
      if (p && p.then) p.then(res, rej);
    } catch (e) {
      rej(e);
    }
  });
}

// seit 15.95: in der Leerlaufzeit des Browsers ausführen (Safari kennt requestIdleCallback nicht: kurz danach)
const sfxLeerlauf = (fn) => (typeof requestIdleCallback === 'function' ? requestIdleCallback(fn, { timeout: 1000 }) : setTimeout(fn, 50));

// Kampf-Satz zum Vorab-Dekodieren (seit 15.95, sfxFiles.vorab): Treffer, Schwünge, Einschläge, die Fertigkeiten aller
// Klassen und die Bosslaute – am PC dazu alle Monsterlaute, am Handy kommen die nach Umkreis (klang-welt.js). Nie Musik
// (ein Stück dekodiert ≈ 20–30 MB). Dekodiert (32 kHz, mono): Kampf 5,9 MB, Fertigkeiten 5,6 MB, Bosse 1 MB, alle
// Monster zusammen 14,3 MB.
function sfxKampfSatz() {
  if (typeof SFX_FILES === 'undefined') return [];
  const pc = typeof IS_PC !== 'undefined' && IS_PC;
  return Object.keys(SFX_FILES).filter((id) => {
    const g = SFX_FILES[id].g;
    return g === 'kampf' || g === 'fertigkeit' || id === 'boss_wut' || id === 'boss_tod' || (pc && g === 'monster');
  });
}

// Datei holen; 204 (vom Service Worker: offline und nicht gespeichert) gilt als fehlend. frisch: am Speicher des
// Browsers vorbei (nach einer veralteten Fassung)
function sndFetch(url, frisch) {
  if (!window.fetch) return Promise.reject(new Error('kein fetch'));
  return fetch(url, frisch ? { cache: 'reload' } : undefined)
    .then((r) => (r.ok && r.status !== 204 ? r.arrayBuffer() : Promise.reject(new Error(String(r.status)))));
}

const sfxFiles = {
  bufs: new Map(),
  state: new Map(),
  ab: new Map(),
  last: new Map(),
  grp: new Map(),

  has(id) {
    return typeof SFX_FILES !== 'undefined' && !!SFX_FILES[id];
  },
  ready(id) {
    return this.bufs.has(id);
  },
  // wird die Datei gerade geladen (höchstens vier Sekunden lang)? Dann bleibt ein Monsterlaut kurz stumm, statt erzeugt zu
  // werden (seit 16.65, mobFile in klang-welt.js): das Erzeugen hielt das Spiel am Anfang einer Welle bis zu 20 ms an
  laedt(id) {
    return this.state.get(id) === 'laden' && performance.now() - this.ab.get(id) < 4000;
  },

  decoder() {
    if (this.dec === undefined) {
      const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
      try {
        this.dec = OAC ? new OAC(1, 1, SFXF_RATE) : null;
      } catch (e) {
        this.dec = null;
      }
    }
    return this.dec || sfx.ctx;
  },

  load(id) {
    // seit 15.95 auch vor der ersten Berührung (sfxFiles.vorab): dekodiert wird im OfflineAudioContext, der braucht
    // keine; nur ohne ihn (sehr alte Browser) erst mit dem Klang-Kontext des Spiels
    if (!this.has(id) || this.state.has(id) || !this.decoder()) return;
    this.state.set(id, 'laden');
    this.ab.set(id, performance.now());
    sndFetch('snd/sfx/' + id + '.mp3')
      .then((ab) => sndDecode(this.decoder(), ab))
      .then((buf) => {
        this.bufs.set(id, buf);
        this.state.set(id, 'ok');
      })
      .catch(() => {
        // nach einer Minute neu versuchen (z. B. wieder online)
        this.state.set(id, 'fehlt');
        setTimeout(() => this.state.delete(id), 60000);
      });
  },

  // seit 15.95: Klänge vorab laden und dekodieren (docs/komplett-download.md) – in der Leerlaufzeit des Browsers, höchstens
  // zwei Dateien zugleich, damit kein Bild stockt. Braucht keine Berührung (Dekodieren im OfflineAudioContext, Abspielen
  // später im Klang-Kontext des Spiels). Aufrufer: komplett-download.js (Kampf-Satz, sobald die Dateien auf dem Gerät
  // liegen) und klang-welt.js (Monsterfamilien im weiten Umkreis). Mit ausgeschalteten Klängen nichts (spart Speicher).
  vorab(ids) {
    if (!sfx.on || typeof SFX_FILES === 'undefined') return;
    const q = this.vorabQ || (this.vorabQ = []);
    for (const id of ids) if (this.has(id) && !this.state.has(id) && !q.includes(id)) q.push(id);
    if (this.vorabAn || !q.length) return;
    this.vorabAn = true;
    const schritt = () => {
      let laden = 0;
      for (const s of this.state.values()) if (s === 'laden') laden++;
      if (laden < 2) this.load(q.shift());
      if (q.length) sfxLeerlauf(schritt);
      else this.vorabAn = false;
    };
    sfxLeerlauf(schritt);
  },

  // Kampf, Fertigkeiten und Welt im Hintergrund laden (nacheinander, damit das Spiel nicht stockt)
  warm() {
    if (typeof SFX_FILES === 'undefined' || this.warmed) return;
    this.warmed = true;
    const ids = Object.keys(SFX_FILES).filter((id) => SFX_FILES[id].g !== 'monster');
    const next = () => {
      const id = ids.shift();
      if (!id) return;
      this.load(id);
      setTimeout(next, 60);
    };
    next();
  },

  // Laut abspielen. o: role (Ereignis), clip (feste Variante), x/y, vol, rate, vary (Höhenstreuung), rev,
  // fromPeak (so viele s vor dem lautesten Punkt beginnen), maxDur, grp (Gruppe), delay.
  // true: gespielt oder bewusst ausgelassen (Gruppe voll) – false: noch nicht geladen (dann erzeugter Klang)
  play(id, o = {}) {
    const buf = this.bufs.get(id);
    if (!buf) {
      this.load(id);
      return false;
    }
    if (!sfx.on || !sfx.ctx) return true;
    const F = SFX_FILES[id];
    const now = sfx.ctx.currentTime;
    const G = o.grp && SFXF_GROUPS[o.grp];
    let gs = null;
    if (G) {
      gs = this.grp.get(o.grp) || { n: 0, at: -9 };
      this.grp.set(o.grp, gs);
      if (gs.n >= G[0] || now - gs.at < G[1]) return true;
    }
    let list = o.clip != null ? [o.clip] : o.role && F.roles && F.roles[o.role] ? F.roles[o.role] : null;
    if (!list) list = F.clips.map((c, i) => i);
    let i = list[Math.floor(Math.random() * list.length)];
    if (list.length > 1 && i === this.last.get(id)) i = list[(list.indexOf(i) + 1) % list.length];
    this.last.set(id, i);
    const c = F.clips[i];
    if (!c) return false;
    let off = c[0];
    let dur = c[1];
    if (o.fromPeak != null && c[2] != null) {
      const skip = Math.max(0, c[2] - o.fromPeak);
      off += skip;
      dur -= skip;
    }
    let cut = false;
    if (o.maxDur && dur > o.maxDur) {
      dur = o.maxDur;
      cut = true;
    }
    const vary = o.vary == null ? 0.06 : o.vary;
    const rate = (o.rate || 1) * (1 + (Math.random() * 2 - 1) * vary);
    const vol = (o.vol == null ? 1 : o.vol) * (F.vol || 1) * (0.9 + Math.random() * 0.2);
    const src = snd.out(buf, { x: o.x, y: o.y, vol, rate, rev: o.rev, off, dur, cut, delay: o.delay });
    if (!src) return true;
    if (gs) {
      gs.n++;
      gs.at = now;
      src.addEventListener('ended', () => { gs.n = Math.max(0, gs.n - 1); });
    }
    return true;
  }
};

// --- Zuordnung: was klingt wann ---------------------------------------------------------------------------------
// Treffer des Grundangriffs je Waffe: [Datei, Höhe]
const HIT_FILE = {
  sword: ['hieb_schwert', 1], axe: ['hieb_axt', 1.05], greatsword: ['hieb_schwert', 0.84], greataxe: ['hieb_axt', 0.88],
  dagger: ['hieb_dolch', 1], scythe: ['hieb_schwert', 0.78], bow: ['pfeil_treffer', 1],
  staff: ['magie_treffer', 0.8], rod: ['magie_treffer', 1], fan: ['magie_treffer', 1.12], bell: ['magie_treffer', 1.25]
};
// Schwung ohne Treffer je Waffe: [Datei, Höhe]
const SWING_FILE = {
  sword: ['schwung_mittel', 1], axe: ['schwung_mittel', 0.88], greatsword: ['schwung_schwer', 1], greataxe: ['schwung_schwer', 0.92],
  dagger: ['schwung_leicht', 1], scythe: ['sense', 1]
};
// Einschlag einer Fertigkeit nach Element: [Datei, Lautstärke, Höhe, höchstens s]
const IMP_FILE = {
  klinge: ['hieb_schwert', 0.55, 1.06], erde: ['erde_einschlag', 0.5, 1.12, 0.9], feuer: ['feuer_explosion', 0.42, 1.15, 0.9],
  eis: ['eis_splitter', 0.6, 1], blitz: ['blitz_einschlag', 0.38, 1.25, 0.7], schatten: ['magie_treffer', 0.5, 0.7],
  seele: ['magie_treffer', 0.5, 0.85], licht: ['magie_treffer', 0.5, 1.25], wind: ['faecher', 0.45, 1.1],
  blut: ['blut', 0.5, 1.12, 0.6], knochen: ['treffer_knochen', 0.6, 1], wasser: ['wasser', 0.4, 1.3, 0.6]
};
// Stoff des Getroffenen (leise dazu): Knochen, Stein, Rüstung (Rüstung nur bei jedem zweiten Treffer)
const MAT_FILE = { undead: 'treffer_knochen', golem: 'treffer_stein', orc: 'treffer_ruestung', human: 'treffer_ruestung' };
// Monsterfamilie → [Datei Wut (Schrei, Angriff), Datei Weh (Schmerz, Tod), Höhe]; ohne Eintrag: Aufnahme bzw. erzeugt
const MOB_FILE = {
  wolf: ['wolf_wut', 'wolf_weh', 1], hellhound: ['wolf_wut', 'wolf_weh', 0.74], bear: ['baer_wut', 'baer_weh', 1],
  boar: ['keiler_wut', 'keiler_weh', 1], cat: ['katze_wut', 'katze_weh', 1], mammoth: ['riese_wut', 'riese_weh', 0.8],
  spider: ['spinne_wut', 'spinne_weh', 1], scorpion: ['skorpion', 'skorpion', 1], snake: ['schlange_wut', 'schlange_weh', 1],
  rattle: ['schlange_wut', 'schlange_weh', 1.08], naga: ['schlange_wut', 'schlange_weh', 0.84], human: ['mensch_wut', 'mensch_weh', 1],
  undead: ['untot_wut', 'untot_weh', 1], orc: ['ork_wut', 'ork_weh', 1], brute: ['riese_wut', 'riese_weh', 1],
  golem: ['golem_wut', 'golem_weh', 1], demon: ['daemon_wut', 'daemon_weh', 1], ghost: ['geist_wut', 'geist_weh', 1],
  dragon: ['drache_wut', 'drache_weh', 1]
};
// Fertigkeit → [Datei, Höhe, Lautstärke]; ohne Eintrag nach Element (EL_FILE)
// (Aderlass: hier der Schwung des ersten Hiebs; die weiteren Hiebe und das Blut kommen aus adlSnd, aderlass.js)
const SKILL_FILE = {
  // Krieger
  aderlass: ['schwung_mittel', 1.05], schwertwirbel: ['wirbel', 1], kampfrausch: ['feuer_wirken', 0.8], sprungschlag: ['sprung', 1],
  schwertaura: ['licht', 0.8], felsenfaust: ['erde_einschlag', 1], erdbeben: ['beben', 1], starkerkoerper: ['erde_wirken', 0.9],
  geistesschlag: ['licht', 1.1], kriegsschrei: ['feuer_wirken', 0.7],
  // Ninja
  hinterhalt: ['klinge', 1.2], tarnung: ['schatten', 1.1, 0.5], wirbelklinge: ['wirbel', 1.2], blitzangriff: ['blitz_wirken', 1.3],
  schattenkette: ['schatten', 1.25], falkenpfeil: ['bogen_schuss', 0.9], pfeilregen: ['pfeilregen', 1], durchschuss: ['bogen_schuss', 0.82],
  splitterfalke: ['bogen_schuss', 0.7], schattenwechsel: ['schatten', 1.35],
  // Schamane
  talisman: ['blitz_wirken', 1], drachengebruell: ['feuer_wirken', 0.9], drachenkraft: ['licht', 0.9], blitzschlag: ['eissturm', 1],
  donnersturm: ['donner', 1], geisterfaust: ['licht', 1.05], windfessel: ['wind', 1], segen: ['licht', 1], heilung: ['heilung', 1],
  schutzgeist: ['heilung', 0.9],
  // Nekromant
  blutsauger: ['blut', 1], seelenkaefig: ['seele', 1], totenbeschwoerung: ['beschwoerung', 1], totenruf: ['beschwoerung', 1.12],
  geisterflut: ['seele', 0.85], lebensentzug: ['blut', 0.9], knochenwurf: ['knochen', 1], blutlarve: ['blut', 1.1],
  totenhand: ['knochen', 0.85], blutlanzen: ['blut', 0.95], schaedelsalve: ['knochen', 1.05], seelenschnitter: ['sense', 0.9],
  knochenspeer: ['knochen', 0.95], knochenpanzer: ['knochen', 0.8], blutopfer: ['blut', 0.85], dunklemacht: ['schatten', 1],
  // Magier
  glutfeld: ['feuer_wirken', 0.95], feuerball: ['feuer_wirken', 1.05], brand: ['feuer_wirken', 1.12], phoenix: ['feuer_wirken', 0.85],
  feuertornado: ['feuer_wirken', 0.78], frostnova: ['eis_wirken', 0.9], eisstrahl: ['eis_wirken', 1.15, 0.5], eisschritt: ['eis_wirken', 1.2],
  eisgefaengnis: ['eis_wirken', 0.85], schneesturm: ['eissturm', 1], blitzspeer: ['blitz_wirken', 1.05], kettenblitz: ['blitz_wirken', 1.15],
  blitzschritt: ['blitz_wirken', 1.3], gewitter: ['donner', 1.05, 0.7], kugelblitz: ['blitz_wirken', 0.85], steinschlag: ['erde_wirken', 1.05],
  steingeschoss: ['erde_wirken', 1.15], erdspitzen: ['erde_wirken', 0.95], bergsturz: ['beben', 1], schwerkraft: ['beben', 0.8]
};
const EL_FILE = {
  klinge: 'klinge', erde: 'erde_wirken', feuer: 'feuer_wirken', schatten: 'schatten', seele: 'seele', blitz: 'blitz_wirken',
  eis: 'eis_wirken', frost: 'eis_wirken', wind: 'wind', licht: 'licht', blut: 'blut', knochen: 'knochen', wasser: 'wasser',
  donner: 'donner', beben: 'beben', eissturm: 'eissturm'
};
// Grundangriff der Zauberer (Magier nach Element): [Datei, Höhe, höchstens s]
const SHOT_FILE = {
  feuer: ['feuer_wirken', 1.35, 0.7], frost: ['eis_wirken', 1.3, 0.7], blitz: ['blitz_wirken', 1.3, 0.6], erde: ['erde_wirken', 1.3, 0.7],
  arkan: ['magie_schuss', 1, 0.8], fan: ['faecher', 1, 0.5], bell: ['glocke', 1, 0.9], staff: ['magie_schuss', 0.8, 0.8]
};
// Klänge aus PLAYER_SND, die eine Datei haben: [Datei, Lautstärke-Faktor]
const PLAYER_FILE = { levelup: ['stufe', 1.6], coin: ['gold', 1.3], item: ['beute', 1.1] };

// --- Musik aus Dateien ------------------------------------------------------------------------------------------
// Seit 15.51: Fehlt die Datei einer Stimmung (offline und nicht gespeichert, kaputt, veraltet), spielt die bisherige
// Datei weiter (Turm → Dungeon, Kharzul → Boss); erst ohne jede Datei die erzeugte Musik (musik.js)
const MUSIC_FALLBACK = { turm: 'dunkel', kharzul: 'boss', kharzul2: 'kharzul', turmklage: 'turm' };
// Stücke im Gleichlauf (gleich lang, gleiche Schleife und gleiches Tempo): ein Wechsel setzt an derselben Stelle ein
// (Kharzul ab seiner Verwandlung: dasselbe Stück mit mehr Wucht, tools/klang-synth/musik.py)
const MUSIC_SYNC = { kharzul: 'kharzul2', kharzul2: 'kharzul' };
// Stücke, die bei jedem Einsetzen von vorn beginnen (am Anfang der Schleife) statt dort weiterzulaufen, wo sie aufgehört
// haben: die Klage des Turms (seit 15.73) soll beim Betreten mit ihrem Thema einsetzen
const MUSIC_VON_VORN = new Set(['turmklage']);
// Stimmungen mit mehreren Stücken im Wechsel (Reihe): am Feuerberg „vulkan“ und „glut“ (eigene Kompositionen,
// tools/klang-synth/musik.py) und das bisherige Stück der heißen Gegenden „heiss“. Jedes Stück läuft einmal ganz durch
// (Vorspiel und einmal die Schleife A–B) und blendet dann über sein Ende in das Vorspiel des nächsten (gleiche Leistung,
// so lang wie das Vorspiel des neuen, 4–6 s): die Schleife des neuen setzt genau dort ein, wo die des alten endet. Wer
// die Gegend verlässt und wiederkommt, hört das nächste Stück der Reihe (von vorn); nach einer Pause (Musik aus, Spiel im
// Hintergrund) läuft das Stück an seiner Stelle weiter. Fehlt eine Datei, kommt die nächste der Reihe, ohne jede Datei
// die erzeugte Musik (musik.js, MOODS.feuer).
const MUSIC_REIHE = { feuer: ['vulkan', 'glut', 'heiss'] };
// Überblendung zwischen zwei Stücken einer Reihe: so lang wie das Vorspiel des neuen, aber mindestens/höchstens (s)
const MUSIC_REIHE_BLENDE = [4, 6];
const musicFiles = {
  bytes: new Map(),
  bufs: new Map(),
  fail: new Set(),
  pos: new Map(),
  alt: new Map(),
  reihen: new Map(),
  cur: null,

  has(k) {
    return typeof MUSIC_FILES !== 'undefined' && !!MUSIC_FILES[k] && !this.fail.has(k);
  },

  // Datei für Stimmung k: ihre eigene (bei einer Reihe das Stück, das dran ist) oder, solange die fehlt, die bisherige
  // (MUSIC_FALLBACK); null: keine Datei
  fileFor(k) {
    for (let i = 0; i < 4 && k; i++) {
      if (MUSIC_REIHE[k]) {
        const f = this.reiheFile(k);
        if (f) return f;
      } else if (this.has(k)) return k;
      k = MUSIC_FALLBACK[k];
    }
    return null;
  },

  // Stand der Reihe r: i = Stück, das dran ist; k/p = Stück und Stelle nach einer Pause
  reiheZ(r) {
    let z = this.reihen.get(r);
    if (!z) {
      z = { i: 0, k: null, p: null };
      this.reihen.set(r, z);
    }
    return z;
  },

  // Datei der Reihe r: das Stück, das dran ist, oder (fehlt es) das nächste vorhandene; null: keines da
  reiheFile(r) {
    const R = MUSIC_REIHE[r];
    const z = this.reiheZ(r);
    for (let j = 0; j < R.length; j++) {
      const f = R[(z.i + j) % R.length];
      if (this.has(f)) return f;
    }
    return null;
  },

  // das nächste vorhandene Stück der Reihe r nach f (f selbst, wenn sonst keines da ist)
  reiheNach(r, f) {
    const R = MUSIC_REIHE[r];
    const i = R.indexOf(f);
    for (let j = 1; j <= R.length; j++) {
      const k = R[(i + j) % R.length];
      if (k === f || this.has(k)) return k;
    }
    return null;
  },

  // Reihe r weiterschalten: nach Stück f kommt das nächste (von vorn)
  reiheWeiter(r, f) {
    const R = MUSIC_REIHE[r];
    const z = this.reiheZ(r);
    z.i = (R.indexOf(f) + 1) % R.length;
    z.k = null;
    z.p = null;
  },

  // Uhrzeit (Klang-Uhr), zu der die laufende Datei o das nächste Mal ihr Schleifenende B erreicht – frühestens in min s
  reiheEnde(o, min) {
    const now = sfx.ctx ? sfx.ctx.currentTime : 0;
    const L = o.b - o.a;
    let e = o.t0 + o.b;
    if (e < now + min) e += Math.ceil((now + min - e) / L) * L;
    return e;
  },

  // Die laufende Datei spielt jetzt für Stimmung k weiter (dieselbe Datei in zwei Stimmungen, z. B. „heiss“): gehörte sie
  // zu einer anderen Reihe, verlässt sie diese (dort kommt beim nächsten Mal das nächste Stück); gehört k eine Reihe,
  // übernimmt die Reihe sie und wechselt an ihrem nächsten Schleifenende
  reiheAn(k) {
    const o = this.cur;
    const r = o && MUSIC_REIHE[k] && MUSIC_REIHE[k].includes(o.k) ? k : null;
    if (!o || o.reihe === r) return;
    if (o.reihe) this.reiheWeiter(o.reihe, o.k);
    o.reihe = r;
    o.ende = r ? this.reiheEnde(o, 8) : null;
    if (r) this.reiheZ(r).i = MUSIC_REIHE[r].indexOf(o.k);
  },

  // Wechsel innerhalb der Reihe (bei jedem tick der Musik, alle 200 ms): das nächste Stück rechtzeitig holen und
  // dekodieren, dann so starten, dass es mit seinem Vorspiel einblendet und seine Schleife (A) genau am Schleifenende (B)
  // des laufenden beginnt. Ist es dann noch nicht fertig (langsames Netz) oder fehlt es, läuft das jetzige noch eine Runde.
  reiheTick(now) {
    const o = this.cur;
    if (!o || !o.reihe || o.ende == null || o.weiter || this.wantK !== o.reihe || this.pending) return;
    const L = o.b - o.a;
    const nk = this.reiheNach(o.reihe, o.k);
    if (!nk || nk === o.k) {
      if (now > o.ende - 1) o.ende += L;
      return;
    }
    const N = MUSIC_FILES[nk];
    const fade = Math.min(MUSIC_REIHE_BLENDE[1], Math.max(MUSIC_REIHE_BLENDE[0], N.loop[0]));
    const at = o.ende - fade;
    if (now < at - 45) return;
    this.fetch(nk);
    if (now < at - 25) return;
    const buf = this.bufs.get(nk);
    if (!buf) {
      this.decode(nk);
      if (now > at - 1) o.ende += L;
      return;
    }
    if (now < at - 1.5) return;
    // o.weiter: Wechsel innerhalb der Reihe (stop schaltet die Reihe dann nicht noch einmal weiter)
    o.weiter = true;
    this.start(nk, buf, fade, o.reihe, at, Math.max(0, N.loop[0] - fade));
    if (this.cur === o) o.weiter = false;
  },

  // nur die Bytes holen (Vorladen der Nachbargegenden). Die Größe muss zu MUSIC_FILES passen: Der Service Worker
  // liefert Musik zuerst aus seinem Speicher und holt eine neue Fassung erst im Hintergrund – nach einem Update käme
  // sonst einmal die alte Datei mit den neuen Schleifenpunkten (falsche Naht). Dann kurz warten und neu holen.
  fetch(k) {
    if (!this.has(k)) return null;
    let p = this.bytes.get(k);
    if (!p) {
      const M = MUSIC_FILES[k];
      const n = this.alt.get(k) || 0;
      p = sndFetch('snd/musik/' + k + '.mp3', n > 0)
        .then((ab) => {
          if (M.bytes && ab.byteLength !== M.bytes) throw new Error('veraltet');
          return ab;
        })
        .catch((err) => {
          this.bytes.delete(k);
          this.fail.add(k);
          const alt = err && err.message === 'veraltet';
          if (alt) this.alt.set(k, n + 1);
          // veraltet: nach 8 s bzw. 30 s neu (der Worker hat die neue Fassung dann meist), sonst nach 2 Minuten
          setTimeout(() => this.fail.delete(k), alt && n < 2 ? (n ? 30000 : 8000) : 120000);
          return null;
        });
      this.bytes.set(k, p);
      this.trimBytes(k);
    } else {
      // zuletzt gebraucht ans Ende (für trimBytes)
      this.bytes.delete(k);
      this.bytes.set(k, p);
    }
    return p;
  },

  // seit 15.49: am Handy nur die Bytes der zuletzt gebrauchten drei Stimmungen behalten (je 1–1,7 MB; vorher alle, die
  // je vorab geholt wurden). Nachladen kommt aus dem Speicher des Service Workers.
  trimBytes(keep) {
    if (typeof IS_PC !== 'undefined' && IS_PC) return;
    for (const k of [...this.bytes.keys()]) {
      if (this.bytes.size <= 3) break;
      if (k !== keep && k !== this.wantK && (!this.cur || this.cur.k !== k)) this.bytes.delete(k);
    }
  },

  // dekodieren (Kopie der Bytes, die bleiben für später im Speicher)
  decode(k) {
    if (this.bufs.has(k)) return Promise.resolve(this.bufs.get(k));
    if (this.decoding && this.decoding.k === k) return this.decoding.p;
    const p = Promise.resolve(this.fetch(k)).then((ab) => {
      if (!ab || !sfx.ctx) return null;
      return sndDecode(sfx.ctx, ab.slice(0)).then((buf) => {
        this.bufs.set(k, buf);
        this.trim(k);
        return buf;
      }, () => {
        this.fail.add(k);
        return null;
      });
    });
    this.decoding = { k, p };
    p.then(() => { if (this.decoding && this.decoding.p === p) this.decoding = null; });
    return p;
  },

  // dekodierte Stücke sind groß (ein Stück ≈ 20–30 MB): auf dem Handy nur das laufende und das nächste behalten
  trim(keep) {
    const max = typeof IS_PC !== 'undefined' && IS_PC ? 3 : 2;
    for (const k of [...this.bufs.keys()]) {
      if (this.bufs.size <= max) break;
      if (k !== keep && (!this.cur || this.cur.k !== k)) this.bufs.delete(k);
    }
  },

  // läuft für diese Stimmung schon eine Datei (ihre eigene, ihr Ersatz oder ein Stück ihrer Reihe)?
  playing(k) {
    return !!(this.cur && (this.cur.k === k || this.cur.reihe === k || this.cur.k === this.fileFor(k)));
  },

  // Soll die erzeugte Musik schweigen? Ja, solange irgendeine Datei läuft (auch die alte, während die neue noch
  // dekodiert wird) und kurz (MUSIC_FILE_WAIT), solange die gewünschte Datei noch lädt – dann setzt sie direkt ein.
  busy(k, now) {
    if (this.cur) return true;
    return !!(this.pending && this.wantK === k && now - (this.pendingAt || 0) < MUSIC_FILE_WAIT);
  },

  // Stimmung k gewünscht: Datei starten (sobald dekodiert); fade Überblendzeit in s
  want(k, fade = 2.5) {
    if (this.wantK === k && (this.playing(k) || this.pending)) return;
    this.wantK = k;
    // Gegend einer Reihe während einer Pause verlassen (Musik war aus): dort beim nächsten Mal das nächste Stück
    for (const [r, z] of this.reihen) if (r !== k && z.k) this.reiheWeiter(r, z.k);
    const f = this.fileFor(k);
    if (!f) {
      this.pending = false;
      this.stop(fade);
      return;
    }
    // zurück zur Stimmung, deren Datei noch läuft (die neue war noch nicht fertig): einfach weiterspielen
    if (this.playing(k)) {
      this.pending = false;
      this.reiheAn(k);
      return;
    }
    this.pending = true;
    this.pendingAt = sfx.ctx ? sfx.ctx.currentTime : 0;
    this.decode(f).then((buf) => {
      if (this.wantK !== k) return;
      this.pending = false;
      // Datei fehlt (offline) oder ist kaputt: den Ersatz versuchen (MUSIC_FALLBACK)
      const f2 = buf ? f : this.fileFor(k);
      if (f2 && f2 !== f) {
        this.wantK = null;
        this.want(k, fade);
        return;
      }
      if (!buf || !music.allowed()) {
        this.stop(fade);
        return;
      }
      this.start(f, buf, fade, MUSIC_REIHE[k] && MUSIC_REIHE[k].includes(f) ? k : null);
    });
  },

  // Datei k starten (Überblendung fade s); reihe: Stimmung, deren Reihe sie spielt; at: frühester Beginn (Klang-Uhr),
  // ab: Stelle beim Wechsel innerhalb der Reihe
  start(k, buf, fade, reihe, at, ab) {
    const c = sfx.ctx;
    if (!c || !music.fileBus) return;
    const M = MUSIC_FILES[k];
    if (this.cur && this.cur.k === k) return;
    const t = Math.max(c.currentTime + 0.05, at || 0);
    const dur = Math.max(0.1, fade);
    // zurück in eine Gegend: dort weiter, wo das Stück aufgehört hat (innerhalb der Schleife), sonst von vorn;
    // im Gleichlauf (MUSIC_SYNC) an derselben Stelle wie die laufende Datei. Ein Stück einer Reihe beginnt von vorn mit
    // seinem Vorspiel, nach einer Pause an seiner Stelle
    let off = MUSIC_VON_VORN.has(k) ? M.loop[0] : this.pos.get(k) || 0;
    if (reihe) {
      const z = this.reiheZ(reihe);
      off = z.k === k && z.p != null ? z.p : ab || 0;
      z.i = MUSIC_REIHE[reihe].indexOf(k);
      z.k = null;
      z.p = null;
    }
    const o = this.cur;
    if (o && MUSIC_SYNC[k] === o.k) {
      off = t - o.t0;
      if (off > o.b) off = o.a + ((off - o.a) % (o.b - o.a));
    }
    // alte Datei fällt (Kosinus), neue steigt (Sinus) – gleichzeitig, gleiche Leistung
    this.stop(dur, true, t);
    const src = c.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    // Schleifenpunkte aus der Datei. Entfernt der Browser die Kodierverzögerung der MP3 nicht (Safari), verschiebt
    // sich der Inhalt um einige Hundertstel – um A und B herum steht in der Datei dasselbe, die Naht bleibt sauber.
    src.loopStart = M.loop[0];
    src.loopEnd = Math.min(buf.duration - 0.01, M.loop[1]);
    const g = c.createGain();
    g.gain.value = 0;
    sfx.fade(g.gain, t, dur, 1, 0);
    src.connect(g);
    g.connect(music.fileBus);
    if (off >= src.loopEnd) off = src.loopStart;
    src.start(t, off);
    this.cur = { k, src, g, t0: t - off, M, a: src.loopStart, b: src.loopEnd, reihe: reihe || null };
    // Stück einer Reihe: Wechsel zum nächsten, sobald es sein Schleifenende B erreicht (einmal ganz gespielt)
    if (reihe) this.cur.ende = this.reiheEnde(this.cur, 0);
    music.procFade(0, dur);
  },

  // Datei ausblenden (ab at, fade s); pause: nur angehalten (Musik aus, Spiel im Hintergrund), nicht verlassen
  stop(fade = 2, keepProc, at, pause) {
    const c = sfx.ctx;
    const o = this.cur;
    this.cur = null;
    if (!o || !c) return;
    const t = at || c.currentTime;
    // Stelle merken (innerhalb der Schleife; nie vor dem Anfang, falls die Datei noch gar nicht eingesetzt hat)
    let p = Math.max(0, t - o.t0);
    if (p > o.b) p = o.a + ((p - o.a) % (o.b - o.a));
    if (o.reihe) {
      // Stück einer Reihe: nach einer Pause dort weiter; wer die Gegend verlässt, hört beim nächsten Mal das nächste
      // Stück (beim Wechsel innerhalb der Reihe, o.weiter, steht sie schon darauf)
      const z = this.reiheZ(o.reihe);
      if (pause) {
        z.k = o.k;
        z.p = p;
      } else if (!o.weiter) this.reiheWeiter(o.reihe, o.k);
    } else this.pos.set(o.k, p);
    const dur = Math.max(0.1, fade);
    sfx.fade(o.g.gain, t, dur, 0);
    try {
      o.src.stop(t + dur + 0.1);
    } catch (e) { /* schon gestoppt */ }
    if (!keepProc) music.procFade(1, dur);
  },

  // Musik aus (Option) oder Tab im Hintergrund: Datei anhalten, erzeugte Musik übernimmt beim Wiedereinschalten
  off() {
    this.wantK = null;
    this.pending = false;
    this.stop(0.4, false, 0, true);
  },

  // Nachbargegenden vorab holen (nur Bytes), Boss, wenn einer nahe ist, den Gleichlauf-Partner der laufenden
  // Stimmung (Kharzul: die Fassung nach der Verwandlung) und in einer Reihe (Feuerberg) das nächste Stück
  prefetch(p) {
    if (!p || typeof music === 'undefined' || !game.running || !game.world) return;
    const seen = new Set();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const k = music.moodAt(p.x + Math.cos(a) * 1400, p.y + Math.sin(a) * 1400);
      if (k) seen.add(k);
    }
    // seit Wärme 2 nur Seelensteine und Bosse aus dem Gebietsverzeichnis (gegner.js) statt aller Monster der Welt
    monsterIndex();
    if (MON_INDEX.big.some((m) => !m.dead && m.type && (m.type.boss || m.type.raid) && (m.x - p.x) ** 2 + (m.y - p.y) ** 2 < 1700 * 1700)) seen.add('boss');
    if (MUSIC_SYNC[music.key]) seen.add(MUSIC_SYNC[music.key]);
    for (const k of seen) {
      const f = this.fileFor(k);
      if (f) this.fetch(f);
    }
    const o = this.cur;
    if (o && o.reihe) {
      const nk = this.reiheNach(o.reihe, o.k);
      if (nk && nk !== o.k) this.fetch(nk);
    }
  }
};
