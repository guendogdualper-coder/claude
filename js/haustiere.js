'use strict';
// Haustiere (seit 15.83, docs/garderobe-haustiere-emotes.md): kleine Begleiter, die einem folgen.
// Eigene Entwürfe mit eigener Bewegung (laufen, hüpfen, flattern, schweben) in 2D und 3D; seit 15.90 dazu Mini-Bosse:
// verkleinerte Bosse mit dem echten Bild und Modell des Bosses. Mitspieler sehen das gerufene Tier und seine Stufe
// (Netzfelder pe, pl); jedes Gerät lässt die Tiere der anderen selbst hinter ihrer Figur herlaufen.
// Seit 15.89: Stufen 1–20 und ein eigener Bonus je Tier (HAUSTIERE: bonus, max). Er wirkt nur, solange das Tier gerufen
// ist. Erfahrung bekommt das gerufene Tier, wenn man Monster besiegt (auch auf Stufe 80).
// Seit 15.90: Jede Figur beginnt mit dem Igelchen (einmaliger Umbau, h.rs). Alle anderen Tiere sind seltene Beute:
// Monster bestimmter Gebiete, bei Nacht oder in Dungeons, Seelensteine und für jeden Mini-Boss genau sein Boss –
// mit Glückszähler (spätestens nach fund.sicher Versuchen sicher). Sammlung mit Rufen und Wegschicken:
// Charakterfenster → Haustiere (seit 15.91 eigener Reiter, vorher Unterseite der Sammlung).
// Spielstand: p.haustiere = { own: { id: Zeitpunkt }, aktiv: id oder '', neu: [ids, noch nicht angesehen],
// ep: { id: gesammelte Erfahrung } (seit 15.89), gl: { id: Versuche ohne Fund }, rs: Stand des Umbaus (seit 15.90) }.

const HST = {
  // seit 15.90: Versuche an Monstern, die mehr als so viele Stufen unter dir sind, zählen nur zu diesem Anteil
  fern: 10, fernAnteil: 0.25,
  // Folgen: Platz schräg hinter der Figur, Tempo, ab welcher Entfernung das Tier nachspringt
  hinten: 22, seite: 17, tempo: 430, sprung: 560,
  andere: 8, andereNiedrig: 3, // so viele Tiere von Mitspielern höchstens im Bild (Grafik „Niedrig“ weniger)
  K3: 2.5, // 3D: Modelle in 2,5-facher Größe gebaut und klein gezeigt (dünnerer Umriss)
  // 3D: so viel größer als die Maße der Bauanleitung (neben den großen 3D-Figuren gut zu erkennen); seit 15.89 1,7
  // statt 1,5 – im Verhältnis zur Figur so groß wie in 2D, Beine und Pfoten bei normalem Abstand besser zu sehen
  gross3: 1.7,
  // seit 15.89: Laufen (Schrittfolge passt zum Tempo, höchstens so viele Doppelschritte je Sekunde)
  gangMax: 4.2,
  // seit 15.89: Stufen und Boni (docs/garderobe-haustiere-emotes.md, Abschnitt „Haustier-Stufen und Boni“)
  maxStufe: 20,
  start: 0.2, // Stufe 1 gibt ein Fünftel des Höchstwerts, danach gleichmäßig bis zum vollen Wert auf Stufe 20
  epA: 18, epE: 1.6, // Erfahrung von Stufe L nach L+1: 18 · L^1,6, auf 5 gerundet (zusammen 15.635)
  epKillMax: 50, // höchstens so viel Tier-Erfahrung aus einem einzigen Kill (Weltboss, Endboss)
  ruhe: 5, // Lauftempo des Schneehasen erst so viele Sekunden nach dem letzten Kampf
  pvpRuhe: 15 // nach einem Treffer von oder gegen Spieler (auch im offenen Kampf der Seiten) so lange keine Boni
};
// seit 15.90: Stand des einmaligen Umbaus (alle Tiere zurück, nur das Igelchen bleibt)
const HST_RS = 1;
if (typeof SAVE_FIELDS !== 'undefined' && !SAVE_FIELDS.includes('haustiere')) SAVE_FIELDS.push('haustiere');

// --- 2D: die Tiere als kleine Bilder (Seitenansicht nach rechts, Füße bei 0,0) ---------------------------------------
// Bilder (seit 15.89): Läufer 0–3 Laufzyklus, 4 Stehen, 5 Schnuppern; Hüpfer 0 Sitzen, 1 Sprung; Flieger und
// Schweber 0/1. Bei Läufern hebt sich die Pfote, solange das Bein nach vorn schwingt (hstHub).
const HST_BOUNDS = { x: -18, y: -25, w: 36, h: 27 };
const hstSchritt = (f) => (f >= 4 ? 0 : [0, 1, 0, -1][f % 4]);
const hstHub = (f, ph) => (f < 4 && f === (ph > 0 ? 0 : 2) ? 1 : 0);
const HST_ART2D = {
  igelchen(ctx, f) {
    // seit 15.89 auf eigenen Beinchen mit dunklen Pfoten (vorher verdeckte der Bauch die Füße, das Tier wirkte halb im Boden)
    const s = hstSchritt(f);
    const sn = f === 5 ? 0.8 : 0;
    const leg = '#8a6248';
    const paw = '#3a2a20';
    const bein = (x, ph, fern) => {
      const dx = s * ph * 1.3;
      const up = hstHub(f, ph) * 0.9;
      box(ctx, x + dx - 0.95, -4 - up, 1.9, 3.3, 0.8, fern ? darker(leg, 0.22) : leg);
      oval(ctx, x + dx + 0.5, -0.85 - up, 1.35, 0.85, fern ? darker(paw, 0.15) : paw);
    };
    bein(-4.7, 1, true);
    bein(2.2, -1, true);
    oval(ctx, 0.4, -6.2, 7, 3.8, '#d9b48a');
    const pts = [];
    const n = 14;
    for (let k = 0; k <= n; k++) {
      const a = Math.PI * (1.08 - (k / n) * 0.86);
      const r = k % 2 ? 8.6 : 6.3;
      pts.push([-1.2 + Math.cos(a) * r, -5.5 - Math.sin(a) * r * 0.86]);
    }
    pts.push([3.4, -5.3], [-1, -4.3], [-7, -4.4]);
    poly(ctx, pts, '#5a4030');
    for (let k = 1; k < n; k += 2) {
      const a = Math.PI * (1.08 - (k / n) * 0.86);
      dot(ctx, -1.2 + Math.cos(a) * 8.1, -5.5 - Math.sin(a) * 8.1 * 0.86, 0.55, 0.55, '#ecd8b8');
    }
    bein(-3.4, -1, false);
    bein(3.5, 1, false);
    poly(ctx, [[3.4, -8.3], [9.6, -5.7 - sn], [3.8, -4.1]], '#e2c49c');
    dot(ctx, 9.4, -5.75 - sn, 0.95, 0.85, '#1e1410');
    dot(ctx, 5.4, -7.2, 0.85, 0.95, '#1e1410');
    dot(ctx, 5.2, -7.5, 0.3, 0.3, '#ffffff');
    oval(ctx, 3.4, -9, 1.3, 1.1, '#c8a07a');
  },
  eulenkueken(ctx, f) {
    // seit 15.89: Körper eine Fußhöhe über dem Boden, Beinchen und Zehen vorn (vorher hinter dem Bauch versteckt)
    const up = f % 2 === 1;
    const Y = -1.1;
    const orange = '#e08a2a';
    if (up) poly(ctx, [[-2.4, -8.6 + Y], [-9.4, -12 + Y], [-8.4, -7.2 + Y], [-3.4, -4.8 + Y]], '#8a7e72');
    oval(ctx, 0, -6.6 + Y, 6, 6.4, '#a49a8e');
    oval(ctx, 1.4, -5.6 + Y, 4, 4.6, '#e6ddd0');
    for (const [x, y] of [[0.4, -6.8], [2.6, -5.6], [1, -3.9]]) stroke(ctx, '#bcb2a4', 0.5, [[x - 0.8, y + Y], [x, y + 0.6 + Y], [x + 0.8, y + Y]]);
    if (!up) oval(ctx, -2.8, -6.2 + Y, 2.3, 3.8, '#8a7e72');
    poly(ctx, [[-1.4, -11.4 + Y], [-0.8, -14.6 + Y], [0.9, -12.2 + Y]], '#8a7e72');
    poly(ctx, [[3.4, -12.3 + Y], [5.4, -14.4 + Y], [5.8, -11.6 + Y]], '#8a7e72');
    oval(ctx, 2.4, -9.5 + Y, 4.5, 3.5, '#d8cfc2');
    for (const x of [0.6, 4.2]) {
      oval(ctx, x, -9.7 + Y, 1.8, 1.9, '#f6d24a');
      dot(ctx, x + 0.25, -9.7 + Y, 1.05, 1.15, '#1a1410');
      dot(ctx, x + 0.55, -10.2 + Y, 0.38, 0.38, '#ffffff');
    }
    poly(ctx, [[1.9, -8.5 + Y], [3.1, -8.5 + Y], [2.5, -6.8 + Y]], orange);
    for (const x of [-1.3, 1.9]) {
      if (up) oval(ctx, x + 0.4, -1.5, 1.2, 0.6, orange);
      else {
        box(ctx, x - 0.45, -2.2, 0.9, 1.8, 0.4, darker(orange, 0.1));
        oval(ctx, x + 0.5, -0.5, 1.45, 0.55, orange);
      }
    }
  },
  laternenkaefer(ctx, f) {
    const up = f % 2 === 0;
    for (const x of [-0.6, 1.4, 3]) stroke(ctx, '#1e2a24', 0.5, [[x, -3.2], [x - 0.7, -1.4], [x - 0.3, -0.8]]);
    oval(ctx, -3.6, -4, 3.7, 3, '#ffc24a');
    oval(ctx, -3.9, -4.1, 2.3, 1.9, '#fff2a8');
    poly(ctx, [[-1.4, -7.2], [3, -6.8], [4.3, -4.4], [1, -2.6], [-2.4, -4.1]], '#2a4a3a');
    stroke(ctx, '#5a9a7a', 0.45, [[-0.6, -6.4], [2.8, -5.8]]);
    oval(ctx, 4.8, -4.6, 1.9, 1.7, '#1e2a24');
    dot(ctx, 5.8, -5, 0.6, 0.6, '#bfffd0');
    stroke(ctx, '#1e2a24', 0.45, [[5.4, -6], [6.8, -8.6], [8.2, -9]]);
    stroke(ctx, '#1e2a24', 0.45, [[4.8, -6.1], [5.2, -8.8], [6.4, -9.8]]);
    ctx.save();
    ctx.globalAlpha *= 0.6;
    if (up) poly(ctx, [[0, -6.6], [-3.6, -12.6], [2, -11.6], [2.2, -6.8]], '#d8f0ff');
    else poly(ctx, [[0, -5.8], [-6, -7.6], [-4.4, -3.8], [1.2, -4.8]], '#d8f0ff');
    ctx.restore();
  },
  fuchsjunges(ctx, f) {
    const s = hstSchritt(f);
    const fur = '#d8742c';
    const cream = '#f6ecdc';
    const sock = '#3a2418';
    const tw = f === 5 ? -1 : 0; // Schnuppern: Schwanz hoch
    const bein = (x, ph, dark) => {
      const xx = x + s * ph * 1.3;
      const up = hstHub(f, ph) * 0.8;
      box(ctx, xx, -4.6 - up, 2, 4.4, 0.9, dark ? darker(fur, 0.18) : fur);
      box(ctx, xx - 0.1, -1.6 - up, 2.2, 1.6, 0.7, sock);
    };
    bein(-5.2, 1, true);
    bein(2.8, -1, true);
    poly(ctx, [[-5.6, -6.8], [-10.8, -10.2 + tw], [-13.6, -8.2 + tw], [-11.6, -5.2 + tw * 0.5], [-6.2, -4.6]], fur);
    oval(ctx, -12.8, -8.6 + tw, 1.9, 1.7, cream);
    oval(ctx, -0.8, -6.2, 6.4, 3.5, fur);
    oval(ctx, 1.2, -4.6, 4, 1.6, cream);
    bein(-3.4, -1, false);
    bein(4.4, 1, false);
    poly(ctx, [[3.2, -11.2], [3.6, -15.8], [6.2, -11.8]], fur);
    poly(ctx, [[5.8, -11.6], [7.6, -15.6], [8.4, -11]], fur);
    poly(ctx, [[6.4, -12], [7.5, -14.6], [7.9, -11.6]], '#3a2418');
    oval(ctx, 5.8, -9.2, 3.8, 3.3, fur);
    poly(ctx, [[7.4, -9.6], [11.8, -8.2], [7.8, -6.6]], cream);
    oval(ctx, 6.6, -7.7, 1.9, 1.2, cream);
    dot(ctx, 11.6, -8.25, 0.85, 0.75, '#1e1410');
    dot(ctx, 7.3, -9.8, 0.8, 0.95, '#1e1410');
    dot(ctx, 7.5, -10.1, 0.3, 0.3, '#ffffff');
  },
  sonnenjunges(ctx, f) {
    const s = hstSchritt(f);
    const fur = '#d0962e';
    const cream = '#f6e4bc';
    const mane = '#b05a26';
    const paw = '#e2c088';
    const tw = f === 5 ? -1.2 : 0; // Schnuppern: Schwanz hoch
    const bein = (x, ph, dark) => {
      const xx = x + s * ph * 1.3;
      const up = hstHub(f, ph) * 0.8;
      box(ctx, xx, -4.6 - up, 2.2, 4.4, 0.9, dark ? darker(fur, 0.18) : fur);
      box(ctx, xx - 0.1, -1.5 - up, 2.4, 1.5, 0.7, paw);
    };
    bein(-5.2, 1, true);
    bein(2.8, -1, true);
    poly(ctx, [[-5.8, -6.6], [-10.4, -9.8 + tw], [-11.1, -9 + tw], [-6.2, -5.2]], fur);
    oval(ctx, -11.4, -10.1 + tw, 1.6, 1.7, mane);
    oval(ctx, -0.8, -6.2, 6.4, 3.6, fur);
    oval(ctx, 1.2, -4.6, 4, 1.6, cream);
    bein(-3.4, -1, false);
    bein(4.4, 1, false);
    oval(ctx, 5.4, -9.4, 5, 4.7, mane);
    oval(ctx, 4.4, -13.1, 1.5, 1.5, fur);
    oval(ctx, 7.8, -13.2, 1.5, 1.5, fur);
    oval(ctx, 7.8, -13.2, 0.8, 0.8, cream);
    oval(ctx, 6.4, -9.4, 3.9, 3.5, fur);
    oval(ctx, 9.1, -8.2, 2.2, 1.6, cream);
    dot(ctx, 11, -8.7, 0.8, 0.7, '#6a3a28');
    dot(ctx, 7.7, -10.2, 0.8, 0.95, '#2a1a10');
    dot(ctx, 7.9, -10.5, 0.3, 0.3, '#ffffff');
  },
  glutsalamander(ctx, f) {
    // seit 15.89 etwas höher auf gespreizten Beinen mit Füßen (vorher lag er fast flach)
    const s = hstSchritt(f);
    const skin = '#4a1c16';
    const Y = -0.8;
    // Zehen glühen wie die Flecken (im Pixel-Stil sonst dunkel auf dunkel)
    const bein = (x, ph, col) => {
      const dx = s * ph * 1.4;
      const up = hstHub(f, ph) * 0.7;
      box(ctx, x + dx, -3.4 - up, 1.6, 3, 0.7, col);
      oval(ctx, x + dx + 1.3, -0.45 - up, 1.25, 0.5, col);
      dot(ctx, x + dx + 2.1, -0.45 - up, 0.5, 0.4, '#ff8a2a');
    };
    bein(-4.4, 1, darker(skin, 0.25));
    bein(4, -1, darker(skin, 0.25));
    poly(ctx, [[-5, -4.8 + Y], [-9, -5.4 + s * 0.5 + Y], [-13.5, -4.2 + s + Y], [-16, -2.6 + s + Y * 0.5], [-13, -2.8 + s * 0.8 + Y * 0.6], [-8.6, -2.6 + Y], [-5, -2.4 + Y]], skin);
    oval(ctx, 0, -3.7 + Y, 6.4, 2.4, skin);
    oval(ctx, 7.2, -4.1 + Y, 3, 2.1, skin);
    bein(-2.6, -1, darker(skin, 0.1));
    bein(5, 1, darker(skin, 0.1));
    for (const [x, y, r] of [[-3, -4.7, 1], [0.4, -5.1, 1.1], [3.4, -4.7, 0.9], [-7.8, -4.5, 0.7], [-11.4, -3.6, 0.55], [7, -5.3, 0.6]]) {
      dot(ctx, x, y + Y, r, r * 0.8, '#ff8a2a');
      dot(ctx, x, y + Y, r * 0.5, r * 0.4, '#ffd27a');
    }
    dot(ctx, 8.6, -4.9 + Y, 0.75, 0.75, '#ffd34d');
    dot(ctx, 8.75, -4.9 + Y, 0.3, 0.55, '#1a0a06');
    stroke(ctx, '#2a0c08', 0.4, [[8.4, -3.1 + Y], [10, -3.4 + Y]]);
  },
  kristallgeist(ctx, f) {
    const a = f % 2 ? 0.7 : -0.5;
    poly(ctx, [[-7, -9 + a], [-6, -11.6 + a], [-5.1, -9 + a], [-6, -7.2 + a]], '#a8ecff');
    poly(ctx, [[0, -17], [4.6, -10.6], [3.8, -4], [0, -0.4], [-3.8, -4], [-4.6, -10.6]], '#7fd8f0');
    poly(ctx, [[0, -17], [4.6, -10.6], [0.6, -9.4]], '#c8f4ff');
    poly(ctx, [[0, -0.4], [3.8, -4], [0.6, -9.4]], '#4aa8d0');
    stroke(ctx, '#e8fcff', 0.4, [[0, -16.6], [0.6, -9.4], [0, -0.8]]);
    dot(ctx, -1.3, -9, 0.75, 1, '#14304a');
    dot(ctx, 1.7, -9, 0.75, 1, '#14304a');
    stroke(ctx, '#14304a', 0.45, [[-0.6, -6.9], [0.25, -6.3], [1.1, -6.9]]);
    poly(ctx, [[5.4, -5 - a], [6.2, -7.2 - a], [7, -5 - a], [6.2, -3.4 - a]], '#a8ecff');
  },
  schneehase(ctx, f) {
    const sprung = f % 2 === 1;
    const white = '#f2f5fa';
    const shade = '#d6dde8';
    const tip = '#7a8698';
    const pink = '#f2b8c4';
    if (sprung) {
      oval(ctx, -5.8, -3.6, 3.8, 1.6, shade);
      oval(ctx, 0, -6.2, 6.4, 4, white);
      oval(ctx, 5.2, -3.4, 1.4, 2.4, white);
    } else {
      oval(ctx, -3, -2.2, 4.4, 2.2, shade);
      oval(ctx, -0.6, -5.6, 5.4, 5, white);
      oval(ctx, 3.4, -1.6, 1.4, 1.6, white);
    }
    oval(ctx, sprung ? -6.6 : -5.8, sprung ? -7.6 : -6.6, 1.7, 1.7, '#ffffff');
    const hx = sprung ? 6.4 : 4;
    const hy = sprung ? -9.4 : -10.8;
    const ohr = (dx, col) => {
      poly(ctx, [[hx - 1.6 + dx, hy - 2], [hx - 4.6 + dx, hy - 9.6], [hx - 2.4 + dx, hy - 10.2], [hx - 0.2 + dx, hy - 2.6]], col);
      poly(ctx, [[hx - 4.2 + dx, hy - 8.6], [hx - 4.6 + dx, hy - 9.6], [hx - 2.4 + dx, hy - 10.2], [hx - 2.3 + dx, hy - 9]], tip);
    };
    ohr(-1.2, shade);
    oval(ctx, hx, hy, 3.5, 3.1, white);
    ohr(0.6, white);
    poly(ctx, [[hx - 1.1, hy - 3], [hx - 3.4, hy - 8.4], [hx - 2.6, hy - 8.6], [hx - 0.6, hy - 3.2]], pink);
    dot(ctx, hx + 1.3, hy - 0.4, 0.9, 1.05, '#2a2430');
    dot(ctx, hx + 1.55, hy - 0.8, 0.32, 0.32, '#ffffff');
    dot(ctx, hx + 3.3, hy + 0.6, 0.6, 0.5, pink);
  },
  mondmotte(ctx, f) {
    // von vorn oben: Flügelpaare links und rechts (Bild 0 ausgebreitet, Bild 1 hochgeschlagen), Leib in der Mitte
    const auf = f % 2 === 0;
    const wing = '#cfeedd';
    const hind = '#b8dcd0';
    const spot = '#8a6ab8';
    const body = '#f4eee4';
    for (const sx of [-1, 1]) {
      const X = (x) => x * sx;
      if (auf) {
        poly(ctx, [[X(0.8), -6.6], [X(7.4), -4.6], [X(8.2), -1.6], [X(3.4), -3.4]], hind);
        poly(ctx, [[X(0.8), -8], [X(5.4), -14.2], [X(10.6), -12.8], [X(9.4), -7.6], [X(1.4), -6.6]], wing);
        oval(ctx, X(6.4), -10.6, 1.7, 1.7, spot);
        dot(ctx, X(6.4), -10.6, 0.7, 0.7, '#f4eee4');
      } else {
        poly(ctx, [[X(0.8), -6.8], [X(4.4), -5.4], [X(4.8), -2.8], [X(2), -4.2]], hind);
        poly(ctx, [[X(0.8), -8.2], [X(2.6), -16.6], [X(6.4), -16.2], [X(5.4), -9.4], [X(1.4), -6.8]], wing);
        oval(ctx, X(3.8), -12.8, 1.2, 1.5, spot);
        dot(ctx, X(3.8), -12.8, 0.5, 0.6, '#f4eee4');
      }
      stroke(ctx, '#c8a878', 0.5, [[X(0.5), -10.6], [X(1.6), -13.2], [X(3), -14]]);
      for (const [x, y] of [[1.1, -11.8], [1.6, -12.8], [2.3, -13.6]]) stroke(ctx, '#c8a878', 0.35, [[X(x), y], [X(x + 0.8), y + 0.3]]);
    }
    oval(ctx, 0, -5.2, 1.6, 3.4, body);
    for (const y of [-6.4, -5, -3.6]) stroke(ctx, '#d8ccb8', 0.4, [[-1.3, y], [1.3, y]]);
    oval(ctx, 0, -8.6, 2, 1.9, body);
    oval(ctx, 0, -10.4, 1.4, 1.3, '#e8dcc8');
    dot(ctx, -0.6, -10.5, 0.42, 0.5, '#1a1410');
    dot(ctx, 0.6, -10.5, 0.42, 0.5, '#1a1410');
  },
  pilzling(ctx, f) {
    // seit 15.89 auf zwei Beinchen mit Schuhen, beim Laufen watschelnd zur Seite des Standbeins geneigt
    const s = hstSchritt(f);
    const stem = '#efe4cc';
    ctx.save();
    if (s) ctx.rotate(s * 0.07);
    for (const [x, ph] of [[-1.7, 1], [1.6, -1]]) {
      const dx = s * ph * 0.9;
      const up = hstHub(f, ph) * 0.8;
      box(ctx, x + dx - 0.85, -3.6 - up, 1.7, 3, 0.8, darker(stem, 0.14));
      oval(ctx, x + dx + 0.45, -0.85 - up, 1.7, 0.85, '#8a6a4a');
    }
    box(ctx, -3.2, -9.8, 6.6, 7.2, 2.6, stem);
    oval(ctx, 3.7, -5.8 + s * 0.5, 1, 1.4, stem);
    dot(ctx, 1, -7, 0.6, 0.8, '#2a1e18');
    dot(ctx, 2.9, -7, 0.6, 0.8, '#2a1e18');
    dot(ctx, 0.2, -5.8, 0.7, 0.4, '#f0a898');
    stroke(ctx, '#2a1e18', 0.4, [[1.4, -5.6], [2, -5.2], [2.6, -5.6]]);
    paintShape(ctx, () => { ctx.beginPath(); ctx.ellipse(0, -8.8, 7.8, 6.4, 0, Math.PI, 0); ctx.closePath(); }, '#c8342a', -7.8, -15.2, 15.6, 6.4);
    for (const [x, y, r] of [[-3.8, -11.8, 1.25], [0.6, -13.6, 1.4], [4.3, -11.1, 1.1], [-1.4, -10.2, 0.8]]) dot(ctx, x, y, r, r * 0.8, '#f6eee0');
    stroke(ctx, '#8a2018', 0.6, [[-7.6, -8.9], [7.6, -8.9]]);
    ctx.restore();
  },
  wolkenschaf(ctx, f) {
    const s = f % 2 ? 0.45 : -0.45;
    for (const [x, k] of [[-3.6, 1], [-1.2, -1], [1.8, 1], [4, -1]]) box(ctx, x, -3.8 + s * k, 1.2, 3.4, 0.5, '#3a3438');
    for (const [x, y, r] of [[-5, -7.2, 3.2], [-2, -9.6, 3.6], [1.8, -9.8, 3.4], [4.4, -7.6, 3], [-4, -5.2, 2.6], [3.6, -5.2, 2.6], [0, -6.2, 4.4]]) oval(ctx, x, y, r, r * 0.9, '#f4f4f8');
    oval(ctx, 6.6, -8.4, 2.6, 2.2, '#3a3438');
    oval(ctx, 5.2, -10.3, 1.3, 0.7, '#3a3438');
    dot(ctx, 7.4, -8.9, 0.65, 0.75, '#ffffff');
    dot(ctx, 7.6, -8.9, 0.32, 0.42, '#1a1418');
    oval(ctx, 5.6, -10.8, 1.7, 1.3, '#f4f4f8');
  }
};

