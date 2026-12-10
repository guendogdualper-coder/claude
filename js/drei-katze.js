'use strict';
// Katzen in 3D (seit 16.25, Plan in docs/mobs-neu-plan.md): Luchs, Nachtluchs, Rußluchs, Panther, Nebelpanther,
// Glutkatze, Schattenpirscher, Schattenkatze, Sonnenlöwe und ihre Verwandten. Bis 16.24 standen sie auf dem alten
// Vierbeiner: jedes Bein ein steifer Stab, Kopf und Ohren aufgesteckt, Kugelaugen.
// Jetzt: ein Körper aus Blender (tools/blender/katze.py, Modell raubkatze) mit demselben Skelett aus 27 Knochen wie der
// Wolf, runder Kopf mit kurzer Schnauze und Schnurrhaarpolstern, große Augen (Schlitzpupille bei Luchsen und
// Zauberkatzen), lange Rute, beim Löwen eine zottelige Mähne als eigenes Stück. Der Gang kommt aus drei-wolf.js mit dem
// Katzenprofil: tiefer, schleichender Schritt mit rollenden Schulterblättern, Trab, Galopp mit Rotationsfolge und stark
// gebeugter Wirbelsäule, tief hängende Rute mit hochgebogener, zuckender Spitze, langsames Blinzeln, und als Angriff
// der Sprung (tief ducken mit wackelndem Hinterteil, dann weit nach vorn, beide Vorderpfoten voraus).

// Gangprofil der Katze (Bedeutung der Werte bei WOLF3_PR): kürzere Läufe (sk), Galopp mit Rotationsfolge (HL, HR, VR,
// VL statt HR, HL, VR, VL), im Lauf tiefer und mit gesenktem Kopf, stärker gebeugte Wirbelsäule, kaum Schnüffeln
const KATZE3_PR = {
  katze: true, folge: [[0.25, 0.75, 0.5, 0], [0, 0.5, 0.5, 0], [0.45, 0.55, 0, 0.9]], sk: 0.77,
  duty: [0.66, 0.46, 0.3], tief: [0.024, 0.032, 0.04], bob: [0.004, 0.009, 0.01, 0.032],
  roll: [0.016, 0.01, 0], gier: [0.024, 0.012, 0], huefte: [0.085, 0.035, 0], beuge: [0.11, 0.2],
  hals: [0.14, 0.18, 0.22], kopf: [0.1, 0.12, 0.14], hecheln: 0.3, schnueffeln: 0.35, lift: [0.045, 0.07, 0.1],
  schulter: 0.016, blinzeln: 0.32, pause: [3, 5],
  angriff: { duck: 0.085, zurueck: 0.06, vor: 0.34, hoch: 0.09, neigA: 0.1, neigS: 0.12, pz: 0.3, py: 0.14, pa: 0.7 }
};
// Stellen für den Gebietsschmuck (wolfFlair3) auf dem Katzenkörper
const KATZE3_FL = { rz: [0.22, 0.62], glut: [[0, 0.588, 0.63], [0.018, 0.005, 0.04]], kopf: [0.02, 0.52], bauch: [[0.05, 0.12, 0.8], [-0.05, -0.15, 0.7]], kinn: [0, 0.562, 0.655] };

