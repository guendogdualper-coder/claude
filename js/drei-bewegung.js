'use strict';
// Natürliche Bewegung (seit 16.77): Werkzeuge für alle Monster in 3D.
// Bisher liefen Posen mit einer einfachen Annäherung zu ihrem Ziel (jedes Bild ein fester Anteil des Wegs): Sie sprangen
// ruckartig los und krochen dann ins Ziel – ohne Schwung, ohne Nachfedern, alle Glieder im selben Augenblick. Genau das
// wirkt wie eine Maschine. Lebendige Körper haben Masse: Sie holen aus, kommen in Fahrt, schießen etwas über das Ziel
// hinaus und fangen sich; der Rumpf geht voran, Hals, Schwanz und Flügel kommen nach.
//   1. bwFeder: gedämpfte Feder, genau gelöst (gleich bei 20, 60 und 120 Bildern je Sekunde, nie aufschaukelnd)
//   2. bwSchlag3: Ablauf eines Nahkampfschlags – ausholen, zuschlagen (Treffer genau zum Schaden), ausklingen
//   3. bwFuesse3: Füße, die wirklich am Boden stehen bleiben und einzeln weitergesetzt werden, auch beim Drehen
//   4. bwBein3: Bein aus Ober-, Unterschenkel und Fuß zu einem Fußpunkt (Gelenke rechnen sich selbst aus)
//   5. bwWehen: ruhiges, nie gleiches Schwanken für Atem, Blick und Stand

// --- 1. Federn ------------------------------------------------------------------------------------------------------
// w = Schnelligkeit (Kreisfrequenz), z = Dämpfung (1 = ohne Überschwingen, 0,5 = federt deutlich nach).
// Neue Auslenkung und Geschwindigkeit nach dt: x' = a·x + b·v, v' = c·x + d·v
class BwFeder {
  constructor(w, z) {
    this.w = w;
    this.z = z;
    this.dt = -1;
    this.a = 1; this.b = 0; this.c = 0; this.d = 1;
  }
  takt(dt) {
    if (dt === this.dt) return this;
    this.dt = dt;
    const { w, z } = this;
    if (z > 0.995) {
      const e = Math.exp(-w * dt);
      this.a = e * (1 + w * dt);
      this.b = e * dt;
      this.c = -e * w * w * dt;
      this.d = e * (1 - w * dt);
    } else {
      const wd = w * Math.sqrt(1 - z * z), e = Math.exp(-z * w * dt), k = Math.cos(wd * dt), s = Math.sin(wd * dt) / wd;
      this.a = e * (k + z * w * s);
      this.b = e * s;
      this.c = -e * w * w * s;
      this.d = e * (k - z * w * s);
    }
    return this;
  }
}
const BW_FEDERN = new Map();
function bwFeder(w, z = 1) {
  const k = Math.round(w * 20) * 1000 + Math.round(z * 100);
  let f = BW_FEDERN.get(k);
  if (!f) BW_FEDERN.set(k, f = new BwFeder(w, z));
  return f;
}
// Wert o = {x, v} zum Ziel ziehen; F mit takt(dt)
const bwWert = (x = 0) => ({ x, v: 0 });
function bwZieh(o, ziel, F) {
  const x = o.x - ziel, n = F.a * x + F.b * o.v;
  o.v = F.c * x + F.d * o.v;
  return (o.x = ziel + n);
}
const bwWinkel = (d) => Math.atan2(Math.sin(d), Math.cos(d));
// dasselbe für Winkel (kürzester Weg)
function bwZiehWinkel(o, ziel, F) {
  const x = bwWinkel(o.x - ziel), n = F.a * x + F.b * o.v;
  o.v = F.c * x + F.d * o.v;
  return (o.x = ziel + n);
}
// viele Posenwerte auf einmal: P Werte, V Geschwindigkeiten, T Ziele, F je Name eine Feder, F0 für alle übrigen
function bwKanaele(P, V, T, F, F0, dt) {
  for (const k in T) {
    const f = (F[k] || F0).takt(dt);
    const x = P[k] - T[k], v = V[k] || 0;
    P[k] = T[k] + f.a * x + f.b * v;
    V[k] = f.c * x + f.d * v;
  }
}
// Federtabelle aus Raten { name: [w, z] }
function bwTafel(o) {
  const R = {};
  for (const k in o) R[k] = bwFeder(o[k][0], o[k][1]);
  return R;
}