// --- 3D: Modelle (Blick nach +z), Knochen wie unten; in HST.K3-facher Größe gebaut ------------------------------------
// 0 Wurzel, 1 Körper, 2 Kopf, 3–6 Beine (vorn links, vorn rechts, hinten links, hinten rechts), 7 Schwanz,
// 8/9 Flügel bzw. Splitter links/rechts, 10 Ohren
const HB = { root: 0, body: 1, head: 2, vl: 3, vr: 4, hl: 5, hr: 6, tail: 7, fl: 8, fr: 9, ohr: 10 };
function hstRig(o) {
  const K = HST.K3;
  const s = (v) => v.map((x) => x * K);
  const by = o.by;
  const hp = o.head;
  const lx = o.lx || 0.05;
  const ly = o.ly != null ? o.ly : by * 0.75;
  const w = o.w || [0.04, by + 0.04, 0];
  return rigOf([
    [[0, 0, 0], -1],
    [s([0, by, 0]), 0],
    [s(hp), 1],
    [s([lx, ly, o.lzf != null ? o.lzf : 0.07]), 1], [s([-lx, ly, o.lzf != null ? o.lzf : 0.07]), 1],
    [s([lx, ly, o.lzb != null ? o.lzb : -0.07]), 1], [s([-lx, ly, o.lzb != null ? o.lzb : -0.07]), 1],
    [s(o.tail || [0, by, -0.14]), 1],
    [s(w), 1], [s([-w[0], w[1], w[2]]), 1],
    [s([hp[0], hp[1] + 0.05, hp[2]]), 2]
  ]);
}
// Teile in HST.K3-facher Größe anfügen (Lage, Drehung, Größe aus o wie bei adder)
function hstAdder(b) {
  const SK = new THREE.Matrix4().makeScale(HST.K3, HST.K3, HST.K3);
  return (geo, color, o = {}) => {
    const oo = Object.assign({ noShadow: true }, o, { m: SK.clone().multiply(partMatrix(o)) });
    return b.add(geo, color, oo);
  };
}
const hstOkta = () => geo3('hst:okta', () => new THREE.OctahedronGeometry(1, 0));
const HST_BAU3 = {
  igelchen(b) {
    // seit 15.89 höher auf eigenen Beinchen mit dunklen Pfoten: vorher lag der Bauch am Boden und die Füße steckten
    // unter dem Stachelkleid („halb im Boden“)
    const A = hstAdder(b);
    const rig = hstRig({ by: 0.13, head: [0, 0.13, 0.135], lx: 0.064, ly: 0.105, lzf: 0.078, lzb: -0.072, tail: [0, 0.12, -0.16] });
    A(ball(12), '#d9b48a', { bone: HB.body, p: [0, 0.128, 0.02], s: [0.1, 0.07, 0.142] });
    A(cap3(0.15, Math.PI * 0.53), '#5a4030', { bone: HB.body, p: [0, 0.112, -0.022], s: [0.95, 0.93, 1.1], shade: 0.15 });
    for (let i = 0; i < 3; i++) {
      const th = 0.3 + i * 0.36;
      const n = 7 + i * 3;
      for (let j = 0; j < n; j++) {
        const ph = (j / n) * Math.PI * 2;
        const d = [Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph) - 0.25];
        if (d[2] > 0.45) continue;
        const p = [d[0] * 0.142, 0.112 + d[1] * 0.142, -0.022 + d[2] * 0.162];
        pointAt3(A, horn3(0.07, 0.016, 5), (i + j) % 3 ? '#4a3426' : '#8a6a4a', p, [d[0], d[1] + 0.2, d[2] - 0.5], { bone: HB.body });
      }
    }
    pointAt3(A, horn3(0.09, 0.045, 8), '#e2c49c', [0, 0.128, 0.122], [0, -0.15, 1], { bone: HB.head });
    A(sphere3(0.017, 6, 4), '#1e1410', { bone: HB.head, p: [0, 0.116, 0.209] });
    for (const sx of [-1, 1]) {
      A(sphere3(0.014, 6, 4), '#1e1410', { bone: HB.head, p: [sx * 0.04, 0.158, 0.148] });
      A(ball(6), '#c8a07a', { bone: HB.ohr, p: [sx * 0.058, 0.186, 0.1], s: [0.022, 0.02, 0.01] });
    }
    for (const [bn, x, z] of [[HB.vl, 0.064, 0.078], [HB.vr, -0.064, 0.078], [HB.hl, 0.064, -0.072], [HB.hr, -0.064, -0.072]]) {
      A(limb3(0.09, 0.021, 0.017, 6), '#7a5640', { bone: bn, p: [x, 0.105, z] });
      A(ball(6), '#3a2a20', { bone: bn, p: [x, 0.015, z + 0.012], s: [0.025, 0.015, 0.033] });
    }
    return { rig, height: 0.32 * HST.K3, family: 'pet', blob: 0.24 * HST.K3 };
  },
  eulenkueken(b) {
    // seit 15.89 auf kurzen Beinchen, die Füße mit den Zehen stehen vor dem Bauch
    const A = hstAdder(b);
    const plum = '#a49a8e';
    const wing = '#8a7e72';
    const orange = '#e08a2a';
    const rig = hstRig({ by: 0.155, head: [0, 0.265, 0.01], lx: 0.036, ly: 0.054, lzf: 0.03, lzb: 0.03, w: [0.09, 0.205, 0] });
    A(ball(14), plum, { bone: HB.body, p: [0, 0.155, 0], s: [0.105, 0.112, 0.1], top: darker(plum, 0.12), topK: 0.4 });
    A(ball(12), '#e6ddd0', { bone: HB.body, p: [0, 0.14, 0.045], s: [0.078, 0.085, 0.065] });
    A(ball(14), plum, { bone: HB.head, p: [0, 0.285, 0.01], s: [0.1, 0.088, 0.09] });
    A(ball(12), '#d8cfc2', { bone: HB.head, p: [0, 0.277, 0.055], s: [0.082, 0.064, 0.045] });
    for (const sx of [-1, 1]) {
      A(sphere3(0.027, 10, 8), '#f6d24a', { bone: HB.head, p: [sx * 0.036, 0.285, 0.088] });
      A(sphere3(0.016, 8, 6), '#1a1410', { bone: HB.head, p: [sx * 0.036, 0.285, 0.107] });
      A(sphere3(0.006, 5, 4), '#ffffff', { bone: HB.head, p: [sx * 0.03, 0.294, 0.12], mat: 'glow' });
      pointAt3(A, horn3(0.05, 0.02, 5), wing, [sx * 0.055, 0.35, 0.0], [sx * 0.35, 1, -0.05], { bone: HB.ohr });
      A(ball(10), wing, { bone: sx > 0 ? HB.fl : HB.fr, p: [sx * 0.098, 0.165, -0.01], s: [0.026, 0.07, 0.058] });
      const bn = sx > 0 ? HB.vl : HB.vr;
      A(limb3(0.038, 0.011, 0.009, 5), darker(orange, 0.08), { bone: bn, p: [sx * 0.036, 0.054, 0.03] });
      A(ball(6), orange, { bone: bn, p: [sx * 0.036, 0.012, 0.045], s: [0.027, 0.011, 0.034] });
    }
    pointAt3(A, horn3(0.035, 0.012, 5), orange, [0, 0.265, 0.098], [0, -0.7, 1], { bone: HB.head });
    return { rig, height: 0.38 * HST.K3, family: 'pet', blob: 0.2 * HST.K3 };
  },
  laternenkaefer(b) {
    const A = hstAdder(b);
    const dark = '#1e2a24';
    const rig = hstRig({ by: 0.08, head: [0, 0.085, 0.09], lx: 0.03, w: [0.025, 0.115, 0.01] });
    A(ball(10), '#2a4a3a', { bone: HB.body, p: [0, 0.095, 0.02], s: [0.052, 0.036, 0.066], shine: 0.8 });
    A(ball(10), '#ffc24a', { bone: HB.body, p: [0, 0.08, -0.066], s: [0.048, 0.042, 0.058], mat: 'glow' });
    A(ball(8), '#fff2a8', { bone: HB.body, p: [0, 0.08, -0.07], s: [0.03, 0.028, 0.038], mat: 'glow' });
    A(ball(8), dark, { bone: HB.head, p: [0, 0.087, 0.09], s: [0.028, 0.026, 0.028] });
    for (const sx of [-1, 1]) {
      A(sphere3(0.008, 6, 4), '#bfffd0', { bone: HB.head, p: [sx * 0.017, 0.096, 0.11], mat: 'glow' });
      A(tube3([[sx * 0.012, 0.105, 0.1], [sx * 0.03, 0.15, 0.14], [sx * 0.05, 0.16, 0.165]], 0.004, 0.003, 6, 4), dark, { bone: HB.head });
      A(ball(8), '#d8f0ff', { bone: sx > 0 ? HB.fl : HB.fr, p: [sx * 0.075, 0.118, -0.005], s: [0.068, 0.005, 0.034], mat: 'aura' });
      for (const z of [-0.025, 0.012, 0.045]) limbBetween(A, [sx * 0.03, 0.07, z], [sx * 0.055, 0.035, z + 0.01], 0.005, 0.004, dark, { bone: HB.body, seg: 4 });
    }
    return { rig, height: 0.2 * HST.K3, family: 'pet', blob: 0.12 * HST.K3 };
  },
  fuchsjunges(b) {
    const A = hstAdder(b);
    const fur = '#d8742c';
    const cream = '#f6ecdc';
    const sock = '#3a2418';
    const rig = hstRig({ by: 0.19, head: [0, 0.26, 0.13], lx: 0.045, ly: 0.15, lzf: 0.08, lzb: -0.08, tail: [0, 0.21, -0.12] });
    A(ball(12), fur, { bone: HB.body, p: [0, 0.19, 0], s: [0.072, 0.075, 0.14], top: darker(fur, 0.15), topK: 0.5 });
    A(ball(10), cream, { bone: HB.body, p: [0, 0.165, 0.07], s: [0.052, 0.05, 0.065] });
    for (const [bn, x, z] of [[HB.vl, 0.045, 0.08], [HB.vr, -0.045, 0.08], [HB.hl, 0.045, -0.08], [HB.hr, -0.045, -0.08]]) {
      A(limb3(0.13, 0.022, 0.019, 7), fur, { bone: bn, p: [x, 0.15, z] });
      A(ball(6), sock, { bone: bn, p: [x, 0.02, z + 0.006], s: [0.023, 0.02, 0.03] });
    }
    A(ball(12), fur, { bone: HB.head, p: [0, 0.27, 0.14], s: [0.082, 0.072, 0.078] });
    pointAt3(A, horn3(0.08, 0.038, 8), cream, [0, 0.255, 0.19], [0, -0.1, 1], { bone: HB.head });
    A(sphere3(0.014, 6, 4), '#1e1410', { bone: HB.head, p: [0, 0.248, 0.27] });
    for (const sx of [-1, 1]) {
      A(sphere3(0.014, 6, 4), '#1e1410', { bone: HB.head, p: [sx * 0.034, 0.285, 0.2] });
      A(ball(6), cream, { bone: HB.head, p: [sx * 0.045, 0.252, 0.18], s: [0.03, 0.02, 0.024] });
      pointAt3(A, horn3(0.085, 0.03, 6), fur, [sx * 0.045, 0.32, 0.12], [sx * 0.35, 1, -0.1], { bone: HB.ohr });
      pointAt3(A, horn3(0.05, 0.017, 5), sock, [sx * 0.047, 0.336, 0.13], [sx * 0.35, 1, -0.1], { bone: HB.ohr });
    }
    A(tube3([[0, 0.21, -0.12], [0, 0.27, -0.21], [0, 0.29, -0.29]], 0.04, 0.03, 10, 7), fur, { bone: HB.tail });
    A(ball(8), cream, { bone: HB.tail, p: [0, 0.295, -0.3], s: [0.034, 0.034, 0.04] });
    return { rig, height: 0.38 * HST.K3, family: 'pet', blob: 0.3 * HST.K3 };
  },
  sonnenjunges(b) {
    // seit 16.11 (ruf.js): ein junger Sonnenlöwe – runder Kopf mit kurzer Schnauze, runde Ohren, ein Kranz aus
    // Mähnenflaum um das Gesicht (wie eine kleine Sonne), dünner Schwanz mit dunkler Quaste, helle Pfoten
    const A = hstAdder(b);
    const fur = '#d0962e';
    const cream = '#f6e4bc';
    const mane = '#b05a26';
    const paw = '#e2c088';
    const rig = hstRig({ by: 0.18, head: [0, 0.26, 0.13], lx: 0.047, ly: 0.145, lzf: 0.08, lzb: -0.08, tail: [0, 0.2, -0.13] });
    A(ball(12), fur, { bone: HB.body, p: [0, 0.18, 0], s: [0.078, 0.078, 0.14], top: darker(fur, 0.12), topK: 0.5 });
    A(ball(10), cream, { bone: HB.body, p: [0, 0.155, 0.06], s: [0.055, 0.05, 0.07] });
    for (const [bn, x, z] of [[HB.vl, 0.047, 0.08], [HB.vr, -0.047, 0.08], [HB.hl, 0.047, -0.08], [HB.hr, -0.047, -0.08]]) {
      A(limb3(0.125, 0.026, 0.023, 7), fur, { bone: bn, p: [x, 0.145, z] });
      A(ball(6), paw, { bone: bn, p: [x, 0.022, z + 0.008], s: [0.028, 0.022, 0.034] });
    }
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      A(ball(6), mane, { bone: HB.head, p: [Math.cos(a) * 0.074, 0.27 + Math.sin(a) * 0.068, 0.112], s: [0.033, 0.033, 0.03] });
    }
    A(ball(12), fur, { bone: HB.head, p: [0, 0.27, 0.145], s: [0.08, 0.074, 0.074] });
    A(ball(10), cream, { bone: HB.head, p: [0, 0.248, 0.205], s: [0.042, 0.032, 0.03] });
    A(sphere3(0.013, 6, 4), '#6a3a28', { bone: HB.head, p: [0, 0.262, 0.234] });
    for (const sx of [-1, 1]) {
      A(sphere3(0.014, 6, 4), '#2a1a10', { bone: HB.head, p: [sx * 0.032, 0.285, 0.205] });
      A(ball(8), fur, { bone: HB.ohr, p: [sx * 0.058, 0.335, 0.13], s: [0.028, 0.028, 0.014] });
      A(ball(6), cream, { bone: HB.ohr, p: [sx * 0.058, 0.333, 0.14], s: [0.016, 0.016, 0.008] });
    }
    A(tube3([[0, 0.2, -0.13], [0, 0.23, -0.22], [0, 0.3, -0.27]], 0.018, 0.013, 10, 6), fur, { bone: HB.tail });
    A(ball(8), mane, { bone: HB.tail, p: [0, 0.31, -0.28], s: [0.03, 0.034, 0.03] });
    return { rig, height: 0.38 * HST.K3, family: 'pet', blob: 0.3 * HST.K3 };
  },
  glutsalamander(b) {
    // seit 15.89 ein Stück höher auf den gespreizten Beinen (vorher lag der Bauch fast am Boden)
    const A = hstAdder(b);
    const skin = '#4a1c16';
    const Y = 0.014;
    const rig = hstRig({ by: 0.06 + Y, head: [0, 0.065 + Y, 0.18], lx: 0.05, ly: 0.05 + Y, lzf: 0.1, lzb: -0.06, tail: [0, 0.06 + Y, -0.11] });
    A(ball(12), skin, { bone: HB.body, p: [0, 0.06 + Y, 0.03], s: [0.058, 0.04, 0.15], top: darker(skin, 0.12), topK: 0.5 });
    A(ball(10), skin, { bone: HB.head, p: [0, 0.065 + Y, 0.2], s: [0.048, 0.034, 0.064] });
    A(tube3([[0, 0.06 + Y, -0.1], [0.03, 0.05 + Y, -0.2], [0, 0.04 + Y * 0.6, -0.3], [-0.04, 0.035 + Y * 0.3, -0.36]], 0.034, 0.008, 12, 7), skin, { bone: HB.tail });
    for (const [bn, sx, z] of [[HB.vl, 1, 0.1], [HB.vr, -1, 0.1], [HB.hl, 1, -0.06], [HB.hr, -1, -0.06]]) {
      limbBetween(A, [sx * 0.045, 0.05 + Y, z], [sx * 0.1, 0.012, z + 0.02], 0.016, 0.013, darker(skin, 0.15), { bone: bn, seg: 5 });
      A(ball(6), darker(skin, 0.2), { bone: bn, p: [sx * 0.105, 0.008, z + 0.025], s: [0.022, 0.008, 0.022] });
    }
    for (const [x, y, z, r] of [[0.03, 0.09, 0.08, 0.017], [-0.03, 0.095, 0, 0.019], [0.025, 0.092, -0.07, 0.015], [0, 0.07, -0.2, 0.011], [-0.012, 0.058, -0.29, 0.008], [0.02, 0.088, 0.2, 0.011], [-0.02, 0.088, 0.19, 0.009]]) {
      A(sphere3(r, 6, 4), '#ff8a2a', { bone: z > 0.15 ? HB.head : z < -0.12 ? HB.tail : HB.body, p: [x, y + (z < -0.12 ? Y * 0.5 : Y), z], mat: 'glow' });
    }
    for (const sx of [-1, 1]) A(sphere3(0.011, 6, 4), '#ffd34d', { bone: HB.head, p: [sx * 0.034, 0.083 + Y, 0.235], mat: 'glow' });
    return { rig, height: 0.16 * HST.K3, family: 'pet', blob: 0.28 * HST.K3 };
  },
  kristallgeist(b) {
    const A = hstAdder(b);
    const rig = hstRig({ by: 0.2, head: [0, 0.22, 0.04], w: [0.16, 0.24, 0] });
    A(hstOkta(), '#3a9ed0', { bone: HB.body, p: [0, 0.2, 0], s: [0.09, 0.17, 0.09], shine: 1 });
    A(hstOkta(), '#1e5a80', { bone: HB.body, p: [0, 0.2, 0], s: [0.104, 0.19, 0.104], mat: 'aura' });
    A(hstOkta(), '#bff4ff', { bone: HB.body, p: [0.022, 0.25, 0.04], s: [0.02, 0.05, 0.02], mat: 'glow' });
    for (const sx of [-1, 1]) {
      A(sphere3(0.012, 6, 4), '#14304a', { bone: HB.head, p: [sx * 0.024, 0.228, 0.062] });
      A(hstOkta(), '#a8ecff', { bone: sx > 0 ? HB.fl : HB.fr, p: [sx * 0.16, 0.24, 0], s: [0.024, 0.044, 0.024], mat: 'glow' });
    }
    A(torus3(0.016, 0.004, Math.PI, 3, 8), '#14304a', { bone: HB.head, p: [0, 0.206, 0.062], r: [0, 0, Math.PI] });
    return { rig, height: 0.4 * HST.K3, family: 'pet', blob: 0.18 * HST.K3 };
  },
  schneehase(b) {
    const A = hstAdder(b);
    const white = '#f2f5fa';
    const rig = hstRig({ by: 0.12, head: [0, 0.22, 0.09], lx: 0.05, ly: 0.06, lzf: 0.08, lzb: -0.05, tail: [0, 0.14, -0.12] });
    A(ball(12), white, { bone: HB.body, p: [0, 0.125, -0.01], s: [0.092, 0.1, 0.13], shade: 0.15 });
    A(ball(12), white, { bone: HB.head, p: [0, 0.22, 0.1], s: [0.068, 0.062, 0.074] });
    for (const sx of [-1, 1]) {
      limbBetween(A, [sx * 0.028, 0.26, 0.085], [sx * 0.06, 0.42, 0.05], 0.022, 0.017, white, { bone: HB.ohr });
      A(ball(6), '#7a8698', { bone: HB.ohr, p: [sx * 0.061, 0.426, 0.05], s: [0.017, 0.024, 0.015] });
      A(sphere3(0.013, 6, 4), '#2a2430', { bone: HB.head, p: [sx * 0.044, 0.235, 0.148] });
      A(ball(8), white, { bone: sx > 0 ? HB.vl : HB.vr, p: [sx * 0.04, 0.03, 0.1], s: [0.022, 0.03, 0.026] });
      A(ball(8), '#dfe6ef', { bone: sx > 0 ? HB.hl : HB.hr, p: [sx * 0.06, 0.032, -0.04], s: [0.03, 0.03, 0.07] });
    }
    A(sphere3(0.01, 6, 4), '#f2b8c4', { bone: HB.head, p: [0, 0.22, 0.174] });
    A(ball(8), '#ffffff', { bone: HB.tail, p: [0, 0.15, -0.135], s: [0.034, 0.034, 0.034] });
    return { rig, height: 0.44 * HST.K3, family: 'pet', blob: 0.26 * HST.K3 };
  },
  mondmotte(b) {
    const A = hstAdder(b);
    const wing = '#cfeedd';
    const body = '#f4eee4';
    const rig = hstRig({ by: 0.1, head: [0, 0.11, 0.07], lx: 0.02, w: [0.022, 0.12, 0.015] });
    A(ball(10), body, { bone: HB.body, p: [0, 0.1, -0.035], s: [0.03, 0.03, 0.07] });
    A(ball(10), body, { bone: HB.body, p: [0, 0.11, 0.032], s: [0.038, 0.036, 0.036] });
    A(ball(8), '#e8dcc8', { bone: HB.head, p: [0, 0.115, 0.074], s: [0.022, 0.022, 0.022] });
    for (const sx of [-1, 1]) {
      const W = sx > 0 ? HB.fl : HB.fr;
      A(sphere3(0.008, 6, 4), '#1a1410', { bone: HB.head, p: [sx * 0.013, 0.12, 0.09] });
      A(tube3([[sx * 0.008, 0.13, 0.08], [sx * 0.03, 0.17, 0.11], [sx * 0.05, 0.18, 0.12]], 0.005, 0.003, 6, 4), '#c8a878', { bone: HB.head });
      A(ball(10), wing, { bone: W, p: [sx * 0.09, 0.125, 0.03], s: [0.085, 0.006, 0.055], r: [0, sx * 0.3, 0] });
      A(ball(8), '#8a6ab8', { bone: W, p: [sx * 0.1, 0.132, 0.035], s: [0.018, 0.003, 0.018] });
      A(ball(10), darker(wing, 0.08), { bone: W, p: [sx * 0.068, 0.12, -0.05], s: [0.06, 0.006, 0.045], r: [0, -sx * 0.4, 0] });
    }
    return { rig, height: 0.24 * HST.K3, family: 'pet', blob: 0.14 * HST.K3 };
  },
  pilzling(b) {
    // seit 15.89 auf zwei Beinchen mit Schuhen (vorher stand der Stiel am Boden, die Füße steckten darunter)
    const A = hstAdder(b);
    const rig = hstRig({ by: 0.135, head: [0, 0.225, 0], lx: 0.033, ly: 0.075, lzf: 0.012, lzb: 0.012, w: [0.072, 0.15, 0] });
    A(cyl3(0.058, 0.066, 0.13, 12), '#efe4cc', { bone: HB.body, p: [0, 0.135, 0] });
    A(cap3(0.13, Math.PI * 0.5), '#c8342a', { bone: HB.head, p: [0, 0.195, 0], s: [1, 0.72, 1], shade: 0.1 });
    for (const [x, y, z] of [[0.05, 0.275, 0.06], [-0.06, 0.265, 0.04], [0, 0.287, -0.02], [0.07, 0.245, -0.07], [-0.07, 0.25, -0.06], [0, 0.255, 0.095]]) {
      A(ball(6), '#f6eee0', { bone: HB.head, p: [x, y, z], s: [0.02, 0.008, 0.02] });
    }
    A(cyl3(0.125, 0.125, 0.012, 14), '#e0c8b0', { bone: HB.head, p: [0, 0.197, 0] });
    for (const sx of [-1, 1]) {
      A(sphere3(0.01, 6, 4), '#2a1e18', { bone: HB.body, p: [sx * 0.024, 0.155, 0.06] });
      A(ball(6), '#efe4cc', { bone: sx > 0 ? HB.fl : HB.fr, p: [sx * 0.072, 0.125, 0.01], s: [0.016, 0.03, 0.016] });
      const bn = sx > 0 ? HB.vl : HB.vr;
      A(limb3(0.056, 0.019, 0.016, 6), '#e2d4b8', { bone: bn, p: [sx * 0.033, 0.075, 0.012] });
      A(ball(6), '#8a6a4a', { bone: bn, p: [sx * 0.033, 0.016, 0.024], s: [0.025, 0.016, 0.035] });
    }
    return { rig, height: 0.34 * HST.K3, family: 'pet', blob: 0.2 * HST.K3 };
  },
  wolkenschaf(b) {
    const A = hstAdder(b);
    const wool = '#f4f4f8';
    const face = '#3a3438';
    const rig = hstRig({ by: 0.17, head: [0, 0.2, 0.12], lx: 0.05, ly: 0.12, lzf: 0.06, lzb: -0.06 });
    for (const [x, y, z, r] of [[0, 0.18, 0, 0.1], [0.06, 0.2, 0.05, 0.065], [-0.06, 0.2, 0.05, 0.065], [0.07, 0.19, -0.06, 0.065], [-0.07, 0.19, -0.06, 0.065], [0, 0.25, -0.03, 0.07], [0, 0.15, -0.08, 0.06]]) {
      A(ball(10), wool, { bone: HB.body, p: [x, y, z], s: r, shade: 0.12 });
    }
    A(ball(10), face, { bone: HB.head, p: [0, 0.2, 0.14], s: [0.048, 0.045, 0.05] });
    A(ball(8), wool, { bone: HB.head, p: [0, 0.245, 0.125], s: [0.038, 0.026, 0.034] });
    for (const sx of [-1, 1]) {
      A(sphere3(0.011, 6, 4), '#ffffff', { bone: HB.head, p: [sx * 0.022, 0.21, 0.183], mat: 'glow' });
      A(ball(6), face, { bone: HB.ohr, p: [sx * 0.055, 0.225, 0.12], s: [0.03, 0.012, 0.018] });
    }
    for (const [bn, x, z] of [[HB.vl, 0.05, 0.06], [HB.vr, -0.05, 0.06], [HB.hl, 0.05, -0.06], [HB.hr, -0.05, -0.06]]) A(limb3(0.07, 0.012, 0.011, 6), face, { bone: bn, p: [x, 0.12, z] });
    return { rig, height: 0.34 * HST.K3, family: 'pet', blob: 0.2 * HST.K3 };
  }
};