// Form je Art auf einer Kopie der Hülle: Ohren länger (Luchs) oder kleiner und runder (Löwe), Stummelrute (Luchs: die
// Rute endet nach einem Fünftel rund, ihre Ecken hängen dann am Rutenansatz), Backenbart (Luchs: entlang der Normalen
// aufgeplustert und etwas hängend)
function katzeVerform3(name, farben, V) {
  const basis = blenderGeo3(name, farben);
  if (!basis || (V.ohrL === 1 && V.ohrB === 1 && !V.stummel && !V.backen)) return basis;
  return geo3('katzev:' + basis.uuid + ':' + [V.ohrL, V.ohrB, V.stummel, V.backen].join(','), () => {
    const g = basis.clone();
    const P = g.attributes.position;
    const N = basis.attributes.normal;
    const SI = g.attributes.skinIndex, SW = g.attributes.skinWeight;
    const d = BLENDER3[name];
    const r = blRoh3(d);
    const kan = (d.k || '').split(',');
    const ib = kan.indexOf('backen');
    const m = kan.length;
    const an = wolfDaten3(name).an;
    const rp = an.rute;
    const cum = [0];
    for (let k = 0; k + 1 < rp.length; k++) cum.push(cum[k] + Math.hypot(rp[k + 1][0] - rp[k][0], rp[k + 1][1] - rp[k][1], rp[k + 1][2] - rp[k][2]));
    const s0 = cum[cum.length - 1] * (V.stummel || 1);
    const sa = s0 * 0.6, sl = s0 * 0.4;
    const anRute = (q) => {
      let k = 0;
      while (k < cum.length - 2 && cum[k + 1] < q) k++;
      const u = (q - cum[k]) / Math.max(1e-6, cum[k + 1] - cum[k]);
      return [0, 1, 2].map((c) => rp[k][c] + (rp[k + 1][c] - rp[k][c]) * u);
    };
    for (let i = 0; i < P.count; i++) {
      let x = P.getX(i), y = P.getY(i), z = P.getZ(i);
      let wo = 0, wt = 0;
      for (let c = 0; c < 4; c++) {
        const b = r.bi[i * 4 + c], w = r.bw[i * 4 + c] / 255;
        if (b === 23 || b === 24) wo += w;
        if (b === 7 || b === 21 || b === 22) wt += w;
      }
      if (wo > 0 && (V.ohrL !== 1 || V.ohrB !== 1)) {
        const sx = x < 0 ? -1 : 1;
        const o0 = an.ohr[0], o1 = an.ohr[1];
        const ux = (o1[0] - o0[0]) * sx, uy = o1[1] - o0[1], uz = o1[2] - o0[2];
        const ul = Math.hypot(ux, uy, uz);
        const qx = x - o0[0] * sx, qy = y - o0[1], qz = z - o0[2];
        const ax = (qx * ux + qy * uy + qz * uz) / ul;
        const px = qx - (ax * ux) / ul, py = qy - (ax * uy) / ul, pz = qz - (ax * uz) / ul;
        x += (o0[0] * sx + (ax * V.ohrL * ux) / ul + px * V.ohrB - x) * wo;
        y += (o0[1] + (ax * V.ohrL * uy) / ul + py * V.ohrB - y) * wo;
        z += (o0[2] + (ax * V.ohrL * uz) / ul + pz * V.ohrB - z) * wo;
      }
      if (wt > 0 && V.stummel) {
        // nächster Punkt auf der Rutenlinie, Bogenlänge dorthin
        let bd = Infinity, bs = 0, bc = null;
        for (let k = 0; k + 1 < rp.length; k++) {
          const a0 = rp[k], a1 = rp[k + 1];
          const dx = a1[0] - a0[0], dy = a1[1] - a0[1], dz = a1[2] - a0[2];
          const l2 = dx * dx + dy * dy + dz * dz;
          const tt = Math.max(0, Math.min(1, ((x - a0[0]) * dx + (y - a0[1]) * dy + (z - a0[2]) * dz) / l2));
          const c = [a0[0] + dx * tt, a0[1] + dy * tt, a0[2] + dz * tt];
          const dd = (x - c[0]) ** 2 + (y - c[1]) ** 2 + (z - c[2]) ** 2;
          if (dd < bd) {
            bd = dd;
            bs = cum[k] + tt * Math.sqrt(l2);
            bc = c;
          }
        }
        if (bs > sa) {
          // hinter dem Stummel: auf eine Halbkugel am Ende zusammenschieben
          const sn = sa + sl * (1 - Math.exp(-(bs - sa) / sl));
          const kq = Math.sqrt(Math.max(0, 1 - ((sn - sa) / sl) ** 2));
          const c = anRute(sn);
          const w = Math.min(1, wt);
          x += (c[0] + (x - bc[0]) * kq - x) * w;
          y += (c[1] + (y - bc[1]) * kq - y) * w;
          z += (c[2] + (z - bc[2]) * kq - z) * w;
          SI.setXYZW(i, 7, 0, 0, 0);
          SW.setXYZW(i, 1, 0, 0, 0);
        }
      }
      if (V.backen && ib >= 0) {
        const w = r.mask[i * m + ib] / 255;
        x += N.getX(i) * V.backen * w;
        y += (N.getY(i) - 0.4) * V.backen * w;
        z += N.getZ(i) * V.backen * w;
      }
      P.setXYZ(i, x, y, z);
    }
    g.computeVertexNormals();
    return g;
  });
}

