'use strict';

// Klassen-Sets (seit 15.40): je Klasse ein legendäres Lv-80-Set mit eigenem Aussehen. Bisher gab es Sets nur je
// Instanz (ITEM_SETS, daten/gegenstaende.js) – sie unterschieden sich allein in der Farbe. Die Klassen-Sets haben
// dazu eigene Formen in 3D, die auf den Teilen sitzen: Helm, Schultern, Brust und Umhang tragen je ein Merkmal.
// Erste Reihe (KLASSEN_SETS, Quellen KS.quellen: Spiegelgruft, Thron der Leere, Thron der Unterwelt):
//   Krieger    Rüstung des Drachenkaisers   Obsidianhörner, Glutzacken, Drachenschwingen
//   Ninja      Gewand des Mondschattens     Mondsichel an der Stirn, Sichelklingen, Mondring im Rücken
//   Schamane   Tracht des Sturmgeists       Federkrone, Federmantel, Geisterperlen, Schwingen
//   Nekromant  Ornat des Seelenkönigs       Knochenkrone mit Seelenflamme, Schädel, Rippen, Seelenfeuer
//   Magier     Robe des Sternenwebers       Sternenkranz um den Hut, Sternbild, Sternenring im Rücken
// Zweite Reihe (seit 15.45, KLASSEN_SETS2, Quellen KS.quellen2: Gezeitengrotte, Nebelwrack, Sonnentempel, Wolkenhort
// und der Turm der Verdammten – turm.js trägt sich selbst ein):
//   Krieger    Rüstung des Sonnenlöwen       Goldkamm mit Löwenmähne, Plattenschultern, Löwenschild auf dem Rücken
//   Ninja      Gewand des Nebelfuchses       Fuchsohren und Fuchsmaske, Lamellen mit Kunai, gekreuzte Klingen
//   Schamane   Tracht des Gezeitenrufers     Muschelkrone mit Korallen, Muschelschultern, Perlen, Muschelhorn
//   Nekromant  Ornat des Laternenfürsten     Käfigkrone mit Geisterlicht, Laternen, Kette mit Schloss, Laternenstab
//   Magier     Robe der Mittagssonne         Goldene Blattkrone mit Sonnenstein, Goldblätter, Halskragen, Lichtprismen
// Woher: legendäre Teile (Ewig, Lv 80) aus den Quellen einer Reihe gehören mit KS.chance zum Set dieser Reihe für die
// Klasse, für die das Teil gemacht ist (Teile ohne Klasse: zur eigenen), sonst wie bisher zum Set der Instanz. Die
// Set-Boni zählen nur für die Klasse des Sets (setCounts); beide Reihen zählen getrennt (eigene Kennungen).
// Die Kennung steht wie bei allen Sets in item.set; Farbe, Handel, Post, Lager und Spielstand laufen über ITEM_SETS.
const KS = {
  chance: 0.7,
  quellen: new Set(['spiegelgruft', 'leerenthron', 'hoellenthron']),
  // seit 15.45: Quellen der zweiten Reihe (dazu 'turm', siehe turm.js)
  quellen2: new Set(['gezeitengrotte', 'nebelwrack', 'sonnentempel', 'wolkenhort'])
};
const KLASSEN_SETS = {
  krieger: {
    id: 'drachenkaiser', name: 'Rüstung des Drachenkaisers', color: '#ff6a2a',
    tiers: [[2, { atk: 35, def: 20 }], [4, { hp: 800, main: 12 }], [6, { basicDmg: 0.06, dmgReduce: 0.04 }]]
  },
  ninja: {
    id: 'mondschatten', name: 'Gewand des Mondschattens', color: '#8a6aff',
    tiers: [[2, { atk: 35, crit: 0.02 }], [4, { hp: 600, main: 12 }], [6, { critDmg: 0.1, atkSpeed: 0.05 }]]
  },
  schamane: {
    id: 'sturmgeist', name: 'Tracht des Sturmgeists', color: '#3fe0c8',
    tiers: [[2, { atk: 30, mp: 150 }], [4, { hp: 700, main: 12 }], [6, { skillDmg: 0.07, dmgReduce: 0.03 }]]
  },
  nekromant: {
    id: 'seelenkoenig', name: 'Ornat des Seelenkönigs', color: '#6fe88a',
    tiers: [[2, { atk: 30, hpSteal: 0.01 }], [4, { hp: 700, main: 12 }], [6, { skillDmg: 0.07, resist: 0.02 }]]
  },
  magier: {
    id: 'sternenweber', name: 'Robe des Sternenwebers', color: '#6ab8ff',
    tiers: [[2, { atk: 30, crit: 0.02 }], [4, { hp: 600, main: 12 }], [6, { skillDmg: 0.08, critDmg: 0.06 }]]
  }
};
// Zweite Reihe (seit 15.45): gleich stark wie die erste (Angriff +30–35, Leben +600–800, Hauptwert +12, zwei
// Prozentwerte), aber mit anderen Schwerpunkten
const KLASSEN_SETS2 = {
  krieger: {
    id: 'sonnenloewe', name: 'Rüstung des Sonnenlöwen', color: '#f0b840',
    tiers: [[2, { atk: 35, resMelee: 0.04 }], [4, { hp: 800, main: 12 }], [6, { skillDmg: 0.06, hpPct: 0.04 }]]
  },
  ninja: {
    id: 'nebelfuchs', name: 'Gewand des Nebelfuchses', color: '#7ad8b0',
    tiers: [[2, { atk: 35, dodge: 0.02 }], [4, { hp: 600, main: 12 }], [6, { basicDmg: 0.06, crit: 0.02 }]]
  },
  schamane: {
    id: 'gezeitenrufer', name: 'Tracht des Gezeitenrufers', color: '#3ab8e0',
    tiers: [[2, { atk: 30, regen: 0.004 }], [4, { hp: 700, main: 12 }], [6, { skillDmg: 0.06, hpPct: 0.04 }]]
  },
  nekromant: {
    id: 'laternenfuerst', name: 'Ornat des Laternenfürsten', color: '#9ad8c0',
    tiers: [[2, { atk: 30, resMagic: 0.04 }], [4, { hp: 700, main: 12 }], [6, { skillDmg: 0.06, critDmg: 0.06 }]]
  },
  magier: {
    id: 'mittagssonne', name: 'Robe der Mittagssonne', color: '#ffcf5a',
    tiers: [[2, { atk: 30, mp: 150 }], [4, { hp: 600, main: 12 }], [6, { skillDmg: 0.07, crit: 0.03 }]]
  }
};
const KS_FROM = ['Klassen-Set · legendär aus Spiegelgruft, Thron der Leere und Thron der Unterwelt', 'Klassen-Set · legendär aus den Instanzen von Nebelküste und Himmelsterrassen und dem Turm der Verdammten'];
for (const [reihe, R] of [[1, KLASSEN_SETS], [2, KLASSEN_SETS2]]) {
  for (const [cls, S] of Object.entries(R)) {
    ITEM_SETS[S.id] = { name: S.name, from: KS_FROM[reihe - 1], color: S.color, tiers: S.tiers, cls, reihe };
  }
}
const klassenSetOf = (item) => {
  const S = item && typeof item.set === 'string' ? ITEM_SETS[item.set] : null;
  return S && S.cls ? S : null;
};
// Reihe der Klassen-Sets, die in einer Instanz fällt (oder null)
const ksReihe = (id) => (KS.quellen.has(id) ? KLASSEN_SETS : KS.quellen2.has(id) ? KLASSEN_SETS2 : null);

