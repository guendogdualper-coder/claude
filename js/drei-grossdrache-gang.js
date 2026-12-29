'use strict';
// Bewegung der Großdrachen (seit 16.77), Körper aus drei-grossdrache.js, Werkzeuge aus drei-bewegung.js.
// Vorbild sind schwere Echsen und Greifvögel, nicht eine Maschine:
//   – Die Füße stehen fest am Boden. Erst wenn der Leib weit genug weg ist, wird einer nach dem anderen weitergesetzt; auch
//     beim Drehen auf der Stelle. Das Gewicht wandert dabei auf die stehenden Beine (Becken und Brust schieben sich hin).
//   – Der Kopf schaut voraus, der Hals folgt Glied für Glied, der Schwanz schwingt aus der Drehung nach wie eine Peitsche.
//   – Flügel: am Boden angelegt. Beim Schlag geht der Oberarm voran, Hand und Finger folgen; nach oben wird der Flügel
//     schmal, nach unten breit, und die Haut bauscht sich gegen die Luft.
//   – Angriffe: ausholen (Gewicht zurück), zuschlagen genau zum Schaden, nachklingen. Kein Körperteil springt.
// Zeiten, Reichweiten und Schaden der Angriffe bleiben unverändert – hier geht es nur ums Aussehen.

// Posenwerte: hover Höhe über dem Boden, rear aufbäumen, crouch ducken, twist Brust drehen, roll neigen, vor Leib vor/zurück,
// legsUp beide Pranken heben, clawUp eine Pranke heben, neckUp/neckFwd Hals heben/vorstrecken, kopfX/kopfZ Kopf neigen,
// jaw Maul, look Blick aufs Ziel, wing Flügel (0 angelegt … 1 offen), wingH Höhe, wingS nach vorn, flapAmp/flapHz Schlag,
// tailUp/curl Schwanz heben/biegen, glow Leuchten, lie liegen, splay Beine spreizen, droop schlaff, dreh Leib seitlich stellen
const GDR_DEF3 = { hover: 0, rear: 0, crouch: 0, twist: 0, roll: 0, vor: 0, legsUp: 0, clawUp: 0, neckUp: 0, neckFwd: 0, kopfX: 0, kopfZ: 0, jaw: 0.02, look: 1, wing: 0.02, wingH: 0, wingS: 0, flapAmp: 0, flapHz: 0.9, tailUp: 0, curl: 0, glow: 0, lie: 0, splay: 0, droop: 0, dreh: 0 };
const GDR_F3 = bwTafel({
  hover: [4.4, 0.86], rear: [6.2, 0.74], crouch: [8.5, 0.72], twist: [8, 0.7], roll: [7, 0.7], vor: [8, 0.72], legsUp: [8.5, 0.85], clawUp: [9, 0.8],
  neckUp: [6.4, 0.72], neckFwd: [8.6, 0.7], kopfX: [8, 0.75], kopfZ: [8, 0.65], jaw: [13, 0.95], look: [5, 1], wing: [6.4, 0.8], wingH: [6.5, 0.66], wingS: [7, 0.7],
  flapAmp: [5, 1], flapHz: [4, 1], tailUp: [5, 0.65], curl: [6, 0.6], glow: [4, 1], lie: [3.6, 0.92], splay: [5, 0.9], droop: [3.2, 1], dreh: [8.5, 0.8]
});
const GDR_F0 = bwFeder(7, 0.8);
// Schnelle Schicht für Hiebe, Halsglieder (jedes folgt dem vorigen) und Schwanzglieder
const GDR_FS = bwFeder(30, 0.82), GDR_FH = bwFeder(36, 0.78), GDR_FK = bwFeder(9.5, 0.82), GDR_FN = bwFeder(5, 0.86), GDR_FL = bwFeder(9, 0.8), GDR_FB = bwFeder(12.5, 0.6);
const GDR_SWZ_W = [10.5, 9.2, 8.1, 7.2, 6.5, 6];
const GDR_SWZ3 = GDR_SWZ_W.map((w) => bwFeder(w, 0.46)), GDR_SWZ3S = GDR_SWZ_W.map((w) => bwFeder(w * 1.9, 0.5)), GDR_SWZ3P = GDR_SWZ_W.map((w) => bwFeder(w * 0.95, 0.62));
const GDR_BEINE = [
  { v: true, s: 1, u: GDR.upFL, l: GDR.loFL, f: GDR.pwFL, z: GDR.toFL }, { v: true, s: -1, u: GDR.upFR, l: GDR.loFR, f: GDR.pwFR, z: GDR.toFR },
  { v: false, s: 1, u: GDR.upBL, l: GDR.loBL, f: GDR.pwBL, z: GDR.toBL }, { v: false, s: -1, u: GDR.upBR, l: GDR.loBR, f: GDR.pwBR, z: GDR.toBR }
];
const GDR_NAH3 = [[1, 2], [0, 3], [0, 3], [1, 2]];
const GDR_GANG3 = [[0.25, 0.75, 0, 0.5], [0.46, 0.96, 0, 0.5]];

// Ruhemaße: Gelenke, Beine, Flügelfaltung (einmal gerechnet)
const GDR_MASS = {};
function gdrMass3() {
  const R = GDR_MASS;
  if (R.sk) return R;
  const g = gdrPunkte3(), V = (p, s = 1) => new THREE.Vector3(p[0] * s, p[1], p[2]);
  R.sk = gdrSkelett3().map((b) => V(b.pos));
  R.bein = GDR_BEINE.map((b) => bwBeinMass(...(b.v ? ['schulter', 'ellbogen', 'handgelenk', 'ballenV'] : ['huefte', 'knie', 'sprunggelenk', 'ballenH']).map((n) => V(g[n], b.s))));
  R.heim = R.bein.map((m) => [m.F.x, m.F.z]);
  R.ballen = [g.ballenV[1], g.ballenV[1], g.ballenH[1], g.ballenH[1]];
  // Angelegter Flügel: Oberarm nach hinten oben, Unterarm wieder vor, Finger als schmaler Fächer an der Flanke entlang
  const F = g.fl, d = (a, b) => V(b).sub(V(a));
  const q = (u0, u1, n1, n0 = [0, 1, 0]) => {
    const U0 = u0.clone().normalize(), U1 = new THREE.Vector3(...u1).normalize(), N0 = new THREE.Vector3(...n0), N1 = new THREE.Vector3(...n1);
    N0.addScaledVector(U0, -N0.dot(U0)).normalize();
    N1.addScaledVector(U1, -N1.dot(U1)).normalize();
    return bwRahmen(U1, N1, new THREE.Quaternion()).multiply(bwRahmen(U0, N0, new THREE.Quaternion()).conjugate());
  };
  const f = [], h = [];
  const m1 = [[0.12, -0.2, -0.97], [0.09, -0.3, -0.95], [0.05, -0.4, -0.91], [0.0, -0.5, -0.86]], m2 = [[-0.1, -0.3, -0.95], [-0.11, -0.36, -0.93], [-0.12, -0.42, -0.9], [-0.12, -0.46, -0.88]];
  for (let i = 0; i < 4; i++) {
    const [a, b] = F['F' + (i + 1)];
    f.push(q(d(F.W, a), m1[i], [0.95, 0.3, 0]));
    h.push(q(d(a, b), m2[i], [0.95, 0.3, 0]));
  }
  const li = [q(d(F.S, F.E), [0.3, 0.5, -0.81], [0.6, 0.75, 0.3]), q(d(F.E, F.W), [0.16, 0.1, 0.98], [0.75, 0.65, 0]), q(d(F.W, F.F2[0]), [0.08, -0.34, -0.94], [0.95, 0.3, 0]), ...f, ...h];
  R.falt = [li, li.map((k) => new THREE.Quaternion(k.x, -k.y, -k.z, k.w))];
  return R;
}

// Zustand einer Figur; beginnt neu, wenn die Figur ein anderes Tier wird oder springt (Teleport, Wiederkehr ins Bild)
function gdrZustand3(a, e, c, px, pz) {
  const now = game.time, sc = a.model.scale;
  let G = a.gd3;
  const weit = G ? Math.hypot(px - G.rx, pz - G.rz) : 0;
  if (!G || now - G.at > 0.7 || now < G.at || weit > 1.6 + 1.2 * sc || (G.e !== e && !c.corpse)) {
    G = a.gd3 = {
      e, x: bwWert(px), z: bwWert(pz), hv: 0, h0: a.heading, y: bwWert(), sv: bwWert(), sh: bwWert(), flug: bwWert(), fuss: null, cyc: 0, ging: false, atem: Math.random(), flap: Math.random(),
      hals: Array.from({ length: 5 }, () => [bwWert(), bwWert(), bwWert()]), kg: bwWert(), kp: bwWert(), ng: bwWert(), swz: Array.from({ length: 6 }, () => [bwWert(a.heading), bwWert()]),
      fl: Array.from({ length: 4 }, () => bwWert()), Q: {}, QV: {}, V: {}, bz: { g: 0, p: 0, bis: 0 }, ein: null, einAb: now + 2 + Math.random() * 5, saat: Math.random() * 99, zuckAb: 0, blitz: 0, lid: { next: now + 1 + Math.random() * 3, t0: -9 }, pranke: 1, neu: true, lagen: 0
    };
    c.S.V = G.V;
  }
  if (c.corpse) G.e = e;
  G.at = now;
  G.rx = px;
  G.rz = pz;
  return G;
}

