'use strict';
// Der Großdrache in 3D (seit 16.77): ein Körper für alle Boss-Drachen – Aelvyr, Ignar, Vulkhar, Urdrache, Ishra, Vorr,
// Brakkar, Vindrakor und den Rissdrachen (Greife: js/mobs3d-greife.js). Vorher waren sie aus Kugeln, Röhren und Quadern zusammengesteckt: der
// Hals ein Rohr, der Kopf ein Kasten, die Flügel flache Bretter. Jetzt ein Leib aus einem Stück (tools/blender/
// grossdrache.py: Muskeln, Rippen, Bauchplatten, Kiefer mit Zähnen, gewölbte Flughäute), weich auf 58 Knochen gewichtet.
// Gespeichert ist nur die linke Hälfte; hier wird sie gespiegelt und je Boss eingefärbt. Hörner, Zacken, Kristalle,
// Eier und Schwanzende sind je Boss eigene Teile. Schuppen, Glut und durchscheinende Flughaut kommen aus drei-haut.js,
// die Bewegung aus drei-grossdrache-gang.js.

// Knochen: 0–36 wie beim alten Boss-Drachen (BD3, bosse3d.js), dahinter die neuen Glieder
const GDR = {
  root: 0, body: 1, chest: 2, neck: 3, head: 4, jaw: 5, t: [6, 7, 8, 39, 40, 41],
  upFL: 9, loFL: 10, pwFL: 11, upFR: 12, loFR: 13, pwFR: 14, upBL: 15, loBL: 16, pwBL: 17, upBR: 18, loBR: 19, pwBR: 20,
  lidL: 21, lidR: 22, hals: [3, 23, 24, 37, 38], toFL: 42, toFR: 43, toBL: 44, toBR: 45, lende: 56, rippen: 57,
  // Flügel je Seite [links, rechts]: Oberarm, Unterarm, Hand, vier Finger, vier Fingerspitzen
  arm: [25, 27], unter: [26, 28], hand: [46, 47], f: [[29, 30, 31, 32], [33, 34, 35, 36]], g: [[48, 49, 50, 51], [52, 53, 54, 55]]
};
const GDR_SPIEGEL = (() => {
  const m = Array.from({ length: 58 }, (_, i) => i);
  const p = [[9, 12], [10, 13], [11, 14], [15, 18], [16, 19], [17, 20], [21, 22], [25, 27], [26, 28], [42, 43], [44, 45], [46, 47]];
  for (let i = 0; i < 4; i++) p.push([29 + i, 33 + i], [48 + i, 52 + i]);
  for (const [a, b] of p) { m[a] = b; m[b] = a; }
  return m;
})();
// Knochen, die nur zu einer Seite gehören (auf der Mittellinie ohne Wirkung, sonst zöge ein Bein die Naht zur Seite)
const GDR_SEITE = GDR_SPIEGEL.map((v, i) => v !== i);
const gdrPunkte3 = () => BLENDER3.grossdrache.x.g;

// Skelett aus den Gelenken des Blender-Modells; rechte Seite gespiegelt
function gdrSkelett3() {
  const g = gdrPunkte3(), F = g.fl;
  const R = Array.from({ length: 58 }, () => ({ pos: [0, 0, 0], parent: 0 }));
  const set = (i, pos, parent) => { R[i] = { pos: pos.slice(), parent }; };
  R[0].parent = -1;
  set(1, [0, 1.22, -0.82], 0);
  set(56, [0, 1.29, -0.5], 1);
  set(2, [0, 1.28, -0.02], 56);
  set(57, [0, 1.2, 0.3], 2);
  set(3, g.hals1, 2); set(23, g.hals2, 3); set(24, g.hals3, 23); set(37, g.hals4, 24); set(38, g.hals5, 37);
  set(4, g.kopf, 38); set(5, g.kiefer, 4);
  set(6, g.rute1, 1); set(7, g.rute2, 6); set(8, g.rute3, 7); set(39, g.rute4, 8); set(40, g.rute5, 39); set(41, g.rute6, 40);
  const L = [[9, g.schulter, 2], [10, g.ellbogen, 9], [11, g.handgelenk, 10], [42, g.ballenV, 11], [15, g.huefte, 1], [16, g.knie, 15], [17, g.sprunggelenk, 16], [44, g.ballenH, 17],
    [21, g.auge, 4], [25, F.S, 2], [26, F.E, 25], [46, F.W, 26]];
  for (let i = 0; i < 4; i++) { L.push([29 + i, F.W, 46]); L.push([48 + i, F['F' + (i + 1)][0], 29 + i]); }
  for (const [i, p, e] of L) {
    set(i, p, e);
    set(GDR_SPIEGEL[i], [-p[0], p[1], p[2]], GDR_SPIEGEL[e]);
  }
  return R;
}

// Halbes Netz entpacken, spiegeln (Ecken auf der Mitte gehören beiden Hälften) und merken
const GDR_NETZ3 = new Map();
function gdrNetz3(name) {
  let q = GDR_NETZ3.get(name);
  if (q) return q;
  const d = BLENDER3[name], r = blRoh3(d), n = d.n;
  const zu = new Int32Array(n);
  let m = n;
  for (let i = 0; i < n; i++) zu[i] = Math.abs(r.pos[i * 3]) < 1.5e-3 ? i : m++;
  const pos = new Float32Array(m * 3), nor = new Float32Array(m * 3), si = new Uint8Array(m * 4), sw = new Float32Array(m * 4), mask = new Uint8Array(m * 5);
  for (let i = 0; i < n; i++) {
    const j = zu[i], mitte = j === i;
    for (let c = 0; c < 3; c++) {
      pos[i * 3 + c] = r.pos[i * 3 + c];
      nor[i * 3 + c] = r.nor[i * 3 + c] / 127;
      if (!mitte) {
        pos[j * 3 + c] = (c ? 1 : -1) * r.pos[i * 3 + c];
        nor[j * 3 + c] = ((c ? 1 : -1) * r.nor[i * 3 + c]) / 127;
      }
    }
    for (let c = 0; c < 5; c++) {
      mask[i * 5 + c] = r.mask[i * 5 + c];
      if (!mitte) mask[j * 5 + c] = r.mask[i * 5 + c];
    }
    let sum = 0;
    for (let c = 0; c < 4; c++) {
      const b = r.bi[i * 4 + c];
      let w = r.bw[i * 4 + c] / 255;
      if (mitte && GDR_SEITE[b]) w = 0;
      si[i * 4 + c] = b;
      sw[i * 4 + c] = w;
      sum += w;
      if (!mitte) {
        si[j * 4 + c] = GDR_SPIEGEL[b];
        sw[j * 4 + c] = w;
      }
    }
    if (mitte) {
      pos[i * 3] = 0;
      if (Math.abs(nor[i * 3]) < 0.7) nor[i * 3] = 0;
      if (sum > 0.001) for (let c = 0; c < 4; c++) sw[i * 4 + c] /= sum;
      else { si[i * 4] = GDR.chest; sw[i * 4] = 1; }
    }
  }
  const t = r.idx.length, idx = new Uint16Array(t * 2);
  idx.set(r.idx);
  for (let k = 0; k < t; k += 3) {
    idx[t + k] = zu[r.idx[k]];
    idx[t + k + 1] = zu[r.idx[k + 2]];
    idx[t + k + 2] = zu[r.idx[k + 1]];
  }
  q = { n: m, pos, nor, idx, si, sw, mask };
  // Flughaut getrennt (ohne Umriss gezeichnet): Dreiecke, deren Ecken alle Haut sind
  const leib = [], haut = [];
  for (let k = 0; k < idx.length; k += 3) {
    const h = mask[idx[k] * 5] === 6 && mask[idx[k + 1] * 5] === 6 && mask[idx[k + 2] * 5] === 6;
    (h ? haut : leib).push(idx[k], idx[k + 1], idx[k + 2]);
  }
  q.leib = leib;
  q.haut = haut;
  // halbe Rohdaten braucht danach niemand mehr
  d.roh = null;
  GDR_NETZ3.set(name, q);
  return q;
}

