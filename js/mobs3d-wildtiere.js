'use strict';
// Wildtiere: Raubkatzen, Bären, Keiler, Hirsche, Steinböcke und Mammuts (seit 16.89) auf dem Tierskelett aus
// js/mobs3d-tiere.js – eigene Bauarten, Felle, Zeichnungen, Geweihe, Hauer und Rüssel, eigene Angriffe und Ruhegesten.
// Beschreibung: docs/mobs-koerper.md

// --- Bauarten -----------------------------------------------------------------------------------------------------
const TIE_RELK3 = [
  [0.66, 0.17, 0.5, 0.29, 0.05, 0.011], [0.46, 0.27, 0.36, 0.2, 0.045, 0.01], [0.62, 0.09, 0.4, 0.14, 0.026, -0.008], [0.3, 0.225, 0.2, 0.24, 0.03, 0.006],
  [0.6, -0.38, 0.42, -0.33, 0.075, 0.014], [0.62, -0.26, 0.42, -0.2, 0.03, -0.009], [0.33, -0.3, 0.25, -0.4, 0.03, 0.006]
];
const TIE_RELB3 = [
  [0.82, 0.16, 0.6, 0.3, 0.07, 0.013], [0.55, 0.28, 0.42, 0.2, 0.06, 0.01], [0.72, 0.06, 0.45, 0.11, 0.035, -0.008], [0.34, 0.225, 0.2, 0.24, 0.045, 0.006], [0.68, -0.34, 0.46, -0.28, 0.09, 0.013], [0.7, -0.2, 0.48, -0.14, 0.04, -0.008]
];
const TIE_RELH3 = [[0.92, 0.18, 0.74, 0.31, 0.05, 0.01], [0.72, 0.28, 0.6, 0.22, 0.04, 0.008], [0.86, 0.08, 0.68, 0.14, 0.028, -0.007], [0.88, -0.36, 0.68, -0.3, 0.075, 0.012], [0.88, -0.22, 0.7, -0.17, 0.03, -0.008]];
const TIE_GANGK3 = [[0.75, 0.25, 0, 0.5], [0.5, 0, 0, 0.5], [0.5, 0.4, 0, 0.92]], TIE_GANGB3 = [[0.75, 0.25, 0, 0.5], [0.75, 0.25, 0, 0.5], [0.55, 0.4, 0, 0.86]];
// Lange, geschwungene Katzenrute: hängt hinter den Keulen, die Spitze hebt sich
const TIE_RUTEK3 = [[0.597, -0.575], [0.505, -0.69], [0.375, -0.775], [0.245, -0.86], [0.165, -0.975], [0.155, -1.105], [0.215, -1.215]];
const TIE_KATZF3 = {
  netz: 'raubkatze', wirbel: 0.24, bein: 0.77, sitzH: 0.215, jagd: 1.9, trab: 1.35, schritt: 1.12, gang: TIE_GANGK3, hub: 0.85, blatt: 1.35, blattH: 1.9, falt: 0.9, halsGang: [0.12, 0.18, 0.2], hechel: 0.35, ruteZug: TIE_RUTEK3, ruteD: 0.12, ruteW: 1.5, liegt: 0.135, kopfB: 0.075,
  waag: [-0.5, -0.35, 0.1, 0.45, 0.6], ruteT: 0.35, kampf: { ducken: 0.055, vorn: 0.035, hals: 0.2, kopf: -0.06, kiefer: 0.14, ohr: -0.55, rute: 0.3, buckel: 0.04 }
};
const TIE_BAERF3 = {
  masse: 2, bein: 0.92, sitzH: 0.17, sohle: 1, aussen: 0.05, wiegen: 1.9, jagd: 1.35, trab: 0.85, schritt: 0.8, gang: TIE_GANGB3, hub: 0.9, wirbel: 0.13, blattH: 1.3, halsGang: [0.1, 0.14, 0.16], hechel: 0.5, ruteW: 0.3, liegt: 0.19, kopfB: 0.11,
  kampf: { ducken: 0.01, vorn: 0.03, hals: 0.2, kopf: 0, kiefer: 0.16, ohr: -0.4, rute: 0, buckel: 0.03 }
};
const TIE_HUFF3 = { hechel: 0, ruteW: 0.6, falt: 1.15, kopfB: 0.075 };
Object.assign(TIE_FORM3, {
  // Luchs: hohe Hinterläufe, große Pfoten, Backenbart, Pinselohren, Stummelrute
  luchs: Object.assign({}, TIE_KATZF3, {
    masse: 0, stummel: 0.25, ruteZug: null, ruteW: 0.7, o: {
      vor: 'raubkatzen', k: 2, leib: [[-0.55, 1.06, 1.03], [-0.25, 0.98, 0.98], [0.02, 1.02, 1], [0.25, 1.08, 1.02], [0.42, 1.06, 1]], hals: [1.1, 1.08], kopf: 1.14, ohr: 1.16, ohrSpitz: 0.9,
      rute: 1.35, beinV: [1.06, 1.16, 1.2, 1.42], beinH: [1.14, 1.12, 1.16, 1.36], stand: 0.004, relief: TIE_RELK3.map((e) => [e[0], e[1], e[2], e[3], e[4], e[5] * 0.7])
    }
  }),
  // Panther: gestreckt und muskulös, runder Schädel, lange Rute
  panther: Object.assign({}, TIE_KATZF3, {
    masse: 1, o: {
      vor: 'raubkatzen', k: 2, leib: [[-0.55, 1.05, 1], [-0.25, 0.96, 0.94], [0.02, 1.04, 1.01], [0.25, 1.17, 1.05], [0.42, 1.1, 1]], buckel: [0.2, 0.16, 0.012], hals: [1.14, 1.08], kopf: 1.1, ohr: 0.92,
      rute: 1.12, beinV: [1.16, 1.2, 1.12, 1.24], beinH: [1.12, 1.08, 1.05, 1.2], stand: 0.006, relief: TIE_RELK3
    }
  }),
  // Schattenkatzen: schmal und langbeinig, große spitze Ohren
  pirscher: Object.assign({}, TIE_KATZF3, {
    masse: 1, o: {
      vor: 'raubkatzen', k: 2, leib: [[-0.55, 1, 0.97], [-0.25, 0.88, 0.9], [0.02, 0.99, 0.99], [0.25, 1.1, 1.04], [0.42, 1.03, 1]], buckel: [0.2, 0.16, 0.02], hals: [1.06, 1.04], kopf: 1.08, ohr: 1.2, ohrSpitz: 0.9,
      rute: 1.05, beinV: [1.1, 1.12, 1.04, 1.2], beinH: [1.08, 1.02, 1, 1.16], stand: 0.002, relief: TIE_RELK3.map((e) => [e[0], e[1], e[2], e[3], e[4], e[5] * 1.25])
    }
  }),
  loewe: Object.assign({}, TIE_KATZF3, {
    masse: 1, blattH: 1.5, ruteD: 0.3, o: {
      vor: 'raubkatzen', k: 2, leib: [[-0.55, 1.06, 1], [-0.25, 0.98, 0.95], [0.02, 1.08, 1.02], [0.25, 1.22, 1.06], [0.42, 1.14, 1]], buckel: [0.2, 0.17, 0.02], hals: [1.2, 1.12], kopf: 1.2, ohr: 0.92,
      rute: 0.86, beinV: [1.22, 1.28, 1.18, 1.32], beinH: [1.16, 1.12, 1.1, 1.26], stand: 0.008, relief: TIE_RELK3
    }
  }),
  baer: Object.assign({}, TIE_BAERF3, {
    netz: 'waldbaer', o: {
      k: 2, leib: [[-0.45, 1.1, 1.02], [-0.1, 1.12, 1.03], [0.15, 1.16, 1.05], [0.32, 1.16, 1.05], [0.5, 1.1, 1]], buckel: [0.16, 0.2, 0.05], hals: [1.16, 1.1], kopf: 1.12, ohr: 1.08, schnauze: 1.05,
      beinV: [1.14, 1.2, 1.16, 1.14], beinH: [1.1, 1.14, 1.16, 1.14], stand: 0.008, relief: TIE_RELB3
    }
  }),
  eisbaer: Object.assign({}, TIE_BAERF3, {
    netz: 'eisbaer', o: {
      k: 2, leib: [[-0.45, 1.1, 1.04], [-0.1, 1.1, 1.02], [0.15, 1.1, 1.02], [0.32, 1.1, 1.02], [0.5, 1.06, 1]], buckel: [0.16, 0.2, 0.02], hals: [1.12, 1.08], kopf: 1.1, ohr: 1.02, schnauze: 1.04,
      beinV: [1.16, 1.24, 1.22, 1.2], beinH: [1.12, 1.18, 1.2, 1.18], stand: 0.01, relief: TIE_RELB3.map((e) => [e[0], e[1], e[2], e[3], e[4], e[5] * 0.8])
    }
  }),
  keiler: Object.assign({}, TIE_HUFF3, {
    netz: 'eber', masse: 1, bein: 0.8, trab: 0.9, jagd: 1.9, schritt: 0.8, hub: 0.8, wirbel: 0.12, halsGang: [0.02, 0.06, 0.1], ruteForm: null, waag: [0.5, 0.8, 0.9, 0.5, 0], ruteT: 0.8, liegt: 0.155, kopfB: 0.09, kopfMit: 0.4,
    kampf: { ducken: 0.015, vorn: 0.045, hals: 0.26, kopf: 0.06, kiefer: 0.06, ohr: -0.35, rute: 0.9, buckel: 0.03 }, o: {
      k: 2, leib: [[-0.5, 1.02, 0.98], [-0.2, 1.02, 0.98], [0.05, 1.12, 1.03], [0.28, 1.18, 1.05], [0.42, 1.12, 1]], buckel: [0.18, 0.18, 0.03], hals: [1.12, 1.06], kopf: 1.08, ohr: 1.02, ohrSpitz: 0.7, schnauze: 1.02,
      rute: 0.9, beinV: [1.12, 1.12, 1.08, 1.08], beinH: [1.1, 1.08, 1.05, 1.06], stand: 0.004, relief: [[0.72, 0.17, 0.54, 0.29, 0.06, 0.011], [0.5, 0.27, 0.38, 0.21, 0.045, 0.008], [0.64, 0.07, 0.44, 0.12, 0.03, -0.007], [0.62, -0.33, 0.44, -0.28, 0.075, 0.012], [0.64, -0.2, 0.46, -0.15, 0.03, -0.008]]
    }
  }),
  hirsch: Object.assign({}, TIE_HUFF3, {
    netz: 'rothirsch', hufZu: [0.048, 0.04], wedel: [[0.9, -0.55], [0.884, -0.584], [0.85, -0.6], [0.812, -0.604], [0.775, -0.6]], masse: 1, bein: 1.2, trab: 0.95, jagd: 1.45, schritt: 1, hub: 1.35, wirbel: 0.14, halsGang: [0.02, 0.06, 0.22], waag: [0.4, 0.5, 0.5, 0.4, 0.3], ruteT: 1, liegt: 0.15, kopfB: 0.07, kopfMit: 0.6,
    kampf: { ducken: 0.005, vorn: 0.02, hals: 0.3, kopf: 0.2, kiefer: 0.03, ohr: -0.35, rute: 0.6, buckel: 0 }, o: {
      k: 1.5, leib: [[-0.5, 1.02, 1], [-0.2, 0.98, 0.98], [0.05, 1.02, 1.01], [0.3, 1.08, 1.03], [0.42, 1.06, 1]], buckel: [0.2, 0.16, 0.012], hals: [1.16, 1.06], kopf: 1.06, ohr: 1.05, ohrSpitz: 0.6, schnauze: 1,
      rute: 1.2, beinV: [1.08, 1.1, 1.06, 1.04], beinH: [1.1, 1.06, 1.04, 1.04], relief: TIE_RELH3
    }
  }),
  bock: Object.assign({}, TIE_HUFF3, {
    netz: 'alpenbock', wedel: [[0.782, -0.468], [0.784, -0.506], [0.766, -0.534], [0.734, -0.546], [0.7, -0.546]], masse: 1, bein: 0.98, trab: 1, jagd: 1.8, schritt: 0.9, hub: 1.1, wirbel: 0.14, halsGang: [0.02, 0.06, 0.16], waag: [0.5, 0.6, 0.6, 0.4, 0.3], ruteT: 1, liegt: 0.17, kopfB: 0.08, kopfMit: 0.6,
    kampf: { ducken: 0.02, vorn: 0.02, hals: 0.24, kopf: 0.26, kiefer: 0.03, ohr: -0.4, rute: 0.9, buckel: 0.03 }, o: {
      k: 1.7, leib: [[-0.42, 1.06, 1], [-0.1, 1.06, 1], [0.1, 1.12, 1.03], [0.3, 1.2, 1.05], [0.42, 1.12, 1]], buckel: [0.22, 0.17, 0.018], hals: [1.2, 1.1], kopf: 1.1, ohr: 1.05,
      beinV: [1.18, 1.2, 1.18, 1.14], beinH: [1.14, 1.14, 1.16, 1.14], stand: 0.006, relief: [[0.78, 0.18, 0.62, 0.3, 0.05, 0.011], [0.57, 0.27, 0.46, 0.2, 0.045, 0.009], [0.72, 0.08, 0.52, 0.14, 0.028, -0.008], [0.72, -0.3, 0.54, -0.25, 0.07, 0.012], [0.74, -0.18, 0.54, -0.14, 0.03, -0.008]]
    }
  }),
  mammut: Object.assign({}, TIE_HUFF3, {
    netz: 'wollmammut', masse: 3, bein: 1.2, nieGalopp: 1, trab: 0.62, schritt: 0.78, gang: [TIE_GANGB3[0], TIE_GANGB3[0], TIE_GANGB3[0]], hub: 0.75, wiegen: 0.9, wucht: 0.8, waag: [-0.45, -0.3, -0.2, -0.3, -0.5], ruteT: 0.3, wirbel: 0, blattH: 0.5, blatt: 0.6, falt: 0.26, ferse: 0.5, halsGang: [0.02, 0.05, 0.05], ruteW: 0.9, liegt: 0.24, kopfB: 0.2, kopfMit: 0,
    kampf: { ducken: 0, vorn: 0.01, hals: 0.06, kopf: 0.02, kiefer: 0.05, ohr: -0.3, rute: 0.4, buckel: 0, rk: 0.3 }, o: {
      k: 1.66, leib: [[-0.5, 1.03, 1], [0, 1.06, 1.01], [0.3, 1.08, 1.02]], hals: [1.06, 1.03], kopf: 1.04, ohr: 1.12, beinV: [1.06, 1.08, 1.08, 1.08], beinH: [1.05, 1.07, 1.08, 1.08], stand: 0.004,
      nr: { 8: 23, 9: 24, 21: 25, 22: 26 }, teile: { 8: 'U', 9: 'U', 21: 'U', 22: 'U' }
    }
  })
});

