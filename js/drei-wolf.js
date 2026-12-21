'use strict';
// Wölfe und alle Hundeartigen in 3D (seit 16.24, Auftrag in docs/wolf-neu-prompt.md): Hund, Wolf, Alphawolf, Eiswolf,
// Fuchs, Schakal, Hyäne, Warg, Moorwolf, Höllenhund und ihre Verwandten. Bis 16.23 pendelte jeder Lauf als ein steifes
// Stück vor und zurück, Kopf, Ohren und Rute waren aufgesteckte Einzelteile und die Augen leuchtende Kugeln.
// Jetzt: ein Körper aus Blender (tools/blender/wolf.py) mit eigenem Skelett aus 27 Knochen – jeder Lauf mit Ober-,
// Unterarm bzw. -schenkel und Pfote, dazu Hüfte, Rutenglieder, Ohren, Augenlider, Brustkorb und Unterkiefer – und echte
// Augen (mandelförmig, Iris, Pupille, Lidrand, Glanzpunkt). Der Gang setzt die Pfoten wie ein Hund: Schritt (eine Pfote
// nach der anderen), Trab (diagonale Paare) und Galopp; die Pfoten stehen beim Auftreten fest am Boden, eine
// Zwei-Knochen-IK beugt Ellbogen und Knie, Handgelenk und Sprunggelenk knicken beim Vorschwingen ein. Dazu Kopf
// (im Trab tief, ruhig gehalten, dreht in Kurven voraus), Rute, Ohren, Atmen, Blinzeln, Umsehen und der Biss mit Ducken,
// Vorschnellen und zuschnappendem Kiefer. Arten unterscheiden sich in Farbe (Masken des Modells), Schnauzenlänge,
// Ohren, Rute und Mähne.

// Abgeleitete Daten aus BLENDER3[name].x (einmal je Modell; seit 16.25 auch für die Katze, Modell raubkatze):
// Skelett, Beinlängen und Ruhewinkel für die IK, Ankerpunkte.
// Winkel in der Seitenebene (y, z): 0 = senkrecht nach unten, positiv nach hinten (–z); +rotation.x schwenkt nach hinten.
function wolfDaten3(name = 'wolf') {
  const d = BLENDER3[name];
  if (d.wd3) return d.wd3;
  const X = d.x;
  const R = X.skelett.map((k) => k[0]);
  const an = X.anker;
  const wnk = (a, b) => Math.atan2(-(b[2] - a[2]), -(b[1] - a[1]));
  const lg = (a, b) => Math.hypot(b[1] - a[1], b[2] - a[2]);
  const beine = [];
  for (const [up, low, foot, front, sx] of [[3, 13, 17, 1, 1], [4, 14, 18, 1, -1], [5, 15, 19, 0, 1], [6, 16, 20, 0, -1]]) {
    const S = R[up], E = R[low], C = R[foot];
    const pf = front ? an.pfoteV : an.pfoteH;
    const Pw = [pf[0] * sx, pf[1], pf[2]];
    beine.push({
      up, low, foot, front: !!front, sx, L1: lg(S, E), L2: lg(E, C), Lp: lg(C, Pw), a1: wnk(S, E), a2: wnk(E, C), a3: wnk(C, Pw),
      paw: Pw, zehe: pf[3], bend: front ? 1 : -1
    });
  }
  return (d.wd3 = { rig: rigOf(X.skelett), beine, an, R });
}

// Schnitt einer achsenparallelen Linie mit der Hülle: Linie längs Achse k durch (a, b) auf den Achsen i, j; sg = 1 gibt
// den größten, sg = -1 den kleinsten Wert (z. B. Flanke: k = x; Bauch: k = y, sg = -1). Ohne Treffer ±Infinity.
function wolfStrahl3(r, i, j, k, a, b, sg = 1) {
  const p = r.pos;
  const I = r.idx;
  let best = -Infinity;
  for (let t = 0; t < I.length; t += 3) {
    const A = I[t] * 3, B = I[t + 1] * 3, C = I[t + 2] * 3;
    const d0 = (p[B + j] - p[C + j]) * (p[A + i] - p[C + i]) + (p[C + i] - p[B + i]) * (p[A + j] - p[C + j]);
    if (Math.abs(d0) < 1e-12) continue;
    const l1 = ((p[B + j] - p[C + j]) * (a - p[C + i]) + (p[C + i] - p[B + i]) * (b - p[C + j])) / d0;
    const l2 = ((p[C + j] - p[A + j]) * (a - p[C + i]) + (p[A + i] - p[C + i]) * (b - p[C + j])) / d0;
    if (l1 < 0 || l2 < 0 || l1 + l2 > 1) continue;
    const v = sg * (l1 * p[A + k] + l2 * p[B + k] + (1 - l1 - l2) * p[C + k]);
    if (v > best) best = v;
  }
  return sg * best;
}
// dünne Linie aus Stäbchen durch Punkte auf der Oberfläche (Rippen, Narbe, Streifen)
function wolfLinie3(A, pts, color, d, o) {
  for (let k = 0; k + 1 < pts.length; k++) {
    const a = pts[k], b = pts[k + 1];
    const v = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const l = Math.hypot(v[0], v[1], v[2]);
    if (!(l > 1e-4)) continue;
    pointAt3(A, box3(), color, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], v, Object.assign({ s: [d, l * 1.1, d], mat: 'face', noShadow: true }, o));
  }
}

// Form je Art: Schnauze länger und schmaler (Fuchs, Schakal) oder kürzer und kräftiger (Hyäne), große oder runde
// Ohren, dünne Rute (Hund, Hyäne), dichtere Mähne. Verformt wird eine Kopie der Hülle (bzw. des Kiefers).
const WOLF3_SCHNAUZE = 0.672;
function wolfSchnauze3(V, x, y, z) {
  if (V.mz === 1 || z <= WOLF3_SCHNAUZE) return [x, y, z];
  const f = Math.min(1, (z - WOLF3_SCHNAUZE) / 0.06);
  const q = 1 + (1 / Math.sqrt(V.mz) - 1) * f;
  return [x * q, 0.845 + (y - 0.845) * q, WOLF3_SCHNAUZE + (z - WOLF3_SCHNAUZE) * V.mz];
}
function wolfVerform3(name, farben, V) {
  const basis = blenderGeo3(name, farben);
  const leer = V.mz === 1 && V.ohrL === 1 && V.ohrB === 1 && V.rute === 1 && !V.maehne;
  if (!basis || leer || (name !== 'wolf' && V.mz === 1)) return basis;
  const key = 'wolfv:' + name + ':' + basis.uuid + ':' + [V.mz, V.ohrL, V.ohrB, V.rute, V.maehne].join(',');
  return geo3(key, () => {
    const g = basis.clone();
    const P = g.attributes.position;
    const N = basis.attributes.normal;
    const d = BLENDER3[name];
    const r = blRoh3(d);
    const kan = (d.k || '').split(',');
    const im = kan.indexOf('maehne');
    const m = kan.length;
    const an = wolfDaten3().an;
    const rp = an.rute;
    for (let i = 0; i < P.count; i++) {
      let x = P.getX(i), y = P.getY(i), z = P.getZ(i);
      if (name === 'wolf') {
        let wo = 0, wt = 0;
        for (let c = 0; c < 4; c++) {
          const b = r.bi[i * 4 + c], w = r.bw[i * 4 + c] / 255;
          if (b === 23 || b === 24) wo += w;
          if (b === 7 || b === 21 || b === 22) wt += w;
        }
        // Ohren: längs der Ohrachse strecken, quer verbreitern
        if (wo > 0 && (V.ohrL !== 1 || V.ohrB !== 1)) {
          const sx = x < 0 ? -1 : 1;
          const o0 = an.ohr[0], o1 = an.ohr[1];
          const ux = (o1[0] - o0[0]) * sx, uy = o1[1] - o0[1], uz = o1[2] - o0[2];
          const ul = Math.hypot(ux, uy, uz);
          const qx = x - o0[0] * sx, qy = y - o0[1], qz = z - o0[2];
          const ax = (qx * ux + qy * uy + qz * uz) / ul;
          const px = qx - (ax * ux) / ul, py = qy - (ax * uy) / ul, pz = qz - (ax * uz) / ul;
          const nx = (ax * V.ohrL * ux) / ul + px * V.ohrB, ny = (ax * V.ohrL * uy) / ul + py * V.ohrB, nz = (ax * V.ohrL * uz) / ul + pz * V.ohrB;
          x += (o0[0] * sx + nx - x) * wo;
          y += (o0[1] + ny - y) * wo;
          z += (o0[2] + nz - z) * wo;
        }
        // Rute: Abstand zur Rutenlinie verkleinern (glatte Rute statt buschiger)
        if (wt > 0 && V.rute !== 1) {
          let bd = Infinity, bx = 0, by = 0, bz = 0;
          for (let s = 0; s < rp.length - 1; s++) {
            const a0 = rp[s], a1 = rp[s + 1];
            const dx = a1[0] - a0[0], dy = a1[1] - a0[1], dz = a1[2] - a0[2];
            const l2 = dx * dx + dy * dy + dz * dz;
            const tt = Math.max(0, Math.min(1, ((x - a0[0]) * dx + (y - a0[1]) * dy + (z - a0[2]) * dz) / l2));
            const cx = a0[0] + dx * tt, cy = a0[1] + dy * tt, cz = a0[2] + dz * tt;
            const dd = (x - cx) ** 2 + (y - cy) ** 2 + (z - cz) ** 2;
            if (dd < bd) { bd = dd; bx = cx; by = cy; bz = cz; }
          }
          const k = 1 + (V.rute - 1) * Math.min(1, wt);
          x = bx + (x - bx) * k;
          y = by + (y - by) * k;
          z = bz + (z - bz) * k;
        }
        // Mähne: entlang der Flächennormalen aufplustern (Stärke aus der Mähnenmaske)
        if (V.maehne && im >= 0) {
          const w = (r.mask[i * m + im] / 255) * Math.max(0, Math.min(1, (N.getY(i) + 0.4) / 0.6));
          x += N.getX(i) * V.maehne * w;
          y += N.getY(i) * V.maehne * w;
          z += N.getZ(i) * V.maehne * w;
        }
      }
      const q = wolfSchnauze3(V, x, y, z);
      P.setXYZ(i, q[0], q[1], q[2]);
    }
    g.computeVertexNormals();
    return g;
  });
}