// --- Die Tiere ---------------------------------------------------------------------------------------------------
// art: 'lauf' (Beine), 'hops' (springt), 'flug' (flattert, Flügel), 'schweb' (schwebt), seit 15.90 'mini' (Mini-Boss:
// Bild und Modell des Bosses mini.typ, in 2D mini.h2 Einheiten und in 3D mini.h3 hoch); licht: Leuchten in 2D
// bonus: Art des Bonus (HST_BONI), max: Wert auf Stufe 20; schritt: Weg in Pixeln je Doppelschritt (Läufer)
// seit 15.90 – start: gehört jeder Figur von Anfang an (nur das Igelchen); fund: woher das Tier kommt (vorher Erfolge,
// Tagesserie, Winterfest und Bosse):
//   art 'gebiet' (Monster der Gebiete zonen), 'nacht' (Monster bei Nacht, überall außer in Dungeons), 'dungeon' (Monster
//   in Dungeons), 'stein' (Seelensteine), 'boss' (genau dieser Boss, typ); chance je Versuch, sicher: spätestens nach so
//   vielen Versuchen ohne Fund (Glückszähler p.haustiere.gl). Farm-Tiere im Schnitt 2–4 Stunden gezieltes Farmen
//   (rund 500 Monster oder 25 Seelensteine je Stunde), Mini-Bosse im Schnitt 11 bzw. 15 Siege, sicher beim 2,5-Fachen.
const HAUSTIERE = [
  { id: 'igelchen', name: 'Igelchen', art: 'lauf', text: 'Rollt sich bei Gefahr zur Kugel – und beim Schlafen auch.', start: true, schatten: 7, bonus: 'monster', max: 0.05, schritt: 22 },
  { id: 'fuchsjunges', name: 'Fuchsjunges', art: 'lauf', text: 'Neugierig, flink und immer hungrig.', fund: { art: 'gebiet', zonen: ['wiesen', 'wald', 'daemmerwiesen'], chance: 1 / 1500, sicher: 3750 }, schatten: 9, bonus: 'gold', max: 0.05, schritt: 34 },
  { id: 'eulenkueken', name: 'Eulenküken', art: 'hops', text: 'Große Augen, kleiner Mut. Sieht nachts mehr als du.', fund: { art: 'nacht', chance: 1 / 1200, sicher: 3000 }, schatten: 6, bonus: 'ep', max: 0.06 },
  { id: 'laternenkaefer', name: 'Laternenkäfer', art: 'flug', text: 'Trägt sein eigenes Licht – praktisch in jeder Höhle.', fund: { art: 'dungeon', chance: 1 / 1200, sicher: 3000 }, schatten: 5.5, licht: ['#ffc24a', -3.6, -4, 9], bonus: 'splitter', max: 0.08 },
  { id: 'kristallgeist', name: 'Kristallgeist', art: 'schweb', text: 'Ein Splitter aus der Tiefe, der lächeln gelernt hat.', fund: { art: 'stein', chance: 1 / 70, sicher: 175 }, schatten: 6, licht: ['#7fe8ff', 0, -9, 11], bonus: 'stein', max: 0.08 },
  { id: 'schneehase', name: 'Schneehase', art: 'hops', text: 'Im Schnee fast unsichtbar – bis er niest.', fund: { art: 'gebiet', zonen: ['frost', 'nachtfrost'], chance: 1 / 1500, sicher: 3750 }, schatten: 7, bonus: 'tempo', max: 0.05 },
  { id: 'pilzling', name: 'Pilzling', art: 'lauf', text: 'Wächst nur, wenn ihn niemand ansieht.', fund: { art: 'gebiet', zonen: ['moor', 'schwarzmoor', 'nagadschungel'], chance: 1 / 1500, sicher: 3750 }, schatten: 7, bonus: 'regen', max: 0.005, schritt: 20 },
  { id: 'glutsalamander', name: 'Glutsalamander', art: 'lauf', text: 'Wärmt im Winter die Hände und im Sommer die Laune.', fund: { art: 'gebiet', zonen: ['vulkan', 'titanenkamm', 'aschewald'], chance: 1 / 1500, sicher: 3750 }, schatten: 10, licht: ['#ff7a2a', 0, -4.8, 8], bonus: 'abwehr', max: 0.06, schritt: 30 },
  { id: 'mondmotte', name: 'Mondmotte', art: 'flug', text: 'Fliegt nachts um jede Laterne – und um dich.', fund: { art: 'gebiet', zonen: ['seelenhain', 'nebelkueste'], chance: 1 / 1500, sicher: 3750 }, schatten: 6, bonus: 'ep', max: 0.08 },
  { id: 'wolkenschaf', name: 'Wolkenschaf', art: 'schweb', text: 'Weich wie eine Wolke und genauso schwer zu fangen.', fund: { art: 'gebiet', zonen: ['himmelsterrassen', 'donnerklamm'], chance: 1 / 1500, sicher: 3750 }, schatten: 7, bonus: 'abwehr', max: 0.08 },
  // Mini-Bosse (seit 15.90): Endbosse der Karten mit eigenem 3D-Modell (Feuerberg, Titanenkamm, Totenmoor) und die vier
  // Weltbosse – alle auf Karten, die beide Seiten erreichen
  { id: 'mini_ignar', name: 'Mini-Ignar', art: 'mini', mini: { typ: 'ignar', h2: 25, h3: 0.74 }, text: 'Ein Weltendrache im Taschenformat. Speit bisher nur warme Luft.', fund: { art: 'boss', typ: 'ignar', chance: 1 / 16, sicher: 40 }, schatten: 11, bonus: 'monster', max: 0.1, schritt: 30 },
  { id: 'mini_tarkon', name: 'Mini-Tarkon', art: 'mini', mini: { typ: 'tarkon', h2: 25, h3: 0.72 }, text: 'Grollt leise wie ein fernes Gewitter, wenn man ihn ärgert.', fund: { art: 'boss', typ: 'tarkon', chance: 1 / 16, sicher: 40 }, schatten: 10, bonus: 'pvpDef', max: 0.05, schritt: 28 },
  { id: 'mini_morrak', name: 'Mini-Morrak', art: 'mini', mini: { typ: 'morrak', h2: 25, h3: 0.72 }, text: 'Ein Lichkönig ohne Reich, aber mit sehr großer Krone.', fund: { art: 'boss', typ: 'morrak', chance: 1 / 16, sicher: 40 }, schatten: 9, bonus: 'pvpDmg', max: 0.05, schritt: 28 },
  { id: 'mini_varnhal', name: 'Mini-Varnhal', art: 'mini', mini: { typ: 'wb_kristall', h2: 24, h3: 0.7 }, text: 'Klirrt bei jedem Schritt wie ein Sack voller Kristalle.', fund: { art: 'boss', typ: 'wb_kristall', chance: 1 / 12, sicher: 30 }, schatten: 10, bonus: 'stein', max: 0.1, schritt: 28 },
  { id: 'mini_aurun', name: 'Mini-Aurun', art: 'mini', mini: { typ: 'wb_hain', h2: 22, h3: 0.62 }, text: 'Ein kleiner Seelenschemen, der im Dunkeln sanft schimmert.', fund: { art: 'boss', typ: 'wb_hain', chance: 1 / 12, sicher: 30 }, schatten: 8, bonus: 'boss', max: 0.08, schritt: 28 },
  { id: 'mini_morvath', name: 'Mini-Morvath', art: 'mini', mini: { typ: 'wb_riff', h2: 20, h3: 0.56 }, text: 'Kneift nur, wenn man ihn auf den Rücken dreht.', fund: { art: 'boss', typ: 'wb_riff', chance: 1 / 12, sicher: 30 }, schatten: 11, bonus: 'abwehr', max: 0.09, schritt: 26 },
  { id: 'mini_helyra', name: 'Mini-Helyra', art: 'mini', mini: { typ: 'wb_sonne', h2: 24, h3: 0.7 }, text: 'Strahlt wie die Mittagssonne – auch um Mitternacht.', fund: { art: 'boss', typ: 'wb_sonne', chance: 1 / 12, sicher: 30 }, schatten: 10, bonus: 'boss', max: 0.1, schritt: 28 },
  // seit 16.11 (ruf.js): Geschenk der vier Lager für „Verbündet“ bei allen vier (fund.art 'ruf': kein Fund von Monstern)
  { id: 'sonnenjunges', name: 'Sonnenlöwenjunges', art: 'lauf', text: 'Brüllt schon wie ein Großer – meistens jedenfalls. Ein Geschenk der vier Lager.', fund: { art: 'ruf', chance: 0, sicher: 1 }, schatten: 9, bonus: 'gold', max: 0.1, schritt: 32 }
];
// ohne Prototyp: Kennungen von Mitspielern wie „constructor“ finden hier nichts
const HST_BY_ID = Object.assign(Object.create(null), Object.fromEntries(HAUSTIERE.map((d) => [d.id, d])));
const hstGueltig = (id) => typeof id === 'string' && id.length < 32 && Object.prototype.hasOwnProperty.call(HST_BY_ID, id);

