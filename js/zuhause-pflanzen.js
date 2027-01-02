'use strict';

// Zuhause Teil 12 (seit 16.54): die Pflanzen in den Beeten – 3D und 2D
//
// Vorher standen in jedem Beet drei kleine Pflanzen in vier Ständen. Jetzt füllt jede Saat ihr Beet (vier bis acht
// Pflanzen in ein oder zwei Reihen), wächst in sechs Ständen und zeigt am Ende große, klare Früchte:
//   0 Samen in der Erde · 1 Keimlinge · 2 junge Pflanzen · 3 Blüte · 4 unreife Früchte · 5 reif
// Dazwischen wachsen die Pflanzen stufenlos weiter (zhPflanze3). In 3D wiegen sie sich im Wind, weichen aus, wenn man
// vorbeigeht, und an blühenden Beeten flattert ein Falter. Über reifen Beeten steigt ab und zu ein Funke auf.
//
// Aufbau: zpStand (feiner Stand aus dem Wachstum) · ZPFL (Plätze je Saat) · Formen in 3D (Blatt, Frucht, Blüte …) ·
// ZPFL[…].bau je Saat · Erde als eigene Figur (nass, trocken) · Bewegung · 2D-Bilder · Funken.

// --- Stände -----------------------------------------------------------------------------------------------------------
const ZPS = { grenzen: [0.07, 0.24, 0.5, 0.76], hoehe: [0, 0.2, 0.54, 0.8, 0.95, 1] };
function zpStand(S) {
  if (S.reif) return 5;
  const k = S.k || 0;
  for (let i = 0; i < ZPS.grenzen.length; i++) if (k < ZPS.grenzen[i]) return i;
  return 4;
}
// Wie weit ist das Beet innerhalb seines Stands (0–1)?
function zpAnteil(S, st) {
  if (st >= 5) return 1;
  const a = st ? ZPS.grenzen[st - 1] : 0;
  const b = st < 4 ? ZPS.grenzen[st] : 1;
  return Math.max(0, Math.min(1, ((S.k || 0) - a) / (b - a)));
}

// --- Plätze: n Pflanzen, reihen 1 oder 2 (versetzt), z = Mitte der Reihen (Kacheln, + nach Süden), g = Größe, h = Höhe reif
const ZPFL = {
  kraeuter: { n: 5, reihen: 1, z: 0.02, g: 1.26, h: 0.62, falter: ['#8fb8ff', '#5a86e0'] },
  moehren: { n: 8, reihen: 2, z: 0, g: 1.05, h: 0.46, falter: ['#fff2c0', '#f0c860'] },
  zwiebeln: { n: 7, reihen: 2, z: 0, g: 1.04, h: 0.55, falter: ['#ffffff', '#c8d8f0'] },
  kartoffeln: { n: 5, reihen: 1, z: -0.05, g: 1.2, h: 0.5, falter: ['#ffd070', '#e09030'] },
  beeren: { n: 4, reihen: 1, z: -0.02, g: 1.28, h: 0.62, falter: ['#ffb0d0', '#e070a0'] },
  kuerbis: { n: 3, reihen: 1, z: 0.02, g: 1.12, h: 0.5, falter: ['#ffa040', '#c05a20'] },
  erdbeeren: { n: 6, reihen: 2, z: 0, g: 1.2, h: 0.3, falter: ['#ff9ab8', '#e0587a'] },
  tomaten: { n: 4, reihen: 1, z: 0, g: 1.08, h: 0.96, falter: ['#fff0a0', '#e8b830'] },
  mais: { n: 6, reihen: 2, z: 0, g: 1.12, h: 1.62, falter: ['#a0e0ff', '#4a9ad0'] },
  sonnenblumen: { n: 4, reihen: 1, z: -0.02, g: 1.05, h: 1.45, falter: ['#ff9a50', '#d05a20'] }
};
// Fester Zufall je Saat und Platz
function zpZufall(a, b) {
  let h = 2166136261 ^ (a * 374761393 + b * 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
const zpNr = (cid) => Math.max(0, Object.keys(ZPFL).indexOf(cid));
// Plätze der Pflanzen im Beet: { x, z (Kacheln ab der Mitte), s (Größe), r (Drehung) }
// lang (seit 16.66): Plätze im längs gestellten Beet – dieselben, um eine Vierteldrehung weiter; die Pflanzen selbst schauen
// weiter nach vorn
function zpPlaetze(cid, lang) {
  const P = ZPFL[cid];
  if (lang) return P.plaetzeL || (P.plaetzeL = zpPlaetze(cid).map((q) => Object.assign({}, q, { x: q.z, z: -q.x })));
  if (P.plaetze) return P.plaetze;
  const nr = zpNr(cid) + 1;
  const out = [];
  const breit = P.n <= 3 ? 1.72 : P.n === 4 ? 1.98 : 2.14;
  for (let i = 0; i < P.n; i++) {
    const w = (k) => zpZufall(nr * 31 + i, k) - 0.5;
    out.push({
      x: -breit / 2 + (breit * i) / (P.n - 1) + w(1) * 0.07 + 0.03,
      z: P.z + (P.reihen === 2 ? (i % 2 ? -0.145 : 0.145) : 0) + w(2) * 0.05,
      s: P.g * (1 + w(3) * 0.18),
      r: zpZufall(nr * 31 + i, 4) * Math.PI * 2
    });
  }
  P.plaetze = out;
  return out;
}

// --- Formen in 3D -------------------------------------------------------------------------------------------------------
// Eigene Formen mit Eckenfarben (b.add mit Farbe null nimmt sie): ein Blatt mit heller Mittelrippe braucht so 12 statt
// 64 Dreiecke, ein gerippter Kürbis eine Form statt neun Kugeln.
const _zpC = typeof THREE !== 'undefined' ? new THREE.Color() : null;
function zpGeo(key, make) {
  return geo3('zp:' + key, () => {
    const G = { p: [], c: [], n: [], i: [] };
    // Ecke mit Farbe; gibt ihre Nummer zurück
    G.v = (x, y, z, c) => {
      _zpC.set(c);
      G.p.push(x, y, z);
      G.c.push(_zpC.r, _zpC.g, _zpC.b);
      return G.p.length / 3 - 1;
    };
    G.f = (a, b, c) => G.i.push(a, b, c);
    make(G);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(G.p, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(G.c, 3));
    g.setIndex(G.i);
    g.computeVertexNormals();
    // einzelne Normalen von Hand (Blattränder nach außen, damit der Umriss sie umschließt)
    const N = g.attributes.normal;
    for (const [i, x, y, z] of G.n) {
      const l = Math.hypot(x, y, z) || 1;
      N.setXYZ(i, x / l, y / l, z / l);
    }
    return g;
  });
}
// Blattformen: Ringe [Stelle 0–1, halbe Breite 0–1], hang = Durchhang der Spitze, falte = Ränder höher als die Rippe
const ZP_BLATT = {
  oval: { ringe: [[0.22, 0.74], [0.5, 1], [0.78, 0.64]], hang: 0.16, falte: 0.1 },
  lanz: { ringe: [[0.25, 0.85], [0.62, 0.9]], hang: 0.14, falte: 0.06 },
  herz: { ringe: [[0.04, 0.62], [0.3, 1], [0.64, 0.72]], hang: 0.2, falte: 0.1 },
  zack: { ringe: [[0.3, 1], [0.42, 0.6], [0.64, 0.82]], hang: 0.18, falte: 0.08 },
  mais: { ringe: [[0.12, 0.8], [0.34, 1], [0.58, 0.86], [0.8, 0.5]], hang: 0.8, falte: 0.05 }
};
function zpBlattGeo(art, c) {
  return zpGeo('b' + art + c, (G) => {
    const F = ZP_BLATT[art];
    const rippe = lighter(c, 0.24);
    const rand = c;
    const tief = darker(c, 0.32);
    const y = (t) => -F.hang * t * t;
    const n = F.ringe.length;
    // Oberseite: zwei Hälften mit eigener Rippe, damit der Knick zu sehen ist
    for (const s of [-1, 1]) {
      const hell = s < 0 ? lighter(rand, 0.1) : rand;
      const b = G.v(0, 0, 0, tief);
      const R = [];
      const K = [];
      for (const [t, w] of F.ringe) {
        R.push(G.v(0, y(t), t, rippe));
        K.push(G.v(s * w, y(t) + F.falte * w, t, hell));
      }
      const e = G.v(0, y(1), 1, hell);
      const f = s < 0 ? (a, b2, c2) => G.f(a, c2, b2) : G.f;
      f(b, R[0], K[0]);
      for (let i = 0; i + 1 < n; i++) {
        f(R[i], R[i + 1], K[i + 1]);
        f(R[i], K[i + 1], K[i]);
      }
      f(R[n - 1], e, K[n - 1]);
    }
    // Unterseite: eine Fläche, Ränder mit Normalen nach außen
    const b = G.v(0, -0.012, 0, tief);
    G.n.push([b, 0, -0.5, -0.85]);
    const L = [];
    const K = [];
    for (const [t, w] of F.ringe) {
      L.push(G.v(-w, y(t) + F.falte * w - 0.012, t, tief));
      K.push(G.v(w, y(t) + F.falte * w - 0.012, t, tief));
      G.n.push([L[L.length - 1], -0.86, -0.5, 0], [K[K.length - 1], 0.86, -0.5, 0]);
    }
    const e = G.v(0, y(1) - 0.012, 1, tief);
    G.n.push([e, 0, -0.5, 0.85]);
    G.f(b, K[0], L[0]);
    for (let i = 0; i + 1 < n; i++) {
      G.f(L[i], K[i], K[i + 1]);
      G.f(L[i], K[i + 1], L[i + 1]);
    }
    G.f(L[n - 1], K[n - 1], e);
  });
}
// Fiederwedel (Möhren, Kamille): dünner Stiel mit Fiederpaaren, beidseitig
function zpWedelGeo(c, paare = 6) {
  return zpGeo('w' + c + paare, (G) => {
    const y = (t) => -0.3 * t * t;
    const zwei = (a, b, d) => { G.f(a, b, d); };
    for (const seite of [1, -1]) {
      const dy = seite > 0 ? 0 : -0.006;
      const s0 = G.v(-0.022, dy, 0, darker(c, 0.2));
      const s1 = G.v(0.022, dy, 0, darker(c, 0.2));
      const m0 = G.v(-0.014, y(0.5) + dy, 0.5, c);
      const m1 = G.v(0.014, y(0.5) + dy, 0.5, c);
      const e = G.v(0, y(1) + dy, 1, lighter(c, 0.1));
      const f = seite > 0 ? (a, b, d) => zwei(a, d, b) : zwei;
      f(s0, s1, m1); f(s0, m1, m0); f(m0, m1, e);
      for (let k = 0; k < paare; k++) {
        const t = 0.26 + (0.72 * k) / paare;
        const l = 0.27 * (1 - t * 0.62);
        for (const s of [-1, 1]) {
          const a = G.v(0, y(t) + dy, t, darker(c, 0.08));
          const b = G.v(s * l * 0.52, y(t) + 0.03 + dy, t - 0.015, c);
          const d = G.v(s * l, y(t + l * 0.5) + 0.01 + dy, t + l * 0.62, lighter(c, 0.16));
          const g = G.v(s * l * 0.42, y(t) + 0.02 + dy, t + 0.11, lighter(c, 0.06));
          const h = s > 0 ? f : (p, q, r) => f(p, r, q);
          h(a, b, d); h(a, d, g);
        }
      }
    }
  });
}
// Drehkörper mit Rippen und Farben: prof [[Radius, Höhe] …] von unten nach oben, farbe(j, i) je Ring und Seite,
// rippe(i) = Faktor auf den Radius
function zpRundGeo(key, prof, seg, farbe, rippe) {
  return zpGeo('r' + key, (G) => {
    const R = [];
    prof.forEach(([r, y], j) => {
      const ring = [];
      if (r <= 0.0001) {
        const v = G.v(0, y, 0, farbe(j, 0));
        for (let i = 0; i < seg; i++) ring.push(v);
      } else {
        for (let i = 0; i < seg; i++) {
          const a = (i / seg) * Math.PI * 2;
          const k = r * (rippe ? rippe(i, j) : 1);
          ring.push(G.v(Math.cos(a) * k, y, Math.sin(a) * k, farbe(j, i)));
        }
      }
      R.push(ring);
    });
    for (let j = 0; j + 1 < R.length; j++) for (let i = 0; i < seg; i++) {
      const i2 = (i + 1) % seg;
      const a = R[j][i];
      const b = R[j][i2];
      const c = R[j + 1][i2];
      const d = R[j + 1][i];
      if (a !== b) G.f(a, c, b);
      if (c !== d) G.f(a, d, c);
    }
  });
}
// Blüte: n Blätter um eine gewölbte Mitte, Fläche nach oben; schale = Blattspitzen angehoben. Mit kelch die feine
// Fassung (Unterseite, gewölbter Korb, grüner Kelch), sonst die einfache für kleine Blüten
function zpBlueteGeo(n, c, mitte, o = {}) {
  const { schale = 0.12, breit = 0.34, innen = 0.24, lagen = 1, kelch = 0, kuppe = 0.14 } = o;
  return zpGeo(['bl', n, c, mitte, schale, breit, innen, lagen, kelch].join(','), (G) => {
    for (let l = 0; l < lagen; l++) for (let k = 0; k < n; k++) {
      const a = ((k + l * 0.5) / n) * Math.PI * 2;
      const len = l ? 0.86 : 1;
      const dy = l * 0.05;
      const ux = Math.cos(a);
      const uz = Math.sin(a);
      const P = (r, w, y) => [ux * r - uz * w, y + dy, uz * r + ux * w];
      const hell = lighter(c, l ? 0.16 : 0.04);
      const tief = darker(c, 0.16);
      const m = innen + (len - innen) * 0.55;
      const b = G.v(...P(innen * 0.7, 0, 0.02), tief);
      const r1 = G.v(...P(m, -breit * 0.5, schale * 0.55), hell);
      const r2 = G.v(...P(m, breit * 0.5, schale * 0.55), hell);
      const rm = G.v(...P(m, 0, schale * 0.55 - 0.05), c);
      const e = G.v(...P(len, 0, schale), hell);
      G.f(b, r2, rm); G.f(b, rm, r1); G.f(rm, r2, e); G.f(rm, e, r1);
      if (!kelch) continue;
      // Unterseite mit Rand nach außen (Umriss)
      const ub = G.v(...P(innen * 0.7, 0, 0), tief);
      const u1 = G.v(...P(m, -breit * 0.5, schale * 0.55 - 0.02), tief);
      const u2 = G.v(...P(m, breit * 0.5, schale * 0.55 - 0.02), tief);
      const ue = G.v(...P(len, 0, schale - 0.02), tief);
      G.f(ub, u1, u2); G.f(u1, ue, u2);
      G.n.push([u1, uz, -0.5, -ux], [u2, -uz, -0.5, ux], [ue, ux, -0.5, uz], [ub, -ux, -0.5, -uz]);
    }
    const hoch = 0.04 + lagen * 0.05;
    if (!kelch) {
      const top = G.v(0, hoch + 0.16, 0, lighter(mitte, 0.24));
      const M = Array.from({ length: 6 }, (_, i) => G.v(Math.cos(i * 1.047) * innen, hoch - 0.03, Math.sin(i * 1.047) * innen, darker(mitte, 0.16)));
      for (let i = 0; i < 6; i++) G.f(top, M[(i + 1) % 6], M[i]);
      return;
    }
    // Korb: Kuppe in zwei Ringen
    const S = 10;
    const top = G.v(0, hoch + innen * kuppe * 3, 0, lighter(mitte, 0.1));
    const M1 = [];
    const M2 = [];
    for (let i = 0; i < S; i++) {
      const a = (i / S) * Math.PI * 2;
      M1.push(G.v(Math.cos(a) * innen * 0.58, hoch + innen * kuppe * 2.2, Math.sin(a) * innen * 0.58, i % 2 ? mitte : darker(mitte, 0.18)));
      M2.push(G.v(Math.cos(a) * innen, hoch - 0.03, Math.sin(a) * innen, darker(mitte, i % 2 ? 0.1 : 0.3)));
    }
    for (let i = 0; i < S; i++) {
      const j = (i + 1) % S;
      G.f(top, M1[j], M1[i]);
      G.f(M1[i], M1[j], M2[j]);
      G.f(M1[i], M2[j], M2[i]);
    }
    // grüner Kelch darunter
    const s = G.v(0, -kelch, 0, '#3c6a24');
    const K = [];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      K.push(G.v(Math.cos(a) * innen * 1.12, -0.01, Math.sin(a) * innen * 1.12, i % 2 ? '#4f8a30' : '#407826'));
    }
    for (let i = 0; i < 8; i++) G.f(s, K[i], K[(i + 1) % 8]);
  });
}
// Kelchstern auf Tomaten und Erdbeeren: fünf schmale Zipfel, leicht nach unten gebogen
function zpKelchGeo(c) {
  return zpGeo('k' + c, (G) => {
    const m = G.v(0, 0.12, 0, lighter(c, 0.2));
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * Math.PI * 2;
      const q = 0.34;
      const l = G.v(Math.cos(a - q) * 0.4, 0.06, Math.sin(a - q) * 0.4, c);
      const r = G.v(Math.cos(a + q) * 0.4, 0.06, Math.sin(a + q) * 0.4, c);
      const e = G.v(Math.cos(a), -0.14, Math.sin(a), darker(c, 0.1));
      G.f(m, r, l);
      G.f(l, r, e);
    }
  });
}
// Stiel: fünfseitiges Rohr der Länge 1 (nach +z), am Ende um ks schmaler
function zpStielGeo(ks) {
  return geo3('zp:st' + ks, () => {
    const g = new THREE.CylinderGeometry(ks, 1, 1, 5, 1, true);
    g.translate(0, 0.5, 0);
    g.rotateX(Math.PI / 2);
    g.computeVertexNormals();
    return g;
  });
}
// Hohles Zwiebelblatt: gebogenes Rohr (Länge 1 nach oben, bieg = seitlicher Bogen, nick = Spitze nach unten)
function zpRohrGeo(bieg, nick, c, spitze) {
  return zpGeo(['ro', bieg, nick, c, spitze].join(','), (G) => {
    const N = 5;
    const S = 5;
    const R = [];
    for (let j = 0; j <= N; j++) {
      const t = j / N;
      const x = bieg * t * t;
      const y = t - nick * t * t * t;
      const r = 0.06 * (1 - t * 0.74);
      const col = t > 0.7 ? spitze : c;
      const ring = [];
      for (let i = 0; i < S; i++) {
        const a = (i / S) * Math.PI * 2;
        ring.push(G.v(x + Math.cos(a) * r, y + Math.cos(a) * r * bieg * t * 1.2, Math.sin(a) * r, j === 0 ? lighter(c, 0.3) : i % 5 < 2 ? lighter(col, 0.24) : i === 3 ? darker(col, 0.14) : col));
      }
      R.push(ring);
    }
    for (let j = 0; j < N; j++) for (let i = 0; i < S; i++) {
      const i2 = (i + 1) % S;
      G.f(R[j][i], R[j + 1][i2], R[j][i2]);
      G.f(R[j][i], R[j + 1][i], R[j + 1][i2]);
    }
  });
}