// --- Beute -----------------------------------------------------------------------------------------------------
if (typeof setTagItem === 'function') {
  const _ksTag = setTagItem;
  // eslint-disable-next-line no-global-assign
  setTagItem = function (item, m) {
    const r = _ksTag(item, m);
    const id = typeof setIdOfMonster === 'function' ? setIdOfMonster(m) : null;
    const R = id ? ksReihe(id) : null;
    if (item && R && rarityOf(item) >= 4 && item.tier >= ITEM_TIERS.length - 1 && Math.random() < KS.chance) {
      const cls = item.cls || (game.player && game.player.classId);
      if (R[cls]) item.set = R[cls].id;
    }
    return r;
  };
}
// Set-Boni eines Klassen-Sets nur für seine Klasse
if (typeof setCounts === 'function') {
  const _ksCounts = setCounts;
  // eslint-disable-next-line no-global-assign
  setCounts = function (p) {
    const out = _ksCounts(p);
    for (const id of Object.keys(out)) {
      const S = ITEM_SETS[id];
      if (S && S.cls && p && S.cls !== p.classId) delete out[id];
    }
    return out;
  };
}
// Hinweis am Eingang der Instanzen, in denen die Klassen-Sets fallen
if (typeof setPortalHtml === 'function') {
  const _ksPortal = setPortalHtml;
  // eslint-disable-next-line no-global-assign
  setPortalHtml = function (id) {
    const html = _ksPortal(id);
    const R = ksReihe(id);
    const S = game.player && R ? R[game.player.classId] : null;
    if (!S) return html;
    return html + `<p class="set-portal"><span>Klassen-Set:</span> <b style="color:${S.color}">${S.name}</b> <span>– legendäre Teile (Lv 80) von hier gehören meist dazu. Es hat ein eigenes Aussehen und zählt nur für deine Klasse.</span></p>`;
  };
}

// --- Aussehen in 3D ------------------------------------------------------------------------------------------------
// Jede Klasse: helm(H) im Kopfrahmen (Einheit = Kopfradius, +z vorn), schulter(S, sx) im Rahmen auf der Schulter,
// brust(W, g) und ruecken(W, g) im Rahmen der Brust (Maße der Figur in g). schlicht (seit 17.00): der Ewigkeitshelm
// darunter bleibt ohne den Schmuck seiner Stufe (HELM_SCHLICHT3) – vorher steckten Mondsichel, Fuchsohren, Löwenkamm,
// Knochen- und Muschelkrone in Kapuze, Kamm und Zacken fest und waren kaum zu sehen.

// Rahmen aus zwei Achsen: +y zeigt nach „hoch“, +z möglichst nach „vorn“
function ksRahmen3(W, at, hoch, vorn, s = 1) {
  const y = new THREE.Vector3(...hoch).normalize();
  const x = new THREE.Vector3(...hoch).cross(new THREE.Vector3(...vorn)).normalize();
  const z = new THREE.Vector3().crossVectors(x, y);
  const M = new THREE.Matrix4().makeBasis(x, y, z).scale(new THREE.Vector3(s, s, s)).setPosition(at[0], at[1], at[2]);
  return (geo, color, o = {}) => W(geo, color, Object.assign({}, o, { m: M.clone().multiply(partMatrix(o)) }));
}
// Form aus Punkten und Dreiecken. spitzen: [Ecken, Richtung] – Ecken, die in einer Spitze zusammenlaufen, bekommen
// dieselbe Normale, sonst fächert die Umrisshülle dort auf wie ausgefranst
function ksForm3(pos, idx, spitzen = []) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  for (const [ecken, d] of spitzen) {
    const l = Math.hypot(...d);
    for (const i of ecken) g.attributes.normal.setXYZ(i, d[0] / l, d[1] / l, d[2] / l);
  }
  return g;
}
// Mondsichel als Klinge: Radius 1, in der Mitte (unten) w breit und 2·d dick, zu den Spitzen schmal; span = Bogen
const ksSichelGeo3 = (span, w, d) => geo3(`ksSichel:${span}:${w}:${d}`, () => {
  const N = 18, pos = [], idx = [];
  const P = [];
  for (let i = 0; i <= N; i++) {
    const u = (i / N) * 2 - 1, a = -Math.PI / 2 + (u * span) / 2, k = Math.pow(1 - u * u, 0.8), b = w * k;
    P.push([[1, 0], [1 - b * 0.42, d * k], [1 - b, 0], [1 - b * 0.42, -d * k]].map(([r, z]) => [Math.cos(a) * r, Math.sin(a) * r, z]));
  }
  // je Seite eigene Ecken: klare Kanten außen, innen und am Grat
  const ende = [[], []];
  for (let j = 0; j < 4; j++) {
    const v0 = pos.length / 3;
    ende[0].push(v0, v0 + 1);
    ende[1].push(v0 + N * 2, v0 + N * 2 + 1);
    for (const R of P) pos.push(...R[j], ...R[(j + 1) % 4]);
    for (let i = 0; i < N; i++) {
      const q = v0 + i * 2;
      if (i) idx.push(q, q + 2, q + 1);
      if (i < N - 1) idx.push(q + 1, q + 2, q + 3);
    }
  }
  const s = span / 2;
  return ksForm3(pos, idx, [[ende[0], [-Math.cos(s), Math.sin(s), 0]], [ende[1], [Math.cos(s), Math.sin(s), 0]]]);
});
function ksSichel3(W, at, r, rot, span, w, d, color, o = {}) {
  W(ksSichelGeo3(span, w, d), color, Object.assign({ p: at, r: rot, s: r, shine: 1 }, o));
}
// Jakobsmuschel: Fächer mit neun Rippen, wächst vom Schloss nach +y und wölbt sich nach +z
const ksMuschelGeo3 = () => geo3('ksMuschel', () => {
  const NU = 18, NV = 4, pos = [], idx = [];
  for (let j = 0; j <= NV; j++) {
    const v = j / NV;
    for (let i = 0; i <= NU; i++) {
      const u = (i / NU) * 2 - 1, rippe = i % 2 ? 1 : -1, a = u * 1.12;
      const r = v * (1 - 0.1 * u * u) * (j === NV ? 1 + 0.05 * rippe : 1);
      pos.push(Math.sin(a) * r, Math.cos(a) * r, j ? 0.34 * Math.pow(Math.sin(Math.PI * (0.08 + 0.8 * v)), 0.8) * (1 - 0.55 * u * u) + 0.034 * v * rippe : 0);
    }
  }
  for (let j = 0; j < NV; j++) {
    for (let i = 0; i < NU; i++) {
      const a = j * (NU + 1) + i, c = a + NU + 1;
      if (j) idx.push(a, a + 1, c);
      idx.push(a + 1, c + 1, c);
    }
  }
  // die beiden Öhrchen am Schloss
  for (const sx of [-1, 1]) {
    const v = pos.length / 3;
    pos.push(0, -0.04, 0.03, sx * 0.36, -0.02, 0.0, sx * 0.24, 0.2, 0.07);
    idx.push(...(sx > 0 ? [v, v + 1, v + 2] : [v, v + 2, v + 1]));
  }
  return ksForm3(pos, idx);
});
function ksMuschel3(W, color, top, o = {}) {
  W(ksMuschelGeo3(), color, Object.assign({ shine: 0.6, top, topK: 0.45, inner: 0.72 }, o));
}
// Fuchsohr: gebogene Schale mit Spitze (Höhe 1), vorn offen; innen = die Innenseite
const ksOhrGeo3 = (innen) => geo3('ksOhr' + (innen ? 'i' : 'a'), () => {
  const NU = 6, NV = 6, pos = [], idx = [];
  for (let j = 0; j <= NV; j++) {
    const v = j / NV, b = 0.35 * Math.pow(1 - v, 0.7) * (1 + 0.3 * Math.sin(Math.PI * v)) * (innen ? 0.8 : 1);
    for (let i = 0; i <= NU; i++) {
      const u = (i / NU) * 2 - 1;
      pos.push(u * b, v * (innen ? 0.86 : 1), -(1 - u * u) * b * 0.75 - 0.1 * v * v + (innen ? 0.045 : 0));
    }
  }
  for (let j = 0; j < NV; j++) {
    for (let i = 0; i < NU; i++) {
      const a = j * (NU + 1) + i, c = a + NU + 1;
      const T = j < NV - 1 ? [[a, a + 1, c], [a + 1, c + 1, c]] : [[a, a + 1, c]];
      for (const [x, y, z] of T) idx.push(...(innen ? [x, y, z] : [x, z, y]));
    }
  }
  return ksForm3(pos, idx, [[Array.from({ length: NU + 1 }, (_, i) => NV * (NU + 1) + i), [0, 1, innen ? 0.15 : -0.15]]]);
});
// Flammenzunge: unten bauchig, oben geschwungen (Höhe 1, Radius etwa 1); der helle Kern steht vorn und hinten heraus
const ksFlammeGeo3 = () => geo3('ksFlamme', () => {
  const g = new THREE.LatheGeometry([[0, 0], [0.55, 0.07], [0.9, 0.2], [0.98, 0.34], [0.74, 0.52], [0.4, 0.72], [0.16, 0.88], [0, 1]].map(([r, y]) => new THREE.Vector2(r, y)), 7);
  const P = g.attributes.position;
  for (let i = 0; i < P.count; i++) P.setX(i, P.getX(i) + Math.sin(P.getY(i) * 4.4) * 0.34 * P.getY(i));
  g.computeVertexNormals();
  return nahtZu3(g, 7);
});
function ksFlamme3(W, at, dir, len, w, aussen, innen, side = 1) {
  const F = ksRahmen3(W, at, dir, [0, 0, 1]);
  F(ksFlammeGeo3(), aussen, { s: [w * side, len, w * 0.5], mat: 'glow' });
  F(ksFlammeGeo3(), innen, { p: [0, len * 0.05, 0], s: [w * 0.46 * side, len * 0.62, w * 0.86], mat: 'glow' });
}
// Halbachsen der Brust in Höhe y: beim Magier liegt das kurze Schultercape (drei-figuren.js, capelet) über dem Rumpf
const KS_CAPELET = [[-0.171, 0.31], [-0.165, 0.33], [-0.13, 0.32], [-0.04, 0.27], [0.025, 0.2], [0.05, 0.13]];
function ksBrustAt3(g, y) {
  const [rx, rz] = torsoAt3(g, y);
  const v = y - (g.neckY - 0.05);
  if (!g.capelet || v < -0.171 || v > 0.05) return [rx, rz];
  const r = profileR3(KS_CAPELET, v) * g.bk;
  return [Math.max(rx, r), Math.max(rz, r * 0.9)];
}
const ksAufBrust3 = (g, a, y, lift) => {
  const [rx, rz] = ksBrustAt3(g, y);
  return [Math.sin(a) * (rx + lift), y, Math.cos(a) * (rz + lift)];
};