// Schlitzpupille (Fuchs, Luchs, Zauberkatzen): die Ringe der Pupille quer zusammendrücken (k: -0.68 = auf ein Drittel);
// mit kv auch der Höhe nach (Großkatzen: k = kv > 0 macht die runde Pupille größer)
function wolfSchlitz3(geo, name = 'wolf', k = -0.68, kv = 0) {
  return geo3('wolfauge-schlitz:' + geo.uuid + ':' + k + ':' + kv, () => {
    const g = geo.clone();
    const P = g.attributes.position;
    const [E, , AU, AV, , , , rp] = wolfDaten3(name).an.auge;
    for (let i = 0; i < P.count; i++) {
      const sx = P.getX(i) < 0 ? -1 : 1;
      const qx = P.getX(i) - E[0] * sx, qy = P.getY(i) - E[1], qz = P.getZ(i) - E[2];
      const u = qx * AU[0] * sx + qy * AU[1] + qz * AU[2];
      const v = qx * AV[0] * sx + qy * AV[1] + qz * AV[2];
      if (Math.hypot(u, v) > rp * 1.05) continue;
      const du = u * k, dv = v * kv;
      P.setXYZ(i, P.getX(i) + (du * AU[0] + dv * AV[0]) * sx, P.getY(i) + du * AU[1] + dv * AV[1], P.getZ(i) + du * AU[2] + dv * AV[2]);
    }
    return g;
  });
}