// Kleine Einlagen in der Ruhe: [Name, Dauer]
const GDR_EINLAGEN = [['umsehen', 4.2], ['schnuppern', 3.4], ['strecken', 3.8], ['schuetteln', 1.7], ['umsehen', 3.6], ['schwanz', 2.6]];
function gdrRuhe3(G, T, now, D) {
  if (!G.ein && now > G.einAb) {
    let k = Math.floor(Math.random() * GDR_EINLAGEN.length);
    if (GDR_EINLAGEN[k][0] === G.letzte) k = (k + 1) % GDR_EINLAGEN.length;
    G.ein = { n: GDR_EINLAGEN[k][0], d: GDR_EINLAGEN[k][1], t0: now, s: Math.random() < 0.5 ? 1 : -1 };
    G.letzte = G.ein.n;
  }
  if (!G.ein) return;
  const E = G.ein, u = (now - E.t0) / E.d;
  if (u >= 1) {
    G.ein = null;
    G.einAb = now + 3.5 + Math.random() * 5;
    return;
  }
  const h = bwStufe(0, 0.18, u) * (1 - bwStufe(0.8, 1, u));
  if (E.n === 'umsehen') {
    D.blick = (u < 0.5 ? 1 : -1) * E.s * 1.05 * h;
    Object.assign(T, { neckUp: 0.4 * h, twist: D.blick * 0.12 });
  } else if (E.n === 'schnuppern') {
    D.blick = E.s * 0.35 * Math.sin(u * 9) * h;
    D.kopfTief = 0.35 * h;
    Object.assign(T, { neckUp: -1.0 * h, neckFwd: 0.55 * h, crouch: 0.16 * h, tailUp: 0.12 * h, jaw: 0.02 });
    D.kopfX += 0.05 * h * Math.sin((now - E.t0) * 19) * (Math.sin(u * 14) > 0 ? 1 : 0);
  } else if (E.n === 'strecken') {
    // Vorderleib tief, Flügel weit und hoch, langes Gähnen
    const g = bwStufe(0.22, 0.42, u) * (1 - bwStufe(0.6, 0.72, u));
    Object.assign(T, { crouch: 0.3 * h * (1 - g), vor: -0.1 * h, neckUp: 0.75 * h, neckFwd: -0.2 * h, wing: 0.02 + 0.98 * h, wingH: 0.42 * h, jaw: 0.95 * g, tailUp: 0.2 * h, twist: 0.08 * E.s * h });
    D.kopfX -= 0.22 * g;
    D.beben = 0.5 * g;
  } else if (E.n === 'schuetteln') {
    D.schuettel = h;
    Object.assign(T, { crouch: 0.12 * h, wing: 0.2 * h, wingH: 0.15 * h });
  } else if (E.n === 'schwanz') Object.assign(T, { curl: 0.24 * Math.sin(u * 13) * h * E.s, tailUp: 0.1 * h });
}

// Zauberposen (u = Zeit seit der Ankündigung, d = Dauer bis zum Einschlag). Jede holt gegenläufig aus: erst zurück und
// tief, dann gespannt halten, dann mit dem ganzen Leib hinein.
function gdrZauber3(kast, u, T, D) {
  const d = kast.d, nach = bsNach3(kast, u), k = bwKlemm(u / d, 0, 1);
  // gespannt: kurz vor dem Einschlag noch ein Stück weiter zurück
  const spann = bwStufe(0.55, 1, k), an = bwStufe(0, 0.35, k);
  switch (BS_KMAP3[kast.kind] || kast.kind) {
    case 'line':
      if (nach < 0) Object.assign(T, { crouch: 0.22 * an, rear: 0.16 * an, vor: -0.16 * spann, neckUp: 0.55 + 0.3 * spann, neckFwd: -0.75 * an, kopfX: 0.18 * spann, jaw: 0.12 + 0.35 * spann, wing: 0.55 + 0.3 * k, wingH: 0.3 * an, glow: 0.9 * k, look: 0, tailUp: 0.15 });
      else if (nach < 0.95) {
        Object.assign(T, { crouch: 0.42, rear: -0.04, vor: 0.16, neckUp: -0.42, neckFwd: 1.0, jaw: 1, wing: 0.95, wingH: 0.18, wingS: -0.25, glow: 1, look: 0, tailUp: 0.2 });
        D.beben = 0.9 * (1 - bwStufe(0.7, 0.95, nach));
        D.kopfG += 0.05 * Math.sin(nach * 11);
      }
      break;
    case 'meteor':
      if (nach < 0.4) Object.assign(T, { hover: 1.8 * bwStufe(0.05, 0.75, u), rear: 0.5, legsUp: 0.75, neckUp: 1.05, neckFwd: -0.1, kopfX: -0.4, jaw: nach < 0.25 ? 1 : 0.3, wing: 1.05, flapAmp: 0.85, flapHz: 1.25, glow: 1, look: 0 });
      break;
    case 'nova':
      if (nach < 0) Object.assign(T, { crouch: u < 0.16 ? 0.7 : 0, hover: 2.4 * bwStufe(0.12, 0.95, u), rear: 0.25, neckUp: 0.35, neckFwd: -0.35 * k, jaw: 0.3 + 0.3 * k, wing: 1.05, wingH: 0.35 * spann, flapAmp: 0.95 * (1 - 0.6 * spann), flapHz: 1.35, glow: 1.2 * k, look: 0.3 });
      else if (nach < 0.65) Object.assign(T, { hover: 0, crouch: 0.9, neckUp: 0.1, neckFwd: 0.45, jaw: 1, wing: 1.08, wingH: -0.3, wingS: -0.45, glow: 1.4 });
      break;
    case 'slam':
      if (nach < 0) Object.assign(T, { hover: 1.1 * bwStufe(0.15, 0.8, u), rear: 0.95 * an, legsUp: an, neckUp: 0.8, neckFwd: -0.5 * spann, jaw: 0.6, wing: 1, wingH: 0.5 * an, flapAmp: 0.55, flapHz: 1.6, look: 0.4, tailUp: -0.1 });
      else if (nach < 0.75) Object.assign(T, { hover: 0, rear: -0.1, crouch: 0.85, neckUp: -0.5, neckFwd: 0.55, jaw: 0.95, wing: 0.95, wingH: -0.12, glow: 0.7 });
      break;
    case 'buster':
      if (nach < 0) Object.assign(T, { rear: 0.4 * an, clawUp: an, twist: 0.3 * an, neckUp: 0.5, neckFwd: -0.35 * spann, jaw: 0.5, wing: 0.7, wingH: 0.3, glow: 0.6 * k, vor: -0.1 * spann });
      else if (nach < 0.65) Object.assign(T, { rear: -0.06, clawUp: -0.2, crouch: 0.5, twist: -0.32, neckUp: -0.2, neckFwd: 0.65, jaw: 0.9, wing: 0.6, vor: 0.2 });
      break;
    case 'leap':
      if (nach < 0) Object.assign(T, { crouch: 0.95 * an, vor: -0.2 * spann, neckUp: -0.35, neckFwd: -0.4 * spann, jaw: 0.35, wing: 0.55 * an + 0.45 * spann, wingH: 0.55 * spann, look: 0.6, tailUp: 0.25 * an });
      else if (nach < 0.3) Object.assign(T, { crouch: 0, legsUp: 0.9, neckUp: 0.1, neckFwd: 0.55, jaw: 1, wing: 1.05, flapAmp: 0.7, flapHz: 2, wingH: 0.1 });
      else if (nach < 0.95) Object.assign(T, { crouch: 0.85, neckUp: -0.3, neckFwd: 0.3, jaw: 0.7, wing: 0.95, wingH: 0.25 });
      break;
    case 'charge':
      if (nach < 0) Object.assign(T, { crouch: 0.55 * an, vor: -0.18 * spann, neckUp: -0.55, neckFwd: -0.25 * spann, jaw: 0.4, wing: 0.3, wingH: 0.2, look: 0, tailUp: 0.2 });
      else if (nach < 0.5) Object.assign(T, { crouch: 0.3, vor: 0.15, neckUp: -0.8, neckFwd: 0.7, jaw: 0.75, wing: 0.35, look: 0, tailUp: 0.25 });
      break;
    case 'pull':
      if (nach < 0) Object.assign(T, { rear: 0.3 * an, crouch: 0.15, neckUp: 0.6, neckFwd: -0.7 * an, jaw: 0.9, wing: 1.05, flapAmp: 0.7, flapHz: 1.6, glow: k, look: 0.3 });
      else if (nach < 0.7) Object.assign(T, { rear: -0.05, crouch: 0.5, neckUp: -0.35, neckFwd: 0.85, jaw: 0.9, wing: 0.6, glow: 1 });
      break;
    case 'chain':
      if (nach < 0) Object.assign(T, { rear: 0.25 * an, neckUp: 1.0 * an, neckFwd: -0.35 * spann, jaw: 0.5, wing: 0.9, wingH: 0.35, glow: 0.4 + k, look: 0.2 });
      else if (nach < 0.7) Object.assign(T, { rear: 0.02, crouch: 0.32, neckUp: -0.25, neckFwd: 0.85, jaw: 1, wing: 0.95, glow: 1.2 });
      break;
    case 'volley':
      if (u < 0.85) Object.assign(T, { rear: 0.35, legsUp: 0.25, neckUp: 0.95, neckFwd: -0.2, kopfX: -0.3, jaw: 1, wing: 1, wingH: 0.3, glow: 1.2 });
      break;
    case 'doom':
      if (nach < 0) {
        const auf = bwStufe(0.1, 1.5, u);
        Object.assign(T, { crouch: u < 0.2 ? 0.8 : 0, hover: 4.4 * auf, rear: 0.3 * auf, neckUp: -0.2 + 0.7 * spann, neckFwd: -0.3 * k, jaw: 0.3 + 0.6 * k, wing: 1.05, flapAmp: 0.95 - 0.35 * spann, flapHz: 1.05, wingH: 0.3 * spann, glow: 0.4 + 1.2 * k, look: 0 });
        D.beben = 0.5 * spann;
      } else if (nach < 1.15) Object.assign(T, { hover: 0, crouch: 0.95, neckUp: 0.5, neckFwd: 0.2, kopfX: -0.25, jaw: 1, wing: 1.08, wingH: 0.1, wingS: -0.3, glow: 1.4 });
      break;
    default:
      Object.assign(T, { wing: 0.9, wingH: 0.2, neckUp: 0.4, jaw: 0.4, glow: 0.6 * k });
  }
}

