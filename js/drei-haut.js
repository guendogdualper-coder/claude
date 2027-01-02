'use strict';
// Haut der großen Monster in 3D (seit 16.77): Schuppen, Fell, Fels und Flughäute als feines Relief auf dem Körper.
// Bisher hatten alle Figuren glatte, einfarbige Flächen – bei einem Drachen, der das halbe Bild füllt, wirkte das wie
// Knete. Das Relief kommt aus einem kleinen, selbst gerechneten Kachelbild (hautTex3), das der Shader von drei Seiten auf
// den Körper legt (kein Aufwickeln der Fläche nötig, keine Nähte). Es klebt an der Ruhelage der Ecken und wandert deshalb
// mit der Haut, wenn sich Hals, Beine oder Flügel biegen.
// Je Ecke sagt das Merkmal „haut“, was dort ist: x Stärke der Schuppen, y Glut in den Fugen (Lava, Kristalladern),
// z Flughaut (Licht scheint durch, feine Adern), w frei. Formen ohne das Merkmal bleiben glatt wie bisher.
// Kosten: drei Bildzugriffe je Bildpunkt der Figur, eine eigene Shader-Variante (in warmPrograms vorab übersetzt).

const HAUT3_N = 256;
const HAUT_ZEIT3 = { value: 0 };
const HAUT_TEX3 = new Map();