// --- Fell ---------------------------------------------------------------------------------------------------------
const tieRunter3 = (hinten = 0.15) => (t, x, y, z, d) => d.set(x < 0 ? -0.05 : 0.05, -1, -hinten);
// Katzen: kurz und glatt, Backenbart, helle Brust, dichtere Rute. o: kurz, brust, backen, rute, quaste, tupfen (Abstand)
function tieKatzLagen3(o) {
  const L = [
    // 0 Rumpf, Schultern und Keulen
    { dicht: 0.058, breit: 0.018, heb: 0.05, eng: 1, lang: (t, x, y, z, nx, ny) => ((t === 'R' || t === 'A' || t === 'H' || (t === 'N' && ny > -0.3)) && ny > -0.75 && y > 0.3 ? 0.062 * o.kurz : 0) },
    // 1 Kehle und Brust
    { dicht: 0.042, breit: 0.014, heb: 0.2, lang: (t, x, y, z, nx, ny, nz) => ((t === 'N' || t === 'R') && z > 0.2 && (ny < 0.1 || nz > 0.5) && y < 0.64 ? 0.085 * o.brust : 0) }
  ];
  // 2 Backenbart
  L.push({ dicht: 0.024, breit: 0.0105, heb: 0.3, lang: (t, x, y, z, nx) => (o.backen && t === 'K' && z < 0.585 && z > 0.42 && Math.abs(nx) > 0.35 && y < 0.71 ? 0.058 * o.backen : 0), strich: (t, x, y, z, d) => d.set(x < 0 ? -0.5 : 0.5, -0.75, -0.65) });
  // 3 Rute, 4 Quaste
  L.push({ dicht: 0.034, breit: 0.0135, heb: 0.14, lang: (t, x, y, z) => (t === 'S' ? 0.066 * o.rute : 0) });
  L.push({ dicht: 0.024, breit: 0.0115, heb: 0.3, lang: (t, x, y, z) => (o.quaste && t === 'S' && z < -1.07 ? 0.085 * o.quaste : 0) });
  // 5 Bauch und Fahnen
  L.push({ dicht: 0.045, breit: 0.014, heb: 0.26, nah: 1, lang: (t, x, y, z, nx, ny, nz) => (t === 'R' && ny < -0.3 && z < 0.25 ? 0.06 : nz < -0.35 && t === 'H' && y > 0.4 ? 0.04 : 0) });
  // 6 Zeichnung: kleine dunkle Büschel als Tupfen
  if (o.tupfen) L.push({ dicht: o.tupfen, fernD: 1.15, fernB: 1.2, breit: 0.0135, heb: 0.07, eng: 1, lang: (t, x, y, z, nx, ny) => ((t === 'R' && ny > -0.4) || t === 'A' || t === 'H' || ((t === 'a' || t === 'h') && y > 0.14) || (t === 'N' && ny > 0.2) || t === 'S' ? (t === 'a' || t === 'h' || t === 'S' ? 0.03 : 0.043) : 0) });
  else L.push({ dicht: 1, breit: 0.01, heb: 0, lang: () => 0 });
  // 7 Stirn, Wangen und Nacken
  L.push({ dicht: 0.036, breit: 0.0115, heb: 0.1, eng: 1, nah: 1, lang: (t, x, y, z, nx, ny) => ((t === 'K' && z < 0.56 && ny > -0.3) || (t === 'N' && ny > -0.3) ? 0.04 * o.kurz : (t === 'a' || t === 'h') && y > 0.12 ? 0.042 * o.kurz : 0) });
  return L;
}
// Bären: langes, zottiges Fell, am Buckel aufgestellt. o: lang, buckel, beine
const tieBaerLagen3 = (o) => [
  { dicht: 0.066, breit: 0.024, heb: 0.13, eng: 1, lang: (t, x, y, z, nx, ny) => ((t === 'R' || (t === 'N' && ny > -0.4)) && ny > -0.72 ? 0.105 * o.lang : 0) },
  // 1 Buckel, Nacken und Hals
  { dicht: 0.047, breit: 0.018, heb: 0.32, lang: (t, x, y, z, nx, ny) => ((t === 'R' || t === 'N') && z > 0 && ny > -0.35 ? 0.13 * o.buckel * hautStufe3(-0.02, 0.14, z) : 0) },
  // 2 Backen und Kehle
  { dicht: 0.036, breit: 0.0145, heb: 0.28, lang: (t, x, y, z, nx, ny) => ((t === 'K' && z < o.gesicht && (Math.abs(nx) > 0.35 || ny < -0.2)) || (t === 'N' && ny < -0.2) ? 0.075 : 0), strich: (t, x, y, z, d) => d.set(x < 0 ? -0.35 : 0.35, -0.8, -0.7) },
  // 3 Läufe
  { dicht: 0.052, breit: 0.019, heb: 0.16, lang: (t, x, y) => (t === 'A' || t === 'H' ? 0.095 * o.beine : (t === 'a' || t === 'h') && y > 0.1 ? 0.07 * o.beine : 0) },
  // 4 Bauch
  { dicht: 0.05, breit: 0.02, heb: 0.3, nah: 1, lang: (t, x, y, z, nx, ny) => (t === 'R' && ny < -0.1 && y < 0.52 ? 0.11 * o.lang : 0), strich: tieRunter3(0.6) },
  // 5 Schwanz
  { dicht: 0.03, breit: 0.015, heb: 0.3, lang: (t) => (t === 'S' ? 0.08 : 0) }
];
// Keiler: grobe, steife Borsten, Kamm vom Genick bis zur Lende. o: kamm, lang
const tieKeilerLagen3 = (o) => [
  { dicht: 0.047, breit: 0.0125, heb: 0.17, eng: 1, lang: (t, x, y, z, nx, ny) => ((t === 'R' || (t === 'N' && ny > -0.4) || ((t === 'A' || t === 'H') && y > 0.42)) && ny > -0.75 ? (0.08 + 0.035 * hautStufe3(0, 0.2, z)) * o.lang : 0) },
  // 1 Kamm
  { dicht: 0.022, breit: 0.0105, heb: 0.62, fernB: 1.6, quer: 1, lang: (t, x, y, z, nx, ny) => ((t === 'R' || t === 'N' || (t === 'K' && z < 0.52)) && Math.abs(x) < 0.03 && ny > 0.35 && z > -0.34 ? (t === 'K' ? 0.45 : 1) * 0.135 * o.kamm * (0.45 + 0.55 * Math.exp(-(((z - 0.2) / 0.24) ** 2))) : 0) },
  // 2 Backen
  { dicht: 0.028, breit: 0.0105, heb: 0.24, lang: (t, x, y, z, nx) => (t === 'K' && z < 0.6 && Math.abs(nx) > 0.3 && y < 0.6 ? 0.062 : 0), strich: (t, x, y, z, d) => d.set(x < 0 ? -0.3 : 0.3, -0.6, -0.9) },
  // 3 Bauch und Läufe
  { dicht: 0.042, breit: 0.0125, heb: 0.24, nah: 1, lang: (t, x, y, z, nx, ny) => (t === 'R' && ny < -0.2 ? 0.07 : (t === 'A' || t === 'H') && y > 0.3 && y < 0.44 ? 0.05 : 0) },
  // 4 Schwanzquaste
  { dicht: 0.02, breit: 0.008, heb: 0.25, lang: (t, x, y) => (t === 'S' && y < 0.53 ? 0.075 : 0) }
];
// Hirsch und Steinbock: kurzes Sommerfell, Brunftmähne am Hals, heller Spiegel. o: kurz, maehne, bart
const tieHirschLagen3 = (o) => {
  const g = o.gr || 1;
  return [
    { dicht: 0.066 * g, breit: 0.0185 * g, heb: 0.05, eng: 1, lang: (t, x, y, z, nx, ny) => ((t === 'R' || t === 'A' || t === 'H') && ny > -0.75 && y > o.tief ? 0.066 * g * o.kurz : 0) },
    // 1 Mähne an Hals und Brust
    { dicht: 0.045 * g, breit: 0.0155 * g, heb: 0.22, lang: (t, x, y, z, nx, ny, nz) => (t === 'N' || (t === 'R' && z > 0.24 && (ny < 0.35 || nz > 0.4)) ? 0.15 * g * o.maehne * (0.55 + 0.75 * Math.max(0, -ny) + 0.35 * Math.max(0, nz)) : 0), strich: (t, x, y, z, d) => d.set(0, -1, -0.32) },
    // 2 Spiegel und Wedel
    { dicht: 0.03 * g, breit: 0.012 * g, heb: 0.2, lang: (t, x, y, z, nx, ny, nz) => (t === 'S' ? 0.07 * g : t === 'R' && nz < -0.62 ? 0.05 * g : 0), strich: tieRunter3(0.3) },
    // 3 Bauch und Hosen
    { dicht: 0.046 * g, breit: 0.015 * g, heb: 0.22, nah: 1, lang: (t, x, y, z, nx, ny, nz) => (t === 'R' && ny < -0.5 && z < 0.3 ? 0.05 * g : t === 'H' && nz < -0.4 ? 0.05 * g : 0) },
    // 4 Rückenstreif
    { dicht: 0.03 * g, breit: 0.011 * g, heb: 0.35, quer: 0.7, lang: (t, x, y, z, nx, ny) => (o.streif && (t === 'R' || t === 'N') && Math.abs(x) < 0.028 && ny > 0.4 ? 0.07 * g * o.streif : 0) }
  ];
};
// Mammut: lange Zotteln, die an Flanken, Bauch und Beinen herabhängen
const tieMammutLagen3 = () => [
  { dicht: 0.074, breit: 0.022, heb: 0.12, eng: 1, lang: (t, x, y, z, nx, ny) => ((t === 'R' || t === 'N') && ny > -0.6 ? 0.17 : 0), strich: (t, x, y, z, d) => d.set(x < 0 ? -0.1 : 0.1, -0.5 - 1.6 * Math.abs(x), -0.6) },
  // 1 Zottelrock an Flanken und Bauch
  { dicht: 0.047, breit: 0.0155, heb: 0.16, lang: (t, x, y, z, nx, ny) => (t === 'R' && y < 0.8 && ny < 0.35 ? 0.29 * (1 - 0.6 * hautStufe3(-0.4, -0.54, z)) : 0), strich: tieRunter3(0.12) },
  // 2 Kehle und Hals
  { dicht: 0.045, breit: 0.015, heb: 0.18, lang: (t, x, y, z, nx, ny) => ((t === 'N' && ny < 0.3) || (t === 'K' && y < 0.98 && z < 0.6 && Math.abs(x) > 0.06) || t === 'J' ? 0.21 : 0), strich: tieRunter3(0.2) },
  // 3 Schopf auf dem Schädel
  { dicht: 0.038, breit: 0.018, heb: 0.3, quer: 0.45, eng: 1, lang: (t, x, y, z, nx, ny) => (t === 'K' && y > 1.1 && ny > 0.1 ? 0.17 : 0), strich: (t, x, y, z, d) => d.set(x * 2.4, -0.9, z > 0.56 ? 0.8 : -0.7) },
  // 4 Beine
  { dicht: 0.052, breit: 0.0165, heb: 0.13, lang: (t, x, y) => ((t === 'A' || t === 'H' || t === 'a' || t === 'h') && y > 0.14 ? 0.155 : 0), strich: tieRunter3(0.08) },
  // 5 Rüssel oben, 6 Schwanz
  { dicht: 0.05, breit: 0.018, heb: 0.1, lang: (t, x, y, z, nx, ny, nz) => (t === 'U' && y > 0.42 && nz > -0.3 ? 0.075 : 0), strich: tieRunter3(0) },
  { dicht: 0.034, breit: 0.012, heb: 0.16, quer: 0.4, eng: 1, lang: (t, x, y) => (t === 'S' ? (y < 0.72 ? 0.14 : 0.09) : 0), strich: tieRunter3(0.1) },
  // 7 Stirn und Wangen
  { dicht: 0.06, breit: 0.02, heb: 0.1, eng: 1, nah: 1, lang: (t, x, y, z, nx, ny) => (t === 'K' && y > 0.86 && y < 1.14 ? 0.085 : 0), strich: (t, x, y, z, d) => d.set(x * 1.5, -1, -0.25) },
  // 8 Rücken, Kamm auf dem Buckel
  { dicht: 0.05, breit: 0.02, heb: 0.35, nah: 1, lang: (t, x, y, z, nx, ny) => ((t === 'R' || t === 'N') && ny > 0.72 && z > -0.1 ? 0.14 : 0) }
];