// Nahkampf: schnelle Schicht Z über der Ruhepose. hol = ausgeholt, hieb = zugeschlagen, nach = Ausklang
function gdrNahkampf3(G, L, art, Z, D) {
  const w = L.hol, h = L.hieb, s = G.pranke;
  if (art === 'bite') {
    // Hals spannt sich zum S, stößt vor, die Kiefer schließen genau beim Treffer, dann reißt er
    Z.neckUp += 0.45 * w - 0.55 * h;
    Z.neckFwd += -0.85 * w + 1.15 * h;
    Z.vor += -0.13 * w + 0.24 * h;
    Z.crouch += 0.3 * w + 0.12 * h;
    Z.rear += 0.08 * w - 0.05 * h;
    Z.kopfX += 0.16 * w - 0.1 * h;
    const zu = L.nach > 0 ? 1 : bwStufe(0.72, 1, h);
    Z.jaw += 0.4 * w + 1.0 * bwStufe(0.05, 0.5, h) * (1 - zu);
    if (L.nach > 0 && L.nach < 0.8) {
      const r = Math.sin(L.nach * 24) * (1 - L.nach / 0.8);
      Z.kopfZ += 0.32 * r;
      D.kopfG += 0.2 * r;
    }
    Z.wing += 0.25 * w + 0.12 * h;
    Z.tailUp += 0.12 * h;
  } else if (art === 'claw') {
    Z.rear += 0.2 * w - 0.03 * h;
    Z.twist += s * (0.34 * w - 0.42 * h);
    Z.roll += s * (0.14 * w - 0.12 * h);
    Z.vor += -0.08 * w + 0.16 * h;
    Z.neckUp += 0.4 * w - 0.15 * h;
    Z.neckFwd += -0.25 * w + 0.3 * h;
    Z.jaw += 0.4 * w + 0.3 * h;
    Z.wing += 0.3 * w + 0.1 * h;
    Z.wingH += 0.2 * w;
    D.prankeH = w;
    D.prankeS = h;
  } else if (art === 'maul') {
    // mit beiden Pranken aufbäumen und niederstampfen
    Z.rear += 0.78 * w - 0.08 * h;
    Z.legsUp += 1.05 * w * (1 - h);
    Z.neckUp += 0.5 * w - 0.6 * h;
    Z.neckFwd += -0.3 * w + 0.7 * h;
    Z.jaw += 0.75 * w + 0.4 * h * (1 - L.nach);
    Z.crouch += 0.72 * h;
    Z.wing += 0.85 * w + 0.55 * h;
    Z.wingH += 0.45 * w - 0.1 * h;
    Z.tailUp += -0.1 * w + 0.2 * h;
  } else if (art === 'tail') {
    // Leib seitlich stellen, dann schleudert die Hüfte den Schwanz herum
    Z.dreh += s * (0.95 * w - 0.8 * h);
    Z.curl += s * (0.34 * w - 0.62 * h);
    Z.twist += s * (-0.22 * w + 0.25 * h);
    Z.crouch += 0.3 * w + 0.12 * h;
    Z.tailUp += 0.12 * w + 0.1 * h;
    Z.neckUp += 0.15 * w;
    Z.jaw += 0.2 * w + 0.45 * h;
    Z.wing += 0.3 * w + 0.45 * h;
    D.peitsche = Math.max(w, h);
  } else {
    // 'fluegel': beide Schwingen hoch, dann nach vorn unten – der Windstoß drückt
    Z.wing += 0.98 * Math.max(w, h);
    Z.wingH += 0.85 * w - 0.35 * h;
    Z.wingS += 0.25 * w - 0.75 * h;
    Z.rear += 0.36 * w - 0.08 * h;
    Z.legsUp += 0.35 * w;
    Z.crouch += 0.45 * h;
    Z.vor += -0.1 * w + 0.18 * h;
    Z.neckUp += 0.5 * w - 0.35 * h;
    Z.neckFwd += -0.25 * w + 0.55 * h;
    Z.jaw += 0.3 * w + 0.75 * h;
  }
}

const _gdP = new THREE.Quaternion(), _gdL = new THREE.Quaternion(), _gdC = new THREE.Quaternion(), _gdA = new THREE.Quaternion(), _gdB = new THREE.Quaternion(), _gdZ = new THREE.Quaternion(), _gdI = new THREE.Quaternion();
const _gdE = new THREE.Euler(), _gdV = new THREE.Vector3(), _gdW = new THREE.Vector3(), _gdH = new THREE.Vector3(), _gdF = new THREE.Vector3(), _gdM1 = new THREE.Vector3(), _gdM2 = new THREE.Vector3();
const _gdT = {}, _gdK = [], _gdOff = [0, 0, 0, 0];
const _gdWq = Array.from({ length: 11 }, () => new THREE.Quaternion());