// Drehen auf der Stelle und im Lauf: a.heading folgt a.want mit Schwung (höchstens max rad/s); S.hv = Drehgeschwindigkeit
function bwDreh3(a, S, dt, w = 4.6, max = 3) {
  const o = S.dr || (S.dr = { x: a.heading, v: 0 });
  // von außen gedreht (frische Figur, Teleport): dort weitermachen
  if (Math.abs(bwWinkel(o.x - a.heading)) > 0.02) { o.x = a.heading; o.v = 0; }
  if (dt > 0) {
    const z = 0.86, weit = (max * 2 * z) / w;
    bwZiehWinkel(o, o.x + bwKlemm(bwWinkel(a.want - o.x), -weit, weit), bwFeder(w, z).takt(dt));
    if (o.x > Math.PI || o.x < -Math.PI) o.x = bwWinkel(o.x);
  }
  a.heading = o.x;
  S.hv = dt > 0 ? o.v : 0;
}

// --- 5. Schwanken (−1…1), je Startwert s anders, wiederholt sich praktisch nie --------------------------------------
const bwWehen = (t, s = 0) => 0.5 * Math.sin(t * 0.71 + s * 1.7) + 0.3 * Math.sin(t * 1.13 + s * 2.9 + 1.3) + 0.2 * Math.sin(t * 1.93 + s * 4.1 + 0.4);
const bwStufe = (a, b, x) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const bwMisch = (a, b, t) => a + (b - a) * t;
const bwKlemm = (x, a, b) => (x < a ? a : x > b ? b : x);

// --- 2. Schlag ------------------------------------------------------------------------------------------------------
// Der Kampf selbst bleibt unverändert: e.windup zählt das Ausholen herunter, dann fällt der Schaden und e.attackAnim läuft
// 0,25 s. Sichtbar war davon bisher nur ein Zucken von 0,075 s. Jetzt beginnt der Hieb schon kurz VOR dem Schaden, trifft
// genau in dem Augenblick, bleibt einen Moment stehen und klingt über gut eine halbe Sekunde aus.
// S.sl = { hol 0…1 Ausholen, hieb 0…1 Zuschlagen (danach zurück auf 0), nach 0…1 Zeit seit dem Treffer / ausklang,
//          treffer true im Bild des Treffers, an läuft gerade ein Schlag }
const BW_VORLAUF = 0.13;
function bwSchlag3(S, e, now, dt, aus = 0.6) {
  let L = S.sl;
  if (!L) L = S.sl = { hol: 0, hieb: 0, nach: 1, treffer: false, an: false, t1: -9, w: 0, neu: false, holT: 0 };
  L.treffer = false;
  L.neu = false;
  const wind = e.windup > 0, schlag = e.attackAnim > 0;
  if (wind) {
    if (!L.w) { L.neu = true; L.an = true; L.holT = 0; }
    L.w = 1;
    L.holT += dt;
    const ges = Math.max(0.18, e.windupMax || 0.5), rest = e.windup, vor = Math.min(BW_VORLAUF, ges * 0.4);
    // ausholen: weich anziehen, zügig hin, dann oben gespannt halten
    const k = bwKlemm((ges - rest) / Math.max(0.05, ges - vor), 0, 1);
    L.hol = 1 - Math.pow(1 - k * Math.sqrt(k), 2.6);
    const h = bwKlemm(1 - rest / vor, 0, 1);
    L.hieb = h * h * (1.6 - 0.6 * h);
    L.hol *= 1 - bwStufe(0.1, 0.9, L.hieb);
    L.nach = 0;
  } else if (L.w === 1 && (schlag || L.hieb > 0.4)) {
    // Treffer
    L.w = 2;
    L.t1 = now;
    L.treffer = true;
    L.hol = 0;
    L.hieb = 1;
    L.nach = 0;
  } else if (schlag && L.w === 0) {
    // Schlag ohne Ausholen (z. B. beim Mitspieler gesehen): kurzer Anlauf, dann derselbe Ausklang
    L.neu = true;
    L.an = true;
    L.w = 3;
    L.t1 = now + 0.07;
  } else if (L.w === 1) {
    // abgebrochen (betäubt, Ziel weg): zurück in die Ruhe
    L.w = 0;
    L.hol = 0;
    L.hieb = 0;
    L.nach = 1;
    L.an = false;
  }
  if (L.w >= 2) {
    const u = now - L.t1;
    if (u < 0) {
      L.hieb = bwStufe(-0.07, 0, u);
      L.nach = 0;
    } else {
      if (L.w === 3) { L.treffer = true; L.w = 2; }
      // 0,09 s stehen, dann weich zurück
      L.hieb = 1 - bwStufe(0.09, aus, u);
      L.nach = Math.min(1, u / aus);
      if (u >= aus) { L.w = 0; L.an = false; L.hieb = 0; L.nach = 1; }
    }
    if (wind) L.w = 1;
  }
  return L;
}