// --- Farben -------------------------------------------------------------------------------------------------------
const tieKatzFarben3 = (C) => {
  const belly = C.belly || lighter(C.fur, 0.2);
  return {
    fell: C.fur, ruecken: C.ruecken || darker(C.fur, 0.24), bauch: belly, schnauze: mixColor(C.fur, C.snout || belly, 0.25), hell: C.snout || lighter(belly, 0.12), backen: C.beard ? mixColor(C.fur, C.beard, 0.7) : mixColor(C.fur, belly, 0.6),
    ohr: C.tufts || darker(C.fur, 0.45), spitze: C.tailTip && !C.streifen ? C.tailTip : C.stub || darker(C.fur, 0.5), maul: '#6a2420', schwarz: C.nase || '#15100e'
  };
};
const tieBaerFarben3 = (C) => {
  const eis = C.form === 'eisbaer', h = tieHell3(C.fur), belly = C.belly || lighter(C.fur, 0.15);
  return {
    fell: C.fur, ruecken: C.back && h > 0.55 ? C.back : darker(C.fur, 0.16), bauch: mixColor(C.fur, belly, 0.55), schnauze: C.snout || lighter(C.fur, 0.18), dunkel: darker(C.fur, eis ? 0.08 : h < 0.15 ? 0.25 : 0.42),
    spitze: eis ? null : lighter(C.fur, h < 0.15 ? 0.16 : 0.24), ohr: darker(C.fur, eis ? 0.14 : 0.32), maul: '#5a2220', schwarz: '#141010', kiefer: mixColor(C.fur, C.snout || belly, 0.5)
  };
};
const tieKeilerFarben3 = (C) => {
  const belly = C.belly || lighter(C.fur, 0.15);
  return {
    fell: C.fur, ruecken: darker(C.fur, 0.22), kamm: C.bristle, bauch: mixColor(C.fur, belly, 0.6), dunkel: darker(C.fur, 0.55), backe: C.backe || mixColor(C.fur, '#b4aa98', 0.28), schnauze: darker(C.fur, 0.32), scheibe: C.snout,
    ohr: darker(C.fur, 0.35), maul: '#6a2624', schwarz: '#120c0a', kiefer: mixColor(C.fur, belly, 0.3)
  };
};
const tieHirschFarben3 = (C) => {
  const ibex = C.form === 'bock', belly = C.belly;
  return {
    fell: C.fur, ruecken: darker(C.fur, 0.24), maehne: C.mane, bauch: mixColor(C.fur, belly, 0.75), spiegel: ibex ? mixColor(C.fur, belly, 0.6) : C.spiegel || '#eadcc0', rand: darker(C.fur, 0.45), dunkel: darker(C.fur, ibex ? 0.5 : 0.4),
    streifen: ibex ? darker(C.fur, 0.62) : null, gesicht: darker(C.fur, 0.18), kinn: mixColor(C.fur, belly, 0.55), ohr: mixColor(C.fur, belly, 0.7), maul: '#5a2a26', schwarz: ibex ? '#2a2624' : '#141010', kiefer: mixColor(C.fur, belly, 0.3)
  };
};
const tieMammutFarben3 = (C) => ({
  fell: C.fur, zottel: C.shag, dunkel: darker(C.shag, 0.25), haut: mixColor(darker(C.fur, 0.45), '#4a3c38', 0.5), naegel: C.naegel || '#cfc3a6', maul: '#5a2a26', schwarz: '#141010', kiefer: darker(C.fur, 0.1), bauch: darker(C.fur, 0.2)
});
// Wolkenflecken: große Felder mit dunklem Rand (Nebelpanther), Ringflecken (Panther)
const tieWolken3 = (rand, innen, gr) => {
  const a = new THREE.Color(rand), b = new THREE.Color(innen);
  return (c, x, y, z, ny) => {
    if (z > 0.42 || ny < -0.6) return;
    const f = tieFleck3(x, y, z, gr, gr * 0.52, 7), g = tieFleck3(x, y, z, gr, gr * 0.34, 7);
    c.lerp(a, 0.85 * f); if (g > 0) c.lerp(b, 0.7 * g);
  };
};