function gdrAnim3(a, e, dt, corpse, def) {
  const c = bsPrelude3(a, e, dt, corpse, def, GDR_DEF3);
  const { S, now, t } = c;
  const P = S.P, T = S.T, B = a.bones, R = gdrMass3();
  const mk = a.bsScale || 0, sc = mk || a.model.scale;
  dt = c.dt;
  const ex = e.x * U3, ez = c.fy * U3, foe = c.foe;
  // Steht das Ziel dicht vor ihm, rückt der Leib nach hinten – sonst stünde die Figur unter seinem Bauch und wäre nicht
  // zu sehen. Der Kopf bleibt vorn beim Gegner (nur das Bild, der Kampfkreis bleibt am Ort)
  const wd = foe ? hyp(foe.x - e.x, foe.y - c.fy) * U3 : 99;
  a.rueck = a.rueck == null ? 0 : a.rueck;
  // so weit, dass die Schnauze gerade vor dem Gegner steht (sonst verdeckt der Kopf die Figur); im Kristallschild mittig
  if (!corpse) a.rueck += ((mk || c.shield ? 0 : bwKlemm(2.2 * sc + 0.4 - wd, 0, 1.45 * sc)) - a.rueck) * (1 - Math.exp(-dt * 2.6));
  const px = ex - Math.sin(a.heading) * a.rueck, pz = ez - Math.cos(a.heading) * a.rueck;
  const G = gdrZustand3(a, e, c, px, pz);
  const V = S.V || (S.V = G.V);
  // Zusatzwerte neben den Posen
  const D = { blick: null, kopfTief: 0, kopfX: 0, kopfG: 0, beben: 0, schuettel: 0, prankeH: 0, prankeS: 0, peitsche: 0 };

  // --- Lage: dem echten Ort weich nach (anlaufen und auslaufen statt sofort volles Tempo) ---
  const FX = bwFeder(15 / Math.pow(Math.max(0.6, sc), 0.45), 0.96).takt(dt);
  bwZieh(G.x, px, FX);
  bwZieh(G.z, pz, FX);
  const lag = 0.32 + 0.12 * sc, ab = Math.hypot(G.x.x - px, G.z.x - pz);
  if (ab > lag) { G.x.x = px + (G.x.x - px) * (lag / ab); G.z.x = pz + (G.z.x - pz) * (lag / ab); }
  const tempo = corpse ? 0 : Math.hypot(G.x.v, G.z.v), vm = tempo / sc;

  // --- Ziele je Zustand ---
  const kast = c.cast;
  let zug = null;
  if (corpse) {
    const u = now - e.start;
    if (u < 0.65) Object.assign(T, { rear: 0.5, legsUp: 0.35, neckUp: 1.05, neckFwd: -0.3, kopfX: -0.3, jaw: 1, wing: 0.95, wingH: 0.45, flapAmp: 0.25, flapHz: 2, glow: 0.8, look: 0 });
    else if (u < 1.15) Object.assign(T, { rear: -0.2, crouch: 0.7, neckUp: -0.3, neckFwd: 0.2, jaw: 0.7, wing: 0.9, wingH: 0.1, lie: 0.45, splay: 0.4, droop: 0.3, glow: 0.2, look: 0, roll: 0.05 });
    else {
      const z = G.pranke > 0 ? 1 : -1;
      Object.assign(T, { rear: -0.03, crouch: 0, neckUp: -0.9, neckFwd: 0.75, kopfX: 0, kopfZ: 0.3 * z, jaw: 0.3, wing: 0.66, wingH: -0.42, wingS: 0.1, lie: 1, splay: 1, droop: 1, curl: 0.14 * z, glow: -1, look: 0, roll: 0.17 * z, twist: 0.1 * z });
      D.blick = 0.75 * z;
    }
    if (u > 0.9 && !e.gdAuf) {
      e.gdAuf = true;
      G.y.v -= 1.2;
    }
  } else if (kast) {
    gdrZauber3(kast, now - kast.t0, T, D);
    // Strahl: der Hals biegt sich dorthin, wo er hingeht – der schwere Leib kommt langsamer nach
    if (kast.dir != null && (BS_KMAP3[kast.kind] || kast.kind) === 'line') D.blick = bwKlemm(bwWinkel(kast.dir - a.heading), -1.1, 1.1);
  }
  else if (c.stagger) {
    Object.assign(T, { crouch: 0.62, neckUp: -0.75, neckFwd: 0.25, jaw: 0.42, splay: 0.35, wing: 0.55, wingH: -0.25, droop: 0.35, look: 0.15, curl: 0.1 });
    D.blick = 0.35 * Math.sin(now * 2.1);
    T.kopfZ = 0.16 * Math.sin(now * 1.7);
    T.roll = 0.05 * Math.sin(now * 2.1 + 0.6);
  } else if (c.shield) Object.assign(T, { rear: 0.18, neckUp: 0.95, jaw: 0.55, glow: 0.9, crouch: 0.2, wing: 1, wingH: 0.3 + 0.08 * Math.sin(now * 2.2), look: 0.7 });
  else if (c.roar < 1.95) {
    // Brüllen: Luft holen (Hals zurück, Brust weit), dann Kopf vor und hoch, Flügel auf, Zittern
    const r = c.roar;
    if (r < 0.42) Object.assign(T, { crouch: 0.45, rear: 0.05, neckUp: 0.1, neckFwd: -0.95, kopfX: 0.3, jaw: 0.12, wing: 0.4, look: 0.6, vor: -0.12, glow: 0.3 });
    else {
      const k = 1 - bwStufe(1.45, 1.95, r);
      Object.assign(T, { rear: 0.44 * k, legsUp: 0.16 * k, neckUp: 1.25 * k, neckFwd: 0.35 * k, kopfX: -0.4 * k, jaw: r < 1.55 ? 1 : 0.15, wing: 0.35 + 0.7 * k, wingH: 0.5 * k, glow: 0.8 * k, look: 0.5, tailUp: 0.15 * k });
      D.beben = 0.8 * bwStufe(0.42, 0.6, r) * (1 - bwStufe(1.35, 1.6, r));
      D.kopfG += 0.07 * Math.sin(r * 9) * k;
    }
  } else {
    const lauf = bwStufe(0.15, 0.8, vm);
    if (foe) {
      // Kampf: lauernd, Flügel halb gelüftet, atmet schwer
      const w = bwWehen(now * 0.8, G.saat);
      Object.assign(T, { crouch: 0.26 - 0.14 * lauf, neckUp: -0.12 + 0.12 * w, neckFwd: 0.05 + 0.1 * bwWehen(now * 0.9, G.saat + 5), jaw: 0.18 + 0.12 * Math.max(0, bwWehen(now * 0.6, G.saat + 9)), wing: bwMisch(0.2 + 0.06 * w, 0.12, lauf), wingH: 0.1 * (1 - lauf), glow: 0.15, curl: 0.16 * bwWehen(now * 1.5, G.saat + 2) * (1 - lauf), tailUp: 0.08 });
    } else if (lauf < 0.3 && !e.pet3) gdrRuhe3(G, T, now, D);
    if (lauf > 0.3) {
      G.ein = null;
      G.einAb = Math.max(G.einAb, now + 1.5);
      T.neckUp += -0.12 * lauf;
      T.neckFwd += 0.12 * lauf;
      if (e.dash) Object.assign(T, { wing: 0.4, wingH: 0.25, neckUp: -0.5, neckFwd: 0.6, jaw: 0.5, crouch: 0.2 });
    }
  }
  // Haustier: fliegt hinter seiner Figur her, landet, wenn sie steht
  if (e.pet3) {
    const f = c.moving && tempo > 0.9 ? 1 : 0;
    G.petF = G.petF == null ? 0 : G.petF + (f - G.petF) * Math.min(1, dt * (f ? 5 : 2.2));
    if (G.petF > 0.02) Object.assign(T, { hover: G.petF * 0.42 * a.model.height * (a.model.scale || 1), wing: Math.max(T.wing, G.petF), flapAmp: 0.85 * G.petF, flapHz: 2.6, neckUp: 0.1, neckFwd: 0.35 * G.petF, tailUp: 0.15 });
    else if (!c.moving) gdrRuhe3(G, T, now, D);
  }

  // --- Nahkampf ---
  const Z = _gdT;
  for (const k in GDR_DEF3) Z[k] = 0;
  const L = corpse ? null : c.sl;
  if (L && !kast && L.an) {
    if (L.neu) {
      G.pranke = -G.pranke;
      G.ein = null;
      G.einAb = now + 3;
    }
    gdrNahkampf3(G, L, S.kind, Z, D);
    if (L.treffer) {
      G.y.v -= S.kind === 'maul' ? 2.4 : S.kind === 'claw' ? 0.8 : 0.4;
      gdrTritt3(a, G, S.kind, sc);
    }
  }
  if (def.anim) def.anim(P, c, e, 'pre', B, a);
  if (G.neu) {
    G.neu = false;
    Object.assign(P, T);
    for (const k in GDR_DEF3) { G.Q[k] = 0; G.QV[k] = 0; V[k] = 0; }
    G.fl.forEach((o) => { o.x = T.wing; });
  }
  bwKanaele(P, V, T, GDR_F3, GDR_F0, dt);
  bwKanaele(G.Q, G.QV, Z, _gdK, GDR_FS, dt);
  const Q = G.Q, W = (k) => P[k] + Q[k];

  // --- Richtung: die Brust geht in die Drehung, das Becken kommt nach ---
  const hv = S.hv || 0;
  const dreh = W('dreh'), h = a.heading + dreh, sh = Math.sin(h), ch = Math.cos(h);

  // --- Schweben ---
  let hover = Math.max(0, P.hover);
  if (kast && kast.kind === 'leap') {
    // Sprung: Abdruck kurz vorher, runder Bogen, tiefes Einfedern bei der Landung
    const nach = now - kast.t0 - kast.d, k = (nach + 0.06) / 0.39;
    if (k > 0 && k < 1) hover += Math.pow(Math.sin(Math.PI * k), 1.35) * 2.4;
    if (nach > -0.12 && !G.sprung) { G.y.v += 4; G.sprung = 1; }
    if (k >= 1 && G.sprung === 1) { G.y.v -= 4; G.sprung = 2; }
  } else G.sprung = 0;
  const luft = bwStufe(0.12, 0.7, hover / Math.max(0.6, sc));
  // Haltung folgt dem Abheben weich, die Füße sofort
  G.lw = (G.lw || 0) + (luft - (G.lw || 0)) * (1 - Math.exp(-dt * 14));
  // Landung: der Leib sackt durch und federt
  if (G.luft > 0.5 && luft < 0.5 && !corpse) {
    G.y.v -= 1.9;
    gdrTritt3(a, G, 'landung', sc);
  }
  G.luft = luft;

  // --- Füße ---
  const F0 = G.fuss;
  const lauf = bwStufe(1.6, 3.4, vm), duty = 0.66 - 0.24 * lauf;
  const geht = !corpse && vm > (G.ging ? 0.1 : 0.2) && luft < 0.4;
  const weg = 0.6 + 0.36 * Math.min(1, vm / 2.4) + 0.3 * lauf;
  const T0 = bwKlemm(weg / (duty * Math.max(0.05, vm)), 0.4, 1.9);
  G.T = G.T && geht && G.ging ? G.T + (T0 - G.T) * Math.min(1, dt * 5) : T0;
  for (let i = 0; i < 4; i++) _gdOff[i] = bwMisch(GDR_GANG3[0][i], GDR_GANG3[1][i], lauf);
  const hebV = Math.max(luft, bwKlemm(W('legsUp') * 1.5, 0, 1)), kl = P.clawUp;
  const klS = G.pranke > 0 ? 0 : 1;
  if (F0) {
    for (let i = 0; i < 4; i++) {
      let f = luft;
      if (i < 2) f = Math.max(f, hebV);
      if (i < 2 && i === klS) f = Math.max(f, bwKlemm(D.prankeH * 2.2, 0, 1), D.prankeS > 0.02 && L.nach < 0.55 ? 1 : 0, bwKlemm(Math.abs(kl) * 2, 0, 1));
      if (corpse) f = Math.max(f, bwStufe(0.25, 0.8, P.lie));
      F0[i].frei += (f - F0[i].frei) * (1 - Math.exp(-dt * (f > F0[i].frei ? 26 : 13)));
      if (F0[i].frei < 0.015 && f <= 0) F0[i].frei = 0;
    }
  }
  const F = bwFuesse3(G, {
    x: G.x.x, z: G.z.x, h, vx: G.x.v, vz: G.z.v, hv, sc, heim: R.heim, off: _gdOff, T: G.T, duty, geht, hub: (0.2 + 0.1 * lauf) * sc, nah: GDR_NAH3, dur: 0.36 + 0.05 * Math.min(3, sc), schwelle: 0.15, eilig: Math.abs(hv) > 1.1 || Math.abs(Q.dreh) > 0.12 || !!(L && L.an)
  }, dt, now);
  // Fußpunkte im Figurraum
  const fx = _gdFx, fz = _gdFz;
  for (let i = 0; i < 4; i++) {
    const dx = F[i].x - G.x.x, dz = F[i].z - G.z.x;
    fx[i] = (dx * ch - dz * sh) / sc;
    fz[i] = (dx * sh + dz * ch) / sc;
  }

  // --- Gewicht: Brust und Becken schieben sich über die Beine, die gerade tragen ---
  const tr = (i) => (F[i].sw ? 0.12 : 1) * (1 - 0.88 * F[i].frei) + 0.02;
  const w0 = tr(0), w1 = tr(1), w2 = tr(2), w3 = tr(3);
  const am = 1 - G.lw;
  const sv = bwZieh(G.sv, bwKlemm(((w0 * fx[0] + w1 * fx[1]) / (w0 + w1)) * 0.24, -0.16, 0.16) * am, GDR_FL.takt(dt));
  const shi = bwZieh(G.sh, bwKlemm(((w2 * fx[2] + w3 * fx[3]) / (w2 + w3)) * 0.24, -0.16, 0.16) * am, GDR_FL);
  const zv = [fz[0] - R.heim[0][1], fz[1] - R.heim[1][1], fz[2] - R.heim[2][1], fz[3] - R.heim[3][1]];
  // Beine weit auseinander: der Leib sinkt; ein Bein, das sonst nicht hinreicht, zieht ihn weiter herunter
  let reich = 0;
  for (let i = 0; i < 4; i++) {
    const f = F[i];
    if (f.sw || f.frei > 0.3) continue;
    const m = R.bein[i], L0 = (m.l1 + m.l2) * 0.985, dz = Math.max(0, Math.abs(zv[i]) - (zv[i] < 0 ? 0.12 : 0.02)), dx = fx[i] - R.heim[i][0];
    reich = Math.max(reich, m.H.y - m.A.y - Math.sqrt(Math.max(0.12, L0 * L0 - dz * dz - dx * dx)));
  }
  const absenk = (0.1 * (1 - Math.exp(-(zv[0] * zv[0] + zv[1] * zv[1] + zv[2] * zv[2] + zv[3] * zv[3]))) + Math.min(0.3, reich)) * am;
  // stehend verlagert er alle paar Sekunden das Gewicht
  G.ruh = (G.ruh || 0) + ((geht || corpse ? 0 : am) - (G.ruh || 0)) * Math.min(1, dt * 2.5);
  const ruh = G.ruh;
  const kipp = ruh * 0.05 * bwWehen(now * 0.55, G.saat + 3);
  const atemR = (foe ? 0.42 : 0.24) + 0.25 * Math.min(1, vm / 2) + (c.roar < 3 ? 0.25 : 0);
  if (!corpse) G.atem += (dt * atemR) / Math.pow(Math.max(0.4, sc), 0.35);
  const ap = G.atem - Math.floor(G.atem);
  const atem = corpse ? 0 : ap < 0.4 ? bwStufe(0, 0.4, ap) : 1 - bwStufe(0.4, 1, ap);
  const hoehe = bwZieh(G.y, -absenk - 0.3 * W('crouch') - 0.62 * W('lie') + 0.012 * atem * am, GDR_FB.takt(dt));

  const rear = W('rear'), twist = W('twist'), roll = W('roll'), beb = D.beben * 0.012 * Math.sin(now * 63);
  const sch = D.schuettel, sp = now * 41;
  const beckG = -0.055 * hv - 0.13 * (zv[2] - zv[3]) * am - 0.2 * twist, brustG = 0.075 * hv - 0.1 * (zv[0] - zv[1]) * am + twist * 0.75;
  const beckR = (F[3].sw ? 0.035 : 0) - (F[2].sw ? 0.035 : 0), brustR = (F[1].sw ? 0.03 : 0) - (F[0].sw ? 0.03 : 0);
  G.rb = (G.rb || 0) + (beckR * am - (G.rb || 0)) * Math.min(1, dt * 9);
  G.rv = (G.rv || 0) + (brustR * am - (G.rv || 0)) * Math.min(1, dt * 9);
  const flugX = G.lw * (0.3 - 0.45 * Math.min(1, vm / 3));

  // --- Flügelschlag: Phase, Leib hebt sich im Abschlag ---
  const amp = Math.max(0, P.flapAmp);
  G.flap += dt * P.flapHz * (0.92 + 0.16 * (G.flap - Math.floor(G.flap) < 0.46 ? 1 : 0));
  const fu = G.flap - Math.floor(G.flap);
  const hebe = G.lw * amp * 0.06 * Math.sin((fu - 0.34) * Math.PI * 2);

  // --- Rumpf ---
  const bb = B[GDR.body], bl = B[GDR.lende], bc = B[GDR.chest];
  bb.position.x += shi + kipp * 1.4;
  bb.position.y += hoehe - 0.12 * Math.max(0, rear) * am + hebe;
  bb.position.z += W('vor') - 0.1 * Math.max(0, rear) * am;
  bb.quaternion.setFromEuler(_gdE.set(-0.6 * rear - flugX + 0.05 * W('crouch') - 0.25 * (G.y.v * 0.05), beckG, G.rb + roll * 0.6 - 0.03 * hv * Math.min(1, vm) - kipp + sch * 0.05 * Math.sin(sp - 2.2), 'YXZ'));
  bl.quaternion.setFromEuler(_gdE.set(-0.16 * rear + 0.04 * W('crouch') + beb, (brustG - beckG) * 0.5 + (sv - shi) * 0.5, (G.rv - G.rb) * 0.5 + roll * 0.2, 'YXZ'));
  bc.quaternion.setFromEuler(_gdE.set(-0.14 * rear + 0.05 * W('crouch') - 0.02 * atem - beb, (brustG - beckG) * 0.5 + (sv - shi) * 0.5, (G.rv - G.rb) * 0.5 + roll * 0.2 + sch * 0.07 * Math.sin(sp - 1.2), 'YXZ'));
  // Brustkorb weitet sich beim Einatmen (eigener Knochen, sonst zöge er Hals und Beine mit)
  const br = 1 + (0.032 + 0.03 * (kast || c.roar < 0.45 ? 1 : 0)) * atem;
  B[GDR.rippen].scale.set(br, 1 + (br - 1) * 0.7, 1);

  // Raumlage von Becken, Lende, Brust (Figurraum)
  _gdP.copy(bb.quaternion);
  _gdM1.copy(bl.position).applyQuaternion(_gdP).add(bb.position);
  _gdL.copy(_gdP).multiply(bl.quaternion);
  _gdM2.copy(bc.position).applyQuaternion(_gdL).add(_gdM1);
  _gdC.copy(_gdL).multiply(bc.quaternion);

  // --- Beine ---
  const splay = W('splay'), liegt = W('lie'), hoch = W('legsUp');
  for (let i = 0; i < 4; i++) {
    const b = GDR_BEINE[i], m = R.bein[i], f = F[i], qE = b.v ? _gdC : _gdP;
    const el = b.v ? GDR.chest : GDR.body;
    // Schulterblatt gleitet mit dem Schritt
    const U = B[b.u];
    if (b.v) {
      U.position.z += bwKlemm(zv[i], -0.6, 0.6) * 0.09 * am;
      U.position.y += (f.sw ? -0.015 : 0.02) * am;
    }
    _gdH.copy(U.position).applyQuaternion(qE).add(b.v ? _gdM2 : bb.position);
    void el;
    let y = R.ballen[i] + f.hub / sc - hover / sc, x = fx[i], z = fz[i];
    let gier = bwWinkel(f.gier - h), heb = 0, zeh = 0, fz2 = 0;
    if (f.sw) {
      const u = f.u;
      heb = 0.85 * bwStufe(0, 0.3, u) * (1 - bwStufe(0.45, 0.92, u)) - 0.16 * bwStufe(0.6, 0.85, u) * (1 - bwStufe(0.9, 1, u));
      zeh = 0.5 * Math.sin(Math.PI * Math.min(1, u * 1.15));
      heb += (1 - bwStufe(0, 0.35, u)) * (f.ab || 0);
    } else {
      // Ferse löst sich, wenn der Leib über den Fuß hinaus ist
      const zur = (_gdH.z - m.H.z + m.F.z - z);
      heb = bwKlemm((zur - 0.06) * 1.25, 0, 0.75) * am;
      f.ab = heb;
    }
    let aussen = b.s * splay * (b.v ? -0.55 : 0.6);
    if (f.frei > 0.002) {
      // Fuß frei: hängen (Flug), angehobene Pranken, Hieb oder liegen
      const k = f.frei;
      let lx, ly, lz, lh = 0.7, lg = 0;
      if (corpse && liegt > 0.05 && luft < 0.2) {
        // die Beine rutschen weg: auf der Seite, zu der er sackt, lang nach vorn, auf der anderen angewinkelt daneben
        const lang = b.s * (G.pranke > 0 ? 1 : -1) < 0;
        lx = b.s * (b.v ? (lang ? 0.86 : 1.02) : lang ? 1.02 : 0.8); ly = b.v ? 0.05 : 0.07; lz = b.v ? (lang ? 1.5 : 0.98) : lang ? -0.2 : -0.62;
        lh = b.v ? 0.02 : -0.05; lg = b.s * (b.v ? (lang ? 0.12 : 0.4) : 0.55);
        x = bwMisch(x, lx, k); y = bwMisch(y, ly, k); z = bwMisch(z, lz, k);
      } else {
        const pend = 0.05 * Math.sin(now * 2.6 + i * 1.9) + 0.04 * Math.sin((fu + i * 0.13) * Math.PI * 2) * amp;
        if (b.v) _gdV.set(b.s * 0.05, -0.6 + 0.2 * hoch, 0.1 + 0.42 * hoch + pend); else _gdV.set(b.s * 0.1, -0.74, -0.36 + pend);
        lh = b.v ? 0.75 + 0.35 * hoch : 1.15;
        zeh = 0.45;
        if (b.v && i === klS && (D.prankeH > 0.01 || D.prankeS > 0.01)) {
          // Prankenhieb: weit außen hoch, im Bogen nach vorn innen
          const w = D.prankeH, hh = L.nach > 0 ? 1 : D.prankeS, nn = L.nach;
          const q1 = 1 - hh;
          _gdW.set(b.s * (0.42 * q1 * q1 + 2 * q1 * hh * 0.2 - 0.5 * hh * hh), 0.3 * q1 * q1 + 2 * q1 * hh * 0.12 - 0.5 * hh * hh, 0.42 * q1 * q1 + 2 * q1 * hh * 1.0 + 1.0 * hh * hh);
          if (nn > 0) _gdW.y -= 0.35 * bwStufe(0, 0.5, nn);
          const mm = Math.max(bwStufe(0, 0.7, w), hh > 0 ? 1 : 0);
          _gdV.lerp(_gdW, mm);
          lh = bwMisch(lh, bwMisch(-0.55, 0.65, hh), mm);
          lg = b.s * mm * (0.35 * q1 - 0.55 * hh);
          fz2 = b.s * mm * (0.35 * q1 - 0.35 * hh);
          zeh = bwMisch(-0.35, 0.5, hh);
        } else if (b.v && i === klS && Math.abs(kl) > 0.02) {
          _gdW.set(b.s * 0.3, 0.12 * kl, 0.62);
          _gdV.lerp(_gdW, bwKlemm(kl, 0, 1));
          lh = bwMisch(lh, -0.3, bwKlemm(kl, 0, 1));
        }
        _gdV.applyQuaternion(qE).add(_gdH);
        if (luft < 0.3 && _gdV.y < R.ballen[i]) _gdV.y = R.ballen[i];
        x = bwMisch(x, _gdV.x, k); y = bwMisch(y, _gdV.y, k); z = bwMisch(z, _gdV.z, k);
      }
      heb = bwMisch(heb, lh, k);
      gier = bwMisch(gier, lg + (beckG + brustG) * 0.5, k);
      zeh *= f.sw ? 1 : k;
    }
    _gdF.set(x, y, z);
    _gdA.setFromEuler(_gdE.set(heb, gier, fz2, 'YXZ'));
    // Zehen bleiben flach, solange der Fuß steht
    _gdB.setFromEuler(_gdE.set(f.frei > 0.3 || f.sw ? heb * 0.65 + zeh : zeh, gier, 0, 'YXZ'));
    bwBein3(m, U, B[b.l], B[b.f], B[b.z], _gdH, qE, _gdF, _gdA, _gdB, aussen);
  }

  // --- Blick: Kopf springt voraus, Hals folgt langsam ---
  let zg = 0, zp = 0, nahK = 0;
  const look = W('look');
  if (D.blick != null) { zg = D.blick; zp = D.kopfTief; }
  else if (foe && look > 0.05) {
    zg = bwKlemm(bwWinkel(Math.atan2(foe.x - e.x, foe.y - e.y) - h), -1.3, 1.3) * look;
    // Abstand vom Leib: weit weg nur leicht nach unten, dicht davor zieht er den Hals zum S zurück und schaut herab
    const wl = wd + a.rueck;
    zp = bwKlemm(Math.atan2((2.2 + hover / sc) * sc - 0.9, Math.max(0.6, wl - 1.7 * sc)) - 0.2, 0, 0.95) * look * 0.62;
    nahK = bwKlemm((2.75 * sc - wl) / (1.6 * sc), 0, 1) * look * am;
  } else if (!corpse) {
    const z = G.bz;
    if (now > z.bis) {
      z.bis = now + 1.1 + Math.random() * 2.8;
      z.g = (Math.random() * 2 - 1) * (geht ? 0.35 : 0.85);
      z.p = Math.random() * 0.4 - 0.12;
    }
    zg = z.g * look + (geht ? bwKlemm(hv * 0.35, -0.5, 0.5) : 0);
    zp = z.p * look;
  }
  zg -= brustG * 0.8;
  const ng = bwZieh(G.ng, zg * 0.66, GDR_FN.takt(dt));
  // Zucken bei harten Treffern (höchstens alle 1,1 s)
  const bz = e.hitFlash || 0;
  if (bz > G.blitz + 0.05 && now > G.zuckAb && !corpse) {
    G.zuckAb = now + 1.1;
    const s = Math.random() < 0.5 ? 1 : -1;
    G.hals[0][2].v += s * 1.1;
    G.hals[0][0].v += 0.8;
  }
  G.blitz = bz;

  // --- Hals: jedes Glied folgt dem vorigen ---
  const nahH = bwZieh(G.nh || (G.nh = bwWert(0)), nahK, GDR_FN);
  const upZ = W('neckUp') + 0.3 * nahH, vorZ = W('neckFwd') - 0.62 * nahH * (1 - 0.5 * bwKlemm(Q.neckFwd, 0, 1));
  const Fh = GDR_FH.takt(dt);
  let vu = upZ + 0.05 * atem + 0.05 * bwWehen(now, G.saat + 7) * ruh, vv = vorZ, vg = ng;
  // Haltung des Rumpfs ausgleichen, damit der Kopf nicht mitkippt
  const brX = -0.6 * rear - 0.16 * rear - 0.14 * rear - flugX + 0.14 * W('crouch');
  let sumX = brX, sumY = 0;
  const NU = [-0.17, -0.17, -0.1, -0.01, 0.07], NV = [0.37, 0.3, 0.1, -0.12, -0.24], NR = [-0.34, -0.3, 0.04, 0.27, 0.22], NG = [0.16, 0.2, 0.24, 0.22, 0.18], NA = [0.28, 0.24, 0.16, 0.1, 0.05];
  const droop = P.droop;
  // Nicken im Gang: der Kopf hält still, der Hals gleicht aus
  const nick = geht ? 0.03 * Math.sin(G.cyc * Math.PI * 4 + 0.8) : 0;
  for (let i = 0; i < 5; i++) {
    const [ou, ov, og] = G.hals[i];
    vu = bwZieh(ou, vu, Fh);
    vv = bwZieh(ov, vv, Fh);
    vg = bwZieh(og, vg, Fh);
    const N = B[GDR.hals[i]];
    let x = NU[i] * vu + (vv > 0 ? NV[i] : -NR[i]) * vv - brX * NA[i] + nick * (i < 2 ? 1 : -0.6) + beb * (i & 1 ? 1.6 : -1.6);
    const y = NG[i] * vg * 1.0 + sch * 0.13 * Math.sin(sp - 0.7 * (5 - i) * 0.5) + 0.1 * droop * (i > 1 ? 1 : 0.3);
    x = bwKlemm(x, -0.7, 0.7);
    N.quaternion.setFromEuler(_gdE.set(x, y, sch * 0.16 * Math.sin(sp - 0.55 * (4 - i)) - 0.12 * y, 'YXZ'));
    sumX += x;
    sumY += y;
  }
  if (corpse && P.lie > 0.2) gdrBoden3(B, R, bb.position.y, brX);
  const kg = bwZieh(G.kg, bwKlemm(zg - sumY * 0.9 + D.kopfG, -0.75, 0.75), GDR_FK.takt(dt));
  const kp = bwZieh(G.kp, zp + D.kopfX, GDR_FK);
  const KB = B[GDR.head];
  // tot: der Kopf liegt flach auf dem Kinn, statt mit der Schnauze im Boden zu stecken
  const kLieg = corpse ? bwStufe(0.2, 0.8, P.lie) : 0;
  KB.quaternion.setFromEuler(_gdE.set(bwKlemm(bwMisch(W('kopfX') + kp - (corpse ? 0 : sumX * 0.86) - 0.04 * atem + beb * 2.2, 0.06 - (KB.userData.boden || 0), kLieg), -1.35, 1.35), kg + sch * 0.2 * Math.sin(sp), W('kopfZ') - 0.18 * kg + sch * 0.3 * Math.sin(sp + 0.5), 'YXZ'));
  B[GDR.jaw].rotation.x = 0.6 * bwKlemm(W('jaw') + 0.035 * (1 - atem), 0, 1.12) + (D.beben > 0.2 ? 0.02 * Math.sin(now * 47) : 0);

  // --- Schwanz: Kette in Weltrichtungen, jedes Glied zieht das nächste nach ---
  const curl = W('curl'), tu = W('tailUp');
  const FG = D.peitsche > 0.25 ? GDR_SWZ3S : GDR_SWZ3;
  let vorG = h + beckG, vorP = 0, ty = 1.22 + bb.position.y - R.sk[1].y + hover / sc;
  let lastP = _gdBeckX(bb.quaternion);
  const wA = geht ? 0.085 + 0.03 * lauf : corpse ? 0 : 0.05;
  const wP = geht ? G.cyc * Math.PI * 2 : now * 1.15 + G.saat;
  for (let i = 0; i < 6; i++) {
    const [og, op] = G.swz[i];
    if (G.lagen < 1) { og.x = vorG; og.v = 0; }
    const pose = curl * (0.55 + 0.13 * i) + wA * (0.55 + 0.16 * i) * Math.sin(wP - i * 0.75) + (geht ? 0 : 0.04 * bwWehen(now * 0.7 - i * 0.3, G.saat + 11)) + sch * 0.18 * Math.sin(sp - 3 - i * 0.7) + 0.07 * droop;
    let g = bwZiehWinkel(og, vorG + pose, FG[i].takt(dt));
    // je Glied höchstens gut 40°, weich begrenzt
    const y = 0.75 * Math.tanh(bwWinkel(g - vorG) / 0.75);
    g = vorG + y;
    // Höhe: hängt an der Welt, nicht am Becken; nie durch den Boden
    let p = bwZieh(op, tu * (i < 3 ? 0.5 : 0.18) - 0.06 * G.y.v * (i + 1) * 0.12 - G.lw * 0.1 * (i < 2 ? 1 : 0.3) - (corpse ? P.lie * [0.16, 0.1, 0.04, 0, 0, 0][i] : 0) + vorP * 0.35, GDR_SWZ3P[i].takt(dt));
    const s0 = R.sk[GDR.t[i]], s1 = i < 5 ? R.sk[GDR.t[i + 1]] : GDR_SPITZE;
    const dy = s1.y - s0.y, dz = s0.z - s1.z, min = 0.1 + 0.02 * (5 - i);
    if (i === 0) ty += s0.y - 1.22 + (s0.z + 0.82) * -Math.sin(lastP) * -1;
    if (ty + dy * Math.cos(p) + dz * Math.sin(p) < min) p = Math.max(p, Math.asin(bwKlemm((min - ty - dy) / Math.max(0.2, dz), -0.9, 0.9)));
    ty += dy * Math.cos(p) + dz * Math.sin(p);
    B[GDR.t[i]].quaternion.setFromEuler(_gdE.set(p - lastP, y, -0.25 * y, 'YXZ'));
    lastP = p;
    vorP = p;
    vorG = g;
  }
  G.lagen++;

  // --- Flügel ---
  gdrFluegel3(B, R, G, W, dt, amp, fu, atem, sch * Math.sin(sp * 1.1), hv, droop);

  // --- Augen ---
  gdrAugen3(a, G, e, now, corpse, zg);

  if (def.anim) def.anim(P, c, e, 'post', B, a);
  if (typeof HAUT_ZEIT3 !== 'undefined') HAUT_ZEIT3.value = t % 3600;
  const HU = a.mats.lit && a.mats.lit.userData.haut;
  if (HU) HU.uGlutK.value = Math.max(0, (corpse ? 1 - bwStufe(0.8, 2.4, now - e.start) : 1) * (1 + 0.9 * Math.max(0, P.glow) + 0.35 * atem));
  c.wind = L ? Math.max(L.hol, L.hieb * (L.nach > 0 ? 0 : 1)) : 0;
  bsPlace3(a, e, c, def, hover, P.glow, corpse ? px : G.x.x, corpse ? pz : G.z.x, h);
  return S;
}
const _gdFx = [0, 0, 0, 0], _gdFz = [0, 0, 0, 0];
const GDR_SPITZE = new THREE.Vector3(0, 0.52, -4.4);
// Neigung des Beckens (Drehung um die Querachse) aus der Drehung
const _gdBeckX = (q) => Math.atan2(2 * (q.w * q.x + q.y * q.z), 1 - 2 * (q.x * q.x + q.y * q.y));

