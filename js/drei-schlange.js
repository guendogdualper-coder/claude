'use strict';
// Schlangen und Nagas (seit 16.41)
//
// Der Leib besteht aus sieben Gliedern (Knochen 1–7, jedes hängt am vorigen). Beim Kriechen läuft eine Welle von vorn
// nach hinten über den Leib, und zwar so schnell, wie die Schlange vorankommt: jeder Punkt des Leibs bleibt damit in
// der Spur, die der Kopf gezogen hat, statt quer über den Boden zu wischen. Vorn ist die Welle flach, nach hinten wird
// sie größer. In Kurven legt sich der Leib in den Bogen, den der Kopf gefahren ist.
//
// Kopf und Hals (bei der Naga Oberkörper und Kopf) hängen an eigenen Knochen direkt an der Wurzel und bleiben ruhig
// nach vorn gerichtet. Im Stand liegt der Leib im sanften S und atmet; die Schlange schaut sich um und züngelt. Zum
// Angriff zieht sie den Hals ins S zurück, reißt das Maul auf und stößt vor. Die Naga wiegt beim Kriechen den
// Oberkörper gegen die Welle, holt mit dem Dreizack aus und stößt zu.

// Ruhelage des Leibs (wie serpent3/serpentBody gebaut): Querversatz je Gelenk und Gierwinkel je Glied
const SCHL3_N = 7;
const SCHL3_D = 0.16;
const SCHL3_K = 0.9 / 0.16;   // Wellenzahl: eine ganze Welle auf dem Leib, wie die Bauform
const SCHL3_X0 = [];
for (let k = 0; k <= SCHL3_N; k++) SCHL3_X0.push(Math.sin(k * 0.9) * 0.08);
const SCHL3_PHI0 = [0];
for (let j = 1; j <= SCHL3_N; j++) SCHL3_PHI0.push(Math.atan((SCHL3_X0[j] - SCHL3_X0[j - 1]) / SCHL3_D));
const _schlX = new Float32Array(SCHL3_N + 1);

function schlS3(a, b, x) {
  const u = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return u * u * (3 - 2 * u);
}