// --- Zubehör ------------------------------------------------------------------------------------------------------
// Schnurrhaare und Pinselohren
function tieSchnurr3(Q) {
  if (Q.fern) return;
  const { M, A, C } = Q, p0 = M.an.polster, k = M.k;
  for (const sx of [-1, 1]) for (let i = 0; i < 4; i++) A(tube3([[0, 0, 0], [0.05, 0.004 - i * 0.004, -0.004], [0.098, -0.006 - i * 0.012, -0.024]].map((p) => M.punkt([(p0[0] + p[0]) * sx, p0[1] + 0.012 - i * 0.008 + p[1], p0[2] - i * 0.006 + p[2]], 'K')), 0.0014 * k, 0.0004 * k, 6, 3), C.whisker || lighter(C.belly || C.fur, 0.35), { bone: TIE.kopf, mat: 'face', noShadow: true, ao: 0, haut: 0 });
}
function tiePinsel3(Q, col) {
  const { M, A, fern } = Q, [E, T] = M.an.ohr, L = [], k = M.k;
  for (const [i, sx] of [[0, 1], [1, -1]]) {
    const p = M.punkt([sx * T[0], T[1], T[2]], 'O', i), q = M.punkt([sx * E[0], E[1], E[2]], 'O', i), d = [p[0] - q[0], p[1] - q[1], p[2] - q[2]], l = Math.hypot(...d);
    for (let j = 0; j < (fern ? 2 : 6); j++) {
      const z = (n) => bkoZufall3(j * 9 + i * 71 + n) - 0.5;
      L.push({ p: [p[0] - d[0] * 0.12 + z(1) * 0.012 * k, p[1] - d[1] * 0.12, p[2] - d[2] * 0.12 + z(2) * 0.012 * k], d: [d[0] / l + z(3) * 0.35, d[1] / l, d[2] / l - 0.15 + z(4) * 0.3], n: [sx * 0.3, 0.2, 1], l: (0.062 + 0.022 * z(5)) * k, b: (fern ? 0.009 : 0.0052) * k, gew: [[TIE.ohr[i], 1]], ton: 0.4 + z(6), w: 0.05 });
    }
  }
  bkoStraehnen3(A, L, { col, hell: lighter(col, 0.14), schwer: 0.12, mitte: [0, 0, 0], haut: 0, spitz: 1, weich: 0.4, wurzel: 0.8, mat: 'face' });
}
// Leuchtstreifen über Flanken, Schultern und Keulen, dazu Ringe um die Rute
const TIE_STREIF3 = [
  [[[0.665, 0.27], [0.6, 0.3], [0.5, 0.28]], 0.0085], [[[0.68, 0.18], [0.61, 0.21], [0.52, 0.18]], 0.0095], [[[0.67, 0.09], [0.58, 0.11], [0.49, 0.07]], 0.01], [[[0.66, 0], [0.58, 0.02], [0.47, -0.03]], 0.01],
  [[[0.66, -0.09], [0.58, -0.08], [0.48, -0.13]], 0.0095], [[[0.66, -0.19], [0.59, -0.18], [0.5, -0.23]], 0.0095], [[[0.66, -0.3], [0.57, -0.29], [0.47, -0.34]], 0.01], [[[0.66, -0.41], [0.57, -0.4], [0.46, -0.43]], 0.0095],
  [[[0.4, 0.34], [0.37, 0.27], [0.36, 0.2]], 0.007], [[[0.42, -0.42], [0.39, -0.35], [0.38, -0.27]], 0.007]
];
function tieStreifen3(Q, col, hell, br = 1) {
  const K = { k: Q.M.k, seite: Q.K.seite, spiegel: tieSpiegel3 }, k = Q.M.k;
  TIE_STREIF3.forEach(([P, w], i) => { if (!Q.fern || i < 8) bqoBand3(Q.A, K, P, w * br * (Q.fern ? 1.35 : 1), col, { hell, hoch: 0.009, n: 8 }); });
  const T = Q.M.tie;
  for (let i = 0; i < 4; i++) {
    const a = T.rute[i + 1], b = T.rute[i + 2] || T.rute[i + 1].clone().add(T.ruteR[4].clone().multiplyScalar(T.ruteL[4])), d = b.clone().sub(a).normalize(), q = new THREE.Quaternion().setFromUnitVectors(_tieRZ3, d), e = new THREE.Euler().setFromQuaternion(q);
    Q.A(torus3((0.03 - 0.0035 * i) * k * (Q.M.o.rute || 1), 0.0048 * k, Math.PI * 2, 4, Q.fern ? 8 : 14), col, { bone: TIE.rute[i + 1], p: [a.x, a.y, a.z], r: [e.x, e.y, e.z], mat: 'glow', ao: 0, noShadow: true });
  }
}
const _tieRZ3 = new THREE.Vector3(0, 0, 1);
// Löwenmähne: eigener Grundkörper, darauf drei Lagen Büschel, außen dunkel, am Gesicht golden
function tieMaehne3(Q) {
  const { M, A, C, fern } = Q, d = BLENDER3.raubkatzenmaehne, key = 'maehne:' + GEO3_LOD;
  let X = M.fell[key];
  if (!X) {
    const r = blRoh3(d), pos = bqoForm3(M, r), { si, sw } = tieHaengen3(M, r), nor = bqoGeo3(pos, r.idx, si, sw).attributes.normal.array, MM = Object.assign({}, M, { haut: { d, r, pos, nor, si, sw, idx: r.idx } });
    MM.griff = bqoGriff3(M, d, r, pos, nor, si, sw, r.idx);
    MM.griff.teil = MM.griff.teil.map(() => 'N');
    const st = (t, x, y, z, dd) => { const dy = y - 0.6, l = Math.hypot(x, dy) || 1; dd.set((x / l) * 0.8, (dy > 0 ? 0.4 : 1) * dy / l - 0.35, -1); };
    const lagen = [
      { dicht: 0.036, breit: 0.0155, heb: 0.14, strich: st, start: 81, lang: (t, x, y, z) => (z > 0.18 && z < 0.37 ? 0.19 : 0) },
      { dicht: 0.034, breit: 0.0145, heb: 0.24, strich: st, start: 82, lang: (t, x, y, z) => (z > 0.32 && z < 0.47 ? 0.165 : 0) },
      { dicht: 0.028, breit: 0.0125, heb: 0.42, strich: st, start: 83, lang: (t, x, y, z) => (z > 0.42 && z < 0.57 ? 0.115 : 0) }
    ];
    const g = tieBueschel3(MM, lagen);
    let e = g.next();
    while (!e.done) e = g.next();
    X = M.fell[key] = { MM, E: e.value };
  }
  const H = X.MM.haut, f = bqoFarben3(d, H.r, H.pos, H.nor, H.idx, { fell: C.mane, dunkel: darker(C.mane, 0.4) }, { hell: lighter(C.mane, 0.2), tief: darker(C.mane, 0.55), haut: 0.8 });
  A(bqoGeo3(H.pos, H.idx, H.si, H.sw, f, H.nor), null, { ao: 0, shadowExact: true });
  tieFell3(A, Q.id + ':maehne', X.MM, X.E, f, { hell: lighter(C.mane, 0.35), lagen: { 0: { col: darker(C.mane, 0.32), hell: C.mane, k: 0.7 }, 1: { col: C.mane, hell: lighter(C.mane, 0.25), k: 0.7 }, 2: { col: C.maehneV, hell: lighter(C.maehneV, 0.3), k: 0.85 } } });
}
// Zug aus einem Strang mit Kopf- oder Kieferknochen (Hauer, Geweih, Hörner, Stoßzähne)
const tieHorn3 = (Q, key, P, rr, col, o = {}) => bkoZug3(Q.A, 'tie:' + Q.C.form + ':' + key, P.map((p) => Q.M.punkt(p, 'K')), rr, o.seg || 14, o.rad || 7, Object.assign({ col, gew: () => [[o.bone || TIE.kopf, 1]], haut: 0, zu: 1, shine: 0.45, mat: 'face' }, o.x));
function tieHauer3(Q) {
  const an = Q.M.an, hu = an.hauerUnten, ho = an.hauerOben, k = Q.M.k, C = Q.C, g = C.hauer || 1, tusk = C.tusk, w = mixColor(tusk, '#6a4a2a', 0.45);
  for (const sx of [1, -1]) {
    tieHorn3(Q, 'hu' + sx + tusk + g, [[-0.004, -0.016, 0.004], [0.02, 0.006, 0.008], [0.044 * g, 0.04 * g, 0], [0.05 * g, 0.082 * g, -0.03]].map(([x, y, z]) => [(hu[0] + x) * sx, hu[1] + y, hu[2] + z]), (v) => k * (0.0112 * Math.pow(1 - v, 0.6) + 0.0008), (v) => mixColor(w, tusk, hautStufe3(0.02, 0.45, v)), { bone: TIE.kiefer, seg: 12, rad: 7 });
    tieHorn3(Q, 'ho' + sx + tusk + g, [[-0.012, 0.006, 0.004], [0.016, -0.002, 0.002], [0.034 * g, 0.012, -0.01], [0.04 * g, 0.036 * g, -0.024]].map(([x, y, z]) => [(ho[0] + x) * sx, ho[1] + y, ho[2] + z]), (v) => k * (0.0092 * Math.pow(1 - v, 0.55) + 0.0008), (v) => mixColor(w, tusk, hautStufe3(0.02, 0.5, v)), { seg: 9, rad: 6 });
  }
}
// Dornen auf Rücken und Schultern, dazu Moos (Dornenkeiler) oder Glut (Glutkeiler)
function tieDornen3(Q, C) {
  const { K, M, A, fern } = Q, k = M.k, c = C.dorn, glut = C.dornGlut;
  const orte = [];
  for (let i = 0; i < 9; i++) orte.push([0, 0.4 - i * 0.085, 1 - Math.min(0.75, Math.abs(0.4 - i * 0.085 - 0.18) / 0.55)]);
  for (let i = 0; i < 14; i++) orte.push([(i % 2 ? -1 : 1) * (0.05 + 0.035 * (i % 3)), 0.36 - (i >> 1) * 0.095 - 0.02 * (i % 2), 0.62 - 0.05 * (i >> 1)]);
  orte.forEach(([x, z, g], i) => {
    const h = K.oben(x, z, -0.012);
    if (!h || (fern && i > 16)) return;
    const r = (q) => bkoZufall3(i * 7 + q) - 0.5, l = (0.05 + 0.075 * g) * k * (1 + 0.3 * r(1)), d = new THREE.Vector3(h.n[0] + 0.3 * r(2) + x * 2, h.n[1], h.n[2] - 0.55).normalize(), P = [h.p, h.p.map((v, j) => v + d.toArray()[j] * l * 0.5), [h.p[0] + d.x * l * 0.95, h.p[1] + d.y * l * 0.95 - 0.12 * l, h.p[2] + d.z * l * 0.95 - 0.16 * l]];
    bkoZug3(A, Q.id + ':dorn' + i, P, (v) => l * 0.15 * Math.pow(1 - v, 0.85) + 0.0008, 6, 6, { col: (v) => (glut ? mixColor('#1c100a', c, hautStufe3(0.2, 0.9, v)) : mixColor(darker(c, 0.45), lighter(c, 0.2), v)), gew: () => h.G, haut: 0, zu: 1, mat: 'face', shine: 0.3 });
    if (glut && i % 2 === 0) A(bsOcta3(), c, { p: P[2], s: [0.006 * k, 0.012 * k, 0.006 * k], bone: h.bone, mat: 'glow', ao: 0, noShadow: true });
  });
}
// Geweih des Hirschs: Rose, Stange, drei Sprossen und Krone; unten dunkel und geperlt, die Enden hell gefegt
function tieGeweih3(Q) {
  const { M, C, A } = Q, ro = M.an.rose, k = M.k * (M.o.kopf || 1), horn = C.geweih, dunkel = C.geweihD || mixColor(horn, '#3a2818', 0.62), hell = lighter(horn, 0.16), g = C.geweihK || 1;
  const st = [[0, -0.012, 0.002], [0.034, 0.045, -0.036], [0.095, 0.112, -0.092], [0.168, 0.195, -0.138], [0.222, 0.285, -0.152], [0.246, 0.37, -0.132], [0.24, 0.43, -0.1]], add = (a, b, f = 1) => [a[0] + b[0] * f, a[1] + b[1] * f, a[2] + b[2] * f];
  const KU = new THREE.CatmullRomCurve3(st.map((p) => new THREE.Vector3(...p)), false, 'centripetal'), an = (t) => KU.getPointAt(t).toArray();
  // [Ort auf der Stange, Richtung und Länge, Biegung, Radius]
  const sprossen = [[0.05, [0.05, 0.03, 0.19], [-0.004, 0.095, 0.014], 0.0155], [0.19, [0.07, 0.03, 0.14], [-0.004, 0.075, 0.004], 0.0132], [0.5, [0.07, 0.045, 0.15], [-0.01, 0.082, -0.006], 0.014], [0.8, [-0.045, 0.06, 0.115], [0.006, 0.06, -0.014], 0.0118], [0.88, [0.075, 0.1, 0.03], [-0.03, 0.055, 0], 0.0122], [0.93, [0.05, 0.12, -0.07], [-0.024, 0.05, 0.006], 0.0112], [0.96, [-0.03, 0.12, 0.02], [0.004, 0.04, 0], 0.0105]];
  for (const sx of [1, -1]) {
    const w = (p) => [(ro[0] + p[0] * g) * sx, ro[1] + p[1] * g, ro[2] + p[2] * g], perl = (v, a) => 1 + 0.09 * Math.sin(v * 90 + a * 3) * Math.sin(a * 2 + v * 40) * (1 - v);
    tieHorn3(Q, 'stange' + sx + horn, st.map(w), (v) => k * (0.0245 - 0.0115 * v) * (v > 0.985 ? 0.4 : 1), (v, a) => mixColor(mixColor(dunkel, '#1c120a', 0.35 * Math.max(0, Math.sin(v * 60 + a * 4))), horn, 0.25 + 0.55 * hautStufe3(0.55, 1, v) + 0.2 * Math.max(0, Math.sin(a + 1))), { seg: 26, rad: 8, x: { mat: 'lit', shine: 0.25, schatten: [8, 4] } });
    // Rose: gezackter Kranz am Ansatz
    A(geo3('tie:rose' + GEO3_LOD, () => { const G = torus3(1, 0.42, Math.PI * 2, 6, 14).clone(), P = G.attributes.position; for (let i = 0; i < P.count; i++) { const a = Math.atan2(P.getY(i), P.getX(i)), f = 1 + 0.16 * Math.sin(a * 9); P.setXY(i, P.getX(i) * f, P.getY(i) * f); } G.computeVertexNormals(); return G; }), dunkel, { bone: TIE.kopf, p: M.punkt(w([0.004, 0.004, -0.002]), 'K'), r: [-Math.PI / 2 + 0.5, 0, 0], s: [0.0225 * k, 0.0225 * k, 0.018 * k], shine: 0.15, noShadow: true, haut: 0 });
    sprossen.forEach(([t, d, b, r], i) => {
      if (Q.fern && i === 1) return;
      const p = an(t), P = [add(p, d, -0.06), add(add(p, d, 0.35), b, -0.12), add(add(p, d, 0.72), b, 0.3), add(add(p, d), b)];
      tieHorn3(Q, 'spross' + i + sx + horn, P.map(w), (v) => k * (r * Math.pow(1 - v, 0.62) + 0.0006) * (Q.fern ? 1.25 : 1), (v) => mixColor(mixColor(dunkel, horn, 0.4), hell, hautStufe3(0.25, 0.85, v)), { seg: 9, rad: 6, x: { shine: 0.4, schatten: i < 3 ? [3, 3] : null } });
      if (C.glanz) A(ball(6), C.glanz, { bone: TIE.kopf, p: M.punkt(w(add(add(p, d), b)), 'K'), s: [0.0095 * k, 0.013 * k, 0.0095 * k], mat: 'glow', noShadow: true, ao: 0 });
    });
  }
}
// Hörner des Steinbocks: ein weiter Bogen nach hinten, vorn dicke Knoten
function tieBockhorn3(Q) {
  const { M, C } = Q, ro = M.an.rose, k = M.k * (M.o.kopf || 1), W = [[0, -0.02, 0.004], [0.007, 0.055, -0.004], [0.02, 0.135, -0.04], [0.038, 0.195, -0.105], [0.06, 0.222, -0.185], [0.082, 0.21, -0.268], [0.1, 0.165, -0.335], [0.11, 0.105, -0.375]];
  for (const sx of [1, -1]) {
    const wu = (v) => Math.pow(Math.max(0, Math.sin(v * Math.PI * 15)), 1.6) * (1 - hautStufe3(0.7, 0.92, v));
    tieHorn3(Q, 'bogen' + sx + C.horn, W.map((p) => [(ro[0] + p[0]) * sx, ro[1] + p[1], ro[2] + p[2]]), (v) => k * (0.0335 * Math.pow(1 - v, 0.72) + 0.0012) * (1 + 0.17 * wu(v)), (v, a) => mixColor(mixColor(darker(C.horn, 0.5), C.horn, 0.3 + 0.7 * wu(v)), lighter(C.horn, 0.45), Math.min(1, 0.7 * hautStufe3(0.55, 1, v) + 0.35 * wu(v) * (0.5 + 0.5 * Math.sin(a)))), { seg: Q.fern ? 28 : 60, rad: 9, x: { mat: 'lit', shine: 0.3, platt: 0.8, schatten: [8, 4] } });
    if (C.funke) Q.A(bsOcta3(), C.funke, { bone: TIE.kopf, p: M.punkt([(ro[0] + W[7][0]) * sx, ro[1] + W[7][1] - 0.008, ro[2] + W[7][2]], 'K'), s: [0.014 * k, 0.03 * k, 0.014 * k], r: [0.8, 0, sx * 0.2], mat: 'glow', noShadow: true, ao: 0 });
  }
}
// Kinnbart: Strähnen am Unterkiefer
// Hirsch und Bock: kurzer, flacher Wedel, außen dunkel, innen hell, mit Haaren bis über die Spitze hinaus
function tieWedel3(Q, col, unten, dick = 1) {
  const { M, A, fern } = Q, R = M.tie.rute, k = M.k, K = TIE.rute, m = K.length, kr = new THREE.CatmullRomCurve3(R.map((p) => p.clone()), false, 'centripetal'), L = [], hu = new THREE.Color(unten).toArray();
  const gew = (v) => { const u = v * m, j = Math.max(0, Math.min(m - 1, Math.round(u))), o = hautStufe3(j - 0.5, j + 0.5, u); return j ? [[K[j - 1], 1 - o], [K[j], o]] : [[K[0], 1]]; };
  const br = (v) => k * dick * (0.013 + 0.02 * Math.sin(Math.PI * Math.min(1, 0.12 + v * 0.86)));
  bkoZug3(A, 'wedel' + Q.id, R.map((p) => [p.x, p.y, p.z]), br, 9, 8, { gew, platt: 0.5, haut: 0.4, zu: 1, noShadow: true, col: (v, a) => mixColor(unten, col, hautStufe3(-0.5, 0.35, Math.sin(a))) });
  for (let i = 0; i < (fern ? 9 : 26); i++) {
    const r = (q) => bkoZufall3(i * 13 + q + 500) - 0.5, v = 0.22 + 0.78 * Math.pow((i + 0.5) / (fern ? 9 : 26), 0.75), p = kr.getPointAt(Math.min(1, v)), t = kr.getTangentAt(Math.min(1, v)), a = r(1) * 2 * Math.PI, au = Math.sin(a), b = br(v);
    // nach außen (quer zum Wedel) = -T × x
    const ny = -t.z, nz = t.y;
    L.push({ p: [p.x + Math.cos(a) * b * 0.85, p.y + ny * au * b * 0.4, p.z + nz * au * b * 0.4], d: [Math.cos(a) * 0.32 + r(3) * 0.2, t.y + ny * au * 0.16, t.z + nz * au * 0.16], n: [Math.cos(a) * 0.7, ny * (au < 0 ? -1 : 1), nz * (au < 0 ? -1 : 1)], l: k * dick * (0.042 + 0.022 * bkoZufall3(i + 90)), b: k * dick * (fern ? 0.012 : 0.0075), gew: gew(Math.min(1, v)), ton: bkoZufall3(i + 33), w: 0.08, farbe: au < -0.4 ? hu : null });
  }
  bkoStraehnen3(A, L, { col, hell: lighter(col, 0.07), schwer: 0.1, mitte: [0, 0, 0], haut: 0.2, spitz: 1, weich: 0.5, wurzel: 0.9, mat: 'face' });
}
function tieKinnbart3(Q, col, l = 0.13) {
  const { M, A, fern } = Q, kn = M.an.kinn, k = M.k, L = [];
  for (let i = 0; i < (fern ? 6 : 16); i++) {
    const r = (q) => bkoZufall3(i * 11 + q + 300) - 0.5;
    L.push({ p: M.punkt([r(1) * 0.034, kn[1] + 0.004, kn[2] - 0.012 + r(2) * 0.05], 'K'), d: [r(3) * 0.3, -1, -0.12 + r(4) * 0.3], n: [r(1) * 2, 0, r(2) > 0 ? 1 : -1], l: l * k * (0.8 + 0.5 * bkoZufall3(i + 40)), b: (fern ? 0.014 : 0.0085) * k, gew: [[TIE.kiefer, 1]], ton: bkoZufall3(i + 7), w: 0.12 });
  }
  bkoStraehnen3(A, L, { col, hell: lighter(col, 0.22), schwer: 0.2, mitte: [0, 0, 0], haut: 0.2, spitz: 1, weich: 0.5, wurzel: 0.75, mat: 'face' });
}
// Stoßzähne des Mammuts: aus den Zahnfächern nach unten und vorn, dann in weitem Bogen nach außen, oben und innen
function tieStoss3(Q) {
  const { M, C } = Q, st = M.an.stoss, k = M.k * (M.o.kopf || 1), W = [[-0.002, 0.03, -0.03], [0.012, -0.045, 0.02], [0.045, -0.145, 0.105], [0.1, -0.215, 0.225], [0.172, -0.21, 0.35], [0.222, -0.12, 0.45], [0.222, 0.005, 0.505], [0.175, 0.115, 0.5]], ri = darker(C.tusk, 0.28);
  for (const sx of [1, -1]) tieHorn3(Q, 'stoss' + sx + C.tusk, W.map(([x, y, z]) => [(st[0] + x) * sx, st[1] + y, st[2] + z]), (v) => k * (0.047 * Math.pow(1 - 0.92 * v, 0.62) + 0.001) * (1 + 0.012 * Math.sin(v * 110)), (v, a) => mixColor(mixColor(mixColor(C.tusk, '#6a4a30', 0.5), C.tusk, hautStufe3(0, 0.22, v)), ri, 0.25 * Math.max(0, Math.sin(v * 110)) + 0.2 * Math.max(0, -Math.sin(a))), { seg: 40, rad: 10, x: { mat: 'lit', shine: 0.5, schatten: [9, 5] } });
}

// Reif auf dem Fell des Firnbären: kurze Eiskristalle an Buckel, Schultern und Kinn
function tieReifFell3(Q) {
  const { K, M, A, fern } = Q, k = M.k;
  for (let i = 0; i < (fern ? 7 : 16); i++) {
    const r = (q) => bkoZufall3(i * 13 + q + 77), h = K.oben((r(1) - 0.5) * 0.2, 0.42 - 0.62 * r(2), 0.004);
    if (!h) continue;
    const l = (0.035 + 0.05 * r(3)) * k, d = new THREE.Vector3(h.n[0] + 0.5 * (r(4) - 0.5), h.n[1], h.n[2] - 0.35 - 0.3 * r(5)).normalize(), e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d));
    A(bsOcta3(), i % 3 ? '#cfeeff' : '#ffffff', { p: [h.p[0] + d.x * l * 0.35, h.p[1] + d.y * l * 0.35, h.p[2] + d.z * l * 0.35], r: [e.x, e.y, e.z], s: [l * 0.2, l * 0.85, l * 0.2], bone: h.bone, mat: 'face', shine: 0.8, noShadow: true, ao: 0, haut: 0 });
  }
}