// Liegt er, darf der Hals nicht in den Boden: Glied für Glied so weit anheben, dass Kehle und Kinn aufliegen
function gdrBoden3(B, R, by, brX) {
  let x = brX, y = by + (R.sk[3].y - R.sk[1].y) * Math.cos(brX) - (R.sk[3].z - R.sk[1].z) * Math.sin(brX);
  for (let i = 0; i < 5; i++) {
    const N = B[GDR.hals[i]], s0 = R.sk[GDR.hals[i]], s1 = i < 4 ? R.sk[GDR.hals[i + 1]] : R.sk[GDR.head];
    const l = _gdBeckX(N.quaternion), dy = s1.y - s0.y, dz = s1.z - s0.z, min = i < 4 ? 0.3 - i * 0.015 : 0.36;
    let w = x + l, n = 0;
    while (y + dy * Math.cos(w) - dz * Math.sin(w) < min && n++ < 24) w -= 0.06;
    if (n) N.quaternion.premultiply(_gdZ.setFromEuler(_gdE.set(w - x - l, 0, 0)));
    y += dy * Math.cos(w) - dz * Math.sin(w);
    x = w;
  }
  B[GDR.head].userData.boden = x;
}

const GDR_Z = new THREE.Vector3(0, 0, 1), GDR_Y = new THREE.Vector3(0, 1, 0), GDR_X = new THREE.Vector3(1, 0, 0);
const GDR_FLF = [bwFeder(17, 0.85), bwFeder(14, 0.8), bwFeder(12, 0.75), bwFeder(10.5, 0.7)];
// Stellung im Schlag: 1 oben … −1 unten (Abschlag 46 % der Zeit)
function gdrSchlagPos(u) {
  u -= Math.floor(u);
  return u < 0.46 ? Math.cos((Math.PI * u) / 0.46) : -Math.cos((Math.PI * (u - 0.46)) / 0.54);
}
// Aufschlag 0…1…0 (Flügel schmal)
function gdrAufschlag(u) {
  u -= Math.floor(u);
  return u < 0.46 ? 0 : Math.sin((Math.PI * (u - 0.46)) / 0.54);
}
function gdrFluegel3(B, R, G, W, dt, amp, u, atem, sch, hv, droop) {
  // Öffnung wandert von der Schulter zu den Fingerspitzen
  let o = W('wing');
  const oo = _gdOo;
  for (let i = 0; i < 4; i++) oo[i] = o = bwZieh(G.fl[i], o, GDR_FLF[i].takt(dt));
  const auf = W('wingH') + (0.42 * amp + 0.35 * Math.max(0, W('rear'))) * (1 - G.luft), vorn = W('wingS');
  const offen = bwKlemm(oo[1], 0, 1);
  // angelegt wippen die Schwingen mit dem Leib
  const wipp = -0.045 * G.y.v * (1 - 0.5 * offen) + 0.012 * atem + 0.05 * sch;
  const p0 = gdrSchlagPos(u), p1 = gdrSchlagPos(u - 0.07), p2 = gdrSchlagPos(u - 0.14), p3 = gdrSchlagPos(u - 0.21);
  const A = amp * 0.6;
  const t0 = auf + 0.14 * amp + A * p0 + wipp, t1 = t0 * 0.35 + A * 0.75 * p1 + auf * 0.45 + 0.08 * amp + wipp, t2 = t1 * 0.4 + A * 0.75 * p2 + auf * 0.4, t3 = t2 * 0.55 + A * 0.62 * p3 + auf * 0.2 - 0.22 * droop * offen;
  const bausch = amp * 0.3 * (p2 - p0) + 0.05 * bwWehen(G.at * 1.4, G.saat + 4) * offen - 0.12 * vorn * offen;
  const s0 = vorn * 0.55 - amp * 0.16 * Math.sin(u * Math.PI * 2), s1 = vorn * 0.75 - amp * 0.2 * Math.sin((u - 0.08) * Math.PI * 2);
  const kn = [oo[0] - amp * 0.12 * gdrAufschlag(u - 0.02), oo[1] - amp * 0.2 * gdrAufschlag(u - 0.05), oo[2] - amp * 0.3 * gdrAufschlag(u - 0.08), oo[3] - amp * 0.34 * gdrAufschlag(u - 0.11)];
  for (let s = 0; s < 2; s++) {
    const sx = s ? -1 : 1, Fa = R.falt[s], q = _gdWq;
    const dre = sx * 0.05 * hv;
    for (let i = 0; i < 11; i++) {
      const st = i === 0 ? 0 : i === 1 ? 1 : i === 2 ? 2 : i < 7 ? 2 : 3;
      const f = i < 3 ? 0 : (i - 3) & 3;
      // kleine Unterschiede je Finger, damit der Fächer nicht wie eine Platte wirkt
      const k = kn[st === 3 ? 3 : st] - (i >= 3 ? 0.03 * f * (1 - offen) : 0);
      q[i].set(0, 0, 0, 1).slerp(Fa[i], bwKlemm(1 - k, -0.1, 1));
      const th = (i === 0 ? t0 : i === 1 ? t1 : i < 7 ? t2 : t3) * (0.25 + 0.75 * offen) + dre;
      const sw = i === 0 ? s0 : s1;
      if (sw) q[i].premultiply(_gdA.setFromAxisAngle(GDR_Y, sx * sw * offen));
      if (i >= 3 && f > 0) q[i].premultiply(_gdA.setFromAxisAngle(GDR_X, bausch * (0.35 + 0.3 * f) * (i > 6 ? 1.6 : 1) * offen));
      q[i].premultiply(_gdA.setFromAxisAngle(GDR_Z, sx * th));
    }
    const arm = B[GDR.arm[s]], unt = B[GDR.unter[s]], hand = B[GDR.hand[s]];
    arm.quaternion.copy(q[0]);
    unt.quaternion.copy(q[0]).conjugate().multiply(q[1]);
    hand.quaternion.copy(q[1]).conjugate().multiply(q[2]);
    _gdI.copy(q[2]).conjugate();
    for (let i = 0; i < 4; i++) {
      B[GDR.f[s][i]].quaternion.copy(_gdI).multiply(q[3 + i]);
      B[GDR.g[s][i]].quaternion.copy(q[3 + i]).conjugate().multiply(q[7 + i]);
    }
  }
}
const _gdOo = [0, 0, 0, 0];