// Zellen (Schuppen) kachelbar über das Bild verteilt: Reihen halb versetzt, jede Zelle etwas verrückt
function hautZellen3(nx, ny, jit, rnd) {
  const L = [];
  for (let j = 0; j < ny; j++) {
    for (let i = 0; i < nx; i++) L.push([(i + (j % 2) * 0.5 + 0.5 + (rnd() - 0.5) * jit) / nx, (j + 0.5 + (rnd() - 0.5) * jit) / ny, rnd()]);
  }
  return { L, nx, ny };
}
// nächste und zweitnächste Zelle zu (u, v), beide 0…1 und am Rand umlaufend: [Abstand 1, Abstand 2, du, dv, Zufallswert]
const _hz = [0, 0, 0, 0, 0];
function hautNah3(Z, u, v) {
  const { L, nx, ny } = Z;
  const j0 = Math.floor(v * ny);
  let d1 = 9, d2 = 9, du = 0, dv = 0, r = 0;
  for (let b = -1; b <= 1; b++) {
    const j = ((j0 + b) % ny + ny) % ny;
    const i0 = Math.floor(u * nx - (j % 2) * 0.5);
    for (let a = -1; a <= 1; a++) {
      const c = L[j * nx + ((i0 + a) % nx + nx) % nx];
      let x = u - c[0], y = v - c[1];
      x -= Math.round(x);
      y -= Math.round(y);
      const X = x * nx, Y = y * ny;
      const d = Math.sqrt(X * X + Y * Y);
      if (d < d1) { d2 = d1; d1 = d; du = X; dv = Y; r = c[2]; } else if (d < d2) d2 = d;
    }
  }
  _hz[0] = d1; _hz[1] = d2; _hz[2] = du; _hz[3] = dv; _hz[4] = r;
  return _hz;
}
// Haare des Fells an der Stelle u, v des Kachelbilds → _hf [Höhe, Helligkeit]
const _hf = new Float32Array(2);
const HAUT_HAAR3 = [[9, 3, 0.55, 0.2], [22, 5, 0.75, 0.26], [46, 8, 0.6, 0.2]]; // [Reihen, Haare je Reihe, Höhe, Helligkeit]
let HAUT_HAAR_Z3 = null; // Zufallszahlen je Haar: [Größe][Reihe * 9 + Haar], Platz 8 = Versatz der Reihe
function hautHaare3(u, v) {
  const TAU = Math.PI * 2;
  if (!HAUT_HAAR_Z3) {
    let s = 4211;
    const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    HAUT_HAAR_Z3 = HAUT_HAAR3.map((L) => Float32Array.from({ length: L[0] * 9 }, rnd));
  }
  const w1 = 0.02 * Math.sin(TAU * (u * 2 + v)), w2 = 0.02 * Math.cos(TAU * (u * 2 + v)), w3 = 0.009 * Math.sin(TAU * (u * 5 - v * 2));
  let h = 0, b = 1;
  for (let l = 0; l < 3; l++) {
    const L = HAUT_HAAR3[l], nv = L[0], nu = L[1], Z = HAUT_HAAR_Z3[l];
    // leicht gewellt, je Größe anders (die Welle passt an den Rändern der Kachel zusammen)
    let y = v + (l === 0 ? w1 : l === 1 ? w2 : -w1) + w3;
    y = (y - Math.floor(y)) * nv;
    const yr = Math.floor(y), yf = y - yr;
    let best = 0, hell = 0;
    for (let d = -1; d <= 1; d++) {
      const r = (yr + d + nv) % nv, x = u * nu + Z[r * 9 + 8], c = Math.floor(x), f = 1 - (x - c); // f: 0 Wurzel, 1 Spitze
      const q = Z[r * 9 + (c % nu)], a = yf - d - 0.5 - (q - 0.5) * 0.7 * f;
      const w = (0.95 - 0.35 * q) * Math.sqrt(1 - f) * Math.min(1, 0.45 + f * 3);
      const p = 1 - (a < 0 ? -a : a) / (w > 0.02 ? w : 0.02);
      if (p <= 0) continue;
      const hh = Math.sqrt(p) * (0.35 + 0.65 * f);
      if (hh > best) { best = hh; hell = (q - 0.5) * 1.3 + 0.5 * (f - 0.4) + 0.5 * Math.min(1, p * 2) - 0.35; }
    }
    h += best * L[2] / (1 + l);
    b *= 1 + L[3] * (best > 0 ? hell : -0.9);
  }
  _hf[0] = h;
  _hf[1] = Math.max(0.35, Math.min(1.13, 0.94 * b));
}
const hautStufe3 = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// Kachelbild: R, G Neigung der Fläche, B Hell/Dunkel (Fugen dunkel), A feine Adern
// art 'schuppen': dachziegelartig – vorn (+u) flach, hinten steil und dunkel abgesetzt; 'fels': kantige Brocken mit Rissen;
// 'fell': kurze, gekämmte Strähnen nach hinten; 'feder': schmale, überlappende Lagen; 'leder': kleine Narben und Falten;
// 'haut': Poren und feine Falten (Riesen, Orks, Dämonen); 'glutrisse': Haut mit einem Netz aufgeplatzter Risse;
// 'stoff': Leinen und Wolle – Kette und Schuss, dazu weiche Knitter (Menschen, seit 16.90); 'ketten': Kettenhemd aus
// ineinandergreifenden Ringen
function hautTex3(art = 'schuppen') {
  const t = HAUT_TEX3.get(art);
  if (t) return t;
  for (const g = hautSchritte3(art, 1e9); !g.next().done;);
  return HAUT_TEX3.get(art);
}
// Das Kachelbild in Häppchen von etwa slice ms: es entsteht mit dem Vorbauen der Figur (modelSteps3 über info.hautArt),
// lange bevor sie ins Bild kommt. Am Stück wären es am Handy gut 100 ms Stillstand beim ersten Drachen
function* hautSchritte3(art = 'schuppen', slice = 3) {
  if (HAUT_TEX3.has(art)) return;
  let t0 = performance.now();
  const N = HAUT3_N;
  let s = 7919 + art.length * 131;
  const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const H = new Float32Array(N * N), B = new Float32Array(N * N), A = new Float32Array(N * N);
  const Z = art === 'feder' ? hautZellen3(5, 9, 0.25, rnd) : art === 'fels' ? hautZellen3(4, 4, 0.95, rnd)
    : art === 'leder' ? hautZellen3(14, 14, 0.8, rnd) : art === 'haut' || art === 'glutrisse' ? hautZellen3(24, 24, 1, rnd) : hautZellen3(7, 8, 0.42, rnd);
  const Y = hautZellen3(3, 3, 0.8, rnd), Y2 = hautZellen3(7, 7, 0.8, rnd);
  const TAU = Math.PI * 2, faden = art === 'stoff' ? Float32Array.from({ length: 80 }, rnd) : null;
  for (let y = 0; y < N; y++) {
    if (performance.now() - t0 > slice) {
      yield;
      t0 = performance.now();
    }
    for (let x = 0; x < N; x++) {
      const u = x / N, v = y / N, i = y * N + x;
      // leicht verzogenes Raster, damit nichts wie mit dem Lineal gezogen wirkt
      const uu = u + 0.012 * Math.sin(TAU * (v * 2 + u)) , vv = v + 0.012 * Math.sin(TAU * (u * 2 - v));
      const q = art === 'fell' || faden || art === 'ketten' ? _hz : hautNah3(Z, ((uu % 1) + 1) % 1, ((vv % 1) + 1) % 1);
      const e = q[1] - q[0], q4 = q[4];
      if (art === 'fell') {
        // Fell (seit 16.79): Haare in drei Größen übereinander – breite Locken, Strähnen, feine Haare. Jedes Haar wächst
        // unter dem Nachbarn davor hervor (+u) und läuft nach hinten spitz aus
        hautHaare3(u, v);
        H[i] = _hf[0];
        B[i] = _hf[1];
      } else if (faden) {
        // Gewebe: Fäden über- und untereinander, jeder etwas anders dick und hell; darüber weiche Knitter und Flecken
        const p = u * 40 + 0.22 * Math.sin(TAU * (v * 3 + u)), r = v * 40 + 0.22 * Math.sin(TAU * (u * 2 - v)), pi = Math.floor(p), ri = Math.floor(r), oben = (pi + ri) & 1;
        const a = p - pi - 0.5, b = r - ri - 0.5, quer = oben ? a : b, lang = oben ? b : a, z = faden[oben ? ((pi % 40) + 40) % 40 : 40 + ((ri % 40) + 40) % 40];
        const rund = Math.sqrt(Math.max(0, 1 - quer * quer * (3.6 + 1.6 * z)));
        const kn = Math.sin(TAU * (u * 2 + v + 0.3 * Math.sin(TAU * (v * 2 - u)))), k2 = Math.sin(TAU * (v * 3 - u * 2 + 0.25 * Math.sin(TAU * (u * 3 + v))));
        H[i] = 0.2 * rund * (1 - 1.5 * lang * lang) + 0.32 * kn * kn * kn;
        B[i] = (0.76 + 0.24 * rund) * (0.95 + 0.1 * z) * (1 + 0.045 * kn + 0.035 * k2);
      } else if (art === 'ketten') {
        // Kettenhemd: Reihen von Ringen, halb versetzt; jeder Ring liegt mit einer Seite über, mit der anderen unter den Nachbarn
        const j0 = Math.floor(v * 20);
        let h = -1;
        for (let j = j0 - 1; j <= j0 + 1; j++) {
          const vs = (((j % 2) + 2) % 2) * 0.5, i0 = Math.floor(u * 16 - vs), y0 = (v * 20 - j - 0.5) * 0.92;
          for (let i2 = i0 - 1; i2 <= i0 + 1; i2++) {
            const x0 = u * 16 - vs - i2 - 0.5, ab = Math.abs(Math.sqrt(x0 * x0 + y0 * y0) - 0.6) / 0.19;
            if (ab < 1) h = Math.max(h, Math.sqrt(1 - ab * ab) * 0.6 + 0.4 * x0 * (vs ? 1 : -1) + 0.25 * y0);
          }
        }
        H[i] = h < -0.5 ? -0.35 : 0.3 * h;
        B[i] = h < -0.5 ? 0.3 : 0.62 + 0.42 * Math.max(0, h);
      } else if (art === 'feder') {
        const rund = Math.max(0, 1 - q[3] * q[3] * 2.4);
        H[i] = hautStufe3(0, 0.3, e) * (0.45 + 0.55 * rund) - 0.5 * q[2];
        B[i] = (0.72 + 0.28 * hautStufe3(0.02, 0.3, e)) * (0.88 + 0.2 * q[4]) * (1 + 0.16 * q[2]);
      } else if (art === 'fels') {
        // Brocken mit leicht gekippter Fläche, dazwischen tiefe Risse, darauf Körnung
        const k = Math.sin(TAU * (u * 11 + 0.3 * Math.sin(TAU * v * 5))) * Math.sin(TAU * (v * 13 + 0.3 * Math.sin(TAU * u * 4)));
        H[i] = 1.5 * hautStufe3(0, 0.12, e) + (q[4] - 0.5) * 1.2 * q[2] + (((q[4] * 7) % 1) - 0.5) * 1.2 * q[3] + 0.1 * k;
        B[i] = (0.5 + 0.5 * hautStufe3(0.0, 0.1, e)) * (0.86 + 0.26 * q[4]) * (1 + 0.05 * k);
      } else if (art === 'leder') {
        H[i] = 0.5 * hautStufe3(0, 0.45, e);
        B[i] = (0.8 + 0.2 * hautStufe3(0, 0.35, e)) * (0.94 + 0.12 * q[4]);
      } else if (art === 'glutrisse') {
        // Dämonenhaut: Poren, darüber Risse in zwei Größen, die am Rand leicht aufgeworfen sind
        const ru = u + 0.045 * Math.sin(TAU * (v * 3 + 0.4 * Math.sin(TAU * u * 2))) + 0.018 * Math.sin(TAU * (v * 9 + u * 4)) + 0.008 * Math.sin(TAU * (v * 21 - u * 8));
        const rv = v + 0.045 * Math.sin(TAU * (u * 3 + 0.3 + 0.4 * Math.sin(TAU * v * 2))) + 0.018 * Math.sin(TAU * (u * 8 - v * 5)) + 0.008 * Math.sin(TAU * (u * 19 + v * 7));
        const wd = 0.5 + 0.5 * Math.sin(TAU * (u * 2 + v) + 1.7 * Math.sin(TAU * (v * 2 - u)));
        let r = hautNah3(Y, ru - Math.floor(ru), rv - Math.floor(rv));
        const g = r[1] - r[0];
        r = hautNah3(Y2, ru - Math.floor(ru), rv - Math.floor(rv));
        const g2 = r[1] - r[0];
        const c = Math.max(1 - hautStufe3(0.005 + 0.02 * wd, 0.03 + 0.075 * wd, g), 0.7 * (1 - hautStufe3(0.0, 0.055 * wd, g2)));
        H[i] = 0.2 * hautStufe3(0, 0.5, e) - 1.1 * c + 0.35 * hautStufe3(0.05, 0.12, g) * (1 - hautStufe3(0.12, 0.26, g));
        B[i] = (0.88 + 0.12 * hautStufe3(0, 0.4, e)) * (1 - 0.72 * c) * (0.97 + 0.06 * q4);
      } else if (art === 'haut') {
        // nackte Haut (seit 16.78): Poren und feine, quer laufende Falten – nur aus der Nähe zu erkennen
        const w = Math.sin(TAU * (v * 8 + 0.4 * Math.sin(TAU * (u * 2 + 0.2)) + 0.2 * Math.sin(TAU * (u * 5 + v))));
        const f = Math.pow(Math.max(0, w), 7) * (0.5 + 0.5 * Math.sin(TAU * (u * 3 + v * 2)));
        H[i] = 0.2 * hautStufe3(0, 0.5, e) - 0.3 * f;
        B[i] = (0.88 + 0.12 * hautStufe3(0, 0.4, e)) * (1 - 0.12 * f) * (0.97 + 0.06 * q[4]);
      } else {
        // Schuppe: gewölbt, zur freien Kante hin (−u, zum Schwanz) angehoben, Mittelgrat, dunkle Fuge
        const kiel = Math.max(0, 1 - Math.abs(q[3]) * 3.2);
        H[i] = hautStufe3(0, 0.26, e) * (1.05 - 0.55 * q[0]) - 0.62 * q[2] + 0.14 * kiel;
        B[i] = (0.42 + 0.58 * hautStufe3(0.0, 0.2, e)) * (0.9 + 0.17 * q[4]) * (1 - 0.13 * q[2]);
      }
      // Adernetz in zwei Größen (für Flughäute und Glut)
      const a1 = hautNah3(Y, uu - Math.floor(uu), vv - Math.floor(vv));
      const g1 = 1 - hautStufe3(0.0, 0.09, a1[1] - a1[0]);
      const a2 = hautNah3(Y2, uu - Math.floor(uu), vv - Math.floor(vv));
      const g2 = 1 - hautStufe3(0.0, 0.12, a2[1] - a2[0]);
      A[i] = Math.min(1, g1 * 0.95 + g2 * 0.4);
    }
  }
  if (slice < 1e6) yield;
  if (HAUT_TEX3.has(art)) return;
  const D = new Uint8Array(N * N * 4);
  const kr = art === 'fels' ? 9 : art === 'fell' ? 6 : 12;
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const i = y * N + x;
      const hx = H[y * N + ((x + 1) & (N - 1))] - H[y * N + ((x + N - 1) & (N - 1))];
      const hy = H[((y + 1) & (N - 1)) * N + x] - H[((y + N - 1) & (N - 1)) * N + x];
      let nx = -hx * kr / 2, ny = -hy * kr / 2;
      const l = Math.sqrt(nx * nx + ny * ny + 1);
      nx /= l;
      ny /= l;
      D[i * 4] = Math.round((nx * 0.5 + 0.5) * 255);
      D[i * 4 + 1] = Math.round((ny * 0.5 + 0.5) * 255);
      D[i * 4 + 2] = Math.round(Math.max(0, Math.min(1, B[i] * 0.88)) * 255);
      D[i * 4 + 3] = Math.round(A[i] * 255);
    }
  }
  const t = new THREE.DataTexture(D, N, N, THREE.RGBAFormat);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 2;
  t.needsUpdate = true;
  HAUT_TEX3.set(art, t);
}