// weiches Rauschen im Raum (0…1) für die Flecken der Haut
function gdrHash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}
function gdrRausch3(x, y, z) {
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z);
  let u = x - X, v = y - Y, w = z - Z;
  u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); w = w * w * (3 - 2 * w);
  const L = (a, b, t) => a + (b - a) * t;
  return L(L(L(gdrHash3(X, Y, Z), gdrHash3(X + 1, Y, Z), u), L(gdrHash3(X, Y + 1, Z), gdrHash3(X + 1, Y + 1, Z), u), v),
    L(L(gdrHash3(X, Y, Z + 1), gdrHash3(X + 1, Y, Z + 1), u), L(gdrHash3(X, Y + 1, Z + 1), gdrHash3(X + 1, Y + 1, Z + 1), u), v), w);
}

// Farben und Hautmerkmale je Ecke aus Werkstoff und Boss-Farben V. Werkstoffe (Maske 0): 0 Haut (dunkler Rücken, heller
// Bauch, Glut), 1 Bauchplatte (vorn … Hinterkante), 2 Horn (zur Spitze), 3 Kralle, 4 Zahn, 5 Maul (1 = Zunge),
// 6 Flughaut (unten, Saum, Weite zwischen den Fingern), 7 Flügelarm
function gdrFarben3(q, V) {
  const { n, pos, nor, mask } = q;
  const col = new Float32Array(n * 3), haut = new Uint8Array(n * 4), glanz = new Uint8Array(n);
  const F = {};
  const C = (k, ersatz) => (F[k] || (F[k] = new THREE.Color(V[k] || ersatz)));
  const hide = C('hide'), top = C('hideTop'), belly = C('belly'), bellyT = C('bellyTop'), arm = C('armor'), armT = C('armorTop'), hornT = C('hornTip'), claw = C('claw'), tooth = C('tooth');
  const mem = C('mem'), memB = C('memB'), memE = C('memEdge'), bone = C('wingBone'), wtop = C('wingTop'), fleck = C('scaleD', V.hide);
  const maul = C('maul', '#3a0d14'), zunge = C('zunge', '#8e3440'), klaue = new THREE.Color(V.claw).multiplyScalar(0.42);
  const glut = V.glut == null ? 0 : V.glut, ader = V.ader == null ? (V.vein ? 1 : 0) : V.ader;
  const mu = V.muster || 1;
  let r = 0, g = 0, b = 0;
  const auf = (c, t) => { r += (c.r - r) * t; g += (c.g - g) * t; b += (c.b - b) * t; };
  const von = (c, k = 1) => { r = c.r * k; g = c.g * k; b = c.b * k; };
  for (let i = 0; i < n; i++) {
    const z = mask[i * 5], v1 = mask[i * 5 + 1] / 255, v2 = mask[i * 5 + 2] / 255, v3 = mask[i * 5 + 3] / 255, ao = mask[i * 5 + 4] / 255;
    const x = Math.abs(pos[i * 3]), y = pos[i * 3 + 1], w = pos[i * 3 + 2];
    let hx = 0, hy = 0, hz = 0, k = 1, gl = 0;
    if (z === 0 || z === 7) {
      const m = gdrRausch3(x * 3.1, y * 3.1, w * 2.6), m2 = gdrRausch3(x * 8.3 + 9, y * 8.3, w * 7.1);
      von(z ? bone : hide);
      // helle Oberseiten, dazu wolkige Flecken in zwei Größen
      auf(z ? wtop : top, Math.max(0, Math.min(1, 0.16 + 0.3 * m + 0.34 * Math.max(0, nor[i * 3 + 1]) + 0.18 * (m2 - 0.5))));
      if (!z) {
        auf(fleck, Math.max(0, Math.min(0.85, (v1 * 0.5 + 0.34) * hautStufe3(0.5, 0.72, m * 0.72 + m2 * 0.28) * 1.15 * mu)));
        auf(belly, v2 * 0.82);
      }
      hx = z ? 0.6 : 1 - 0.35 * v2;
      hy = z ? 0 : v3 * glut;
      k = 0.5 + 0.56 * ao;
    } else if (z === 1) {
      // Bauchplatten: vorn hell, zur Hinterkante dunkler, Rand abgesetzt
      von(bellyT);
      auf(belly, hautStufe3(0.1, 0.95, v1));
      hx = 0.22;
      k = (0.55 + 0.5 * ao) * (0.94 + 0.12 * gdrRausch3(x * 9, y * 9, w * 14));
      gl = 0.3;
    } else if (z === 2) {
      von(arm);
      auf(armT, 0.35 + 0.3 * v1);
      auf(hornT, v1 * v1 * 0.75);
      k = 0.6 + 0.4 * ao;
      gl = 0.62;
    } else if (z === 3) {
      von(klaue);
      auf(claw, hautStufe3(0.15, 0.9, v1));
      gl = 0.7;
    } else if (z === 4) {
      von(tooth, 0.72);
      auf(tooth, hautStufe3(0.1, 0.7, v1));
      gl = 0.66;
      k = 0.75 + 0.25 * ao;
    } else if (z === 5) {
      von(maul);
      if (v1 > 0.5) auf(zunge, 0.45 + 0.55 * v2);
      hx = 0;
      k = 0.55 + 0.45 * ao;
      gl = 0.55;
    } else {
      // Flughaut: zum Saum hin andere Farbe, zwischen den Fingern etwas heller, unten eigene Farbe
      von(v1 > 0.5 ? memB : mem);
      const m = gdrRausch3(x * 2.2, y * 2.2, w * 2.2);
      auf(memE, Math.max(0, Math.min(1, 0.12 * v3 + 0.62 * v2 * v2 + 0.14 * (m - 0.5))));
      k = 0.88 + 0.2 * m;
      hx = 0;
      hz = 1;
      hy = ader * (0.35 + 0.65 * v3) * (1 - v2 * 0.6);
    }
    col[i * 3] = Math.min(1, r * k);
    col[i * 3 + 1] = Math.min(1, g * k);
    col[i * 3 + 2] = Math.min(1, b * k);
    haut[i * 4] = hx * 255;
    haut[i * 4 + 1] = Math.min(1, hy) * 255;
    haut[i * 4 + 2] = hz * 255;
    haut[i * 4 + 3] = 255;
    glanz[i] = gl * 255;
  }
  return { col, haut, glanz };
}
function gdrForm3(q, idx, f) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(q.pos, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(q.nor, 3));
  g.setAttribute('skinIndex', new THREE.BufferAttribute(q.si, 4));
  g.setAttribute('skinWeight', new THREE.BufferAttribute(q.sw, 4));
  if (f) {
    g.setAttribute('color', new THREE.BufferAttribute(f.col, 3));
    g.setAttribute('haut', new THREE.BufferAttribute(f.haut, 4, true));
    g.setAttribute('shine', new THREE.BufferAttribute(f.glanz, 1, true));
  }
  g.setIndex(idx);
  return g;
}
// nur die Ecken behalten, die idx braucht (Leib und Flughaut getrennt, ohne die Ecken doppelt mitzuschleppen)
function gdrTeil3(q, liste, f) {
  const neu = new Int32Array(q.n).fill(-1), alt = [];
  const idx = liste.map((i) => (neu[i] < 0 ? (neu[i] = alt.push(i) - 1) : neu[i]));
  const n = alt.length;
  const nimm = (A, s, T) => { const o = new T(n * s); for (let i = 0; i < n; i++) for (let c = 0; c < s; c++) o[i * s + c] = A[alt[i] * s + c]; return o; };
  const p = { n, pos: nimm(q.pos, 3, Float32Array), nor: nimm(q.nor, 3, Float32Array), si: nimm(q.si, 4, Uint8Array), sw: nimm(q.sw, 4, Float32Array) };
  return gdrForm3(p, idx, f && { col: nimm(f.col, 3, Float32Array), haut: nimm(f.haut, 4, Uint8Array), glanz: nimm(f.glanz, 1, Uint8Array) });
}