// Staub: bei Landung unter allen Füßen, beim Stampfen vorn, beim Prankenhieb unter der Pranke
function gdrTritt3(a, G, art, sc) {
  if (!G.fuss || a.bsScale) return;
  const gr = 0.75 * Math.pow(sc, 0.8);
  if (art === 'landung') for (let i = 0; i < 4; i++) bwStaub3(G.fuss[i].x, G.fuss[i].z, gr, 3, 1.1);
  else if (art === 'maul') for (let i = 0; i < 2; i++) bwStaub3(G.fuss[i].x, G.fuss[i].z, gr * 1.15, 4, 1.3);
  else if (art === 'claw') { const f = G.fuss[G.pranke > 0 ? 0 : 1]; bwStaub3(f.x, f.z, gr * 0.8, 3); }
}
// Lider: blinzeln alle paar Sekunden, beim Ausholen schmal, beim Brüllen weit; das Auge folgt dem Ziel
function gdrAugen3(a, G, e, now, corpse, zg) {
  const L = G.lid;
  let auf = 0;
  if (corpse) auf = -bwStufe(0.7, 1.5, now - (e.start || now));
  else if (!(e.frozen > now)) {
    if (now >= L.next) {
      L.t0 = now;
      L.next = now + (Math.random() < 0.18 ? 0.32 : 2.4 + Math.random() * 3.8);
    }
    const u = (now - L.t0) / 0.2;
    if (u >= 0 && u < 1) auf = -Math.sin(Math.PI * u);
    if (e.windup > 0) auf = Math.min(auf, -0.18);
    if ((e.hitFlash || 0) > 0.25) auf = Math.min(auf, -0.55);
    if (e.stun > 0) auf = Math.min(auf, -0.4);
    if (now - (e.bsRoar || e.aelRoar || -99) < 1.5) auf = Math.max(auf, 0.5);
  }
  L.w = L.w == null ? auf : L.w + (auf - L.w) * 0.6;
  // Drehung um die Längsachse des Auges: links nach außen unten = −z
  const w = L.w < 0 ? L.w * 1.02 : L.w * 0.45;
  for (let s = 0; s < 2; s++) {
    const sx = s ? -1 : 1, b = a.bones[s ? GDR.lidR : GDR.lidL];
    b.quaternion.setFromAxisAngle(_gdV.set(sx * GDR_AUGE_S, 0, GDR_AUGE_C), sx * w + sx * GDR_LID0);
  }
  if (a.model.eyeB) {
    const g = bwKlemm(zg - G.kg.x - G.ng.x, -0.4, 0.4) * 0.45;
    for (const i of a.model.eyeB) if (a.bones[i]) a.bones[i].rotation.y = g;
  }
}
// Maul (Welt) und Blickrichtung, für Atem und Brüllen
function gdrMaul3(a, out, dir) {
  const p = GDR_PTS3.mouth, r = a.model.rig[p[0]].pos;
  out.set(p[1][0] - r[0], p[1][1] - r[1], p[1][2] - r[2]);
  a.bones[p[0]].localToWorld(out);
  if (dir) dir.set(0, -0.24, 0.97).transformDirection(a.bones[GDR.head].matrixWorld);
  return out;
}
const GDR_AUGE_S = Math.sin(0.36), GDR_AUGE_C = Math.cos(0.36), GDR_LID0 = 0.3;