// --- Pläne --------------------------------------------------------------------------------------------------------
const TIE_KATZE3 = {
  def: { melee: ['pranke', 'sprung', 'biss', 'doppelpranke'], ruf: (...a) => tieFauch3(...a), ziel: (...a) => tieKatzZiel3(...a) }, gesten: ['putzen', 'lauern', 'strecken', 'gaehnen', 'wetzen', 'sitzen', 'lauschen'],
  ruhig: 0.7, farben: tieKatzFarben3, krallen: 0.024, auge: { augeK: 1.18, augeH: 0.8, grimm: 0.18, schlitz: 0.3 }, zahn: { n: 4, l: 0.01, tief: 0.075, breit: 0.043, hoch: 0.01, fang: 0.027, fangU: 0.021 },
  lagen: (C) => tieKatzLagen3(Object.assign({ kurz: 1, brust: 1, backen: 0.8, rute: 1, quaste: 0 }, C.fell)), haut3: { mass: 4, kraft: 0.36, dunkel: 0.34, glanz: 0.1 },
  fellFarben: (C, F) => {
    const L = { 2: { col: F.backen, hell: lighter(F.backen, 0.25), k: 0.8 } };
    if (C.spots) L[6] = { col: C.spots, hell: lighter(C.spots, 0.08), k: C.tupfK || 0.9 };
    if (C.quaste) L[4] = { col: C.quaste, hell: lighter(C.quaste, 0.2), k: 0.9 };
    return L;
  },
  zone: (C) => tieZonen3(TIE_ZONE3.strichel(0.36), C.wolken && tieWolken3(C.wolken[0], C.wolken[1], 0.15), C.ringe && tieWolken3(C.ringe[0], C.ringe[1], 0.092)),
  zusatz: (Q) => {
    const C = Q.C;
    tieSchnurr3(Q);
    if (C.tufts) tiePinsel3(Q, C.tufts);
    if (C.streifen) tieStreifen3(Q, C.streifen, lighter(C.streifen, 0.45), C.streifB);
    if (C.mane) tieMaehne3(Q);
  }
};
const TIE_BAER3 = {
  def: { melee: ['hieb', 'aufbaeumen', 'biss', 'umarmen'], ruf: (...a) => tieBaerRuf3(...a), bruell: 0.5, blob: 1.2 }, gesten: ['wittern', 'aufrichten', 'graben', 'schuetteln', 'baersitz', 'wittern', 'gaehnen'],
  farben: tieBaerFarben3, krallen: 0.04, auge: { augeK: 1.12, augeH: 0.85, grimm: 0.18 }, zahn: { n: 4, l: 0.011, tief: 0.1, breit: 0.05, hoch: 0.008, fang: 0.031, fangU: 0.024 },
  lagen: (C) => tieBaerLagen3(Object.assign({ lang: 1, buckel: 1, beine: 1, gesicht: C.form === 'eisbaer' ? 0.7 : 0.63 }, C.fell)), haut3: { mass: 3, kraft: 0.42, dunkel: 0.38, glanz: 0.06 },
  fellFarben: (C, F) => (C.grau ? { 1: { hell: C.grau, k: 0 } } : null), zone: (C) => tieZonen3(TIE_ZONE3.strichel(0.34), C.asche && TIE_ZONE3.asche(C.asche, 0.6), C.glutrisse && null)
};
const TIE_KEILER3 = {
  def: { melee: ['hauer', 'rammen', 'hauer', 'biss'], ruf: (...a) => tieGrunz3(...a), bruell: 0.45 }, gesten: ['wuehlen', 'scharren', 'wuehlen', 'schuetteln', 'lauschen', 'niesen'],
  farben: tieKeilerFarben3, krallen: 0, auge: { augeK: 1.35, augeH: 0.8, grimm: 0.24 }, lagen: (C) => tieKeilerLagen3(Object.assign({ kamm: 1, lang: 1 }, C.fell)), haut3: { mass: 3.4, kraft: 0.46, dunkel: 0.44, glanz: 0.07 },
  fellFarben: (C, F) => ({ 1: { col: C.bristle, hell: C.kammHell || lighter(C.bristle, 0.16), k: 0.9 }, 2: { col: F.backe, hell: lighter(F.backe, 0.05), k: 0.3 }, 4: { col: C.bristle, k: 0.9 } }), zone: (C) => tieZonen3(TIE_ZONE3.strichel(0.5), C.moos && tieMoosR3(C.moos)),
  zusatz: (Q) => { tieHauer3(Q); if (Q.C.dorn) tieDornen3(Q, Q.C); if (Q.C.scar) tieNarbeK3(Q); }
};
const tieMoosR3 = (col) => { const a = new THREE.Color(darker(col, 0.3)), b = new THREE.Color(col); return (c, x, y, z, ny) => { if (z > 0.42) return; const r = gdrRausch3(x * 9, y * 6 + 2, z * 8), k = hautStufe3(0.2, 0.85, ny) * hautStufe3(0.38, 0.62, r) * 0.75; if (k > 0) c.lerp(r > 0.6 ? b : a, k); }; };
function tieNarbeK3(Q) {
  if (Q.fern) return;
  for (const [j, P] of [[[0.66, 0.24], [0.58, 0.2], [0.5, 0.19]], [[0.64, 0.19], [0.56, 0.15], [0.49, 0.145]]].entries()) tieStrang3(Q, 'narbe' + j, P.map(([y, z]) => Q.K.seite(y, z, 0.012)), 0.0042 * Q.M.k, '#a07060');
}
const TIE_HIRSCH3 = {
  def: { melee: ['geweih', 'huftritt', 'geweih'], ruf: (...a) => tieRoehrRuf3(...a), bruell: 0.4 }, gesten: ['aesen', 'sichern', 'aesen', 'roehren', 'schuetteln', 'aesen', 'stampfen'],
  farben: tieHirschFarben3, krallen: 0, auge: { augeK: 1.08, augeH: 0.95, grimm: 0.06 }, lagen: (C) => tieHirschLagen3(Object.assign({ kurz: 1, maehne: 1, tief: 0.62 }, C.fell)), haut3: { mass: 4, kraft: 0.34, dunkel: 0.32, glanz: 0.09 },
  ruhig: 0.7, fellFarben: (C, F) => ({ 1: { col: C.mane, hell: lighter(C.mane, 0.24), k: 0.75 }, 2: { col: F.spiegel, hell: lighter(F.spiegel, 0.1), k: 0.4 }, 4: { col: F.ruecken, k: 0.8 } }), zone: () => TIE_ZONE3.strichel(0.3), zusatz: (Q) => { tieGeweih3(Q); tieWedel3(Q, darker(Q.F.ruecken, 0.12), Q.F.spiegel); }
};
const TIE_BOCK3 = {
  def: { melee: ['bock', 'kopfstoss', 'kopfstoss'], ruf: (...a) => tieBockRuf3(...a), bruell: 0.4 }, gesten: ['aesen', 'sichern', 'scharren', 'aesen', 'schuetteln', 'stampfen'],
  farben: tieHirschFarben3, krallen: 0, auge: { augeK: 1.1, augeH: 0.8, grimm: 0.12 }, lagen: (C) => tieHirschLagen3(Object.assign({ kurz: 1.25, maehne: 0.85, tief: 0.5, streif: 1, gr: 0.92 }, C.fell)), haut3: { mass: 3.6, kraft: 0.4, dunkel: 0.36, glanz: 0.08 },
  ruhig: 0.6, fellFarben: (C, F) => ({ 1: { col: C.mane, hell: lighter(C.mane, 0.22), k: 0.5 }, 4: { col: darker(C.fur, 0.6), k: 0.9 } }), zone: () => TIE_ZONE3.strichel(0.36), zusatz: (Q) => { tieBockhorn3(Q); tieKinnbart3(Q, Q.C.bart); tieWedel3(Q, darker(Q.F.ruecken, 0.25), Q.F.spiegel, 1.1); }
};
const TIE_MAMMUT3 = {
  def: { melee: ['stosszahn', 'stampf', 'ruesselhieb'], ruf: (...a) => tieTrompet3(...a), bruell: 0.55, blob: 1.5, ziel: (...a) => tieMammutZiel3(...a) }, gesten: ['gras', 'gras', 'sand', 'trompete', 'gras', 'schuetteln'],
  farben: tieMammutFarben3, krallen: 0, auge: { augeK: 1.35, augeH: 0.85, grimm: 0.1 }, lagen: tieMammutLagen3, haut3: { mass: 2.6, kraft: 0.46, dunkel: 0.44, glanz: 0.05 },
  fellFarben: (C) => ({ 0: { col: C.fur, hell: lighter(C.fur, 0.24), k: 0.6 }, 1: { col: C.shag, hell: lighter(C.shag, 0.22), k: 0.7, wurzel: 0.72 }, 2: { col: C.shag, hell: lighter(C.shag, 0.2), k: 0.6, wurzel: 0.8 }, 3: { col: C.shag, hell: lighter(C.fur, 0.2), k: 0.6, wurzel: 0.8 }, 4: { col: C.shag, hell: lighter(C.shag, 0.18), k: 0.7 } }), zone: () => TIE_ZONE3.strichel(0.4), zusatz: tieStoss3
};

// --- Drohen und Haltung -------------------------------------------------------------------------------------------
const tieHuelle3 = (r, a = 0.3, b = 1.45) => bwStufe(0, a, r) * (1 - bwStufe(b, 1.95, r));
// Katze: Buckel, angelegte Ohren, weit offenes Maul
function tieFauch3(r, T, D, now) {
  const z = tieHuelle3(r);
  Object.assign(T, { ducken: 0.03 * z, vorn: 0.02 * z, buckel: 0.2 * z, hals: 0.06 * z, kopf: -0.16 * z, kiefer: 0.85 * z, ohr: -0.95, rute: 0.75 * z, glow: 0.7 * z, vor: -0.03 * z });
  D.beben = 0.6 * z; D.peitsch = 0.5 * z;
}
function tieLoeweRuf3(r, T, D, now) {
  const z = tieHuelle3(r), n = Math.sin(now * 3.4);
  Object.assign(T, { vorn: 0.03 * z, vor: 0.03 * z, hals: -0.06 * z, kopf: (-0.34 + 0.05 * n) * z, kiefer: 0.95 * z, ohr: -0.5, rute: 0.5 * z, glow: 0.8 * z, buckel: 0.04 * z });
  D.beben = 1.1 * z; D.breit = 0.12 * z;
}
// Bär: richtet sich halb auf und brüllt
function tieBaerRuf3(r, T, D, now) {
  const z = tieHuelle3(r, 0.45, 1.25), m = bwStufe(0.3, 0.55, r) * (1 - bwStufe(1.35, 1.7, r));
  Object.assign(T, { rear: 0.92 * z, hals: 0.02 * z, kopf: -0.18 * m, kiefer: 0.95 * m, ohr: -0.5, glow: 0.7 * z, kopfZ: 0.12 * Math.sin(now * 5) * m });
  D.beben = 1.1 * m;
  for (const i of [0, 1]) tiePf3(D, i, z, 0.05, 0.22, 0.14, 1.0, 1, -0.2, 1.1);
}
// Keiler: senkt den Kopf, wetzt die Hauer und scharrt
function tieGrunz3(r, T, D, now, G) {
  const z = tieHuelle3(r, 0.25, 1.5), a = now * 9;
  Object.assign(T, { vorn: 0.05 * z, hals: 0.3 * z, kopf: 0.12 * z, kiefer: (0.12 + 0.07 * Math.sin(now * 40)) * z, ohr: -0.4, rute: 1 * z, buckel: 0.08 * z, glow: 0.6 * z });
  D.beben = 0.4 * z;
  tiePf3(D, G.pranke > 0 ? 0 : 1, z, 0, 0.02 + 0.05 * Math.max(0, Math.sin(a)), 0.04 + 0.1 * Math.cos(a), 0.5 - 0.3 * Math.cos(a));
}
function tieRoehrRuf3(r, T, D, now) {
  const z = tieHuelle3(r, 0.35, 1.35);
  Object.assign(T, { hals: 0.1 * z, kopf: -0.66 * z, kiefer: 0.36 * z, ohr: -0.45, rute: 0.7 * z, vor: 0.02 * z, glow: 0.6 * z });
  D.beben = 0.5 * z; D.blick = 0;
}
function tieBockRuf3(r, T, D, now, G) {
  const z = tieHuelle3(r, 0.25, 1.5), a = now * 8.5;
  Object.assign(T, { vorn: 0.02 * z, hals: 0.34 * z, kopf: 0.42 * z, ohr: -0.4, rute: 1.1 * z, buckel: 0.06 * z, glow: 0.6 * z });
  D.kopfX = 0.05 * z * Math.sin(now * 7);
  tiePf3(D, G.pranke > 0 ? 0 : 1, z, 0, 0.02 + 0.06 * Math.max(0, Math.sin(a)), 0.03 + 0.1 * Math.cos(a), 0.5 - 0.3 * Math.cos(a));
}
function tieTrompet3(r, T, D, now) {
  const z = tieHuelle3(r, 0.45, 1.35);
  Object.assign(T, { hals: -0.24 * z, kopf: -0.2 * z, kiefer: 0.42 * z, ohr: -0.75 * z, rx: 1.05 * z, rk: 0, rute: 0.8 * z, glow: 0.6 * z, vor: 0.02 * z });
  D.beben = 0.7 * z;
}
// Katzen schleichen geduckt an; die Schwanzspitze zuckt, vor dem Schlag peitscht der Schwanz
function tieKatzZiel3(T, D, G, c, o) {
  if (o.foe) {
    const s = o.lauf * bwStufe(2.6, 1.5, o.v);
    T.ducken += 0.05 * s; T.hals += 0.12 * s; T.kopf -= 0.05 * s; T.vorn += 0.015 * s;
    D.peitsch = Math.max(D.peitsch, (o.e.windup > 0 ? 0.85 : 0.3) * (1 - 0.7 * o.lauf));
  }
  if (!(G.zuckZ > o.now - 9)) G.zuckZ = o.now + 1.5 + Math.random() * 4;
  const u = o.now - G.zuckZ;
  if (u > 0.5) { G.zuckZ = o.now + (Math.random() < 0.35 ? 0.1 : 1.8 + Math.random() * 5); G.zuckS = Math.random() < 0.5 ? -1 : 1; }
  else if (u > 0) D.zuck = (G.zuckS || 1) * Math.sin(Math.PI * 2 * (u / 0.5)) * (1 - o.lauf);
}
// Mammut: fächelt mit den Ohren, rollt im Sturm den Rüssel ein
function tieMammutZiel3(T, D, G, c, o) {
  T.ohr += 0.16 * Math.sin(o.now * 1.9 + G.saat) * bwStufe(-0.2, 0.5, bwWehen(o.now * 0.25, G.saat));
  if (o.foe) T.rk = Math.max(T.rk, 0.35 * (1 - o.lauf) + 0.75 * o.lauf);
}