// Zerschlissene Flügel (V.torn): Der Saum der Flughaut springt zwischen den Fingern unregelmäßig zurück, die Fingerspitzen
// stehen heraus. Nur die Ecken wandern (zum Handgelenk oder Ellbogen hin), Netz und Gewichte bleiben
function gdrRisse3(q, F) {
  // Ellbogen und Handgelenk des Flügels (Modell)
  const pos = q.pos.slice(), [Ex, Ey, Ez] = F.E, [Wx, Wy, Wz] = F.W;
  for (let i = 0; i < q.n; i++) {
    if (q.mask[i * 5] !== 6) continue;
    const v2 = q.mask[i * 5 + 2] / 255, v3 = q.mask[i * 5 + 3] / 255;
    const s = pos[i * 3] < 0 ? -1 : 1, x = pos[i * 3] * s, y = pos[i * 3 + 1], z = pos[i * 3 + 2];
    const a = gdrRausch3(x * 4.6 + s, 3.7, z * 4.6), b = gdrRausch3(x * 1.7 + 5, 1.3 * s, z * 1.7);
    const t = Math.min(0.55, hautStufe3(0.42, 0.8, a) * 0.5 + hautStufe3(0.5, 0.85, b) * 0.25) * Math.min(1, v3 * 1.6) * v2;
    if (t <= 0) continue;
    const w = Math.max(0, Math.min(1, (x - 0.714 * Ex) / (1.32 * (Wx - Ex))));
    pos[i * 3] += (Ex + (Wx - Ex) * w - x) * t * s;
    pos[i * 3 + 1] += (Ey + (Wy - Ey) * w - y) * t;
    pos[i * 3 + 2] += (Ez + (Wz - Ez) * w - z) * t;
  }
  return Object.assign({}, q, { pos });
}

// Kopf-Koordinaten (Schnauze nach vorn, wie in grossdrache.py) → Modell
const GDR_KOPF_GR = 1.1;
function gdrKopfM3() {
  const g = gdrPunkte3();
  return new THREE.Matrix4().compose(new THREE.Vector3(...g.kopf), new THREE.Quaternion().setFromEuler(new THREE.Euler(g.neigung, 0, 0)), new THREE.Vector3(GDR_KOPF_GR, GDR_KOPF_GR, GDR_KOPF_GR));
}