const KS_LOOK = {
  krieger: {
    schlicht: true,
    helm(H) {
      const glut = '#ff7a2a';
      for (const sx of [-1, 1]) {
        curvedHorn3(H, [[sx * 0.62, 0.5, 0.12], [sx * 1.08, 0.92, -0.02], [sx * 1.24, 1.42, -0.26], [sx * 1.04, 1.86, -0.52]], 0.17, OBSIDIAN3, { shine: 0.7 });
        H(sphere3(0.075, 6, 4), glut, { p: [sx * 1.04, 1.86, -0.52], mat: 'glow' });
        H(torus3(0.19, 0.035, Math.PI * 2, 3, 12), GOLD3, { p: [sx * 0.68, 0.56, 0.1], r: [0.3, 0, sx * 0.9], shine: 1 });
      }
      // Rückenkamm eines Drachen: Zacken von der Stirn bis in den Nacken, nach hinten geneigt
      for (let k = 0; k < 6; k++) {
        const t = 0.62 - k * 0.36;
        emberSpike3(H, [0, 0.04 + Math.cos(t) * 1.04, Math.sin(t) * 1.04 - 0.02], [0, Math.cos(t - 0.45), Math.sin(t - 0.45)], [0.36, 0.52, 0.56, 0.5, 0.42, 0.32][k], 0.62 - Math.abs(k - 2) * 0.05);
      }
      H(G3.gem(), '#ffb040', { p: [0, 0.56, 1.06], s: [0.1, 0.15, 0.07], mat: 'glow' });
    },
    schulter(S, sx) {
      for (let k = 0; k < 3; k++) emberSpike3(S, [sx * (0.01 + k * 0.045), 0.05, (k - 1) * 0.075], [sx * (0.45 + k * 0.3), 1, (k - 1) * 0.35], 0.21 - k * 0.03, 0.05);
      S(torus3(0.09, 0.012, Math.PI * 2, 3, 14), GOLD3, { p: [sx * 0.04, 0.02, 0], r: [Math.PI / 2, 0, 0], shine: 1 });
    },
    brust(W, g) {
      const y = g.chestY + 0.05;
      const z = torsoAt3(g, y)[1] + 0.016;
      W(G3.gem(), '#ff8a2a', { p: [0, y, z], s: [0.04, 0.058, 0.02], mat: 'glow' });
      for (const sx of [-1, 1]) {
        crescent3(W, [sx * 0.075, y + 0.01, z - 0.012], 0.055, 0.011, sx > 0 ? 0 : Math.PI, 2.3, GOLD3);
        emberSpike3(W, [sx * 0.05, y - 0.07, z - 0.02], [sx * 0.5, -1, 0.3], 0.07, 0.022);
      }
    },
    ruecken(W, g) {
      for (const sx of [-1, 1]) {
        wing3(W, [sx * 0.13, g.shY + 0.0, -0.2], sx, 5, 0.64, '#3a1a16', '#ff7a2a', { shine: 0.3 }, -0.3);
        emberSpike3(W, [sx * 0.11, g.shY + 0.0, -0.17], [sx * 0.6, 1, -0.6], 0.16, 0.035);
      }
    }
  },
  ninja: {
    schlicht: true,
    helm(H) {
      // Stirnzier wie an alten Samuraihelmen: eine breite Mondsichel aus poliertem Silber, die Spitzen nach oben
      const F = sub3(H, [0, 0.5, 1.13], [-0.3, 0, 0]);
      ksSichel3(F, [0, 0.46, 0], 0.66, [0, 0, 0], 3.3, 0.36, 0.06, '#cbc4ee', { top: '#ffffff', topK: 0.5 });
      ksSichel3(F, [0, 0.45, 0.035], 0.58, [0, 0, 0], 2.7, 0.13, 0.05, '#efeaff', { mat: 'glow' });
      F(roundBox(0.3, 0.13, 0.1, 0.03), '#2a2348', { p: [0, -0.1, -0.03], shine: 0.6 });
      F(G3.gem(), '#b89cff', { p: [0, -0.08, 0.05], s: [0.09, 0.11, 0.06], mat: 'glow' });
      for (const sx of [-1, 1]) {
        limbBetween(H, [sx * 0.28, -0.05, -0.92], [sx * 0.5, -0.75, -1.28], 0.085, 0.05, '#6a4ad8', { seg: 5 });
        limbBetween(H, [sx * 0.5, -0.75, -1.28], [sx * 0.42, -1.45, -1.5], 0.05, 0.012, '#8a6aff', { seg: 5 });
      }
    },
    schulter(S, sx) {
      // Sichelklinge auf der Schulter, die Spitzen nach oben, etwas nach außen geneigt
      ksSichel3(S, [sx * 0.03, 0.15, 0], 0.15, [0, sx * 0.35, -sx * 0.3], 3.3, 0.36, 0.09, '#dcd6ff', { top: '#ffffff', topK: 0.4 });
      S(G3.gem(), '#b89cff', { p: [sx * 0.0, 0.035, 0.02], s: [0.026, 0.034, 0.02], mat: 'glow' });
    },
    brust(W, g) {
      const y = g.chestY + 0.06;
      const z = torsoAt3(g, y)[1] + 0.014;
      // über den gekreuzten Gurten
      ksSichel3(W, [0, y, z + 0.03], 0.066, [0, 0, 0], 3.7, 0.42, 0.16, '#cdbfff', { mat: 'glow' });
      W(sphere3(0.014, 6, 4), '#ffffff', { p: [0, y + 0.012, z + 0.034], mat: 'glow' });
    },
    ruecken(W, g) {
      // hoch hinter dem Kopf, damit der Ring auch von oben über Umhang und Schultern zu sehen ist
      const at = [0, g.shY + 0.3, -0.27];
      ksSichel3(W, at, 0.44, [0, 0, 0], 4.4, 0.2, 0.05, '#b8a8ff', { mat: 'glow' });
      ksSichel3(W, [at[0], at[1] + 0.012, at[2]], 0.4, [0, 0, 0], 3.7, 0.08, 0.075, '#ece6ff', { mat: 'glow' });
    }
  },
  schamane: {
    schlicht: true,
    helm(H, K) {
      for (const sx of [-1, 1]) wing3(H, [sx * 0.62, 0.62, -0.1], sx, 4, 1.05, '#2fbfae', '#e8fff8', {}, -0.25);
      floatGem3(H, [0, 1.34, 0.28], 0.12, '#7ffff0');
      H(kopfreif3(K.sex, 0.6, 0.06, 0.045, 0.03, 2.4), GOLD3, { s: K.s, shine: 1, noOutline: true });
      // Stirnjuwel in goldener Fassung, daneben je zwei kurze Federn
      const F = sub3(H, [0, 0.62, 1.09], [-0.2, 0, 0]);
      for (const sx of [-1, 1]) for (let k = 0; k < 2; k++) F(G3.feather(), k ? '#2fbfae' : '#5fe0cc', { p: [sx * 0.09, 0.02, -0.02], r: [-0.1, 0, -sx * (0.35 + k * 0.5)], s: 0.56 - k * 0.12, top: '#e8fff8', topK: 0.5 });
      F(ball(8), GOLD3, { p: [0, 0.02, 0], s: [0.14, 0.18, 0.06], shine: 1 });
      F(G3.gem(), '#7ffff0', { p: [0, 0.02, 0.05], s: [0.09, 0.13, 0.05], mat: 'glow' });
    },
    schulter(S, sx) {
      wing3(S, [sx * 0.02, 0.03, 0], sx, 3, 0.27, '#2fbfae', '#f4fffb', {}, -0.2);
      S(sphere3(0.026, 8, 6), '#7ffff0', { p: [sx * 0.02, 0.07, 0.05], mat: 'glow' });
    },
    brust(W, g) {
      // Kette aus Geisterperlen im Bogen über die Brust
      for (let k = -3; k <= 3; k++) {
        const y = g.chestY + 0.1 - (1 - (k * k) / 9) * 0.085;
        const [rx, rz] = torsoAt3(g, y);
        const a = k * 0.26;
        W(sphere3(k === 0 ? 0.022 : 0.013, 8, 6), k === 0 ? '#7ffff0' : '#c8fff4', { p: [Math.sin(a) * (rx + 0.012), y, Math.cos(a) * (rz + 0.012)], mat: 'glow' });
      }
    },
    ruecken(W, g) {
      for (const sx of [-1, 1]) wing3(W, [sx * 0.12, g.shY + 0.0, -0.2], sx, 5, 0.66, '#1f9f92', '#dffff6', {}, -0.3);
    }
  },
  nekromant: {
    schlicht: true,
    helm(H) {
      // Krone aus Knochenzacken auf der Kapuze, vorn ein Schädel, über dem Scheitel brennt die Seelenflamme
      const seele = '#7dff8a';
      for (let k = 0; k < 9; k++) {
        const a = (k - 4) * 0.42;
        if (k !== 4) coneAlong(H, horn3(1, 0.24, 5), ringPt3(1.0, 0.6 + 0.12 * Math.cos(a), a), [Math.sin(a) * 0.32, 1, Math.cos(a) * 0.32], k % 2 ? 0.62 : 0.42, 0.52, BONE3, { shade: 0.3, top: '#fff6de', topK: 0.4 });
      }
      H(torus3(1.02, 0.075, Math.PI * 2, 5, 24), BONE3, { p: [0, 0.56, 0], r: [Math.PI / 2 - 0.13, 0, 0], shade: 0.3 });
      ksFlamme3(H, [0, 1.08, -0.1], [0, 1, -0.12], 1.0, 0.3, '#3ad86a', '#d8ffe0');
      skull3(H, [0, 0.8, 1.06], 0.23, seele);
    },
    schulter(S, sx) {
      skull3(S, [sx * 0.03, 0.085, 0.02], 0.075, '#7dff8a');
      ksFlamme3(S, [sx * 0.03, 0.14, -0.02], [sx * 0.2, 1, -0.2], 0.2, 0.05, '#3ad86a', '#d8ffe0', sx);
    },
    brust(W, g) {
      ribcage3(W, g, BONE3);
      const y = g.chestY + 0.02;
      W(G3.gem(), '#7dff8a', { p: [0, y, torsoAt3(g, y)[1] + 0.02], s: [0.03, 0.045, 0.018], mat: 'glow' });
    },
    ruecken(W, g) {
      for (let k = -2; k <= 2; k++) if (k) ksFlamme3(W, [k * 0.13, g.shY + 0.0, -0.23], [k * 0.2, 1, -0.2], 0.62 - Math.abs(k) * 0.1, 0.085, '#2fbf5a', '#d8ffe0', Math.sign(k));
    }
  },
  magier: {
    helm(H) {
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * Math.PI * 2 + 0.5;
        star3(H, [Math.cos(a) * 1.55, 1.05 + (k % 2) * 0.3, Math.sin(a) * 1.55], 0.17, k % 2 ? '#ffe9a8' : '#9fd8ff');
      }
      star3(H, [0, 0.5, 1.04], 0.17, '#ffe9a8');
    },
    schulter(S, sx) {
      star3(S, [sx * 0.03, 0.17, 0], 0.045, '#9fd8ff');
      crescent3(S, [sx * 0.03, 0.06, 0.02], 0.07, 0.012, -Math.PI / 2, 2.4, PLATIN3);
    },
    brust(W, g) {
      // Sternbild quer über Brust und Schultercape (seit 17.00 auf dem Cape, vorher lag es darunter; so breit, dass es auch
      // neben einem Bart zu sehen ist): sieben kleine Sterne, dünn verbunden
      const pts = [[-0.95, 0.06], [-0.62, 0.005], [-0.3, 0.05], [0, -0.012], [0.32, 0.045], [0.6, -0.005], [0.95, 0.055]].map(([a, dy]) => ksAufBrust3(g, a, g.chestY + dy, 0.014));
      for (let i = 0; i < pts.length; i++) {
        W(sphere3(i % 3 === 0 ? 0.017 : 0.012, 6, 4), i % 3 === 0 ? '#ffe9a8' : '#cfe8ff', { p: pts[i], mat: 'glow' });
        // die Linie folgt der Rundung: über einen Punkt in der Mitte
        if (i) {
          const [p, q] = [pts[i - 1], pts[i]];
          const m = ksAufBrust3(g, Math.atan2(p[0] + q[0], p[2] + q[2]), (p[1] + q[1]) / 2, 0.012);
          for (const [u, v] of [[p, m], [m, q]]) limbBetween(W, u, v, 0.0035, 0.0035, '#9fd8ff', { seg: 4, mat: 'glow' });
        }
      }
    },
    ruecken(W, g) {
      // hoch hinter dem Kopf, damit der Ring auch von oben zu sehen ist
      const at = [0, g.shY + 0.3, -0.27];
      W(torus3(0.4, 0.014, Math.PI * 2, 3, 28), '#9fd8ff', { p: at, mat: 'glow' });
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2 + Math.PI / 2;
        star3(W, [at[0] + Math.cos(a) * 0.4, at[1] + Math.sin(a) * 0.4, at[2]], k % 2 ? 0.045 : 0.065, k % 2 ? '#9fd8ff' : '#ffe9a8');
      }
    }
  }
};