// --- Boni (seit 15.89) -----------------------------------------------------------------------------------------------
// Jede Art nutzt einen Weg, den es im Spiel schon gibt. PvE-Boni wirken nur gegen Monster und ruhen im PvP:
//   monster   „Stark gegen Monster“: zählt zu playerStats().monsterDmg (nur hitMonster rechnet damit, pvpOutgoing nicht)
//   ep        Erfahrung aus Kills: gainXp innerhalb von rewardKill (hstKillTiefe), wie Gericht und Gilde
//   splitter  Seelensplitter aus Kills: giveSplinters innerhalb von rewardKill, zufällig gerundet wie Sammler/Amethyst
//   gold      Gold von Monstern: playerStats().goldFind (monsterGold)
//   tempo     Lauftempo zu Fuß, nur außerhalb des Kampfes (Obergrenze FOOT_SPEED_CAP wie Schuhe und Boni)
//   regen     Lebensregeneration: playerStats().regen (REGEN_RULES wie Ausrüstung und Gerichte)
//   abwehr    Abwehr gegen Monster: wie die Abwehr je Angriffsart (attackResist), nur bei Treffern von Monstern
//   stein     (seit 15.90) Stark gegen Seelensteine: wie „Stark gegen …“ je Monsterart (kindDmgBonus in hitMonster)
//   boss      (seit 15.90) Stark gegen Bosse (Dungeon-, End-, Instanz- und Weltbosse): ebenso über kindDmgBonus
// Spieler-Boni (seit 15.90) wirken nur im offenen Kampf der Seiten, nie im Duell und in der Turnierarena (pvpActive):
//   pvpDmg    Stark gegen Spieler: roher Schaden an Spieler mal (1 + Bonus), wie die Seelenstufen (pvpOutgoing)
//   pvpDef    Abwehr gegen Spieler: eingehender Spielertreffer mal (1 − Bonus) vor der Abrechnung (pvpIncoming)
// step: so genau wird gerundet (gezeigt und gerechnet), nk: Nachkommastellen in Prozent
const HST_BONI = {
  monster: { name: 'Stark gegen Monster', step: 0.001, nk: 1 },
  ep: { name: 'Erfahrung von Monstern', step: 0.001, nk: 1 },
  splitter: { name: 'Seelensplitter von Monstern', step: 0.001, nk: 1 },
  gold: { name: 'Gold von Monstern', step: 0.001, nk: 1 },
  tempo: { name: 'Lauftempo außerhalb des Kampfes', step: 0.001, nk: 1 },
  regen: { name: 'Lebensregeneration', step: 0.0001, nk: 2 },
  abwehr: { name: 'Abwehr gegen Monster', step: 0.001, nk: 1 },
  stein: { name: 'Stark gegen Seelensteine', step: 0.001, nk: 1 },
  boss: { name: 'Stark gegen Bosse', step: 0.001, nk: 1 },
  pvpDmg: { name: 'Stark gegen Spieler', step: 0.001, nk: 1, pvp: true },
  pvpDef: { name: 'Abwehr gegen Spieler', step: 0.001, nk: 1, pvp: true }
};
// Erfahrung für Stufe L → L+1 und gesamte Erfahrung bis Stufe L (HST_EP_SUMME[L − 1])
const hstEpFuer = (L) => (L >= HST.maxStufe ? 0 : Math.round((HST.epA * Math.pow(L, HST.epE)) / 5) * 5);
const HST_EP_SUMME = [0];
for (let L = 1; L < HST.maxStufe; L++) HST_EP_SUMME.push(HST_EP_SUMME[L - 1] + hstEpFuer(L));
const HST_EP_MAX = HST_EP_SUMME[HST.maxStufe - 1];
function hstStufeAus(ep) {
  let L = 1;
  while (L < HST.maxStufe && ep >= HST_EP_SUMME[L]) L++;
  return L;
}
const hstEpVon = (p, id) => {
  const v = p && p.haustiere && p.haustiere.ep ? +p.haustiere.ep[id] : 0;
  return Number.isFinite(v) && v > 0 ? Math.min(HST_EP_MAX, v) : 0;
};
const hstStufe = (p, id) => hstStufeAus(hstEpVon(p, id));
// Wert des Bonus auf Stufe st: ein Fünftel auf Stufe 1, gleichmäßig bis zum Höchstwert auf Stufe 20
function hstBonusAuf(D, st) {
  const B = HST_BONI[D.bonus];
  const L = Math.max(1, Math.min(HST.maxStufe, st | 0));
  const k = HST.start + ((1 - HST.start) * (L - 1)) / (HST.maxStufe - 1);
  return +(Math.round((D.max * k) / B.step) * B.step).toFixed(5);
}
const hstPct = (v, nk) => '+' + (v * 100).toLocaleString('de-DE', { maximumFractionDigits: nk }) + ' %';
const hstWertText = (D, v) => hstPct(v, HST_BONI[D.bonus].nk);
// Bonus des gerufenen Tiers (0 ohne Tier oder bei anderer Art); im PvP nie
function hstWert(p, art) {
  const id = hstAktivId(p);
  if (!id || HST_BY_ID[id].bonus !== art || hstImPvp()) return 0;
  return hstBonusAuf(HST_BY_ID[id], hstStufe(p, id));
}
// Kampf gegen Spieler: Duell oder Turnierarena läuft, oder in den letzten Sekunden ein Treffer von oder gegen einen
// Spieler (offener Kampf der Seiten ab Stufe 50, seiten.js) – dann ruhen alle Boni des Tiers
let hstPvpBis = 0;
function hstPvpMerken() {
  if (typeof game !== 'undefined') hstPvpBis = game.time + HST.pvpRuhe;
}
function hstImPvp() {
  if (typeof pvpActive === 'function' && pvpActive()) return true;
  if (typeof game === 'undefined') return false;
  if (hstPvpBis - game.time > HST.pvpRuhe) hstPvpBis = 0; // neuer Spielstart (Spielzeit läuft wieder ab 0)
  return game.time < hstPvpBis;
}
// Spieler-Boni (seit 15.90): nur im offenen Kampf der Seiten – läuft ein Duell oder die Turnierarena (pvpActive),
// wirken sie nicht, damit beides fair bleibt
function hstPvpWert(art) {
  const p = typeof game !== 'undefined' ? game.player : null;
  const id = hstAktivId(p);
  if (!id || HST_BY_ID[id].bonus !== art || (typeof pvpActive === 'function' && pvpActive())) return 0;
  return hstBonusAuf(HST_BY_ID[id], hstStufe(p, id));
}
// außerhalb des Kampfes: so lange kein Treffer, und kein Monster ist hinter einem her (wie die Ruhe der Regeneration)
function hstAusserKampf(p) {
  const lc = p.lastCombat;
  return !p.__chased && !(lc != null && lc <= game.time && game.time - lc < HST.ruhe) && !hstImPvp();
}

// --- Spielstand --------------------------------------------------------------------------------------------------
// Einmaliger Umbau (seit 15.90, Wunsch: „Setz mal alle zurück, nur ein Igelchen“): danach gehört jeder Figur nur das
// Igelchen, seine Erfahrung bleibt; alle anderen Tiere, ihre Erfahrung und die „neu“-Marken sind weg. Gerufen ist das
// Igelchen – außer die Figur hatte Tiere und bewusst keines gerufen. Neue Figuren beginnen mit gerufenem Igelchen.
function hstUmbau(h) {
  const own = h.own && typeof h.own === 'object' && !Array.isArray(h.own) ? h.own : {};
  const hatte = Object.keys(own).some(hstGueltig);
  const keins = hatte && h.aktiv === '';
  const zeit = Number.isFinite(+own.igelchen) && +own.igelchen > 0 ? +own.igelchen : Date.now();
  const ep = h.ep && typeof h.ep === 'object' ? +h.ep.igelchen : 0;
  h.own = { igelchen: zeit };
  h.neu = [];
  h.ep = Number.isFinite(ep) && ep > 0 ? { igelchen: ep } : {};
  h.gl = {};
  h.aktiv = keins ? '' : 'igelchen';
  h.rs = HST_RS;
}
function hstState(p) {
  p = p || game.player;
  if (!p.haustiere || typeof p.haustiere !== 'object') p.haustiere = {};
  const h = p.haustiere;
  if (h.rs !== HST_RS) hstUmbau(h);
  if (!h.own || typeof h.own !== 'object' || Array.isArray(h.own)) h.own = {};
  for (const id of Object.keys(h.own)) if (!hstGueltig(id)) delete h.own[id];
  // das Igelchen gehört immer dazu (seit 15.90)
  for (const D of HAUSTIERE) if (D.start && !h.own[D.id]) h.own[D.id] = Date.now();
  if (!Array.isArray(h.neu)) h.neu = [];
  h.neu = h.neu.filter((id, i, a) => hstGueltig(id) && h.own[id] && a.indexOf(id) === i);
  if (typeof h.aktiv !== 'string' || (h.aktiv && !(hstGueltig(h.aktiv) && h.own[h.aktiv]))) h.aktiv = '';
  // seit 15.89: Erfahrung je Tier; alte Spielstände haben keine, ihre Tiere beginnen auf Stufe 1
  if (!h.ep || typeof h.ep !== 'object' || Array.isArray(h.ep)) h.ep = {};
  for (const id of Object.keys(h.ep)) {
    const v = +h.ep[id];
    if (!hstGueltig(id) || !h.own[id] || !Number.isFinite(v) || v <= 0) delete h.ep[id];
    else h.ep[id] = Math.min(HST_EP_MAX, Math.round(v * 100) / 100);
  }
  // seit 15.90: Glückszähler je Tier (Versuche ohne Fund), nur für Tiere mit Fundort, die man noch nicht hat
  if (!h.gl || typeof h.gl !== 'object' || Array.isArray(h.gl)) h.gl = {};
  for (const id of Object.keys(h.gl)) {
    const v = +h.gl[id];
    const F = hstGueltig(id) ? HST_BY_ID[id].fund : null;
    if (!F || h.own[id] || !Number.isFinite(v) || v <= 0) delete h.gl[id];
    else h.gl[id] = Math.min(F.sicher, Math.round(v * 100) / 100);
  }
  return h;
}
// Umbau gleich beim ersten Blick auf die eigene Figur (die Abfragen unten laufen jedes Bild – nur ein Vergleich)
const hstFrisch = (p) => {
  if (p && typeof game !== 'undefined' && p === game.player && (!p.haustiere || p.haustiere.rs !== HST_RS)) hstState(p);
};
const hstHat = (p, id) => {
  hstFrisch(p);
  return hstGueltig(id) && !!(p && p.haustiere && p.haustiere.own && Object.prototype.hasOwnProperty.call(p.haustiere.own, id));
};
const hstZahl = (p) => (p && p.haustiere && p.haustiere.own ? Object.keys(p.haustiere.own).filter(hstGueltig).length : 0);
const hstAktivId = (p) => {
  hstFrisch(p);
  const id = p && p.haustiere && p.haustiere.aktiv;
  return hstGueltig(id) && hstHat(p, id) ? id : '';
};
// Ein Tier geben (einmal je Art, seit 15.90 als Fund mit Banner, Ton, Meldung und „neu“-Marke); ist keines gerufen,
// wird es gleich gerufen
function hstGeben(id) {
  const p = game.player;
  const D = HST_BY_ID[id];
  if (!p || !D || hstHat(p, id)) return false;
  const h = hstState(p);
  h.own[id] = Date.now();
  delete h.gl[id];
  h.neu.push(id);
  // seit 15.90 nicht mehr von selbst gerufen: jede Figur hat schon das Igelchen, und wer bewusst keines dabeihat, bleibt so
  ui.banner('Neues Haustier!', D.name);
  ui.log(`Neues Haustier · ${D.name} · Charakterfenster → Haustiere`, 'level');
  try { if (typeof sfx !== 'undefined' && sfx.success) sfx.success(); } catch (err) { /* ohne Ton */ }
  saveGame();
  return true;
}
function hstRufen(id) {
  const p = game.player;
  if (!p || !hstHat(p, id)) return false;
  hstState(p).aktiv = id;
  if (game.stats) game.stats = playerStats(p);
  saveGame();
  return true;
}
function hstWegschicken() {
  const p = game.player;
  if (!p) return false;
  hstState(p).aktiv = '';
  if (game.stats) game.stats = playerStats(p);
  saveGame();
  return true;
}

// --- Erfahrung und Stufenaufstieg (seit 15.89) ---------------------------------------------------------------------
// Tier-Erfahrung je Kill: Erfahrung des Monsters wie bei der eigenen Figur (xpFactor: zu schwache geben kaum etwas),
// geteilt durch die eines gewöhnlichen Monsters der eigenen Stufe – ein Monster deiner Stufe ≈ 1 Punkt, Seelensteine
// und Bosse mehr (höchstens HST.epKillMax). So steigt das Tier auf jeder Stufe gleich schnell, auch auf Stufe 80.
const HST_MOB_EP = [];
function hstMobEp(L) {
  L = Math.max(1, Math.min(typeof MAX_LEVEL !== 'undefined' ? MAX_LEVEL : 80, L | 0));
  if (!HST_MOB_EP[L]) HST_MOB_EP[L] = Math.max(1, typeof monsterStats === 'function' ? monsterStats(L).xp : 10 * Math.pow(L, 1.5) + 2);
  return HST_MOB_EP[L];
}
function hstKillPunkte(m, p) {
  if (!m || !p || (m.type && m.type.crystal)) return 0;
  const xp = +m.xp;
  if (!Number.isFinite(xp) || xp <= 0) return 0;
  const f = typeof xpFactor === 'function' ? xpFactor(p.level, m.level | 0) : 1;
  return Math.max(0, Math.min(HST.epKillMax, (xp * f) / hstMobEp(p.level)));
}
function hstEpGeben(pts) {
  const p = game.player;
  const id = hstAktivId(p);
  if (!id || !(pts > 0)) return;
  const h = hstState(p);
  const alt = hstEpVon(p, id);
  if (alt >= HST_EP_MAX) return;
  const neu = Math.min(HST_EP_MAX, Math.round((alt + pts) * 100) / 100);
  h.ep[id] = neu;
  const st0 = hstStufeAus(alt);
  const st1 = hstStufeAus(neu);
  if (st1 > st0) hstAufstieg(p, id, st1);
}
function hstAufstieg(p, id, st) {
  const D = HST_BY_ID[id];
  const txt = `${HST_BONI[D.bonus].name} ${hstWertText(D, hstBonusAuf(D, st))}`;
  const zeigen = () => ui.banner(`${D.name} · Stufe ${st}`, txt);
  // läuft gerade ein anderes Banner (eigener Stufenaufstieg), danach zeigen
  const b = typeof document !== 'undefined' ? document.getElementById('banner') : null;
  if (b && !b.hidden) setTimeout(zeigen, 3100);
  else zeigen();
  ui.log(`Haustier · ${D.name} · Stufe ${st}${st >= HST.maxStufe ? ' · Höchststufe' : ''} · ${txt}`, 'level');
  try { if (typeof sfx !== 'undefined' && sfx.success) sfx.success(); } catch (err) { /* ohne Ton */ }
  // Freudensprung und ein paar helle Funken über dem Tier (keine Ringe am Boden)
  const f = HST_FIG.get(p);
  if (f) {
    f.freudeAt = game.time;
    if (typeof particles === 'function') {
      particles(f.x, feetY(f) - 14, { count: 10, color: ['#fff3c0', '#ffd96a', '#c8f0a0'], angle: -Math.PI / 2, spread: 1.1, speed: [20, 55], life: [0.5, 0.9], size: [1.3, 2.3], drag: 1.6, glow: false, jitter: 5 });
    }
  }
  if (game.stats) game.stats = playerStats(p);
  const pc = typeof $ === 'function' ? $('panelChar') : null;
  if (pc && !pc.hidden && ui.charTab === 'sammlung' && typeof ui.renderCharPanel === 'function') ui.renderCharPanel();
  saveGame();
}