// Früchte: Profil und Farben (Radius 1, y in Radien). Der helle Glanzfleck vorn links oben ist mit aufgemalt, darum
// werden Früchte nicht gedreht.
const zpKugelProf = (n, flach = 1) => Array.from({ length: n + 1 }, (_, j) => {
  const a = -Math.PI / 2 + (j / n) * Math.PI;
  return [j === 0 || j === n ? 0 : Math.cos(a), Math.sin(a) * flach];
});
const zpGlanz = (c, k = 0.66) => mixColor(c, '#ffffff', k);
const zpBeereGeo = (c) => zpRundGeo('beere' + c, zpKugelProf(4), 8, (j, i) => (j === 3 ? (i === 3 ? zpGlanz(c, 0.75) : lighter(c, 0.12)) : j <= 1 ? darker(c, 0.2) : c));
const zpTomateGeo = (c) => zpRundGeo('tomate' + c, [[0, -0.84], [0.66, -0.68], [1, -0.14], [0.92, 0.34], [0.5, 0.68], [0, 0.56]], 9,
  (j, i) => (j === 3 ? (i === 3 ? zpGlanz(c, 0.7) : i % 3 === 0 ? darker(c, 0.05) : lighter(c, 0.1)) : j >= 4 ? darker(c, 0.12) : j <= 1 ? darker(c, 0.2) : c), (i, j) => (j >= 3 && i % 3 === 0 ? 0.94 : 1));
const zpErdbeerGeo = (c, kern) => zpGeo('erdb' + c + kern, (G) => {
  const prof = [[0, -1.05], [0.48, -0.66], [0.84, -0.04], [0.8, 0.42], [0.42, 0.68], [0, 0.72]];
  const S = 8;
  const R = prof.map(([r, y], j) => {
    if (!r) return Array(S).fill(G.v(0, y, 0, j ? lighter(c, 0.1) : darker(c, 0.16)));
    return Array.from({ length: S }, (_, i) => G.v(Math.cos((i / S) * Math.PI * 2) * r, y, Math.sin((i / S) * Math.PI * 2) * r, j === 3 && i === 3 ? zpGlanz(c, 0.6) : j >= 3 ? lighter(c, 0.1) : j <= 1 ? darker(c, 0.12) : c));
  });
  for (let j = 0; j + 1 < R.length; j++) for (let i = 0; i < S; i++) {
    const i2 = (i + 1) % S;
    if (R[j][i] !== R[j][i2]) G.f(R[j][i], R[j + 1][i2], R[j][i2]);
    if (R[j + 1][i] !== R[j + 1][i2]) G.f(R[j][i], R[j + 1][i], R[j + 1][i2]);
  }
  // Kerne: kleine helle Rauten knapp über der Haut
  for (const [r, y, n, v0] of [[0.68, -0.34, 4, 0.3], [0.86, 0.14, 6, 0]]) for (let k = 0; k < n; k++) {
    const a = ((k + v0) / n) * Math.PI * 2;
    const x = Math.cos(a) * (r + 0.06);
    const z = Math.sin(a) * (r + 0.06);
    const tx = -Math.sin(a) * 0.085;
    const tz = Math.cos(a) * 0.085;
    const o = G.v(x, y + 0.14, z, kern);
    const u = G.v(x, y - 0.14, z, kern);
    const l = G.v(x - tx, y, z - tz, kern);
    const q = G.v(x + tx, y, z + tz, kern);
    G.f(o, q, u);
    G.f(o, u, l);
  }
});
// Kürbis: acht Wülste mit scharfen dunklen Kerben dazwischen
const zpKuerbisGeo = (c, grund) => zpRundGeo('kuerbis' + c + grund, Array.from({ length: 8 }, (_, j) => {
  const a = -Math.PI / 2 + (j / 7) * Math.PI;
  const r = j === 0 || j === 7 ? 0 : Math.pow(Math.cos(a), 0.8);
  return [r, Math.sin(a) * 0.8 * (1 - 0.34 * Math.exp(-Math.pow(r / 0.45, 2)))];
}), 24, (j, i) => {
  const k = i % 3 === 0 ? darker(c, 0.4) : i % 3 === 1 ? lighter(c, 0.06) : c;
  if (j >= 7) return grund;
  if (j === 5 && (i === 8 || i === 10)) return zpGlanz(c, 0.42);
  return j <= 1 ? darker(k, 0.24) : j === 2 ? darker(k, 0.1) : j >= 5 ? lighter(k, 0.12) : k;
}, (i) => (i % 3 ? 1 : 0.85));
const zpZwiebelGeo = (c) => zpRundGeo('zwiebel' + c, [[0, -0.86], [0.6, -0.72], [0.97, -0.2], [0.96, 0.2], [0.66, 0.6], [0.3, 0.92], [0.18, 1.3]], 10,
  (j, i) => (j >= 6 ? '#c8ae70' : j === 4 && i === 4 ? zpGlanz(c, 0.7) : j >= 4 ? lighter(c, i % 2 ? 0.24 : 0.1) : i % 2 ? c : darker(c, 0.18)));
const zpRuebeGeo = (c) => zpRundGeo('ruebe' + c, [[0.84, -0.7], [0.98, -0.2], [0.98, 0.2], [0.8, 0.5], [0.42, 0.62], [0, 0.56]], 9,
  (j, i) => (j === 1 ? darker(c, 0.2) : j === 3 ? (i === 3 ? zpGlanz(c, 0.6) : lighter(c, 0.1)) : j >= 4 ? darker(c, 0.16) : c));
const zpKolbenGeo = () => zpRundGeo('kolben', [[0.5, -1], [0.94, -0.7], [1, -0.36], [1, -0.02], [0.94, 0.32], [0.76, 0.64], [0.42, 0.9], [0, 1.02]], 9,
  (j, i) => ((i + j) % 2 ? '#ffce26' : '#e09a10'), (i, j) => ((i + j) % 2 ? 1.05 : 0.95));
const zpHuelleGeo = () => zpRundGeo('huelle', [[0.3, -1], [0.86, -0.6], [1, -0.1], [0.8, 0.42], [0.4, 0.84], [0, 1]], 8, (j, i) => (i % 2 ? '#8cba4c' : '#6f9e38'));
const zpKnolleGeo = (nr) => zpRundGeo('knolle' + nr, zpKugelProf(5), 8, (j, i) => (zpZufall(nr * 9 + j, i) > 0.85 && j < 5 ? '#6a441e' : j === 4 && i === 3 ? '#e6c088' : j >= 3 ? '#bd8848' : j <= 1 ? '#7c5226' : '#a87238'),
  (i, j) => 0.9 + zpZufall(nr * 5 + i, j) * 0.18);
const zpAehreGeo = (c) => zpRundGeo('aehre' + c, [[0.3, 0], [1, 0.14], [0.62, 0.3], [0.98, 0.46], [0.56, 0.62], [0.72, 0.78], [0, 1]], 5,
  (j) => (j % 2 ? lighter(c, j > 4 ? 0.34 : 0.16) : darker(c, 0.2)));
// flacher Strohhalm (1 × 1, liegt auf dem Boden)
const zpHalmGeo = () => zpGeo('halm', (G) => {
  const a = [[-0.5, -0.5], [-0.5, 0.5], [0.5, 0.5], [0.5, -0.5]].map(([x, z]) => G.v(x, 0, z, '#ffffff'));
  G.f(a[0], a[1], a[2]);
  G.f(a[0], a[2], a[3]);
});

// Helfer beim Bauen: alle setzen mit einer Matrix aus Ort und Richtung (z der Form zeigt in die Richtung)
const _zpX = typeof THREE !== 'undefined' ? new THREE.Vector3() : null;
const _zpY = typeof THREE !== 'undefined' ? new THREE.Vector3() : null;
const _zpZ = typeof THREE !== 'undefined' ? new THREE.Vector3() : null;
function zpLage(p, dir, sx, sy, sz, roll) {
  _zpZ.set(dir[0], dir[1], dir[2]).normalize();
  _zpX.set(0, 1, 0).cross(_zpZ);
  if (_zpX.lengthSq() < 1e-5) _zpX.set(1, 0, 0);
  _zpX.normalize();
  _zpY.crossVectors(_zpZ, _zpX);
  const m = new THREE.Matrix4().makeBasis(_zpX, _zpY, _zpZ);
  if (roll) m.multiply(new THREE.Matrix4().makeRotationZ(roll));
  m.scale(new THREE.Vector3(sx, sy, sz));
  m.setPosition(p[0], p[1], p[2]);
  return m;
}
// Richtung aus Winkel rundum (a) und Höhe über dem Boden (el)
const zpDir = (a, el) => [Math.cos(a) * Math.cos(el), Math.sin(el), Math.sin(a) * Math.cos(el)];
const zpAn = (p, d, l) => [p[0] + d[0] * l, p[1] + d[1] * l, p[2] + d[2] * l];
// Blatt an p in Richtung d; gibt die Spitze zurück
function zpBlatt(A, p, d, len, breit, c, art = 'oval', o = {}) {
  A(zpBlattGeo(art, c), null, Object.assign({ m: zpLage(p, d, breit / 2, len, len, o.roll), ao: 0.1 }, o.mat ? { mat: o.mat } : null));
  return zpAn(p, d, len);
}
function zpWedel(A, p, d, len, c, paare) {
  A(zpWedelGeo(c, paare), null, { m: zpLage(p, d, len, len, len), mat: 'face', ao: 0 });
}
function zpStiel(A, a, b, r1, r2, c, mat = 'face') {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const l = Math.hypot(d[0], d[1], d[2]) || 0.001;
  A(zpStielGeo(+(r2 / r1).toFixed(1) || 0.1), c, { m: zpLage(a, d, r1, r1, l), mat });
}
// Form (Frucht, Blüte) an p, um s vergrößert; r = Drehung
const zpForm = (A, geo, p, s, r, o) => A(geo, null, Object.assign({ p, s, r }, o));

