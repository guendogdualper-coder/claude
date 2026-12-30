'use strict';
// Geschosse der Monster in 3D (seit 16.87): Bis 16.86 flog aus jedem Fernkämpfer derselbe flache Leuchtpunkt, und zwar
// aus der Körpermitte. Jetzt hat jeder Angriff einen räumlichen Körper, der aus dem Maul, der Hand oder von der Sehne
// kommt: Feuer mit loderndem Schweif, Seelenlicht, Gift mit Tropfen, Kristall- und Eissplitter, Blitz, Windsicheln mit
// Federn, Felsbrocken und echte Pfeile – dazu das Zerplatzen am Ziel.
// Am Kampf ändert sich nichts: Flugbahn, Tempo und Treffer rechnet weiter kampf.js; hier wird nur gezeichnet.
//
// Rechenzeit: Ein Geschoss ist ein einziges Netz (Körper, Splitter, Funken und Rauch zusammen). Alles bewegt sich im
// Shader, und alle Formen teilen sich ein Programm – es wird beim Start mit den Figuren übersetzt (warmPrograms).

// --- Shader --------------------------------------------------------------------------------------------------------
// dat = (Lauf 0 Kopf … 1 Ende, quer, Nummer, Art); farb = Farbe oder (Größe, Streuung, Sorte)
// Arten: 0 Flamme/Seele/Dunst, 1 Flüssigkeit, 2 Splitter, 3 fester Körper, 4 Blitz, 5 Windsichel, 6 Teilchen, 7 Feder
// uP 0 = Flug, bis 1 = am Ziel zerplatzt; uR Halbmesser, uL Schweif, uW Schlängeln, uF Flackern, uD Drehung (Rolle, Taumeln)
const MSC_VS3 = `
attribute vec4 dat;
attribute vec3 farb;
uniform float uT;
uniform float uSeed;
uniform float uR;
uniform float uL;
uniform float uW;
uniform float uF;
uniform float uP;
uniform vec2 uD;
varying vec3 vN;
varying vec3 vV;
varying vec4 vD;
varying vec3 vC;
varying vec2 vQ;
${FLM3_GLSL}
vec3 zuf(float i) {
  return vec3(flH(vec3(i * 1.7, 1.3, uSeed)), flH(vec3(i * 2.3, 7.1, uSeed + 2.0)), flH(vec3(i * 3.1, 3.7, uSeed + 5.0))) * 2.0 - 1.0;
}
vec2 dreh(vec2 p, float a) {
  float c = cos(a);
  float s = sin(a);
  return vec2(p.x * c - p.y * s, p.x * s + p.y * c);
}
// Mitte des Schweifs: schlängelt nach hinten immer weiter aus
vec3 bahn(float b, float w) {
  return vec3(sin(b * 5.2 - uT * 9.0 + uSeed) * w * b, cos(b * 4.3 - uT * 7.1 + uSeed * 1.7) * w * b + uF * 0.16 * b * b * uL, -b * uL);
}
// Blitz: Zacken springen 22-mal je Sekunde um; Zweige (id > 0) setzen am Hauptast an
vec3 zacke(float t, float id, float f) {
  float k = floor(t * 11.0 + 0.5);
  vec3 z = vec3(flH(vec3(k, id * 3.1 + f, uSeed)) - 0.5, flH(vec3(k + 9.0, id * 5.7 + f, uSeed)) - 0.5, 0.0);
  return z * uW * smoothstep(0.0, 0.18, t) - vec3(0.0, 0.0, t * uL);
}
void main() {
  float art = dat.w;
  float id = dat.z;
  float b = dat.x;
  vec3 p = position;
  vec3 n = normal;
  vec4 mv;
  vD = dat;
  vC = farb;
  vQ = position.xy;
  if (art < 0.5) {
    if (uP > 0.0) {
      // am Ziel: kein Schweif mehr, sondern ein lodernder Ball, der sich aufbläht und in Fetzen vergeht
      float w = b * 1.5708;
      float q = length(p.xy);
      if (b > 0.0) p = vec3(q > 0.0 ? p.xy / q * cos(w) : vec2(0.0), -sin(w));
      n = p;
      p *= uR * farb.x * (1.0 + 2.4 * sqrt(uP)) * (0.72 + 0.56 * flN(p * 1.9 + vec3(uSeed, uSeed - uT * 2.6, 0.0)));
      p.y += 0.5 * uF * uP;
    } else {
      float nn = flN(vec3(p.xy * 1.6 + uSeed, b * 3.4 - uT * 4.2));
      float r = uR * farb.x * (1.0 + uF * (nn - 0.5) * (0.5 + 1.7 * b));
      p = p * r + bahn(b, uW * farb.z);
    }
    mv = modelViewMatrix * vec4(p, 1.0);
  } else if (art < 1.5) {
    vec3 z = zuf(id);
    if (id < 0.5) {
      // Tropfen: vorn rund, hinten spitz, wabbelt
      float back = max(0.0, -n.z);
      p *= 1.0 + 0.1 * sin(uT * 15.0 + n.x * 3.0 + n.y * 2.0 + uSeed);
      p.z -= back * back * 0.75;
      p *= uR * (1.0 - smoothstep(0.0, 0.45, uP));
    } else {
      // Spritzer: ziehen in einer Kette nach, fallen dabei; am Ziel fliegen sie auseinander
      float w = min(1.0, id / 5.0);
      float s = uR * farb.x * (uP > 0.0 ? 1.5 * (1.0 - uP) : step(id, 4.5) * (0.8 + 0.2 * sin(uT * 13.0 + id)));
      vec3 o = vec3(z.xy * 0.35 * uR * (1.0 + w), 0.0) + vec3(0.0, -0.3 * w * w * uL, -(0.25 + 0.85 * w) * uL);
      vec3 a = normalize(z + vec3(0.0, 0.7, -0.2)) * (0.6 + 0.9 * farb.y) * uP;
      a.y -= 1.1 * uP * uP;
      p = p * s + (uP > 0.0 ? a : o);
    }
    mv = modelViewMatrix * vec4(p, 1.0);
  } else if (art < 3.5) {
    vec3 z = zuf(id + 11.0);
    float a = uT * uD.x + uSeed;
    float k = uD.y > 0.0 ? uT * uD.y + uSeed * 2.0 : 0.0;
    p.yz = dreh(p.yz, k);
    n.yz = dreh(n.yz, k);
    p.xy = dreh(p.xy, a);
    n.xy = dreh(n.xy, a);
    // am Ziel: jeder Splitter fliegt für sich davon und dreht sich dabei
    if (uP > 0.0) {
      p.xz = dreh(p.xz, z.x * 5.0 * uP);
      n.xz = dreh(n.xz, z.x * 5.0 * uP);
      p *= 1.0 - 0.75 * uP;
    }
    vec3 w = normalize(z + vec3(0.0, 0.8, -0.3)) * 1.35 * uP;
    w.y -= 1.0 * uP * uP;
    mv = modelViewMatrix * vec4(p * uR + w, 1.0);
  } else if (art < 4.5) {
    float f = floor(uT * 22.0);
    vec3 von = id < 0.5 ? vec3(0.0) : zacke(farb.y, 0.0, f);
    vec3 zw = id < 0.5 ? vec3(0.0) : vec3(normalize(zuf(id + f).xy + 0.01) * farb.z, -0.35 * farb.z);
    vec3 p0 = von + (id < 0.5 ? zacke(b, id, f) : zacke(b * 0.6, id, f) * vec3(0.8, 0.8, 0.0) + zw * b);
    float b1 = b + 0.09;
    vec3 p1 = von + (id < 0.5 ? zacke(b1, id, f) : zacke(b1 * 0.6, id, f) * vec3(0.8, 0.8, 0.0) + zw * b1);
    mv = modelViewMatrix * vec4(p0 * (1.0 - 0.6 * uP), 1.0);
    vec4 m1 = modelViewMatrix * vec4(p1 * (1.0 - 0.6 * uP), 1.0);
    vec2 t = m1.xy - mv.xy;
    t = length(t) > 0.0001 ? normalize(t) : vec2(1.0, 0.0);
    mv.xy += vec2(-t.y, t.x) * dat.y * farb.x * (1.0 - b * 0.75) * (1.0 - uP);
  } else if (art < 5.5) {
    // Windsichel: drei Bögen hintereinander, die sich gegeneinander wiegen
    p.xy = dreh(p.xy, 0.2 * sin(uT * 5.0 + id * 2.1 + uSeed) + (id - 1.0) * 0.16);
    p.xz *= 1.0 + 0.55 * uP;
    p.z += 0.12 * sin(uT * 17.0 + dat.y * 6.0 + id) * abs(dat.y);
    mv = modelViewMatrix * vec4(p * uR, 1.0);
  } else if (art < 6.5) {
    vec3 z = zuf(id + 3.0);
    float ph = fract(uT * (2.4 + z.x * 0.7) + id * 0.37);
    vec3 m = vec3(z.xy * farb.y * (0.25 + ph), -(0.15 + ph * 1.15) * uL) + vec3(0.0, uF * 0.35 * ph * ph, 0.0);
    float s = farb.x * (1.0 - 0.75 * ph) * (farb.z > 0.5 ? 0.6 + 1.7 * ph : 1.0);
    if (uP > 0.0) {
      vec3 a = normalize(z + vec3(0.0, 0.45, 0.3)) * (0.5 + 0.9 * abs(z.x)) * (1.0 - (1.0 - uP) * (1.0 - uP));
      a.y -= (farb.z > 0.5 ? -0.5 : 0.7) * uP * uP;
      m = a * 1.7;
      ph = uP * 0.85;
      s = farb.x * (1.2 - uP) * (farb.z > 0.5 ? 2.2 : 1.5);
    }
    mv = modelViewMatrix * vec4(m, 1.0);
    // Funken ziehen sich in Flugrichtung lang
    vec2 t = (modelViewMatrix * vec4(0.0, 0.0, 1.0, 0.0)).xy;
    t = length(t) > 0.05 ? normalize(t) : vec2(0.0, 1.0);
    float l = farb.z > 0.5 || uP > 0.0 ? 1.0 : 2.4;
    mv.xy += t * p.y * s * l + vec2(-t.y, t.x) * p.x * s;
    vQ = p.xy;
    vD.x = ph;
  } else {
    // Federn trudeln im Wirbel hinter der Böe her
    float a = uT * 7.0 + id * 2.09 + uSeed;
    p.xy = dreh(p.xy, a * 1.3);
    n.xy = dreh(n.xy, a * 1.3);
    p.xz = dreh(p.xz, 0.5 * sin(a));
    float w = 0.5 + 0.28 * id + 1.2 * uP;
    mv = modelViewMatrix * vec4(p * uR * (1.0 - 0.6 * uP) + vec3(cos(a) * 0.28 * (1.0 + 2.0 * uP), sin(a) * 0.28 - 0.5 * uP * uP, -w * uL), 1.0);
  }
  vN = normalMatrix * n;
  vV = -mv.xyz;
  gl_Position = projectionMatrix * mv;
}`;
const MSC_FS3 = `
uniform float uT;
uniform float uSeed;
uniform float uR;
uniform float uL;
uniform float uP;
uniform float uOp;
uniform float uDim;
uniform vec3 uA;
uniform vec3 uB;
uniform vec3 uC;
varying vec3 vN;
varying vec3 vV;
varying vec4 vD;
varying vec3 vC;
varying vec2 vQ;
${FLM3_GLSL}
void main() {
  float art = vD.w;
  float b = vD.x;
  vec3 c;
  float al;
  float deckt = 1.0;
  if (art < 3.5 && !gl_FrontFacing) discard;
  if (art < 0.5) {
    vec3 q = vec3(vQ * 1.5 + uSeed, b * (1.2 + 0.35 * uL / max(uR, 0.05)) - uT * 4.5);
    float n = flN(q);
#ifndef FLM_LOW
    n = n * 0.62 + flN(q * vec3(2.2, 2.2, 2.0) + 3.1) * 0.38;
#endif
    float e = max(dot(normalize(vN), normalize(vV)), 0.0);
    float d = uP > 0.0 ? 1.0 - 1.15 * uP + (n - 0.5) * (0.5 + 2.6 * uP) : 1.12 - b * 1.02 + (n - 0.5) * (0.35 + 0.9 * b);
    al = smoothstep(0.08, 0.3, d) * smoothstep(0.02, 0.4, e + (n - 0.5) * 0.35) * vC.y;
    float h = clamp((d - 0.08) * (0.2 + 0.68 * e) + (n - 0.5) * 0.62, 0.0, 1.0);
    c = mix(mix(uC, uB, smoothstep(0.1, 0.36, h)), uA, smoothstep(0.52, 0.86, h)) * uDim;
    deckt = mix(0.92, 0.7, smoothstep(0.3, 0.9, h));
  } else if (art < 3.5) {
    vec3 n = normalize(vN);
    float li = max(dot(n, vec3(-0.34, 0.78, 0.52)), 0.0);
    float e = max(dot(n, normalize(vV)), 0.0);
    // drei Stufen wie bei den Figuren
    float st = 0.62 + 0.24 * smoothstep(0.24, 0.3, li) + 0.2 * smoothstep(0.62, 0.7, li);
    if (art < 1.5) {
      c = mix(uC, uB, smoothstep(0.06, 0.66, li + 0.14)) * (0.8 + 0.2 * st);
      c = mix(c, uA, pow(1.0 - e, 2.0) * 0.55);
      c = mix(c, vec3(1.0), smoothstep(0.93, 0.965, dot(n, normalize(vec3(-0.3, 0.72, 0.8)))) * 0.9);
      al = 0.95;
    } else if (art < 2.5) {
      c = mix(uC, uA, vC.x) * st + uB * (0.18 + 0.5 * pow(1.0 - e, 2.5));
      al = 0.97;
    } else {
      c = vC * st;
      al = 1.0;
    }
    c *= mix(0.55, 1.0, uDim * uDim);
    al *= 1.0 - smoothstep(0.7, 1.0, uP);
  } else if (art < 4.5) {
    float s = abs(vD.y);
    float k = smoothstep(0.55, 0.12, s);
    c = mix(uB, uA, k) * uDim;
    al = smoothstep(1.0, 0.45, s) * (1.0 - 0.6 * b * b);
    deckt = mix(0.25, 0.85, k);
  } else if (art < 5.5) {
    float n = flN(vec3(b * 6.0 + uSeed, vD.y * 4.0 + vD.z, uT * 5.0));
    al = smoothstep(0.0, 0.1, b) * pow(max(0.0, 1.0 - b), 1.1) * pow(max(0.0, 1.0 - vD.y * vD.y), 0.7) * (0.4 + 0.95 * n) * (1.0 - 0.17 * vD.z) * (1.0 - uP);
    c = mix(mix(uC, uB, smoothstep(0.16, 0.5, al)), uA, smoothstep(0.46, 0.85, al)) * uDim;
    al = min(1.0, al * 1.6);
    deckt = 0.8;
  } else if (art < 6.5) {
    float r = length(vQ);
    float l = 1.0 - b;
    al = smoothstep(1.0, 0.25, r) * min(1.0, l * 1.8);
    c = vC.z > 0.5 ? uC : mix(uB, uA, smoothstep(0.35, 0.9, l * (1.2 - r)));
    if (vC.z > 0.5) al *= 0.34;
    c *= uDim;
    deckt = vC.z > 0.5 ? 1.0 : 0.6;
  } else {
    c = vC * (0.75 + 0.3 * abs(normalize(vN).y)) * mix(0.55, 1.0, uDim * uDim);
    al = 1.0 - smoothstep(0.6, 1.0, uP);
  }
  al *= uOp;
  gl_FragColor = vec4(c * al, al * deckt);
}`;