function wolf3(b, o, P) {
  const W = wolfDaten3();
  const an = W.an;
  const A = adder(b, P);
  const fur = o.fur;
  const belly = o.belly || lighter(fur, 0.2);
  // dunkle Schnauze (Hyänen) auch auf dem Nasenrücken; helle (Fuchs) nur an Lefzen, Wangen und Kehle
  const sc = o.snout ? new THREE.Color(o.snout) : null;
  const snoutDark = !!sc && sc.r + sc.g + sc.b < 1.0;
  // graues Fell wie beim echten Wolf: dunkler Sattel, gelbbraune Ohrrücken, Läufe und Nasenrücken (bei hellem Grau
  // deutlicher, bei dunklem nur angedeutet); farbige Arten (Eis, Fuchs, Knochen) behalten ihre eigenen Töne
  const fc = new THREE.Color(fur);
  const hell0 = 0.3 * fc.r + 0.59 * fc.g + 0.11 * fc.b;
  const warm = Math.max(fc.r, fc.g, fc.b) - Math.min(fc.r, fc.g, fc.b) < 0.08 ? (hell0 > 0.3 ? 0.35 : 0.15) : 0;
  const sattel0 = o.saddleFur || o.back || darker(fur, hell0 > 0.6 ? 0.25 : 0.46);
  // Farben der Masken (Mischfolge aus dem Modell): Sattel, Mähne, Bauch, Nasenrücken, helle Gesichtsmaske, Läufe,
  // Ohrrücken, Rutenspitze, Gaumen, Schwarz (Nase, Lefzen)
  const farben = {
    fell: fur, ruecken: sattel0, maehne: o.mane && o.ruff ? mixColor(o.mane, o.ruff, 0.35) : o.mane || o.ruff || mixColor(fur, belly, 0.3),
    bauch: belly, schnauze: snoutDark ? o.snout : mixColor(darker(fur, 0.08), '#a07a4a', warm * 0.8), hell: o.snout || lighter(belly, 0.2),
    dunkel: o.socks || mixColor(mixColor(fur, belly, 0.35), '#b08a5a', warm), ohr: o.earBack || mixColor(darker(fur, 0.25), '#a0703a', warm),
    spitze: o.tailTip || darker(fur, 0.5), maul: '#6a2420', schwarz: '#15100e'
  };
  const hyaene = !!(o.roundEars || (o.spots && o.ridge));
  const V = {
    mz: Math.round(((o.muzzle || 0.26) / 0.26) * 100) / 100,
    ohrL: o.bigEars ? 1.3 : hyaene ? 0.72 : 1, ohrB: o.bigEars ? 1.18 : hyaene ? 1.2 : 1,
    rute: o.bushy ? 1 : 0.6, maehne: o.mane ? 0.022 : o.ruff ? 0.012 : 0
  };
  A(wolfVerform3('wolf', farben, V), null, { bone: BQ.body, noShadow: true, ao: 0.12 });
  A(wolfVerform3('wolfkiefer', { fell: belly, bauch: lighter(belly, 0.1), maul: '#8a3a36', schwarz: '#15100e' }, V), null, { bone: BQ_JAW, noShadow: true });
  A(blenderGeo3('wolfschatten', { fell: '#000000' }), null, { bone: BQ.body, mat: 'shadow' });
  // Augen: eigene Scheiben auf der Hülle (Knochen 25, blinzeln über dessen Höhe); dunkle Augenfarben werden Bernstein
  const eye = o.glow ? o.eye || '#ffcc4a' : eye3Bright(o.eye || '#3a2a1a');
  let ag = blenderGeo3('wolfauge', { fell: '#0c0806', iris: eye, dunkel: darker(eye, 0.55), schwarz: '#0a0705', lid: o.angry ? '#0a0705' : null });
  if (o.slit) ag = wolfSchlitz3(ag);
  A(ag, null, { bone: 25, mat: o.glow ? 'glow' : 'face', ao: 0 });
  const [E, AN, AU, AV, ea, eb] = an.auge;
  if (!o.glow) for (const sx of [-1, 1]) {
    const q = (k) => E[k] * (k ? 1 : sx) + (AU[k] * -0.28 * ea + AV[k] * 0.38 * eb + AN[k] * 0.0042) * (k ? 1 : sx);
    A(sphere3(0.0026, 6, 4), '#ffffff', { bone: 25, p: [q(0), q(1), q(2)], mat: 'glow', ao: 0 });
  }
  // Zähne: obere Fänge am Kopf (mit fangs groß und über der Unterlippe sichtbar), untere am Kiefer; Zunge im Maul
  const fO = an.fangOben, fU = an.fangUnten;
  for (const sx of [-1, 1]) {
    const big = !!o.fangs;
    pointAt3(A, horn3(big ? 0.025 : 0.018, big ? 0.0062 : 0.005, 5), '#f2ead6', wolfSchnauze3(V, sx * (big ? 0.028 : fO[0]), fO[1] + 0.003, fO[2]), [sx * 0.08, -1, 0.1], { bone: BQ.head, mat: 'face', shine: 0.4 });
    pointAt3(A, horn3(0.017, 0.005, 5), '#f2ead6', wolfSchnauze3(V, sx * fU[0], fU[1] - 0.004, fU[2]), [0, 1, 0.15], { bone: BQ_JAW, mat: 'face', shine: 0.4 });
  }
  A(sphere3(1, 8, 6), '#b25a58', { bone: BQ_JAW, p: wolfSchnauze3(V, 0, 0.8235, 0.705), s: [0.021, 0.0045, 0.055 * V.mz], mat: 'face' });
  // Krallen vor den Zehen
  for (const L of W.beine) for (const [dx, dz] of [[0.014, 0], [0.035, -0.012]]) for (const s of [-1, 1]) {
    pointAt3(A, horn3(0.018, 0.0048, 4), '#1c140e', [L.paw[0] + s * dx, 0.014, L.zehe - 0.004 + dz], [0, -0.55, 1], { bone: L.foot, mat: 'face' });
  }
  // Besonderheiten einzelner Arten, genau auf der Hülle (Rücken über blHoehe3, Flanken und Bauch über wolfStrahl3);
  // Teile hinter der Lende hängen an der Hüfte (Knochen 12), damit sie im Galopp mit dem Becken mitgehen
  const r = blRoh3(BLENDER3.wolf);
  const oben = (x, z) => blHoehe3(r, x, z);
  const seite = (y, z) => wolfStrahl3(r, 1, 2, 0, y, z);
  const kn = (z) => (z < -0.17 ? 12 : BQ.body);
  // Ascheflecken (Warg)
  if (o.ash) for (let k = 0; k < 7; k++) {
    const x = ((k * 3) % 5 - 2) * 0.035, z = 0.3 - k * 0.1;
    A(sphere3(1, 6, 4), k % 2 ? o.ash : lighter(o.ash, 0.15), { bone: kn(z), p: [x, oben(x, z) - 0.004, z], s: [0.045, 0.012, 0.04], noShadow: true });
  }
  // Moorwolf: Algen und Wasserlinsen auf dem Rücken, nasse Strähnen unter dem Bauch, grüner Schleim am Maul
  if (o.algae) {
    for (const [x, z, s] of [[0.04, 0.22, 0.08], [-0.05, -0.05, 0.09], [0.03, -0.3, 0.07]]) A(ball(8), o.algae, { bone: kn(z), p: [x, oben(x, z) - 0.012, z], s: [s, 0.022, s * 1.4], top: lighter(o.algae, 0.25), topK: 0.6, noShadow: true });
    for (let k = 0; k < 4; k++) {
      const x = ((k * 7) % 5 - 2) * 0.03, z = 0.25 - k * 0.17;
      A(sphere3(0.016, 6, 4), '#a8d860', { bone: kn(z), p: [x, oben(x, z), z], s: [1, 0.4, 1], noShadow: true });
    }
    for (const [x, z] of [[0.05, 0.12], [-0.05, 0.12], [0.06, -0.08], [-0.06, -0.08]]) {
      const y = wolfStrahl3(r, 0, 2, 1, x, z, -1);
      if (isFinite(y)) pointAt3(A, horn3(0.09, 0.022, 4), darker(fur, 0.2), [x, y + 0.012, z], [0, -1, -0.3], { bone: BQ.body, s: [1, 1, 0.5], noShadow: true });
    }
    for (const sx of [-1, 1]) pointAt3(A, horn3(0.05, 0.01, 4), o.slime || '#9be07a', wolfSchnauze3(V, sx * 0.03, 0.782, 0.74), [0, -1, 0], { bone: BQ_JAW, mat: 'glow' });
  }
  // Tupfen auf Flanken und Keulen (Hyänen)
  if (o.spots) for (let k = 0; k < 18; k++) {
    const sx = k % 2 ? 1 : -1;
    const z = 0.22 - (((k * 37) % 13) / 13) * 0.62;
    const y = 0.6 + (((k * 53) % 7) / 7) * 0.18;
    const x = seite(y, z);
    if (!isFinite(x)) continue;
    A(sphere3(0.022 + (k % 3) * 0.005, 6, 4), o.spots, { bone: kn(z), p: [sx * (x - 0.003), y, z], s: [0.35, 1, 1.15], noShadow: true, ao: 0 });
  }
  // Rippen (ausgemergelte Hunde, Moorwölfe): dunkle Bögen auf den Flanken hinter dem Ellbogen
  if (o.ribs) for (const sx of [-1, 1]) for (let k = 0; k < 4; k++) {
    const z0 = 0.11 - k * 0.065;
    const pts = [];
    for (let j = 0; j < 5; j++) {
      const y = 0.73 - j * 0.04, z = z0 - j * 0.012;
      const x = seite(y, z);
      if (isFinite(x)) pts.push([sx * (x - 0.002), y, z]);
    }
    wolfLinie3(A, pts, darker(fur, 0.3), 0.009, { bone: BQ.body });
  }
  // leuchtende Streifen quer über den Rücken (Seelenhunde)
  if (o.stripes) for (let k = 0; k < 6; k++) {
    const z = 0.26 - k * 0.13;
    const pts = [];
    for (let j = -3; j <= 3; j++) {
      const x = j * 0.035, y = oben(x, z);
      if (isFinite(y)) pts.push([x, y - 0.001, z]);
    }
    wolfLinie3(A, pts, o.stripes, 0.011, { bone: kn(z), mat: o.glowStripes ? 'glow' : 'face' });
  }
  // Rückenkamm (Hyänen, Knochenhunde): Borsten bzw. Knochenzacken längs der Wirbelsäule
  if (o.ridge) for (let k = 0; k < 6; k++) {
    const z = 0.3 - k * 0.12;
    A(horn3(0.085 - Math.abs(k - 2.5) * 0.008, 0.028, 6), o.mane || darker(fur, 0.25), { bone: kn(z), p: [0, oben(0, z) - 0.015, z], r: [-0.45, 0, 0], noShadow: true });
  }
  // lodernde Mähne bis zur Rute (Höllenhund, Knochenhund)
  const mc = o.mane && new THREE.Color(o.mane);
  if (o.glowMane && mc && mc.r + mc.g + mc.b > 0.6) for (let k = 0; k < 5; k++) {
    const z = 0.28 - k * 0.15;
    pointAt3(A, horn3(0.15 - k * 0.02, 0.04, 5), k % 2 ? o.mane : lighter(o.mane, 0.25), [0, oben(0, z) - 0.01, z], [0, 1, -0.9], { bone: kn(z), mat: 'glow' });
  }
  // zerrissene Eisenfesseln an allen Unterarmen bzw. Unterschenkeln, eingebrannte Rune auf der Stirn
  if (o.shackles) for (const L of W.beine) {
    const e0 = W.R[L.low], c0 = W.R[L.foot];
    const p = [0.6 * c0[0] + 0.4 * e0[0], 0.6 * c0[1] + 0.4 * e0[1], 0.6 * c0[2] + 0.4 * e0[2]];
    A(torus3(0.05, 0.016, Math.PI * 2, 4, 10), o.shackles, { bone: L.low, p, r: [Math.PI / 2, 0, 0], shine: 0.8, noShadow: true });
    for (let k = 0; k < 2; k++) A(torus3(0.024, 0.008, Math.PI * 2, 3, 8), o.shackles, { bone: L.low, p: [p[0] + L.sx * 0.03, p[1] - 0.03 - k * 0.04, p[2] - 0.05], r: [0, k ? Math.PI / 2 : 0, 0.3], shine: 0.8, noShadow: true });
  }
  if (o.rune) {
    const st = an.stirn;
    A(torus3(0.03, 0.007, Math.PI * 2, 3, 10), o.rune, { bone: BQ.head, p: [st[0], st[1] + 0.004, st[2]], r: [-1.02, 0, 0], mat: 'glow' });
    A(box3(), o.rune, { bone: BQ.head, p: [st[0], st[1] + 0.006, st[2]], r: [-1.02, 0, 0], s: [0.01, 0.075, 0.008], mat: 'glow' });
  }
  // Narbe schräg hinter dem linken Auge über die Wange
  if (o.scar) {
    const pts = [];
    for (let j = 0; j < 4; j++) {
      const y = 0.93 - j * 0.017, z = 0.606 + j * 0.009;
      const x = seite(y, z);
      if (isFinite(x)) pts.push([x - 0.001, y, z]);
    }
    wolfLinie3(A, pts, '#c89090', 0.007, { bone: BQ.head });
  }
  const sattel = (x, z) => [kn(z), [x, oben(x, z), z]];
  return {
    rig: W.rig, height: 1.05, family: 'beast', bodyY: 0.62, jaw: true, len: 0.44, bw: 0.84, hp: [0, 0.82, 0.64], legLen: 0.42,
    topY: oben(0, 0), accTops: blenderTops3('wolf', [[0.06, 0.1, 0.9], [-0.05, -0.22, 0.9]]), crownAt: [0, 0.972, 0.59],
    wolf: { beine: W.beine, an, droop: !!o.droop, floppy: !!o.floppy, hyaene, alpha: !!o.mane && !hyaene, sattel }
  };
}