// --- 3. Füße --------------------------------------------------------------------------------------------------------
// G.fuss[i]: Lage in der Welt { x, z, gier, hub Höhe über dem Boden, sw schwingt gerade, u Fortschritt 0…1, dur, art, ax, az,
// ag Abhebepunkt, zx, zz, zg Ziel, frei 0…1 (Pose hält den Fuß in der Luft) }.
// o: x, z, h Lage und Richtung des Leibs, vx, vz, hv Geschwindigkeiten, sc Größe, heim [[x, z]…] Heimatpunkte im Modell,
//    off [Versatz je Fuß 0…1], T Schrittdauer (ganzer Zyklus), duty Anteil am Boden, geht, hub Höhe (Welt), nah Nachbarn
//    je Fuß, die nicht zugleich schwingen dürfen, dur Dauer eines Schritts im Stand, schwelle Abstand, ab dem er folgt,
//    reich wie weit ein stehender Fuß vor oder hinter seinem Heimatpunkt bleiben darf (Modellmaß)
function bwFussNeu(G, o) {
  const c = Math.cos(o.h), s = Math.sin(o.h);
  G.fuss = o.heim.map(([hx, hz]) => {
    const x = o.x + (hx * c + hz * s) * o.sc, z = o.z + (hz * c - hx * s) * o.sc;
    return { x, z, gier: o.h, hub: 0, sw: false, u: 0, dur: 0.3, art: 0, p0: 0, ax: x, az: z, ag: o.h, zx: x, zz: z, zg: o.h, frei: 0, last: -9, ab: 0 };
  });
  G.cyc = G.cyc || 0;
}
function bwFussHoch(f, art, dur, p = 0) {
  f.sw = true;
  f.art = art;
  f.u = 0;
  f.dur = dur;
  f.p0 = p;
  f.ax = f.x;
  f.az = f.z;
  f.ag = f.gier;
  f.neu = true;
  f.um = null;
  f.ur = 1 / Math.max(0.05, dur);
}
function bwFuesse3(G, o, dt, now) {
  if (!G.fuss) bwFussNeu(G, o);
  const F = G.fuss, n = F.length, { heim, sc, off, T, duty, geht } = o;
  const c0 = Math.cos(o.h), s0 = Math.sin(o.h);
  if (geht && !G.ging) {
    // loslaufen: mit dem Bein beginnen, das am weitesten hinten steht (hinten zuerst)
    let best = 0, bv = 1e9;
    for (let i = 0; i < n; i++) {
      if (F[i].frei > 0.3 || F[i].sw) continue;
      const v = (F[i].x - o.x) * s0 + (F[i].z - o.z) * c0 - heim[i][1] * sc + (heim[i][1] > 0 ? 0.1 * sc : 0);
      if (v < bv) { bv = v; best = i; }
    }
    const neu = duty - off[best] - 0.02;
    // Rumpf und Kopf wippen im Takt G.ct (seit 17.05). Läuft er kurz nach einem Halt wieder los, springt der Takt der Beine
    // auf das Bein, das beginnt; den Unterschied trägt G.cr weiter, bis er ausgeklungen ist. Vorher nickte der Kopf dabei in
    // einem einzigen Bild
    G.cr = now - (G.lief || -9) < 0.8 ? (G.cr || 0) + G.cyc - neu : 0;
    G.cr -= Math.round(G.cr);
    G.cyc = neu;
  }
  G.ging = geht;
  if (geht) {
    G.cyc += dt / T;
    G.lief = now;
  }
  G.cr = (G.cr || 0) * Math.exp(-dt * 7);
  G.ct = G.cyc + G.cr;
  let schwebt = 0;
  for (let i = 0; i < n; i++) if (F[i].sw) schwebt++;
  const tS = (1 - duty) * T;
  for (let i = 0; i < n; i++) {
    const f = F[i], [hx, hz] = heim[i];
    if (f.frei > 0.25) {
      // die Pose hält den Fuß in der Luft: sein Bodenpunkt wandert unter den Leib, damit er dort wieder aufsetzt
      const k = 1 - Math.exp(-dt * 16 * f.frei);
      f.x += (o.x + (hx * c0 + hz * s0) * sc - f.x) * k;
      f.z += (o.z + (hz * c0 - hx * s0) * sc - f.z) * k;
      f.gier += bwWinkel(o.h - f.gier) * k;
      f.hub += -f.hub * k;
      // ein angefangener Schritt läuft dabei zu Ende, sonst spränge die Ferse
      if (f.sw && (f.u += dt / f.dur) >= 1) f.sw = false;
      f.los = true;
      continue;
    }
    if (f.los) { f.los = false; f.sw = false; f.last = now; }
    if (!f.sw && o.reich) {
      // Schnelle Wendung: Ein stehender Fuß darf nicht unter dem Leib hindurch auf die andere Seite geraten und das Bein
      // nicht überstrecken (das Knie schlug sonst um). Er tritt dann sofort neu, notfalls rutscht er zügig nach
      const dx = f.x - o.x, dz = f.z - o.z, sx = hx < 0 ? -1 : 1, quer = (dx * c0 - dz * s0) * sx - hx * sx * sc, lang = dx * s0 + dz * c0 - hz * sc;
      const q = bwKlemm(quer, -1.1 * hx * sx * sc, 0.75 * o.reich * sc), l = bwKlemm(lang, -o.reich * sc, o.reich * sc), g = bwWinkel(f.gier - o.h);
      const eng = q !== quer || l !== lang || Math.abs(g) > 1.05;
      if (eng) {
        if (schwebt < 3) { bwFussHoch(f, geht ? 2 : 3, Math.min(0.22, geht ? tS : o.dur)); schwebt++; }
        else {
          const k = 1 - Math.exp(-dt * 16), lx = (q + hx * sx * sc) * sx, lz = l + hz * sc;
          f.x += (o.x + lx * c0 + lz * s0 - f.x) * k;
          f.z += (o.z + lz * c0 - lx * s0 - f.z) * k;
          f.gier = o.h + bwMisch(g, bwKlemm(g, -1.05, 1.05), k);
        }
      }
    }
    let p = 0;
    if (geht) {
      p = G.cyc + off[i];
      p -= Math.floor(p);
      if (!f.sw) {
        if (p >= duty && p < duty + (1 - duty) * 0.7) { bwFussHoch(f, 1, tS, p); schwebt++; }
        else if (schwebt < 2 && p < duty - 0.05) {
          // beim Anlaufen oder nach einer Wendung zu weit zurück: außer der Reihe nachsetzen
          let zu = false;
          for (const j of o.nah[i]) if (F[j].sw) zu = true;
          const v = (duty * 0.5 - p) * T, dx = o.x + o.vx * v + (hx * c0 + hz * s0) * sc - f.x, dz = o.z + o.vz * v + (hz * c0 - hx * s0) * sc - f.z;
          if (!zu && dx * dx + dz * dz > 0.06 * sc * sc) { bwFussHoch(f, 2, Math.min(tS, 0.32)); schwebt++; }
        }
      }
    }
    if (!f.sw) continue;
    if (geht && f.art === 1) {
      const z = p >= duty ? (p - f.p0) / Math.max(0.02, 1 - f.p0) : 1, tw = 1 / Math.max(0.05, tS);
      // Wechselt das Tempo, verschiebt sich der Takt unter dem schwingenden Fuß: Der Schwung folgt ihm dann nach und nach, und
      // ist der Takt weit voraus, schwingt der Fuß nach der Uhr zu Ende (statt stehen zu bleiben oder ans Ziel zu springen)
      f.ur += (bwKlemm((z - f.u) / dt, 0.5 * tw, 1.9 * tw) - f.ur) * (1 - Math.exp(-dt * 24));
      f.u += f.ur * dt;
      if (z > f.u + 2.5 * tw * dt + 0.25) { f.art = 2; f.dur = bwKlemm(1 / f.ur, 0.12, 0.6); }
    } else f.u += dt / f.dur;
    const rest = (1 - Math.min(1, f.u)) * f.dur;
    // Aufsetzpunkt: Heimatpunkt unter dem Leib zur Landezeit, im Gang um den halben Standweg vorgesetzt
    let vor = 0;
    if (geht) {
      const pl = f.art === 1 ? 1 : p + rest / T;
      // landet er noch in diesem Schritt oder erst im nächsten? Einmal entschieden bleibt es dabei, sonst spränge das Ziel
      if (f.um == null) f.um = pl >= duty;
      vor = f.um || f.art === 1 ? duty * T * 0.5 : (duty * 0.5 - pl) * T;
    }
    const h = o.h + bwKlemm(o.hv * rest, -0.7, 0.7), c = Math.cos(h), s = Math.sin(h);
    const zx = o.x + o.vx * (rest + vor) + (hx * c + hz * s) * sc, zz = o.z + o.vz * (rest + vor) + (hz * c - hx * s) * sc;
    if (f.neu) { f.neu = false; f.zx = zx; f.zz = zz; f.zg = h; }
    else {
      // das Ziel wandert weich (Anhalten mitten im Schritt darf den Fuß nicht springen lassen); kurz vor dem Aufsetzen steht es fest
      const k = (1 - Math.exp(-dt * 22)) * (1 - 0.9 * bwStufe(0.72, 1, f.u));
      f.zx += (zx - f.zx) * k;
      f.zz += (zz - f.zz) * k;
      f.zg += bwWinkel(h - f.zg) * k;
    }
    if (f.u >= 1) {
      f.x = f.zx; f.z = f.zz; f.gier = f.zg;
      f.sw = false; f.hub = 0; f.last = now;
      if (o.tritt) o.tritt(i, f);
      continue;
    }
    const u = f.u, k = u * u * (3 - 2 * u);
    f.x = f.ax + (f.zx - f.ax) * k;
    f.z = f.az + (f.zz - f.az) * k;
    f.gier = f.ag + bwWinkel(f.zg - f.ag) * k;
    const weit = Math.min(1, Math.hypot(f.zx - f.ax, f.zz - f.az) / (0.45 * sc));
    f.hub = o.hub * (0.45 + 0.55 * weit) * (u < 0.42 ? bwStufe(0, 0.42, u) : bwStufe(1, 0.42, u));
  }
  // Im Stand: wer am weitesten von seinem Heimatpunkt weg ist, setzt nach – nie zwei Nachbarn zugleich
  if (!geht && schwebt < (o.eilig ? 2 : 1)) {
    let best = -1, bw = o.schwelle * sc;
    for (let i = 0; i < n; i++) {
      const f = F[i];
      if (f.sw || f.frei > 0.25 || now - f.last < 0.12) continue;
      let zu = false;
      for (const j of o.nah[i]) if (F[j].sw || F[j].frei > 0.3) zu = true;
      if (zu) continue;
      const [hx, hz] = heim[i];
      const d = Math.hypot(f.x - o.x - (hx * c0 + hz * s0) * sc, f.z - o.z - (hz * c0 - hx * s0) * sc) + Math.abs(bwWinkel(f.gier - o.h)) * 0.28 * sc;
      if (d > bw) { bw = d; best = i; }
    }
    if (best >= 0) bwFussHoch(F[best], 3, o.dur * (o.eilig ? 0.6 : 1));
  }
  return F;
}