// --- Formen --------------------------------------------------------------------------------------------------------
// Netz sammeln: pos, nor, dat, farb je Ecke; eine Form darf mehrere Arten mischen (Reihenfolge = Zeichenfolge)
class MscNetz3 {
  constructor() { this.p = []; this.n = []; this.d = []; this.f = []; this.i = []; }
  ecke(p, n, d, f) {
    this.p.push(p[0], p[1], p[2]);
    this.n.push(n[0], n[1], n[2]);
    this.d.push(d[0], d[1], d[2], d[3]);
    this.f.push(f[0], f[1], f[2]);
    return this.p.length / 3 - 1;
  }
  // flaches Dreieck mit eigener Normale (nach außen, a → b → c gegen den Uhrzeiger)
  flach(a, b, c, d, f) {
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n) || 1;
    for (const q of [a, b, c]) this.i.push(this.ecke(q, [n[0] / l, n[1] / l, n[2] / l], d, f));
  }
  fertig() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('dat', new THREE.Float32BufferAttribute(this.d, 4));
    g.setAttribute('farb', new THREE.Float32BufferAttribute(this.f, 3));
    g.setIndex(this.i);
    return g;
  }
}
// Komet: runder Kopf, der nach hinten spitz ausläuft; gr Dicke, op Deckkraft
function mscKomet3(N, gr, op, seg = 12, ab = 8, welle = 1) {
  const reihen = [];
  for (let i = 0; i <= 3; i++) { const w = (i / 3) * Math.PI / 2; reihen.push([Math.sin(w), Math.cos(w), 0]); }
  for (let i = 1; i <= ab; i++) { const b = i / ab; reihen.push([Math.pow(1 - b, 0.72) * (1 + 0.22 * Math.sin(Math.PI * Math.min(1, b * 2.4)) * (1 - b)), 0, b]); }
  const st = N.p.length / 3;
  for (const [r, z, b] of reihen) for (let k = 0; k <= seg; k++) {
    const w = (k / seg) * Math.PI * 2, x = Math.cos(w), y = Math.sin(w), l = Math.hypot(1, z) || 1;
    N.ecke([x * r, y * r, z], z > 0.999 ? [0, 0, 1] : [x * (z ? r : 1) / (z ? 1 : l), y * (z ? r : 1) / (z ? 1 : l), z], [b, k / seg, 0, 0], [gr, op, welle]);
  }
  for (let j = 0; j < reihen.length - 1; j++) for (let k = 0; k < seg; k++) {
    const a = st + j * (seg + 1) + k, d = a + seg + 1;
    N.i.push(a, d, a + 1, a + 1, d, d + 1);
  }
}
// Teilchen: n Funken, dann rauch dunkle Wölkchen
function mscTeilchen3(N, n, gr, streu, rauch = 0) {
  for (let i = 0; i < n + rauch; i++) {
    const r = i >= n, f = [r ? gr * 2.2 : gr * (0.7 + 0.6 * ((i * 7) % 5) / 4), streu, r ? 1 : 0], d = [0, 0, i, 6];
    const a = N.ecke([-1, -1, 0], [0, 0, 1], d, f), b = N.ecke([1, -1, 0], [0, 0, 1], d, f), c = N.ecke([1, 1, 0], [0, 0, 1], d, f), e = N.ecke([-1, 1, 0], [0, 0, 1], d, f);
    N.i.push(a, b, c, a, c, e);
  }
}
// Splitter wie ein Bergkristall: sechs Seiten, vorn lang zugespitzt; o Ort, l Länge, r Dicke, k Neigung zur Achse
function mscSplitter3(N, id, o, l, r, k = [0, 0]) {
  const pt = (w, z, q) => { const x = Math.cos(w) * q * r, y = Math.sin(w) * q * r; return [o[0] + x + k[0] * z * l, o[1] + y + k[1] * z * l, o[2] + z * l]; };
  const vorn = pt(0, 0.62, 0), hint = pt(0, -0.5, 0);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + id, b = ((i + 1) / 6) * Math.PI * 2 + id, ton = [0.3 + 0.7 * ((i * 5 + id * 3) % 7) / 6, 0, 0], d = [0, 0, id, 2];
    const v0 = pt(a, 0.16, 1), v1 = pt(b, 0.16, 1), h0 = pt(a, -0.24, 0.72), h1 = pt(b, -0.24, 0.72);
    N.flach(v0, v1, vorn, d, ton);
    N.flach(h0, h1, v1, d, ton);
    N.flach(h0, v1, v0, d, ton);
    N.flach(hint, h1, h0, d, ton);
  }
}
// Felsbrocken: kantig, jede Fläche mit eigenem Grau; o Ort, gr Größe, fein 0 (20 Flächen) oder 1 (80)
function mscFels3(N, id, o, gr, fein) {
  const g = new THREE.IcosahedronGeometry(1, fein), q = (g.index ? g.toNonIndexed() : g).attributes.position.array;
  const f = (i) => { const x = q[i], y = q[i + 1], z = q[i + 2], r = gr * (0.82 + 0.42 * gdrRausch3(x * 1.7 + 4 + id * 3, y * 1.7, z * 1.7)); return [o[0] + x * r, o[1] + y * r, o[2] + z * r]; };
  for (let i = 0; i < q.length; i += 9) { const t = 0.62 + 0.3 * bkoZufall3(i / 3 + 1 + id * 7); N.flach(f(i), f(i + 3), f(i + 6), [0, 0, id, 3], [0.47 * t, 0.41 * t, 0.36 * t]); }
}
// Kugel (Tropfen, Spritzer)
function mscKugel3(N, id, art, farbe, su, sv) {
  const st = N.p.length / 3;
  for (let j = 0; j <= sv; j++) for (let k = 0; k <= su; k++) {
    const t = (j / sv) * Math.PI, w = (k / su) * Math.PI * 2, x = Math.sin(t) * Math.cos(w), y = Math.sin(t) * Math.sin(w), z = Math.cos(t);
    N.ecke([x, y, z], [x, y, z], [0, 0, id, art], farbe);
  }
  for (let j = 0; j < sv; j++) for (let k = 0; k < su; k++) { const a = st + j * (su + 1) + k, d = a + su + 1; N.i.push(a, d, a + 1, a + 1, d, d + 1); }
}
const MSC_FARB3 = (h) => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
// Pfeil: Schaft, geschliffene Spitze, drei Federn (Länge 1 im Maß von uR)
function mscPfeil3(N, F) {
  const holz = MSC_FARB3(F.holz), eisen = MSC_FARB3(F.eisen), feder = MSC_FARB3(F.feder), wick = MSC_FARB3(F.wicklung || F.feder), d = [0, 0, 0, 3];
  const ring = (z, r) => Array.from({ length: 5 }, (_, i) => [Math.cos((i / 5) * Math.PI * 2) * r, Math.sin((i / 5) * Math.PI * 2) * r, z]);
  const rohr = (z0, r0, z1, r1, f) => { const a = ring(z0, r0), b = ring(z1, r1); for (let i = 0; i < 5; i++) { const j = (i + 1) % 5; N.flach(a[i], a[j], b[j], d, f); N.flach(a[i], b[j], b[i], d, f); } };
  rohr(-0.62, 0.024, 0.2, 0.022, holz);
  rohr(0.14, 0.034, 0.21, 0.03, wick);
  // Spitze: vierseitig mit Widerhaken
  const s = [[0.075, 0, 0.2], [0, 0.03, 0.22], [-0.075, 0, 0.2], [0, -0.03, 0.22]], sp = [0, 0, 0.44], ba = [0, 0, 0.24];
  for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; N.flach(s[i], s[j], sp, d, i % 2 ? eisen : eisen.map((x) => x * 0.72)); N.flach(s[j], s[i], ba, d, eisen.map((x) => x * 0.5)); }
  for (let k = 0; k < 3; k++) {
    const w = (k / 3) * Math.PI * 2 + 0.5, x = Math.cos(w), y = Math.sin(w), P = (r, z) => [x * r, y * r, z];
    const a = P(0.02, -0.36), b = P(0.1, -0.45), c = P(0.105, -0.62), e = P(0.02, -0.56), f = feder.map((v) => v * (k ? 1 : 0.8));
    for (const [p, q, r] of [[a, b, c], [a, c, e]]) { N.flach(p, q, r, d, f); N.flach(p, r, q, d, f.map((v) => v * 0.86)); }
  }
}
// Blitz: Hauptast und Zweige als Bänder zur Kamera
function mscBlitz3(N, zweige, dick) {
  for (let id = 0; id <= zweige; id++) {
    const n = id ? 5 : 11, f = [id ? dick * 0.55 : dick, 0.12 + 0.62 * ((id * 0.37) % 1), 0.3 + 0.22 * ((id * 5) % 3) / 2], st = N.p.length / 3;
    for (let i = 0; i <= n; i++) for (const s of [-1, 1]) N.ecke([0, 0, 0], [0, 0, 1], [i / n, s, id, 4], f);
    for (let i = 0; i < n; i++) { const a = st + i * 2; N.i.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  }
}
// Windsichel: flacher Bogen mit gewölbtem Rücken, vorn dicht, hinten ausgefranst
function mscSichel3(N, id, r, ab, breit) {
  const na = 12, nv = 3, st = N.p.length / 3, W = 1.32;
  for (let i = 0; i <= na; i++) for (let j = 0; j <= nv; j++) {
    const a = (i / na) * 2 - 1, v = j / nv, w = a * W, l = breit * Math.pow(Math.max(0, Math.cos(w * 1.12)), 0.7);
    N.ecke([Math.sin(w) * r * (1 - 0.1 * v), 0.16 * Math.sin(v * Math.PI) * (1 - a * a), (Math.cos(w) - 1) * r * 0.85 - ab - l * v], [0, 1, 0], [v, a, id, 5], [1, 1, 1]);
  }
  for (let i = 0; i < na; i++) for (let j = 0; j < nv; j++) { const a = st + i * (nv + 1) + j, d = a + nv + 1; N.i.push(a, d, a + 1, a + 1, d, d + 1); }
}
// kleine Feder: Kiel und zwei Fahnen
function mscFeder3(N, id, farbe, spitze) {
  const f = MSC_FARB3(farbe), g = MSC_FARB3(spitze), d = [0, 0, id, 7], P = [[0, 0, 0.5], [0.13, 0.03, 0.22], [0.15, 0.02, -0.12], [0.02, 0.05, -0.5], [-0.13, 0.03, -0.1], [-0.11, 0.02, 0.24]], st = N.p.length / 3;
  P.forEach((p, i) => N.ecke(p, [p[0] > 0 ? 0.4 : -0.4, 0.9, 0], d, i === 3 || i === 2 ? g : f.map((x) => x * (i > 3 ? 0.86 : 1))));
  N.i.push(st, st + 1, st + 5, st + 1, st + 2, st + 5, st + 5, st + 2, st + 4, st + 2, st + 3, st + 4);
}

// Formen je Geschoss. Reihenfolge im Netz = Zeichenfolge: erst Dunst und Schweif, dann feste Teile, zuletzt Funken
const MSC_FORM3 = {
  feuer: (N, k) => { mscTeilchen3(N, 0, 0.075, 0.3, k ? 2 : 4); mscKomet3(N, 1, 1); mscTeilchen3(N, k ? 5 : 9, 0.05, 0.34); },
  seele: (N, k) => { mscKomet3(N, 1, 0.95); mscTeilchen3(N, k ? 4 : 7, 0.045, 0.26); },
  gift: (N) => { mscKugel3(N, 0, 1, [1, 1, 1], 12, 8); for (let i = 1; i <= 8; i++) mscKugel3(N, i, 1, [0.52 - 0.045 * i, ((i * 5) % 8) / 7, 0], 6, 4); },
  kristall: (N, k) => {
    mscKomet3(N, 0.8, 0.5);
    mscSplitter3(N, 0, [0, 0, 0.1], 2.9, 0.44);
    mscSplitter3(N, 1, [0.52, 0.1, -0.5], 1.9, 0.3, [0.14, 0.02]);
    mscSplitter3(N, 2, [-0.36, 0.42, -0.65], 1.7, 0.27, [-0.1, 0.12]);
    mscSplitter3(N, 3, [-0.2, -0.5, -0.45], 1.6, 0.25, [-0.05, -0.14]);
    mscTeilchen3(N, k ? 3 : 6, 0.035, 0.3);
  },
  blitz: (N, k) => { mscKomet3(N, 0.8, 0.7, 10, 4, 0.12); mscBlitz3(N, k ? 3 : 5, 0.05); },
  wind: (N) => { mscSichel3(N, 0, 1, 0, 0.62); mscSichel3(N, 1, 0.78, 0.52, 0.5); mscSichel3(N, 2, 0.56, 0.98, 0.4); },
  stein: (N, k) => { mscTeilchen3(N, 0, 0.09, 0.22, k ? 2 : 4); mscFels3(N, 0, [0, 0, 0], 1, 1); for (let i = 1; i <= 5; i++) mscFels3(N, i, [0.42 * Math.cos(i * 1.26), 0.42 * Math.sin(i * 1.26), 0.2 * (i % 3) - 0.2], 0.42, 0); }
};
// Pfeile und Böen mit eigenen Farben: Form wird je Art gebaut
function mscForm3(P, k) {
  const key = 'msc:' + (P.netz || P.form) + (k ? 'L' : '');
  return geo3(key, () => {
    const N = new MscNetz3();
    if (P.form === 'pfeil') { mscKomet3(N, 0.04, 0.34, 5, 5); mscPfeil3(N, P.pfeil); if (P.glut) mscTeilchen3(N, 4, 0.035, 0.12); }
    else { MSC_FORM3[P.form](N, k); if (P.federn) for (let i = 0; i < 3; i++) mscFeder3(N, i, P.federn[0], P.federn[1]); }
    return N.fertig();
  });
}
function mscNetzNeu3(P, low) {
  const U = (v) => ({ value: v }), C = () => ({ value: new THREE.Color() });
  const mat = new THREE.ShaderMaterial({
    uniforms: { uT: U(0), uSeed: U(0), uR: U(0.2), uL: U(1), uW: U(0), uF: U(0), uP: U(0), uOp: U(1), uDim: U(1), uD: U(new THREE.Vector2()), uA: C(), uB: C(), uC: C() },
    vertexShader: MSC_VS3, fragmentShader: MSC_FS3, defines: low ? { FLM_LOW: 1 } : {},
    transparent: true, depthWrite: P.form === 'pfeil' || P.form === 'stein', fog: false, side: THREE.DoubleSide,
    blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor
  });
  const o = new THREE.Mesh(mscForm3(P, low), mat);
  o.frustumCulled = false;
  return o;
}
// für warmPrograms (drei-figuren.js): ein Netz je Fassung, damit das Programm schon vor dem ersten Schuss übersetzt ist
function mscWarm3() { return mscNetzNeu3(MSC_ART3.feuerdrache, flmLowSh()); }

// --- Welches Monster schießt womit ---------------------------------------------------------------------------------
// A Kern, B Hauptfarbe, C Saum; r Halbmesser, l Schweif, w Schlängeln, f Flackern (Flammen steigen), d Drehung,
// bogen Höhe der Wurfbahn, licht: wirft Licht auf den Boden, schein Deckkraft des Lichthofs
const mscF = (A, B, C, o) => Object.assign({ form: 'feuer', A, B, C, r: 0.2, l: 1.5, w: 0.05, f: 1, schein: 0.26, licht: 0.5 }, o);
const mscS = (A, B, C, o) => Object.assign({ form: 'seele', A, B, C, r: 0.16, l: 1.35, w: 0.15, f: 0.45, schein: 0.24 }, o);
const mscG = (A, B, C, o) => Object.assign({ form: 'gift', A, B, C, r: 0.17, l: 0.85, bogen: 0.32, schatten: 0.3 }, o);
const mscK = (A, B, C, o) => Object.assign({ form: 'kristall', A, B, C, r: 0.15, l: 0.95, w: 0.03, f: 0.3, d: [7, 0], schein: 0.18, schatten: 0.22 }, o);
const mscZ = (A, B, C, o) => Object.assign({ form: 'blitz', A, B, C, r: 0.11, l: 1.25, w: 0.42, f: 0.8, schein: 0.3 }, o);
const mscW = (A, B, C, o) => Object.assign({ form: 'wind', A, B, C, r: 0.5, l: 0.8, d: [0, 0] }, o);
const mscP = (o) => Object.assign({ form: 'pfeil', A: '#ffffff', B: '#e8e0d0', C: '#b8ac98', r: 0.86, l: 0.9, w: 0, f: 0, d: [5, 0], schatten: 0.24 }, o);
const MSC_ART3 = {
  // Drachen: Feuer, Kristall, Sonnenglut, Leere
  feuerdrache: mscF('#fff0b0', '#ff7420', '#64140a', { r: 0.25, l: 2.0, licht: 0.7 }),
  i_aschedrache: mscF('#ffd890', '#f0561a', '#3a1c18', { r: 0.25, l: 2.0, licht: 0.6 }),
  sonnenwyrm: mscF('#fffbe0', '#ffc436', '#c0680e', { r: 0.24, l: 2.1, f: 0.8, licht: 0.7 }),
  kristallwyrm: mscK('#f4fcff', '#86c8ff', '#4470d8', { r: 0.2, l: 1.6 }),
  i_leerenwyrmling: mscK('#ecd8ff', '#9a6aff', '#3a1f90', { r: 0.2, l: 1.6 }),
  // Glut- und Aschegeister
  glutgeist: mscF('#ffe8a8', '#ff9430', '#8a300c', { r: 0.17 }),
  aschegeist: mscF('#ffc890', '#f06a2c', '#4a2420', { r: 0.17 }),
  // Eis und Kristall
  frostgeist: mscK('#e4f7ff', '#74c8ff', '#2f7ec8'),
  frostgespenst: mscK('#e8f4ff', '#8abcf4', '#3c62ac'),
  i_eisgeist: mscK('#e4f7ff', '#74c8ff', '#2a72b8'),
  i_frostseele: mscK('#f2efff', '#aea2ff', '#5f56bc'),
  abgrundgeist: mscK('#f0e8ff', '#a08cff', '#4a34a8'),
  leerenseherin: mscK('#f0e8ff', '#b09aff', '#5238a8'),
  // Seelenlicht
  seelenfresser: mscS('#f8ecff', '#b47aff', '#4a1f8a'),
  i_seelenfresser: mscS('#f8ecff', '#b47aff', '#4a1f8a'),
  nagapriesterin: mscS('#fbeeff', '#c486ff', '#5a2a92'),
  moorseherin: mscS('#f4ecff', '#b08af0', '#46307a'),
  orkschamane: mscS('#f0fbff', '#74ccff', '#1f5a98'),
  knochenruferin: mscS('#f0fbff', '#74ccff', '#24507e'),
  irrlicht: mscS('#f6fffb', '#7af0cc', '#1f8a78', { r: 0.13, w: 0.2 }),
  moorgeist: mscS('#fbffd8', '#b4f04a', '#4a7a1a'),
  dschungelgeist: mscS('#fffbd0', '#ffd84a', '#8a7a14'),
  turm_hexer: mscS('#f4ffe0', '#86e85a', '#24641a'),
  mondkobra: mscS('#ffffff', '#a4d8ff', '#3a66b0', { r: 0.14 }),
  i_polarlicht: mscS('#f2fff6', '#6af0c4', '#4a54d0', { l: 1.7, w: 0.2 }),
  nordlichtgeist: mscS('#f2fff6', '#6af0c4', '#4a54d0', { l: 1.7, w: 0.2 }),
  sternenschemen: mscS('#ffffff', '#b8d4ff', '#5a5ac0', { l: 1.7, w: 0.1 }),
  i_nebelgeist: mscS('#ffffff', '#c0dcc8', '#6a8a7c', { r: 0.2 }),
  wb_hain: mscS('#f6f0ff', '#a898ff', '#4a38b0', { r: 0.24, l: 2.0 }),
  wb_kristall: mscK('#f6f0ff', '#b494ff', '#5a34b8', { r: 0.24, l: 1.5 }),
  wb_riff: mscG('#e8fffa', '#4ad8c8', '#14586a', { r: 0.24, bogen: 0.2 }),
  wb_sonne: mscF('#fffbe0', '#ffc436', '#c0680e', { r: 0.24, l: 1.7 }),
  aelvyr: mscK('#f0fbff', '#8ad4ff', '#3a6ac8', { r: 0.26, l: 1.6 }),
  // Sonnenlicht
  i_sonnenpriester: mscF('#fffde8', '#ffcf4a', '#c87a1a', { r: 0.16, f: 0.55 }),
  i_lichtfalke: mscF('#fffef0', '#ffdc6a', '#d08a2a', { r: 0.16, l: 1.8, f: 0.4 }),
  // Gift und Hexengebräu
  kobra: mscG('#f4ffd0', '#a8d84a', '#4a6a14', { r: 0.14 }),
  schattenkobra: mscG('#e8ffd8', '#8acc50', '#2e4a1e', { r: 0.14 }),
  giftspinne: mscG('#ecffc8', '#86d040', '#335a12'),
  sumpfhexe: mscG('#eaffc0', '#7cc83e', '#2c5214', { r: 0.16 }),
  i_moorhexe: mscG('#eaffc0', '#7cc83e', '#2c5214', { r: 0.16 }),
  // Blitz und Wind
  donnerriese: mscZ('#ffffff', '#6cb4ff', '#1c3a8a', { r: 0.15, l: 1.6 }),
  sturmgeist: mscZ('#ffffff', '#7ac0ff', '#24408a'),
  i_blitzharpyie: mscZ('#ffffff', '#b49aff', '#4a2a9a'),
  harpyie: mscW('#ffffff', '#d8c8f4', '#8a76b8', { federn: ['#c8b0d8', '#6a4a80'], netz: 'windH' }),
  nebelharpyie: mscW('#ffffff', '#d4e6e0', '#7c9a96', { federn: ['#dfeae6', '#8aa39c'], netz: 'windN' }),
  i_sturmharpyie: mscW('#ffffff', '#b8d0f0', '#5a78a8', { federn: ['#9ab0cc', '#3f5474'], netz: 'windS' }),
  i_windgeist: mscW('#ffffff', '#c4e4f8', '#6a9cc0'),
  i_wolkenriese: mscW('#ffffff', '#cfe2f6', '#7a98c0', { r: 0.56 }),
  // Schützen
  banditschuetze: mscP({ pfeil: { holz: '#a87a4a', eisen: '#c8ccd4', feder: '#c8503a', wicklung: '#e8d8b8' }, netz: 'pfeilB' }),
  armbrustschuetze: mscP({ pfeil: { holz: '#8a6440', eisen: '#b8bec8', feder: '#4a6a9a', wicklung: '#d8c8a8' }, netz: 'pfeilA', r: 0.7 }),
  russschuetze: mscP({ pfeil: { holz: '#5a4438', eisen: '#ff9a4a', feder: '#3a3432', wicklung: '#8a5a3a' }, netz: 'pfeilR', A: '#ffe0a0', B: '#ff8a3a', C: '#5a2414', glut: 1, schein: 0.16 }),
  turm_schuetze: mscP({ pfeil: { holz: '#4a4448', eisen: '#a8f0a0', feder: '#5a6a54', wicklung: '#8a8a78' }, netz: 'pfeilT', A: '#e8ffd8', B: '#8ae07a', C: '#24501e', glut: 1, schein: 0.14 })
};
// Salven der Bosse nehmen Werkstoff und Farben ihres Reichs (BS_FXT3 in bosse3d.js)
const MSC_BOSS3 = { fire: mscF, ice: (A, B, C, o) => mscK(A, B, darker(B, 0.5), o), blob: mscG, skull: mscS, bolt: mscZ, spear: mscS, rock: null };
function mscPlan3(id, farbe) {
  if (MSC_ART3[id]) return MSC_ART3[id];
  const t = MONSTER_TYPES[id], B = typeof BOSS3 !== 'undefined' && BOSS3[id], F = B && BS_FXT3[B.fx];
  let P;
  if (t && MSC_ART3[t.vorlage]) P = MSC_ART3[t.vorlage];
  else if (F) {
    const bau = MSC_BOSS3[F.proj];
    P = bau ? bau(F.core, F.mid, F.dark, {}) : { form: 'stein', A: F.core, B: F.mid, C: F.dark, r: 0.24, l: 0.7, w: 0, f: 0, d: [0, 8], bogen: 0.3, schatten: 0.34 };
    P.r *= 1.25;
  } else {
    const c = farbe || '#c8b8ff';
    P = mscS('#ffffff', c, darker(c, 0.55), {});
  }
  return (MSC_ART3[id] = P);
}

// --- Flug ------------------------------------------------------------------------------------------------------------
const MSC3 = { an: [], aus: [], bild: 0 };
const _mscM = new THREE.Vector3(), _mscP = new THREE.Vector3(), _mscQ = new THREE.Vector3(), _mscD = new THREE.Vector3();
// Mündung: Maul, Hand, Flügelspitze oder Sehne des Schützen
const MSC_MUND3 = { biped: [12, 0, -0.1, 0.1], geist: [12, 0, -0.05, 0.12], harpyie: [3, 0, 0.12, 0.42], naga: [20, 0, -0.1, 0.1], schlange: [20, 0, 0.02, 0.2], quad: [4, 0, 0, 0.3] };
function mscMund3(m, out) {
  const a = m.__k3 && actors3.get(m.__k3), M = a && a.model;
  if (!a || a.group.visible === false) return null;
  if (M.gd) return bsPt3(m, 'mouth', out);
  if (M.boss3 && BOSS3[m.typeId] && BOSS3[m.typeId].x) return bsPt3(m, 'emit', out);
  const e = M.def3 && (M.def3.mund || MSC_MUND3[M.def3.kind]);
  if (e && a.bones[e[0]]) return out.set(e[1], e[2], e[3]).applyMatrix4(a.bones[e[0]].matrixWorld);
  // Menschen: vor der Brust, wo Bogen oder Hand sind
  const h = (M.height || 1.5) * a.group.scale.x, w = a.heading || 0;
  return out.set(a.group.position.x + Math.sin(w) * 0.42, a.group.position.y + h * 0.62, a.group.position.z + Math.cos(w) * 0.42);
}
function mscNeu3(pr) {
  const m = pr.source, t = m && m.type;
  if (!t) return null;
  const P = mscPlan3(m.typeId, pr.color), a = m.__k3 && actors3.get(m.__k3), K = { P, seed: Math.random() * 40, t0: game.time, f: 0 };
  // steht das Ziel dicht davor, beißt oder schlägt der Fernkämpfer selbst zu (def.nah): dann fliegt nichts
  if (a && a.bs && a.model.def3 && a.model.def3.nah && a.bs.kind === a.model.def3.nah) { K.stumm = a.bs.kind; return K; }
  const x0 = (pr.x - pr.vx * pr.traveled) * U3, z0 = (pr.y - pr.vy * pr.traveled) * U3, z = m.target;
  K.weit = z ? Math.max(30, hyp(z.x - m.x, z.y - m.y)) : 160;
  const M = mscMund3(m, _mscM);
  K.dx = M ? M.x - x0 : 0;
  K.dz = M ? M.z - z0 : 0;
  K.y0 = M ? Math.max(0.25, M.y) : 0.9;
  // nie hinter dem Ziel beginnen
  const l = K.dx * pr.vx + K.dz * pr.vy, zu = l - Math.max(0.1, K.weit * U3 - 0.55);
  if (zu > 0) { K.dx -= pr.vx * zu; K.dz -= pr.vy * zu; }
  K.D = Math.max(70, (Math.hypot(K.dx, K.dz) / U3) * 1.35);
  K.x0 = x0;
  K.z0 = z0;
  // Drachen stoßen den Kopf beim Speien weit vor: die Mündung geht die ersten Augenblicke mit
  K.maul = !!(a && a.model.gd);
  return K;
}
function mscMaul3(pr, K) {
  if (!K.maul || pr.traveled > 75) return;
  const M = mscMund3(pr.source, _mscM);
  if (!M) return;
  const dx = M.x - K.x0, dz = M.z - K.z0, l = dx * pr.vx + dz * pr.vy, zu = l - Math.max(0.1, K.weit * U3 - 0.55);
  if (l < K.dx * pr.vx + K.dz * pr.vy) return;
  K.dx = dx - (zu > 0 ? pr.vx * zu : 0);
  K.dz = dz - (zu > 0 ? pr.vy * zu : 0);
  K.y0 = Math.max(0.25, M.y);
  K.D = Math.max(K.D, 110);
}
// Ort nach s Pixeln Weg: von der Mündung auf die wahre Flugbahn in Brusthöhe, Wurfgeschosse im Bogen
function mscOrt3(pr, K, s, out) {
  const u = Math.min(1, s / K.D), k = u * (1.35 - 0.35 * u), yB = PROJECTILE_LIFT * U3 * 1.3, P = K.P;
  out.set(K.x0 + pr.vx * s * U3 + K.dx * (1 - Math.min(1, k)), K.y0 + (yB - K.y0) * Math.min(1, k), K.z0 + pr.vy * s * U3 + K.dz * (1 - Math.min(1, k)));
  if (P.bogen) out.y += P.bogen * Math.sin(Math.PI * Math.min(1, s / K.weit)) * Math.min(1.4, K.weit / 130);
  return out;
}
function mscZeig3(h, K, o, d, l, platzt, op) {
  const P = K.P, low = flmLowSh(), m = fx3Own(h, 'msc' + (P.netz || P.form) + (low ? 'L' : ''), () => mscNetzNeu3(P, low)), u = m.material.uniforms;
  m.position.copy(o);
  m.quaternion.setFromUnitVectors(_flmZ, d);
  u.uT.value = (game.time + K.seed) % 600;
  u.uSeed.value = K.seed;
  u.uR.value = P.r;
  u.uL.value = l;
  u.uW.value = P.w || 0;
  u.uF.value = P.f || 0;
  u.uP.value = platzt;
  u.uOp.value = op;
  u.uDim.value = flmDim();
  u.uD.value.set(P.d ? P.d[0] : 0, P.d ? P.d[1] : 0);
  u.uA.value.set(P.A);
  u.uB.value.set(P.B);
  u.uC.value.set(P.C);
  const ul = m.userData.fxm3l || (m.userData.fxm3l = { y: 0, r: 0 });
  ul.r = l * 1.3 + P.r * 2 + platzt * 1.6;
  if (P.schein && !(LOAD.level >= 2)) fx3MageSprite(h, 'sprite', 'disc', o.x, o.y, o.z, P.r * (7 + 5 * platzt), P.r * (7 + 5 * platzt), P.B, P.schein * op * (1 - platzt));
  if (P.schatten && !platzt) mGround(h, 'planeNmscS', 'disc', o.x / U3, o.z / U3, P.schatten, 0.025, 0, '#101418', 0.34 * op);
  if (P.licht) fireLight3(o.x, o.y, o.z, P.licht * (1 - platzt), 5.5);
}
const MSC_PLATZ3 = 0.42;
function mscBild3(h) {
  if (typeof V3 === 'undefined' || !V3.on) return;
  const t = game.time, viel = typeof opts !== 'undefined' && opts.graphics === 'niedrig' ? 8 : 16, b = ++MSC3.bild;
  let n = 0;
  for (const pr of game.projectiles) {
    if (pr.owner !== 'monster') continue;
    let K = pr.msc;
    if (K === undefined) { K = pr.msc = mscNeu3(pr); if (K) MSC3.an.push(pr); }
    if (!K) continue;
    K.f = b;
    if (K.stumm) { pr.body3 = t; continue; }
    if (n >= viel || !v3InView(pr.x, pr.y, 90)) continue;
    n++;
    mscMaul3(pr, K);
    mscOrt3(pr, K, pr.traveled, _mscP);
    mscOrt3(pr, K, pr.traveled + 7, _mscD).sub(_mscP).normalize();
    if (!(_mscD.lengthSq() > 0.5)) _mscD.set(pr.vx, 0, pr.vy);
    // der Schweif wächst aus der Mündung heraus
    mscOrt3(pr, K, 0, _mscQ);
    const l = Math.min(K.P.l, _mscQ.distanceTo(_mscP) + 0.12);
    // zum Ende der Reichweite verlischt es
    mscZeig3(h, K, _mscP, _mscD, l, 0, Math.min(1, (pr.range - pr.traveled) / 40));
    pr.body3 = t;
  }
  // was nicht mehr fliegt: am Ziel zerplatzen
  let j = 0;
  for (const pr of MSC3.an) {
    if (pr.msc.f === b) { MSC3.an[j++] = pr; continue; }
    if (!pr.done || pr.traveled > pr.range || !v3InView(pr.x, pr.y, 90)) continue;
    // aus der Nähe: Biss oder Krallen genau dann, wenn der Schaden ankommt
    if (pr.msc.stumm) {
      addEffect({ type: pr.msc.stumm === 'bite' ? 'bite3' : 'claw3', x: pr.x, y: pr.y - 14, dur: 0.3, color: STRIKE_COLORS[pr.msc.stumm === 'bite' ? 'bite' : 'claw'], flip: pr.vx < 0, size: 1.1 });
      continue;
    }
    const o = mscOrt3(pr, pr.msc, pr.traveled, new THREE.Vector3());
    o.set(o.x - pr.vx * 0.12, o.y + 0.12, o.z - pr.vy * 0.12 + 0.1);
    MSC3.aus.push({ K: pr.msc, o, d: new THREE.Vector3(pr.vx, 0, pr.vy), t0: t });
  }
  MSC3.an.length = j;
  if (MSC3.aus.length > 14) MSC3.aus.splice(0, MSC3.aus.length - 14);
  j = 0;
  for (const a of MSC3.aus) {
    const u = (t - a.t0) / MSC_PLATZ3;
    if (u < 0 || u >= 1) continue;
    MSC3.aus[j++] = a;
    // Pfeile bleiben nicht stehen: nur die Splitter anderer Geschosse fliegen
    if (a.K.P.form !== 'pfeil') mscZeig3(h, a.K, a.o, a.d, 0.35 * (1 - u), Math.max(0.02, u), 1);
  }
  MSC3.aus.length = j;
}
FX3_HOOKS.push({ parts: [], fn: mscBild3 });