// --- Fundorte (seit 15.90) -------------------------------------------------------------------------------------------
// Jeder Spieler würfelt selbst, wenn er ein Monster besiegt (Kill-Rahmen unten, nur wenn die Figur aus dem Kill selbst
// Erfahrung bekam). Ein Versuch zählt für jedes passende Tier, das man noch nicht hat – an Monstern, die mehr als
// HST.fern Stufen unter einem sind, nur zu HST.fernAnteil (Bosse immer voll). Der Glückszähler wächst mit jedem Versuch;
// erreicht er fund.sicher, kommt das Tier sicher. Vorher (bis 15.89) gab es Tiere aus Erfolgen, der Tagesserie, dem
// Winterfest und zufällig von Bossen – diese Vergaben sind weg, sonst käme nach dem Umbau alles gleich wieder.
function hstFundZone(m) {
  if (typeof zoneAt !== 'function' || typeof game === 'undefined' || !game.world) return null;
  const x = m.homeX != null ? m.homeX : m.x;
  const y = m.homeY != null ? m.homeY : m.y;
  return Number.isFinite(x) && Number.isFinite(y) ? zoneAt(x, y) : null;
}
function hstVersuch(D, m, p) {
  const F = D.fund;
  if (!F || !m || !p || (m.type && m.type.crystal)) return 0;
  if (F.art === 'boss') return m.typeId === F.typ ? 1 : 0;
  if (F.art === 'stein') {
    if (!m.isStone) return 0;
  } else {
    if (m.isStone) return 0;
    const z = hstFundZone(m);
    if (!z) return 0;
    if (F.art === 'nacht') {
      const nacht = (typeof isNight === 'function' && isNight()) || (typeof nightMob === 'function' && nightMob(m));
      if (z.dungeon || !nacht) return 0;
    } else if (F.art === 'dungeon') {
      if (!z.dungeon) return 0;
    } else if (!F.zonen || !F.zonen.includes(z.id)) return 0;
  }
  return (m.level | 0) + HST.fern < p.level ? HST.fernAnteil : 1;
}
function hstFund(m) {
  const p = game.player;
  if (!p || !m) return;
  for (const D of HAUSTIERE) {
    if (!D.fund || hstHat(p, D.id)) continue;
    const w = hstVersuch(D, m, p);
    if (!(w > 0)) continue;
    const h = hstState(p);
    const F = D.fund;
    const g = Math.min(F.sicher, (+h.gl[D.id] || 0) + w);
    if (g >= F.sicher || Math.random() < F.chance * w) hstGeben(D.id);
    else h.gl[D.id] = Math.round(g * 100) / 100;
  }
}
// Erfolge fürs Sammeln (zählen nur; seit 15.90 gibt „Tierfreund“ kein Tier mehr)
if (typeof ERFOLGE !== 'undefined' && typeof ERFOLG_BY_ID !== 'undefined') {
  for (const E of [
    { id: 'tierfreund', kat: 'Sammlung', name: 'Tierfreund', text: 'Sammle {n} Haustiere', need: 5, val: hstZahl, pts: 15 },
    { id: 'tierfluesterer', kat: 'Sammlung', name: 'Tierflüsterer', text: 'Sammle {n} Haustiere', need: HAUSTIERE.length, val: hstZahl, pts: 40, titel: 'Tierflüsterer' }
  ]) {
    if (ERFOLG_BY_ID[E.id]) continue;
    ERFOLGE.push(E);
    ERFOLG_BY_ID[E.id] = E;
  }
}

// --- Wirkung der Boni (seit 15.89) -------------------------------------------------------------------------------------
// Werte der eigenen Figur: monster, gold, regen, tempo; dazu hstId/hstWert/hstArt für Anzeige und Abwehr.
// playerStats läuft jedes Bild (update in spiel.js) – Rufen, Wegschicken, Stufen und PvP wirken also sofort.
function hstStatsDazu(p, s) {
  const id = hstAktivId(p);
  if (!id) return;
  const D = HST_BY_ID[id];
  const v = hstBonusAuf(D, hstStufe(p, id));
  s.hstId = id;
  s.hstArt = D.bonus;
  s.hstWert = v;
  if (hstImPvp()) {
    s.hstPvp = true;
    return;
  }
  if (D.bonus === 'monster') s.monsterDmg = (s.monsterDmg || 0) + v;
  else if (D.bonus === 'gold') s.goldFind = (s.goldFind || 0) + v;
  else if (D.bonus === 'regen') s.regen = (s.regen || 0) + v;
  else if (D.bonus === 'tempo' && hstAusserKampf(p) && typeof CLASSES !== 'undefined' && CLASSES[p.classId]) {
    const base = CLASSES[p.classId].base.speed;
    const cap = typeof FOOT_SPEED_CAP !== 'undefined' ? FOOT_SPEED_CAP : 1.25;
    const f0 = s.footMul || 1;
    const f1 = Math.min(cap, f0 + v);
    if (f1 > f0) {
      s.footMul = f1;
      s.footSpeed = base * f1;
      s.speed += base * (f1 - f0);
      s.hstTempo = f1 - f0;
    }
  }
}
if (typeof playerStats === 'function') {
  const _hstStats = playerStats;
  // eslint-disable-next-line no-global-assign
  playerStats = function (p) {
    const s = _hstStats.apply(this, arguments);
    try { if (s && p && typeof game !== 'undefined' && p === game.player) hstStatsDazu(p, s); } catch (err) { /* ohne Bonus */ }
    return s;
  };
}
// Kill-Rahmen: rewardKill (Belohnung eines besiegten Monsters, allein, als Host und beim Mitspieler) – erst nach dem Laden
// aller Dateien umhüllt, damit auch die Sonderbelohnungen (Riss, Stadt-Angriff, Turm, Prüfungsarena) innen liegen.
// Innerhalb wirken Erfahrung (Eulenküken) und Seelensplitter (Laternenkäfer); danach bekommt das Tier seine Erfahrung –
// nur, wenn die Figur selbst welche bekam (Kills nur durch Wachen beim Stadt-Angriff, fremde Kills: nichts).
let hstKillTiefe = 0;
let hstKillEp = false;
function hstRewardHuelle() {
  if (typeof rewardKill !== 'function' || rewardKill.__hst) return;
  const inner = rewardKill;
  const outer = function (m) {
    const p = typeof game !== 'undefined' ? game.player : null;
    let pts = 0;
    try { pts = hstKillPunkte(m, p); } catch (err) { pts = 0; }
    if (!hstKillTiefe) hstKillEp = false;
    hstKillTiefe++;
    try {
      return inner.apply(this, arguments);
    } finally {
      hstKillTiefe = Math.max(0, hstKillTiefe - 1);
      if (!hstKillTiefe && hstKillEp) {
        try { if (pts > 0) hstEpGeben(pts); } catch (err) { /* ein Tier darf die Beute nie aufhalten */ }
        // seit 15.90: Haustiere als seltene Beute (Fundorte oben)
        try { hstFund(m); } catch (err) { /* ebenso */ }
      }
    }
  };
  outer.__hst = true;
  // eslint-disable-next-line no-global-assign
  rewardKill = outer;
}
if (typeof document !== 'undefined' && document.readyState === 'loading') document.addEventListener('DOMContentLoaded', hstRewardHuelle);
else hstRewardHuelle();
if (typeof gainXp === 'function') {
  const _hstGainXp = gainXp;
  // eslint-disable-next-line no-global-assign
  gainXp = function (amount) {
    if (hstKillTiefe > 0 && amount > 0) {
      hstKillEp = true;
      const b = hstWert(game.player, 'ep');
      if (b > 0) amount = Math.round(amount * (1 + b));
    }
    return _hstGainXp.call(this, amount);
  };
}
if (typeof giveSplinters === 'function') {
  const _hstSplinters = giveSplinters;
  // eslint-disable-next-line no-global-assign
  giveSplinters = function (n) {
    if (hstKillTiefe > 0 && n > 0) {
      const b = hstWert(game.player, 'splitter');
      if (b > 0) {
        const x = n * (1 + b);
        n = Math.floor(x) + (Math.random() < x - Math.floor(x) ? 1 : 0);
      }
    }
    return _hstSplinters.call(this, n);
  };
}
// Abwehr gegen Monster: nur während damagePlayer für einen Treffer eines Monsters (nicht im PvP: dort ruft damagePlayer
// attackResist gar nicht auf, pvpIncoming rechnet selbst). Zählt wie die Abwehr je Angriffsart, also mit derselben
// Untergrenze (höchstens 60 % weniger Schaden zusammen mit Schadensreduktion).
let hstMobTreffer = 0;
if (typeof damagePlayer === 'function' && typeof attackResist === 'function') {
  const _hstDamagePlayer = damagePlayer;
  // eslint-disable-next-line no-global-assign
  damagePlayer = function (amount, attacker, o) {
    const mob = !!(attacker && attacker.type && !attacker.duelProxy && !(o && o.pvp));
    if (mob) hstMobTreffer++;
    try {
      return _hstDamagePlayer.apply(this, arguments);
    } finally {
      if (mob) hstMobTreffer = Math.max(0, hstMobTreffer - 1);
    }
  };
  const _hstResist = attackResist;
  // eslint-disable-next-line no-global-assign
  attackResist = function (s, kind, human) {
    const r = _hstResist.apply(this, arguments);
    if (hstMobTreffer > 0 && s && typeof game !== 'undefined' && s === game.stats && s.hstArt === 'abwehr' && !s.hstPvp) return r + (s.hstWert || 0);
    return r;
  };
}
// Stark gegen Seelensteine und gegen Bosse (seit 15.90): wie „Stark gegen …“ je Monsterart – kindDmgBonus zählt in
// hitMonster zu „Stark gegen Monster“ dazu (Begleiter rechnen mit eigenen Werten, nicht mit game.stats)
const hstBossArt = (m) => !!(m && m.type && !m.isStone && !m.type.crystal && (m.type.boss || m.type.raid));
if (typeof kindDmgBonus === 'function') {
  const _hstKind = kindDmgBonus;
  // eslint-disable-next-line no-global-assign
  kindDmgBonus = function (s, m) {
    const r = _hstKind.apply(this, arguments);
    if (!s || !m || typeof game === 'undefined' || s !== game.stats || s.hstPvp || !(s.hstWert > 0)) return r;
    if ((s.hstArt === 'stein' && m.isStone) || (s.hstArt === 'boss' && hstBossArt(m))) return r + s.hstWert;
    return r;
  };
}
// Treffer von und gegen Spieler merken (Duell, Turnierarena, offener Kampf der Seiten); seit 15.90 dazu die Spieler-Boni
// der Mini-Bosse – nur im offenen Kampf (hstPvpWert), wie die Seelenstufen über den rohen bzw. eingehenden Schaden
if (typeof pvpReceiveHit === 'function') {
  const _hstPvpIn = pvpReceiveHit;
  // eslint-disable-next-line no-global-assign
  pvpReceiveHit = function () {
    hstPvpMerken();
    return _hstPvpIn.apply(this, arguments);
  };
}
if (typeof pvpOutgoing === 'function') {
  const _hstPvpOut = pvpOutgoing;
  // eslint-disable-next-line no-global-assign
  pvpOutgoing = function () {
    hstPvpMerken();
    const d = _hstPvpOut.apply(this, arguments);
    const v = hstPvpWert('pvpDmg');
    if (v > 0 && d && d.a > 0) d.a = Math.round(d.a * (1 + v));
    return d;
  };
}
if (typeof pvpIncoming === 'function') {
  const _hstPvpInc = pvpIncoming;
  // eslint-disable-next-line no-global-assign
  pvpIncoming = function (level, s, d, win, now) {
    const v = s && typeof game !== 'undefined' && s === game.stats ? hstPvpWert('pvpDef') : 0;
    if (v > 0 && d && d.a > 0) d = Object.assign({}, d, { a: d.a * (1 - v) });
    return _hstPvpInc.call(this, level, s, d, win, now);
  };
}

// --- Folgen (jedes Bild, für die eigene Figur und für Mitspieler) -----------------------------------------------------
const HST_FIG = new Map(); // Besitzer → Tierfigur
function hstFigur(owner, id) {
  let f = HST_FIG.get(owner);
  if (!f || f.id !== id) {
    f = {
      hstPet: true, id, def: HST_BY_ID[id], owner, x: owner.x - 18, y: owner.y + 8, r: 4, dirX: 1, fx: 0, fy: 1,
      moving: false, t: Math.random() * 10, ruhe: 0, zx: 0, zy: 0, seite: Math.random() < 0.5 ? -1 : 1, neu: true,
      // seit 15.89: Schrittfolge (Doppelschritte), Sprung (0–1), Tempo, Freudensprung beim Stufenaufstieg
      gang: 0, hop: 0, v: 0, freudeAt: -9
    };
    HST_FIG.set(owner, f);
  }
  f.seen = true;
  return f;
}
// Tier eines Besitzers verstecken? (tot, unsichtbar, hoch auf dem Drachen, in einer anderen Halle)
function hstVersteckt(o) {
  if (!o || o.dead) return true;
  if (o === game.player) return !!(game.stats && game.stats.invisible) || (!!o.flyHigh && o.riding);
  return !!o.invisible || !!o.flyHigh || (typeof remoteHidden === 'function' && remoteHidden(o));
}
function hstBewegen(f, dt) {
  const o = f.owner;
  f.t += dt;
  let fx = o.facing ? o.facing.x : 0;
  let fy = o.facing ? o.facing.y : 1;
  const fl = Math.hypot(fx, fy) || 1;
  fx /= fl;
  fy /= fl;
  // Seite wechseln, wenn die Figur sich dreht und das Tier auf der falschen Seite stünde (nicht im Weg laufen)
  let tx;
  let ty;
  if (o.moving || (o.swing > 0)) {
    f.ruhe = 0;
    tx = o.x - fx * HST.hinten - fy * HST.seite * f.seite;
    ty = o.y - fy * HST.hinten + fx * HST.seite * f.seite;
  } else {
    // in Ruhe: ab und zu ein Stück um die Figur herum schnuppern
    f.ruhe -= dt;
    if (f.ruhe <= 0 || f.neu) {
      const a = Math.random() * Math.PI * 2;
      const r = 20 + Math.random() * 18;
      f.zx = Math.cos(a) * r;
      f.zy = Math.sin(a) * r * 0.7 + 6;
      f.ruhe = 2.5 + Math.random() * 3.5;
    }
    tx = o.x + f.zx;
    ty = o.y + f.zy;
  }
  const dx = tx - f.x;
  const dy = ty - f.y;
  const d = Math.hypot(dx, dy);
  if (f.neu || d > HST.sprung) {
    f.x = tx;
    f.y = ty;
    f.neu = false;
    f.moving = false;
    f.v = 0;
    f.hop = 0;
    return;
  }
  const max = HST.tempo * (o.riding ? 1.8 : 1);
  const v = d > 4 ? Math.min(max, d * 4.2) : 0;
  f.moving = v > 14;
  f.v = v;
  if (v > 0) {
    const k = Math.min(1, (v * dt) / d);
    f.x += dx * k;
    f.y += dy * k;
    f.fx = dx / d;
    f.fy = dy / d;
    if (Math.abs(dx) > 1.5) f.dirX = dx > 0 ? 1 : -1;
  } else {
    // stehen: zur Figur schauen
    const ox = o.x - f.x;
    const oy = o.y - f.y;
    const ol = Math.hypot(ox, oy) || 1;
    f.fx = ox / ol;
    f.fy = oy / ol;
    if (Math.abs(ox) > 3) f.dirX = ox > 0 ? 1 : -1;
  }
  hstGangTakt(f, dt);
}
// seit 15.89: Schrittfolge passend zum Tempo (die Pfoten rutschen kaum); Sprünge laufen immer zu Ende und landen
// auf dem Boden (vorher stand ein Hüpfer beim Anhalten mitten in der Luft still bzw. sprang auf den Boden zurück)
function hstGangTakt(f, dt) {
  const D = f.def;
  if (D.art === 'lauf' || D.art === 'mini') {
    if (f.moving) f.gang = (f.gang + dt * Math.min(HST.gangMax, f.v / (D.schritt || 24))) % 1000;
  } else if (D.art === 'hops') {
    if (f.moving || f.hop > 0) {
      f.hop += dt * (f.moving ? Math.max(1.8, Math.min(3, f.v / 55)) : 2.6);
      if (f.hop >= 1) f.hop = f.moving ? f.hop % 1 : 0;
    }
  }
}
// kleine Gesten in Ruhe: Schnuppern (Nase), Ohrenzucken; Freudensprung nach einem Stufenaufstieg (0–1)
const hstSchnuppern = (f) => !f.moving && f.t % 3.3 < 0.7;
const hstZucken = (f) => Math.max(0, Math.sin(f.t * 1.9 + f.seite * 2) - 0.93) * 14;
function hstFreude(f) {
  const d = game.time - (f.freudeAt || -9);
  return d >= 0 && d < 0.7 ? Math.sin((d / 0.7) * Math.PI) : 0;
}
function hstTick(dt) {
  for (const f of HST_FIG.values()) f.seen = false;
  const p = game.player;
  const id = hstAktivId(p);
  if (p && id && !hstVersteckt(p)) hstBewegen(hstFigur(p, id), dt);
  for (const rp of net.players.values()) {
    if (!hstGueltig(rp.petId) || rp.abot || hstVersteckt(rp)) continue;
    hstBewegen(hstFigur(rp, rp.petId), dt);
  }
  for (const [o, f] of HST_FIG) if (!f.seen) HST_FIG.delete(o);
}
const _hstNetUpdate = netUpdate;
// eslint-disable-next-line no-global-assign
netUpdate = function (dt) {
  _hstNetUpdate(dt);
  try { hstTick(dt); } catch (err) { /* ein Tier darf das Spiel nie aufhalten */ }
};
// Welche Tiere gezeigt werden: das eigene immer, von Mitspielern die nächsten (Grafik „Niedrig“: weniger)
let hstShowAt = -1;
const hstShow = new Set();
function hstSichtbar(f) {
  if (f.owner === game.player) return true;
  if (hstShowAt !== game.time) {
    hstShowAt = game.time;
    hstShow.clear();
    const p = game.player;
    const niedrig = typeof sparOptik === 'function' ? sparOptik() : (typeof opts !== 'undefined' && opts.graphics === 'niedrig');
    const max = niedrig ? HST.andereNiedrig : HST.andere;
    const list = [...HST_FIG.values()].filter((g) => g.owner !== p);
    if (p && list.length > max) list.sort((a, b) => hyp(a.x - p.x, a.y - p.y) - hyp(b.x - p.x, b.y - p.y));
    for (let i = 0; i < Math.min(max, list.length); i++) hstShow.add(list[i]);
  }
  return hstShow.has(f);
}