// --- Die Pflanzen: bau(A, F, f, st, i, w) ------------------------------------------------------------------------------
// A setzt Teile an der Pflanze (gedreht und in ihrer Größe), F ebenso ohne Drehung (für Früchte, die nach vorn zeigen),
// f = Wuchshöhe des Stands, i = Platz, w(k) = fester Zufall 0–1. Laub in drei Lagen: unten dunkel, oben hell.
if (typeof THREE !== 'undefined') {
  // Lagen aus Blättern: [Höhe, Anzahl, Länge, Neigung]
  const lagen = (A, L, f, g, breit, art, dreh = 0) => L.forEach(([y, n, l, el], q) => {
    for (let k = 0; k < n; k++) zpBlatt(A, [0, y * f, 0], zpDir((k / n) * 6.283 + q * 0.7 + dreh, el), l * f, l * breit * f, g[Math.min(g.length - 1, q)], art);
  });
  // Kräuter: Lavendel, Basilikum und Kamille im Wechsel
  ZPFL.kraeuter.bau = (A, F, f, st, i, w) => {
    if (i === 1) {
      zpStiel(A, [0, 0, 0], [0, 0.2 * f, 0], 0.02, 0.012, '#4a8a30');
      lagen(A, st === 2 ? [[0.03, 5, 0.19, 0.4], [0.12, 4, 0.14, 0.85]] : [[0.02, 6, 0.2, 0.26], [0.1, 6, 0.18, 0.58], [0.18, 5, 0.13, 0.9]], f, ['#2f8a24', '#45aa34', '#6cca4a'], 0.78);
      if (st >= 4) for (let k = 0; k < 3; k++) {
        const p = [Math.cos(k * 2.1) * 0.05, 0.24 * f, Math.sin(k * 2.1) * 0.05];
        zpForm(A, zpAehreGeo('#f4ecff'), p, [0.02, 0.14 * f, 0.02], null, { mat: 'face' });
      }
      return;
    }
    if (i === 3) {
      for (let k = 0; k < 7; k++) zpWedel(A, [0, 0.01, 0], zpDir(k * 0.9 + 0.2, 0.55 + (k % 3) * 0.24), (0.26 - (k % 2) * 0.05) * f, k % 2 ? '#3a8f30' : '#55ac40', 5);
      if (st < 3) return;
      const r = st === 3 ? 0.04 : st === 4 ? 0.058 : 0.072;
      for (let k = 0; k < 6; k++) {
        const a = k * 1.05 + w(5);
        const e = [Math.cos(a) * (0.05 + (k % 3) * 0.05), (0.24 + w(k + 10) * 0.12) * f, Math.sin(a) * (0.05 + (k % 3) * 0.04)];
        zpStiel(A, [e[0] * 0.3, 0.02, e[2] * 0.3], e, 0.01, 0.008, '#5a9a3c');
        zpForm(A, zpBlueteGeo(8, '#fdfbf4', '#ffbe1c', { schale: -0.1, breit: 0.5, innen: 0.38 }), e, r, [0.35 - w(k) * 0.3, 0, (w(k + 3) - 0.5) * 0.6], { mat: 'face' });
      }
      return;
    }
    for (let k = 0; k < 10; k++) zpBlatt(A, [0, 0.01, 0], zpDir(k * 0.63, 0.4 + (k % 3) * 0.28), (0.2 + (k % 2) * 0.04) * f, 0.05 * f + 0.01, k % 2 ? '#6fa574' : '#4f8a5a', 'lanz', { mat: 'face' });
    if (st < 3) return;
    const c = st === 3 ? '#a894da' : st === 4 ? '#8a62d2' : '#7436cc';
    const n = st === 3 ? 5 : 8;
    for (let k = 0; k < n; k++) {
      const a = k * 2.4 + w(1) * 3;
      const d = zpDir(a, 1.02 + (k % 3) * 0.17);
      const e = zpAn([0, 0.02, 0], d, (0.29 + w(k + 20) * 0.1) * f);
      zpStiel(A, [0, 0.02, 0], e, 0.01, 0.009, '#6a9a58');
      const la = (st === 5 ? 0.19 : st === 4 ? 0.15 : 0.1) * f;
      A(zpAehreGeo(c), null, { m: zpLage(e, d, 0.034, 0.034, la).multiply(new THREE.Matrix4().makeRotationX(Math.PI / 2)) });
    }
  };
  // Möhren: dichtes Fiederlaub, reif schauen dicke orange Rüben aus der Erde
  ZPFL.moehren.bau = (A, F, f, st, i, w) => {
    const n = st === 2 ? 5 : 8;
    const r = st === 5 ? 0.108 : st === 4 ? 0.066 : 0;
    for (let k = 0; k < n; k++) {
      const a = k * 2.4 + w(1) * 6;
      zpWedel(A, [0, r * 0.9, 0], zpDir(a, k < 3 ? 1.3 : 0.74 + (k % 3) * 0.16), (0.38 - (k % 3) * 0.045) * f, ['#3a9a2e', '#52b43c', '#2c8428'][k % 3], 5);
    }
    if (r) zpForm(F, zpRuebeGeo(st === 5 ? '#ff7d16' : '#ea9450'), [0, r * 0.66, 0.02], [r, r * 1.1, r], [0.14, 0, (w(2) - 0.5) * 0.3], { shine: 0.3 });
  };
  // Zwiebeln: hohle blaugrüne Blätter; reif eine große goldbraune Knolle, zwei Blätter knicken um
  ZPFL.zwiebeln.bau = (A, F, f, st, i, w) => {
    const r = st === 5 ? 0.128 : st === 4 ? 0.088 : st === 3 ? 0.05 : 0;
    const y0 = r * 1.2;
    if (r) zpForm(F, zpZwiebelGeo(st === 5 ? '#cf7f26' : st === 4 ? '#d2a25c' : '#cfcb92'), [0, r * 0.46, 0.01], r, [0, 0, (w(4) - 0.5) * 0.24], { shine: st === 5 ? 0.4 : 0 });
    [[0, 0.12, 0.02, 0.46], [1.3, 0.26, 0.05, 0.42], [2.6, 0.18, 0.03, 0.48], [3.9, 0.32, 0.08, 0.38], [5.1, 0.16, 0.02, 0.34]].forEach(([a, bieg, nick, h], k) => {
      const um = st === 5 && k % 2 === 1;
      const g = um ? zpRohrGeo(0.72, 0.8, '#8fa044', '#d0b85c') : zpRohrGeo(bieg, nick, k % 2 ? '#4f9a58' : '#3c8850', '#74b85e');
      zpForm(A, g, [0, y0, 0.01], [h * f * 1.25, h * f, h * f * 1.25], [0, a + w(5), 0], { mat: 'face' });
    });
    // eine hohe weiße Kugelblüte je Beet
    if (st >= 3 && (i === 2 || i === 5)) {
      const ky = 0.52 * f + y0 * 0.6;
      const kr = st === 3 ? 0.05 : 0.068;
      zpStiel(A, [0, y0, 0], [0.02, ky, 0], 0.015, 0.012, '#6aa45c');
      zpForm(A, zpBeereGeo('#d9cdf2'), [0.02, ky + kr * 0.6, 0], kr);
      for (let k = 0; k < 8; k++) zpForm(A, zpBlueteGeo(5, '#ffffff', '#b8a0e8', { breit: 0.7, innen: 0.3 }), zpAn([0.02, ky + kr * 0.6, 0], zpDir(k * 2.4, 0.05 + k * 0.19), kr * 1.06), 0.026, [0.5, k, 0], { mat: 'face' });
    }
  };
  // Kartoffeln: dichter Busch mit weißen Sternblüten, reif liegen die Knollen vorn auf der Erde
  ZPFL.kartoffeln.bau = (A, F, f, st, i, w) => {
    const g = st === 5 ? ['#3d7a2a', '#689a36', '#a3a440'] : ['#256a22', '#37862c', '#54a83c'];
    lagen(A, st === 2 ? [[0.03, 6, 0.21, 0.35], [0.13, 5, 0.17, 0.75]] : [[0.02, 7, 0.22, 0.24], [0.12, 6, 0.2, 0.54], [0.21, 5, 0.15, 0.85]], f, g, 0.68, 'oval', w(1));
    if (st >= 3) for (let k = 0, n = st === 3 ? 5 : st === 4 ? 3 : 1; k < n; k++) {
      const a = k * 1.35 + 0.8;
      zpForm(F, zpBlueteGeo(5, '#fffaff', '#ffb91c', { breit: 0.66, innen: 0.28 }), [Math.cos(a) * 0.11, (0.31 + (k % 2) * 0.05) * f, Math.sin(a) * 0.1], 0.062, [Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5], { mat: 'face' });
    }
    if (st >= 4) {
      const L = st === 5 ? [[-0.13, 0.19, 0.088, 0.3], [0.06, 0.225, 0.1, -0.5], [0.19, 0.13, 0.072, 1.1]] : [[0.05, 0.2, 0.056, 0.4]];
      L.forEach(([x, z, r, a], k) => zpForm(F, zpKnolleGeo((i * 3 + k) % 4), [x, r * 0.45, z], [r * 1.22, r * 0.84, r * 0.94], [0, a, 0.1], { shine: 0.2 }));
    }
  };
  // Sonnenbeeren: runder Strauch, reif voller großer goldener Beeren
  ZPFL.beeren.bau = (A, F, f, st, i, w) => {
    for (let k = 0; k < 4; k++) zpStiel(A, [0, 0, 0], zpAn([0, 0, 0], zpDir(k * 1.57 + w(1), 0.95), 0.28 * f), 0.024, 0.014, '#6a4628');
    const n = st === 2 ? 10 : 18;
    for (let k = 0; k < n; k++) {
      const el = -0.1 + ((k + 0.5) / n) * 1.55;
      const a = k * 2.4;
      const d = zpDir(a, el);
      zpBlatt(A, [d[0] * 0.12 * f, (0.2 + d[1] * 0.14) * f, d[2] * 0.11 * f], zpDir(a, el * 0.72 + 0.1), 0.17 * f, 0.125 * f, ['#256e22', '#37882e', '#55a83e'][Math.min(2, Math.floor((k / n) * 3))]);
    }
    if (st === 3) for (let k = 0; k < 7; k++) {
      const d = zpDir(k * 2.4 + 0.5, 0.25 + (k % 3) * 0.4);
      zpForm(F, zpBlueteGeo(5, '#ffc4de', '#ffc21e', { breit: 0.64 }), [d[0] * 0.24 * f, (0.24 + d[1] * 0.2) * f, d[2] * 0.22 * f], 0.055, [d[2] * 1.1, 0, -d[0] * 1.1], { mat: 'face' });
    }
    if (st < 4) return;
    const reif = st === 5;
    // vor allem vorn und an den Seiten, wo man sie sieht
    const L = [[-1.05, 0.0], [-0.35, -0.12], [0.35, 0.02], [1.05, -0.08], [-0.7, 0.5], [0.02, 0.44], [0.72, 0.52], [-0.3, 0.98], [0.42, 1.02], [2.6, 0.5], [3.7, 0.5]];
    L.slice(0, reif ? 11 : 6).forEach(([a, el], k) => {
      const d = zpDir(Math.PI / 2 - a, el + (w(k) - 0.5) * 0.12);
      const r = reif ? 0.062 + w(k + 4) * 0.01 : 0.038;
      zpForm(F, zpBeereGeo(reif ? (k % 3 ? '#ffa412' : '#ff7f0e') : '#a4c24a'), [d[0] * 0.235 * f, (0.21 + d[1] * 0.2) * f, d[2] * 0.215 * f], r, null, { shine: reif ? 0.5 : 0.2 });
    });
  };
  // Kürbisse: Ranken mit großen Blättern dahinter, gelbe Trichterblüten, reif drei dicke gerippte Kürbisse
  ZPFL.kuerbis.bau = (A, F, f, st, i, w, R) => {
    const g = ['#2f7d28', '#439a34', '#5fb244'];
    const r = st === 5 ? [0.235, 0.27, 0.225][i % 3] : st === 4 ? 0.135 : 0;
    // Blätter: hinten hoch, an den Seiten flach; vorn bleibt der Kürbis frei
    const L = st === 2 ? [[-2.5, 0.12], [-0.6, 0.12], [-1.57, 0.18], [1.4, 0.07]] : [[-2.75, 0.13], [-0.4, 0.13], [-2.2, 0.2], [-0.95, 0.21], [-1.57, 0.26]];
    if (st === 3 || st === 4) L.push([2.6, 0.08], [0.55, 0.08]);
    L.forEach(([a, h], k) => {
      const e = [Math.cos(a) * (0.17 + r * 0.32) * f, h * f + r * 0.3, Math.sin(a) * 0.12 * f - 0.04];
      zpStiel(F, [0, 0.02, -0.05], e, 0.018, 0.013, '#5c9234');
      zpBlatt(F, e, zpDir(a, 0.14), 0.24 * f, 0.26 * f, g[k % 3], 'herz');
    });
    // Ranke zum nächsten Kürbis
    if (st >= 3 && i < 2) R(tube3([[0.1, 0.03, 0.06], [0.26, 0.07, 0.12], [0.44, 0.03, 0.05], [0.62, 0.05, 0.1]], 0.018, 0.012, 8, 4), '#5c9234', { mat: 'face' });
    if (st === 3) for (const [x, y, z] of [[-0.15, 0.22, 0.14], [0.16, 0.18, 0.17]]) {
      zpForm(F, zpBlueteGeo(5, '#ffb81e', '#e8780e', { schale: 0.42, breit: 0.66, innen: 0.2 }), [x, y * f, z], 0.115, [0.5, 0, x < 0 ? 0.3 : -0.3], { mat: 'face' });
    }
    if (!r) return;
    const z = 0.075;
    zpForm(F, zpKuerbisGeo(st === 5 ? ['#f27a14', '#fb8c1c', '#e86e12'][i % 3] : '#8aa83c', st === 5 ? '#a8742a' : '#5c8a30'), [0, r * 0.72, z], r, [0.05, 0, (w(3) - 0.5) * 0.2], { shine: st === 5 ? 0.35 : 0.2 });
    zpStiel(F, [0, r * 1.18, z], [0.015, r * 1.52, z - 0.02], r * 0.2, r * 0.13, '#6a8232', 'lit');
    zpStiel(F, [0.015, r * 1.5, z - 0.02], [r * 0.4, r * 1.66, z - 0.03], r * 0.14, r * 0.09, '#7c943c', 'lit');
  };
  // Erdbeeren: flache Rosetten auf Stroh, weiße Blüten, reif große rote Früchte mit Kernen
  ZPFL.erdbeeren.bau = (A, F, f, st, i, w) => {
    const n = st === 2 ? 4 : 5;
    for (let k = 0; k < n; k++) {
      const a = (k / n) * 6.283 + w(1) * 2;
      const e = [Math.cos(a) * 0.075 * f, (0.12 + (k % 2) * 0.05) * f, Math.sin(a) * 0.065 * f];
      zpStiel(A, [0, 0.01, 0], e, 0.012, 0.01, '#5c9a3c');
      for (const d of [-1, 1, 0]) zpBlatt(A, e, zpDir(a + d, 0.2), (d ? 0.11 : 0.135) * f, 0.115 * f, d ? ['#2c7a2a', '#378c30'][k % 2] : '#54ac40', 'zack', { mat: 'face' });
    }
    if (st < 3) return;
    [[1.0, 0.19], [2.05, 0.18], [0.12, 0.17], [3.0, 0.17]].forEach(([a, d], k) => {
      const p = [Math.cos(a) * d, 0, Math.sin(a) * d * 0.86 + 0.02];
      if (st === 3) {
        zpStiel(F, [0, 0.03, 0], [p[0], 0.17, p[2]], 0.01, 0.008, '#7aac4c');
        zpForm(F, zpBlueteGeo(5, '#ffffff', '#ffc222', { breit: 0.7, innen: 0.3 }), [p[0], 0.175, p[2]], 0.062, [0.45, 0, 0], { mat: 'face' });
        return;
      }
      const reif = st === 5;
      const r = reif ? 0.082 : 0.05;
      if (!reif && k > 2) return;
      const y = r * 1.02 + (k > 1 ? 0.03 : 0);
      zpStiel(F, [p[0] * 0.3, 0.14, p[2] * 0.3], [p[0], y + r * 0.7, p[2]], 0.011, 0.009, '#7aac4c');
      zpForm(F, zpErdbeerGeo(reif ? (k % 2 ? '#dc1626' : '#f0242e') : k % 2 ? '#dcde96' : '#eebc98', reif ? '#ffd860' : '#b8b060'), [p[0], y, p[2]], r, [0.34, 0, (w(k) - 0.5) * 0.6], { shine: reif ? 0.4 : 0.1 });
      zpForm(F, zpKelchGeo('#459a32'), [p[0], y + r * 0.66, p[2] - r * 0.2], r * 0.95, [0.34, k, 0], { mat: 'face' });
    });
  };
  // Stroh unter den Erdbeeren (einmal je Beet)
  ZPFL.erdbeeren.beet = (A, st, w) => {
    if (st < 2) return;
    for (let k = 0; k < 30; k++) A(zpHalmGeo(), ['#dcbc68', '#c8a24e', '#ead28a'][k % 3], { mat: 'face', p: [-1.18 + w(k) * 2.36, 0.07 + (k % 4) * 0.005, -0.27 + w(k + 50) * 0.54], r: [0, w(k + 100) * 3.1, 0], s: [0.24, 1, 0.024] });
  };
  // Tomaten: am Holzgestell hochgebunden, gelbe Blüten, reif schwere rote Rispen
  ZPFL.tomaten.beet = (A, st) => {
    if (st < 1) return;
    for (const x of [-1.24, 0.01, 1.25]) {
      A(tinyBox(0.052, 1.02, 0.052), '#94653a', { p: [x, 0.51, -0.15], shade: 0.2 });
      A(horn3(0.08, 0.036, 4), '#74502e', { p: [x, 1.02, -0.15] });
    }
    for (const y of [0.46, 0.88]) A(tinyBox(2.56, 0.036, 0.032), '#a87848', { p: [0.01, y, -0.115] });
  };
  ZPFL.tomaten.bau = (A, F, f, st, i, w) => {
    const H = 0.84 * f;
    const S = [[0, 0, 0], [0.03, H * 0.4, -0.03], [-0.02, H * 0.72, -0.06], [0.01, H, -0.06]];
    for (let k = 0; k < 3; k++) zpStiel(F, S[k], S[k + 1], 0.026 - k * 0.004, 0.022 - k * 0.004, '#4f8a32');
    const n = st === 2 ? 7 : 13;
    for (let k = 0; k < n; k++) {
      const t = k / n;
      const l = (0.25 - t * 0.07) * (st === 2 ? 0.8 : 1);
      zpBlatt(F, [0, H * (0.1 + t * 0.88), -0.04], zpDir(k * 2.2 + w(1) * 2, 0.26), l, l * 0.72, ['#256a24', '#37862e', '#54a63e'][Math.min(2, Math.floor(t * 3.2))], 'zack');
    }
    const T = [[-0.09, 0.2, 0.13], [0.11, 0.4, 0.12], [-0.09, 0.61, 0.09], [0.08, 0.8, 0.07]];
    if (st === 3) T.forEach(([x, h, z]) => {
      for (const dx of [-0.04, 0.04]) zpForm(F, zpBlueteGeo(5, '#ffd628', '#f09010', { schale: -0.2, breit: 0.5, innen: 0.24 }), [x + dx, H * h + (dx > 0 ? 0.035 : 0), z + 0.02], 0.052, [0.9, 0, dx * 8], { mat: 'face' });
    });
    if (st < 4) return;
    const reif = st === 5;
    const r0 = reif ? 0.084 : 0.054;
    T.slice(0, reif ? 4 : 3).forEach(([x, h, z], k) => {
      const c = reif ? ['#ea2412', '#d61a14', '#fb3a16'] : ['#7cb03a', '#96be46', '#6ca232'];
      [[0, 0.02, 0.02], [0.1, -0.04, 0], [-0.085, -0.05, 0.01]].slice(0, reif ? (k < 2 ? 3 : 2) : 2).forEach(([dx, dy, dz], j) => {
        const r = r0 * (1 - j * 0.08);
        const p = [x + dx * (r0 / 0.084), Math.max(r * 0.8, H * h + dy), z + dz];
        zpForm(F, zpTomateGeo(c[(j + k) % 3]), p, r, [0.2, 0, (w(k * 3 + j) - 0.5) * 0.3], { shine: reif ? 0.5 : 0.2 });
        zpForm(F, zpKelchGeo('#3c8a2c'), [p[0], p[1] + r * 0.62, p[2] - r * 0.12], r * 0.74, [0.2, j, 0], { mat: 'face' });
      });
    });
  };
  // Mais: hohe Halme, Blätter wechseln links und rechts und hängen über, oben eine Rispe, reif offene Kolben
  ZPFL.mais.bau = (A, F, f, st, i, w) => {
    const H = 1.32 * f;
    zpStiel(F, [0, 0, 0], [0.01, H * 0.55, 0], 0.036, 0.029, '#5e9234', 'lit');
    zpStiel(F, [0.01, H * 0.55, 0], [0, H, 0], 0.029, 0.016, '#74a83e', 'lit');
    const n = st === 2 ? 5 : 8;
    const g = Math.min(1, f + 0.14);
    for (let k = 0; k < n; k++) {
      const t = k / n;
      const a = ((k + i) % 2) * Math.PI + (w(k) - 0.5) * 1.1;
      zpBlatt(F, [0, H * (0.12 + t * 0.78), 0], zpDir(a, 1.02), (0.4 - Math.abs(t - 0.4) * 0.16) * g, 0.12 * g, ['#33802a', '#469a34', '#66b444'][Math.min(2, Math.floor(t * 3))], 'mais');
    }
    if (st >= 3) for (let k = 0; k < 6; k++) {
      const c = st === 5 ? '#d8a83e' : st === 4 ? '#c6ba54' : '#a2ba5e';
      zpBlatt(F, [0, H * 0.98, 0], zpDir(k * 1.05, k ? 0.92 : 1.5), 0.2 * f, 0.036, k % 2 ? c : lighter(c, 0.2), 'lanz', { mat: 'face' });
    }
    if (st < 4) return;
    // Kolben: vorn am Halm, leicht nach außen geneigt
    (st === 5 ? [[0.36, 1], [0.6, -1]] : [[0.44, 1]]).forEach(([h, s0]) => {
      const s = i % 2 ? -s0 : s0;
      const p = [s * 0.05, H * h, 0.06];
      const q = zpLage(p, [s * 0.52, 0.86, 0.5], 1, 1, 1).multiply(new THREE.Matrix4().makeRotationX(Math.PI / 2));
      const setz = (y, sx, sy) => q.clone().multiply(new THREE.Matrix4().makeTranslation(0, y, 0)).multiply(new THREE.Matrix4().makeScale(sx, sy, sx));
      if (st === 5) {
        F(zpKolbenGeo(), null, { m: setz(0.17, 0.076, 0.17), shine: 0.3 });
        const R = new THREE.Matrix4().extractRotation(q);
        for (let j = 0; j < 3; j++) {
          const a = j * 2.09 + 0.5;
          const d = new THREE.Vector3(Math.cos(a) * 0.62, 0.78, Math.sin(a) * 0.62).applyMatrix4(R);
          zpBlatt(F, p, [d.x, d.y, d.z], 0.2, 0.11, j % 2 ? '#8cba4c' : '#76a63e', 'oval');
        }
      } else F(zpHuelleGeo(), null, { m: setz(0.13, 0.062, 0.15) });
      for (let j = 0; j < 3; j++) F(horn3(0.1, 0.016, 3), st === 5 ? '#8a4420' : '#dcb890', { mat: 'face', m: setz(st === 5 ? 0.32 : 0.27, 1, 1).multiply(new THREE.Matrix4().makeRotationZ(-0.45 + j * 0.45)) });
    });
  };
  // Sonnenblumen: dicker Stängel, Herzblätter, reif eine große doppelte Blüte mit braunem Korb
  ZPFL.sonnenblumen.bau = (A, F, f, st, i, w) => {
    const H = (1.02 + w(1) * 0.26) * f;
    const kx = (w(2) - 0.5) * 0.12;
    zpStiel(F, [0, 0, 0], [kx, H * 0.5, 0.01], 0.038, 0.032, '#4f8a30', 'lit');
    zpStiel(F, [kx, H * 0.5, 0.01], [0, H, 0.03], 0.032, 0.025, '#5c9a36', 'lit');
    const n = st === 2 ? 5 : 8;
    for (let k = 0; k < n; k++) {
      const t = k / n;
      const h = H * (0.1 + t * 0.74);
      const a = k * 2.35 + w(3) * 2;
      const p = [kx * (h / H), h, 0.01];
      const e = zpAn(p, zpDir(a, 0.5), 0.07);
      zpStiel(F, p, e, 0.014, 0.012, '#5c9a36');
      const l = (0.27 - t * 0.08) * (st === 2 ? 0.75 : 1);
      zpBlatt(F, e, zpDir(a, 0.16), l, l * 0.94, ['#2c7628', '#3f9032', '#58aa40'][Math.min(2, Math.floor(t * 3))], 'herz');
    }
    const top = [0, H + 0.01, 0.05];
    const dreh = (w(4) - 0.5) * 0.5;
    if (st === 3) zpForm(F, zpBlueteGeo(8, '#62a836', '#b4c430', { schale: 0.75, breit: 0.5, innen: 0.45, kelch: 0.3 }), top, 0.105, [0.35, dreh, 0]);
    else if (st === 4) zpForm(F, zpBlueteGeo(12, '#ffc31e', '#7a4c1e', { schale: 0.62, breit: 0.4, innen: 0.46, kelch: 0.3 }), top, 0.185, [0.72, dreh, 0]);
    else if (st === 5) {
      zpForm(F, zpBlueteGeo(15, '#ffb70e', '#4e2c10', { schale: 0.1, breit: 0.3, innen: 0.5, lagen: 2, kelch: 0.22, kuppe: 0.05 }), top, 0.29, [0.86, dreh, 0]);
      // Kerne im Korb: heller Ring
      const q = new THREE.Matrix4().compose(new THREE.Vector3(...top), new THREE.Quaternion().setFromEuler(new THREE.Euler(0.86, dreh, 0)), new THREE.Vector3(0.29, 0.29, 0.29));
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * 6.283;
        F(sphere3(1, 5, 3), k % 2 ? '#b87a28' : '#94601e', { m: q.clone().multiply(new THREE.Matrix4().makeTranslation(Math.cos(a) * 0.38, 0.17, Math.sin(a) * 0.38)).multiply(new THREE.Matrix4().makeScale(0.05, 0.03, 0.05)), mat: 'face' });
      }
    }
  };
}

