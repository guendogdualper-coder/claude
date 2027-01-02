// Monster in der 2D-Ansicht (seit 16.91)
//
// Bis 16.90 waren die Monster in 2D eigene kleine Zeichnungen (figuren.js) mit vier Laufbildern: Sie rutschten beim
// Angriff nur ein Stück nach vorn und kippten im Tod steif um. Jetzt zeigt der Pixel-Stil dieselben Körper und Bewegungen
// wie die 3D-Ansicht: tools/mobs2d stellt jedes Monster in 3D in seine Haltungen und backt daraus einen Bogen kleiner
// Bilder (bilder/mobs2d/<art>.webp, Verzeichnis MOB2D_DATEN in mobs2d-daten.js). Je Art schräg von vorn und schräg von
// hinten (nach links gespiegelt): Stand mit Atem, ein Doppelschritt in acht Bildern, Ausholen–Treffer–Ausklang, bei Bossen
// der Zauber, dazu der Sturz.
//
// Die Bögen kommen erst, wenn ein Monster der Art in die Nähe kommt (ein Bogen etwa 10–80 KB). Bis dahin, ohne Netz und
// im Stil „Fein“ zeichnet das Spiel wie bisher (monsterSprite).
const MOB2D = { an: true, bogen: new Map(), fertig: [], punkte: 0, vorAb: 0, R: 1500 };
const MOB2D_STAND = [0, 1, 2, 3, 2, 1];
// so viele Bildpunkte dürfen alle Bögen zusammen im Speicher halten (je Million 4 MB)
const MOB2D_PUNKTE = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches ? 14e6 : 30e6;
// Zauber, die wie ein Hieb aussehen; alle anderen heben die Arme (Gruppe z)
const MOB2D_HIEB = new Set(['slam', 'buster', 'line', 'charge', 'leap', 'smash', 'cleave', 'sweep', 'stomp', 'quake']);

function mob2dBogen(typeId) {
  const D = typeof MOB2D_DATEN !== 'undefined' ? MOB2D_DATEN[typeId] : null;
  if (!D || !MOB2D.an) return null;
  const q = D[2] || typeId, jetzt = performance.now();
  let B = MOB2D.bogen.get(q);
  if (B && B.fehlt && jetzt - B.fehlt > 20000) B = null;
  if (!B) {
    B = { bild: null, fehlt: 0, sp: [], zuletzt: jetzt };
    MOB2D.bogen.set(q, B);
    const im = new Image();
    im.decoding = 'async';
    const da = () => MOB2D.fertig.push([B, im]);
    // entpacken abseits des Bildtakts; in Gebrauch nimmt ihn mob2dVorlauf, höchstens einen je Bild
    im.onload = () => { if (im.decode) im.decode().then(da, da); else da(); };
    im.onerror = () => { B.fehlt = performance.now(); };
    im.src = 'bilder/mobs2d/' + q + '.webp';
  }
  B.zuletzt = jetzt;
  return B.bild ? B : null;
}
// Bild als fertige Bitmap halten: Der Browser muss es später nicht mitten im Kampf neu entpacken
function mob2dNehmen(B, im) {
  const fest = (bild) => {
    B.bild = bild;
    MOB2D.punkte += bild.width * bild.height;
    if (MOB2D.punkte > MOB2D_PUNKTE) mob2dAufraeumen();
  };
  const selbst = () => {
    const c = newCanvas(im.naturalWidth, im.naturalHeight);
    const x = c.getContext('2d');
    x.drawImage(im, 0, 0);
    // Entpacken fehlgeschlagen (Speicher knapp): leer. Dann lieber die alte Zeichnung als ein unsichtbares Monster
    const p = x.getImageData(0, 0, Math.min(c.width, 160), Math.min(c.height, 160)).data;
    for (let i = 3; i < p.length; i += 4) if (p[i] > 100) return fest(c);
    B.fehlt = performance.now();
  };
  if (typeof createImageBitmap === 'function') createImageBitmap(im).then(fest, selbst);
  else selbst();
}
// zu viel im Speicher: die am längsten nicht gebrauchten Bögen loslassen
function mob2dAufraeumen() {
  const jetzt = performance.now();
  const alt = [...MOB2D.bogen].filter(([, B]) => B.bild && jetzt - B.zuletzt > 8000).sort((a, b) => a[1].zuletzt - b[1].zuletzt);
  for (const [k, B] of alt) {
    if (MOB2D.punkte <= MOB2D_PUNKTE * 0.8) break;
    MOB2D.punkte -= B.bild.width * B.bild.height;
    MOB2D.bogen.delete(k);
  }
}
// jedes Bild: einen geladenen Bogen in Gebrauch nehmen; alle 0,6 s die Arten in der Nähe laden, bevor sie zu sehen sind
function mob2dVorlauf(x, y) {
  const f = MOB2D.fertig.shift();
  if (f) mob2dNehmen(f[0], f[1]);
  const t = performance.now();
  if (t < MOB2D.vorAb || !pixel2dAktiv()) return;
  MOB2D.vorAb = t + 600;
  const R = MOB2D.R;
  for (const m of game.monsters) if (m.typeId && Math.abs(m.x - x) < R && Math.abs(m.y - y) < R) mob2dBogen(m.typeId);
}