// --- Wuchs (seit 16.87): derselbe Leib in anderen Maßen ----------------------------------------------------------
// Aus dem Großdrachen werden Schlüpflinge, Jungdrachen und schlanke Wyrme, ohne ein weiteres Netz zu laden: Jedes Glied
// bekommt eine Länge und eine Dicke, die Ecken folgen ihren Knochen mit denselben Gewichten wie in der Bewegung. So
// bleiben alle Übergänge weich. Plan M (1 = Großdrache): rumpf [Länge, Breite, Höhe], brust/becken ebenso (sonst wie
// rumpf), hals [Länge, Dicke am Leib, Dicke am Kopf, Länge am Kopf], kopf [Dicke, Länge], rute [Länge, Dicke am Leib, Dicke am Ende],
// vorn [Länge, Dicke], hinten [Dicke] (die Länge ergibt sich: alle Füße stehen auf dem Boden), fuss, fluegel [Arm,
// Dicke, Finger], schulter/huefte (weiter auseinander)
const GDR_WUCHS3 = new Map();
function gdrWuchs3(M) {
  const id = M ? M.id : '';
  let W = GDR_WUCHS3.get(id);
  if (W) return W;
  const g0 = gdrPunkte3(), rig0 = gdrSkelett3();
  if (!M) {
    W = { id, g: g0, rig: () => gdrSkelett3(), KM: gdrKopfM3(), netz: gdrNetz3, spitze: new THREE.Vector3(...g0.rutenende), lang: 1, kopf: 1, hoehe: 2.95, pt: (b, p) => p };
    GDR_WUCHS3.set(id, W);
    return W;
  }
  const n = 58, pos = rig0.map((r) => r.pos), S = new Float32Array(n * 9), I = new Float32Array(n * 9);
  const eins = [1, 1, 1], ru = M.rumpf || eins, br = M.brust || ru, be = M.becken || ru, F = g0.fl;
  // gerade Achsen: Breite (x), Höhe (y), Länge (z)
  const gerade = (i, [l, b, h]) => { S.set([b, 0, 0, 0, h, 0, 0, 0, l], i * 9); I.set([1 / b, 0, 0, 0, 1 / h, 0, 0, 0, 1 / l], i * 9); };
  // entlang d um l gestreckt, quer dazu um k verdickt
  const quer = (i, d, l, k) => {
    const q = Math.hypot(d[0], d[1], d[2]) || 1;
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
      const dd = (d[r] * d[c]) / (q * q), e = r === c ? 1 : 0;
      S[i * 9 + r * 3 + c] = k * e + (l - k) * dd;
      I[i * 9 + r * 3 + c] = e / k + (1 / l - 1 / k) * dd;
    }
  };
  const zu = (a, b) => [b[0] - a[0], b[1] - a[1], b[2] - a[2]], m2 = (a, b, t) => a + (b - a) * t;
  gerade(0, eins);
  gerade(GDR.body, be);
  gerade(GDR.lende, ru);
  gerade(GDR.chest, br);
  gerade(GDR.rippen, br);
  const [hl, hd, hk = hd, hm = hl] = M.hals || [1, 1], [kd, kl] = M.kopf || [1, 1], [rl, rd, re = rd] = M.rute || [1, 1];
  const [vl, vd] = M.vorn || [1, 1], [hiD] = M.hinten || [1], fu = M.fuss || 1, [fa, fd, ff] = M.fluegel || [1, 1, 1];
  GDR.hals.forEach((i, k) => quer(i, zu(pos[i], k < 4 ? pos[GDR.hals[k + 1]] : pos[GDR.head]), m2(hl, hm, k / 4), m2(hd, hk, k / 4)));
  const kv = [0, -Math.sin(g0.neigung), Math.cos(g0.neigung)];
  for (const i of [GDR.head, GDR.jaw, GDR.lidL, GDR.lidR]) quer(i, kv, kl, kd);
  GDR.t.forEach((i, k) => quer(i, zu(pos[i], k < 5 ? pos[GDR.t[k + 1]] : g0.rutenende), rl, m2(rd, re, k / 5)));
  for (let s = 0; s < 2; s++) {
    const sp = (p) => (s ? [-p[0], p[1], p[2]] : p);
    quer(GDR.arm[s], zu(pos[GDR.arm[s]], pos[GDR.unter[s]]), fa, fd);
    quer(GDR.unter[s], zu(pos[GDR.unter[s]], pos[GDR.hand[s]]), fa, fd);
    quer(GDR.hand[s], zu(sp(F.W), sp(F.F1[0])), ff, m2(fd, ff, 0.7));
    for (let i = 0; i < 4; i++) {
      quer(GDR.f[s][i], zu(sp(F.W), sp(F['F' + (i + 1)][0])), ff, m2(fd, ff, 0.7));
      quer(GDR.g[s][i], zu(sp(F['F' + (i + 1)][0]), sp(F['F' + (i + 1)][1])), ff, m2(fd, ff, 0.7));
    }
  }
  const BEIN = [[GDR.upFL, GDR.loFL, GDR.pwFL, GDR.toFL], [GDR.upFR, GDR.loFR, GDR.pwFR, GDR.toFR], [GDR.upBL, GDR.loBL, GDR.pwBL, GDR.toBL], [GDR.upBR, GDR.loBR, GDR.pwBR, GDR.toBR]];
  const bein = (von, l, d) => { for (let b = von; b < von + 2; b++) for (let k = 0; k < 4; k++) { const i = BEIN[b][k]; if (k === 3) gerade(i, [fu, fu, fu]); else quer(i, zu(pos[i], pos[BEIN[b][k + 1]]), l, k === 2 ? fu : d); } };
  bein(0, vl, vd);
  // Gelenke der Reihe nach vom Becken aus
  let neu;
  const ort = (i) => {
    if (neu[i]) return neu[i];
    const e = rig0[i].parent;
    if (e < 0) return (neu[i] = [0, 0, 0]);
    if (i === GDR.body) return (neu[i] = pos[i].slice());
    const p = ort(e), d = zu(pos[e], pos[i]), o = e * 9, r = [0, 1, 2].map((c) => p[c] + S[o + c * 3] * d[0] + S[o + c * 3 + 1] * d[1] + S[o + c * 3 + 2] * d[2]);
    // Schultern und Hüften breiter gestellt
    const w = i === GDR.upFL || i === GDR.upFR ? M.schulter : i === GDR.upBL || i === GDR.upBR ? M.huefte : null;
    if (w) r[0] *= w;
    return (neu[i] = r);
  };
  const stelle = () => { neu = new Array(n); for (let i = 0; i < n; i++) ort(i); };
  // Sohle über dem Boden: hinten so lang, dass beide Paare gleich hoch stehen
  const sohle = (i) => neu[i][1] - pos[i][1] * fu;
  let a = 0.4, b = 2;
  for (let k = 0; k < 22; k++) {
    const l = (a + b) / 2;
    bein(2, l, hiD);
    stelle();
    if (sohle(GDR.toBL) > sohle(GDR.toFL)) a = l; else b = l;
  }
  const runter = sohle(GDR.toFL);
  for (let i = 1; i < n; i++) neu[i][1] -= runter;
  // eigene Schwinge (Greife, M.fl): Gelenke vom Schultergelenk aus neu gesetzt, F je Finger [Mitte, Spitze]
  const fe = M.fl ? ((o) => { const S0 = o(M.fl.S), E0 = o(M.fl.E), W0 = o(M.fl.W); return { S: S0, E: E0, W: W0, daumen: bsAdd3(W0, M.fl.daumen || [0.1, 0.1, 0.2]), F: M.fl.F.map((q) => q.map((p) => bsAdd3(W0, p))) }; })(((s) => (p) => bsAdd3(s, p))(neu[GDR.arm[0]].slice())) : null;
  if (fe) for (let s = 0; s < 2; s++) {
    const sp = (p) => [s ? -p[0] : p[0], p[1], p[2]];
    neu[GDR.arm[s]] = sp(fe.S); neu[GDR.unter[s]] = sp(fe.E); neu[GDR.hand[s]] = sp(fe.W);
    for (let i = 0; i < 4; i++) { neu[GDR.f[s][i]] = sp(fe.W); neu[GDR.g[s][i]] = sp(fe.F[i][0]); }
  }
  const punkt = (i, p) => { const o = i * 9, d = zu(pos[i], p); return [0, 1, 2].map((c) => neu[i][c] + S[o + c * 3] * d[0] + S[o + c * 3 + 1] * d[1] + S[o + c * 3 + 2] * d[2]); };
  // Ecken und Normalen eines Netzes nachziehen
  const netze = {};
  const zieh = (q, i, v) => {
    const P = q.pos, N = q.nor;
    const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], nx = N[i * 3], ny = N[i * 3 + 1], nz = N[i * 3 + 2];
    v.fill(0);
    let sum = 0;
    for (let k = 0; k < 4; k++) {
      const w = q.sw[i * 4 + k];
      if (w <= 0) continue;
      const j = q.si[i * 4 + k], o = j * 9, p = pos[j], t = neu[j], dx = x - p[0], dy = y - p[1], dz = z - p[2];
      sum += w;
      for (let c = 0; c < 3; c++) {
        v[c] += w * (t[c] + S[o + c * 3] * dx + S[o + c * 3 + 1] * dy + S[o + c * 3 + 2] * dz);
        v[c + 3] += w * (I[o + c * 3] * nx + I[o + c * 3 + 1] * ny + I[o + c * 3 + 2] * nz);
      }
    }
    if (sum > 0) { v[0] /= sum; v[1] /= sum; v[2] /= sum; }
    const l = Math.hypot(v[3], v[4], v[5]) || 1;
    v[3] /= l; v[4] /= l; v[5] /= l;
  };
  const netz = (name) => {
    if (netze[name]) return netze[name];
    const q = gdrNetz3(name), P = new Float32Array(q.n * 3), N = new Float32Array(q.n * 3), v = new Float64Array(6);
    for (let i = 0; i < q.n; i++) {
      zieh(q, i, v);
      for (let c = 0; c < 3; c++) { P[i * 3 + c] = v[c]; N[i * 3 + c] = v[c + 3]; }
    }
    return (netze[name] = Object.assign({}, q, { pos: P, nor: N }));
  };
  // Aufhängepunkte aus der Blender-Datei
  const KO = GDR.head, g = { neigung: g0.neigung, fl: { S: neu[GDR.arm[0]], E: neu[GDR.unter[0]], W: neu[GDR.hand[0]], daumen: fe ? fe.daumen : punkt(GDR.hand[0], F.daumen) } };
  for (let i = 0; i < 4; i++) g.fl['F' + (i + 1)] = [neu[GDR.g[0][i]], fe ? fe.F[i][1] : punkt(GDR.g[0][i], F['F' + (i + 1)][1])];
  GDR.hals.forEach((i, k) => { g['hals' + (k + 1)] = neu[i]; });
  GDR.t.forEach((i, k) => { g['rute' + (k + 1)] = neu[i]; });
  Object.assign(g, {
    kopf: neu[KO], kiefer: neu[GDR.jaw], auge: neu[GDR.lidL], maul: punkt(KO, g0.maul), nuester: punkt(KO, g0.nuester), horn: g0.horn.map((p) => punkt(KO, p)), rutenende: punkt(GDR.t[5], g0.rutenende),
    schulter: neu[GDR.upFL], ellbogen: neu[GDR.loFL], handgelenk: neu[GDR.pwFL], ballenV: neu[GDR.toFL], zeheV: punkt(GDR.toFL, g0.zeheV),
    huefte: neu[GDR.upBL], knie: neu[GDR.loBL], sprunggelenk: neu[GDR.pwBL], ballenH: neu[GDR.toBL], zeheH: punkt(GDR.toBL, g0.zeheH)
  });
  // Rückenlinie: jeder Punkt folgt der nächsten Ecke des Netzes
  const qf = gdrNetz3('grossdrache_fern'), v6 = new Float64Array(6);
  g.ruecken = g0.ruecken.map(([x, y, z, r]) => {
    let best = 0, bd = 1e9;
    for (let i = 0; i < qf.n; i++) {
      const dx = qf.pos[i * 3] - x, dy = qf.pos[i * 3 + 1] - y, dz = qf.pos[i * 3 + 2] - z, d = dx * dx + dy * dy + dz * dz;
      if (d < bd) { bd = d; best = i; }
    }
    const t = { pos: [x, y, z], nor: [0, 1, 0], sw: qf.sw.subarray(best * 4, best * 4 + 4), si: qf.si.subarray(best * 4, best * 4 + 4) };
    zieh(t, 0, v6);
    return [v6[0], v6[1], v6[2], r * m2(1, ru[2], 0.5)];
  });
  const o4 = KO * 9, KM = new THREE.Matrix4().set(S[o4], S[o4 + 1], S[o4 + 2], 0, S[o4 + 3], S[o4 + 4], S[o4 + 5], 0, S[o4 + 6], S[o4 + 7], S[o4 + 8], 0, 0, 0, 0, 1);
  KM.premultiply(new THREE.Matrix4().makeTranslation(neu[KO][0], neu[KO][1], neu[KO][2])).multiply(new THREE.Matrix4().makeTranslation(-pos[KO][0], -pos[KO][1], -pos[KO][2])).multiply(gdrKopfM3());
  W = {
    id, g, KM, netz, falten: M.falten, fuss: fu, rig: () => rig0.map((r, i) => ({ pos: neu[i].slice(), parent: r.parent })), spitze: new THREE.Vector3(...g.rutenende), pt: punkt,
    lang: (neu[GDR.upFL][1] - neu[GDR.toFL][1]) / (pos[GDR.upFL][1] - pos[GDR.toFL][1]), kopf: kd, hoehe: punkt(KO, [0, 2.95, 2.05])[1]
  };
  GDR_WUCHS3.set(id, W);
  return W;
}