// Laterne: Boden- und Deckplatte, vier Stäbe, dazwischen das Geisterlicht (sichtbar von allen Seiten), oben ein Dach
function ksLaterne3(W, at, s) {
  const [x, y, z] = at;
  const iron = '#2a2e2a';
  W(roundBox(s, s * 0.12, s, s * 0.04), iron, { p: [x, y - s * 0.55, z], shine: 0.6 });
  W(roundBox(s, s * 0.12, s, s * 0.04), iron, { p: [x, y + s * 0.55, z], shine: 0.6 });
  for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) W(roundBox(s * 0.1, s * 1.1, s * 0.1, s * 0.03), iron, { p: [x + dx * s * 0.45, y, z + dz * s * 0.45] });
  W(ball(8), '#f0ffc8', { p: [x, y, z], s: [s * 0.36, s * 0.46, s * 0.36], mat: 'glow' });
  W(G3.spike(), iron, { p: [x, y + s * 0.6, z], s: [s * 0.6, s * 0.5, s * 0.6] });
}

// --- Aussehen der zweiten Reihe (seit 15.45) -------------------------------------------------------------------------
// Gleiche Rahmen wie KS_LOOK. Bewusst ohne Ringe und Sterne: Kämme, Ohren, Muscheln, Käfige, Blätter und Klingen.
const KS_LOOK2 = {
  krieger: {
    schlicht: true,
    helm(H) {
      // goldener Kamm aus Platten von der Stirn bis in den Nacken
      for (let k = 0; k < 8; k++) {
        const t = 0.72 - k * 0.32;
        const h = 0.34 + 0.16 * Math.sin((k / 7) * Math.PI);
        const r = 1.04 + h / 2;
        H(roundBox(0.13, h, 0.36, 0.05), k % 2 ? '#f6d27a' : GOLD3, { p: [0, 0.04 + Math.cos(t) * r, Math.sin(t) * r - 0.02], r: [t, 0, 0], shine: 1 });
      }
      // Löwenmähne: rotbraune Strähnen mit goldenen Spitzen fallen vom Helmrand auf den Nacken, darüber kürzere
      const straehne = (a, y, r, len, k) => coneAlong(H, G3.feather(), [Math.sin(a) * r, y, Math.cos(a) * r - 0.02], [Math.sin(a) * 0.62, -1, Math.cos(a) * 0.62], len, len * 1.25, ['#b83a24', '#d8542e', '#a83220'][k % 3], { shade: 0.2, top: '#ffb06a', topK: 0.35 });
      for (let k = -4; k <= 4; k++) straehne(Math.PI + k * 0.37, 0.16, 1.02, 1.12 - Math.abs(k) * 0.08, k + 4);
      for (let k = -2; k <= 2; k++) straehne(Math.PI + k * 0.42, 0.5, 0.96, 0.8 - Math.abs(k) * 0.06, k + 3);
      // Wangenschutz und Löwenkopf an der Stirn
      for (const sx of [-1, 1]) H(roundBox(0.12, 0.42, 0.36, 0.05), GOLD3, { p: [sx * 0.86, -0.15, 0.32], r: [0, sx * 0.5, sx * 0.1], shine: 1 });
      const F = sub3(H, [0, 0.56, 1.06], [-0.3, 0, 0]);
      for (let k = 0; k < 9; k++) {
        const a = (k / 9) * Math.PI * 2 + Math.PI / 2;
        coneAlong(F, G3.feather(), [Math.cos(a) * 0.08, Math.sin(a) * 0.08, -0.03], [Math.cos(a), Math.sin(a), 0], 0.27, 0.42, k % 2 ? '#c89038' : GOLD3, { shine: 1 });
      }
      F(ball(10), '#f6d27a', { p: [0, 0, 0], s: [0.17, 0.18, 0.1], shine: 1 });
      F(ball(8), '#ffe6a8', { p: [0, -0.06, 0.08], s: [0.1, 0.075, 0.07], shine: 0.8 });
      F(ball(6), '#5a2a16', { p: [0, -0.025, 0.145], s: [0.04, 0.026, 0.022] });
      for (const sx of [-1, 1]) {
        F(ball(6), '#e8b850', { p: [sx * 0.13, 0.14, 0.0], s: [0.055, 0.055, 0.04], shine: 1 });
        F(ball(6), '#ff7a3a', { p: [sx * 0.065, 0.035, 0.085], s: [0.026, 0.02, 0.018], mat: 'glow' });
      }
    },
    schulter(S, sx) {
      // drei goldene Lamellen übereinander, darauf ein Büschel Löwenmähne
      // (seit 17.00 nach außen hin abfallend wie echte Schulterplatten; vorher standen sie nach oben ab)
      for (let k = 0; k < 3; k++) S(roundBox(0.17 - k * 0.012, 0.04, 0.25 - k * 0.02, 0.018), k % 2 ? '#f6d27a' : GOLD3, { p: [sx * (-0.03 + k * 0.07), 0.155 - k * 0.045, 0], r: [0, 0, -sx * (0.22 + k * 0.26)], shine: 1 });
      for (let k = 0; k < 7; k++) coneAlong(S, G3.feather(), [-sx * 0.07, 0.15, (k - 3) * 0.032], [-sx * (0.15 + (k % 2) * 0.25), 1, (k - 3) * 0.16], 0.15 - Math.abs(k - 3) * 0.012, 0.17, k % 2 ? '#d8542e' : '#a83220', { top: '#ffb06a', topK: 0.35 });
    },
    brust(W, g) {
      // Wappenschild mit Löwenstein und zwei Bändern
      const y = g.chestY + 0.04;
      const z = torsoAt3(g, y)[1] + 0.018;
      W(roundBox(0.11, 0.13, 0.02, 0.03), GOLD3, { p: [0, y, z], shine: 1 });
      W(roundBox(0.085, 0.105, 0.02, 0.025), '#8a2a1a', { p: [0, y, z + 0.006] });
      W(G3.gem(), '#ffb040', { p: [0, y, z + 0.016], s: [0.026, 0.034, 0.014], mat: 'glow' });
      for (const sx of [-1, 1]) W(roundBox(0.012, 0.16, 0.01, 0.005), '#f6d27a', { p: [sx * 0.07, y + 0.02, z - 0.008], r: [0, 0, sx * 0.5], shine: 1 });
    },
    ruecken(W, g) {
      // großer Rundschild auf dem Rücken: Goldscheibe, darauf das rote Feld und ein Löwenbuckel (hinter dem Umhang)
      const at = [0.02, g.shY - 0.08, -0.33];
      W(G3.disc(), GOLD3, { p: at, s: [0.3, 0.3, 0.7], r: [0.12, 0, 0.2], shine: 1 });
      W(G3.disc(), '#8a2a1a', { p: [at[0], at[1], at[2] - 0.016], s: [0.25, 0.25, 0.5], r: [0.12, 0, 0.2] });
      W(ball(10), GOLD3, { p: [at[0], at[1] - 0.004, at[2] - 0.04], s: [0.075, 0.075, 0.045], shine: 1 });
      W(G3.gem(), '#ffb040', { p: [at[0], at[1] - 0.006, at[2] - 0.08], s: [0.026, 0.034, 0.02], mat: 'glow' });
    }
  },
  ninja: {
    schlicht: true,
    helm(H) {
      // Fuchsohren: dunkler Rücken, innen helles Fell mit einem Hauch Jade
      for (const sx of [-1, 1]) {
        const O = ksRahmen3(H, [sx * 0.6, 0.86, -0.12], [sx * 0.34, 1, -0.08], [sx * 0.28, 0, 1], 0.86);
        O(ksOhrGeo3(false), '#3a4a44', { top: '#1e2a26', topK: 0.4 });
        O(ksOhrGeo3(true), '#efe8da', { shade: 0.35 });
        O(G3.feather(), '#8fe0bc', { p: [0, 0.02, 0.01], s: [0.8, 0.6, 0.6], r: [-0.1, 0, 0] });
      }
      // Fuchsmaske aus weißem Lack, schräg an die Seite der Stirn geschoben
      const M = sub3(H, [0.66, 0.74, 0.72], [-0.55, 0.72, -0.28, 'YXZ'], 0.92);
      M(ball(12), '#f4f0e6', { p: [0, 0, 0], s: [0.36, 0.38, 0.14], shade: 0.2, shine: 0.4 });
      M(ball(8), '#f4f0e6', { p: [0, -0.17, 0.1], s: [0.17, 0.15, 0.16], shine: 0.4 });
      M(horn3(1, 0.5, 8), '#f4f0e6', { p: [0, -0.18, 0.16], r: [Math.PI / 2 + 0.25, 0, 0], s: [0.26, 0.26, 0.2], shine: 0.4 });
      M(ball(6), '#1e1a1c', { p: [0, -0.23, 0.4], s: [0.05, 0.04, 0.04] });
      for (const sx of [-1, 1]) {
        flatCone3(M, [sx * 0.2, 0.24, -0.01], [sx * 0.3, 1, 0], 0.36, 0.42, 0.4, '#f4f0e6', { shine: 0.4 });
        flatCone3(M, [sx * 0.2, 0.26, 0.035], [sx * 0.3, 1, 0], 0.24, 0.24, 0.4, '#c8322e');
        M(roundBox(0.15, 0.05, 0.03, 0.015), '#1e1a1c', { p: [sx * 0.155, 0.05, 0.12], r: [0, sx * 0.45, sx * 0.42] });
        M(roundBox(0.17, 0.022, 0.03, 0.01), '#c8322e', { p: [sx * 0.165, 0.105, 0.115], r: [0, sx * 0.45, sx * 0.45] });
        for (let k = 0; k < 2; k++) M(roundBox(0.13, 0.02, 0.02, 0.008), '#c8322e', { p: [sx * 0.25, -0.1 - k * 0.055, 0.075 - k * 0.01], r: [0, sx * 0.8, -sx * (0.1 + k * 0.25)] });
      }
      M(G3.gem(), '#7ad8b0', { p: [0, 0.2, 0.125], s: [0.035, 0.065, 0.025], mat: 'glow' });
    },
    schulter(S, sx) {
      // Lamellen aus dunklem Lack mit grünen Säumen, darunter ein Kunai (seit 17.00 nach außen hin abfallend)
      for (let k = 0; k < 3; k++) S(roundBox(0.15, 0.035, 0.18, 0.015), k % 2 ? '#2e4a42' : '#22342e', { p: [sx * (-0.02 + k * 0.045), 0.095 - k * 0.04, 0], r: [0, 0, -sx * (0.3 + k * 0.28)], top: '#7ad8b0', topK: 0.25, shine: 0.6 });
      coneAlong(S, G3.gem(), [sx * 0.1, -0.03, 0.06], [sx * 0.2, -1, 0.1], 0.13, 0.03, '#c8e8dc', { shine: 1 });
    },
    brust(W, g) {
      // zwei gekreuzte Gurte mit Jadescheibe
      const y = g.chestY + 0.03;
      const z = torsoAt3(g, y)[1] + 0.014;
      for (const sx of [-1, 1]) W(roundBox(0.022, 0.3, 0.012, 0.006), '#2e2a26', { p: [0, y, z], r: [0, 0, sx * 0.62] });
      W(G3.disc(), '#7ad8b0', { p: [0, y, z + 0.01], s: [0.034, 0.034, 0.3], mat: 'glow' });
      W(G3.disc(), '#22342e', { p: [0, y, z + 0.006], s: [0.046, 0.046, 0.25] });
    },
    ruecken(W, g) {
      // zwei gekreuzte Klingen auf dem Rücken, Griffe über den Schultern
      for (const sx of [-1, 1]) {
        const a = [sx * 0.27, g.shY + 0.22, -0.27];
        const b = [-sx * 0.24, g.shY - 0.4, -0.26];
        const m = [a[0] + (b[0] - a[0]) * 0.25, a[1] + (b[1] - a[1]) * 0.25, a[2] + (b[2] - a[2]) * 0.25];
        limbBetween(W, a, m, 0.018, 0.018, '#2e2a26', { seg: 5 });
        limbBetween(W, m, b, 0.014, 0.004, '#d8e8e4', { seg: 4, shine: 1 });
        W(G3.disc(), '#7ad8b0', { p: m, s: [0.035, 0.035, 0.4], r: [Math.PI / 2, 0, sx * 0.55], shine: 1 });
      }
    }
  },
  schamane: {
    schlicht: true,
    helm(H, K) {
      // Krone aus fünf Jakobsmuscheln mit Perlen dazwischen, seitlich wachsen Korallen wie ein Geweih
      for (let k = 0; k < 5; k++) {
        const a = (k - 2) * 0.5;
        const [x, y, z] = K.pt(a, 0.07, 0.04);
        ksMuschel3(ksRahmen3(H, [x, y, z], [Math.sin(a) * 0.32, 1, Math.cos(a) * 0.32], [Math.sin(a), 0, Math.cos(a)], k === 2 ? 0.62 : k % 2 ? 0.46 : 0.4), k % 2 ? '#f6e6dc' : '#ffcdb8', '#ffffff');
        const b = a + 0.25;
        if (k < 4) H(sphere3(0.085, 8, 6), '#f4f8ff', { p: K.pt(b, 0.07, 0.09), shine: 1 });
      }
      for (const sx of [-1, 1]) {
        const c = '#ff8a7a';
        limbBetween(H, [sx * 0.62, 0.62, -0.1], [sx * 0.95, 1.2, -0.2], 0.07, 0.05, c, { seg: 5 });
        limbBetween(H, [sx * 0.95, 1.2, -0.2], [sx * 1.0, 1.6, -0.35], 0.05, 0.025, c, { seg: 5 });
        limbBetween(H, [sx * 0.85, 1.05, -0.17], [sx * 1.25, 1.35, -0.1], 0.04, 0.02, c, { seg: 5 });
        H(sphere3(0.06, 6, 4), '#3ab8e0', { p: [sx * 1.0, 1.6, -0.35], mat: 'glow' });
      }
    },
    schulter(S, sx) {
      // große Jakobsmuschel liegt über der Schulter: das Schloss am Hals, der gerippte Rand nach außen; daran eine Perle
      // (vorher stand sie neben dem Gesicht wie ein Ohr)
      ksMuschel3(ksRahmen3(S, [-sx * 0.05, 0.06, 0], [sx, -0.62, 0], [sx * 0.62, 1, 0], 0.21), '#ffcdb8', '#fff4ee');
      S(sphere3(0.028, 8, 6), '#bfeeff', { p: [-sx * 0.03, 0.085, 0.0], mat: 'glow' });
    },
    brust(W, g) {
      // Anhänger aus Perlen und einer Muschel
      for (let k = -3; k <= 3; k++) {
        const y = g.chestY + 0.1 - (1 - (k * k) / 9) * 0.09;
        const [rx, rz] = torsoAt3(g, y);
        const a = k * 0.25;
        W(sphere3(0.011, 6, 4), '#f4f8ff', { p: [Math.sin(a) * (rx + 0.012), y, Math.cos(a) * (rz + 0.012)], shine: 1 });
      }
      const y = g.chestY + 0.0;
      const z = torsoAt3(g, y)[1] + 0.02;
      ksMuschel3(ksRahmen3(W, [0, y + 0.02, z + 0.004], [0, -1, 0], [0, 0, 1], 0.075), '#ffcdb8', '#fff4ee');
      W(sphere3(0.014, 8, 6), '#3ab8e0', { p: [0, y + 0.022, z + 0.014], mat: 'glow' });
    },
    ruecken(W, g) {
      // gewundenes Muschelhorn quer über dem Rücken, dazu Tang von den Schultern
      curvedHorn3(W, [[-0.22, g.shY - 0.28, -0.24], [-0.05, g.shY - 0.12, -0.27], [0.1, g.shY + 0.03, -0.27], [0.2, g.shY + 0.16, -0.25], [0.24, g.shY + 0.26, -0.22]], 0.075, '#f2e4d4', { shine: 0.7 });
      W(sphere3(0.05, 8, 6), '#3ab8e0', { p: [-0.23, g.shY - 0.29, -0.24], mat: 'glow' });
      for (const sx of [-1, 0, 1]) {
        const x = sx * 0.12;
        limbBetween(W, [x, g.shY + 0.02, -0.21], [x + 0.03, g.shY - 0.25, -0.24], 0.016, 0.012, '#2e8a6a', { seg: 4 });
        limbBetween(W, [x + 0.03, g.shY - 0.25, -0.24], [x - 0.02, g.shY - 0.5, -0.25], 0.012, 0.004, '#3aa07a', { seg: 4 });
      }
    }
  },
  nekromant: {
    schlicht: true,
    helm(H) {
      // Krone als eiserner Laternenkäfig hoch über dem Kopf, darin schwebt ein Geisterlicht
      const iron = '#3a3e3a';
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * Math.PI * 2;
        limbBetween(H, [Math.sin(a) * 0.62, 1.1, Math.cos(a) * 0.62], [Math.sin(a) * 0.52, 1.8, Math.cos(a) * 0.52], 0.045, 0.035, iron, { seg: 4, shine: 0.6 });
        limbBetween(H, [Math.sin(a) * 0.52, 1.8, Math.cos(a) * 0.52], [0, 2.25, 0], 0.035, 0.028, iron, { seg: 4, shine: 0.6 });
      }
      H(G3.spike(), iron, { p: [0, 2.22, 0], s: [0.1, 0.4, 0.1], shine: 0.6 });
      H(sphere3(0.3, 10, 8), '#f0ffd8', { p: [0, 1.6, 0], mat: 'glow' });
      H(sphere3(0.42, 10, 8), '#9ad8c0', { p: [0, 1.6, 0], mat: 'glow', s: [1, 1.1, 1] });
      for (const sx of [-1, 1]) H(roundBox(0.1, 0.5, 0.04, 0.02), '#24302a', { p: [sx * 0.6, 0.35, -0.72], r: [0.4, sx * 0.5, 0] });
    },
    schulter(S, sx) {
      // kleine Laterne an einer Kette
      ksLaterne3(S, [sx * 0.06, 0.08, 0.03], 0.09);
    },
    brust(W, g) {
      // schwere Kette quer über die Brust mit einem Schloss
      for (let k = 0; k < 7; k++) {
        const t = k / 6;
        const x = -0.1 + t * 0.2;
        const y = g.chestY + 0.11 - t * 0.14;
        const z = torsoAt3(g, y)[1] + 0.012;
        W(torus3(0.016, 0.005, Math.PI * 2, 3, 8), '#5a5e5a', { p: [x, y, z], r: [0, k % 2 ? Math.PI / 2 : 0, 0.8], shine: 0.7 });
      }
      const y = g.chestY + 0.0;
      const z = torsoAt3(g, y)[1] + 0.02;
      W(roundBox(0.045, 0.04, 0.016, 0.01), '#3a3e3a', { p: [0.0, y, z], shine: 0.7 });
      W(sphere3(0.01, 6, 4), '#c8ffe0', { p: [0, y, z + 0.01], mat: 'glow' });
    },
    ruecken(W, g) {
      // Laternenstab am Rücken, oben ein Haken über die Schulter, daran hängt die Geisterlaterne; zerschlissene Bahnen
      curvedHorn3(W, [[0.16, g.shY - 0.36, -0.27], [0.18, g.shY + 0.15, -0.29], [0.2, g.shY + 0.6, -0.26], [0.26, g.shY + 0.78, -0.16], [0.3, g.shY + 0.78, -0.04]], 0.03, '#2a2622', { shine: 0.4 });
      const L = [0.3, g.shY + 0.6, -0.04];
      W(roundBox(0.008, 0.08, 0.008, 0.004), '#3a3e3a', { p: [L[0], L[1] + 0.14, L[2]] });
      ksLaterne3(W, L, 0.15);
      for (let k = -2; k <= 2; k++) W(roundBox(0.05, 0.3 - Math.abs(k) * 0.05, 0.008, 0.004), k % 2 ? '#24302a' : '#1a221e', { p: [k * 0.055, g.shY - 0.16, -0.25], r: [0.08, 0, k * 0.06] });
    }
  },
  magier: {
    helm(H) {
      // Krone aus goldenen Blättern über der Stirn, in der Mitte ein Sonnenstein
      for (let k = 0; k < 7; k++) {
        const a = (k - 3) * 0.26;
        H(G3.feather(), k % 2 ? '#f6d27a' : GOLD3, { p: [Math.sin(a) * 0.86, 0.66, Math.cos(a) * 0.86], r: [-0.25, a, -a * 0.6], s: 0.95 - Math.abs(k - 3) * 0.13, top: '#fff2c0', topK: 0.5, shine: 1 });
      }
      H(G3.gem(), '#ff9a2a', { p: [0, 0.82, 0.98], s: [0.14, 0.2, 0.09], mat: 'glow' });
      H(G3.gem(), '#fff2c0', { p: [0, 0.82, 1.03], s: [0.06, 0.09, 0.05], mat: 'glow' });
    },
    schulter(S, sx) {
      // fünf goldene Blätter fächern sich vom Hals über die Schulter, am Ansatz ein Bernstein
      for (let k = -2; k <= 2; k++) {
        const L = ksRahmen3(S, [-sx * 0.05, 0.07 - Math.abs(k) * 0.006, k * 0.022], [sx, -0.16 - Math.abs(k) * 0.08, k * 0.42], [sx * 0.3, 1, 0]);
        L(G3.feather(), k % 2 ? '#f6d27a' : GOLD3, { s: [0.34, 0.24 - Math.abs(k) * 0.02, 0.3], r: [-0.12, 0, 0], shine: 1, top: '#fff2c0', topK: 0.4 });
      }
      S(G3.gem(), '#ff9a2a', { p: [-sx * 0.045, 0.095, 0], s: [0.026, 0.034, 0.026], mat: 'glow' });
    },
    brust(W, g) {
      // breiter Halskragen aus Goldplättchen mit Steinen (seit 17.00 auf dem Schultercape, vorher lag er darunter)
      for (let k = -6; k <= 6; k++) {
        const a = k * 0.19;
        const y = g.chestY + 0.045 - (1 - (k * k) / 36) * 0.05;
        W(roundBox(0.046, 0.062, 0.01, 0.01), k % 2 ? '#f6d27a' : GOLD3, { p: ksAufBrust3(g, a, y, 0.012), r: [g.capelet ? -0.45 : 0, a, 0], order: 'YXZ', shine: 1 });
        if (k % 2 === 0) W(G3.gem(), k % 4 ? '#3ab8e0' : '#ff9a2a', { p: ksAufBrust3(g, a, y - 0.012, 0.022), s: [0.013, 0.019, 0.01], mat: 'glow' });
      }
    },
    ruecken(W, g) {
      // Lichtprismen wachsen aus dem oberen Rücken, verschieden hoch, wie gebündeltes Mittagslicht
      const P = [[-0.2, 0.26, 0.42], [-0.1, 0.4, 0.62], [0, 0.48, 0.76], [0.1, 0.38, 0.58], [0.2, 0.24, 0.4]];
      for (const [x, dy, len] of P) {
        coneAlong(W, G3.gem(), [x, g.shY + dy - len * 0.35, -0.3], [x * 0.7, 1, -0.2], len * 0.55, 0.065, '#ffe9a8', { mat: 'glow' });
        coneAlong(W, G3.gem(), [x, g.shY + dy - len * 0.35, -0.32], [x * 0.7, 1, -0.2], len * 0.35, 0.03, '#ffffff', { mat: 'glow' });
      }
      W(G3.gem(), '#ff9a2a', { p: [0, g.shY + 0.02, -0.27], s: [0.04, 0.05, 0.03], mat: 'glow' });
    }
  }
};