// --- 4. Bein --------------------------------------------------------------------------------------------------------
// Rahmen aus Richtung u und Normale n (senkrecht dazu, Länge 1) als Drehung
const _bwgM = new THREE.Matrix4();
function bwRahmen(u, n, out) {
  const l = 1 / (Math.hypot(u.x, u.y, u.z) || 1), ux = u.x * l, uy = u.y * l, uz = u.z * l;
  _bwgM.set(ux, n.y * uz - n.z * uy, n.x, 0, uy, n.z * ux - n.x * uz, n.y, 0, uz, n.x * uy - n.y * ux, n.z, 0, 0, 0, 0, 1);
  return out.setFromRotationMatrix(_bwgM);
}
// Ruhemaße eines Beins: H Hüfte/Schulter, K Knie/Ellbogen, A Knöchel/Handgelenk, F Ballen (THREE.Vector3, Modell)
function bwBeinMass(H, K, A, F) {
  const u1 = K.clone().sub(H), u2 = A.clone().sub(K), n = u1.clone().cross(u2).normalize();
  return {
    H, K, A, F, n, l1: u1.length(), l2: u2.length(), fuss: A.clone().sub(F),
    q1: bwRahmen(u1, n, new THREE.Quaternion()).conjugate(), q2: bwRahmen(u2, n, new THREE.Quaternion()).conjugate()
  };
}
const _bwgH = new THREE.Vector3(), _bwgA = new THREE.Vector3(), _bwgD = new THREE.Vector3(), _bwgN = new THREE.Vector3(), _bwgE = new THREE.Vector3(), _bwgU = new THREE.Vector3();
const _bwgQ1 = new THREE.Quaternion(), _bwgQ2 = new THREE.Quaternion(), _bwgQ3 = new THREE.Quaternion(), _bwgQ4 = new THREE.Quaternion();
// Gelenke so drehen, dass der Ballen bei f steht (Figurraum). m: Ruhemaße; bU, bL, bF, bZ Knochen (Zehen dürfen fehlen);
// H Lage der Hüfte, qE Drehung des Elternknochens, qF Drehung des Fußes, qZ Drehung der Zehen (alle Figurraum);
// aussen: Knie nach außen drehen (Bogenmaß)
function bwBein3(m, bU, bL, bF, bZ, H, qE, f, qF, qZ, aussen = 0) {
  _bwgA.copy(m.fuss).applyQuaternion(qF).add(f);
  _bwgD.subVectors(_bwgA, H);
  let d = _bwgD.length();
  const max = (m.l1 + m.l2) * 0.997, min = Math.abs(m.l1 - m.l2) + 0.06, wei = 0.04 * max;
  if (d < 1e-4) { _bwgD.set(0, -1, 0); d = 1; }
  _bwgD.multiplyScalar(1 / d);
  // kurz vor dem durchgestreckten Bein läuft das Knie weich aus, sonst schnappt es beim Beugen auf
  if (d > max - wei) d = max - wei * Math.exp((max - wei - d) / wei);
  if (d < min) d = min;
  _bwgN.copy(m.n).applyQuaternion(qE);
  if (aussen) _bwgN.applyAxisAngle(_bwgD, aussen);
  _bwgN.addScaledVector(_bwgD, -_bwgN.dot(_bwgD)).normalize();
  const a = (m.l1 * m.l1 - m.l2 * m.l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, m.l1 * m.l1 - a * a));
  // Knie in der Beinebene
  _bwgE.crossVectors(_bwgD, _bwgN);
  _bwgU.copy(_bwgD).multiplyScalar(a).addScaledVector(_bwgE, h);
  bwRahmen(_bwgU, _bwgN, _bwgQ1).multiply(m.q1);
  _bwgU.multiplyScalar(-1).addScaledVector(_bwgD, d);
  bwRahmen(_bwgU, _bwgN, _bwgQ2).multiply(m.q2);
  bU.quaternion.copy(qE).conjugate().multiply(_bwgQ1);
  bL.quaternion.copy(_bwgQ1).conjugate().multiply(_bwgQ2);
  bF.quaternion.copy(_bwgQ2).conjugate().multiply(qF);
  if (bZ) bZ.quaternion.copy(qF).conjugate().multiply(qZ);
}