// Hörner je Boss: Bahnen in Kopf-Koordinaten (x > 0, wird gespiegelt): [Punkte, Dicken]
const GDR_HORN3 = {
  // Krone: großes Paar im Schwung nach hinten oben, darunter und dahinter kleinere
  krone: [
    [[[0.115, 0.2, -0.06], [0.2, 0.33, -0.24], [0.27, 0.42, -0.52], [0.31, 0.56, -0.82]], [0.078, 0.066, 0.042, 0.008]],
    [[[0.17, 0.12, -0.1], [0.28, 0.17, -0.28], [0.36, 0.18, -0.48], [0.4, 0.26, -0.64]], [0.05, 0.042, 0.026, 0.006]],
    [[[0.16, 0.03, -0.12], [0.25, 0.02, -0.26], [0.32, 0.0, -0.4]], [0.034, 0.026, 0.005]]
  ],
  // Aelvyr: weit nach hinten geschwungen, Spitze wieder aufgebogen
  schwung: [
    [[[0.115, 0.2, -0.06], [0.21, 0.31, -0.3], [0.3, 0.36, -0.6], [0.37, 0.34, -0.9], [0.4, 0.45, -1.14]], [0.08, 0.07, 0.05, 0.03, 0.007]],
    [[[0.17, 0.1, -0.1], [0.3, 0.1, -0.3], [0.38, 0.08, -0.5], [0.41, 0.15, -0.66]], [0.048, 0.04, 0.024, 0.006]]
  ],
  // Widder: eng gerollt neben dem Schädel
  widder: [
    [[[0.12, 0.2, -0.04], [0.26, 0.3, -0.2], [0.38, 0.22, -0.4], [0.42, 0.0, -0.42], [0.38, -0.12, -0.22], [0.36, -0.06, -0.02], [0.4, 0.04, 0.08]], [0.095, 0.092, 0.08, 0.064, 0.046, 0.026, 0.006]],
    [[[0.1, 0.22, 0.02], [0.14, 0.32, -0.06], [0.17, 0.38, -0.18]], [0.036, 0.026, 0.005]]
  ],
  // Stier: seitlich hinaus und nach vorn oben
  stier: [
    [[[0.13, 0.17, -0.06], [0.3, 0.24, -0.12], [0.44, 0.26, 0.04], [0.47, 0.34, 0.28]], [0.085, 0.072, 0.048, 0.008]],
    [[[0.17, 0.07, -0.12], [0.28, 0.06, -0.28], [0.36, 0.1, -0.42]], [0.042, 0.03, 0.005]]
  ],
  // kurze Stummel (Brutmutter, Greifenfürst)
  stummel: [
    [[[0.11, 0.2, -0.05], [0.16, 0.29, -0.16], [0.19, 0.34, -0.32]], [0.058, 0.042, 0.007]],
    [[[0.17, 0.11, -0.1], [0.24, 0.14, -0.22], [0.28, 0.16, -0.34]], [0.04, 0.028, 0.005]]
  ],
  // schlanker, langer Schwung eng am Nacken (Sturmdrache)
  sturm: [
    [[[0.11, 0.2, -0.06], [0.17, 0.36, -0.26], [0.19, 0.44, -0.56], [0.18, 0.42, -0.86], [0.16, 0.34, -1.12]], [0.064, 0.056, 0.04, 0.024, 0.006]],
    [[[0.17, 0.12, -0.1], [0.27, 0.2, -0.26], [0.33, 0.3, -0.4]], [0.042, 0.03, 0.005]],
    [[[0.15, 0.0, -0.14], [0.24, -0.04, -0.3], [0.3, -0.03, -0.46]], [0.032, 0.022, 0.004]]
  ]
};

// Augapfel: Pol nach +x; von innen nach außen helle Mitte, Iris, dunkler Ring, dunkler Augapfel
const GDR_AUGE_R = 0.36;
function gdrAuge3(V, fern) {
  const g = new THREE.SphereGeometry(1, fern ? 8 : 16, fern ? 6 : 14);
  g.rotateZ(-Math.PI / 2);
  const P = g.attributes.position, n = P.count, col = new Float32Array(n * 3);
  const iris = new THREE.Color(V.eye), hell = iris.clone().lerp(new THREE.Color('#ffffff'), 0.45), rand = iris.clone().multiplyScalar(0.3), weiss = new THREE.Color(V.eyeW || '#2a1c22');
  const c = new THREE.Color();
  for (let i = 0; i < n; i++) {
    const a = Math.acos(Math.max(-1, Math.min(1, P.getX(i))));
    c.copy(hell).lerp(iris, hautStufe3(0.1, 0.5, a)).lerp(rand, hautStufe3(0.62, 0.86, a)).lerp(weiss, hautStufe3(0.95, 1.1, a));
    col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return g;
}
// Oberlid: halbe Kugelschale, in Ruhe (Lidknochen ohne Drehung) steht die Kante knapp über der Pupille
const gdrLid3 = (fern) => geo3('gdr:lid' + (fern ? 'f' : ''), () => new THREE.SphereGeometry(1, fern ? 8 : 14, fern ? 3 : 6, 0, Math.PI * 2, 0, Math.PI / 2));
const GDR_KRISTALL3 = () => geo3('gd:kristall', () => {
  // gewachsener Kristall: sechskantige Säule mit schräger Spitze, unten schmaler
  const pts = [[0.5, 0], [0.8, 0.45], [0.62, 0.74], [0, 1]];
  const g = new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), 6);
  const P = g.attributes.position;
  for (let i = 0; i < P.count; i++) if (P.getY(i) > 0.99) P.setX(i, 0.22);
  const u = g.toNonIndexed();
  u.computeVertexNormals();
  return u;
});
// Kristallbüschel: ein großer, zwei schräge kleine, innen glühend
function gdrKristall3(A, C, p, d, len, r, bone, dreh = 0) {
  const n = GEO3_LOD < 1 ? 1 : r > 0.05 ? 3 : 2;
  for (let k = 0; k < n; k++) {
    const a = dreh + k * 2.4, s = k ? 0.55 - k * 0.08 : 1, nb = k ? 0.5 : 0;
    const dd = [d[0] + Math.cos(a) * nb, d[1], d[2] + Math.sin(a) * nb];
    pointAt3(A, GDR_KRISTALL3(), k ? C.kristallT : C.kristall, [p[0] + Math.cos(a) * nb * r * 1.3, p[1], p[2] + Math.sin(a) * nb * r * 1.3], dd, { bone, s: [r * s, len * s, r * s], mat: 'glow', noShadow: true });
  }
}