// ein Bild aus dem Bogen: q ist der Ausschnitt (blitSprite), img erst auf Wunsch eine eigene kleine Fläche (Aufblitzen,
// Schatten, Geisterbild, Auflösen)
function mob2dSprite(B, D, gi, hin, i) {
  const [w, h, ax, ay, y0, spalten, n] = D[gi];
  const k = Math.min(n - 1, i) + (hin ? n : 0), key = gi * 64 + k;
  let sp = B.sp[key];
  if (!sp) {
    const U = PIX.units, bogen = B.bild;
    const q = [(k % spalten) * (w + 1), y0 + Math.floor(k / spalten) * (h + 1), w, h];
    let c = null;
    sp = B.sp[key] = { bogen, q, bounds: { x: -ax * U, y: -ay * U, w: w * U, h: h * U }, flash: null };
    Object.defineProperty(sp, 'img', {
      get() {
        if (!c) {
          c = newCanvas(w, h);
          c.getContext('2d', CPU_CANVAS).drawImage(bogen, q[0], q[1], w, h, 0, 0, w, h);
        }
        return c;
      }
    });
  }
  return sp;
}
const mob2dZ = (D) => (D.length > 7 ? 6 : 0);
const mob2dT = (D) => D.length - 1;

// Welches Bild zeigt das Monster gerade? null: noch kein Bogen (dann die alte Zeichnung)
// Antwort: { sp, schatten, links, hin }
function mob2dWahl(m, t, fest) {
  if (!PIX.inWorld || !pixel2dAktiv()) return null;
  const D = typeof MOB2D_DATEN !== 'undefined' ? MOB2D_DATEN[m.typeId] : null;
  const B = D && mob2dBogen(m.typeId);
  if (!B) return null;
  let S = m.__m2;
  if (!S) S = m.__m2 = { x: m.x, y: m.y, vx: 0, vy: 0, t, ph: ((m.id || 0) * 0.37) % 1, gehAb: -9, schlag: -9, ruf: 0, hin: false, links: m.facing < 0, blick: m.facing, seit: 0, gi: 3, i: 0 };
  if (!fest) {
    const dt = Math.max(0, Math.min(0.1, t - S.t));
    const dx = m.x - S.x, dy = m.y - S.y, w = hyp(dx, dy);
    if (w < 70) {
      S.ph = (S.ph + w / Math.abs(D[0])) % 1;
      const k = Math.min(1, dt * 7);
      S.vx += (dx - S.vx) * k;
      S.vy += (dy - S.vy) * k;
    }
    S.x = m.x;
    S.y = m.y;
    S.t = t;
    mob2dRichtung(m, S, t);
    mob2dHaltung(m, D, S, t);
  }
  const sp = mob2dSprite(B, D, S.gi, S.hin, S.i);
  // Schlagschatten: im Gang mit den Beinen (große Körper mit jedem zweiten Bild), sonst aus dem Stand – so bleiben es
  // wenige eigene Schattenbilder
  const schatten = S.gi !== 4 ? mob2dSprite(B, D, 3, S.hin, 0) : D[4][1] > 90 ? mob2dSprite(B, D, 4, S.hin, S.i & 6) : sp;
  return { sp, schatten, links: S.links, hin: S.hin };
}
// Blickrichtung: aus dem Weg, im Kampf zum Ziel. Beide Wechsel brauchen etwas Spielraum, damit nichts flackert
function mob2dRichtung(m, S, t) {
  const z = m.target && !m.target.dead ? m.target : null;
  let x = S.vx, y = S.vy;
  if (z && (!m.moving || m.windup > 0 || m.attackAnim > 0)) { x = z.x - m.x; y = z.y - m.y; } else if (!m.moving) {
    // im Stand (auch beim Gast im Mehrspieler, ohne bekanntes Ziel) zählt nur ein neuer Blick nach links oder rechts
    if (m.facing && m.facing !== S.blick) { S.blick = m.facing; S.links = m.facing < 0; }
    return;
  }
  const n = Math.abs(x) + Math.abs(y);
  if (n < 0.02) return;
  const hin = S.hin ? y / n < -0.12 : y / n < -0.34;
  const links = Math.abs(x) / n > 0.16 ? x < 0 : S.links;
  if (hin === S.hin && links === S.links) { S.seit = t; return; }
  if (t - S.seit > 0.07 || m.windup > 0) { S.hin = hin; S.links = links; S.seit = t; }
}
function mob2dHaltung(m, D, S, t) {
  const z = mob2dZ(D);
  const c = z ? (m.typeId === 'aelvyr' ? m.aelCast : m.bsCast) : null;
  if (c) {
    const u = t - c.t0, lang = c.lang || 0;
    if (u >= 0 && u < c.d + 0.62 + lang) {
      if (MOB2D_HIEB.has(c.kind)) { S.gi = 5; S.i = u < c.d * 0.5 ? 0 : u < c.d - 0.03 ? 1 : u < c.d + 0.07 + lang ? 2 : u < c.d + 0.2 + lang ? 3 : u < c.d + 0.4 + lang ? 4 : 5; }
      else { S.gi = z; S.i = u < c.d * 0.5 ? 0 : u < c.d ? 1 : u < c.d + 0.32 + lang ? 2 : 3; }
      return;
    }
  }
  if (m.windup > 0) {
    S.gi = 5;
    S.i = 1 - m.windup / (m.windupMax || 0.4) < 0.52 ? 0 : 1;
    return;
  }
  if (m.attackAnim > 0) S.schlag = t - (0.25 - Math.min(0.25, m.attackAnim));
  const u = t - S.schlag;
  if (u >= 0 && u < (m.moving ? 0.26 : 0.46)) {
    S.gi = 5;
    S.i = u < 0.07 ? 2 : u < 0.17 ? 3 : u < 0.31 ? 4 : 5;
    return;
  }
  if (m.moving) S.gehAb = t;
  if (t - S.gehAb < 0.09) {
    S.gi = 4;
    // Geister schweben ohne festen Schritt (Länge negativ): ihre acht Bilder laufen hin und zurück, ohne Sprung am Ende
    const n = D[4][6], j = Math.floor(S.ph * (D[0] < 0 ? 2 * n - 2 : n));
    S.i = D[0] < 0 && j >= n ? 2 * n - 2 - j : j % n;
    return;
  }
  // Bosse brüllen, wenn der Kampf beginnt
  if (z && m.target && !m.target.dead) {
    if (!S.ruf) S.ruf = t;
    const r = t - S.ruf;
    if (r < 1.25) { S.gi = z; S.i = r < 0.3 ? 0 : r < 1.05 ? 2 : 3; return; }
  } else if (S.ruf && m.hp >= m.maxHp) S.ruf = 0;
  S.gi = 3;
  S.i = MOB2D_STAND[Math.floor(t / 0.56 + (m.id || 0) * 0.71) % 6];
}
// hochgeschleudert (Felsenfaust, Sprungschlag …): Höhe über dem Boden
function mob2dHoch(m, t) {
  const L = m.lift;
  if (!L) return 0;
  const k = (t - L.start) / L.dur;
  return k > 0 && k < 1 ? Math.sin(k * Math.PI) * L.h : 0;
}
// Treffer: kurz vom Angreifer weg zucken (große Körper kaum)
function mob2dZuck(m, neu) {
  const f = m.hitFlash > 0 ? Math.min(1, m.hitFlash / 0.12) : 0;
  return f ? (neu.links ? 1 : -1) * f * (m.type.boss || m.type.raid ? 0.7 : 2.7) : 0;
}
// Höhe für Namen und Lebensbalken (hochgeschleudert fliegen sie mit)
function mob2dHoehe(e) {
  if ((typeof V3 !== 'undefined' && V3.on) || !pixel2dAktiv()) return 0;
  const D = typeof MOB2D_DATEN !== 'undefined' ? MOB2D_DATEN[e.typeId] : null;
  if (!D) return 0;
  const B = MOB2D.bogen.get(D[2] || e.typeId);
  return B && B.bild ? D[1] + mob2dHoch(e, game.time) : 0;
}
// für den Gefallenen: Bogen und letzte Blickrichtung (tod2d.js)
function mob2dTot(m) {
  if (!pixel2dAktiv()) return null;
  const D = typeof MOB2D_DATEN !== 'undefined' ? MOB2D_DATEN[m.typeId] : null;
  const B = D && mob2dBogen(m.typeId), S = m.__m2;
  return B ? { B, D, hin: !!(S && S.hin), links: S ? S.links : m.facing < 0 } : null;
}
// Mini-Bosse unter den Haustieren (haustiere.js): derselbe Weg mit eigenen kleinen Bögen
function mob2dMini(f) {
  const M = f.__m2f || (f.__m2f = { typeId: f.id, id: 1 });
  M.x = f.x;
  M.y = f.y;
  M.moving = !!f.moving;
  M.facing = f.dirX < 0 ? -1 : 1;
  return mob2dWahl(M, f.t, false);
}
// Stand von vorn (Statuen im Zuhause)
function mob2dStand(typeId) {
  const D = typeof MOB2D_DATEN !== 'undefined' && pixel2dAktiv() ? MOB2D_DATEN[typeId] : null;
  const B = D && mob2dBogen(typeId);
  return B ? mob2dSprite(B, D, 3, false, 0) : null;
}