if (typeof playerConfig3 === 'function') {
  const _ksConfig = playerConfig3;
  // eslint-disable-next-line no-global-assign
  playerConfig3 = function (p) {
    const c = _ksConfig(p);
    if (!p || !c || !KLASSEN_SETS[p.classId]) return c;
    const eq = p.equipment || {};
    // je Platz das Aussehen der Reihe, zu der das angelegte Teil gehört (beide Reihen lassen sich mischen)
    const look = (sl) => {
      const set = eq[sl] && eq[sl].set;
      if (!set) return null;
      if (set === KLASSEN_SETS[p.classId].id) return KS_LOOK[p.classId];
      if (KLASSEN_SETS2[p.classId] && set === KLASSEN_SETS2[p.classId].id) return KS_LOOK2[p.classId] || null;
      return null;
    };
    // Kopfschmuck nur, wenn der Helm zu sehen ist (seit 17.00; bei „Helm: Versteckt“ saßen Hörner und Kronen auf dem Haar)
    const teil = { helm: p.look && p.look.helm === 0 ? null : look('helm'), schultern: look('schultern'), ruestung: look('ruestung'), umhang: look('umhang') };
    if (!teil.helm && !teil.schultern && !teil.ruestung && !teil.umhang) return c;
    if (teil.helm) {
      const hg = c.headgear;
      c.headgear = (A, hb, hc, hr, spin, hk) => {
        if (hg) {
          HELM_SCHLICHT3 = !!teil.helm.schlicht;
          try { hg(A, hb, hc, hr, spin, hk); } finally { HELM_SCHLICHT3 = false; }
        }
        teil.helm.helm(headFrame3(A, hb, hc, hr), kopfreifMass3(hk || 'm'));
      };
    }
    const gear = c.gear;
    c.gear = (A, g) => {
      if (gear) gear(A, g);
      if (g.belly) return;
      const W = frame3(A, BH.chest, [0, 0, 0]);
      if (teil.ruestung) teil.ruestung.brust(W, g);
      if (teil.umhang) teil.umhang.ruecken(W, g);
      if (teil.schultern) for (const [sx, ab] of [[1, BH.armL], [-1, BH.armR]]) teil.schultern.schulter(frame3(A, ab, [sx * (g.shX + 0.045), g.shY + 0.075, 0]), sx);
    };
    return c;
  };
}
