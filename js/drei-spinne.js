'use strict';
// Spinnen und Skorpione in 3D (seit 16.40, Plan in docs/mobs-neu-plan.md, Schritt 5): Waldspinne, Höhlenspinne,
// Giftspinne, Splitterspinne, Aschespinne, Glasspinne, Rankenkrake, Mondspinne, Skorpion, Riffscherer, Bleichskorpion,
// Krabbenkrieger, Nachtskorpion und ihre Verwandten. Bis 16.39 war jedes Bein ein steifes Stück an einem Knochen, das
// nur vor und zurück pendelte: die Füße hoben nicht ab und rutschten über den Boden, alle Beine schwangen gleichzeitig,
// Schwanz und Scheren des Skorpions waren steif.
// Jetzt (Körper in spider3, Beine aus gliedBeine3 in drei-figuren.js): drei Glieder je Bein (Schenkel, Schiene, Fuß)
// an eigenen Knochen, IK mit festen Füßen, Schrittfolge in zwei Vierergruppen wie bei echten Spinnen (L1, R2, L3, R4
// gegen R1, L2, R3, L4; die hinteren Beine eine Spur früher), der Fuß hebt im Schwung ab und knickt ein. Der Rumpf
// wippt zweimal je Zyklus, der Hinterleib schwingt nach. Im Stand verlagert die Spinne das Gewicht über den festen
// Füßen, atmet, tastet mit den Tastern und tippt ab und zu mit einem Vorderbein. Angriff: vorn aufrichten mit
// erhobenen Vorderbeinen und gespreizten Kieferklauen (die Hinterbeine bleiben stehen), dann vorschnellen, die
// Vorderbeine schlagen nieder, die Klauen beißen zu.
// Skorpion (Körper in scorpion3): derselbe Gang, flacher und mit kürzeren Schritten; der Schwanz aus fünf Gliedern
// pendelt jedes Glied etwas später, die Scheren werden vorn getragen und schnappen im Stand ab und zu. Angriff: Scheren
// weit auf und gespreizt, der Schwanz spannt sich zurück, dann schnellt der Stachel über den Kopf nach vorn und die
// Scheren schnappen zu.

// Gangprofil: duty Anteil des Stützens [langsam, schnell], vSchnell Tempo (Modellmaß je Sekunde) für die schnelle
// Gangart, schritt Schrittlänge [mindestens, je Tempo, höchstens] im Verhältnis zur Beinlänge, lift Fuß heben, knick
// Fuß im Schwung einknicken, bob Auf und Ab, tief Rumpf im Lauf tiefer, roll und gier Rollen und Gieren, abd Wippen
// des Hinterleibs
const SPINNE3_PR = { duty: [0.62, 0.5], vSchnell: 3, schritt: [0.4, 0.16, 0.85], lift: 0.085, knick: 0.35, bob: 0.008, tief: 0.015, roll: 0.025, gier: 0.02, abd: 0.06 };
const SKORPION3_PR = { duty: [0.6, 0.5], vSchnell: 3, schritt: [0.32, 0.12, 0.62], lift: 0.06, knick: 0.3, bob: 0.005, tief: 0.01, roll: 0.015, gier: 0.025, abd: 0 };