// --- Geschosse der Monster in 2D ------------------------------------------------------------------------------------
// Bis 16.90 flog aus jedem Fernkämpfer dieselbe Leuchtkugel. Jetzt gelten Form und Farben der 3D-Ansicht (mscPlan3,
// mobs3d-geschosse.js): Feuer, Seelenlicht, Gift, Kristall, Blitz, Wind, Fels, Pfeil. Das Geschoss beginnt in Höhe von Maul
// oder Hand und sinkt auf Brusthöhe; Gift und Fels fliegen im Bogen. Bahn, Tempo und Treffer rechnet weiter kampf.js.
const MOB2D_KNICK = [[1, 0.1], [0.55, 0.8], [-0.2, 0.95], [-0.95, 0.5], [-0.9, -0.45], [-0.3, -1], [0.6, -0.75]];
function mob2dGeschoss(ctx, pr) {
  const m = pr.source;
  if (pr.owner !== 'monster' || !m || !m.type || typeof mscPlan3 !== 'function') return false;
  const P = mscPlan3(m.typeId, pr.color);
  const s = pr.traveled || 0;
  let K = pr.__m2;
  if (!K) {
    const z = m.target;
    K = pr.__m2 = { weit: z ? Math.max(40, hyp(z.x - m.x, z.y - m.y)) : 160, hoch: Math.max(18, figureHeight(m) * (m.type.boss || m.type.raid ? 0.6 : 0.56)), seed: ((m.id || 1) * 7.3 + pr.vx * 11) % 40 };
  }
  // Höhe über dem Boden und Neigung der Bahn
  const D = Math.min(170, Math.max(60, K.weit * 0.85));
  const hoehe = (w) => PROJECTILE_LIFT + (K.hoch - PROJECTILE_LIFT) * Math.max(0, 1 - w / D) ** 1.4 + (P.bogen ? P.bogen * 34 * Math.sin(Math.PI * Math.min(1, w / K.weit)) * Math.min(1.4, K.weit / 130) : 0);
  const h = hoehe(s);
  const ang = Math.atan2(pr.vy - (hoehe(s + 4) - h) / 4, pr.vx);
  const t = game.time + K.seed;
  const r = Math.max(3.6, P.r * 30);
  const l = Math.min(P.l * 24, 8 + s * 0.7);
  ctx.save();
  softShadow(ctx, pr.x, pr.y + 3, r * 1.1, r * 0.45, 0.22);
  if (P.schein) {
    ctx.globalCompositeOperation = 'lighter';
    glow(ctx, pr.x, pr.y - h, r * 3.4, P.B, P.schein * 1.6);
    ctx.globalCompositeOperation = 'source-over';
  }
  ctx.translate(pr.x, pr.y - h);
  ctx.rotate(P.form === 'stein' ? t * 7 : ang);
  switch (P.form) {
    case 'feuer': {
      // drei Zungen ineinander, hinten züngelnd, dazu Funken
      for (const [k, farbe] of [[1.12, P.C], [0.86, P.B], [0.48, P.A]]) {
        const R = r * k, L = l * (0.3 + 0.7 * k), y1 = Math.sin(t * 19 + k * 3) * R * 0.4, y2 = Math.sin(t * 15 + k) * R * 0.8;
        ctx.fillStyle = farbe;
        ctx.beginPath();
        ctx.moveTo(R, 0);
        ctx.quadraticCurveTo(R * 0.9, -R * 1.05, -R * 0.3, -R * 0.95);
        ctx.quadraticCurveTo(-L * 0.5, -R * 0.5 + y1, -L, y2);
        ctx.quadraticCurveTo(-L * 0.5, R * 0.6 + y1, -R * 0.3, R * 0.95);
        ctx.quadraticCurveTo(R * 0.9, R * 1.05, R, 0);
        ctx.fill();
      }
      for (let i = 0; i < 4; i++) {
        const u = (t * 2.6 + i * 0.27) % 1;
        ctx.fillStyle = u < 0.5 ? P.A : P.B;
        const g = 2.6 * (1 - u * 0.6);
        ctx.fillRect(-l * (0.35 + u * 0.95), Math.sin(i * 2.4 + t * 6) * r * (0.5 + u * 0.7), g, g);
      }
      break;
    }
    case 'gift': {
      // Tropfen mit Glanzlicht, dahinter kleinere
      for (let i = 3; i >= 0; i--) {
        const k = i ? 0.62 - i * 0.13 : 1, x = i ? -r * (0.7 + i * 0.75) : 0, y = i ? Math.sin(t * 9 + i * 1.9) * r * 0.35 : 0;
        const q = i ? 0 : Math.sin(t * 13) * 0.09;
        ctx.fillStyle = P.C;
        ctx.beginPath();
        ctx.ellipse(x, y, r * k * (1.12 + q) + 1.1, r * k * (0.95 - q) + 1.1, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = P.B;
        ctx.beginPath();
        ctx.ellipse(x, y, r * k * (1.12 + q), r * k * (0.95 - q), 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = P.A;
        circle(ctx, x + r * k * 0.25, y - r * k * 0.35, Math.max(1, r * k * 0.3));
      }
      break;
    }
    case 'kristall': {
      for (const [x, y, k] of [[-l * 0.8, r * 0.55 * Math.sin(t * 5), 0.42], [-l * 0.45, -r * 0.6, 0.55], [0, 0, 1]]) {
        const R = r * k, a = R * 2.3, b = -R * 1.7;
        ctx.fillStyle = P.B;
        ctx.strokeStyle = P.C;
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(x + a, y);
        ctx.lineTo(x + R * 0.3, y - R * 0.85);
        ctx.lineTo(x + b, y);
        ctx.lineTo(x + R * 0.3, y + R * 0.85);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = P.A;
        ctx.beginPath();
        ctx.moveTo(x + a * 0.86, y - 0.3);
        ctx.lineTo(x + R * 0.3, y - R * 0.6);
        ctx.lineTo(x + b * 0.8, y - 0.3);
        ctx.closePath();
        ctx.fill();
      }
      break;
    }
    case 'blitz': {
      const seed = Math.floor(t / 0.05);
      for (const [w, c, z] of [[4.6, P.C, 9], [2.8, P.B, 9], [1.4, P.A, 9]]) {
        ctx.strokeStyle = c;
        ctx.lineWidth = w;
        zigzag(ctx, r, 0, -l - 8, 0, seed, z);
        ctx.stroke();
      }
      ctx.fillStyle = P.B;
      circle(ctx, 0, 0, r * 1.15);
      ctx.fillStyle = P.A;
      circle(ctx, 0, 0, r * 0.75);
      break;
    }
    case 'wind': {
      // zwei Sicheln hintereinander, bei Harpyien mit Federn dazwischen
      const R = Math.min(13, r);
      for (let i = 2; i >= 0; i--) {
        const k = 1 - i * 0.2;
        ctx.globalAlpha = 0.95 - i * 0.28;
        ctx.strokeStyle = i ? P.B : P.A;
        ctx.lineWidth = 3.2 - i * 0.7;
        ctx.beginPath();
        ctx.arc(-R - i * 7, 0, R * k * 1.15, -1.05 - 0.08 * Math.sin(t * 12 + i), 1.05 + 0.08 * Math.sin(t * 12 + i));
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      if (P.federn) for (let i = 0; i < 2; i++) {
        const w = t * 9 + i * 2.6, x = -9 - i * 8, y = Math.sin(t * 6 + i * 3) * 6;
        ctx.strokeStyle = P.federn[i];
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(x - Math.cos(w) * 4, y - Math.sin(w) * 4);
        ctx.lineTo(x + Math.cos(w) * 4, y + Math.sin(w) * 4);
        ctx.stroke();
      }
      break;
    }
    case 'pfeil': {
      const F = P.pfeil || {};
      ctx.strokeStyle = darker(F.holz || '#8a6a44', 0.4);
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(-12, 0);
      ctx.lineTo(5, 0);
      ctx.stroke();
      ctx.strokeStyle = F.holz || '#8a6a44';
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.fillStyle = F.feder || '#cfd3da';
      for (const q of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(-7, 0);
        ctx.lineTo(-10, q * 3);
        ctx.lineTo(-14, q * 3);
        ctx.lineTo(-12, 0);
        ctx.closePath();
        ctx.fill();
      }
      ctx.fillStyle = F.eisen || '#cfd3da';
      ctx.beginPath();
      ctx.moveTo(10, 0);
      ctx.lineTo(4, -2.8);
      ctx.lineTo(4, 2.8);
      ctx.closePath();
      ctx.fill();
      if (P.glut) for (let i = 0; i < 3; i++) {
        const u = (t * 3 + i * 0.33) % 1;
        ctx.fillStyle = i ? P.B : P.A;
        ctx.fillRect(4 - u * 16, Math.sin(i * 2 + t * 8) * 2.6 * u, 2.2 * (1 - u * 0.5), 2.2 * (1 - u * 0.5));
      }
      break;
    }
    case 'stein': {
      const eck = (k, dx, dy) => { ctx.beginPath(); MOB2D_KNICK.forEach(([x, y], i) => (i ? ctx.lineTo(x * r * k + dx, y * r * k + dy) : ctx.moveTo(x * r * k + dx, y * r * k + dy))); ctx.closePath(); };
      ctx.fillStyle = P.C;
      eck(1.28, 0, 0);
      ctx.fill();
      ctx.fillStyle = mixColor(P.C, P.B, 0.55);
      eck(1.02, 0, 0);
      ctx.fill();
      ctx.fillStyle = P.B;
      eck(0.5, -r * 0.2, -r * 0.25);
      ctx.fill();
      break;
    }
    default: {
      // Seelenlicht: heller Kopf, schlängelnder Schweif
      const n = 9;
      for (const [k, farbe, op] of [[1.25, P.C, 0.55], [0.95, P.B, 0.9], [0.5, P.A, 1]]) {
        ctx.fillStyle = farbe;
        ctx.globalAlpha = op;
        for (let i = n - 1; i >= 0; i--) {
          const u = i / n;
          circle(ctx, -l * 1.15 * u, Math.sin(t * 11 - i * 0.75) * (P.w || 0.15) * 34 * u, Math.max(0.7, r * k * (1 - u) ** 0.8));
        }
      }
      ctx.globalAlpha = 1;
    }
  }
  ctx.restore();
  return true;
}