// --- Rüssel: sechs Glieder, jedes zieht dem vorigen nach ----------------------------------------------------------
const TIE_RUESH3 = [-0.62, -0.46, -0.4, -0.34, -0.28, -0.18], TIE_RUESR3 = [0.05, 0.16, 0.36, 0.5, 0.58, 0.5], TIE_FRU3 = [8.6, 7.7, 6.9, 6.1, 5.5, 5].map((w) => bwFeder(w, 0.62));
const TIE_RUES3 = { reichen: [-0.24, -0.1, 0.02, 0.1, 0.12, 0.1], greifen: [0.02, 0.02, 0.05, 0.16, 0.6, 0.95], maul: [-0.12, 0.42, 0.82, 0.92, 0.85, 0.65], ueber: [-0.85, -0.75, -0.66, -0.58, -0.46, -0.3], strecken: [-0.5, -0.24, -0.1, 0, 0.04, 0.06] };
const tieRues3 = (D, ...L) => { D.rues = [0, 0, 0, 0, 0, 0]; for (const [k, n] of L) for (let i = 0; i < 6; i++) D.rues[i] += k * TIE_RUES3[n][i]; };
function tieRuessel3(B, G, M, W, o) {
  const { now, dt, gw, ph, corpse, tot, D } = o, n = TIE.ruessel.length;
  if (!G.ru) { G.ru = TIE.ruessel.map(() => bwWert()); G.rz = TIE.ruessel.map(() => bwWert()); }
  // der Rüssel hängt nach unten, auch wenn der Kopf nickt
  const neig = corpse ? 0 : _tieE.setFromQuaternion(_tieQK, 'YXZ').x, rx = W('rx'), rk = W('rk'), gd = D.ruesTot || 1;
  for (let i = 0; i < n; i++) {
    let p = rx * TIE_RUESH3[i] + rk * TIE_RUESR3[i] + (D.rues ? D.rues[i] : 0) - (i < 2 ? 0.42 * neig : 0), z = D.ruesZ * (0.1 + 0.075 * i);
    if (corpse) { const f = bwStufe(0.25, 0.75, tot); p = 0.05 * f * (i - 1); z = gd * f * [0.26, 0.12, 0, -0.14, -0.14, -0.06][i]; }
    else {
      p += 0.035 * bwWehen(now * 0.55 - 0.3 * i, G.saat + 31) + gw * 0.05 * Math.sin(4 * Math.PI * ph - 0.75 * i) - 0.02 * G.y.v;
      z += 0.05 * bwWehen(now * 0.42 - 0.34 * i, G.saat + 41) + gw * 0.06 * Math.sin(2 * Math.PI * ph - 0.6 * i) - 0.05 * bwKlemm(G.kg.v || 0, -3, 3);
    }
    const F = TIE_FRU3[i].takt(dt);
    bwZieh(G.ru[i], p, F); bwZieh(G.rz[i], z, F);
    B[TIE.ruessel[i]].rotation.set(G.ru[i].x, 0, G.rz[i].x, 'XYZ');
  }
}

// --- Angriffe -----------------------------------------------------------------------------------------------------
// eine Pranke holt aus und zieht quer durch: q 0 (oben außen) … 1 (vorn innen)
const tiePranke3 = (D, i, k, q, hoch, weit, b = 0) => tiePf3(D, i, k, bwMisch(0.08, -0.17, bwStufe(0.12, 1, q)), bwMisch(hoch, hoch * 0.36, q) + 0.1 * Math.sin(Math.PI * q), bwMisch(0.05, weit, bwStufe(0, 0.72, q)), bwMisch(1.2, -0.1, q), b, bwMisch(0.3, -0.5, q), bwMisch(1.45, -0.35, q));
Object.assign(TIE_HIEB3, {
  // Pranke: Brust dreht auf, die Pfote kommt hoch und fegt mit ausgefahrenen Krallen quer
  pranke: {
    A: { ducken: 0.045, vor: -0.07, hals: -0.1, twist: 0.3, roll: -0.09, kopf: 0.08, kiefer: 0.18, ohr: -0.5, rute: 0.3, buckel: 0.05 }, B: { ducken: 0.02, vor: 0.2, twist: -0.36, roll: 0.12, hals: 0.12, kopf: -0.06, kopfZ: -0.2, kiefer: 0.6, ohr: -0.6, rute: 0.4 }, C: { ducken: 0.04, vor: 0.09, vorn: 0.03, twist: -0.12, roll: 0.03, hals: 0.12, kiefer: 0.2 }, wucht: 0.7,
    fn(Z, D, L, G, w, h, nach, s) { tiePranke3(D, s > 0 ? 0 : 1, nach < 0 ? Math.max(bwStufe(0.12, 0.75, w), h) : 1 - bwStufe(0.1, 0.3, nach), nach < 0 ? h : 1, 0.36, 0.36); }
  },
  // Sprung: tief ducken, das Hinterteil wackelt, dann weit nach vorn mit beiden Pranken voraus
  sprung: {
    A: { ducken: 0.13, vor: -0.13, vorn: 0.025, hals: 0.08, kopf: -0.02, buckel: 0.14, ohr: -0.25, rute: -0.1 }, B: { rear: 0.34, hoch: 0.1, vor: 0.38, buckel: -0.18, hals: 0.3, kopf: 0.12, ohr: -0.6, rute: 0.5 }, C: { ducken: 0.08, vor: 0.17, vorn: 0.09, hals: 0.3, kopf: 0.06, buckel: 0.12 }, wucht: 1.5,
    fn(Z, D, L, G, w, h, nach, s, now) {
      const wk = w * (1 - h) * bwStufe(0.35, 0.7, w), z = nach < 0 ? bwStufe(0.02, 0.4, h) : 1 - bwStufe(0.05, 0.22, nach);
      Z.seit += 0.026 * wk * Math.sin(now * 22); Z.roll += 0.05 * wk * Math.sin(now * 22 + 0.6);
      tieSchnapp3(Z, w, h, nach, 0.85);
      tiePf3(D, 0, z, 0.02, 0.24, 0.3, 0.3, 1, -0.1, -0.2); tiePf3(D, 1, z, 0.02, 0.2, 0.34, 0.3, 1, -0.1, -0.2);
    }
  },
  // Doppelpranke: aufgerichtet zweimal schlagen, links und rechts
  doppelpranke: {
    A: { rear: 0.42, vor: -0.05, hals: -0.1, kopf: 0.16, buckel: 0.1, ohr: -0.6, rute: 0.3, kiefer: 0.3, twist: 0.2 }, B: { rear: 0.66, vor: 0.2, hals: 0.24, kopf: 0.1, kiefer: 0.85, ohr: -0.7, rute: 0.6, twist: -0.28 }, C: { rear: 0.12, vor: 0.12, vorn: 0.04, hals: 0.22, kiefer: 0.3, twist: 0.12, ducken: 0.03 }, wucht: 0.9,
    fn(Z, D, L, G, w, h, nach, s) {
      const z = nach < 0 ? bwStufe(0.12, 0.7, w) : 1 - bwStufe(0.32, 0.5, nach), q1 = nach < 0 ? 0 : bwStufe(0.07, 0.22, nach);
      tiePranke3(D, s > 0 ? 0 : 1, z, nach < 0 ? h : 1, 0.34, 0.34, 1); tiePranke3(D, s > 0 ? 1 : 0, z, q1, 0.34, 0.34, 1);
      if (nach > 0) Z.twist += s * 0.62 * q1 * (1 - bwStufe(0.24, 0.5, nach));
    }
  },
  // Bärenhieb: der ganze Leib dreht mit, die Pranke kommt von oben
  hieb: {
    A: { rear: 0.36, vor: -0.05, twist: 0.36, roll: -0.1, hals: -0.12, kopf: 0.08, kiefer: 0.45, ohr: -0.5 }, B: { rear: 0.02, vor: 0.2, vorn: 0.06, twist: -0.42, roll: 0.14, hals: 0.22, kopf: 0.02, kopfZ: -0.2, kiefer: 0.8, ohr: -0.6 }, C: { vor: 0.09, vorn: 0.055, twist: -0.16, roll: 0.04, hals: 0.18, kiefer: 0.35 }, wucht: 1.5, staub: 1,
    fn(Z, D, L, G, w, h, nach, s) { tiePranke3(D, s > 0 ? 0 : 1, nach < 0 ? Math.max(bwStufe(0.08, 0.6, w), h) : 1 - bwStufe(0.12, 0.36, nach), nach < 0 ? h : 1, 0.46, 0.38); }
  },
  // Aufbäumen: auf die Hinterbeine, dann mit dem ganzen Gewicht auf beide Pranken fallen
  aufbaeumen: {
    A: { rear: 1.05, vor: -0.03, hals: 0.06, kopf: 0.2, kiefer: 0.8, ohr: -0.5 }, B: { rear: 0.04, vor: 0.24, vorn: 0.1, ducken: 0.05, hals: 0.26, kopf: 0.1, kiefer: 0.7, ohr: -0.6 }, C: { vor: 0.1, vorn: 0.06, ducken: 0.05, hals: 0.24, kiefer: 0.3 }, wucht: 2.6, staub: 1,
    fn(Z, D, L, G, w, h, nach) { const z = nach < 0 ? bwStufe(0.06, 0.55, w) * (1 - bwStufe(0.45, 0.98, h)) : 0; for (const i of [0, 1]) tiePf3(D, i, z, 0.05, 0.3 - 0.06 * h, 0.2 + 0.1 * h, 0.7, 1, -0.2, 0.6); }
  },
  // Umarmen: aufgerichtet beide Pranken von außen zusammenschlagen und zubeißen
  umarmen: {
    A: { rear: 0.78, vor: -0.03, hals: 0, kopf: 0.1, kiefer: 0.5, ohr: -0.5 }, B: { rear: 0.56, vor: 0.22, hals: 0.46, kopf: 0.02, kopfZ: 0.24, buckel: 0.1, ohr: -0.6 }, C: { rear: 0.18, vor: 0.12, vorn: 0.04, hals: 0.3, kiefer: 0.3 }, wucht: 1.2, staub: 1,
    fn(Z, D, L, G, w, h, nach, s, now) {
      tieSchnapp3(Z, w, h, nach, 0.9); tieRuettel3(Z, nach, 0.6, now);
      const z = nach < 0 ? bwStufe(0.06, 0.55, w) : 1 - bwStufe(0.22, 0.48, nach), q = nach < 0 ? h : 1;
      for (const i of [0, 1]) tiePf3(D, i, z, bwMisch(0.17, -0.08, q), bwMisch(0.36, 0.26, q), bwMisch(0.12, 0.38, q), bwMisch(0.8, 0.3, q), 1, bwMisch(0.5, -0.5, q), bwMisch(1, 0.2, q));
    }
  },
  // Hauer: Kopf tief, wetzen, vorstoßen und seitlich hochreißen
  hauer: {
    A: { ducken: 0.03, vor: -0.11, vorn: 0.065, hals: 0.42, kopf: 0.16, buckel: 0.1, ohr: -0.5, rute: 0.8, kopfZ: -0.12 }, B: { ducken: -0.01, vor: 0.3, vorn: -0.015, hals: -0.3, kopf: -0.3, kopfZ: 0.46, twist: -0.18, roll: 0.06, ohr: -0.6, rute: 1.1 }, C: { vor: 0.12, vorn: 0.02, hals: 0.06, kopf: -0.04, kopfZ: 0.1, twist: -0.05 }, wucht: 0.9,
    fn(Z, D, L, G, w, h, nach, s, now) {
      Z.kiefer += (0.1 + 0.07 * Math.sin(now * 42)) * w * (1 - h) + 0.35 * h;
      // zuerst tief durch, dann hoch
      if (nach < 0) { const t = Math.sin(Math.PI * bwStufe(0, 0.75, h)); Z.hals += 0.34 * t; Z.kopf += 0.2 * t; Z.vorn += 0.05 * t; }
      const z = nach < 0 ? Math.sin(Math.PI * bwStufe(0.05, 1, h)) : 0;
      tiePf3(D, s > 0 ? 0 : 1, z, 0, 0.07, 0.18, 0.7); tiePf3(D, s > 0 ? 1 : 0, z * 0.8, 0, 0.05, 0.12, 0.6);
    }
  },
  // Rammen: mit gesenkter Stirn und ganzem Gewicht
  rammen: {
    A: { ducken: 0.05, vor: -0.17, vorn: 0.06, hals: 0.3, kopf: 0.24, buckel: 0.17, ohr: -0.6, rute: 0.8 }, B: { ducken: 0.035, vor: 0.38, vorn: 0.06, hals: 0.2, kopf: 0.3, buckel: -0.08, ohr: -0.7, rute: 1.2, roll: 0.05 }, C: { ducken: 0.05, vor: 0.14, vorn: 0.04, hals: 0.12, kopf: 0.06, buckel: 0.05 }, wucht: 1.4,
    fn(Z, D, L, G, w, h, nach, s, now) {
      Z.kiefer += 0.06 * w; const z = nach < 0 ? Math.sin(Math.PI * bwStufe(0.02, 0.98, h)) : 0, a = now * 11, k = w * (1 - bwStufe(0, 0.1, h)) * bwStufe(0.2, 0.5, w) * (1 - bwStufe(0.85, 1, w));
      if (k > 0.02) tiePf3(D, s > 0 ? 0 : 1, k, 0, 0.02 + 0.05 * Math.max(0, Math.sin(a)), 0.02 + 0.09 * Math.cos(a), 0.5);
      else { tiePf3(D, 0, z, 0, 0.09, 0.22, 0.8); tiePf3(D, 1, z, 0, 0.07, 0.17, 0.75); }
    }
  },
  // Geweih: Kopf bis zwischen die Läufe senken, zustoßen und hochreißen
  geweih: {
    A: { ducken: 0.03, vor: -0.09, vorn: 0.06, hals: 0.92, kopf: 0.6, ohr: -0.6, rute: 0.8, buckel: 0.08 }, B: { ducken: 0.02, vor: 0.3, vorn: 0.07, hals: 0.8, kopf: 0.42, kopfZ: 0.2, twist: -0.1, ohr: -0.6, rute: 1 }, C: { vor: 0.12, vorn: 0, hals: 0.05, kopf: -0.12, kopfZ: -0.16, twist: 0.05 }, wucht: 0.9,
    fn(Z, D, L, G, w, h, nach, s, now) {
      const a = now * 12, k = bwStufe(0.25, 0.5, w) * (1 - bwStufe(0, 0.1, h)) * (nach < 0 ? 1 : 0), z = nach < 0 ? Math.sin(Math.PI * bwStufe(0.05, 1, h)) : 0;
      if (h < 0.08) tiePf3(D, s > 0 ? 0 : 1, k, 0, 0.03 + 0.07 * Math.max(0, Math.sin(a)), 0.02 + 0.11 * Math.cos(a), 0.6);
      else { tiePf3(D, s > 0 ? 0 : 1, z, 0, 0.1, 0.24, 0.9); tiePf3(D, s > 0 ? 1 : 0, z * 0.7, 0, 0.06, 0.15, 0.7); }
    }
  },
  // Huftritt: steigen und mit beiden Vorderhufen nacheinander schlagen
  huftritt: {
    A: { rear: 0.78, vor: -0.04, hals: 0.05, kopf: 0.3, ohr: -0.6, rute: 0.8 }, B: { rear: 0.5, vor: 0.2, hals: 0.1, kopf: 0.34, kiefer: 0.12, ohr: -0.7, rute: 1 }, C: { rear: 0.06, vor: 0.1, vorn: 0.04, hals: 0.08 }, wucht: 1.5,
    fn(Z, D, L, G, w, h, nach, s) {
      const z = nach < 0 ? bwStufe(0.06, 0.5, w) : 1 - bwStufe(0.3, 0.46, nach), q1 = nach < 0 ? 0 : bwStufe(0.06, 0.2, nach);
      for (const [i, q] of [[s > 0 ? 0 : 1, nach < 0 ? h : 1], [s > 0 ? 1 : 0, q1]]) tiePf3(D, i, z, -0.02, bwMisch(0.36, 0.2, q), bwMisch(0.1, 0.46, q), bwMisch(1.25, 0.25, q), 1, 0, bwMisch(1.4, 0.2, q));
    }
  },
  // Steinbock: steigt auf die Hinterläufe und lässt sich mit den Hörnern voran fallen
  bock: {
    A: { rear: 1.02, vor: -0.05, hals: 0.1, kopf: 0.42, kopfZ: 0.14, ohr: -0.6, rute: 1 }, B: { rear: 0.02, vor: 0.3, vorn: 0.08, ducken: 0.03, hals: 0.62, kopf: 0.6, ohr: -0.7, rute: 1.2 }, C: { vor: 0.12, vorn: 0.03, hals: 0.22, kopf: 0.2, ducken: 0.03 }, wucht: 2.1,
    fn(Z, D, L, G, w, h, nach) { const z = nach < 0 ? bwStufe(0.05, 0.45, w) * (1 - bwStufe(0.45, 0.95, h)) : 0; for (const i of [0, 1]) tiePf3(D, i, z, -0.02, 0.27 + (i ? 0.03 : -0.02), 0.08, 1.25, 1, 0, 1.4); }
  },
  kopfstoss: {
    A: { ducken: 0.05, vor: -0.14, hals: 0.12, kopf: 0.4, buckel: 0.14, ohr: -0.6, rute: 1 }, B: { ducken: 0.02, vor: 0.34, vorn: 0.05, hals: 0.58, kopf: 0.5, buckel: -0.06, ohr: -0.7, rute: 1.2 }, C: { vor: 0.1, hals: 0.2, kopf: 0.18, ducken: 0.03 }, wucht: 1.2,
    fn(Z, D, L, G, w, h, nach, s) { const z = nach < 0 ? Math.sin(Math.PI * bwStufe(0.02, 1, h)) : 0; tiePf3(D, 0, z, 0, 0.1, 0.2, 0.9); tiePf3(D, 1, z, 0, 0.08, 0.16, 0.8); }
  },
  // Stoßzähne: Kopf heben, dann senken, vorschieben und hochreißen
  stosszahn: {
    A: { vor: -0.06, hals: -0.22, kopf: -0.18, ohr: -0.6, rx: 0.8, rute: 0.6 }, B: { vor: 0.28, vorn: 0.05, hals: 0.32, kopf: 0.26, kopfZ: 0.12, ohr: -0.5, rk: 0.95, rute: 0.9 }, C: { vor: 0.12, hals: -0.2, kopf: -0.24, kopfZ: -0.12, twist: -0.06, rk: 0.6 }, wucht: 1.6, staub: 1,
    fn(Z, D, L, G, w, h, nach, s) { Z.kiefer += 0.2 * w; const z = nach < 0 ? Math.sin(Math.PI * bwStufe(0.02, 1, h)) : 0; tiePf3(D, s > 0 ? 0 : 1, z, 0, 0.08, 0.2, 0.5); }
  },
  // Stampfen: ein Vorderbein hoch, der Leib hebt sich mit, dann mit vollem Gewicht herunter
  stampf: {
    A: { rear: 0.34, vor: -0.02, hals: -0.26, kopf: -0.12, ohr: -0.6, rx: 0.9, kiefer: 0.35 }, B: { rear: 0, vor: 0.14, vorn: 0.05, hals: 0.18, kopf: 0.12, ohr: -0.4, rk: 0.4 }, C: { vor: 0.06, vorn: 0.03, hals: 0.08, rk: 0.3 }, wucht: 3, staub: 1,
    fn(Z, D, L, G, w, h, nach, s) { const z = nach < 0 ? bwStufe(0.05, 0.6, w) * (1 - bwStufe(0.4, 0.95, h)) : 0; tiePf3(D, s > 0 ? 0 : 1, z, 0, 0.34, 0.16, 0.8); tiePf3(D, s > 0 ? 1 : 0, z * 0.8, 0, 0.24, 0.1, 0.8); }
  },
  // Rüsselhieb: weit ausholen und quer fegen
  ruesselhieb: {
    A: { vor: -0.03, twist: 0.16, halsY: 0.3, kopfY: 0.34, hals: -0.12, ohr: -0.5 }, B: { vor: 0.16, twist: -0.18, halsY: -0.34, kopfY: -0.38, hals: 0.08, kopfZ: -0.14, ohr: -0.6 }, C: { vor: 0.06, twist: -0.05, halsY: -0.12, kopfY: -0.12 }, wucht: 0.8,
    fn(Z, D, L, G, w, h, nach, s) {
      const q = nach < 0 ? 1 : 1 - bwStufe(0.15, 0.55, nach);
      tieRues3(D, [Math.max(w * 0.9, h) * q, 'strecken']);
      D.ruesZ = s * (1.7 * w * (1 - h) - 3.1 * h * q);
    }
  }
});