// --- 2D: in die Szene einsortieren und zeichnen ----------------------------------------------------------------------
// in der Welt etwas größer als die Bauanleitung. Seit 15.89 schon beim Backen vergrößert: im Pixel-Stil liegen die
// Bildpunkte so genau auf dem Raster (vorher wurde das fertige Pixelbild um 1,3 gestreckt – Beine und Augen
// verschwammen oder fielen weg); dort zudem etwas größer, sonst bleiben vom Igel nur ein paar Bildpunkte.
const HST_GROSS2D = 1.3;
const HST_GROSS2D_PIX = 1.55;
const hstBoundsK = (k) => ({
  x: Math.floor(HST_BOUNDS.x * k), y: Math.floor(HST_BOUNDS.y * k), w: Math.ceil(HST_BOUNDS.w * k) + 1, h: Math.ceil(HST_BOUNDS.h * k) + 1
});
const HST_BOUNDS_K = { [HST_GROSS2D]: hstBoundsK(HST_GROSS2D), [HST_GROSS2D_PIX]: hstBoundsK(HST_GROSS2D_PIX) };
const hstSprite = (D, frame, k) => getSprite('hst2:' + D.id + ':' + frame + ':' + k, HST_BOUNDS_K[k], (ctx) => {
  ctx.scale(k, k);
  HST_ART2D[D.id](ctx, frame);
});
// Mini-Bosse (seit 15.90): das echte 2D-Bild des Bosses (MONSTER_ART, Laufbilder 0–3), verkleinert auf mini.h2
// Einheiten; Geister schweben wie der Boss
const hstMiniArt = (D) => (D.mini && typeof MONSTER_ART !== 'undefined' ? MONSTER_ART[D.mini.typ] : null);
const hstMiniGeist = (D) => !!(D.mini && typeof MONSTER_TYPES !== 'undefined' && MONSTER_TYPES[D.mini.typ] && MONSTER_TYPES[D.mini.typ].shape === 'ghost');
function hstMiniBounds(D, k) {
  const H = D.mini.h2 * k;
  return { x: -Math.ceil(H * 1.6 + 6), y: -Math.ceil(H * 1.45 + 6), w: Math.ceil(H * 3.2 + 12), h: Math.ceil(H * 1.45 + 12) };
}
function hstMiniSprite(D, frame, k) {
  const art = hstMiniArt(D);
  if (!art) return null;
  const s = (D.mini.h2 / (art.h || 30)) * k;
  return getSprite('hst2m:' + D.id + ':' + frame + ':' + k, hstMiniBounds(D, k), (ctx) => {
    ctx.scale(s, s);
    art.draw(ctx, frame);
  });
}
// Höhe über dem Boden (Bild-Einheiten vor der Vergrößerung) und Bild
function hstLage2d(f) {
  const D = f.def;
  const t = f.t;
  const fr = hstFreude(f);
  if (D.art === 'flug') return { lift: 15 + Math.sin(t * 3) * 3 + fr * 6, frame: Math.floor(t * 12) % 2 };
  if (D.art === 'schweb') return { lift: 8 + Math.sin(t * 2) * 2.5 + fr * 6, frame: Math.floor(t * 2.5) % 2 };
  if (D.art === 'hops') {
    const h = Math.sin((f.hop || 0) * Math.PI) + fr;
    return { lift: h * 6.5, frame: h > 0.25 ? 1 : 0 };
  }
  // Mini-Bosse: Geister schweben, die anderen wippen im Stehen leicht (höchstens gut einen Bildpunkt)
  if (D.art === 'mini') {
    const wipp = f.moving ? 0 : (1 + Math.sin(t * 2.2)) * 0.6;
    return { lift: (hstMiniGeist(D) ? 5 + Math.sin(t * 2.5) * 2 : wipp) + fr * 7, frame: f.moving ? Math.floor((f.gang || 0) * 4) % 4 : 0 };
  }
  return { lift: fr * 7, frame: f.moving ? Math.floor((f.gang || 0) * 4) % 4 : hstSchnuppern(f) ? 5 : 4 };
}
function hstZeichne2d(ctx, f) {
  const D = f.def;
  const fy = feetY(f);
  const L = hstLage2d(f);
  const pix = typeof PIX !== 'undefined' && PIX.inWorld;
  const k = pix ? HST_GROSS2D_PIX : HST_GROSS2D;
  // weicher Schatten am Boden: unter Läufern kräftig, unter Fliegern und Schwebern etwas kleiner und blasser, aber immer
  // deutlich (seit 15.89 größer und mit Mindestmaß – im Pixel-Stil war er vorher kaum zu sehen)
  const sh = (D.schatten || 6) * k;
  const flieg = D.art === 'flug' || D.art === 'schweb' || hstMiniGeist(D);
  const sk = flieg ? Math.max(0.72, 1 - L.lift / 60) : 1 - Math.min(0.3, L.lift / 25);
  softShadow(ctx, f.x, fy, Math.max(5, sh * sk), Math.max(2.2, sh * 0.42 * sk), (flieg ? 0.34 : 0.42) * (pix ? 1.3 : 1));
  const own = f.owner === game.player;
  ctx.save();
  if (own && game.stats && game.stats.invisible) ctx.globalAlpha *= 0.35;
  // Atmen im Stand (nur im feinen Stil – im Pixel-Stil würde das Bild zeilenweise springen)
  const breathe = pix || f.moving || L.lift > 0.2 || flieg ? 1 : 1 + Math.sin(f.t * 3) * 0.025;
  // seit 16.91 im Pixel-Stil dieselbe kleine Figur wie in 3D (mobs2d.js); sie schwebt und wippt schon in ihren Bildern
  const neu = pix && D.art === 'mini' && typeof mob2dMini === 'function' ? mob2dMini(f) : null;
  ctx.translate(f.x, fy - (neu ? hstFreude(f) * 7 : L.lift) * k);
  if (breathe !== 1) ctx.scale(1, breathe);
  const sp = neu ? neu.sp : D.art === 'mini' ? hstMiniSprite(D, L.frame, k) : hstSprite(D, L.frame, k);
  if (sp) blitSprite(ctx, sp, 0, 0, neu ? neu.links : f.dirX < 0);
  ctx.restore();
  if (D.licht) {
    const [col, lx, ly, r] = D.licht;
    glow(ctx, f.x + lx * k * (f.dirX < 0 ? -1 : 1), fy + (ly - L.lift) * k, r * k, col, 0.32 + 0.12 * Math.sin(f.t * 3));
  }
}
if (typeof collectScene === 'function') {
  const _hstCollect = collectScene;
  // eslint-disable-next-line no-global-assign
  collectScene = function (view, x0, y0, x1, y1, inView) {
    const list = _hstCollect(view, x0, y0, x1, y1, inView);
    if (!HST_FIG.size || (typeof V3 !== 'undefined' && V3.on)) return list;
    for (const f of HST_FIG.values()) {
      if (!f.seen || !inView(f) || !hstSichtbar(f)) continue;
      // nach der Fußlinie einsortieren (die Liste ist schon sortiert)
      const by = feetY(f);
      let lo = 0;
      let hi = list.length;
      while (lo < hi) {
        const mid = (lo + hi) >> 1;
        if (sceneBaseY(list[mid]) <= by) lo = mid + 1;
        else hi = mid;
      }
      list.splice(lo, 0, f);
    }
    return list;
  };
}
if (typeof drawSceneEntity === 'function') {
  const _hstEntity = drawSceneEntity;
  // eslint-disable-next-line no-global-assign
  drawSceneEntity = function (ctx, e) {
    if (e && e.hstPet) {
      try { hstZeichne2d(ctx, e); } catch (err) { /* nächstes Bild */ }
      return;
    }
    return _hstEntity(ctx, e);
  };
}

// --- Name und Stufe am Tier (seit 15.89) --------------------------------------------------------------------------
// Klein unter dem Tier (2D, wie die Namen der Stadtbewohner) bzw. über ihm (3D). Seit 15.90 steht die Stufe immer als
// kleine runde Plakette wie am Porträt daneben (vorher nur mit „Namen anzeigen“); der Name kommt mit „Namen anzeigen“
// dazu. Mitspieler: Stufe aus ihrem Zustand (pl, geklemmt), Name aus der eigenen Liste.
function hstStufeVon(f) {
  return f.owner === game.player ? hstStufe(game.player, f.id) : f.owner.petLv | 0;
}
// Bezugspunkt (0,0): unten in der Mitte; Plakette links, Name rechts daneben
function hstSchildBild(st, name) {
  return labelBild('hstlv|' + st + '|' + (name || ''), (m) => {
    const fn = labelFont('600', 7);
    const fl = labelFont('700', st >= 10 ? 5.6 : 6.4);
    m.font = fn;
    const nw = name ? m.measureText(name).width : 0;
    const r = 5;
    const gap = name ? 3 : 0;
    const w = r * 2 + gap + nw;
    const cx = -w / 2 + r;
    return {
      x0: -w / 2 - 2.5, y0: -r * 2 - 2.5, x1: w / 2 + 2.5, y1: 2.5,
      paint: (g) => {
        g.beginPath();
        g.arc(cx, -r, r, 0, Math.PI * 2);
        const gr = g.createRadialGradient(cx - 1.6, -r - 1.8, 0.4, cx, -r, r);
        gr.addColorStop(0, '#fff3c4');
        gr.addColorStop(1, '#c8962e');
        g.fillStyle = gr;
        g.fill();
        g.lineWidth = 1.2;
        g.strokeStyle = 'rgba(42,26,8,0.92)';
        g.stroke();
        g.font = fl;
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillStyle = '#2a1a08';
        g.fillText(String(st), cx, -r + 0.4);
        if (name) {
          g.font = fn;
          g.textAlign = 'left';
          g.textBaseline = 'alphabetic';
          g.lineWidth = 3;
          g.strokeStyle = 'rgba(10,8,6,0.8)';
          g.strokeText(name, cx + r + gap, -r + 2.5);
          g.fillStyle = '#d6efc4';
          g.fillText(name, cx + r + gap, -r + 2.5);
        }
      }
    };
  });
}
function hstNamensschild(ctx, f) {
  if (!f.seen || !hstSichtbar(f) || typeof labelBild !== 'function' || typeof ovImg !== 'function') return;
  const D = f.def;
  const st = Math.max(1, hstStufeVon(f) || 0);
  const mitName = !(typeof opts !== 'undefined' && opts.names === false);
  const name = mitName ? (typeof trName === 'function' ? trName(D.name) : D.name) : '';
  // ältere Mitspieler senden keine Stufe: dann nur der Name (oder nichts)
  if (f.owner !== game.player && !(f.owner.petLv > 0)) {
    if (!mitName || typeof heldText !== 'function') return;
    const lab0 = heldText(f, '__hlb', '600', 7, name, '#d6efc4', 3, 'rgba(10,8,6,0.8)');
    ovImg(ctx, lab0, f.x, typeof V3 !== 'undefined' && V3.on ? feetY(f) - figureHeight(f) - 4 : feetY(f) + 13, 0.85);
    return;
  }
  const lab = hstSchildBild(st, name);
  const v3 = typeof V3 !== 'undefined' && V3.on;
  const y = v3 ? feetY(f) - figureHeight(f) - 2 : feetY(f) + 16;
  ovImg(ctx, lab, f.x, y, f.owner === game.player && game.stats && game.stats.invisible ? 0.4 : 0.88);
}
if (typeof drawLabel === 'function') {
  const _hstLabel = drawLabel;
  // eslint-disable-next-line no-global-assign
  drawLabel = function (ctx, e) {
    if (e && e.hstPet) {
      try { hstNamensschild(ctx, e); } catch (err) { /* ohne Schild */ }
      return;
    }
    return _hstLabel(ctx, e);
  };
}
// 3D: die Schilder sammelt drawOverlay3 (drei-kern.js) – dort kommen die sichtbaren Tiere mit in die Liste
function hstLabelListe(list, inView) {
  if (!HST_FIG.size) return;
  for (const f of HST_FIG.values()) if (f.seen && hstSichtbar(f) && (!inView || inView(f.x, f.y))) list.push(f);
}

// --- 3D: neben der Figur mitführen (im selben Durchgang wie die Spielerfiguren, syncPlayer3) ----------------------------
// Bodenhöhe unter dem Tier (seit 15.89), wie das Bodennetz sie baut (drei-kern.js: Höhe je Kachel zwischen den
// Kachelmitten, Wiese leicht gewellt um bis zu ±0,035). Figuren stehen auf 0 – für die großen fällt das nicht auf, die
// Pfoten der kleinen Tiere sind aber kaum 0,03 hoch und versanken auf jeder Welle im Gras („halb im Boden“).
const HST_BODEN = { t: {} };
function hstBoden3(wx, wy) {
  if (typeof tileSample !== 'function' || typeof TILE === 'undefined') return 0;
  const vx = wx / TILE;
  const vy = wy / TILE;
  const fx = vx - 0.5;
  const fy = vy - 0.5;
  const ix = Math.floor(fx);
  const iy = Math.floor(fy);
  const ax = fx - ix;
  const ay = fy - iy;
  const c = HST_BODEN;
  // Höhen der vier Kachelmitten nur neu holen, wenn das Tier in ein anderes Feld läuft (kurz gemerkt)
  const key = ix * 100003 + iy;
  const home = typeof V3 !== 'undefined' ? V3.home : null;
  let e = c[key];
  if (!e || e.at < game.time - 2 || e.at > game.time || e.home !== home) {
    const H = (x, y) => +tileSample(x, y, c.t).h || 0;
    e = c[key] = { at: game.time, home, h: [H(ix, iy), H(ix + 1, iy), H(ix, iy + 1), H(ix + 1, iy + 1)] };
    if (Object.keys(c).length > 64) for (const k of Object.keys(c)) if (k !== 't' && (c[k].at < game.time - 2 || c[k].at > game.time)) delete c[k];
  }
  let h = (e.h[0] * (1 - ax) + e.h[1] * ax) * (1 - ay) + (e.h[2] * (1 - ax) + e.h[3] * ax) * ay;
  if (h <= 0.2 && h > -0.05) h += Math.sin(vx * 1.3 + vy * 0.7) * Math.cos(vy * 1.1) * 0.035;
  return Math.max(-0.3, Math.min(0.3, h));
}
// Mini-Bosse (seit 15.90): das echte 3D-Modell des Bosses (eigener Modellschlüssel, nicht mit dem Boss geteilt – kein
// Schein, keine Zustände des Bosses), verkleinert auf mini.h3 Einheiten. Bewegt wie der Boss selbst (bossAnim3 bei
// Endbossen mit eigenem Modell, sonst animateCreature) mit einer Stellvertreter-Figur ohne Ziel: Laufen, Atmen, Umsehen –
// kein Brüllen, keine Angriffe, keine Dauereffekte (BS_LIVE3). Danach auf die Bodenhöhe gesetzt, Schatten darunter.
// Ohne den Leuchtkreis am Boden, den starke Monster sonst tragen (b.ohneKreis, monsterFlair3 in drei-figuren.js).
function hstMini3(f, dt) {
  const D = f.def;
  const typ = D.mini.typ;
  if (typeof MONSTER_TYPES === 'undefined' || !MONSTER_TYPES[typ] || typeof monsterBuild !== 'function') return;
  const a = actorFor(entityKey(f), 'hstmini:' + typ, (b) => {
    b.ohneKreis = true;
    return monsterBuild(b, typ, 0);
  });
  if (!a) return;
  if (!a.hstInit) {
    a.hstInit = true;
    if (a.meshes.lit) a.meshes.lit.castShadow = false;
    if (a.meshes.shadow) a.meshes.shadow.visible = false;
  }
  // pet3: Haustier (Mini-Ignar fliegt der Figur hinterher, bosse3d.js)
  const e = f.__me || (f.__me = { id: 7, typeId: typ, type: MONSTER_TYPES[typ], r: 4, hp: 1, maxHp: 1, target: null, facing: 1, moving: false, pet3: true });
  e.x = f.x;
  e.y = f.y;
  e.moving = f.moving;
  e.facing = f.dirX;
  const m = a.model;
  // Größe: Weltmaß der Bauanleitung (model.height) auf mini.h3
  const gs = D.mini.h3 / Math.max(0.05, m.height || 1);
  // seit 15.96: die Bossbewegung kennt das echte Maß (Schrittlänge passend zum Tempo, bsGait3 in bosse3d.js)
  a.bsScale = gs;
  if (m.boss3 && typeof bossAnim3 === 'function') {
    bossAnim3(a, e, dt);
    if (typeof BS_LIVE3 !== 'undefined') BS_LIVE3.delete(a);
  } else if (typeof animateCreature === 'function') animateCreature(a, e, dt, f.moving, 0, 0, 0);
  const k = gs / (m.scale || 1);
  a.group.scale.setScalar(gs);
  const boden = hstBoden3(f.x, feetY(f));
  // Höhe aus der Bewegung (Geister schweben) mit verkleinern, nie unter den Boden
  const geist = hstMiniGeist(D);
  const schweb = Math.max(geist ? 0.16 + Math.sin(f.t * 2.5) * 0.04 : 0, (a.group.position.y || 0) * k) + hstFreude(f) * 0.12;
  a.group.position.y = boden + schweb;
  const own = f.owner === game.player;
  setActorAlpha(a, own && game.stats && game.stats.invisible ? 0.35 : 1);
  if (a.aura) a.aura.visible = false;
  if (a.blob) {
    a.blob.visible = true;
    a.blob.position.y = (0.024 - schweb) / gs;
    // Halbmesser etwa die halbe Höhe des Tiers (das Bodenschatten-Maß der Bossmodelle ist für ihre volle Größe gedacht)
    a.blob.scale.setScalar(((D.mini.h3 * 0.55) / gs) * Math.max(0.62, 1 - schweb * 1.4));
  }
  a.lift = schweb + boden;
}
function hstSync3(f, dt) {
  const D = f.def;
  if (D.art === 'mini') return hstMini3(f, dt);
  const a = actorFor(entityKey(f), 'pet:' + D.id, (b) => {
    const r = HST_BAU3[D.id](b);
    r.scale = HST.gross3 / HST.K3;
    return r;
  });
  if (!a) return;
  if (!a.hstInit) {
    a.hstInit = true;
    // kleine Tiere werfen keinen echten Schatten (der weiche Bodenschatten reicht)
    if (a.meshes.lit) a.meshes.lit.castShadow = false;
  }
  resetBones(a);
  const B = a.bones;
  const K = HST.K3;
  const t = f.t;
  const boden = hstBoden3(f.x, feetY(f));
  placeActor(a, f, feetY(f), boden);
  turnToward(a, Math.atan2(f.fx, f.fy), Math.min(1, dt * 9));
  a.group.rotation.y = a.heading;
  const own = f.owner === game.player;
  setActorAlpha(a, own && game.stats && game.stats.invisible ? 0.35 : 1);
  const gs = a.group.scale.y || 1;
  const fr = hstFreude(f);
  let hoch = 0; // Höhe über dem Boden (Maß der Bauanleitung) für Schatten und Namen
  if (D.art === 'lauf') {
    // seit 15.89: Schritte nach dem Tempo (f.gang), diagonale Beinpaare im Wechsel, die Pfote hebt sich beim
    // Vorschwingen; der Körper wippt, die Beine gehen gegenläufig mit, damit die Pfoten am Boden bleiben
    const mv = f.moving ? 1 : 0;
    const ph = (f.gang || 0) * Math.PI * 2;
    const amp = D.id === 'glutsalamander' ? 0.5 : D.id === 'pilzling' ? 0.45 : 0.62;
    for (const [bn, off] of [[HB.vl, 0], [HB.hr, 0], [HB.vr, Math.PI], [HB.hl, Math.PI]]) {
      const w = ph + off;
      B[bn].rotation.x = Math.sin(w) * amp * mv;
      B[bn].position.y += Math.max(0, -Math.cos(w)) * 0.016 * K * mv;
    }
    const bob = mv ? Math.abs(Math.cos(ph)) * 0.007 : (Math.sin(t * 2.2) * 0.5 + 0.5) * 0.004;
    B[HB.body].position.y += bob * K;
    for (const bn of [HB.vl, HB.vr, HB.hl, HB.hr]) B[bn].position.y -= bob * K;
    B[HB.tail].rotation.y = mv ? Math.sin(ph) * 0.35 : Math.sin(t * 3) * 0.3;
    if (mv) B[HB.head].rotation.x = Math.sin(ph * 2) * 0.05;
    else {
      // in Ruhe: umsehen und ab und zu schnuppern
      B[HB.head].rotation.y = Math.sin(t * 0.7 + f.seite) * 0.3;
      B[HB.head].rotation.x = hstSchnuppern(f) ? Math.sin(t * 22) * 0.06 - 0.08 : Math.sin(t * 1.3) * 0.05;
    }
    B[HB.ohr].rotation.z = hstZucken(f) * 0.25 + Math.sin(t * 2.7) * 0.04;
    if (D.id === 'glutsalamander') {
      // schlängelt: Körper, Schwanz und Kopf gegeneinander
      B[HB.body].rotation.y = Math.sin(ph) * 0.12 * mv;
      B[HB.tail].rotation.y += -Math.sin(ph) * 0.3 * mv;
      B[HB.head].rotation.y += -Math.sin(ph) * 0.1 * mv;
    } else if (D.id === 'pilzling') {
      // watschelt: zur Seite des Standbeins geneigt, die Beine bleiben senkrecht, die Ärmchen schwingen
      const roll = mv ? Math.sin(ph) * 0.12 : Math.sin(t * 1.5) * 0.03;
      B[HB.body].rotation.z = roll;
      B[HB.vl].rotation.z = -roll;
      B[HB.vr].rotation.z = -roll;
      B[HB.fl].rotation.x = Math.sin(ph) * 0.5 * mv;
      B[HB.fr].rotation.x = -Math.sin(ph) * 0.5 * mv;
    }
    if (fr) {
      B[HB.root].position.y += fr * 0.1 * K;
      hoch = fr * 0.1;
    }
  } else if (D.art === 'hops') {
    // Sprungbogen aus f.hop: Absprung und Landung genau am Boden
    const h = Math.sin((f.hop || 0) * Math.PI) + fr;
    hoch = h * 0.1;
    B[HB.root].position.y += hoch * K;
    B[HB.hl].rotation.x = h * 0.9;
    B[HB.hr].rotation.x = h * 0.9;
    B[HB.vl].rotation.x = -h * 0.5;
    B[HB.vr].rotation.x = -h * 0.5;
    B[HB.ohr].rotation.x = h * 0.45 + (f.moving ? 0 : Math.sin(t * 1.7) * 0.06) + hstZucken(f) * 0.2;
    B[HB.fl].rotation.z = h * 0.8;
    B[HB.fr].rotation.z = -h * 0.8;
    if (!f.moving && !(f.hop > 0)) B[HB.head].rotation.y = Math.sin(t * 0.9) * 0.35;
  } else if (D.art === 'flug') {
    hoch = 0.42 + Math.sin(t * 3) * 0.035 + fr * 0.08;
    B[HB.body].position.y += hoch * K;
    const fl = Math.sin(t * 24);
    B[HB.fl].rotation.z = 0.25 + fl * 0.75;
    B[HB.fr].rotation.z = -(0.25 + fl * 0.75);
    B[HB.body].rotation.x = f.moving ? 0.2 : Math.sin(t * 1.6) * 0.08;
  } else {
    hoch = 0.24 + Math.sin(t * 2) * 0.03 + fr * 0.08;
    B[HB.body].position.y += hoch * K;
    if (D.id === 'kristallgeist') {
      B[HB.body].rotation.y = Math.sin(t * 0.8) * 0.5;
      for (const [bn, ph] of [[HB.fl, 0], [HB.fr, Math.PI]]) {
        const r = B[bn];
        r.position.y += Math.sin(t * 2.4 + ph) * 0.03 * K;
        r.position.z += Math.cos(t * 1.6 + ph) * 0.05 * K;
      }
    } else {
      const w = Math.sin(t * 2);
      B[HB.vl].rotation.x = w * 0.3;
      B[HB.hr].rotation.x = w * 0.3;
      B[HB.vr].rotation.x = -w * 0.3;
      B[HB.hl].rotation.x = -w * 0.3;
      B[HB.body].rotation.z = Math.sin(t * 1.3) * 0.05;
      B[HB.ohr].rotation.z = hstZucken(f) * 0.3;
    }
  }
  // Bodenschatten knapp über dem Boden unter dem Tier (vorher 0,012 über der Höhe 0 – auf der gewellten Wiese meist
  // unter dem Boden, darum bei Fliegern und Schwebern unsichtbar); je höher das Tier, desto kleiner, nie ganz weg
  if (a.blob) {
    a.blob.visible = true;
    a.blob.position.y = 0.024 / gs;
    a.blob.scale.setScalar((a.model.blob || 0.5) * Math.max(0.62, 1 - hoch * 0.8));
  }
  // Höhe für Name und Stufe über dem Tier (v3HeadHeight)
  a.lift = hoch * K * gs + boden;
}
if (typeof syncPlayer3 === 'function') {
  const _hstSyncPlayer3 = syncPlayer3;
  // eslint-disable-next-line no-global-assign
  syncPlayer3 = function (p, dt) {
    const r = _hstSyncPlayer3(p, dt);
    // nur die echten Figuren (eigene, Mitspieler), keine Doppelgänger oder Fensterfiguren
    const f = p && (p === game.player || (p.remote && !p.abot)) ? HST_FIG.get(p) : null;
    if (f && f.seen && hstSichtbar(f)) {
      try { hstSync3(f, dt); } catch (err) { /* nächstes Bild */ }
    }
    return r;
  };
}