// --- Bewegung ---------------------------------------------------------------------------------------------------
// Fußfolge je Gangart als Versatz im Zyklus für VL, VR, HL, HR (eine Pfote setzt auf, wenn Phase + Versatz ganzzahlig
// ist): Schritt mit lateraler Folge wie beim Hund (HR, VR, HL, VL), Trab mit diagonalen Paaren (VL+HR, VR+HL),
// Galopp (HR, HL kurz nacheinander, dann VR, VL)
const WOLF3_FOLGE = [[0.25, 0.75, 0.5, 0], [0, 0.5, 0.5, 0], [0.45, 0.55, 0.9, 0]];
// Gangprofil (seit 16.25; die Katze hat ihr eigenes in drei-katze.js): Werte je Gangart [Schritt, Trab, Galopp].
// sk: Schrittlänge und Tempo der Gangwechsel im Verhältnis zum Wolf (kürzere Läufe = kürzere Schritte); duty: Anteil
// des Stützens; tief: Rumpf tiefer im Lauf; bob: Auf und Ab (Schritt, Trab, Galopp, Galoppwelle); roll, gier, huefte:
// Rollen, Gieren, Hüftwiegen; beuge: Beugen der Wirbelsäule im Galopp (Rumpf, Hüfte); hals, kopf: Hals gesenkt, Kopf
// zurück; hecheln, schnueffeln: Stärke; lift: Pfote heben; schulter: Schulterblatt hebt sich beim Stützen; blinzeln:
// Dauer, pause: Abstand [ab, zufällig dazu]; angriff: Ducken, Ausholen nach hinten, Vorschnellen, Heben, Neigen beim
// Ausholen und Zuschlagen, Vorderpfoten (vor, hoch, Winkel)
const WOLF3_PR = {
  folge: WOLF3_FOLGE, sk: 1, duty: [0.64, 0.46, 0.32], tief: [0.012, 0.028, 0.036], bob: [0.006, 0.012, 0.012, 0.028],
  roll: [0.022, 0.012, 0], gier: [0.03, 0.015, 0], huefte: [0.06, 0.03, 0], beuge: [0.07, 0.12],
  hals: [0.05, 0.16, 0.2], kopf: [0.02, 0.08, 0.1], hecheln: 1, schnueffeln: 1, lift: [0.05, 0.08, 0.11], schulter: 0,
  blinzeln: 0.14, pause: [2.5, 3.5],
  angriff: { duck: 0.05, zurueck: 0.05, vor: 0.24, hoch: 0.03, neigA: 0.07, neigS: 0.06, pz: 0.2, py: 0.07, pa: 0.5 }
};
const _wolfM3 = [new THREE.Matrix4(), new THREE.Matrix4(), new THREE.Matrix4(), new THREE.Matrix4(), new THREE.Matrix4()];
const _wolfV3 = new THREE.Vector3();
const _wolfC3 = new THREE.Vector3();
function wolfS3(a, b, x) {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

function wolfAnim3(a, e, B, t, dt, moving, frozen, atk, wind, flash) {
  const W = a.model.wolf;
  const pr = W.pr || WOLF3_PR;
  const kt = !!pr.katze;
  const bk = !!pr.baer;
  const kr = !!pr.keiler;
  const hi = !!pr.hirsch, sb = !!pr.steinbock;
  const mm = !!pr.mammut;
  const dr = !!pr.drache;
  const sk = pr.sk;
  const s = a.wolf3 || (a.wolf3 = {
    ph: typeof e.id === 'number' ? (e.id * 0.618) % 1 : 0, v: 0, g: 0, m: 0, blink: 1 + Math.random() * 4, bl: 0,
    ohr: 2 + Math.random() * 4, ohrT: 0, ohrS: 1, seed: Math.random() * 50, rz: 2 + Math.random() * 4, rzT: 0, kf: 0
  });
  const step = frozen ? 0 : Math.min(0.1, Math.max(0, dt));
  const sc = a.group.scale.x || 1;
  // Tempo im Modellmaß (Weg seit dem letzten Bild durch Zeit und Größe), geglättet; daraus die Gangart
  const vNow = moving && step > 0 ? (a.wd3 || 0) / step / sc : 0;
  s.v += (Math.min(vNow, 9) - s.v) * Math.min(1, step * 6);
  const v = s.v;
  s.m += ((v > 0.12 ? 1 : 0) - s.m) * Math.min(1, step * 5);
  // Gangwechsel nach Tempo (in Einheiten von sk): Beginn und Breite des Übergangs zum Trab und zum Galopp
  const gw = pr.gang || [0.9, 0.6, 3.8, 0.8];
  s.g += (Math.max(0, Math.min(1, (v - gw[0] * sk) / (gw[1] * sk))) + Math.max(0, Math.min(1, (v - gw[2] * sk) / (gw[3] * sk))) - s.g) * Math.min(1, step * 3);
  const k1 = Math.min(1, s.g), k2 = Math.max(0, s.g - 1);
  const mix = (a0, a1, a2) => a0 + (a1 - a0) * k1 + (a2 - a1) * k2;
  const mx = (q) => mix(q[0], q[1], q[2]);
  const duty = mx(pr.duty);
  const stride = Math.min(mix(0.45 + 0.3 * v, 0.75 + 0.15 * v, 1.0 + 0.3 * v), mix(0.42, 0.52, 0.58) / duty) * sk;
  if (step > 0 && v > 0.01) s.ph = (s.ph + (v * step) / stride) % 1;
  const ph = s.ph, m = s.m, ruhe = 1 - m;
  const E = stride * duty * m;
  const TAU = Math.PI * 2;
  const sd = s.seed;
  const body = B[BQ.body], hips = B[12], neck = B[BQ.neck], head = B[BQ.head], tail = B[BQ.tail];
  // Rumpf: im Lauf etwas tiefer, Auf und Ab (zweimal je Zyklus im Schritt und Trab, einmal im Galopp), Rollen über
  // dem Standbein, Wiegen der Hüfte im Schritt, Beugen und Strecken der Wirbelsäule im Galopp
  const bob = m * ((1 - k2) * -mx(pr.bob) * Math.cos(2 * TAU * (ph - duty / 2)) - k2 * pr.bob[3] * Math.cos(TAU * (ph - 0.55)));
  body.position.y += bob - m * mx(pr.tief);
  body.rotation.z += m * (1 - k2) * mx(pr.roll) * Math.sin(TAU * ph);
  body.rotation.y -= m * (1 - k2) * mx(pr.gier) * Math.sin(TAU * ph);
  hips.rotation.y += m * (1 - k2) * mx(pr.huefte) * Math.sin(TAU * ph);
  body.rotation.x += m * k2 * pr.beuge[0] * Math.cos(TAU * (ph - 0.55));
  hips.rotation.x += m * k2 * pr.beuge[1] * Math.cos(TAU * (ph - 0.3));
  if (W.hyaene) hips.position.y -= 0.055;
  // Stand: Gewicht verlagern, atmen (schneller nach dem Laufen)
  body.position.x += ruhe * 0.007 * Math.sin(t * 0.7 + sd);
  const atem = Math.sin(t * (2.1 + 3.5 * m) + sd);
  B[26].scale.set(1 + 0.016 * atem, 1 + 0.02 * atem, 1);
  // Kopf: im Trab tief getragen und gegen das Auf und Ab ruhig gehalten, in Kurven voraus; im Stand Umsehen, Schnüffeln
  let nx = m * mx(pr.hals) - bob * 1.6;
  let hx = -m * mx(pr.kopf);
  let jx = m * k1 * (mix(0, 0.06, 0.14) + 0.02 * Math.sin(t * 9)) * pr.hecheln;
  const dw = a.want != null ? a.want - a.heading : 0;
  const turn = Math.atan2(Math.sin(dw), Math.cos(dw));
  let ny = Math.max(-0.45, Math.min(0.45, turn * 0.7));
  let hy = Math.max(-0.35, Math.min(0.35, turn * 0.5));
  const um = Math.sin(t * 0.31 + sd) * Math.sin(t * 0.17 + sd * 2);
  ny += ruhe * 0.4 * um;
  hy += ruhe * 0.2 * um;
  const sniff = ruhe * wolfS3(0.75, 0.95, Math.sin(t * 0.23 + sd * 3));
  // seit 16.28: im Kampf (verfolgt ein Ziel, holt aus, greift an) äst und wühlt kein Tier – rasch heraus, langsam
  // wieder hinein; vorher senkte der Keiler beim Angriff den wühlenden Kopf noch tiefer
  const kz = e.state === 'chase' || atk > 0 || wind > 0 ? 1 : 0;
  s.kf += (kz - s.kf) * Math.min(1, step * (kz > s.kf ? 8 : 0.5));
  const frei = 1 - s.kf;
  // Bär und Keiler: im Gang nickt der Kopf mit jedem Vordertritt
  if (pr.nicken) nx += m * mx(pr.nicken) * (0.5 + 0.5 * Math.cos(2 * TAU * (ph - 0.25)));
  let wuehl = 0;
  // Rüssel des Mammuts: Beugen (x, positiv nach hinten und unten eingerollt) und Seitwärts (z) je Glied 8, 9, 21, 22
  const rx = [0, 0, 0, 0], rz = [0, 0, 0, 0];
  if (bk) {
    // Bär: wittert mit erhobener Nase, pendelt im Stand langsam mit dem Kopf
    nx -= sniff * 0.14;
    hx -= sniff * (0.22 + 0.04 * Math.sin(t * 15));
    ny += ruhe * (1 - sniff) * 0.12 * Math.sin(t * 0.8 + sd);
  } else if (kr) {
    // Keiler: wühlt im Stand mit der Rüsselscheibe im Boden – vorn tiefer, Kopf ganz unten, schiebt und ruckt, kaut
    // dabei; zwischendurch hebt er den Kopf und sieht sich um
    wuehl = ruhe * frei * wolfS3(0.3, 0.7, Math.sin(t * 0.19 + sd * 3));
    body.rotation.x += 0.08 * wuehl;
    body.position.y -= 0.018 * wuehl;
    nx += wuehl * (0.46 + 0.05 * Math.sin(t * 6.5));
    hx += wuehl * (0.34 + 0.07 * Math.sin(t * 6.5 + 1));
    ny += wuehl * (0.1 * Math.sin(t * 1.7 + sd) - 0.4 * um);
    hy -= wuehl * 0.2 * um;
    jx += wuehl * 0.06 * Math.max(0, Math.sin(t * 8));
  } else if (hi || sb) {
    // Hirsch und Steinbock: äsen im Stand – vorn etwas tiefer, der Hals tief bis ins Gras, rupfen und kauen; dazwischen
    // heben sie den Kopf, sichern mit erhobenem Kopf und sehen sich um; auch mit erhobenem Kopf kauen sie langsam
    wuehl = ruhe * frei * wolfS3(0.25, 0.65, Math.sin(t * 0.16 + sd * 3));
    const sich = ruhe * (1 - wuehl) * wolfS3(0.6, 0.9, Math.sin(t * 0.27 + sd));
    body.rotation.x += 0.2 * wuehl;
    body.position.y -= 0.03 * wuehl;
    nx += wuehl * (1.12 + 0.05 * Math.sin(t * 4.5)) - 0.2 * sich;
    hx += wuehl * (-0.22 + 0.07 * Math.sin(t * 4.5 + 1)) + 0.06 * sich;
    ny += wuehl * (0.08 * Math.sin(t * 0.9 + sd) - 0.35 * um);
    hy -= wuehl * 0.15 * um;
    jx += (0.35 * ruhe + 0.65 * wuehl) * 0.05 * Math.max(0, Math.sin(t * (4 + 5 * wuehl)));
  } else if (mm) {
    // Mammut: der Rüssel pendelt locker (jedes Glied etwas später), im Gang schwingt er mit dem Schritt. Im Stand rupft
    // er Gras – greift vorn am Boden, die Spitze rollt sich um das Büschel, dann rollt er sich zum Maul ein und der
    // Kiefer kaut; dazwischen hebt er die Spitze nach vorn und wittert
    for (let i = 0; i < 4; i++) {
      rx[i] += (0.04 + 0.02 * i) * Math.sin(t * 1.1 + sd - 0.7 * i) + m * (0.07 + 0.02 * i) * Math.sin(TAU * ph - 0.8 * i);
      rz[i] += (0.05 + 0.017 * i) * Math.sin(t * 0.63 + sd * 2 - 0.8 * i) + m * 0.04 * Math.sin(TAU * ph + 1 - 0.6 * i);
    }
    wuehl = ruhe * frei * wolfS3(0.2, 0.6, Math.sin(t * 0.17 + sd * 3));
    const fz = (t * 0.27 + sd) % 1;
    const reich = wolfS3(0, 0.22, fz) * (1 - wolfS3(0.4, 0.56, fz));
    const griff = wolfS3(0.24, 0.36, fz) * (1 - wolfS3(0.48, 0.58, fz));
    const heb = wolfS3(0.46, 0.68, fz) * (1 - wolfS3(0.86, 1, fz));
    rx[0] += wuehl * (-0.22 * reich - 0.2 * heb);
    rx[1] += wuehl * (-0.12 * reich + 0.85 * heb);
    rx[2] += wuehl * (0.35 * griff + 1.2 * heb);
    rx[3] += wuehl * (0.25 * reich + 0.75 * griff + 1.1 * heb);
    nx += wuehl * (0.14 * reich + 0.04 * heb);
    jx += wuehl * heb * 0.06 * Math.max(0, Math.sin(t * 7));
    const witt = ruhe * frei * (1 - wuehl) * wolfS3(0.7, 0.95, Math.sin(t * 0.29 + sd));
    rx[0] -= 0.3 * witt;
    rx[1] -= 0.4 * witt;
    rx[2] -= 0.55 * witt;
    rx[3] -= (0.65 + 0.15 * Math.sin(t * 6)) * witt;
    nx -= 0.08 * witt;
    ny += ruhe * 0.1 * Math.sin(t * 0.37 + sd);
  } else if (dr) {
    // Drache: der lange Hals pendelt im Stand langsam hin und her, der Kopf gegenläufig (ein S); ab und zu reckt er den
    // Kopf hoch, wittert und lässt den Kiefer spielen
    const sw = Math.sin(t * 0.45 + sd);
    ny += ruhe * 0.2 * sw;
    hy -= ruhe * 0.24 * sw;
    const reck = ruhe * frei * wolfS3(0.6, 0.92, Math.sin(t * 0.21 + sd * 2));
    nx -= 0.24 * reck;
    hx += 0.14 * reck + 0.05 * reck * Math.sin(t * 7);
    jx += 0.06 * reck * Math.max(0, Math.sin(t * 5));
  } else {
    nx += sniff * 0.36 * pr.schnueffeln;
    hx += sniff * (0.14 + 0.04 * Math.sin(t * 17)) * pr.schnueffeln;
  }
  // Biss: ducken (Ausholen), vorschnellen, Vorderpfoten heben ab, Kiefer weit auf und zuschnappen. Die Katze springt:
  // tief geduckt mit wackelndem Hinterteil, dann weit nach vorn, beide Vorderpfoten voraus
  const p = atk > 0 ? 1 - atk : 0;
  const hit = atk > 0 ? (p < 0.3 ? easeOut(p / 0.3) : 1 - (p - 0.3) / 0.7) : 0;
  const wk = wind > 0 ? easeOut(Math.min(1, wind)) : 0;
  const ag = pr.angriff;
  // Bär: richtet sich beim Ausholen auf (der Leib kippt um die Hinterpfoten nach oben), hebt die Pranken und reißt das
  // Maul auf, dann krachen Leib und Pranken nach vorn; aufrecht bleibt bis in den Schlag hinein
  const rise = bk || sb ? (wk > 0 ? wk : atk > 0 ? Math.max(0, 1 - p * (bk ? 2.6 : 2.3)) : 0) : 0;
  if (bk && (rise > 0 || hit > 0)) {
    const th = 0.6 * rise;
    body.rotation.x += -th + 0.1 * hit;
    body.position.y += 0.36 * Math.sin(th) - 0.02 * hit;
    body.position.z += -0.09 * rise + 0.2 * hit;
    nx += 0.34 * rise + 0.1 * hit;
    hx += -0.08 * wk + 0.12 * hit;
    const snap = p > 0 && p < 0.4 ? Math.sin((p / 0.4) * Math.PI) : 0;
    jx = Math.max(jx, 0.5 * wk, 0.85 * snap);
  }
  if (sb && (rise > 0 || hit > 0)) {
    // Steinbock: steigt beim Ausholen auf die Hinterläufe, den Kopf eingezogen (die Hörner zeigen nach vorn), und lässt
    // sich dann mit dem ganzen Gewicht nach vorn fallen – die Hörner krachen von oben auf das Ziel
    const th = 0.72 * rise;
    const fall = hit * (1 - rise);
    body.rotation.x += -th + 0.14 * fall;
    body.position.y += 0.3 * Math.sin(th) - 0.03 * fall;
    body.position.z += -0.05 * rise + 0.24 * hit;
    nx += 0.3 * rise + 0.4 * fall;
    hx += 0.8 * rise + 0.35 * fall;
    jx = Math.max(jx, 0.12 * wk);
  }
  if (hi && (wk > 0 || hit > 0)) {
    // Hirsch: senkt beim Ausholen das Geweih nach vorn und scharrt mit einem Vorderlauf; dann stürmt er vor und reißt
    // das Geweih nach oben
    const stoss = p > 0 ? Math.sin(Math.PI * Math.min(1, Math.max(0, (p - 0.1) / 0.45))) : 0;
    const tief = Math.max(wk, hit * (1 - stoss));
    body.position.z += -0.05 * wk + 0.3 * hit;
    body.rotation.x += 0.1 * tief - 0.08 * stoss;
    nx += 0.75 * tief - 0.3 * stoss;
    hx += 0.55 * tief - 0.45 * stoss;
    jx = Math.max(jx, 0.1 * stoss);
  }
  if (kr && (wk > 0 || hit > 0)) {
    // Keiler: senkt beim Ausholen den Kopf, wetzt die Hauer (der Kiefer klappert) und stemmt sich zurück; dann stürmt er
    // mit tiefem Kopf vor und reißt am Ende den Kopf hoch und zur Seite – der Hauerschlag
    const toss = p > 0 ? Math.sin(Math.PI * Math.min(1, Math.max(0, (p - 0.12) / 0.42))) : 0;
    const tief = Math.max(wk, hit * (1 - toss));
    const seite = Math.sin(sd * 7.3) > 0 ? 1 : -1;
    body.position.z += -0.06 * wk + 0.24 * hit;
    body.position.y -= 0.02 * wk;
    body.rotation.x += 0.08 * tief - 0.1 * toss;
    nx += 0.3 * tief - 0.5 * toss;
    hx += 0.16 * tief - 0.3 * toss;
    ny += 0.28 * toss * seite;
    jx = Math.max(jx, wk * 0.1 * (0.5 + 0.5 * Math.sin(t * 40)), 0.3 * toss);
  }
  // Mammut: hebt beim Ausholen Kopf und Rüssel (trompetet) und weicht etwas zurück; stürmt dann mit gesenktem Kopf
  // vor, die Stoßzähne voran und den Rüssel eingerollt, und reißt zum Schluss den Kopf hoch und zur Seite
  const hoch = mm ? (wk > 0 ? wk : atk > 0 ? Math.max(0, 1 - p * 3) : 0) : 0;
  if (mm && (hoch > 0 || hit > 0)) {
    const toss = p > 0 ? Math.sin(Math.PI * Math.min(1, Math.max(0, (p - 0.15) / 0.45))) : 0;
    const tief = hit * (1 - toss) * (1 - hoch);
    const seite = Math.sin(sd * 7.3) > 0 ? 1 : -1;
    body.position.z += -0.05 * wk + 0.26 * hit;
    body.rotation.x += -0.05 * hoch + 0.06 * tief - 0.04 * toss;
    nx += -0.3 * hoch + 0.3 * tief - 0.3 * toss;
    hx += -0.2 * hoch + 0.12 * tief - 0.2 * toss;
    ny += 0.3 * toss * seite;
    const tr = [-0.7, -0.5, -0.5, -0.4], te = [0.1, 0.25, 0.4, 0.45];
    for (let i = 0; i < 4; i++) rx[i] += tr[i] * hoch + te[i] * tief + (i === 3 ? 0.12 * hoch * Math.sin(t * 9) : 0);
    jx = Math.max(jx, 0.16 * hoch);
  }
  // Drache: steigt beim Ausholen auf die Hinterläufe, reckt den Hals zurück und hoch (die Flügel gehen ganz auf, siehe
  // unten); im Stoß kommt er herunter, stößt Hals und Kopf vor und reißt das Maul auf – lange zum Feuerstoß, kurz zum
  // Biss (Brut)
  const steig = dr ? (wk > 0 ? wk : atk > 0 ? Math.max(0, 1 - p * 2.2) : 0) : 0;
  if (dr && (steig > 0 || hit > 0)) {
    const feuer = a.model.style === 'breath';
    const vor = p > 0 ? Math.sin(Math.PI * Math.min(1, p / 0.7)) : 0;
    body.rotation.x += -0.3 * steig + 0.05 * hit;
    body.position.y += 0.09 * steig;
    body.position.z += -0.06 * steig + 0.16 * hit;
    nx += -0.5 * steig + 0.6 * vor;
    hx += -0.18 * steig + (feuer ? 0.02 : 0.2) * vor;
    const maul = feuer ? (p > 0.05 && p < 0.8 ? 0.62 + 0.06 * Math.sin(t * 30) : 0) : p > 0 && p < 0.35 ? 0.85 * Math.sin((p / 0.35) * Math.PI) : 0;
    jx = Math.max(jx, 0.25 * wk, maul);
  }
  if (!bk && !kr && !hi && !sb && !mm && !dr && (wk > 0 || hit > 0)) {
    body.position.y += -ag.duck * wk + ag.hoch * hit;
    body.position.z += -ag.zurueck * wk + ag.vor * hit;
    body.rotation.x += ag.neigA * wk - ag.neigS * hit;
    if (kt) hips.rotation.y += 0.13 * wk * Math.sin(t * 19);
    nx += 0.22 * wk - 0.1 * hit;
    hx += -0.12 * wk + 0.08 * hit;
    const snap = p > 0 && p < 0.34 ? Math.sin((p / 0.34) * Math.PI) : 0;
    jx = Math.max(jx, 0.28 * wk, 0.85 * snap);
  }
  if (flash > 0) {
    body.position.z -= 0.025 * flash;
    nx -= 0.12 * flash;
  }
  neck.rotation.x += nx;
  neck.rotation.y += ny;
  head.rotation.x += hx;
  head.rotation.y += hy;
  B[BQ_JAW].rotation.x += jx;
  if (mm) {
    const RK = [8, 9, 21, 22];
    for (let i = 0; i < 4; i++) {
      B[RK[i]].rotation.x += rx[i];
      B[RK[i]].rotation.z += rz[i];
    }
  }
  if (kt) {
    // Rute der Katze: hängt tief, die Spitze schwingt nach oben; im Lauf etwas gehoben, im Galopp waagerecht als
    // Steuer; pendelt langsam und unabhängig vom Schritt, die Spitze zuckt ab und zu; beim Ausholen peitscht sie
    if (step > 0) {
      s.rz -= step;
      if (s.rz < 0) {
        s.rz = 2 + Math.random() * 5;
        s.rzT = 0.35;
      }
      if (s.rzT > 0) s.rzT -= step;
    }
    const zr = s.rzT > 0 ? Math.sin((s.rzT / 0.35) * TAU) * 0.45 : 0;
    const tw = t * (0.8 + 0.9 * m) + sd;
    const lash = wk * 0.32 * Math.sin(t * 11);
    tail.rotation.x += m * mix(0.1, 0.3, 0.85) + 0.12 * wk;
    B[21].rotation.x += 0.06 + m * mix(0.05, 0.12, 0.3);
    B[22].rotation.x += 0.3 + 0.08 * Math.sin(t * 0.7 + sd) - m * k2 * 0.25;
    tail.rotation.z += (m * 0.06 + ruhe * 0.08) * Math.sin(tw) + lash;
    B[21].rotation.z += (m * 0.08 + ruhe * 0.1) * Math.sin(tw - 0.9) + lash * 0.8;
    B[22].rotation.z += (m * 0.1 + ruhe * 0.12) * Math.sin(tw - 1.8) + lash * 0.6 + zr;
  } else if (kr) {
    // Keiler: der dünne Schwanz hängt und schlägt im Stand hin und her (beim Wühlen heftiger); im Trab etwas gehoben,
    // im Galopp und beim Angriff steil aufgestellt
    const tw = t * (5.5 + 2.5 * wuehl) + sd;
    const auf = Math.max(wk, hit);
    tail.rotation.x += m * mix(0.1, 0.5, 1.7) + 1.5 * auf * (1 - m * k2);
    B[21].rotation.x += m * k2 * 0.2 + 0.25 * auf;
    tail.rotation.z += (ruhe * (0.28 + 0.22 * wuehl) + m * 0.1) * Math.sin(tw);
    B[21].rotation.z += (ruhe * 0.22 + m * 0.08) * Math.sin(tw - 0.8);
    B[22].rotation.z += (ruhe * 0.25 + m * 0.1) * Math.sin(tw - 1.6);
  } else if (hi || sb) {
    // Wedel: kurz und meist angelegt; zuckt ab und zu hoch (Fliegen, Unruhe), im Galopp und beim Angriff aufgestellt
    if (step > 0) {
      s.rz -= step;
      if (s.rz < 0) {
        s.rz = 1.5 + Math.random() * 4;
        s.rzT = 0.4;
      }
      if (s.rzT > 0) s.rzT -= step;
    }
    const zr = s.rzT > 0 ? Math.sin((s.rzT / 0.4) * Math.PI) : 0;
    const auf = Math.max(wk, hit);
    tail.rotation.x += m * mix(0.05, 0.25, 0.9) + 0.7 * zr + 0.8 * auf;
    tail.rotation.z += 0.25 * zr * Math.sin(t * 22);
    B[21].rotation.x += 0.3 * zr + m * k2 * 0.2;
  } else if (mm) {
    // Mammut: der kurze Schwanz hängt ganz an einem Knochen und schlägt mit der Quaste hin und her; im Angriff steht er ab
    const auf = Math.max(wk, hit);
    tail.rotation.x += m * 0.15 + 0.6 * auf;
    tail.rotation.z += (ruhe * 0.25 + m * 0.15) * Math.sin(t * (2.2 + 1.5 * m) + sd);
  } else if (dr) {
    // Drachenschwanz: eine langsame Welle läuft zur Spitze (im Stand weit, im Lauf kürzer und schneller), im Lauf
    // etwas gehoben; beim Ausholen und im Stoß peitscht die Spitze
    const tw = t * (1.1 + 1.6 * m) + sd;
    const lash = Math.max(wk, hit) * 0.25 * Math.sin(t * 9);
    tail.rotation.x += m * mix(0.06, 0.16, 0.3) + 0.1 * Math.max(wk, hit);
    B[21].rotation.x += m * 0.04;
    B[22].rotation.x += 0.04 + m * 0.04;
    tail.rotation.z += (ruhe * 0.12 + m * 0.07) * Math.sin(tw) + lash * 0.5;
    B[21].rotation.z += (ruhe * 0.16 + m * 0.09) * Math.sin(tw - 1.0) + lash * 0.8;
    B[22].rotation.z += (ruhe * 0.2 + m * 0.11) * Math.sin(tw - 2.0) + lash;
  } else {
    // Rute: hängt im Stand, im Trab etwas gehoben, im Galopp gestreckt; pendelt mit der Hüfte, die Glieder folgen nach
    const tw = m > 0.3 ? TAU * ph : t * 1.4 + sd;
    tail.rotation.x += (W.droop ? -0.25 : 0) + (W.alpha ? 0.2 : 0) + m * mix(0.12, 0.3, 0.75) + 0.15 * wk;
    tail.rotation.z += (m * mix(0.1, 0.12, 0.05) + ruhe * 0.07) * Math.sin(tw);
    B[21].rotation.z += (m * 0.12 + ruhe * 0.06) * Math.sin(tw - 0.7);
    B[22].rotation.z += (m * 0.14 + ruhe * 0.07) * Math.sin(tw - 1.4);
    B[21].rotation.x += m * mix(0.05, 0.12, 0.35);
    B[22].rotation.x += m * mix(0.03, 0.1, 0.25);
  }
  // Ohren: wach, zucken ab und zu einzeln; beim Ausholen und Zubeißen flach nach hinten; Knickohr beim Hund
  if (step > 0) {
    s.ohr -= step;
    if (s.ohr < 0) {
      s.ohr = 2.5 + Math.random() * 5;
      s.ohrT = 0.25;
      s.ohrS = Math.random() < 0.5 ? 1 : -1;
    }
    if (s.ohrT > 0) s.ohrT -= step;
  }
  const zuck = s.ohrT > 0 ? Math.sin((s.ohrT / 0.25) * Math.PI) * 0.35 : 0;
  const flach = Math.max(wk, hit);
  if (mm) {
    // Mammut: die Ohren fächeln im Stand langsam und schlagen im Gang mit; beim Angriff stehen sie weit ab
    const ab = Math.max(hoch, 0.5 * hit);
    const f = ruhe * 0.18 * (0.5 + 0.5 * Math.sin(t * 1.4 + sd)) + m * 0.08 * (0.5 + 0.5 * Math.sin(TAU * ph)) + 0.75 * ab;
    B[23].rotation.y -= f + (s.ohrS > 0 ? zuck * 0.6 : 0);
    B[24].rotation.y += f + (s.ohrS < 0 ? zuck * 0.6 : 0);
    B[23].rotation.z -= 0.25 * ab;
    B[24].rotation.z += 0.25 * ab;
  } else {
    B[23].rotation.x += -0.7 * flach - (s.ohrS > 0 ? zuck : 0);
    B[24].rotation.x += -0.7 * flach - (s.ohrS < 0 ? zuck : 0);
    B[23].rotation.z -= 0.3 * flach;
    B[24].rotation.z += 0.3 * flach;
  }
  if (hi || sb) {
    // Hirsch und Steinbock: die Ohren drehen sich im Stand einzeln nach den Geräuschen
    const lw = ruhe * (1 - flach);
    B[23].rotation.y += lw * 0.4 * Math.sin(t * 0.53 + sd);
    B[24].rotation.y -= lw * 0.4 * Math.sin(t * 0.41 + sd * 1.7);
  }
  if (W.floppy) {
    B[24].rotation.x += 0.35;
    B[24].rotation.z += 1.25;
  }
  // Blinzeln alle 2,5 bis 6 Sekunden (die Katze langsamer und seltener); beim Ausholen die Augen etwas schmaler
  const bd = pr.blinzeln;
  if (step > 0) {
    s.blink -= step;
    if (s.blink < 0) {
      s.blink = pr.pause[0] + Math.random() * pr.pause[1];
      s.bl = bd;
    }
    if (s.bl > 0) s.bl -= step;
  }
  B[25].scale.y = (1 - (s.bl > 0 ? 0.88 * Math.sin((s.bl / bd) * Math.PI) : 0)) * (1 - 0.2 * wk);
  // Flügel der Drachen (seit 16.30, drei-flugdrache.js) und Greifen (seit 16.44, drei-greif.js): in Ruhe angelegt; im
  // Stand strecken sie sich ab und zu (halb offen, zwei langsame Schläge), im Trab und Galopp halb offen und mit dem
  // Schritt schlagend; beim Ausholen ganz offen und gehoben, im Stoß bzw. Sprung ein kräftiger Schlag nach unten,
  // danach legen sie sich wieder an
  const gr = !!pr.greif;
  if (dr || gr) {
    if (s.fs == null) {
      s.fs = 3 + Math.random() * 8;
      s.fsT = 0;
    }
    if (step > 0) {
      s.fs -= step;
      if (s.fs < 0) {
        s.fs = 8 + Math.random() * 9;
        s.fsT = 2.8;
      }
      if (s.fsT > 0) s.fsT -= step;
    }
    const u = s.fsT > 0 ? 1 - s.fsT / 2.8 : 0;
    const streck = ruhe * frei * (s.fsT > 0 ? wolfS3(0, 0.25, u) * (1 - wolfS3(0.72, 1, u)) : 0);
    // der Greif hält sie im Schritt und Trab angelegt (halb offen stünden die Schwingen steil über dem Rücken)
    const lauf = m * (gr ? 0.6 * k2 : 0.3 * k1 + 0.3 * k2);
    const schl = p > 0 ? Math.sin(Math.PI * Math.min(1, p / 0.45)) : 0;
    // der Greif steigt nicht auf, er duckt sich zum Sprung: die Flügel gehen dabei auf und hoch
    const st = gr ? (wk > 0 ? wk : atk > 0 ? Math.max(0, 1 - p * 1.8) : 0) : steig;
    const auf = Math.max(0.75 * streck, lauf, st, hit);
    // der Greif breitet sie weit und flach aus (von oben gut zu sehen), der Drache reckt sie hoch
    const hochW = 0.3 * streck + (gr ? 0.16 : 0.55) * st + 0.15 * lauf + m * 0.02 * Math.sin(2 * TAU * ph);
    // der Greif steht dabei auf dem Boden: sein Schlag bleibt kürzer, sonst schlügen die Spitzen auf
    const schlag = 0.28 * streck * Math.sin(u * 2 * TAU) + 0.3 * lauf * Math.sin(TAU * ph) + (gr ? 0.55 : 1) * schl * hit;
    const nach = -0.3 * streck * Math.cos(u * 2 * TAU) - 0.3 * lauf * Math.cos(TAU * ph) + 0.25 * schl;
    (gr ? greifFluegel3 : flugdracheFluegel3)(a, B, auf, hochW, schlag, nach, 0.1 * st);
  }
  // Läufe: Pfote im Figurenraum (Boden y = 0) und Winkel des Mittelfußes, dann Zwei-Knochen-IK im Raum des
  // Elternknochens (Rumpf für die Vorder-, Hüfte für die Hinterläufe)
  const M0 = _wolfM3[0].compose(B[0].position, B[0].quaternion, B[0].scale);
  const Mb = _wolfM3[1].compose(body.position, body.quaternion, body.scale).premultiply(M0);
  const Mh = _wolfM3[2].compose(hips.position, hips.quaternion, hips.scale).premultiply(Mb);
  const Ib = _wolfM3[3].copy(Mb).invert();
  const Ih = _wolfM3[4].copy(Mh).invert();
  const lift = mx(pr.lift) * sk;
  const knick = pr.knick || 1;
  const fold = mix(0.9, 1.45, 1.6) * knick;
  for (let i = 0; i < 4; i++) {
    const L = W.beine[i];
    const F = pr.folge;
    let f = (ph + F[0][i] + (F[1][i] - F[0][i]) * k1 + (F[2][i] - F[1][i]) * k2) % 1;
    if (f < 0) f += 1;
    // Ruhepunkt der Pfote im Lauf: vorn etwas zurück (sonst reicht der fast gestreckte Vorderlauf beim Aufsetzen nicht)
    const z0 = L.paw[2] + m * (L.front ? mix(-0.03, -0.03, 0) : mix(0, -0.01, -0.04)) * sk;
    let pz, py = L.paw[1], a3 = L.a3;
    // Mittelfuß: vorn rollt die Pfote am Ende des Stützens ab und klappt im Schwung weit nach hinten, streckt sich vor
    // dem Aufsetzen; hinten richtet sich der Mittelfuß beim Abdrücken auf und pendelt im Schwung unter das Sprunggelenk
    // Sohlengänger (Bär): hinten liegt die ganze Sohle auf, am Ende des Stützens hebt sich die Ferse und die Pfote rollt
    // über die Zehen ab; im Schwung hängt die Sohle, vor dem Aufsetzen streckt sie sich flach nach vorn. Vorn hebt sich
    // das Handgelenk spät, im Schwung klappt die Pranke zurück
    if (f < duty) {
      const u = f / duty;
      pz = z0 + E * (0.5 - u);
      if (pr.sohle) a3 += m * (L.front ? 0.75 * wolfS3(0.45, 1, u) - 0.08 * (1 - wolfS3(0, 0.15, u)) : 0.95 * wolfS3(0.5, 1, u) - 0.1 * (1 - wolfS3(0, 0.12, u)));
      else a3 += m * knick * (L.front ? 0.8 * Math.max(0, u - 0.45) - 0.12 * (1 - wolfS3(0, 0.15, u)) : 0.4 * (u - 0.35));
    } else {
      const u = (f - duty) / (1 - duty);
      const su = u * u * (3 - 2 * u);
      pz = z0 + E * (su - 0.5);
      py += m * lift * Math.sin(Math.PI * u) * (L.front ? 1 : 0.85);
      if (pr.sohle) a3 += m * (L.front ? 0.75 * (1 - wolfS3(0, 0.3, u)) + 0.85 * fold * Math.sin(Math.PI * Math.min(1, u * 1.15)) - 0.1 * wolfS3(0.75, 1, u)
        : 0.95 * (1 - su) + 0.35 * Math.sin(Math.PI * u) - 0.1 * wolfS3(0.7, 1, u));
      else a3 += m * (L.front ? 0.44 * knick * (1 - wolfS3(0, 0.25, u)) + fold * Math.sin(Math.PI * Math.min(1, u * 1.18)) - 0.12 * wolfS3(0.75, 1, u)
        : knick * (0.26 - 0.4 * su + 0.65 * Math.sin(Math.PI * u)));
    }
    if (L.front && hit > 0) {
      pz += ag.pz * hit;
      py += ag.py * hit;
      a3 += ag.pa * hit;
    }
    // Bär aufgerichtet: Pranken vor der Brust, Handgelenke geknickt; im Schlag nach vorn und unten
    if (L.front && bk && (rise > 0 || hit > 0)) {
      py += 0.4 * rise + 0.06 * hit * (1 - rise);
      pz += 0.05 * rise + 0.3 * hit;
      a3 += 1.1 * rise - 0.25 * hit;
    }
    // Steinbock aufgestiegen: Vorderläufe angezogen, im Fallen nach vorn gestreckt; Hirsch scharrt beim Ausholen mit
    // dem linken Vorderlauf
    if (L.front && sb && (rise > 0 || hit > 0)) {
      py += 0.28 * rise;
      pz += 0.03 * rise + 0.22 * hit;
      a3 += 1.25 * rise - 0.15 * hit * (1 - rise);
    }
    // Drache aufgestiegen: Vorderläufe angezogen, im Stoß nach vorn auf den Boden
    if (L.front && dr && (steig > 0 || hit > 0)) {
      py += 0.2 * steig;
      pz += 0.04 * steig + 0.12 * hit;
      a3 += 0.9 * steig - 0.2 * hit;
    }
    if (L.front && hi && wk > 0 && L.sx > 0) {
      const sch = Math.sin(t * 8);
      pz -= 0.07 * wk * sch;
      py += 0.04 * wk * Math.max(0, -Math.cos(t * 8));
      a3 += 0.4 * wk * Math.max(0, sch);
    }
    const Inv = L.front ? Ib : Ih;
    const up = B[L.up];
    // Schulterblatt: das Schultergelenk gleitet mit dem Lauf vor (und etwas tiefer) und zurück – mehr Reichweite
    if (L.front) {
      const k = 0.2 * (pz - z0);
      up.position.y -= k * 0.25;
      up.position.z += k * 0.97;
      // Katze: das Schulterblatt steigt beim Stützen über die Rückenlinie und sinkt im Schwung (rollender Gang)
      if (pr.schulter) up.position.y += pr.schulter * m * (f < duty ? Math.sin((Math.PI * f) / duty) : -0.4 * Math.sin((Math.PI * (f - duty)) / (1 - duty)));
    }
    const Cl = _wolfC3.set(L.paw[0], py + L.Lp * Math.cos(a3), pz + L.Lp * Math.sin(a3)).applyMatrix4(Inv);
    const Pl = _wolfV3.set(L.paw[0], py, pz).applyMatrix4(Inv);
    const Sy = up.position.y, Sz = up.position.z;
    let dy = Cl.y - Sy, dz = Cl.z - Sz;
    let d = Math.hypot(dy, dz);
    const dMax = (L.L1 + L.L2) * 0.998, dMin = Math.abs(L.L1 - L.L2) + 0.02;
    if (d > dMax || d < dMin) {
      const k = (d > dMax ? dMax : dMin) / Math.max(d, 1e-6);
      dy *= k;
      dz *= k;
      d = Math.hypot(dy, dz);
    }
    const cs = (L.L1 * L.L1 + d * d - L.L2 * L.L2) / (2 * L.L1 * d);
    const a1 = Math.atan2(-dz, -dy) + L.bend * Math.acos(Math.max(-1, Math.min(1, cs)));
    const Ey = Sy - L.L1 * Math.cos(a1), Ez = Sz - L.L1 * Math.sin(a1);
    const a2 = Math.atan2(-(Sz + dz - Ez), -(Sy + dy - Ey));
    const a3l = Math.atan2(-(Pl.z - Cl.z), -(Pl.y - Cl.y));
    const t1 = a1 - L.a1, t2 = a2 - L.a2 - t1;
    up.rotation.x += t1;
    B[L.low].rotation.x += t2;
    B[L.foot].rotation.x += a3l - L.a3 - t1 - t2;
    // Bär: die Vorderpfote schwingt in einem Bogen nach außen und setzt leicht einwärts auf
    if (pr.aussen && L.front) {
      const sw = f >= duty ? Math.sin((Math.PI * (f - duty)) / (1 - duty)) : 0;
      up.rotation.z += L.sx * pr.aussen * m * sw + L.sx * 0.12 * rise;
      B[L.foot].rotation.y -= L.sx * pr.einwaerts;
    }
  }
}

// Warnfarbe beim Ausholen (wie creatureAttackPose): rot pulsierend
function wolfTint3(a, wind, t, noTint) {
  const mat = a.mats.lit;
  const w = wind > 0 ? easeOut(Math.min(1, wind)) : 0;
  if (mat && w > 0 && !noTint) mat.emissive.setRGB(0.16 * w * (0.6 + 0.4 * Math.sin(t * 24)), 0.02 * w, 0.01 * w);
}

// Schmuck nach Stufe und Gebiet (aus monsterFlair3): Eis- oder Glutzacken auf dem Rücken, Glut im Maul, Halsband mit
// Dornen bei starken Tieren, Gebietszubehör (Schnee, Moos, Asche …) genau auf Rücken und Kopf, Zapfen unter dem Bauch.
// Stellen je Modell (seit 16.25 auch die Katze): rz Zackenreihe (vorn, Länge), glut Glut im Maul (Lage, Größe), kopf
// Stelle auf dem Kopf (x, z), bauch Zapfen unter dem Bauch (x, z, Größe), kinn Zapfen am Kinn
const WOLF3_FL = { rz: [0.28, 0.6], glut: [[0, 0.82, 0.71], [0.022, 0.006, 0.05]], kopf: [0.02, 0.57], bauch: [[0.05, 0.16, 0.8], [-0.05, -0.08, 0.7]], kinn: [0, 0.782, 0.7] };
function wolfFlair3(A, res, t, th, tier, elite, spikeMat, spikeCol, nSpikes) {
  const W = res.wolf;
  const F = W.fl || WOLF3_FL;
  const r = blRoh3(BLENDER3[W.modell || 'wolf']);
  const hz = W.hz != null ? W.hz : -0.17;
  const kn = (z) => (z < hz ? 12 : BQ.body);
  if (t.level >= 6 && (th.ice || th.hot)) for (let k = 0; k < nSpikes; k++) {
    const z = F.rz[0] - (k / Math.max(1, nSpikes - 1)) * F.rz[1];
    const h = (0.07 + 0.08 * tier) * (1 - (Math.abs(k - (nSpikes - 1) / 2) / nSpikes) * 0.6);
    A(horn3(h, 0.026 + 0.014 * tier, 6), spikeCol, { bone: kn(z), p: [0, blHoehe3(r, 0, z) - 0.012, z], r: [-0.45, 0, 0], mat: spikeMat, shine: th.ice ? 1 : 0.4, noShadow: true });
  }
  if (th.hot) A(sphere3(1, 8, 6), th.glow, { bone: BQ_JAW, p: F.glut[0], s: F.glut[1], mat: 'glow' });
  if (elite) {
    const [hx, hy, hz, hr] = W.an.hals;
    // Neigung des Halsbands quer zum Hals: steil beim Wolf, fast senkrecht beim waagerechten Bärenhals
    const ph = W.halsNeig != null ? W.halsNeig : -0.58;
    A(torus3(hr + 0.012, 0.02, Math.PI * 2, 4, 16), th.metal || darker(th.spike, 0.35), { bone: BQ.neck, p: [hx, hy, hz], r: [ph, 0, 0], shine: 0.6 });
    for (let k = 0; k < 6; k++) {
      const w = (k / 6) * Math.PI * 2;
      const d = [Math.cos(w), Math.sin(w) * Math.cos(ph), Math.sin(w) * Math.sin(ph)];
      pointAt3(A, horn3(0.045, 0.013, 4), '#d9dde2', [hx + d[0] * (hr + 0.02), hy + d[1] * (hr + 0.02), hz + d[2] * (hr + 0.02)], d, { bone: BQ.neck, shine: 1, noShadow: true });
    }
  }
  const tief = { snow: 0.015, moss: 0.015, mud: 0.015, sand: 0.01, ash: -0.004 }[th.acc] || 0.008;
  const tops = (res.accTops || []).map(([, p, s, rr]) => [kn(p[2]), [p[0], p[1] - tief * s, p[2]], s, rr]);
  const [kx, kz] = F.kopf, ky = blHoehe3(r, kx, kz);
  if (isFinite(ky)) tops.push([BQ.head, [kx, ky - tief * 0.45, kz], 0.45, [-0.25, 0, 0]]);
  const unten = [];
  for (const [x, z, s] of F.bauch) {
    const y = wolfStrahl3(r, 0, 2, 1, x, z, -1);
    if (isFinite(y)) unten.push([BQ.body, [x, y + 0.012, z], s]);
  }
  if (F.kinn) unten.push([BQ_JAW, F.kinn, 0.5]);
  themeAcc3(A, th, tops, unten);
}