// --- Ruhegesten ---------------------------------------------------------------------------------------------------
Object.assign(TIE_G3, {
  // Katze: sitzt, leckt die Pfote und fährt sich damit übers Ohr
  putzen: ['putzen', 6.4, (u, h, T, D, E, now) => {
    const i = E.s > 0 ? 0 : 1, z = bwStufe(0.16, 0.28, u) * (1 - bwStufe(0.8, 0.9, u)), wi = bwStufe(0.5, 0.58, u), q = Math.sin(now * 9.5);
    Object.assign(T, { sitz: 0.95 * h, hals: 0.42 * z - 0.05 * h, kopf: 0.42 * z, kopfZ: -E.s * (0.08 + 0.42 * wi) * z, kiefer: 0.1 * z * (1 - wi) * (0.5 + 0.5 * q), ohr: -0.35 * wi * z, blick: 0, ruteY: 0.9 * E.s * h, rute: 0.15 * h });
    D.blick = E.s * 0.2 * z; D.kopfX = 0.075 * z * q * (1 - 0.5 * wi);
    tiePf3(D, i, z, -0.045, 0.33 + 0.1 * wi + 0.03 * q, 0.16 + 0.015 * q, 1.35, 0, -0.35, 1.5);
  }],
  // Katze: macht sich flach, fixiert etwas, das Hinterteil wackelt
  lauern: ['lauern', 4.6, (u, h, T, D, E, now) => {
    const w = bwStufe(0.56, 0.66, u) * (1 - bwStufe(0.82, 0.9, u));
    Object.assign(T, { ducken: 0.17 * h, vorn: 0.025 * h, hals: 0.16 * h, kopf: -0.08 * h, ohr: 0.16 * h, rute: -0.1 * h, buckel: 0.05 * h, blick: 0, seit: 0.024 * w * Math.sin(now * 20), roll: 0.05 * w * Math.sin(now * 20 + 0.6) });
    D.blick = 0.3 * E.s * h; D.zuck = 0.6 * h * Math.sin(now * 5.5);
  }],
  // Katze: Krallen wetzen, vorn tief, die Pfoten ziehen abwechselnd
  wetzen: ['wetzen', 3.6, (u, h, T, D, E, now) => {
    Object.assign(T, { vorn: 0.15 * h, vor: -0.05 * h, buckel: -0.24 * h, hals: -0.2 * h, kopf: 0.05 * h, rute: 0.9 * h, ohr: -0.2 * h, blick: 0.3 });
    D.heimV = 0.1 * h;
    for (const i of [0, 1]) { const a = now * 9.5 + i * Math.PI; tiePf3(D, i, h, 0, 0.012 + 0.035 * Math.max(0, Math.sin(a)), 0.13 + 0.065 * Math.cos(a), 0.1, 0, 0, -0.1); }
  }],
  // Bär: Nase hoch, wittert im Bogen
  wittern: ['wittern', 4.8, (u, h, T, D, E, now) => {
    Object.assign(T, { hals: -0.32 * h, kopf: -0.36 * h, kiefer: 0.06 * h, ohr: 0.12 * h, blick: 0, vorn: -0.015 * h });
    D.blick = E.s * 0.7 * Math.sin(u * 6.6) * h; D.kopfX = 0.035 * h * Math.sin(now * 17) * (Math.sin(u * 13) > -0.2 ? 1 : 0);
  }],
  // Bär: steht auf den Hinterbeinen und sieht sich um
  aufrichten: ['aufrichten', 6, (u, h, T, D, E, now) => {
    const z = bwStufe(0.04, 0.24, u) * (1 - bwStufe(0.78, 0.95, u)), n = bwStufe(0.3, 0.38, u) * (1 - bwStufe(0.68, 0.76, u));
    Object.assign(T, { rear: 1.32 * z, vor: -0.04 * z, hals: -0.02 * z, kopf: 0.02 * z - 0.12 * n * Math.max(0, Math.sin(now * 2.2)), ohr: 0.15 * z, blick: 0, seit: 0.02 * n * Math.sin(now * 1.7), roll: 0.03 * n * Math.sin(now * 1.7 + 0.5) });
    D.blick = E.s * 0.85 * Math.sin((u - 0.3) * 13) * n;
    for (const i of [0, 1]) tiePf3(D, i, z, -0.01, 0.13 + 0.02 * i, 0.09, 1.3, 1, -0.3, 1.35);
  }],
  graben: ['graben', 4.4, (u, h, T, D, E, now) => {
    const g = bwStufe(0.16, 0.26, u) * (1 - bwStufe(0.78, 0.88, u));
    Object.assign(T, { vorn: 0.09 * h, hals: 0.95 * h, kopf: 0.3 * h, ducken: 0.03 * h, blick: 0, vor: 0.02 * h, twist: 0.08 * g * Math.sin(now * 8.5) });
    D.blick = 0.2 * E.s * h; D.kopfX = 0.04 * g * Math.sin(now * 8.5);
    for (const i of [0, 1]) { const a = now * 8.5 + i * Math.PI; tiePf3(D, i, g, -0.02, 0.02 + 0.09 * Math.max(0, Math.sin(a)), 0.1 + 0.11 * Math.cos(a), 0.7 - 0.5 * Math.cos(a), 0, -0.15); }
  }],
  // Bär: setzt sich aufrecht hin, die Vorderpfoten hängen im Schoß
  baersitz: ['baersitz', 7, (u, h, T, D, E, now) => {
    const z = bwStufe(0.05, 0.26, u) * (1 - bwStufe(0.78, 0.94, u));
    Object.assign(T, { sitz: 0.85 * z, rear: 0.62 * z, hals: 0.08 * z, kopf: 0.1 * z + 0.06 * z * Math.sin(now * 1.1), blick: 0.8, seit: 0.012 * z * Math.sin(now * 1.3), kiefer: 0.08 * z });
    for (const i of [0, 1]) { tiePf3(D, i, z, -0.05, 0.2, -0.25, 2, 1, -0.2, 2.2); tiePf3(D, i + 2, z, 0.07, 0.11, 0.42, -1.2, 0, 0.3, -1.1, 0.3); }
  }],
  // Keiler: wühlt mit dem Rüssel im Boden
  wuehlen: ['wuehlen', 5.6, (u, h, T, D, E, now) => {
    const r = Math.max(0, Math.sin(now * 6.2)) ** 2;
    Object.assign(T, { vorn: 0.09 * h, ducken: 0.015 * h, hals: 0.56 * h, kopf: (0.4 - 0.26 * r) * h, vor: 0.05 * h * Math.sin(u * 9), kiefer: 0.05 * h, blick: 0, rute: (0.5 + 0.4 * r) * h, ohr: 0.1 * h });
    D.blick = E.s * 0.35 * Math.sin(u * 7.5) * h;
  }],
  scharren: ['scharren', 2.8, (u, h, T, D, E, now) => {
    const a = now * 8.4;
    Object.assign(T, { hals: 0.26 * h, kopf: 0.18 * h, ohr: -0.3 * h, rute: 0.8 * h, vorn: 0.02 * h, blick: 0.4 });
    tiePf3(D, E.s > 0 ? 0 : 1, h, 0, 0.02 + 0.06 * Math.max(0, Math.sin(a)), 0.03 + 0.11 * Math.cos(a), 0.5 - 0.35 * Math.cos(a));
  }],
  // Hirsch, Steinbock: äsen, dazwischen kauen
  aesen: ['aesen', 8, (u, h, T, D, E, now) => {
    const k = Math.sin(now * 10.5), r = Math.max(0, Math.sin(now * 2.3)) ** 6;
    Object.assign(T, { hals: 2.02 * h, vorn: 0.15 * h, kopf: (0.5 - 0.16 * r) * h, kiefer: (0.06 + 0.05 * k) * h, ohr: 0.05 * h, blick: 0, vor: 0.03 * h, rute: 0.1 * h });
    D.blick = E.s * 0.3 * Math.sin(u * 5.2) * h; D.heimV = 0.07 * h; D.breit = 0.25 * h;
  }],
  sichern: ['sichern', 4, (u, h, T, D, E) => {
    const s = Math.sin(Math.PI * bwStufe(0.52, 0.7, u));
    Object.assign(T, { hals: -0.2 * h, kopf: 0.04 * h, ohr: 0.24 * h, blick: 0, rute: 0.5 * h });
    D.blick = E.s * (u < 0.46 ? 0.8 : -0.45) * h;
    tiePf3(D, E.s > 0 ? 1 : 0, s, 0, 0.17, 0.08, 0.8);
  }],
  // Hirsch: röhrt mit gestrecktem Hals
  roehren: ['roehren', 5, (u, h, T, D) => {
    const z = bwStufe(0.16, 0.3, u) * (1 - bwStufe(0.76, 0.9, u));
    Object.assign(T, { hals: 0.14 * h, kopf: -0.74 * h, kiefer: 0.5 * z, ohr: -0.4 * h, blick: 0, vor: 0.02 * h });
    D.blick = 0; D.kopfX = 0.03 * z * Math.sin(u * 62); D.beben = 0.35 * z;
  }],
  stampfen: ['stampfen', 1.9, (u, h, T, D, E) => {
    const s = Math.max(0, Math.sin(Math.PI * bwKlemm((u - 0.15) / 0.34, 0, 1))) + Math.max(0, Math.sin(Math.PI * bwKlemm((u - 0.5) / 0.34, 0, 1)));
    Object.assign(T, { hals: 0.08 * h, kopf: 0.12 * h, ohr: -0.2 * h });
    tiePf3(D, E.s > 0 ? 0 : 1, Math.min(1, s), 0, 0.15, 0.07, 0.8);
  }],
  // Mammut: rupft Gras mit dem Rüssel und steckt es ins Maul
  gras: ['gras', 7, (u, h, T, D, E, now) => {
    const a = bwStufe(0.03, 0.16, u) * (1 - bwStufe(0.24, 0.32, u)), g = bwStufe(0.22, 0.3, u) * (1 - bwStufe(0.42, 0.52, u)), m = bwStufe(0.44, 0.58, u) * (1 - bwStufe(0.72, 0.86, u)), k = bwStufe(0.55, 0.62, u) * (1 - bwStufe(0.95, 1, u));
    tieRues3(D, [a, 'reichen'], [g, 'greifen'], [m, 'maul']);
    D.ruesZ = 0.7 * E.s * (a + g);
    Object.assign(T, { hals: (0.16 * (a + g) - 0.06 * m) * h, kopf: 0.1 * (a + g), kiefer: 0.4 * m * (1 - bwStufe(0.7, 0.76, u)) + 0.07 * k * (0.5 + 0.5 * Math.sin(now * 8)), blick: 0.3 });
    if (u > 0.32 && u < 0.42) D.kopfX = -0.05 * Math.sin(((u - 0.32) / 0.1) * Math.PI);
  }],
  // Mammut: nimmt Staub auf und bläst ihn über den Rücken
  sand: ['sand', 5.4, (u, h, T, D, E, now) => {
    const a = bwStufe(0.04, 0.18, u) * (1 - bwStufe(0.36, 0.44, u)), o = bwStufe(0.4, 0.58, u) * (1 - bwStufe(0.76, 0.92, u));
    tieRues3(D, [a, 'greifen'], [o, 'ueber']);
    D.ruesZ = 0.4 * E.s * a + 0.03 * Math.sin(now * 31) * a;
    Object.assign(T, { hals: 0.1 * a - 0.16 * o, kopf: 0.05 * a - 0.12 * o, ohr: -0.5 * o, blick: 0.2, kiefer: 0.12 * o });
  }],
  trompete: ['trompete', 3.6, (u, h, T, D) => {
    const z = bwStufe(0.16, 0.34, u) * (1 - bwStufe(0.72, 0.9, u));
    Object.assign(T, { rx: 1.05 * z, hals: -0.2 * z, kopf: -0.2 * z, kiefer: 0.4 * z, ohr: -0.7 * z, blick: 1 - z });
    D.beben = 0.5 * z;
  }]
});