const _gl3 = { M0: new THREE.Matrix4(), Mb: new THREE.Matrix4(), I: new THREE.Matrix4(), v: new THREE.Vector3(), q: new THREE.Quaternion(), q2: new THREE.Quaternion(), Y: new THREE.Vector3(0, 1, 0) };
function gliedS3(a, b, x) {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

// IK für ein Bein mit drei Gliedern: Fuß P im Raum des Rumpfknochens, Neigung des Fußglieds b3 (unter die Waagrechte).
// Erst dreht der Schenkel die Ebene des Beins zum Fuß (Gieren um die Hochachse), dann liegt in der Ebene das Fußgelenk
// um die Länge des Fußes vor dem Fuß, und Schenkel und Schiene erreichen es mit dem Knie oben (Zwei-Knochen-IK).
function gliedIK3(B, g, P, b3) {
  const dx = P.x - g.hipB[0], dy = P.y - g.hipB[1], dz = P.z - g.hipB[2];
  const r = Math.hypot(dx, dz);
  let ar = r - g.L3 * Math.cos(b3), ay = dy + g.L3 * Math.sin(b3);
  let d = Math.hypot(ar, ay);
  const dMax = (g.L1 + g.L2) * 0.998, dMin = Math.abs(g.L1 - g.L2) + 0.02;
  if (d > dMax || d < dMin) {
    const k = (d > dMax ? dMax : dMin) / Math.max(d, 1e-6);
    ar *= k;
    ay *= k;
    d = Math.hypot(ar, ay);
  }
  const cs = (g.L1 * g.L1 + d * d - g.L2 * g.L2) / (2 * g.L1 * d);
  const b1 = Math.atan2(-ay, ar) - Math.acos(Math.max(-1, Math.min(1, cs)));
  const kr = g.L1 * Math.cos(b1), ky = -g.L1 * Math.sin(b1);
  const b2 = Math.atan2(ky - ay, ar - kr);
  let dp = Math.atan2(dx, dz) - g.yaw;
  dp = Math.atan2(Math.sin(dp), Math.cos(dp));
  B[g.up].quaternion.copy(_gl3.q.setFromAxisAngle(_gl3.Y, dp)).multiply(_gl3.q2.setFromAxisAngle(g.n0, b1 - g.b1));
  B[g.mid].quaternion.setFromAxisAngle(g.n0, b2 - g.b2 - (b1 - g.b1));
  B[g.low].quaternion.setFromAxisAngle(g.n0, b3 - g.b3 - (b2 - g.b2));
}

function gliedAnim3(a, e, B, t, dt, moving, frozen, atk, wind, flash) {
  const G = a.model.glied;
  const sk = G.art === 'skorpion';
  const pr = sk ? SKORPION3_PR : SPINNE3_PR;
  const s = a.glied3 || (a.glied3 = {
    ph: typeof e.id === 'number' ? (e.id * 0.618) % 1 : 0, v: 0, m: 0, kf: 0, seed: Math.random() * 50,
    tap: 1 + Math.random() * 3, tapT: 0, tapI: 0
  });
  const step = frozen ? 0 : Math.min(0.1, Math.max(0, dt));
  const sc = a.group.scale.x || 1;
  // Tempo im Modellmaß (Weg seit dem letzten Bild durch Zeit und Größe), geglättet
  const vNow = moving && step > 0 ? (a.wd3 || 0) / step / sc : 0;
  s.v += (Math.min(vNow, 8) - s.v) * Math.min(1, step * 6);
  const v = s.v;
  s.m += ((v > 0.1 ? 1 : 0) - s.m) * Math.min(1, step * 6);
  const m = s.m, ruhe = 1 - m;
  const Lg = G.L || 1;
  const duty = pr.duty[0] + (pr.duty[1] - pr.duty[0]) * Math.min(1, v / pr.vSchnell);
  const stride = Math.min(pr.schritt[2], pr.schritt[0] + pr.schritt[1] * v) * Lg;
  if (step > 0 && v > 0.01) s.ph = (s.ph + (v * step) / stride) % 1;
  const ph = s.ph;
  const E = stride * duty * m;
  const TAU = Math.PI * 2;
  const sd = s.seed;
  // im Kampf (verfolgt ein Ziel, holt aus, greift an) kein Tasten: rasch heraus, langsam wieder hinein
  const kz = e.state === 'chase' || atk > 0 || wind > 0 ? 1 : 0;
  s.kf += (kz - s.kf) * Math.min(1, step * (kz > s.kf ? 8 : 0.5));
  const frei = 1 - s.kf;
  // Angriff wie creatureAttackPose: wind 0…1 ausholen, atk 1…0 Biss; die Drohhaltung klingt im ersten Drittel aus
  const p = atk > 0 ? 1 - atk : 0;
  const hit = atk > 0 ? (p < 0.3 ? easeOut(p / 0.3) : 1 - (p - 0.3) / 0.7) : 0;
  const w = wind > 0 ? easeOut(Math.min(1, wind)) : 0;
  const rise = w > 0 ? w : atk > 0 ? Math.max(0, 1 - p * 3) : 0;
  const body = B[1];
  // Rumpf: tiefer im Lauf, wippt zweimal je Zyklus (jede Vierergruppe ein Mal), rollt und giert leicht; im Stand
  // verlagert er das Gewicht über den festen Füßen; beim Ausholen vorn hoch, beim Biss nach vorn und nieder
  // (Skorpion: hebt sich beim Ausholen etwas auf den Beinen und weicht zurück, beim Stich ein kleiner Ruck nach vorn)
  body.position.y += m * (-pr.bob * Math.cos(2 * TAU * ph) - pr.tief) + ruhe * 0.004 * Math.sin(t * 1.1 + sd) + (sk ? 0.04 * rise : 0.07 * rise - 0.02 * hit);
  body.position.x += ruhe * 0.009 * Math.sin(t * 0.5 + sd);
  body.position.z += ruhe * 0.007 * Math.sin(t * 0.37 + sd * 2) + (sk ? -0.05 * rise + 0.08 * hit : -0.06 * rise + 0.26 * hit);
  body.rotation.z += m * pr.roll * Math.sin(TAU * ph) + ruhe * 0.02 * Math.sin(t * 0.5 + sd + 1);
  body.rotation.y += m * pr.gier * Math.sin(TAU * ph + 0.6);
  body.rotation.x += sk ? 0.06 * hit - 0.05 * rise : -0.42 * rise + 0.2 * hit;
  // Hinterleib: schwingt im Lauf nach, atmet im Stand, bleibt beim Aufrichten über dem Boden
  const abd = B[G.abd];
  if (abd) {
    abd.rotation.x += m * pr.abd * Math.sin(2 * TAU * ph - 1.2) + ruhe * 0.03 * Math.sin(t * 0.9 + sd) + 0.22 * rise - 0.08 * hit;
    abd.rotation.y += m * 0.04 * Math.sin(TAU * ph + 2.2);
    const atem = Math.sin(t * (2.2 + 2 * m) + sd);
    abd.scale.set(1 + 0.015 * atem, 1 + 0.022 * atem, 1 + 0.01 * atem);
  }
  if (sk) skorpionTeile3(G, B, t, ph, m, ruhe, frei, rise, hit, sd);
  // Kopfteil, Kieferklauen und Taster
  else B[2].rotation.x += -0.1 * rise + 0.14 * hit;
  if (!sk) for (let i = 0; i < 2; i++) {
    const sx = i ? -1 : 1;
    const c = G.chel && B[G.chel[i]];
    if (c) {
      c.rotation.x += -0.5 * rise + 0.65 * hit + ruhe * frei * 0.08 * Math.max(0, Math.sin(t * 3.1 + sd + i * 0.4)) * gliedS3(0.6, 0.9, Math.sin(t * 0.31 + sd));
      c.rotation.z += sx * (0.22 * rise - 0.12 * hit);
    }
    const pp = G.palp && B[G.palp[i]];
    if (pp) {
      pp.rotation.x += ruhe * frei * 0.22 * Math.sin(t * 2.6 + i * 2.2 + sd) * (0.5 + 0.5 * Math.sin(t * 0.43 + sd)) + m * 0.12 * Math.sin(TAU * ph + i * Math.PI) - 0.75 * rise + 0.3 * hit;
      pp.rotation.y += sx * (0.12 * rise + ruhe * 0.06 * Math.sin(t * 1.7 + i));
    }
  }
  // Tasten im Stand: ab und zu hebt sich ein Vorderbein und tippt zweimal auf
  if (step > 0) {
    s.tap -= step;
    if (s.tap <= 0) {
      s.tapT = 1.4;
      s.tapI = Math.random() < 0.5 ? 0 : 1;
      s.tap = 2.5 + Math.random() * 4;
    }
    s.tapT = Math.max(0, s.tapT - step);
  }
  const tu = 1 - s.tapT / 1.4;
  const tap = s.tapT > 0 ? ruhe * frei * gliedS3(0, 0.2, tu) * (1 - gliedS3(0.8, 1, tu)) : 0;
  // Beine: Fuß im Figurenraum (Boden y = 0), dann IK im Raum des Rumpfknochens
  const M0 = _gl3.M0.compose(B[0].position, B[0].quaternion, B[0].scale);
  const I = _gl3.I.copy(_gl3.Mb.compose(body.position, body.quaternion, body.scale).premultiply(M0)).invert();
  const lift = pr.lift * Lg;
  for (let i = 0; i < G.beine.length; i++) {
    const g = G.beine[i];
    const f = (ph + g.off) % 1;
    let fx = g.foot[0], fy = g.foot[1], fz = g.foot[2], b3 = g.b3;
    if (f < duty) fz += E * (0.5 - f / duty);
    else {
      const u = (f - duty) / (1 - duty);
      fz += E * (u * u * (3 - 2 * u) - 0.5);
      fy += m * lift * Math.sin(Math.PI * u);
      b3 += m * pr.knick * Math.sin(Math.PI * u);
    }
    if (sk) {
      // Skorpion: die Vorderbeine treten beim Stich etwas nach vorn
      if (g.row === 0) fz += 0.06 * hit;
    } else if (g.row === 0) {
      if (tap > 0 && i === s.tapI) {
        fy += tap * (0.08 + 0.05 * Math.sin(tu * TAU * 2)) * Lg;
        fz += 0.03 * tap * Lg;
        b3 -= 0.45 * tap;
      }
      // Vorderbeine hoch in die Luft, beim Biss nach vorn nieder
      fy += 0.44 * Lg * rise;
      fz += (0.06 * rise + 0.2 * hit) * Lg;
      fx -= g.sx * 0.06 * Lg * rise;
      b3 -= 1.1 * rise;
    } else if (g.row === 1) {
      fy += 0.1 * Lg * rise;
      fz += (0.03 * rise + 0.08 * hit) * Lg;
    }
    gliedIK3(B, g, _gl3.v.set(fx, fy, fz).applyMatrix4(I), b3);
  }
}

// Schwanz und Scheren des Skorpions. Schwanz: jedes Glied pendelt etwas später als das davor (im Stand langsam, im Lauf
// im Takt); zum Stich spannt er sich zurück (Glieder stärker eingerollt) und schnellt dann über den Kopf nach vorn.
// Scheren: vorn getragen, wippen im Lauf; im Stand ab und zu ein Schnappen; beim Ausholen weit auf und gespreizt,
// beim Stich schnappen sie zu.
// Gelenkwinkel je Schwanzglied: Ausholen rollt den Schwanz enger und zieht ihn zurück; beim Stich hebt sich der
// Ansatz, der Bogen öffnet sich und die Spitze schnellt über den Kopf nach vorn, der Stachel zeigt nach unten
const SKORPION3_AUSHOL = [-0.3, 0.1, 0.1, 0.1, 0.1, 0.1];
const SKORPION3_STICH = [0.77, -0.32, -0.01, -0.07, 0.23, -0.1];
function skorpionTeile3(G, B, t, ph, m, ruhe, frei, rise, hit, sd) {
  const TAU = Math.PI * 2;
  const T = G.schwanz;
  for (let k = 0; k < T.length; k++) {
    const b = B[T[k]];
    b.rotation.y += ruhe * 0.07 * Math.sin(t * 0.8 + sd - 0.55 * k) + m * 0.05 * Math.sin(TAU * ph - 0.6 * k);
    b.rotation.x += ruhe * 0.035 * Math.sin(t * 1.2 + sd - 0.45 * k) + m * 0.03 * Math.sin(2 * TAU * ph - 0.5 * k);
    b.rotation.x += SKORPION3_AUSHOL[k] * rise + SKORPION3_STICH[k] * hit;
  }
  for (let i = 0; i < 2; i++) {
    const sx = i ? -1 : 1;
    const snap = ruhe * frei * gliedS3(0.75, 0.95, Math.sin(t * 0.47 + sd + i * 2.1)) * Math.abs(Math.sin(t * 6));
    const ar = B[G.arm[i]], hd = B[G.hand[i]], fi = B[G.finger[i]];
    ar.rotation.y += sx * (0.35 * rise - 0.12 * hit) + m * 0.06 * Math.sin(TAU * ph + i * Math.PI) + ruhe * 0.04 * Math.sin(t * 0.6 + sd + i);
    ar.rotation.x += -0.12 * rise + 0.08 * hit + m * 0.04 * Math.sin(2 * TAU * ph + i);
    hd.rotation.y += -sx * (0.2 * rise - 0.1 * hit) + ruhe * 0.05 * Math.sin(t * 0.9 + sd + 2 * i);
    fi.rotation.y += sx * ((0.55 * rise + 0.4 * snap) * (1 - hit) - 0.05 * hit);
  }
}