// --- 3D: Erde (eigene Figur, wechselt nur mit dem Gießen) und Pflanzen ---------------------------------------------------
const ZP_ERDE = { n: ['#2c1a0e', '#3a2414', '#20130a'], f: ['#422b1a', '#523724', '#322012'], t: ['#9c7c56', '#b2926a', '#7c5e3e'], '': ['#4e3420', '#5e412a', '#3c2716'] };
function zpErdeBuild3(b, nass, reihen, lang) {
  const E = ZP_ERDE[nass] || ZP_ERDE[''];
  const rig = rigOf([[[0, 0, 0], -1]]);
  const D0 = lang ? { parent: new THREE.Matrix4().makeRotationY(Math.PI / 2) } : null;
  const A = (geo, c, o) => b.add(geo, c, Object.assign({ mat: 'face', bone: 0, noShadow: true }, D0, o));
  A(tinyBox(2.66, 0.014, 0.7), E[2], { p: [0, 0.007, 0] });
  // ein breiter oder zwei schmale Dämme mit runder Kuppe, daneben die Furchen
  const D = reihen === 1 ? [0] : [-0.155, 0.155];
  const br = reihen === 1 ? 0.38 : 0.24;
  D.forEach((z, d) => {
    A(wbox(2.58, 0.075, br, 0.034), E[0], { p: [0, 0.026, z], top: E[1], topK: 0.6 });
    for (let k = 0; k < 11; k++) {
      const r = 0.03 + zpZufall(k, 7 + d) * 0.026;
      A(sphere3(1, 5, 3), k % 3 ? E[1] : E[0], { p: [-1.2 + k * 0.235 + zpZufall(k, 1 + d) * 0.09, 0.056, z + (zpZufall(k, 3 + d) - 0.5) * (br - 0.06)], s: [r, r * 0.5, r * 0.8], r: [0, k, 0] });
    }
  });
  // nass: Wasser in den Furchen; trocken: Risse
  if (nass === 'n') {
    const F = reihen === 1 ? [[-0.8, -0.265, 0.3], [0.42, -0.265, 0.36], [-0.3, 0.27, 0.34], [0.86, 0.27, 0.26]] : [[-0.86, 0, 0.26], [-0.12, 0, 0.2], [0.72, 0, 0.3]];
    for (const [x, z, w] of F) A(sphere3(1, 10, 3), '#465a70', { p: [x, 0.02, z], s: [w, 0.006, 0.036], shine: 0.9 });
  } else if (nass === 't') for (let k = 0; k < 9; k++) A(tinyBox(0.17, 0.006, 0.012), E[2], { p: [-1.1 + k * 0.275, 0.066, D[k % D.length] + (reihen === 1 ? (k % 2 ? 0.08 : -0.08) : 0)], r: [0, (k * 0.9) % 3, 0] });
  return { rig, height: 0.1, family: 'pflanze', blob: 0.2, scale: 1 };
}
function zpPflanzeBuild3(b, cid, st, lang) {
  const P = ZPFL[cid];
  const plaetze = zpPlaetze(cid, lang);
  // Gestell, Stroh und Ranken laufen am Beet entlang
  const D0 = lang ? new THREE.Matrix4().makeRotationY(Math.PI / 2) : null;
  const nr = zpNr(cid) + 1;
  const falter = st === 3 || (st >= 4 && (cid === 'kraeuter' || cid === 'sonnenblumen'));
  const knochen = [[[0, 0, 0], -1]].concat(plaetze.map((q) => [[q.x, 0.05, q.z], 0]));
  const fb = knochen.length;
  if (falter) knochen.push([[0, 0.6, 0], 0], [[0.008, 0.6, 0], fb], [[-0.008, 0.6, 0], fb]);
  const rig = rigOf(knochen);
  const A0 = (geo, c, o) => b.add(geo, c, Object.assign({ bone: 0, noShadow: true }, D0 ? { parent: D0 } : null, o));
  const f = ZPS.hoehe[st];
  if (P.beet) P.beet(A0, st, (k) => zpZufall(nr * 77, k));
  plaetze.forEach((q, i) => {
    const w = (k) => zpZufall(nr * 131 + i * 17, k);
    const basis = new THREE.Matrix4().makeTranslation(q.x, 0.055, q.z).multiply(new THREE.Matrix4().makeScale(q.s, q.s, q.s));
    const gedreht = basis.clone().multiply(new THREE.Matrix4().makeRotationY(q.r));
    const A = (geo, c, o) => b.add(geo, c, Object.assign({ parent: gedreht, bone: i + 1, noShadow: true }, o));
    const F = (geo, c, o) => b.add(geo, c, Object.assign({ parent: basis, bone: i + 1, noShadow: true }, o));
    if (st === 0) {
      // Samen: kleine helle Körner in einer Mulde
      const korn = (typeof ZS !== 'undefined' && ZS.saat[cid] && ZS.saat[cid][1]) || '#e8d8a0';
      F(sphere3(1, 8, 3), '#22140a', { p: [0, 0.004, 0], s: [0.085, 0.014, 0.062], mat: 'face' });
      for (let k = 0; k < 3; k++) F(sphere3(1, 6, 4), k % 2 ? lighter(korn, 0.2) : korn, { p: [-0.036 + k * 0.036, 0.022, (w(k) - 0.5) * 0.05], s: [0.024, 0.015, 0.017], r: [0, k, 0], mat: 'face' });
      return;
    }
    if (st === 1) {
      // Keimling: zwei Keimblätter und das erste echte Blatt
      const g = (typeof ZB_FARBE !== 'undefined' && cid !== 'sonnenblumen' && ZB_FARBE[cid] && ZB_FARBE[cid][1]) || '#5aa83a';
      zpStiel(A, [0, 0, 0], [0, 0.09, 0], 0.016, 0.013, '#74b446');
      for (const a of [0, Math.PI]) zpBlatt(A, [0, 0.085, 0], zpDir(a, 0.35), 0.13, 0.1, lighter(g, 0.08), 'oval');
      zpBlatt(A, [0, 0.09, 0], zpDir(1.4, 0.95), 0.11, 0.065, lighter(g, 0.26), 'lanz');
      return;
    }
    P.bau(A, F, f, st, i, w, D0 ? (geo, c, o) => b.add(geo, c, Object.assign({ parent: basis.clone().multiply(D0), bone: i + 1, noShadow: true }, o)) : F);
    // ein runder Schatten je Pflanze statt eines je Blatt
    const h = P.h * f;
    b.add(geo3('shadowball', () => new THREE.SphereGeometry(1, 6, 4)), '#000000', { mat: 'shadow', bone: i + 1, parent: basis, p: [0, (h * 0.5) / q.s, 0], s: [Math.min(0.2, 0.1 + h * 0.14), (h * 0.5) / q.s, 0.15], ao: 0 });
  });
  if (falter) {
    const [c1, c2] = P.falter;
    const K = (geo, c, o, n) => b.add(geo, c, Object.assign({ bone: n, noShadow: true, mat: 'face' }, o));
    K(sphere3(1, 6, 4), '#3a2c28', { p: [0, 0.6, 0], s: [0.01, 0.01, 0.034] }, fb);
    for (const s of [1, -1]) {
      const g = zpGeo('falter' + s + c1 + c2, (G) => {
        for (const seite of [0, 1]) for (const [x0, z0, x1, z1, x2, z2, x3, z3, c] of [[0, 0.02, 0.05, 0.1, 0.11, 0.075, 0.085, 0.01, c1], [0, 0, 0.075, 0.004, 0.08, -0.06, 0.03, -0.075, c2]]) {
          const v = [[x0, z0], [x1, z1], [x2, z2], [x3, z3]].map(([x, z], k) => G.v(x * s, seite ? -0.002 : 0, z, k === 2 ? darker(c, 0.35) : c));
          const vorn = (s > 0) === !seite;
          if (vorn) { G.f(v[0], v[1], v[2]); G.f(v[0], v[2], v[3]); } else { G.f(v[0], v[2], v[1]); G.f(v[0], v[3], v[2]); }
        }
      });
      K(g, null, { p: [s * 0.008, 0.602, 0] }, s > 0 ? fb + 1 : fb + 2);
    }
  }
  if (typeof zbSchild3 === 'function') zbSchild3(adder(b, null), cid, lang);
  return { rig, height: Math.max(0.3, P.h * f), family: 'pflanze', blob: 0.2, scale: 1, zpFalter: falter ? fb : 0, zpN: plaetze.length };
}
// --- Ohne Wasser (seit 16.66): Das Wachstum steht, und alles lässt die Blätter hängen ----------------------------------------
// je Saat: wie weit eine Pflanze kippt (Bogenmaß) und wie hoch sie schlaff noch ist (Anteil). Was am Gestell hängt oder einen
// dicken Stiel hat, kippt kaum
const ZP_SCHLAFF = { tomaten: [0.1, 0.74], mais: [0.2, 0.84], sonnenblumen: [0.3, 0.8], kuerbis: [0.14, 0.64], erdbeeren: [0.26, 0.64], beeren: [0.24, 0.74] };
const zpSchlaff = (cid) => ZP_SCHLAFF[cid] || [0.42, 0.7];
const ZP_WELK = new Map();
// Wie schlaff ist Beet nr gerade (0–1)? Es erschlafft in gut zwei Sekunden und richtet sich nach dem Gießen in einer wieder auf
function zpWelk(nr, S, st) {
  if (!S || nr == null || !st || st >= 5) return 0;
  const k = (zh.show ? zh.show.s : 0) * 100 + nr;
  const t = performance.now() / 1000;
  const ziel = S.trocken ? 1 : 0;
  const o = ZP_WELK.get(k);
  if (!o || t < o.t || t - o.t > 1.5) {
    ZP_WELK.set(k, { t, w: ziel });
    return ziel;
  }
  const dt = t - o.t;
  o.t = t;
  o.w = ziel > o.w ? Math.min(ziel, o.w + dt * 0.45) : Math.max(ziel, o.w - dt * 1.1);
  return o.w * o.w * (3 - 2 * o.w);
}
// Bewegung: Wind, Ausweichen vor der Figur, stufenloses Wachsen, kurzes Hochfedern bei einem neuen Stand, Hängen ohne Wasser
function zpBewegen(a, e, st, S) {
  const t = performance.now() / 1000;
  const B = a.bones;
  const M = a.model;
  const hoch = M.height;
  // Lastschutz: ohne Umrisslinie halb so viele Dreiecke
  if (a.meshes.outline) a.meshes.outline.visible = !(typeof LOAD !== 'undefined' && LOAD.level >= 2);
  const lang = !!e.lang;
  const plaetze = zpPlaetze(e.zpCid, lang);
  const p = typeof game !== 'undefined' && game.player;
  const px = p ? p.x * U3 - a.group.position.x : 99;
  const pz = p ? (typeof feetY === 'function' ? feetY(p) : p.y) * U3 - a.group.position.z : 99;
  // am Beet entlang kommt man bis auf 0,8 Kacheln an die Mitte heran
  const nah = Math.abs(lang ? pz : px) < 2.6 && Math.abs(lang ? px : pz) < 1.5;
  const welk = zpWelk(e.zpNr, S, st);
  const [kipp, tief] = zpSchlaff(e.zpCid);
  const wind = (0.028 + 0.03 * Math.min(1.2, hoch)) * (1 - 0.55 * welk);
  const ph = (e.x + e.y) * 0.013;
  for (let i = 0; i < M.zpN; i++) {
    const q = plaetze[i];
    const o = B[i + 1];
    // a: Platz am Beet entlang, damit die Böe von Pflanze zu Pflanze läuft
    const a = lang ? -q.z : q.x;
    const boe = 0.55 + 0.45 * Math.sin(t * 0.43 + ph + a * 0.6);
    let rz = Math.sin(t * 1.55 + ph + a * 1.7) * wind * boe - 0.02 * boe;
    let rx = Math.sin(t * 1.21 + ph * 2 + a * 2.3 + (lang ? q.x : q.z) * 5) * wind * 0.6 * boe;
    if (nah) {
      const dx = q.x - px;
      const dz = q.z - pz;
      const d = Math.hypot(dx, dz) || 0.01;
      if (d < 1.25) {
        const k = (1 - d / 1.25) * 0.46;
        rz -= (dx / d) * k;
        rx += (dz / d) * k;
      }
    }
    if (welk) {
      // jede hängt in ihre eigene Richtung
      const w = zpZufall(i, 11) * 6.283;
      rz += Math.cos(w) * kipp * welk;
      rx += Math.sin(w) * kipp * welk;
    }
    o.rotation.set(rx, 0, rz);
  }
  // stufenlos: innerhalb eines Stands von 88 % auf 108 % (reif 100 %)
  const teil = S ? zpAnteil(S, st) : 1;
  let gr = st >= 5 || st === 0 ? 1 : 0.88 + 0.2 * teil;
  if (a.zpNeu) {
    const u = t - a.zpNeu;
    if (u > 0.9) a.zpNeu = 0;
    else gr *= 1 - 0.32 * Math.exp(-u * 5.5) * Math.cos(u * 13);
  }
  const gb = gr * (1 + 0.08 * welk);
  if (gr !== 1 || welk) for (let i = 0; i < M.zpN; i++) B[i + 1].scale.set(gb, gr * (1 - (1 - tief) * welk), gb);
  // ausgetrocknet: gelbbraun statt grün
  const F = a.mats && a.mats.lit;
  if (F && F.color) {
    F.color.setRGB(1 - 0.06 * welk, 1 - 0.24 * welk, 1 - 0.5 * welk);
    F.emissive.setRGB(0.1 * welk, 0.055 * welk, 0);
  }
  const fb = M.zpFalter;
  // Falter kommen nur, wenn es ihnen gut geht
  if (fb && welk > 0.3) B[fb].scale.set(0.001, 0.001, 0.001);
  else if (fb) {
    const w = t * 0.55 + ph * 3;
    const o = B[fb];
    const x = Math.sin(w) * 1.05 + Math.sin(w * 2.7) * 0.16;
    const z = Math.sin(w * 1.7 + 1) * 0.3;
    o.position.set(lang ? z : x, hoch * (st >= 5 ? 1 : 1.05) + 0.24 + Math.sin(w * 4.1) * 0.08, lang ? -x : z);
    o.rotation.set(0, Math.atan2(Math.cos(w) * 1.05, Math.cos(w * 1.7 + 1) * 0.51) + (lang ? Math.PI / 2 : 0), 0);
    const fl = 0.35 + Math.sin(t * 21 + ph) * 0.8;
    B[fb + 1].rotation.set(0, 0, fl);
    B[fb + 2].rotation.set(0, 0, -fl);
  }
}
// Figur zu einem festen Schlüssel je Beet und Stand (seit 16.49.1): Vorher bekamen bei jeder Änderung im Tal alle Pflanzen
// neue Figuren, und weil je Bild nur wenige neu entstehen (actorFor), war mal dieses, mal jenes Beet für ein Bild leer.
// Ist die Figur des neuen Stands noch nicht gebaut, bleibt die alte so lange stehen.
function zpFigur(bett, key, modell, bau) {
  let a = actorFor(key, modell, bau, true);
  const vorher = zh.pfl3 || (zh.pfl3 = {});
  if (a) {
    // neuer Stand am selben Beet: kurz hochfedern
    if (vorher[bett] !== key) a.zpNeu = performance.now() / 1000;
    vorher[bett] = key;
  } else if (vorher[bett] && actors3.has(vorher[bett])) {
    a = actors3.get(vorher[bett]);
    a.seen = true;
  }
  if (!a) return null;
  resetBones(a);
  a.group.visible = true;
  if (a.blob) a.blob.visible = false;
  a.group.scale.setScalar(1);
  a.group.rotation.set(0, 0, 0);
  return a;
}
// ein Beet zeichnen: Erde und Pflanzen (Aufruf aus syncPlayer3, zuhause.js)
function zhPflanze3(e) {
  const [cid, st0, nass] = e.zhPfl.split(':');
  const P = ZPFL[cid];
  if (!P && cid !== 'leer') return;
  const st = +st0;
  const bett = e.zhBeet || entityKey(e);
  const reihen = P ? P.reihen : 2;
  // längs gestellte Beete haben eigene Modelle (l)
  const l = e.lang ? 'l' : '';
  const er = (nass || 'x') + reihen + l;
  const g = zpFigur(bett + ':erde', bett + ':erde:' + er, 'zherde:' + er, (b) => zpErdeBuild3(b, nass || '', reihen, !!l));
  if (g) g.group.position.set(e.x * U3, ZH_BEET3_Y, e.y * U3);
  if (!P) return;
  const mk = 'zhpfl:' + cid + ':' + st + l;
  const a = zpFigur(bett, bett + ':' + cid + st + l, mk, (b) => zpPflanzeBuild3(b, cid, st, !!l));
  if (!a) return;
  a.group.position.set(e.x * U3, ZH_BEET3_Y, e.y * U3);
  // steht noch die Figur des vorigen Stands da, bleibt sie ruhig (Plätze und Höhe gehören zu ihrem Modell)
  if (a.modelKey !== mk) return;
  e.zpCid = cid;
  const L = zh.show && zh.show.beete;
  const bt = L && e.zpNr != null ? L[e.zpNr] : null;
  zpBewegen(a, e, st, bt ? zhBeetStand(bt) : null);
}