// Modell eines Boss-Drachen: V = Farben und Zutaten (siehe GDR_BOSS3)
function grossdrache3(b, id, V) {
  const fern = GEO3_LOD < 1;
  const A = adder(b, null);
  const W = gdrWuchs3(V.wuchs), g = W.g;
  const q = W.netz(fern ? 'grossdrache_fern' : 'grossdrache');
  const f = gdrFarben3(q, V);
  A(gdrTeil3(q, q.leib, f), null, { ao: 0, noShadow: true });
  if (V.fluegel !== false) A(gdrTeil3(V.torn ? gdrRisse3(q, g.fl) : q, q.haut, f), null, { ao: 0, mat: 'face' });
  if (!fern) {
    const s = W.netz('grossdrache_schatten');
    A(gdrForm3(s, Array.from(s.idx), null), '#000000', { mat: 'shadow', ao: 0 });
  } else (b.lists.shadow = b.lists.shadow || []);
  const rig = W.rig();
  const KM = W.KM;
  const K = adder(b, KM);
  const HB = GDR.head;
  // --- Augen: gewölbter Augapfel mit heller Iris, dunklem Rand und Schlitzpupille, tief unter dem Brauenwulst; darüber
  // ein echtes Lid in Hautfarbe (Knochen lidL/lidR), das sich zum Blinzeln schließt ---
  const inv = KM.clone().invert();
  const au = new THREE.Vector3(...g.auge).applyMatrix4(inv);
  const ak = V.augeK || 1;
  for (const sx of [1, -1]) {
    const p = [sx * (au.x - 0.017 + 0.012 * (1 - ak)), au.y, au.z], r = [0, -sx * GDR_AUGE_R, 0];
    K(gdrAuge3(V, fern), null, { eye: 1, bone: HB, p, s: [0.044 * sx * ak, 0.046 * ak, 0.052 * ak], r, mat: 'glow', noShadow: true });
    if (!fern) {
      K(ball(10), V.eyeD || '#120608', { eye: 1, bone: HB, p, s: [0.0455 * ak, 0.032 * ak, 0.0085 * ak * (V.pupille || 1)], r, mat: 'glow', noShadow: true });
      // feuchter Lichtpunkt
      K(ball(6), '#ffffff', { bone: HB, p: [p[0] + sx * 0.04 * ak, p[1] + 0.018 * ak, p[2] + 0.026 * ak], s: 0.0065 * ak, mat: 'glow', noShadow: true });
    }
    K(gdrLid3(fern), V.hide, { bone: sx > 0 ? GDR.lidL : GDR.lidR, p, s: [0.049 * ak, 0.051 * ak, 0.058 * ak], r, top: V.hideTop, topK: 0.4, noShadow: true, ao: 0 });
  }
  // --- Rachen glüht tief hinten (nur Bosse mit Glut, Kristall oder Eis im Leib) ---
  if (V.lava) K(ball(8), V.lava, { bone: HB, p: [0, -0.06, 0.12], s: [0.075, 0.035, 0.1], mat: 'glow', noShadow: true });
  // --- Hörner ---
  const H = Array.isArray(V.horns) ? V.horns : GDR_HORN3[V.horns || 'krone'];
  const hl = V.hornK || 1;
  const spitzen = [];
  for (const sx of [1, -1]) {
    H.forEach(([pts, rad], hi) => {
      const p0 = pts[0];
      const P = pts.map((p) => [sx * (p0[0] + (p[0] - p0[0]) * hl), p0[1] + (p[1] - p0[1]) * hl, p0[2] + (p[2] - p0[2]) * hl]);
      const n = fern ? 10 : hi ? 14 : 26, m = fern ? 6 : hi ? 8 : 11;
      const hg = tubeProfile3(P, rad, n, m);
      const cg = gdrHornFarbe3(hg, n, m, V, hi === 0);
      K(cg, null, { bone: HB, shine: 0.6, noShadow: hi > 0, ao: 0.1 });
      if (hi === 0) spitzen.push(P[P.length - 1]);
    });
  }
  if (V.spitzen) for (const p of spitzen) pointAt3(K, GDR_KRISTALL3(), V.kristall, [p[0], p[1] - 0.05, p[2] + 0.03], [Math.sign(p[0]) * 0.1, 0.6, -0.8], { bone: HB, s: [0.05, 0.24, 0.05], mat: 'glow', noShadow: true });
  // --- Rücken: je Boss eigene Zutaten über den Zacken aus dem Modell ---
  const kn = gdrRueckenKnochen3(rig);
  const rk = g.ruecken;
  if (V.spines === 'crystal') {
    // Kristalle zwischen den Zacken: vorn am Widerrist groß, zum Schwanz hin klein
    for (let i = 2; i < rk.length - 4; i += fern ? 4 : 2) {
      const [x, y, z, r] = rk[i];
      const u = i / rk.length, gr = 0.6 + 0.75 * Math.exp(-Math.pow((u - 0.32) / 0.2, 2)) - 0.25 * u;
      gdrKristall3(A, V, [x + (i % 4 ? 0.035 : -0.035), y - 0.02, z], [(i % 4 ? 0.3 : -0.3), 1, -0.55], 0.34 * gr, 0.062 * gr, kn(z, y), i);
      void r;
    }
  } else if (V.plates) {
    // Basaltplatten statt Zacken: zwei versetzte Reihen
    const n = fern ? 8 : 15;
    for (let i = 0; i < n; i++) {
      const j = Math.round(3 + (i / (n - 1)) * (rk.length - 14));
      const [, y, z] = rk[j], u = i / (n - 1), gr = 0.55 + 0.7 * Math.exp(-Math.pow((u - 0.42) / 0.3, 2));
      const sx = i % 2 ? 1 : -1;
      A(bsBlade3('gd-basalt', [[-0.16, -0.06], [0.13, -0.08], [0.16, 0.08], [0.02, 0.34], [-0.14, 0.22]], 0.05, 0.016), i % 3 ? V.armor : V.armorTop, { bone: kn(z, y), p: [sx * 0.05, y - 0.03, z], r: [0, Math.PI, sx * 0.2], s: [1, gr, gr], top: V.armorTop, topK: 0.5, shine: 0.45 });
    }
  }
  if (V.eggs) {
    // Brutmutter: Nest aus Schuppen auf der Kruppe, darin glühende Eier
    for (const [x, y, z, sc] of [[0.1, 1.6, -0.62, 0.13], [-0.12, 1.6, -0.55, 0.125], [0.01, 1.64, -0.8, 0.14], [0.17, 1.55, -0.86, 0.11], [-0.15, 1.55, -0.92, 0.115]]) {
      A(ball(fern ? 8 : 14), V.egg, { bone: GDR.body, p: [x, y, z], s: [sc * 0.8, sc, sc * 0.8], r: [0.35, 0, -x * 2.4], top: V.eggTop, topK: 0.6, shine: 0.55 });
      if (!fern) A(torus3(sc * 0.72, 0.008, Math.PI * 2, 4, 14), V.lava, { bone: GDR.body, p: [x, y + sc * 0.15, z], r: [1.2, 0.3, 0], mat: 'glow', noShadow: true });
    }
  }
  // --- Schwanzende ---
  const te = g.rutenende, T6 = GDR.t[5];
  if (V.tailEnd === 'crystal') {
    for (let k = 0; k < (fern ? 3 : 6); k++) {
      const a = (k / 6) * Math.PI * 2 + 0.4;
      pointAt3(A, GDR_KRISTALL3(), k % 2 ? V.kristallT : V.kristall, [te[0] + Math.cos(a) * 0.02, te[1] + Math.sin(a) * 0.02, te[2] + 0.12 + (k % 3) * 0.06], [Math.cos(a) * 0.55, Math.sin(a) * 0.55 + 0.1, -1], { bone: T6, s: [0.052, 0.4 - (k % 3) * 0.09, 0.052], mat: 'glow', noShadow: true });
    }
  } else if (V.tailEnd !== 'glatt') {
    // Dornenkeule: vier gebogene Dornen, kreuzweise
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * Math.PI * 2 + 0.6, c = Math.cos(a), s = Math.sin(a), z = te[2] + 0.1 + (k % 2) * 0.14;
      const P = [[c * 0.01, te[1] + s * 0.01, z], [c * 0.13, te[1] + s * 0.13, z - 0.08], [c * 0.2, te[1] + s * 0.2, z - 0.26]];
      A(gdrHornFarbe3(tubeProfile3(P, [0.04, 0.03, 0.004], fern ? 5 : 9, fern ? 5 : 7), fern ? 5 : 9, fern ? 5 : 7, V, false), null, { bone: T6, shine: 0.6, noShadow: true, ao: 0.1 });
    }
  }
  const J = {
    body: rig[1].pos, chest: rig[2].pos, neck: g.hals1, head: g.kopf, jaw: g.kiefer, tail: [g.rute1, g.rute3, g.rute5],
    fl: [g.schulter, g.ellbogen, g.handgelenk, g.ballenV], bl: [g.huefte, g.knie, g.sprunggelenk, g.ballenH], ear: g.auge, wing: g.fl.S, wing2: g.fl.W, gd: true
  };
  const res = bsRes3(id, rig, J, W.hoehe, V.worldH || W.hoehe);
  res.gd = true;
  res.gdrW = W;
  res.gdrV = V;
  res.hautArt = V.hautArt || 'schuppen';
  res.litMat = () => hautMat3({ art: V.hautArt, mass: V.hautMass, kraft: V.hautKraft, dunkel: V.hautDunkel, glanz: V.hautGlanz, glut: V.glutF || V.lava, durch: V.durch });
  return res;
}
// Horn: Farbe längs (Ansatz dunkel, Spitze hell) und Ringe wie bei echtem Horn
function gdrHornFarbe3(g0, seg, rad, V, ringe) {
  const g = g0.clone();
  g.userData = {};
  const P = g.attributes.position, N = g.attributes.normal, n = P.count;
  const sg = P.count / (lodSeg3(rad, 4) + 1) - 1;
  const col = new Float32Array(n * 3);
  const a = new THREE.Color(V.horn), t = new THREE.Color(V.hornTip), d = a.clone().multiplyScalar(0.62);
  const c = new THREE.Color();
  for (let i = 0; i < n; i++) {
    const u = Math.floor(i / (n / (sg + 1))) / sg;
    const ring = ringe ? 0.5 + 0.5 * Math.sin(u * 46 + 2 * u * u * 10) : 0.7;
    c.copy(d).lerp(a, Math.min(1, u * 3)).lerp(t, u * u * 0.9).multiplyScalar(0.84 + 0.22 * ring);
    // Ringe auch als feine Wellen in der Fläche
    if (ringe) {
      const w = 0.006 * (ring - 0.5) * (1 - u);
      P.setXYZ(i, P.getX(i) + N.getX(i) * w, P.getY(i) + N.getY(i) * w, P.getZ(i) + N.getZ(i) * w);
    }
    col[i * 3] = Math.min(1, c.r);
    col[i * 3 + 1] = Math.min(1, c.g);
    col[i * 3 + 2] = Math.min(1, c.b);
  }
  // Spitze: Normalen nach vorn legen, sonst bleibt der Umriss dort ein offenes Röhrchen
  const m = n / (sg + 1);
  const t0 = [0, 1, 2].map((c) => { let a = 0, b = 0; for (let k = 0; k < m; k++) { a += P.array[(n - m + k) * 3 + c]; b += P.array[(n - 2 * m + k) * 3 + c]; } return (a - b) / m; });
  const tl = Math.hypot(...t0) || 1;
  for (let k = 0; k < m; k++) {
    for (const [ab, w] of [[n - m + k, 6], [n - 2 * m + k, 0.45]]) {
      const x = N.getX(ab) + (t0[0] / tl) * w, y = N.getY(ab) + (t0[1] / tl) * w, z = N.getZ(ab) + (t0[2] / tl) * w, l = Math.hypot(x, y, z) || 1;
      N.setXYZ(ab, x / l, y / l, z / l);
    }
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return g;
}
// Knochen unter einer Stelle der Rückenlinie
function gdrRueckenKnochen3(rig) {
  const K = [GDR.t[5], GDR.t[4], GDR.t[3], GDR.t[2], GDR.t[1], GDR.t[0], GDR.body, GDR.lende, GDR.chest, GDR.hals[0], GDR.hals[1], GDR.hals[2], GDR.hals[3], GDR.hals[4], GDR.head];
  return (z, y) => {
    let best = GDR.chest, bd = 1e9;
    for (let i = 0; i < K.length - 1; i++) {
      const p = rig[K[i]].pos, e = rig[K[i + 1]].pos;
      // Glied reicht vom Gelenk zum nächsten (Schwanz: rückwärts gezählt)
      const mz = i < 6 ? (p[2] + (i ? rig[K[i - 1]].pos[2] : p[2] - 0.5)) / 2 : (p[2] + e[2]) / 2;
      const my = i < 6 ? (p[1] + (i ? rig[K[i - 1]].pos[1] : p[1])) / 2 : (p[1] + e[1]) / 2;
      const d = (z - mz) * (z - mz) + (i >= 9 ? 0.6 * (y - my - 0.2) * (y - my - 0.2) : 0);
      if (d < bd) { bd = d; best = K[i]; }
    }
    return best;
  };
}
// Punkte für Effekte (Maul, Kern, Rücken, Schwanzspitze, Pranke)
const GDR_PTS3 = {
  mouth: [GDR.jaw, [0, 2.2, 2.86]], emit: [GDR.head, [0, 2.26, 3.0]], core: [GDR.chest, [0, 1.15, 0.8]], back: [GDR.chest, [0, 1.75, 0.1]],
  sky: [GDR.head, [0, 3.0, 2.0]], weapon: [GDR.pwFL, [0.57, 0.1, 0.95]], tail: [GDR.t[5], [0, 0.52, -4.35]]
};
const GDR_PTDEF3 = { pts: GDR_PTS3 };

// --- Farben und Zutaten je Boss ---------------------------------------------------------------------------------
// horns: krone, schwung, widder, stier, stummel, sturm; spines 'crystal', plates (Basaltplatten), eggs, tailEnd
// 'crystal' oder 'glatt'; glut 0–1 (Glut in den Fugen der Schuppen), glutF (ihre Farbe), ader 0–1 (Adern der Flughaut),
// durch (Farbe des Lichts, das durch die Flughaut scheint), muster (Stärke der Flecken)
const GDR_AELVYR3 = {
  hide: '#1f2459', hideTop: '#3b4488', scaleD: '#0e0e30', belly: '#6e66ac', bellyTop: '#b4aae4', armor: '#1c1846', armorTop: '#4a4288',
  horn: '#3a3460', hornTip: '#b8aee4', claw: '#e0d8f2', tooth: '#f0eaf8', maul: '#341a5c', zunge: '#8a66c8',
  mem: '#261c58', memB: '#352a76', memEdge: '#7a68dc', wingBone: '#1a1f4e', wingTop: '#373f80',
  eye: '#7ff0ff', eyeD: '#0c1030', lava: '#8fdcff', kristall: '#7fd4ff', kristallT: '#c4a4ff',
  glut: 0.85, glutF: '#58c4ff', ader: 0.55, durch: '#a894ff', horns: 'schwung', spitzen: true, spines: 'crystal', tailEnd: 'crystal', worldH: 7
};
// Ignar, der Weltenbrand: schwarzrot, Lava zwischen den Schuppen, Hörnerkrone, Dornenkeule
const GDR_IGNAR3 = {
  hide: '#421414', hideTop: '#742c20', scaleD: '#160707', belly: '#7e4026', bellyTop: '#c07c48', armor: '#2c181a', armorTop: '#684444',
  horn: '#4a302a', hornTip: '#d4a070', claw: '#e4d4bc', tooth: '#f6ead2', maul: '#4a1008', zunge: '#b84a34',
  mem: '#581410', memB: '#722216', memEdge: '#d0501c', wingBone: '#361010', wingTop: '#62281e',
  eye: '#ffd23a', lava: '#ff6a1a', glut: 1, glutF: '#ff5a14', ader: 0.45, durch: '#ff9a5a', horns: 'krone', hornK: 1.1, worldH: 8.6
};
// Vulkhar: grauer Basalt mit Glutrissen, Platten statt Zacken, Stierhörner, zerschlissene Flügel
const GDR_VULKHAR3 = {
  hide: '#5e5752', hideTop: '#978c82', scaleD: '#2e2826', belly: '#86705c', bellyTop: '#bca68c', armor: '#3a3431', armorTop: '#7c736a',
  horn: '#463e38', hornTip: '#b4a08a', claw: '#d0c4b0', tooth: '#e8e0cc', maul: '#40140c', zunge: '#a04a34',
  mem: '#584a44', memB: '#6a5850', memEdge: '#9c6a4a', wingBone: '#443c38', wingTop: '#746a62',
  eye: '#ff8a2a', lava: '#ff5a2a', glut: 1, glutF: '#ff5a1e', ader: 0.35, durch: '#ffa070', horns: 'stier', plates: true, torn: true, hautArt: 'fels', hautMass: 0.95, worldH: 5.4
};
// Urdrache Vharak: uralt, violett, Widderhörner aus altem Elfenbein
const GDR_URDRACHE3 = {
  hide: '#5c3864', hideTop: '#9a6aa0', scaleD: '#2c1632', belly: '#9c5c52', bellyTop: '#d89c7c', armor: '#3a2240', armorTop: '#7a5882',
  horn: '#d4c4a6', hornTip: '#8a6a4c', claw: '#e4d8c4', tooth: '#f4ecdc', maul: '#3c0e1c', zunge: '#a0485a',
  mem: '#6a304c', memB: '#844060', memEdge: '#c4584a', wingBone: '#4a2a50', wingTop: '#825688',
  eye: '#ffa23a', lava: '#ff6a3a', glut: 0.55, glutF: '#ff7a3a', ader: 0.4, durch: '#ff9a90', horns: 'widder', muster: 1.25, worldH: 5.6
};
// Brutmutter Ishra: Kupfer und Sand, kurze Hörner, Nest mit Eiern auf der Kruppe
const GDR_ISHRA3 = {
  hide: '#b0562a', hideTop: '#e2924e', scaleD: '#6a2c12', belly: '#e2b476', bellyTop: '#f8dca8', armor: '#743618', armorTop: '#c07444',
  horn: '#543020', hornTip: '#dca464', claw: '#e8d8c0', tooth: '#f6eedc', maul: '#5a1a10', zunge: '#c8604a',
  mem: '#b45026', memB: '#cc6a34', memEdge: '#ffc468', wingBone: '#96441e', wingTop: '#cc6e3a', egg: '#e8d0a8', eggTop: '#fff0d8',
  eye: '#ffe04a', lava: '#ffb04a', glut: 0.3, glutF: '#ffa03a', ader: 0.2, durch: '#ffd090', horns: 'stummel', eggs: true, tailEnd: 'glatt', muster: 1.4, worldH: 4.4
};
// Rußdrache Vorr: rußschwarz mit glimmenden Fugen, lange Krone, zerschlissene Flügel
const GDR_VORR3 = {
  hide: '#3a3534', hideTop: '#6a615e', scaleD: '#1a1717', belly: '#6e4632', bellyTop: '#a66e4a', armor: '#262222', armorTop: '#565050',
  horn: '#453c35', hornTip: '#9a8a76', claw: '#c8bca8', tooth: '#e4dccb', maul: '#38100a', zunge: '#94402e',
  mem: '#3a3231', memB: '#4a3e3b', memEdge: '#7e4832', wingBone: '#2c2827', wingTop: '#544c4a',
  eye: '#ff5a24', lava: '#ff6a3a', glut: 0.75, glutF: '#ff5220', ader: 0.4, durch: '#ff8a5a', horns: 'krone', hornK: 1.2, torn: true, worldH: 4.8
};
// Brakkar Glasschwinge: eisblaues Glas, Kristallzacken, helle Schwingen
const GDR_BRAKKAR3 = {
  hide: '#8fa4ee', hideTop: '#d2deff', scaleD: '#6678cc', belly: '#dde5ff', bellyTop: '#ffffff', armor: '#9cb4f4', armorTop: '#e4ecff',
  horn: '#9fb8f8', hornTip: '#ffffff', claw: '#e8f0ff', tooth: '#ffffff', maul: '#4a5cb0', zunge: '#a8b8f8',
  mem: '#a6b8f2', memB: '#94a6ea', memEdge: '#eef3ff', wingBone: '#8094e2', wingTop: '#ccd8ff',
  eye: '#ffffff', eyeD: '#24348c', eyeW: '#5a6cc0', lava: '#e0f0ff', kristall: '#bfe4ff', kristallT: '#e6d6ff',
  glut: 0.3, glutF: '#d8f0ff', ader: 0.35, durch: '#ffffff', horns: 'krone', spitzen: true, spines: 'crystal', tailEnd: 'crystal', hautGlanz: 0.55, worldH: 4.6
};
// Vindrakor, der Sturmdrache: sturmblau, weißer Bauch, lange helle Hörner, Blitzkristalle
const GDR_VINDRAKOR3 = {
  hide: '#5a7cb2', hideTop: '#aac8f0', scaleD: '#2e4a78', belly: '#dce8f8', bellyTop: '#ffffff', armor: '#7e9ed0', armorTop: '#e0ecff',
  horn: '#d4deee', hornTip: '#ffffff', claw: '#e8eef8', tooth: '#ffffff', maul: '#2c4078', zunge: '#8ea8e0',
  mem: '#7a9ccf', memB: '#6888bc', memEdge: '#e8f2ff', wingBone: '#486a9e', wingTop: '#9cbce8',
  eye: '#e8f8ff', eyeD: '#1a2c5c', eyeW: '#3a5488', lava: '#bfe4ff', kristall: '#cfeaff', kristallT: '#ffffff',
  glut: 0.4, glutF: '#bfe4ff', ader: 0.4, durch: '#f0f8ff', horns: 'sturm', spines: 'crystal', tailEnd: 'crystal', worldH: 7.6
};