// --- Staub unter schweren Füßen -------------------------------------------------------------------------------
// kleine weiche Wolken in der Farbe des Bodens, die nach außen rollen und zerfallen (keine Ringe). Höchstens 40 zugleich.
const BW_STAUB = [];
let bwStaubHaken = false;
function bwStaubFarbe(x, y) {
  const w = game.world;
  if (!w || !w.ground || typeof ground3Hex !== 'function') return '#8a7a64';
  const tx = Math.floor(x / TILE), ty = Math.floor(y / TILE);
  if (tx < 0 || ty < 0 || tx >= w.w || ty >= w.h) return '#8a7a64';
  const g = w.ground[ty * w.w + tx];
  if (LIQUID.has(g)) return '#c8dce8';
  // trockener Staub: Bodenfarbe zur Erde hin gemischt und aufgehellt
  return mixColor(mixColor(ground3Hex(g, 1), '#a08c70', 0.45), '#e8dcc8', 0.22);
}
// x, z in Welteinheiten (3D), gr = Größe der Wolken, n = wie viele, weit = wie weit sie rollen
function bwStaub3(x, z, gr, n = 4, weit = 1) {
  if (!V3.on || (typeof LOAD !== 'undefined' && LOAD.level >= 2)) return;
  if (!bwStaubHaken) {
    if (typeof FX3_HOOKS === 'undefined') return;
    bwStaubHaken = true;
    FX3_HOOKS.push({ parts: [], fn: bwStaubBild3 });
  }
  const f = bwStaubFarbe(x * TILE, z * TILE), a0 = Math.random() * 6.28;
  for (let i = 0; i < n; i++) {
    const a = a0 + (i / n) * 6.28 + Math.random() * 0.5;
    BW_STAUB.push({ x, z, t0: game.time, d: 0.7 + Math.random() * 0.5, cx: Math.cos(a), cz: Math.sin(a), w: gr * weit * (0.7 + Math.random() * 0.6), g: gr * (0.55 + Math.random() * 0.5), f });
  }
  while (BW_STAUB.length > 40) BW_STAUB.shift();
}
function bwStaubBild3(h) {
  const now = game.time;
  for (let i = BW_STAUB.length - 1; i >= 0; i--) {
    const q = BW_STAUB[i], k = (now - q.t0) / q.d;
    if (k >= 1 || k < 0) { BW_STAUB.splice(i, 1); continue; }
    const aus = 1 - Math.pow(1 - k, 2.4), r = q.w * aus, o = fx3Take(h, 'smoke');
    const s = q.g * (0.55 + 0.9 * aus);
    o.position.set(q.x + q.cx * r, 0.12 * q.g + 0.38 * q.g * aus, q.z + q.cz * r);
    o.scale.set(s * 1.25, s * 0.85, 1);
    o.material.color.set(q.f);
    o.material.opacity = 0.4 * Math.min(1, k * 9) * Math.pow(1 - k, 1.3);
  }
}