function katze3(b, o, P) {
  const W = wolfDaten3('raubkatze');
  const an = W.an;
  const A = adder(b, P);
  const fur = o.fur;
  const belly = o.belly || lighter(fur, 0.2);
  const luchs = !!(o.tufts || o.stub);
  const loewe = !!o.mane;
  // Farben der Masken (Mischfolge aus dem Modell): Rückenstreif, Bauch, Nasenrücken, helle Stellen (Schnurrhaarpolster,
  // Kinn, Augenring, Ohrmuschel), Backenbart, Ohrrücken, Rutenspitze, Maul, Schwarz (Nase, Lippen, Tränenlinie)
  const farben = {
    fell: fur, ruecken: darker(fur, 0.15), bauch: belly, schnauze: darker(fur, 0.06), hell: o.snout || lighter(belly, 0.12),
    backen: o.beard || (luchs ? lighter(fur, 0.15) : null), ohr: o.tufts || darker(fur, 0.45),
    spitze: o.tailTip || o.stub || darker(fur, 0.45), maul: '#6a2420', schwarz: '#1a1210'
  };
  const V = { ohrL: luchs ? 1.15 : loewe ? 0.8 : 1, ohrB: loewe ? 1.05 : 1, stummel: o.stub ? 0.22 : 0, backen: luchs ? 0.016 : 0 };
  A(katzeVerform3('raubkatze', farben, V), null, { bone: BQ.body, noShadow: true, ao: 0.12 });
  A(blenderGeo3('raubkatzenkiefer', { fell: belly, bauch: lighter(belly, 0.1), maul: '#8a3a36', schwarz: '#15100e' }), null, { bone: BQ_JAW, noShadow: true });
  A(blenderGeo3('raubkatzenschatten', { fell: '#000000' }), null, { bone: BQ.body, mat: 'shadow' });
  if (loewe) A(blenderGeo3('raubkatzenmaehne', { fell: o.mane, dunkel: darker(o.mane, 0.35) }), null, { bone: BQ.neck, noShadow: true });
  // Augen: eigene Scheiben auf der Hülle (Knochen 25); Schlitzpupille bei Luchsen und Zauberkatzen, rund bei Löwe
  // und Panther; dunkle Augenfarben werden Bernstein
  const eye = o.glow ? o.eye || '#ffcc4a' : eye3Bright(o.eye || '#c8a030');
  let ag = blenderGeo3('raubkatzenauge', { fell: '#0c0806', iris: eye, dunkel: darker(eye, 0.5), schwarz: '#0a0705', lid: o.angry ? '#0a0705' : null });
  ag = luchs || o.stripes || o.slit ? wolfSchlitz3(ag, 'raubkatze', -0.78) : wolfSchlitz3(ag, 'raubkatze', 0.25, 0.25);
  A(ag, null, { bone: 25, mat: o.glow ? 'glow' : 'face', ao: 0 });
  const [E, AN, AU, AV, ea, eb] = an.auge;
  if (!o.glow) for (const sx of [-1, 1]) {
    const q = (k) => E[k] * (k ? 1 : sx) + (AU[k] * -0.28 * ea + AV[k] * 0.38 * eb + AN[k] * 0.0042) * (k ? 1 : sx);
    A(sphere3(0.0026, 6, 4), '#ffffff', { bone: 25, p: [q(0), q(1), q(2)], mat: 'glow', ao: 0 });
  }
  // Zähne: lange obere Eckzähne am Kopf (mit fangs über die Unterlippe), kurze untere am Kiefer; Zunge im Maul
  const fO = an.fangOben, fU = an.fangUnten;
  for (const sx of [-1, 1]) {
    const big = !!o.fangs;
    pointAt3(A, horn3(big ? 0.03 : 0.02, big ? 0.0062 : 0.005, 5), '#f2ead6', [sx * fO[0], fO[1] + 0.004, fO[2]], [sx * 0.06, -1, 0.12], { bone: BQ.head, mat: 'face', shine: 0.4 });
    pointAt3(A, horn3(0.014, 0.0045, 5), '#f2ead6', [sx * fU[0], fU[1] - 0.003, fU[2]], [0, 1, 0.12], { bone: BQ_JAW, mat: 'face', shine: 0.4 });
  }
  const zg = an.zunge;
  A(sphere3(1, 8, 6), '#b25a58', { bone: BQ_JAW, p: [zg[0], zg[1] - 0.003, zg[2] + 0.012], s: [0.017, 0.004, 0.038], mat: 'face' });
  // Luchs: schwarze Pinsel auf den Ohrspitzen
  if (o.tufts) for (const sx of [-1, 1]) {
    const o0 = an.ohr[0], o1 = an.ohr[1];
    const u = [o1[0] - o0[0], o1[1] - o0[1], o1[2] - o0[2]];
    const ul = Math.hypot(u[0], u[1], u[2]);
    const f = ((ul + 0.022) / ul) * V.ohrL;
    const tip = [sx * (o0[0] + u[0] * f), o0[1] + u[1] * f, o0[2] + u[2] * f];
    pointAt3(A, horn3(0.04, 0.0055, 4), o.tufts, tip, [sx * 0.15, 1, -0.12], { bone: sx > 0 ? 23 : 24, noShadow: true });
  }
  // Rutenende: Quaste des Löwen, glühende Spitze der Zauberkatzen
  const rp = an.rute, re = rp[rp.length - 1], rv = rp[rp.length - 2];
  const rd = [re[0] - rv[0], re[1] - rv[1], re[2] - rv[2]];
  if (loewe && !o.stub) A(ball(8), o.tailTip || darker(o.mane, 0.2), { bone: 22, p: re, s: [0.03, 0.03, 0.045] });
  if (o.tailTip && o.glowStripes && !o.stub) pointAt3(A, horn3(0.07, 0.024, 5), o.tailTip, [re[0] - rd[0] * 0.25, re[1] - rd[1] * 0.25, re[2] - rd[2] * 0.25], rd, { bone: 22, mat: 'glow', noShadow: true });
  // Muster genau auf der Hülle (Rücken über blHoehe3, Flanken über wolfStrahl3); Teile hinter der Lende hängen an der
  // Hüfte (Knochen 12), damit sie im Galopp mit dem Becken mitgehen
  const r = blRoh3(BLENDER3.raubkatze);
  const oben = (x, z) => blHoehe3(r, x, z);
  const seite = (y, z) => wolfStrahl3(r, 1, 2, 0, y, z);
  const hz = W.R[12][2];
  const kn = (z) => (z < hz ? 12 : BQ.body);
  // Tupfen auf Flanken und Keulen (Luchse, Panther als dunkle Rosetten); helle Tupfen auf dunklem Fell glühen (Rußluchs)
  if (o.spots) {
    const sc = new THREE.Color(o.spots);
    const glut = !!o.glow && sc.r * 0.3 + sc.g * 0.59 + sc.b * 0.11 > 0.42;
    for (let k = 0; k < 24; k++) {
      const sx = k % 2 ? 1 : -1;
      const z = 0.24 - (((k * 37) % 13) / 13) * 0.68;
      const y = 0.42 + (((k * 53) % 7) / 7) * 0.17;
      const x = seite(y, z);
      if (!isFinite(x)) continue;
      A(sphere3(0.019 + (k % 3) * 0.004, 6, 4), o.spots, { bone: kn(z), p: [sx * (x - 0.003), y, z], s: [0.35, 1, 1.2], noShadow: true, ao: 0, mat: glut ? 'glow' : 'lit' });
    }
  }
  // Streifen quer über Rücken und Flanken (Glutkatze, Schattenpirscher, Schattenkatze), auf Wunsch leuchtend
  if (o.stripes) for (let k = 0; k < 7; k++) {
    const z = 0.24 - k * 0.11;
    const ytop = oben(0, z);
    if (!isFinite(ytop)) continue;
    for (const sx of [-1, 1]) {
      const pts = [];
      for (const x of [0, 0.035, 0.07]) {
        const y = oben(x, z);
        if (isFinite(y)) pts.push([sx * x, y - 0.001, z]);
      }
      for (let j = 1; j <= 4; j++) {
        const y = ytop - 0.02 - j * 0.032, zz = z + j * 0.008;
        const x = seite(y, zz);
        if (isFinite(x)) pts.push([sx * (x - 0.001), y, zz]);
      }
      // zur Mitte des Leibs etwas kräftiger, vorn und hinten feiner
      wolfLinie3(A, pts, o.stripes, 0.012 - (Math.abs(k - 3) / 3) * 0.002, { bone: kn(z), mat: o.glowStripes ? 'glow' : 'face' });
    }
  }
  const sattel = (x, z) => [kn(z), [x, oben(x, z), z]];
  const kr = an.krone;
  return {
    rig: W.rig, height: 0.88, family: 'beast', bodyY: 0.5, jaw: true, len: 0.44, bw: 0.84, hp: [0, 0.7, 0.6], legLen: 0.34,
    topY: oben(0, 0), accTops: blenderTops3('raubkatze', [[0.06, 0.1, 0.9], [-0.05, -0.25, 0.9]]), crownAt: [0, kr[1] + 0.03, kr[2]],
    wolf: { beine: W.beine, an, pr: KATZE3_PR, modell: 'raubkatze', hz, fl: KATZE3_FL, sattel }
  };
}