// --- Mitspieler: gerufenes Tier und seine Stufe ---------------------------------------------------------------------
// pe: Kennung (Text), pl: Stufe (Zahl, seit 15.89) – beides einfache Werte, die netCleanState durchlässt
if (typeof netPlayerState === 'function') {
  const _hstNet = netPlayerState;
  // eslint-disable-next-line no-global-assign
  netPlayerState = function () {
    const s = _hstNet();
    const id = hstAktivId(game.player);
    if (s && id) {
      s.pe = id;
      s.pl = hstStufe(game.player, id);
    }
    return s;
  };
}
// Empfang: Werte vor dem Original lesen (es säubert den Zustand womöglich) und nur aus der eigenen Liste übernehmen;
// die Stufe nur als ganze Zahl 1–20 (ältere Versionen senden keine: dann ohne Stufe). Steigt sie beim selben Tier,
// macht es auch hier seinen Freudensprung.
if (typeof netApplyState === 'function') {
  const _hstApply = netApplyState;
  // eslint-disable-next-line no-global-assign
  netApplyState = function (rp, s) {
    const pe = s && typeof s === 'object' ? s.pe : undefined;
    const pl = s && typeof s === 'object' ? s.pl : undefined;
    const r = _hstApply(rp, s);
    if (rp && s) {
      const id = hstGueltig(pe) ? pe : '';
      const lv = id && typeof pl === 'number' && Number.isFinite(pl) ? Math.max(1, Math.min(HST.maxStufe, Math.round(pl))) : 0;
      if (id && id === rp.petId && rp.petLv && lv > rp.petLv) {
        const f = HST_FIG.get(rp);
        if (f) f.freudeAt = game.time;
      }
      rp.petId = id;
      rp.petLv = lv;
    }
    return r;
  };
}
// Betrachten: Tier und Stufe des Mitspielers (aus seinem Zustand, wie oben geprüft) unter Stufe und Klasse
if (typeof showInspect === 'function') {
  const _hstInspect = showInspect;
  // eslint-disable-next-line no-global-assign
  showInspect = function (d) {
    const r = _hstInspect.apply(this, arguments);
    try {
      let rp = null;
      for (const x of net.players.values()) if (d && (x.realName || x.name) === d.n) { rp = x; break; }
      const el = document.querySelector('#inspectBody .quest-step');
      if (rp && hstGueltig(rp.petId) && el) {
        const D = HST_BY_ID[rp.petId];
        el.insertAdjacentHTML('afterend', `<p class="quest-step hst-insp"><span>Haustier</span>: <span>${D.name}${rp.petLv ? ` (Stufe ${rp.petLv})` : ''}</span></p>`);
      }
    } catch (err) { /* ohne Zeile */ }
    return r;
  };
}

// --- Seite „Haustiere“ in der Sammlung ------------------------------------------------------------------------------
// Bilder der Tiere: seit 15.93 fertige Porträts von vorn aus dem echten 3D-Modell (Mini-Bosse mit dem Modell ihres
// Bosses), erzeugt mit tools/haustier-bilder.js nach bilder/haustiere/<id>.webp, dazu die dunkle Silhouette für noch
// nicht gefundene Tiere (<id>-d.webp); gleich im 2D- und 3D-Modus. Vorher kleine 2D-Bilder aus der Spielwelt (für die
// Mini-Bosse das verkleinerte 2D-Bild des Bosses: kaum zu erkennen). Ein Tier ohne fertiges Bild bekommt weiter das
// gebackene 2D-Bild (hstBildGebacken).
const HST_BILD_DATEI = new Set(['igelchen', 'fuchsjunges', 'eulenkueken', 'laternenkaefer', 'kristallgeist', 'schneehase', 'pilzling', 'glutsalamander', 'mondmotte', 'wolkenschaf', 'mini_ignar', 'mini_tarkon', 'mini_morrak', 'mini_varnhal', 'mini_aurun', 'mini_morvath', 'mini_helyra', 'sonnenjunges']);
function hstBildUrl(D, dunkel) {
  if (HST_BILD_DATEI.has(D.id)) return `bilder/haustiere/${D.id}${dunkel ? '-d' : ''}.webp`;
  return hstBildGebacken(D, dunkel);
}
const HST_BILD = new Map();
function hstBildGebacken(D, dunkel) {
  const k = D.id + (dunkel ? ':d' : '');
  if (HST_BILD.has(k)) return HST_BILD.get(k);
  // Läufer im Stehen (Bild 4), alle anderen im ersten Bild; Mini-Bosse mit dem Bild ihres Bosses (seit 15.90)
  const art = D.art === 'mini' ? hstMiniArt(D) : null;
  const sp = art
    ? bakeSprite(hstMiniBounds(D, 1), (ctx) => { const s = D.mini.h2 / (art.h || 30); ctx.scale(s, s); art.draw(ctx, 0); }, 3, true)
    : bakeSprite(HST_BOUNDS, (ctx) => HST_ART2D[D.id](ctx, D.art === 'lauf' ? 4 : 0), 4, true);
  // seit 15.90 rund wie das Porträt: auf den sichtbaren Teil zugeschnitten, quadratisch, das Tier in der Mitte
  const c = hstZuschnitt(sp.img);
  if (dunkel) {
    const x = c.getContext('2d', CPU_CANVAS);
    x.globalCompositeOperation = 'source-in';
    x.fillStyle = '#6a5e50';
    x.fillRect(0, 0, c.width, c.height);
  }
  const url = c.toDataURL();
  HST_BILD.set(k, url);
  return url;
}
// Quadratischer Ausschnitt um alles Sichtbare (Deckkraft über 10 %), mit etwas Rand für das runde Bild
function hstZuschnitt(img) {
  const w = img.width;
  const h = img.height;
  const t = newCanvas(w, h);
  const tx = t.getContext('2d', CPU_CANVAS);
  tx.drawImage(img, 0, 0);
  let x0 = w;
  let y0 = h;
  let x1 = -1;
  let y1 = -1;
  try {
    const d = tx.getImageData(0, 0, w, h).data;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (d[(y * w + x) * 4 + 3] <= 26) continue;
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
    }
  } catch (err) { /* ohne Zuschnitt */ }
  if (x1 < x0) return t;
  const bw = x1 - x0 + 1;
  const bh = y1 - y0 + 1;
  const S = Math.ceil(Math.max(bw, bh) * 1.16);
  const c = newCanvas(S, S);
  c.getContext('2d', CPU_CANVAS).drawImage(t, x0, y0, bw, bh, Math.round((S - bw) / 2), Math.round((S - bh) / 2), bw, bh);
  return c;
}
// Bonus eines Tiers als Zeile: „Stark gegen Monster +2,7 %“ (Name und Zahl getrennt, damit beides übersetzt wird);
// Spieler-Boni mit dem Hinweis, wo sie wirken
const hstBonusHtml = (D, v) => `<span>${HST_BONI[D.bonus].name}</span> <b>${hstWertText(D, v)}</b>` +
  (HST_BONI[D.bonus].pvp ? ' <small class="hst-pvpnur">(<span>nur im offenen Kampf der Seiten</span>)</small>' : '');
function hstKarteStufe(p, D) {
  const ep = hstEpVon(p, D.id);
  const st = hstStufeAus(ep);
  const v = hstBonusAuf(D, st);
  let s = `<span class="hst-stufe"><span>Stufe ${st}</span> <small>/ ${HST.maxStufe}</small></span>`;
  if (st >= HST.maxStufe) s += '<span class="hst-bar voll"><i style="width:100%"></i><em>Höchststufe</em></span>';
  else {
    const von = Math.floor(ep - HST_EP_SUMME[st - 1]);
    const bis = hstEpFuer(st);
    s += `<span class="hst-bar" title="Erfahrung, wenn du Monster besiegst – etwa ein Punkt je Monster deiner Stufe"><i style="width:${Math.max(0, Math.min(100, (von / bis) * 100)).toFixed(1)}%"></i>` +
      `<em>${von.toLocaleString('de-DE')} / ${bis.toLocaleString('de-DE')} EP</em></span>`;
  }
  s += `<span class="hst-bonus">${hstBonusHtml(D, v)}</span>`;
  if (st < HST.maxStufe) {
    s += `<small class="hst-mehr"><span>Nächste Stufe</span> <b>${hstWertText(D, hstBonusAuf(D, st + 1))}</b> · ` +
      `<span>Höchstwert</span> <b>${hstWertText(D, D.max)}</b></small>`;
  }
  return s;
}
// Fundort als Textstücke (je eines übersetzt): Gebiete, „Monster bei Nacht“, „Monster in Dungeons“, „Seelensteine“
// oder der Name des Bosses
function hstOrt(D) {
  const F = D.fund;
  if (!F) return ['Von Anfang an dabei'];
  if (F.art === 'ruf') return ['Ruf: Verbündet bei allen vier Lagern'];
  if (F.art === 'boss') return [typeof MONSTER_TYPES !== 'undefined' && MONSTER_TYPES[F.typ] ? MONSTER_TYPES[F.typ].name : F.typ];
  if (F.art === 'stein') return ['Seelensteine'];
  if (F.art === 'nacht') return ['Monster bei Nacht'];
  if (F.art === 'dungeon') return ['Monster in Dungeons'];
  return F.zonen.map((id) => {
    const z = typeof ZONES !== 'undefined' ? ZONES.find((x) => x.id === id) : null;
    return z ? z.name : id;
  });
}
// Geschenk der vier Lager (ruf.js): wie viele schon „Verbündet“ sind
const hstRufZeile = (p) => (typeof rufZahl === 'function' && typeof RUF_LAGER !== 'undefined'
  ? `<small class="hst-glueck"><span>Lager verbündet</span> <b>${rufZahl(p, 3)} / ${RUF_LAGER.length}</b></small>` : '');