// Material einer Figur mit Haut: figLitMat (Toon-Licht, Randlicht, Glanz) und darauf das Relief.
// o: art (Kachelbild), mass (Kacheln je Modelleinheit, 1,5 = Schuppen von knapp 0,1), kraft (Tiefe), dunkel (Fugen),
// glut (Farbe der Glut, Vorgabe aus), glanz (Schimmer der Schuppen), durch (Farbe des Lichts durch die Flughaut),
// hoch (aufrechte Figur: Fell und Schuppen laufen vom Kopf nach unten statt von vorn nach hinten)
function hautMat3(o = {}) {
  const mat = figLitMat();
  const rand = mat.onBeforeCompile;
  const U = {
    uHaut: { value: null },
    uHautM: { value: new THREE.Vector4(o.mass || 1.5, o.kraft == null ? 0.85 : o.kraft, o.dunkel == null ? 0.55 : o.dunkel, o.glanz == null ? 0.3 : o.glanz) },
    uGlut: { value: new THREE.Color(o.glut || '#000000') },
    uGlutK: { value: o.glutK == null ? 1 : o.glutK },
    uDurch: { value: new THREE.Color(o.durch || '#ffb890') },
    uHoch: { value: o.hoch ? 1 : 0 },
    uHautT: HAUT_ZEIT3
  };
  mat.userData.haut = U;
  mat.onBeforeCompile = (sh, r) => {
    rand(sh, r);
    U.uHaut.value = hautTex3(o.art);
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader
      .replace('void main() {', `attribute vec4 haut;
varying vec4 vHaut;
varying vec3 vRp;
varying vec3 vRn;
varying vec3 vHx;
varying vec3 vHy;
varying vec3 vHz;
void main() {
	vHaut = haut;
	vRp = position;
	vRn = normal;`)
      .replace('#include <skinnormal_vertex>', `#include <skinnormal_vertex>
	#ifdef USE_SKINNING
		mat3 hM = normalMatrix * mat3(skinMatrix);
	#else
		mat3 hM = normalMatrix;
	#endif
	vHx = normalize(hM[0]);
	vHy = normalize(hM[1]);
	vHz = normalize(hM[2]);`);
    sh.fragmentShader = sh.fragmentShader
      .replace('void main() {', `uniform sampler2D uHaut;
uniform vec4 uHautM;
uniform vec3 uGlut;
uniform float uGlutK;
uniform vec3 uDurch;
uniform float uHoch;
uniform float uHautT;
varying vec4 vHaut;
varying vec3 vRp;
varying vec3 vRn;
varying vec3 vHx;
varying vec3 vHy;
varying vec3 vHz;
void main() {`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
	vec3 hw = abs(vRn);
	hw *= hw;
	hw *= hw;
	hw /= hw.x + hw.y + hw.z + 1e-5;
	vec3 hq = vRp * uHautM.x;
	vec4 hA = texture2D(uHaut, mix(hq.zy, hq.yz, uHoch));
	vec4 hB = texture2D(uHaut, hq.zx + 0.37);
	vec4 hC = texture2D(uHaut, mix(hq.xy, hq.yx, uHoch) + 0.61);
	vec4 hT = hA * hw.x + hB * hw.y + hC * hw.z;
	vec2 nA = mix(hA.xy, hA.yx, uHoch) * 2.0 - 1.0;
	vec2 nB = hB.xy * 2.0 - 1.0;
	vec2 nC = mix(hC.xy, hC.yx, uHoch) * 2.0 - 1.0;
	vec3 hD = vec3(0.0, nA.y, nA.x) * hw.x + vec3(nB.y, 0.0, nB.x) * hw.y + vec3(nC.x, nC.y, 0.0) * hw.z;
	normal = normalize(normal + (vHx * hD.x + vHy * hD.y + vHz * hD.z) * (uHautM.y * vHaut.x));
	float hFuge = 1.0 - hT.z / 0.88;
	diffuseColor.rgb *= 1.0 - uHautM.z * vHaut.x * hFuge;
	diffuseColor.rgb *= 1.0 - 0.42 * vHaut.z * hT.w;
	float hRiss = mix(smoothstep(0.22, 0.5, hFuge), hT.w, step(0.5, vHaut.z));
	float hPuls = 0.78 + 0.22 * sin(uHautT * 1.7 + vRp.z * 3.1 + vRp.y * 2.3);
	totalEmissiveRadiance += uGlut * (vHaut.y * hRiss * hPuls * uGlutK);`)
      .replace('#include <output_fragment>', `
	#if NUM_DIR_LIGHTS > 0
		vec3 hL = directionalLights[0].direction;
		float hG = max(0.0, -dot(normal, hL));
		outgoingLight += diffuseColor.rgb * uDurch * directionalLights[0].color * (hG * 0.42 * vHaut.z);
		vec3 hH = normalize(hL + normalize(vViewPosition));
		float hS = pow(max(0.0, dot(normal, hH)), 18.0) * uHautM.w * vHaut.x;
		outgoingLight += (diffuseColor.rgb * 0.7 + 0.18) * directionalLights[0].color * hS;
	#endif
	#include <output_fragment>`);
  };
  mat.customProgramCacheKey = () => 'haut3' + (mat.skinning ? 's' : '');
  return mat;
}

// Merkmal „haut“ gleich für eine ganze Form (z. B. Hörner glatt, Pranken schuppig)
function hautFest3(n, x = 0, y = 0, z = 0) {
  const a = new Uint8Array(n * 4);
  for (let i = 0; i < n; i++) {
    a[i * 4] = Math.round(x * 255);
    a[i * 4 + 1] = Math.round(y * 255);
    a[i * 4 + 2] = Math.round(z * 255);
    a[i * 4 + 3] = 255;
  }
  return a;
}