// --- Anmeldung ----------------------------------------------------------------------------------------------------
const TIE_LUCHSF3 = { kurz: 1.15, brust: 1.25, backen: 1.5, rute: 0.9, tupfen: 0.058 }, TIE_SCHATTF3 = { kurz: 0.85, brust: 0.9, backen: 0.85, rute: 1.1, quaste: 0.9 };
for (const [id, h, C, D] of [
  ['luchs', 1.063, { form: 'luchs', fur: '#b08a5a', belly: '#efe2c8', snout: '#efe2c8', spots: '#5a4630', tufts: '#1a1410', stub: '#1a1410', beard: '#efe2c8', eye: '#c8d84a', fell: TIE_LUCHSF3, auge: { schlitz: 0.5 } }],
  ['russluchs', 1.063, { form: 'luchs', fur: '#5d4f3f', belly: '#706a60', spots: '#e8702a', tufts: '#302c29', stub: '#302c29', beard: '#b8a890', eye: '#ffb04a', glow: 1, fell: TIE_LUCHSF3, tupfK: 0.72, auge: { schlitz: 0.6 } }],
  ['nachtluchs', 1.093, { form: 'luchs', fur: '#3a3a4a', belly: '#5a5a6a', snout: '#5a5a6a', spots: '#14141c', tufts: '#0a0a10', stub: '#0a0a10', beard: '#6e6e84', eye: '#b8f04a', glow: 1, fell: TIE_LUCHSF3, auge: { schlitz: 0.6 } }],
  ['panther', 1.164, { form: 'panther', fur: '#1e1e26', belly: '#2a2a34', ringe: ['#0c0c12', '#2c2c38'], top: '#3c3c4a', fellHell: '#4a4a5a', eye: '#ffd34d', glow: 1, whisker: '#8a8a9a', fell: { kurz: 0.8, brust: 0.8, backen: 0.7, rute: 0.9 } }],
  ['nebelpanther', 1.164, { form: 'panther', fur: '#424652', belly: '#5c606e', snout: '#6a6e7c', wolken: ['#15161e', '#363a46'], eye: '#bfe8ff', glow: 1, fell: { kurz: 0.9, brust: 0.9, backen: 0.8, rute: 1.2 } }],
  ['glutkatze', 1.164, { form: 'pirscher', fur: '#2a1a16', belly: '#4a2c24', streifen: '#ff6a1a', quaste: '#ff7a2a', top: '#4a2c22', fellHell: '#6a3a28', eye: '#ffb04a', glow: 1, whisker: '#c89a7a', fell: TIE_SCHATTF3, auge: { schlitz: 0.62 } }],
  ['i_glutkatze', 1.164, { form: 'pirscher', fur: '#3a1a10', belly: '#542c22', streifen: '#ffb04a', quaste: '#ff7a2a', top: '#5a2c1c', fellHell: '#7c3e24', eye: '#ffb04a', glow: 1, whisker: '#d8a47a', fell: TIE_SCHATTF3, streifB: 1.15, auge: { schlitz: 0.62 } }],
  ['schattenpirscher', 1.235, { form: 'pirscher', fur: '#1c1830', belly: '#2e2850', streifen: '#8a6aff', quaste: '#9a7aff', top: '#3a3260', fellHell: '#4e4480', eye: '#d8ccff', glow: 1, whisker: '#a898e0', fell: TIE_SCHATTF3, auge: { schlitz: 0.62 } }],
  ['i_schattenjaeger', 1.235, { form: 'pirscher', fur: '#120e1e', belly: '#2a2444', streifen: '#c86aff', quaste: '#9a7aff', top: '#322a50', fellHell: '#463a70', eye: '#d8ccff', glow: 1, whisker: '#a898e0', fell: TIE_SCHATTF3, streifB: 1.15, auge: { schlitz: 0.62 } }],
  ['schattenkatze', 1.214, { form: 'pirscher', fur: '#14121a', belly: '#221e2a', streifen: '#7a5aff', quaste: '#9a7aff', top: '#302a40', fellHell: '#443c5a', eye: '#c8a0ff', glow: 1, whisker: '#9a90b0', fell: TIE_SCHATTF3, streifB: 0.85, auge: { schlitz: 0.62 } }],
  ['sonnenloewe', 1.397, { form: 'loewe', fur: '#d8a84a', belly: '#f4e2b0', snout: '#f0d8a0', mane: '#a8642a', maehneV: '#d08a3a', quaste: '#8a5020', nase: '#5e342c', eye: '#f0a83a', glow: 1, fell: { kurz: 0.8, brust: 0, backen: 0, rute: 0.6, quaste: 1.3 }, auge: { schlitz: 0.1, augeK: 1.1 } }, { ruf: tieLoeweRuf3, bruell: 0.5 }]
]) tieReg3(id, TIE_KATZE3, Object.assign({ h, fellArt: C.form + JSON.stringify(C.fell || 0) }, C), D);

for (const [id, h, C, D] of [
  ['braunbaer', 1.64, { form: 'baer', fur: '#6a4a30', belly: '#9a7a58', snout: '#b89a78', eye: '#3a2010', grau: '#c8a878', claw: '#cbbd9e' }],
  ['kohlenbaer', 1.64, { form: 'baer', fur: '#2b211e', belly: '#3a2e28', snout: '#4a3c32', eye: '#ff6a2a', glow: 1, grau: '#6a4a38', claw: '#3a302a', asche: '#6a5c52' }],
  ['eisbaer', 1.565, { form: 'eisbaer', fur: '#e8eae6', belly: '#d8dcdc', snout: '#e4e2d8', back: '#d8d4c4', eye: '#1a2a3a', claw: '#2a2420', fell: { lang: 0.92, buckel: 0.8, beine: 1.1 }, fellHell: '#fdfdf8' }],
  ['nachtbaer', 1.565, { form: 'eisbaer', fur: '#66748a', belly: '#74839a', snout: '#7c8aa2', eye: '#9ab0ff', glow: 1, claw: '#20242c', fell: { lang: 0.92, buckel: 0.8, beine: 1.1 }, grau: '#a8b8d8' }],
  ['i_frostbaer', 1.565, { form: 'eisbaer', fur: '#c4dcec', belly: '#dfe8ee', snout: '#dce8ee', eye: '#1a2a3a', claw: '#24303a', fell: { lang: 0.92, buckel: 0.8, beine: 1.1 }, fellHell: '#ffffff', zusatz: (Q) => tieReifFell3(Q) }]
]) tieReg3(id, TIE_BAER3, Object.assign({ h }, C), D);
for (const [id, h, C] of [
  ['wildschwein', 1.111, { form: 'keiler', fur: '#543f30', belly: '#7a5a44', bristle: '#2a1e16', snout: '#b88a7a', tusk: '#f0e6d0', eye: '#6a3a1a' }],
  ['schattenkeiler', 1.111, { form: 'keiler', fur: '#2e2834', belly: '#443c4e', bristle: '#14101a', kammHell: '#5a5274', snout: '#6a5a7a', tusk: '#d8d4e8', eye: '#9aa8ff', glow: 1 }],
  ['dornenkeiler', 1.304, { form: 'keiler', fur: '#4a3a26', belly: '#6a5a3a', bristle: '#2a2416', snout: '#a88a6a', tusk: '#e8e0b8', eye: '#c8ff6a', glow: 1, moos: '#56702e', dorn: '#7a8a4a', hauer: 1.15, fell: { kamm: 0.55, lang: 1.1 }, fellArt: 'dornen' }],
  ['glutkeiler', 1.304, { form: 'keiler', fur: '#2a201c', belly: '#3a2e28', bristle: '#140e0c', kammHell: '#ff8a3a', snout: '#5a4a40', tusk: '#e0d4c0', eye: '#ffb04a', glow: 1, dorn: '#ff6a2a', dornGlut: 1, hauer: 1.15, fell: { kamm: 0.55, lang: 1.1 }, fellArt: 'dornen' }]
]) tieReg3(id, TIE_KEILER3, Object.assign({ h }, C));
for (const [id, h, C] of [
  ['hirsch', 2.669, { form: 'hirsch', fur: '#9a6a3e', belly: '#d6c6a6', mane: '#6a4a2a', geweih: '#d8c4a0', eye: '#3a2412' }],
  ['nachthirsch', 2.669, { form: 'hirsch', fur: '#3a3554', belly: '#6a6488', spiegel: '#a8a0cc', mane: '#241f36', geweih: '#d8d4ff', geweihD: '#4a4468', glanz: '#c8c0ff', eye: '#bfd0ff', glow: 1 }]
]) tieReg3(id, TIE_HIRSCH3, Object.assign({ h }, C));
for (const id of ['donnerbock', 'i_donnerbock']) tieReg3(id, TIE_BOCK3, { h: 1.791, form: 'bock', fur: id === 'donnerbock' ? '#84848e' : '#787c90', belly: '#e0dcd4', mane: '#5a5a66', horn: '#6a6458', bart: '#4a4a52', eye: '#9fd0ff', glow: 1, funke: '#9fd0ff' });
for (const [id, C] of [
  ['mammut', { fur: '#7a5a42', shag: '#553b2b', tusk: '#ece0c4', eye: '#8a5a2a' }],
  ['nachtmammut', { fur: '#38334c', shag: '#221e32', tusk: '#cdd2e8', naegel: '#8a88a0', eye: '#9ab0ff', glow: 1 }]
]) tieReg3(id, TIE_MAMMUT3, Object.assign({ h: 2.401, form: 'mammut' }, C));