const hstJe = (F) => (F.art === 'boss' ? 'je Sieg' : F.art === 'stein' ? 'je Seelenstein' : 'je Monster');
const hstChance = (c) => (c * 100).toLocaleString('de-DE', { maximumFractionDigits: c < 0.001 ? 3 : c < 0.01 ? 2 : 1 }) + ' %';
function hstKarte(p, h, D, aktiv, neu) {
  const hat = !!h.own[D.id];
  const F = D.fund;
  // Bild mit runder Stufen-Plakette wie am Porträt (seit 15.90)
  let s = `<div class="hst-karte${hat ? '' : ' fehlt'}${D.id === aktiv ? ' aktiv' : ''}${D.art === 'mini' ? ' mini' : ''}${D.id === HST_UI.sicht ? ' wahl' : ''}" data-hstwahl="${D.id}">` +
    `<span class="hst-bild"><span class="hst-rund"><img src="${hstBildUrl(D, !hat)}" alt=""></span>${hat ? `<i class="hst-lv">${hstStufe(p, D.id)}</i>` : ''}</span>` +
    `<b>${D.name}</b>${neu.has(D.id) ? '<i class="hst-neu">Neu</i>' : ''}`;
  s += hat ? hstKarteStufe(p, D) : `<span class="hst-bonus"><span>${HST_BONI[D.bonus].name}</span> <span>bis</span> <b>${hstWertText(D, D.max)}</b></span>`;
  if (hat) s += `<small>${D.text}</small>`;
  s += `<small class="hst-quelle"><span>Fundort:</span> ${hstOrt(D).map((t) => `<span>${t}</span>`).join(' · ')}</small>`;
  if (!hat && F && F.art === 'ruf') s += hstRufZeile(p);
  else if (!hat && F) {
    const g = Math.floor(+h.gl[D.id] || 0);
    s += `<small class="hst-glueck"><span>Chance</span> <b>${hstChance(F.chance)}</b> <span>${hstJe(F)}</span> · ` +
      `<span>Glück</span> <b>${g.toLocaleString('de-DE')} / ${F.sicher.toLocaleString('de-DE')}</b></small>`;
  }
  if (hat) s += D.id === aktiv ? '<button type="button" class="mini-btn" data-hstweg>Wegschicken</button>' : `<button type="button" class="mini-btn btn-primary" data-hstruf="${D.id}">Rufen</button>`;
  return s + '</div>';
}
// seit 15.91: Steckbrief oben im Reiter „Haustiere“ – das angeklickte Tier, sonst das gerufene, sonst das Igelchen: großes
// Bild mit Stufe, Beschreibung, Erfahrung, Bonus jetzt / nächste Stufe / Höchstwert, wo er wirkt, Fundort und Glück
const HST_UI = { wahl: '', sicht: '' };
function hstSteckbrief(p, h, aktiv) {
  const id = hstGueltig(HST_UI.wahl) ? HST_UI.wahl : aktiv || 'igelchen';
  const D = HST_BY_ID[id];
  HST_UI.sicht = D ? id : '';
  if (!D) return '';
  const hat = !!h.own[id];
  const F = D.fund;
  const B = HST_BONI[D.bonus];
  let s = `<div class="hst-steck${hat ? '' : ' fehlt'}${id === aktiv ? ' aktiv' : ''}">` +
    `<span class="hst-bild"><span class="hst-rund"><img src="${hstBildUrl(D, !hat)}" alt=""></span>${hat ? `<i class="hst-lv">${hstStufe(p, id)}</i>` : ''}</span>` +
    `<div class="hst-steck-info"><b class="hst-steck-name">${D.name}</b><small>${D.text}</small>`;
  s += hat ? hstKarteStufe(p, D) : `<span class="hst-bonus"><span>${B.name}</span> <span>bis</span> <b>${hstWertText(D, D.max)}</b></span>`;
  s += `<small class="hst-wirkt">${B.pvp ? 'Wirkt nur, solange das Tier gerufen ist – nur im offenen Kampf der Seiten, nicht im Duell und nicht in der Turnierarena.' : 'Wirkt nur, solange das Tier gerufen ist – nur gegen Monster, nie gegen Spieler.'}</small>`;
  s += `<small class="hst-quelle"><span>Fundort:</span> ${hstOrt(D).map((t) => `<span>${t}</span>`).join(' · ')}</small>`;
  if (!hat && F && F.art === 'ruf') s += hstRufZeile(p);
  else if (!hat && F) {
    const g = Math.floor(+h.gl[D.id] || 0);
    s += `<small class="hst-glueck"><span>Chance</span> <b>${hstChance(F.chance)}</b> <span>${hstJe(F)}</span> · ` +
      `<span>Glück</span> <b>${g.toLocaleString('de-DE')} / ${F.sicher.toLocaleString('de-DE')}</b></small>`;
  }
  if (hat) s += id === aktiv ? '<button type="button" class="mini-btn" data-hstweg>Wegschicken</button>' : `<button type="button" class="mini-btn btn-primary" data-hstruf="${id}">Rufen</button>`;
  return s + '</div></div>';
}
function hstHtml(p) {
  hstCss();
  const h = hstState(p);
  const aktiv = hstAktivId(p);
  const neu = new Set(h.neu);
  const n = hstZahl(p);
  const pvp = aktiv && hstImPvp() && !HST_BONI[HST_BY_ID[aktiv].bonus].pvp;
  let s = `<div class="hst"><p class="hst-kopf"><span>Haustiere</span> <b>${n} / ${HAUSTIERE.length}</b>`;
  if (aktiv) {
    const D = HST_BY_ID[aktiv];
    s += ` · <span>Bei dir:</span> <b>${D.name}</b> <span>Stufe ${hstStufe(p, aktiv)}</span> · ${hstBonusHtml(D, hstBonusAuf(D, hstStufe(p, aktiv)))}` +
      (pvp ? ' <small class="hst-pvp">(PvP)</small>' : '') + ' <button type="button" class="mini-btn" data-hstweg>Wegschicken</button>';
  }
  s += '</p><p class="hst-hint">Das gerufene Tier gibt dir seinen Bonus, immer nur ein Tier. Weitere Tiere findest du selten beim Farmen: in bestimmten Gebieten, bei Nacht, in Dungeons, an Seelensteinen – und Mini-Bosse nur bei ihrem Boss. Der Glückszähler macht den Fund irgendwann sicher.</p>';
  s += hstSteckbrief(p, h, aktiv);
  for (const [titel, mini] of [['Haustiere', false], ['Mini-Bosse', true]]) {
    if (mini) s += `<h4 class="hst-gruppe">${titel}</h4>`;
    s += '<div class="hst-grid">' + HAUSTIERE.filter((D) => (D.art === 'mini') === mini).map((D) => hstKarte(p, h, D, aktiv, neu)).join('') + '</div>';
  }
  h.neu = [];
  return s + '</div>';
}
function hstBind(root) {
  root.querySelectorAll('[data-hstruf]').forEach((b) => b.addEventListener('click', () => { if (hstRufen(b.dataset.hstruf)) ui.renderCharPanel(); }));
  root.querySelectorAll('[data-hstweg]').forEach((b) => b.addEventListener('click', () => { if (hstWegschicken()) ui.renderCharPanel(); }));
  // seit 15.91: Karte anklicken zeigt ihren Steckbrief oben (und rückt ihn ins Bild)
  root.querySelectorAll('[data-hstwahl]').forEach((c) => c.addEventListener('click', (ev) => {
    if (ev.target.closest('button')) return;
    HST_UI.wahl = c.dataset.hstwahl;
    ui.renderCharPanel();
    const sb = document.querySelector('#charBody .hst-steck');
    if (sb && sb.scrollIntoView) sb.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }));
}
// seit 15.91: eigener Reiter „Haustiere“ im Charakterfenster direkt nach „Begleiter“ (vorher Unterseite der Sammlung –
// zu lange Wege); die Zahl am Reiter zeigt neu gefundene Tiere
if (typeof CHAR_TABS_EXTRA !== 'undefined') {
  const tab = { id: 'haustiere', label: 'Haustiere', show: () => true, html: hstHtml, bind: hstBind, dot: (p) => (p && p.haustiere && Array.isArray(p.haustiere.neu) ? p.haustiere.neu.length : 0) };
  const i = CHAR_TABS_EXTRA.findIndex((t) => t.id === 'sammlung');
  if (i >= 0) CHAR_TABS_EXTRA.splice(i, 0, tab);
  else CHAR_TABS_EXTRA.push(tab);
}
function hstCss() {
  if (document.getElementById('hstCss')) return;
  const st = document.createElement('style');
  st.id = 'hstCss';
  st.textContent =
    '.hst-kopf{display:flex;flex-wrap:wrap;gap:4px 6px;align-items:center;margin:0 0 4px}.hst-kopf b{color:#ffd96a}.hst-hint{opacity:.75;font-size:12px;margin:0 0 8px}' +
    '.hst-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:7px}' +
    '.hst-karte{position:relative;display:flex;flex-direction:column;align-items:center;gap:2px;padding:6px 7px 7px;border-radius:9px;' +
    'background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.12);text-align:center}' +
    '.hst-karte img{width:96px;height:72px;image-rendering:auto}.hst-karte b{font-size:13px;color:#f0e6cc}.hst-karte small{font-size:11px;opacity:.8}' +
    '.hst-karte.fehlt{opacity:.7}.hst-karte.fehlt b{color:#9a907c}.hst-karte.aktiv{border-color:rgba(159,224,143,.7);box-shadow:0 0 10px rgba(120,220,120,.18) inset}' +
    '.hst-quelle{color:#c9b88a}.hst-karte .mini-btn{margin-top:auto}' +
    '.hst-neu{position:absolute;top:4px;right:5px;font-style:normal;font-size:10px;font-weight:700;padding:0 5px;border-radius:7px;background:#d8402f;color:#fff}' +
    // seit 15.89: Stufe, Erfahrungsbalken und Bonus je Tier
    '.hst-stufe{font-size:12px;color:#ffe9b0;font-weight:700}.hst-stufe small{font-weight:400;color:#c9b88a}' +
    '.hst-bar{position:relative;display:block;width:100%;max-width:150px;height:13px;border-radius:7px;background:rgba(0,0,0,.45);border:1px solid rgba(159,224,143,.35);overflow:hidden}' +
    '.hst-bar i{position:absolute;left:0;top:0;bottom:0;background:linear-gradient(90deg,#4a8a3a,#9fe08f)}.hst-bar.voll i{background:linear-gradient(90deg,#b8902a,#ffd96a)}' +
    '.hst-bar em{position:relative;display:block;text-align:center;font:600 9.5px/13px system-ui,sans-serif;font-style:normal;color:#fff;text-shadow:0 1px 2px #000}' +
    '.hst-bonus{font-size:11.5px;color:#d6efc4}.hst-karte .hst-bonus b{font-size:12px;color:#9fe08f}' +
    '.hst-karte .hst-mehr{font-size:10.5px;opacity:.85}.hst-karte .hst-mehr b{font-size:10.5px;color:#cfe8b8}.hst-pvp{color:#ff9a8a}' +
    // „Rufen“: .mini-btn (später in style.css) überschrieb den goldenen Grund von .btn-primary – dunkle Schrift auf dunklem Knopf
    '.hst-karte .mini-btn.btn-primary{background:linear-gradient(#d2ae66,#a9833d);color:#1b130a;border-color:#e5c582}' +
    // seit 15.90: rundes Bild mit Stufen-Plakette unten rechts (wie das Porträt oben links), Fund und Glück, Gruppe der
    // Mini-Bosse
    '.hst-bild{position:relative;display:block;width:76px;height:76px;margin:1px 0 3px}' +
    '.hst-rund{display:block;width:100%;height:100%;box-sizing:border-box;border-radius:50%;overflow:hidden;border:2px solid #c9a35a;' +
    'background:radial-gradient(circle at 50% 40%,rgba(255,236,190,.14),rgba(0,0,0,.4) 72%);box-shadow:0 0 0 1px #120c08,inset 0 0 8px rgba(0,0,0,.6)}' +
    '.hst-karte .hst-rund img{display:block;width:100%;height:100%;object-fit:contain}.hst-karte.fehlt .hst-rund{border-color:#5a4c3a}' +
    '.hst-lv{position:absolute;right:-5px;bottom:-4px;min-width:22px;height:22px;padding:0 4px;box-sizing:border-box;border-radius:11px;' +
    'display:grid;place-items:center;font:800 11.5px/1 var(--font-body,system-ui),sans-serif;font-style:normal;color:#1b130a;' +
    'background:linear-gradient(#f2d48a,#b8913f);border:1px solid #3a2608;box-shadow:0 1px 3px rgba(0,0,0,.55)}' +
    '.hst-glueck{color:#d8c8f0}.hst-karte .hst-glueck b{font-size:11px;color:#e8dcff}.hst-pvpnur{font-size:10px;opacity:.8}' +
    '.hst-gruppe{margin:12px 0 6px;font-size:13px;color:#ffd96a}.hst-karte.mini{border-color:rgba(255,200,110,.25)}' +
    // seit 15.91: Steckbrief oben, Karten anklickbar
    '.hst-steck{display:flex;gap:14px;align-items:flex-start;padding:10px 12px;margin:0 0 10px;border-radius:10px;background:rgba(255,255,255,.05);border:1px solid rgba(201,163,90,.45)}' +
    '.hst-steck.aktiv{border-color:rgba(159,224,143,.7)}.hst-steck .hst-bild{width:112px;height:112px;flex:none}' +
    '.hst-steck .hst-rund img{display:block;width:100%;height:100%;object-fit:contain}.hst-steck.fehlt .hst-rund{border-color:#5a4c3a}.hst-steck.fehlt img{opacity:.75}' +
    '.hst-steck .hst-lv{min-width:28px;height:28px;font-size:14px;border-radius:14px}' +
    '.hst-steck-info{display:flex;flex-direction:column;align-items:flex-start;gap:3px;min-width:0;flex:1}.hst-steck-name{font-size:16px;color:#ffe9b0}' +
    '.hst-steck small{font-size:12px;opacity:.85}.hst-steck .hst-bar{max-width:260px}.hst-steck .hst-bonus{font-size:13px}.hst-steck .hst-bonus b{color:#9fe08f}' +
    '.hst-steck .hst-mehr b{color:#cfe8b8}.hst-steck .hst-glueck b{color:#e8dcff}.hst-wirkt{color:#bfd8ff}.hst-steck .mini-btn{margin-top:4px}' +
    '.hst-steck .mini-btn.btn-primary{background:linear-gradient(#d2ae66,#a9833d);color:#1b130a;border-color:#e5c582}' +
    '.hst-karte{cursor:pointer}.hst-karte.wahl{outline:2px solid rgba(255,217,106,.8);outline-offset:-1px}' +
    '@media (max-width:520px){.hst-steck .hst-bild{width:84px;height:84px}.hst-steck{gap:10px}}';
  document.head.appendChild(st);
}

// --- Charakterfenster, Seite „Werte“: Zeile für den Haustier-Bonus (seit 15.89) ---------------------------------------
// Unter „Boni“ als erste Zeile. „Stark gegen Monster“ und „Mehr Gold“ zeigen die Summe der Ausrüstung gegen ihre
// Obergrenze und das Tier extra (sonst stünde dort z. B. „24 % / 20 %“, obwohl die Ausrüstung genau am Deckel ist).
const HST_WERTE_ZEILE = { monster: ['Stark gegen Monster', 'monsterDmg'], gold: ['Mehr Gold', 'goldFind'] };
function hstWerteZeile() {
  const body = typeof $ === 'function' ? $('charBody') : null;
  const page = body && body.querySelector('.char-page[data-page="werte"]');
  if (!page) return;
  const dls = page.querySelectorAll('dl.stats');
  const boni = dls[1];
  const p = game.player;
  if (!boni || !p) return;
  const s = playerStats(p);
  const id = s.hstId || '';
  const row = document.createElement('div');
  row.className = 'hst-werte';
  if (id) {
    const D = HST_BY_ID[id];
    // seit 15.90: die Spieler-Boni der Mini-Bosse wirken umgekehrt nur gegen Spieler (offener Kampf der Seiten)
    row.title = HST_BONI[D.bonus].pvp
      ? 'Wirkt nur, solange das Tier gerufen ist – nur im offenen Kampf der Seiten, nicht im Duell und nicht in der Turnierarena.'
      : 'Wirkt nur, solange das Tier gerufen ist – nur gegen Monster, nie gegen Spieler.';
    row.innerHTML = `<dt><span>Haustier</span> · <span>${D.name} (Stufe ${hstStufe(p, id)})</span></dt>` +
      `<dd>${hstBonusHtml(D, s.hstWert || 0)}${s.hstPvp && !HST_BONI[D.bonus].pvp ? ' <small class="cap">(PvP)</small>' : ''}</dd>`;
    const z = HST_WERTE_ZEILE[D.bonus];
    if (z && !s.hstPvp && s.hstWert > 0) {
      for (const dt of boni.querySelectorAll('dt')) {
        if (dt.textContent.trim() !== z[0] || !dt.nextElementSibling) continue;
        const pct = (v) => Math.round(v * 100) + ' %';
        const cap = typeof BONUS_CAPS !== 'undefined' ? BONUS_CAPS[z[1]] : 0;
        const ohne = Math.max(0, (s[z[1]] || 0) - s.hstWert);
        dt.nextElementSibling.innerHTML = pct(ohne) + (cap ? ` <small class="cap">/ ${pct(cap)}</small>` : '') +
          ` <small class="cap">+ ${hstWertText(D, s.hstWert).slice(1)} <span>Haustier</span></small>`;
      }
    }
  } else {
    row.title = 'Charakterfenster → Haustiere';
    row.innerHTML = '<dt><span>Haustier</span></dt><dd><small class="cap">keines gerufen</small></dd>';
  }
  boni.insertBefore(row, boni.firstChild);
}
if (typeof ui !== 'undefined' && ui.renderCharPanel) {
  const _hstRenderChar = ui.renderCharPanel;
  ui.renderCharPanel = function () {
    const r = _hstRenderChar.apply(this, arguments);
    try { hstWerteZeile(); } catch (err) { /* ohne Zeile */ }
    return r;
  };
}

// --- Ratgeber ----------------------------------------------------------------------------------------------------
if (typeof RATGEBER_WISSEN !== 'undefined') {
  RATGEBER_WISSEN.push(
    {
      c: 'sinn', p: 3, q: 'Wie bekomme ich ein Haustier?',
      a: 'Jede Figur hat das <b>Igelchen</b> von Anfang an. Alle anderen Tiere sind seltene Beute, wenn du Monster besiegst – jeder würfelt selbst: ' +
        'Fuchsjunges in Sonnenwiesen, Dunkelwald und Dämmerwiesen, Eulenküken von Monstern bei Nacht, Laternenkäfer in Dungeons, Kristallgeist an ' +
        'Seelensteinen, Schneehase in Frostgipfel und Nachtfrost, Pilzling in Totenmoor, Schwarzmoor und Nagadschungel, Glutsalamander am Feuerberg, ' +
        'im Titanenkamm und im Aschewald, Mondmotte im Seelenhain und an der Nebelküste, Wolkenschaf auf den Himmelsterrassen und in der Donnerklamm. ' +
        'Dazu sieben <b>Mini-Bosse</b> – kleine Ausgaben großer Bosse, nur von genau diesem Boss: Weltendrache Ignar, Donnertitan Tarkon, Lichkönig ' +
        'Morrak und die vier Weltbosse. Gezielt gefarmt dauert ein Tier im Schnitt 2–4 Stunden, ein Mini-Boss etwa 11–15 Siege. Ein Glückszähler macht ' +
        'den Fund spätestens nach dem 2,5-Fachen sicher. Fundort, Chance und Glück stehen im Charakterfenster im Reiter <b>Haustiere</b>.',
      k: 'haustier haustiere begleiter tier pet pets fuchs eule igel kaefer salamander kristallgeist schneehase motte pilzling schaf mini boss beute farmen glueck fundort sammlung'
    },
    {
      c: 'sinn', q: 'Sehen andere Spieler mein Haustier?',
      a: 'Ja – dein gerufenes Tier läuft auch bei deinen Mitspielern hinter dir her (2D und 3D). Seine Stufe steht immer als kleine runde Plakette ' +
        'daneben, der Name dazu, wenn „Namen anzeigen“ an ist. Beim Betrachten steht es unter deiner Stufe. Es versteckt sich, wenn du unsichtbar ' +
        'bist oder hoch auf dem Drachen fliegst. Bei der Grafik „Niedrig“ zeigt das Spiel nur die Tiere der nächsten Mitspieler.',
      k: 'haustier sichtbar mitspieler andere sehen tier zeigen grafik niedrig name stufe plakette betrachten'
    },
    {
      c: 'kampf', q: 'Welchen Bonus gibt mein Haustier?',
      a: 'Jedes Tier hat einen eigenen Bonus. Er wirkt nur, solange das Tier gerufen ist (immer nur eines); auf Stufe 1 ein Fünftel des Höchstwerts, ' +
        'bis Stufe 20 gleichmäßig mehr. <b>Igelchen</b> Stark gegen Monster bis 5 %, <b>Fuchsjunges</b> Gold von Monstern bis 5 %, <b>Eulenküken</b> ' +
        'Erfahrung von Monstern bis 6 %, <b>Laternenkäfer</b> Seelensplitter bis 8 %, <b>Kristallgeist</b> Stark gegen Seelensteine bis 8 %, ' +
        '<b>Schneehase</b> Lauftempo außerhalb des Kampfes bis 5 %, <b>Pilzling</b> Lebensregeneration bis 0,5 %, <b>Glutsalamander</b> Abwehr gegen ' +
        'Monster bis 6 %, <b>Mondmotte</b> Erfahrung bis 8 %, <b>Wolkenschaf</b> Abwehr gegen Monster bis 8 %. Mini-Bosse: <b>Mini-Ignar</b> Stark gegen ' +
        'Monster bis 10 %, <b>Mini-Varnhal</b> Stark gegen Seelensteine bis 10 %, <b>Mini-Helyra</b> Stark gegen Bosse bis 10 %, <b>Mini-Aurun</b> Stark ' +
        'gegen Bosse bis 8 %, <b>Mini-Morvath</b> Abwehr gegen Monster bis 9 %, <b>Mini-Morrak</b> Stark gegen Spieler bis 5 % und <b>Mini-Tarkon</b> ' +
        'Abwehr gegen Spieler bis 5 %. Die Monster-Boni ruhen im PvP; die beiden Spieler-Boni wirken nur im offenen Kampf der Seiten, nie im Duell und ' +
        'nicht in der Turnierarena. Deinen Wert siehst du im Charakterfenster unter Werte.',
      k: 'haustier bonus buff stark gegen monster bosse seelensteine spieler schaden erfahrung gold splitter lauftempo regeneration abwehr pvp mini'
    },
    {
      c: 'kampf', q: 'Wie steigt mein Haustier eine Stufe auf?',
      a: 'Das gerufene Tier bekommt Erfahrung, wenn du Monster besiegst: etwa einen Punkt je Monster deiner Stufe, für Seelensteine und ' +
        'Bosse mehr (höchstens 50 je Kill), für viel schwächere Monster fast nichts – wie bei deiner eigenen Erfahrung. Das geht auch auf ' +
        'Stufe 80 weiter. Die ersten Stufen kommen schnell (Stufe 2 nach 20 Punkten, Stufe 5 nach 345), Stufe 20 braucht zusammen ' +
        '15.635 Punkte – einige Spielwochen. Jedes Tier steigt für sich auf. Stufe, Erfahrungsbalken und den Bonus jetzt, auf der nächsten ' +
        'Stufe und auf Stufe 20 zeigt das Charakterfenster im Reiter <b>Haustiere</b>.',
      k: 'haustier stufe aufsteigen leveln level erfahrung ep tier stufe 20 schnell'
    }
  );
}