// --- 2D: Bilder der Pflanzen ----------------------------------------------------------------------------------------------
// Erde mit Schild und Pflanzen sind zwei Bilder: So wechselt beim Gießen nur die Erde, und die Pflanzen können sich
// wiegen und stufenlos wachsen. Ursprung unten in der Mitte des Beets, eine Kachel = 32 Punkte. Jede Pflanze bekommt
// eine eigene dunkle Kante (zp2Kante), damit sie sich von ihren Nachbarn abhebt.
const ZP2_BOUNDS = { x: -54, y: -68, w: 108, h: 82 };
const ZP2_ERDE_BOUNDS = { x: -52, y: -26, w: 104, h: 40 };
function zp2Kante(c, farbe, male) {
  const w = c.canvas.width;
  const h = c.canvas.height;
  const t = newCanvas(w, h);
  const x = t.getContext('2d', CPU_CANVAS);
  x.setTransform(c.getTransform());
  x.lineJoin = 'round';
  x.lineCap = 'round';
  male(x);
  const img = x.getImageData(0, 0, w, h);
  const d = img.data;
  const da = new Uint8Array(w * h);
  for (let i = 0, j = 3; i < da.length; i++, j += 4) {
    da[i] = d[j] >= PIX_EDGE ? 1 : 0;
    d[j] = da[i] ? 255 : 0;
  }
  const f = [1, 3, 5].map((i) => parseInt(farbe.slice(i, i + 2), 16));
  for (let y = 0; y < h; y++) for (let q = 0; q < w; q++) {
    const i = y * w + q;
    if (da[i] || !((q > 0 && da[i - 1]) || (q < w - 1 && da[i + 1]) || (y > 0 && da[i - w]) || (y < h - 1 && da[i + w]))) continue;
    d[i * 4] = f[0];
    d[i * 4 + 1] = f[1];
    d[i * 4 + 2] = f[2];
    d[i * 4 + 3] = 255;
  }
  x.setTransform(1, 0, 0, 1, 0, 0);
  x.putImageData(img, 0, 0);
  c.save();
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.drawImage(t, 0, 0);
  c.restore();
}
// Blatt nach oben (a = Drehung) mit dunklem Rand, rechte Hälfte heller
function zp2Blatt(c, x, y, a, l, w, col, rand = 0.7) {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  if (rand) {
    c.fillStyle = darker(col, 0.4);
    c.beginPath();
    c.moveTo(0, rand);
    c.quadraticCurveTo(-w * 1.05 - rand * 2, -l * 0.5, 0, -l - rand);
    c.quadraticCurveTo(w * 1.05 + rand * 2, -l * 0.5, 0, rand);
    c.fill();
  }
  c.fillStyle = col;
  c.beginPath();
  c.moveTo(0, 0);
  c.quadraticCurveTo(-w * 1.05, -l * 0.5, 0, -l);
  c.quadraticCurveTo(w * 1.05, -l * 0.5, 0, 0);
  c.fill();
  c.fillStyle = lighter(col, 0.2);
  c.beginPath();
  c.moveTo(0, 0);
  c.quadraticCurveTo(w * 1.05, -l * 0.5, 0, -l);
  c.closePath();
  c.fill();
  c.restore();
}
// runde Frucht: dunkler Rand unten rechts, heller Fleck oben links
function zp2Kugel(c, x, y, rx, ry, col, glanz = '#ffffff') {
  oval(c, x, y, rx + 0.5, ry + 0.5, darker(col, 0.45));
  oval(c, x, y, rx, ry, darker(col, 0.18));
  oval(c, x - rx * 0.12, y - ry * 0.14, rx * 0.84, ry * 0.82, col);
  if (rx > 1.4) oval(c, x - rx * 0.32, y - ry * 0.4, Math.max(0.75, rx * 0.3), Math.max(0.7, ry * 0.24), mixColor(col, glanz, 0.78));
}
// Fiederwedel: gebogener Halm mit hellen Spitzen
function zp2Wedel(c, x, y, a, l, col) {
  const ex = x + Math.sin(a) * l;
  const ey = y - Math.cos(a) * l;
  const n = 5;
  for (let k = 1; k <= n; k++) {
    const t = 0.22 + (k / n) * 0.72;
    const px = x + (ex - x) * t;
    const py = y + (ey - y) * t + t * t * Math.abs(a) * 1.6;
    const s = 3.7 * (1.2 - t * 0.7) * (l / 15);
    for (const d of [-1, 1]) {
      c.save();
      c.translate(px, py);
      c.rotate(a + d * 1.02);
      oval(c, 0, -s * 0.7, 0.95, s * 0.78, k % 2 ? (d < 0 ? col : lighter(col, 0.2)) : darker(col, 0.2));
      c.restore();
    }
  }
  stroke(c, darker(col, 0.3), 0.8, [[x, y], [x + (ex - x) * 0.6, y + (ey - y) * 0.6]]);
  oval(c, ex, ey + Math.abs(a) * 1.6, 1, 1.4, lighter(col, 0.34));
}
function zp2Bluete(c, x, y, r, col, mitte, n = 5) {
  for (let k = 0; k < n; k++) {
    const a = (k / n) * Math.PI * 2 - 1.57;
    oval(c, x + Math.cos(a) * r * 0.72, y + Math.sin(a) * r * 0.62, r * 0.46, r * 0.42, k % 2 ? col : darker(col, 0.07));
  }
  oval(c, x, y, r * 0.38, r * 0.34, mitte);
}
// Busch aus wenigen großen Blättern: hinten dunkel und hoch, vorn hell und tief. L = [Drehung, Höhe, Länge, Lage 0–2]
function zp2Busch(c, x, y, f, g, breit, L) {
  for (const [a, h, l, q] of L) zp2Blatt(c, x + Math.sin(a) * 2 * f, y - h * f, a, l * f, breit * f, g[q]);
}
const ZP2_BUSCH = [[-0.5, 6, 9, 0], [0.5, 6, 9, 0], [0, 7, 9.5, 0], [-1.35, 3.6, 9, 1], [1.35, 3.6, 9, 1], [-0.85, 4.4, 8.6, 1], [0.85, 4.4, 8.6, 1], [-1.8, 3, 6.6, 2], [1.8, 3, 6.6, 2], [-0.3, 4, 7, 2], [0.32, 4, 7, 2]];
const ZP2_JUNG = [[-0.95, 2, 8, 0], [0.95, 2, 8, 0], [-0.35, 2.4, 8.6, 1], [0.35, 2.4, 8.6, 1], [0, 1.4, 6, 2]];
if (typeof getSprite === 'function') {
  ZPFL.kraeuter.bild = (c, x, y, f, st, i, w) => {
    if (i === 1) {
      zp2Busch(c, x, y, f * 0.86, ['#2f8a24', '#45aa34', '#6cca4a'], 6, st === 2 ? ZP2_JUNG : ZP2_BUSCH);
      if (st >= 4) for (const dx of [-3, 0.4, 3.6]) { stroke(c, '#5a9a3c', 0.8, [[x + dx * 0.6, y - 9], [x + dx, y - 14]]); oval(c, x + dx, y - 15.4, 1.2, 2.5, '#f4ecff'); }
      return;
    }
    if (i === 3) {
      for (const a of [-1.2, 1.2, -0.75, 0.75, -0.3, 0.3]) zp2Wedel(c, x, y, a, 11 * f, Math.abs(a) > 1 ? '#3a8f30' : '#4aa238');
      if (st >= 3) for (const [dx, dy] of [[-6.5, -9.5], [-1.5, -15], [5, -13], [7.8, -7], [-7.6, -4], [1.4, -7.6]].slice(0, st === 3 ? 4 : 6)) {
        stroke(c, '#5a9a3c', 0.8, [[x + dx * 0.4, y - 2], [x + dx * f, y + dy * f]]);
        const r = st === 3 ? 1.9 : st === 4 ? 2.8 : 3.5;
        oval(c, x + dx * f, y + dy * f, r * 1.08, r * 1, '#8a8a78');
        zp2Bluete(c, x + dx * f, y + dy * f, r, '#fdfbf4', '#ffbe1c', 7);
      }
      return;
    }
    for (const a of [-1.35, 1.3, -0.95, 0.9, -0.55, 0.5, -0.1]) zp2Blatt(c, x, y, a, 9 * f, 2.3, Math.abs(a) > 0.9 ? '#4f8a5a' : '#6fa574', 0.5);
    if (st < 3) return;
    const col = st === 3 ? '#a894da' : st === 4 ? '#8a62d2' : '#7436cc';
    const L = [[-0.62, 13], [0.66, 12.5], [-0.4, 16], [0.44, 15.5], [-0.18, 18.5], [0.22, 18], [0.02, 19.5]];
    for (const [a, l] of st === 3 ? L.filter((_, k) => k > 1) : L) {
      const h = l * f * (0.94 + w(l) * 0.12);
      const ex = x + Math.sin(a) * h;
      const ey = y - Math.cos(a) * h;
      stroke(c, '#6a9a58', 0.8, [[x + Math.sin(a) * 3, y - 3], [ex, ey]]);
      const m = st === 3 ? 2 : 4;
      oval(c, ex + Math.sin(a) * m * 0.7, ey - Math.cos(a) * m * 0.7, 2, m * 1.1, darker(col, 0.34));
      for (let k = 0; k < m; k++) oval(c, ex + Math.sin(a) * k * 1.8, ey - Math.cos(a) * k * 1.8, 1.8 - k * 0.3, 0.95, k % 2 ? lighter(col, 0.3) : lighter(col, 0.08));
    }
  };
  ZPFL.moehren.bild = (c, x, y, f, st, i, w) => {
    const r = st === 5 ? 4.3 : st === 4 ? 2.7 : 0;
    const L = st === 2 ? [-0.95, 0.95, 0] : [-1.2, 1.2, -0.72, 0.72, 0];
    L.forEach((a, k) => zp2Wedel(c, x, y - r * 1.15, a + (w(k) - 0.5) * 0.12, (st === 2 ? 14.5 : 16 - Math.abs(a) * 3.4) * f, ['#348c2e', '#348c2e', '#44a436', '#44a436', '#5cba44'][L.length === 3 ? k + 2 : k]));
    if (!r) return;
    const col = st === 5 ? '#ff7d16' : '#ea9450';
    box(c, x - r - 0.5, y - r * 1.4, r * 2 + 1, r * 1.7, r * 0.55, darker(col, 0.42));
    box(c, x - r, y - r * 1.35, r * 2, r * 1.5, r * 0.5, darker(col, 0.14));
    oval(c, x - 0.3, y - r * 0.95, r * 0.86, r * 0.74, col);
    oval(c, x - r * 0.36, y - r * 1.12, r * 0.34, r * 0.24, '#ffd29a');
  };
  ZPFL.zwiebeln.bild = (c, x, y, f, st, i, w) => {
    const r = st === 5 ? 5.2 : st === 4 ? 3.5 : st === 3 ? 2.1 : 0;
    const y0 = y - r * 1.75;
    c.save();
    c.lineCap = 'round';
    for (const [a, k] of [[-0.66, 1], [0.66, 1], [-0.32, 0], [0.34, 0], [0.02, 0]]) {
      const um = k && st === 5;
      const s = a < 0 ? -1 : 1;
      const l = (17.5 - Math.abs(a) * 5) * f;
      for (const [lw, col] of [[2.9, um ? '#6c7a34' : '#2c6a3e'], [1.5, um ? '#b4bc58' : '#62b06a']]) {
        c.strokeStyle = col;
        c.lineWidth = lw;
        c.beginPath();
        c.moveTo(x + a * 2, y0 + 1);
        if (um) c.quadraticCurveTo(x + s * 5, y0 - 11, x + s * 10, y0 - 1.5);
        else c.quadraticCurveTo(x + Math.sin(a) * l * 0.4, y0 - l * 0.6, x + Math.sin(a) * l * 1.05, y0 - Math.cos(a) * l);
        c.stroke();
      }
    }
    c.restore();
    if (r) {
      const col = st === 5 ? '#d28428' : st === 4 ? '#d2a25c' : '#cfcb92';
      poly(c, [[x - r * 0.42, y - r * 1.2], [x + r * 0.42, y - r * 1.2], [x + 0.8, y - r * 2.1], [x - 0.8, y - r * 2.1]], '#c8ae70');
      zp2Kugel(c, x, y - r * 0.72, r, r * 0.88, col, '#fff0c8');
      if (st === 5) for (const d of [-2.6, 0.2, 2.8]) stroke(c, darker(col, 0.3), 0.7, [[x + d * 0.4, y - r * 1.42], [x + d, y - r * 0.7], [x + d * 0.7, y - 0.6]]);
    }
    if (st >= 3 && (i === 2 || i === 5)) {
      stroke(c, '#6aa45c', 1.3, [[x, y0], [x + 1, y - 22 * f]]);
      zp2Kugel(c, x + 1, y - 23 * f, st === 3 ? 2.5 : 3.5, st === 3 ? 2.4 : 3.3, '#e0d4f6');
    }
  };
  ZPFL.kartoffeln.bild = (c, x, y, f, st) => {
    const g = st === 5 ? ['#3d7a2a', '#689a36', '#a3a440'] : ['#256a22', '#37862c', '#54a83c'];
    zp2Busch(c, x, y, f, g, 6.4, st === 2 ? ZP2_JUNG : ZP2_BUSCH);
    if (st >= 3) for (const [dx, dy] of [[-4.5, -11], [3.4, -13], [6.6, -7.4], [-0.6, -8]].slice(0, st === 5 ? 1 : 4)) zp2Bluete(c, x + dx * f, y + dy * f, 2.6, '#fffaff', '#ffb91c');
    if (st >= 4) for (const [dx, dy, rx, ry] of st === 5 ? [[6, 3.4, 3.4, 2.6], [-4.4, 4, 4.1, 3.1], [1.6, 5.4, 3.7, 2.8]] : [[1, 4.2, 2.5, 1.9]]) {
      zp2Kugel(c, x + dx, y + dy, rx, ry, '#c08a48', '#ffe8c0');
      dot(c, x + dx + rx * 0.35, y + dy + 0.3, 0.55, 0.45, '#6a441e');
    }
  };
  ZPFL.beeren.bild = (c, x, y, f, st) => {
    for (const d of [-5, 0, 5]) stroke(c, '#6a4628', 1.4, [[x, y], [x + d * f, y - 8 * f]]);
    const g = ['#256e22', '#37882e', '#55a83e'];
    if (st > 2) for (const [a, l] of [[-0.9, 10], [0.9, 10], [-0.35, 11], [0.35, 11]]) zp2Blatt(c, x + Math.sin(a) * 4 * f, y - 9 * f, a, l * f * 0.9, 6.4 * f, g[0]);
    zp2Busch(c, x, y - 1.5 * f, f * 1.1, g, 6, st === 2 ? ZP2_JUNG : ZP2_BUSCH);
    if (st === 3) for (const [dx, dy] of [[-7, -9], [-1.5, -15], [5, -13], [8, -6], [-4, -4.6], [2.4, -8]]) zp2Bluete(c, x + dx * f, y + dy * f, 2.4, '#ffc4de', '#ffc21e');
    if (st < 4) return;
    const reif = st === 5;
    for (const [dx, dy] of [[0.4, -16.4], [-5.6, -13.2], [6.2, -13.4], [-9, -7.8], [0.6, -10.4], [9.4, -7.4], [-4.4, -5], [4.8, -4.6], [0, -1.4]].slice(0, reif ? 9 : 6)) zp2Kugel(c, x + dx * f, y + dy * f, reif ? 2.9 : 1.8, reif ? 2.8 : 1.7, reif ? '#ffa412' : '#a4c24a', '#fffbe0');
  };
  ZPFL.kuerbis.bild = (c, x, y, f, st, i) => {
    if (st >= 3 && i < 2) stroke(c, '#5c9234', 1.4, [[x + 4, y - 1], [x + 13, y - 3], [x + 24, y + 1]]);
    for (const [a, l, col] of [[-1.35, 10.5, '#2f7d28'], [1.3, 10.5, '#2f7d28'], [-0.75, 12.5, '#439a34'], [0.8, 12.5, '#439a34'], [0.02, 13.5, '#5fb244']]) {
      const bx = x + Math.sin(a) * 3 * f;
      const by = y - 3 - Math.cos(a) * 2 * f;
      zp2Blatt(c, bx, by, a, l * f, 9 * f, col);
      stroke(c, lighter(col, 0.36), 0.6, [[bx, by], [bx + Math.sin(a) * l * f * 0.7, by - Math.cos(a) * l * f * 0.7]]);
    }
    if (st === 3) for (const [dx, dy] of [[-6, -4], [6.5, -3]]) zp2Bluete(c, x + dx, y + dy, 4.4, '#ffb81e', '#e8780e');
    if (st < 4) return;
    const k = st === 5 ? [1.12, 1.26, 1.06][i % 3] : 0.62;
    const col = st === 5 ? ['#f27a14', '#fb8c1c', '#e86e12'][i % 3] : '#8aa83c';
    const cy = y - 4.4 * k + 1.5;
    oval(c, x, cy, 10.2 * k, 7 * k, darker(col, 0.46));
    for (const [dx, rx, d] of [[-6, 3.8, 0.2], [6, 3.8, 0.28], [-3.4, 3.8, 0.06], [3.4, 3.8, 0.14], [0, 3.4, 0]]) oval(c, x + dx * k, cy + Math.abs(dx) * 0.05 * k, rx * k, 6.4 * k, d ? darker(col, d) : lighter(col, 0.06));
    for (const dx of [-4.9, -1.8, 1.8, 4.9]) stroke(c, darker(col, 0.42), 0.8, [[x + dx * 0.5 * k, cy - 5.6 * k], [x + dx * k, cy], [x + dx * 0.6 * k, cy + 5.4 * k]]);
    oval(c, x - 3.4 * k, cy - 3.2 * k, 1.6 * k, 1.1 * k, mixColor(col, '#fff4d0', 0.75));
    poly(c, [[x - 1.5 * k, cy - 5.2 * k], [x + 1.5 * k, cy - 5.2 * k], [x + 2.8 * k, cy - 9.6 * k], [x + 0.6 * k, cy - 9.8 * k]], '#6a8232');
  };
  ZPFL.erdbeeren.bild = (c, x, y, f, st) => {
    for (const [a, l] of [[-1.25, 8], [1.25, 8], [-0.5, 9.4], [0.5, 9.4]]) {
      const ex = x + Math.sin(a) * l * f;
      const ey = y - 1 - Math.cos(a) * l * 0.62 * f;
      stroke(c, '#5c9a3c', 1, [[x, y], [ex, ey]]);
      for (const d of [-1, 1, 0]) zp2Blatt(c, ex, ey, a * 0.8 + d, 6 * f, 5 * f, d ? '#2c7a2a' : '#48a038', 0.5);
    }
    zp2Blatt(c, x, y - 1, 0, 6.4 * f, 5.4 * f, '#5cb246', 0.5);
    if (st === 3) for (const [dx, dy] of [[-6.6, 0.6], [0, 2.4], [6.8, 0.4], [3, -8.4]]) zp2Bluete(c, x + dx, y + dy, 2.9, '#ffffff', '#ffc222');
    if (st < 4) return;
    const reif = st === 5;
    for (const [dx, dy, k] of [[-8, 0.2, 0], [7.8, 0, 1], [-2.9, 2.6, 1], [3, 3, 0]].slice(0, reif ? 4 : 3)) {
      const s = reif ? 1.12 : 0.72;
      const col = reif ? (k ? '#dc1626' : '#f0242e') : k ? '#dcde96' : '#eebc98';
      const px = x + dx;
      const py = y + dy;
      poly(c, [[px - 3.9 * s, py - 2.4 * s], [px + 3.9 * s, py - 2.4 * s], [px + 0.8 * s, py + 4.4 * s], [px - 0.8 * s, py + 4.4 * s]], darker(col, 0.45));
      poly(c, [[px - 3.2 * s, py - 2.2 * s], [px + 3.2 * s, py - 2.2 * s], [px + 0.5 * s, py + 3.7 * s], [px - 0.5 * s, py + 3.7 * s]], darker(col, 0.12));
      oval(c, px, py - 1.8 * s, 3.2 * s, 2.1 * s, col);
      poly(c, [[px - 2.8 * s, py - 1.4 * s], [px + 2 * s, py - 1.4 * s], [px, py + 2.6 * s]], col);
      if (reif) for (const [qx, qy] of [[-1.5, -1.2], [1, -0.7], [-0.2, 1.2]]) dot(c, px + qx, py + qy, 0.6, 0.65, '#ffd860');
      for (const a of [-1.3, 0, 1.3]) zp2Blatt(c, px, py - 3.2 * s, a, 3 * s, 2.2, '#459a32', 0);
    }
  };
  ZPFL.erdbeeren.beet2 = (c, st, w) => {
    if (st < 2) return;
    for (let k = 0; k < 40; k++) {
      const x = -39 + w(k) * 78;
      const y = -7 + w(k + 60) * 13;
      const a = w(k + 120) * 3.1;
      stroke(c, ['#dcbc68', '#b89450', '#ead28a'][k % 3], 0.9, [[x - Math.cos(a) * 2.8, y - Math.sin(a) * 1.4], [x + Math.cos(a) * 2.8, y + Math.sin(a) * 1.4]]);
    }
  };
  ZPFL.tomaten.beet2 = (c, st) => {
    if (st < 1) return;
    for (const x of [-40, 0.5, 41]) {
      box(c, x - 1.4, -36, 2.8, 36, 0.6, '#74502e');
      box(c, x - 1.4, -36, 1.2, 36, 0.5, '#a87848');
    }
    for (const y of [-17, -32]) { box(c, -41, y, 83, 2.2, 0.6, '#74502e'); box(c, -41, y, 83, 1, 0.4, '#b98654'); }
  };
  ZPFL.tomaten.bild = (c, x, y, f, st, i, w) => {
    const H = 32 * f;
    stroke(c, '#4f8a32', 1.8, [[x, y], [x + 1, y - H * 0.4], [x - 0.8, y - H * 0.72], [x + 0.4, y - H]]);
    const n = st === 2 ? 6 : 11;
    for (let k = 0; k < n; k++) {
      const s = k % 2 ? 1 : -1;
      const t = k / n;
      zp2Blatt(c, x + s * 0.6, y - H * (0.08 + t * 0.9), s * (1.25 - t * 0.6) + (w(k) - 0.5) * 0.3, (11 - t * 3.4) * Math.min(1, f + 0.2), 5.8, ['#256a24', '#37862e', '#54a63e'][Math.min(2, Math.floor(t * 3))]);
    }
    const T = [[-4.4, 0.14], [4.8, 0.36], [-4, 0.58], [3.8, 0.79]];
    if (st === 3) for (const [dx, h] of T) zp2Bluete(c, x + dx, y - H * h, 2.6, '#ffd628', '#f09010');
    if (st < 4) return;
    const reif = st === 5;
    T.slice(0, reif ? 4 : 3).forEach(([dx, h], k) => {
      const col = reif ? ['#ea2412', '#d61a14', '#fb3a16'] : ['#7cb03a', '#96be46', '#6ca232'];
      const r = reif ? 3.3 : 2.2;
      (k === 3 ? [[0, 0]] : [[2.9, 1.6], [-2.7, 2]]).forEach(([ox, oy], j) => {
        const px = x + dx + ox * (r / 3.3);
        const py = y - H * h + oy * (r / 3.3);
        zp2Kugel(c, px, py, r, r * 0.92, col[(j + k) % 3], '#fff0e0');
        for (const a of [-1.2, 0, 1.2]) zp2Blatt(c, px, py - r * 0.72, a, 2, 1.3, '#3c8a2c', 0);
      });
    });
  };
  ZPFL.mais.bild = (c, x, y, f, st, i, w) => {
    const H = 45 * f * (0.94 + w(1) * 0.12);
    box(c, x - 1.6, y - H, 3.2, H, 0.8, '#4c7a28');
    box(c, x - 1.2, y - H, 1.2, H, 0.5, '#84ba4c');
    c.save();
    c.lineCap = 'round';
    const n = st === 2 ? 4 : 6;
    for (let k = 0; k < n; k++) {
      const t = k / n;
      const h = y - H * (0.1 + t * 0.78);
      const s = (k + i) % 2 ? 1 : -1;
      const l = (14.5 - Math.abs(t - 0.35) * 8) * Math.min(1, f + 0.15);
      const col = ['#33802a', '#469a34', '#66b444'][Math.min(2, Math.floor(t * 3))];
      for (const [lw, fa, en] of [[4, darker(col, 0.42), 1], [2.7, col, 0.98], [1, lighter(col, 0.36), 0.7]]) {
        c.strokeStyle = fa;
        c.lineWidth = lw;
        c.beginPath();
        c.moveTo(x, h);
        c.quadraticCurveTo(x + s * l * 0.5, h - l * 0.74, x + s * l * en, h + l * (en > 0.8 ? 0.3 : -0.14));
        c.stroke();
      }
    }
    c.restore();
    if (st >= 3) for (const a of [-0.8, 0.8, -0.4, 0.4, 0]) zp2Blatt(c, x, y - H + 1, a, 8.4 * f, 1.8, st === 5 ? '#d8a83e' : st === 4 ? '#c6ba54' : '#a2ba5e', 0.4);
    if (st < 4) return;
    for (const [h, s0] of st === 5 ? [[0.32, 1], [0.55, -1]] : [[0.42, 1]]) {
      const s = i % 2 ? -s0 : s0;
      c.save();
      c.translate(x + s * 2.4, y - H * h);
      c.rotate(s * 0.42);
      if (st === 5) {
        oval(c, 0, -4.8, 3.6, 6.7, '#7a4a08');
        oval(c, 0, -4.8, 3, 6.1, '#d88e10');
        oval(c, -0.4, -5, 2.3, 5.4, '#ffce26');
        for (let q = 0; q < 6; q++) for (const d of [-1.3, 0.5]) dot(c, d + (q % 2) * 0.8, -9 + q * 1.6, 0.6, 0.5, '#e09a10');
        zp2Blatt(c, -1, 2, -0.62, 8.6, 3.4, '#76a63e');
        zp2Blatt(c, 1, 2, 0.62, 8.6, 3.4, '#8cba4c');
        for (const d of [-0.5, 0, 0.5]) stroke(c, '#8a4420', 0.9, [[0, -10], [d * 3.6, -13]]);
      } else {
        zp2Blatt(c, 0, 2, 0, 12, 5, '#8cba4c');
        for (const d of [-0.5, 0, 0.5]) stroke(c, '#dcb890', 0.9, [[0, -9], [d * 3, -12]]);
      }
      c.restore();
    }
  };
  ZPFL.sonnenblumen.bild = (c, x, y, f, st, i, w) => {
    const H = (40 + w(1) * 8) * f;
    box(c, x - 1.7, y - H, 3.4, H, 0.8, '#3f6e24');
    box(c, x - 1.2, y - H, 1.3, H, 0.5, '#74b044');
    const n = st === 2 ? 4 : 6;
    for (let k = 0; k < n; k++) {
      const s = (k + i) % 2 ? 1 : -1;
      const t = k / n;
      zp2Blatt(c, x + s * 1.2, y - H * (0.1 + t * 0.74), s * 1.12, (12 - t * 3) * Math.min(1, f + 0.15), 9 * Math.min(1, f + 0.15), ['#2c7628', '#3f9032', '#58aa40'][Math.min(2, Math.floor(t * 3))]);
    }
    const cy = y - H - 1;
    if (st === 3) {
      zp2Kugel(c, x, cy, 4.2, 3.8, '#62a836');
      for (const a of [-0.9, 0.9, -0.3, 0.3]) zp2Blatt(c, x, cy - 0.6, a, 5.8, 2.6, '#8cc04a', 0.4);
    } else if (st === 4) {
      for (const a of [-1.5, 1.5, -1, 1, -0.5, 0.5, 0]) zp2Blatt(c, x, cy, a, 9.2, 4, '#ffc31e', 0.5);
      oval(c, x, cy + 0.6, 4.2, 3, '#7a4c1e');
      for (const a of [-1.2, 1.2, -0.4, 0.4]) zp2Blatt(c, x, cy + 3.6, a, 4.8, 2.6, '#4f8a30', 0.4);
    } else if (st === 5) {
      for (let l = 0; l < 2; l++) for (let k = 0; k < 12; k++) zp2Blatt(c, x, cy, ((k + l * 0.5) / 12) * Math.PI * 2, l ? 9.6 : 11.4, 4, l ? '#ffc928' : '#ee9e10', l ? 0.4 : 0.5);
      oval(c, x, cy, 5.8, 5.5, '#3a1e0a');
      oval(c, x, cy, 5, 4.7, '#6e431c');
      oval(c, x, cy, 3.2, 3, '#4a2a10');
      for (let k = 0; k < 9; k++) dot(c, x + Math.cos(k * 0.698) * 4.1, cy + Math.sin(k * 0.698) * 3.8, 0.65, 0.6, '#c98a34');
      dot(c, x - 1.1, cy - 1.1, 1, 0.8, '#8a5a26');
    }
  };
}
// Erde mit ein oder zwei Dämmen und Schild; Pflanzen eines Beets (hintere Reihe zuerst)
function zp2Erde(cid, nass) {
  const E = ZP_ERDE[nass] || ZP_ERDE[''];
  const eine = ZPFL[cid] && ZPFL[cid].reihen === 1;
  return (c) => {
    for (const [y, h] of eine ? [[-2, 8.4]] : [[-4.6, 4], [2.2, 4]]) {
      box(c, -42.5, y - h / 2 - 0.6, 85, h + 1.6, 2.4, E[2]);
      box(c, -42, y - h / 2 - 0.8, 84, h, 1.8, E[0]);
      for (let k = 0; k < 22; k++) box(c, -41 + k * 3.8 + zpZufall(k, h) * 2, y - h / 2 - 0.6 + zpZufall(k, h + y) * (h - 1.6), 1.8, 1, 0.4, k % 3 ? E[1] : E[2]);
    }
    if (nass === 'n') for (const [x, y, w] of eine ? [[-26, -8.6, 12], [16, -8.6, 14], [-10, 3.6, 13], [27, 3.6, 10]] : [[-26, -1.4, 9], [-3, -1.4, 7], [22, -1.4, 11]]) {
      box(c, x - w / 2, y - 0.6, w, 1.5, 0.5, '#465a70');
      box(c, x - w / 4, y - 0.6, w / 2.4, 0.8, 0.3, '#9ab4cc');
    }
    else if (nass === 't') for (let k = 0; k < 8; k++) stroke(c, E[2], 0.8, [[-36 + k * 10, k % 2 ? -4.6 : 1], [-32 + k * 10, k % 2 ? -3.2 : 2.2]]);
    if (typeof zbSchild2 === 'function' && cid !== 'leer') zbSchild2(c, cid);
  };
}
// schlaffe Pflanze: um ihren Fuß (x, y) gekippt und zusammengesunken, danach gelbbraun überzogen
function zp2Kippen(k, x, y, cid, z) {
  const [kipp, tief] = zpSchlaff(cid);
  k.translate(x, y);
  k.transform(1.06, 0, (zpZufall(z, 11) < 0.5 ? -1 : 1) * (0.7 + zpZufall(z, 12) * 0.6) * kipp, tief, 0, 0);
  k.translate(-x, -y);
}
function zp2Trocken(k) {
  k.globalCompositeOperation = 'source-atop';
  k.fillStyle = 'rgba(178,138,56,0.42)';
  k.fillRect(-400, -400, 800, 800);
  k.globalCompositeOperation = 'source-over';
}
function zp2Pflanzen(cid, st, schlaff) {
  const P = ZPFL[cid];
  const nr = zpNr(cid) + 1;
  const f = ZPS.hoehe[st];
  return (c) => {
    if (P.beet2) P.beet2(c, st, (k) => zpZufall(nr * 77, k));
    const L = zpPlaetze(cid).map((q, i) => ({ q, i })).sort((a, b) => a.q.z - b.q.z);
    for (const { q, i } of L) {
      const x = q.x * 32;
      const y = (P.reihen === 1 ? -0.4 : -1.6) + q.z * 23;
      const w = (k) => zpZufall(nr * 131 + i * 17, k);
      if (st === 0) {
        const korn = (typeof ZS !== 'undefined' && ZS.saat[cid] && ZS.saat[cid][1]) || '#e8d8a0';
        oval(c, x, y, 4, 2, '#24160c');
        for (const d of [-1.9, 0.1, 2]) oval(c, x + d, y - 0.3 + (d > 0 ? 0.5 : 0), 0.95, 0.75, lighter(korn, d > 1 ? 0.25 : 0.05));
        continue;
      }
      zp2Kante(c, '#1a2412', (k) => {
        if (schlaff) zp2Kippen(k, x, y, cid, nr * 131 + i * 17);
        if (st === 1) {
          const g = (typeof ZB_FARBE !== 'undefined' && cid !== 'sonnenblumen' && ZB_FARBE[cid] && ZB_FARBE[cid][1]) || '#5aa83a';
          stroke(k, '#74b446', 1.3, [[x, y], [x, y - 3.6]]);
          zp2Blatt(k, x, y - 3, -1.15, 5.6, 4.2, g, 0);
          zp2Blatt(k, x, y - 3, 1.15, 5.6, 4.2, lighter(g, 0.12), 0);
          zp2Blatt(k, x, y - 3, 0.1, 4.6, 2.8, lighter(g, 0.24), 0);
        } else P.bild(k, x, y, f, st, i, w);
        if (schlaff) zp2Trocken(k);
      });
    }
  };
}
// kleiner Falter über blühenden Beeten (Pixel wie die Bilder)
function zp2Falter(ctx, x, y, cid, t, ph) {
  const [c1, c2] = ZPFL[cid].falter;
  const w = t * 0.55 + ph;
  const fx = x + Math.sin(w) * 33 + Math.sin(w * 2.7) * 5;
  const fy = y + Math.sin(w * 1.7 + 1) * 6 + Math.sin(w * 4.1) * 3;
  const auf = Math.abs(Math.sin(t * 11 + ph));
  const u = 1 / PIX.units;
  ctx.fillStyle = 'rgba(20,14,10,0.9)';
  ctx.fillRect(fx - u / 2, fy - u * 1.5, u, u * 4);
  for (const s of [-1, 1]) {
    const b = (1 + 2.6 * auf) * u;
    ctx.fillStyle = c1;
    ctx.fillRect(s > 0 ? fx + u / 2 : fx - u / 2 - b, fy - u * 2, b, u * 2);
    ctx.fillStyle = c2;
    ctx.fillRect(s > 0 ? fx + u / 2 : fx - u / 2 - b * 0.7, fy, b * 0.7, u * 1.5);
  }
}
// [welk 0–1, hängt schon?, Höhe des Bildes]
function zp2Welk(cid, nr, S, st) {
  const welk = zpWelk(nr, S, st);
  const tief = zpSchlaff(cid)[1];
  return [welk, welk > 0.5, (1 - (1 - tief) * welk) / (welk > 0.5 ? tief : 1)];
}
function zpZeichne2(ctx, o) {
  const [cid, st0, nass] = o.pfl.split(':');
  const st = +st0;
  if (!ZPFL[cid]) return;
  const erde = getSprite('zherde:' + cid + ':' + (nass || 'x'), ZP2_ERDE_BOUNDS, zp2Erde(cid, nass || ''));
  if (erde) ctx.drawImage(erde.img, o.x + ZP2_ERDE_BOUNDS.x, o.y0 + ZP2_ERDE_BOUNDS.y, ZP2_ERDE_BOUNDS.w, ZP2_ERDE_BOUNDS.h);
  const L = zh.show && zh.show.beete;
  const b = L && o.zpNr != null ? L[o.zpNr] : null;
  const S = b ? zhBeetStand(b) : null;
  // ohne Wasser: ab der Hälfte das Bild mit hängenden Blättern; die Höhe läuft durch, damit nichts springt
  const [welk, schlaff, hoch] = zp2Welk(cid, o.zpNr, S, st);
  const sp = getSprite('zhpfl2:' + cid + ':' + st + (schlaff ? ':w' : ''), ZP2_BOUNDS, zp2Pflanzen(cid, st, schlaff));
  if (!sp) return;
  const t = performance.now() / 1000;
  const ph = (o.x + o.y) * 0.013;
  const gr = st >= 5 || st === 0 || !S ? 1 : 0.9 + 0.17 * zpAnteil(S, st);
  const boe = 0.55 + 0.45 * Math.sin(t * 0.43 + ph);
  const neig = st >= 2 ? Math.sin(t * 1.55 + ph) * 0.03 * boe * (1 - 0.6 * welk) : 0;
  ctx.save();
  ctx.translate(o.x, o.y0);
  ctx.transform(1, 0, neig, gr * hoch, 0, 0);
  ctx.drawImage(sp.img, ZP2_BOUNDS.x, ZP2_BOUNDS.y, ZP2_BOUNDS.w, ZP2_BOUNDS.h);
  ctx.restore();
  if (!schlaff && (st === 3 || (st >= 4 && (cid === 'kraeuter' || cid === 'sonnenblumen')))) zp2Falter(ctx, o.x, o.y0 - 12 - ZPFL[cid].h * 24 * ZPS.hoehe[st], cid, t, ph * 3);
}
if (typeof drawWorldObject === 'function') {
  const _zpDrawWorldObject = drawWorldObject;
  // eslint-disable-next-line no-global-assign
  drawWorldObject = function (ctx, o) {
    if (o && o.worldObj === 'zhpfl') return zpZeichne2(ctx, o);
    return _zpDrawWorldObject(ctx, o);
  };
}