function schlangeAnim3(a, e, B, t, dt, moving, frozen, atk, wind, flash) {
  const G = a.model.schlange;
  const s = a.schl3 || (a.schl3 = {
    ps: typeof e.id === 'number' ? (e.id * 1.7) % 6.28 : 0, v: 0, m: 0, kf: 0, seed: Math.random() * 50,
    h: null, dreh: 0, zT: 0.6 + Math.random() * 2, zU: -1
  });
  const step = frozen ? 0 : dt;
  const sc = a.group.scale.x || 1;
  const sd = s.seed;
  // Tempo in Modellmaßen je Sekunde (aus dem tatsächlich zurückgelegten Weg)
  const vNow = moving && step > 0 ? (a.wd3 || 0) / step / sc : 0;
  s.v += (vNow - s.v) * Math.min(1, step * 6);
  s.m += ((moving ? 1 : 0) - s.m) * Math.min(1, step * 4);
  const m = s.m;
  const ruhe = 1 - m;
  // Welle: Phase wächst mit dem Weg, damit der Leib in der Spur bleibt (ganz ohne Rutschen sähe es zu hektisch aus)
  s.ps += step * Math.min(s.v, 5) * SCHL3_K * 0.9;
  // Drehung der Blickrichtung: der Leib folgt dem Bogen, den der Kopf gefahren ist
  const h = a.heading || 0;
  if (s.h == null) s.h = h;
  let dh = h - s.h;
  if (dh > Math.PI) dh -= Math.PI * 2;
  else if (dh < -Math.PI) dh += Math.PI * 2;
  s.h = h;
  const w0 = step > 0 ? dh / step : 0;
  const bogen = Math.max(-0.7, Math.min(0.7, w0 / Math.max(1.2, s.v)));
  s.dreh += (bogen - s.dreh) * Math.min(1, step * 5);
  // Kampf (verfolgt, holt aus, greift an): Hals hoch, kein Umschauen
  const kz = e.state === 'chase' || atk > 0 || wind > 0 ? 1 : 0;
  s.kf += (kz - s.kf) * Math.min(1, step * (kz > s.kf ? 6 : 0.6));
  const frei = 1 - s.kf;
  // Angriff wie creatureAttackPose: wind 0…1 ausholen, atk 1…0 zustoßen
  const p = atk > 0 ? 1 - atk : 0;
  const hit = atk > 0 ? (p < 0.25 ? easeOut(p / 0.25) : 1 - (p - 0.25) / 0.75) : 0;
  const w = wind > 0 ? easeOut(Math.min(1, wind)) : 0;
  const rise = w > 0 ? w : atk > 0 ? Math.max(0, 1 - p * 4) : 0;

  // ---- Leib: Sollform aus Welle und Bogen, daraus die Gierwinkel der Glieder ----
  const amp = (0.072 + 0.045 * m + 0.004 * Math.sin(t * 1.3 + sd) * ruhe) * (G.naga ? 0.9 : 1);
  const vorn = 0.05 * rise;   // beim Ausholen legt sich der vordere Leib in ein engeres S
  for (let k = 0; k <= SCHL3_N; k++) {
    const sk = k * SCHL3_D;
    const an = amp * (0.22 + 0.78 * schlS3(0, 0.55, sk)) + vorn * (1 - schlS3(0.2, 0.6, sk));
    _schlX[k] = an * Math.sin(SCHL3_K * sk - s.ps) + 0.5 * s.dreh * sk * sk;
  }
  let cPrev = 0;
  let phi1 = 0;
  for (let j = 1; j <= SCHL3_N; j++) {
    const phi = Math.atan((_schlX[j] - _schlX[j - 1]) / SCHL3_D);
    if (j === 1) phi1 = phi;
    const c = SCHL3_PHI0[j] - phi;
    B[j].rotation.y += c - cPrev;
    cPrev = c;
  }
  // die Glieder heben sich an den Wellenbergen kaum merklich (Druckpunkte am Boden)
  for (let j = 2; j <= SCHL3_N; j++) B[j].position.y += m * 0.006 * Math.max(0, Math.sin(SCHL3_K * j * SCHL3_D - s.ps + 1.2));

  if (G.naga) {
    // ---- Naga: Oberkörper wiegt gegen die Welle, Kopf bleibt ruhig ----
    const R = B[G.rumpf], K = B[G.kopf];
    const wieg = Math.sin(s.ps + 0.6);
    R.rotation.z += m * 0.07 * wieg;
    R.rotation.y += m * -0.09 * Math.sin(s.ps - 0.4) + ruhe * frei * 0.12 * Math.sin(t * 0.31 + sd);
    R.rotation.x += 0.06 * m + 0.02 * Math.sin(t * 1.6 + sd) * ruhe - 0.28 * rise + 0.5 * hit;
    R.rotation.y += 0.38 * rise - 0.34 * hit;
    R.position.z += -0.05 * rise + 0.16 * hit;
    R.position.y += 0.008 * Math.sin(t * 1.6 + sd) * ruhe;
    // Atmen
    const at = 1 + 0.015 * Math.sin(t * 1.6 + sd) * ruhe;
    R.scale.set(at, 1, at);
    // Kopf gleicht Wiegen und Drehung zum größten Teil aus und schaut sich im Stand um
    K.rotation.z -= R.rotation.z * 0.75;
    K.rotation.y += -R.rotation.y * 0.7 + ruhe * frei * (0.32 * Math.sin(t * 0.4 + sd) + 0.12 * Math.sin(t * 1.1 + sd * 2));
    K.rotation.x += -R.rotation.x * 0.6 + 0.04 * Math.sin(t * 0.7 + sd) * ruhe + 0.1 * s.kf;
    return;
  }

  // ---- Schlange: Hals und Kopf ----
  const H = B[G.hals], K = B[G.kopf], J = B[G.kiefer], Z = B[G.zunge];
  // Blick: folgt der Bahn nur zu einem kleinen Teil, im Stand schaut sie sich langsam um
  const blick = ruhe * frei * (0.38 * Math.sin(t * 0.37 + sd) + 0.14 * Math.sin(t * 0.93 + sd * 2));
  H.rotation.y += -0.3 * phi1 + blick * 0.6 + 0.3 * s.dreh;
  K.rotation.y += 0.3 * phi1 * 0.5 + blick * 0.4;
  // Kriechen: Hals tiefer und nach vorn, Kopf bleibt waagerecht; im Kampf aufgerichtet
  const neig = 0.32 * m * frei - 0.14 * s.kf + 0.03 * m * Math.sin(2 * s.ps);
  H.rotation.x += neig - 0.5 * rise + 0.95 * hit;
  H.position.y += 0.04 * rise - 0.05 * hit;
  H.position.z += -0.05 * rise + 0.24 * hit;
  K.rotation.x += -neig * 0.9 + 0.38 * rise - 0.62 * hit + 0.035 * Math.sin(t * 0.8 + sd) * ruhe;
  // Maul: beim Ausholen zischend halb offen, beim Biss weit auf
  J.rotation.x += 0.28 * rise + 0.75 * hit;
  // Zunge: fährt in Abständen zweimal rasch aus (im Stand öfter, im Angriff nie)
  s.zT -= step;
  if (s.zU < 0 && s.zT <= 0 && rise === 0 && hit === 0) s.zU = 0;
  let zg = 0;
  if (s.zU >= 0) {
    s.zU += step / 0.55;
    zg = Math.max(0, Math.sin(s.zU * Math.PI * 2)) * (s.zU < 1 ? 1 : 0);
    if (s.zU >= 1) {
      s.zU = -1;
      s.zT = m > 0.5 ? 1.2 + Math.random() * 1.6 : 0.8 + Math.random() * 2.4;
    }
  }
  Z.scale.z = 0.12 + 0.88 * zg;
  Z.rotation.x = 0.25 * zg * Math.sin(t * 40);
}