// --- Funken über reifen Beeten (Teilchen, 3D und 2D) ----------------------------------------------------------------------
// viermal je Sekunde aus zhTick: im Schnitt alle zwei Sekunden ein Funke je reifem Beet in der Nähe
function zpFunkeln() {
  const p = game.player;
  const Z = zh.show;
  if (!p || !Z || !Z.beete || typeof particles !== 'function') return;
  Z.beete.forEach((b, i) => {
    if (!b || Math.random() > 0.14 || !zhBeetStand(b).reif) return;
    const B = zhBeetAt(Z.s, i);
    if (Math.abs(B.x - p.x) > 13 * TILE || Math.abs(B.y - p.y) > 9 * TILE) return;
    const L = zpPlaetze(b.c, B.lang);
    const q = L[Math.floor(Math.random() * L.length)];
    const h = ZPFL[b.c].h;
    particles(B.x + q.x * TILE + (Math.random() - 0.5) * 8, B.y + q.z * TILE - (0.3 + h * 0.6) * TILE * 0.8, {
      count: 1, color: Math.random() < 0.5 ? '#fff2b0' : '#ffd65a', angle: -Math.PI / 2, spread: 0.5, speed: [12, 20], life: [0.7, 1], size: [1.8, 2.6], gravity: -10
    });
  });
}
