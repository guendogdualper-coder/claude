'use strict';
// Bären in 3D (seit 16.26, Plan in docs/mobs-neu-plan.md): Braunbär, Kohlenbär, Eisbär, Nachtbär und Firnbär (die
// Bärenbosse Ursus, Brakkur und Bjarki haben eigene Modelle und kommen mit den Bossen). Bis 16.25 standen die Bären auf
// dem alten Vierbeiner: Kugelkopf ohne Hals, Strichaugen, lose Hauer vor dem Maul, jedes Bein ein steifer Stab.
// Jetzt: zwei Körper aus Blender (tools/blender/baer.py) mit demselben Skelett aus 27 Knochen wie Wolf und Katze –
// der Braunbär (Modell waldbaer) mit Schulterbuckel, kurzem dickem Hals und breitem Kopf mit Stirnabsatz, der Eisbär
// (Modell eisbaer) ohne Buckel, mit langem Hals, langem schmalem Kopf und großen Pfoten. Beide sind Sohlengänger mit
// fünf Zehen und langen Krallen, kleinen dunklen Augen mit Lid, runden Ohren und einem Unterkiefer, der aufgeht.
// Der Gang kommt aus drei-wolf.js mit dem Bärenprofil: Schritt in seitlicher Folge, bei mittlerem Tempo ein schneller
// Schritt statt Trab und ein schwerer Galopp (so laufen echte Grizzlys), die ganze Hintersohle setzt auf und rollt über
// die Ferse ab, die Vorderpfoten schwingen in einem Bogen nach außen und setzen leicht einwärts auf, der Leib wiegt
// von Seite zu Seite, der Kopf nickt mit jedem Vordertritt. Im Stand wittert der Bär mit erhobener Nase und pendelt mit
// dem Kopf; als Angriff richtet er sich auf, hebt die Pranken und schlägt sie mit offenem Maul nach vorn.

// Gangprofil des Bären (Bedeutung der Werte bei WOLF3_PR; dazu baer: eigener Angriff und eigenes Wittern, sohle:
// Hinterfuß als Sohlengänger, nicken: Kopf nickt mit den Vordertritten [Schritt, schneller Schritt, Galopp], aussen:
// Bogen der Vorderpfote nach außen, einwaerts: Vorderpfoten zeigen etwas nach innen, gang: Gangwechsel nach Tempo).
// Der „Trab“ ist ein schneller Schritt in derselben Folge mit weniger Stützzeit (höchstens zwei Pfoten am Boden), so
// jagt der Bär; erst deutlich schneller fällt er in einen schweren Galopp.
const BAER3_PR = {
  baer: true, sohle: true, gang: [0.7, 0.6, 2.2, 0.7], folge: [[0.25, 0.75, 0.5, 0], [0.25, 0.75, 0.5, 0], [0.45, 0.62, 0.85, 0]], sk: 0.92,
  duty: [0.7, 0.48, 0.36], tief: [0.01, 0.018, 0.03], bob: [0.006, 0.01, 0.012, 0.03],
  roll: [0.05, 0.04, 0.012], gier: [0.03, 0.022, 0], huefte: [0.06, 0.045, 0], beuge: [0.05, 0.08],
  hals: [0.1, 0.14, 0.18], kopf: [0.02, 0.05, 0.08], hecheln: 0.5, schnueffeln: 1, lift: [0.055, 0.075, 0.1],
  schulter: 0.012, blinzeln: 0.22, pause: [3, 4.5], nicken: [0.07, 0.05, 0], aussen: 0.16, einwaerts: 0.14,
  angriff: { duck: 0, zurueck: 0, vor: 0, hoch: 0, neigA: 0, neigS: 0, pz: 0, py: 0, pa: 0 }
};
// Stellen für den Gebietsschmuck (wolfFlair3) auf den Bärenkörpern; ohne Zapfen am Kinn (sähe beim Bären wie Hauer aus)
const BAER3_FL = {
  waldbaer: { rz: [0.2, 0.62], glut: [[0, 0.556, 0.72], [0.02, 0.006, 0.05]], kopf: [0.03, 0.6], bauch: [[0.07, 0.1, 0.8], [-0.07, -0.2, 0.75]] },
  eisbaer: { rz: [0.18, 0.62], glut: [[0, 0.556, 0.8], [0.018, 0.005, 0.05]], kopf: [0.03, 0.68], bauch: [[0.07, 0.1, 0.8], [-0.07, -0.2, 0.75]] }
};

function baer3(b, o, P) {
  // Eisbären: lange Gestalt (long 0.5) oder große Pfoten aus MON3_LOOK; alle anderen sind Braunbären
  const eis = !!(o.bigPaws || o.long === 0.5);
  const name = eis ? 'eisbaer' : 'waldbaer';
  const W = wolfDaten3(name);
  const an = W.an;
  const A = adder(b, P);
  const fur = o.fur;
  const belly = o.belly || lighter(fur, 0.15);
  const fc = new THREE.Color(fur);
  const hell = 0.3 * fc.r + 0.59 * fc.g + 0.11 * fc.b;
  // Farben der Masken (Mischfolge aus dem Modell): Rücken, Bauch, Schnauze, Läufe, Haarspitzen am Buckel, Ohren, Maul,
  // Schwarz (Nase, Lippen, Lidrand, Ballen). Der Braunbär hat dunkle Läufe und helle Spitzen am Buckel, der Eisbär ist
  // fast einfarbig, nur der Rücken etwas gelblicher (nicht beim dunklen Nachtbär, der dieselbe Vorgabe erbt)
  const farben = {
    fell: fur, ruecken: o.back && hell > 0.55 ? o.back : darker(fur, 0.1), bauch: mixColor(fur, belly, 0.55), schnauze: o.snout || lighter(fur, 0.18),
    dunkel: eis ? darker(fur, 0.08) : darker(fur, hell < 0.15 ? 0.25 : 0.4), spitze: eis ? null : lighter(fur, hell < 0.15 ? 0.2 : 0.32),
    ohr: darker(fur, eis ? 0.12 : 0.28), maul: '#5a2220', schwarz: '#141010'
  };
  A(blenderGeo3(name, farben), null, { bone: BQ.body, noShadow: true, ao: 0.12 });
  A(blenderGeo3(name + 'kiefer', { fell: mixColor(fur, belly, 0.4), bauch: belly, maul: '#7a3432', schwarz: '#141010' }), null, { bone: BQ_JAW, noShadow: true });
  A(blenderGeo3(name + 'schatten', { fell: '#000000' }), null, { bone: BQ.body, mat: 'shadow' });
  // Augen: eigene Scheiben auf der Hülle (Knochen 25), klein und dunkel; dunkle Augenfarben werden ein warmes Braun
  const eye = o.glow ? o.eye || '#ffcc4a' : eye3Bright(o.eye || '#3a2010');
  const ag = blenderGeo3(name + 'auge', { fell: '#0c0806', iris: eye, dunkel: darker(eye, 0.5), schwarz: '#0a0705', lid: o.angry ? '#0a0705' : null });
  A(ag, null, { bone: 25, mat: o.glow ? 'glow' : 'face', ao: 0 });
  const [E, AN, AU, AV, ea, eb] = an.auge;
  if (!o.glow) for (const sx of [-1, 1]) {
    const q = (k) => E[k] * (k ? 1 : sx) + (AU[k] * -0.28 * ea + AV[k] * 0.38 * eb + AN[k] * 0.0038) * (k ? 1 : sx);
    A(sphere3(0.0022, 6, 4), '#ffffff', { bone: 25, p: [q(0), q(1), q(2)], mat: 'glow', ao: 0 });
  }
  // Zähne: Eckzähne oben in der Lippe, untere im Kiefer; bei geschlossenem Maul verdeckt, beim Brüllen sichtbar.
  // Zunge im Maul
  const fO = an.fangOben, fU = an.fangUnten;
  for (const sx of [-1, 1]) {
    pointAt3(A, horn3(0.022, 0.0068, 5), '#f0e6d0', [sx * fO[0] * 0.8, fO[1] + 0.009, fO[2] - 0.02], [sx * 0.05, -1, 0.08], { bone: BQ.head, mat: 'face', shine: 0.4 });
    pointAt3(A, horn3(0.017, 0.006, 5), '#f0e6d0', [sx * fU[0] * 0.8, fU[1] - 0.006, fU[2] - 0.02], [sx * 0.04, 1, 0.1], { bone: BQ_JAW, mat: 'face', shine: 0.4 });
  }
  const zg = an.zunge;
  A(sphere3(1, 8, 6), '#a84a4a', { bone: BQ_JAW, p: [zg[0], zg[1] - 0.004, zg[2]], s: [0.026, 0.006, 0.06], mat: 'face' });
  // Krallen: vorn lang und gebogen (Braunbär hell, Eisbär dunkel und kürzer), hinten kurz; je Zehe eine
  const kc = eis ? '#2a2420' : '#d8ccb0';
  for (const L of W.beine) {
    const Z = L.front ? an.zehenV : an.zehenH;
    const lg = L.front ? (eis ? 0.03 : 0.045) : 0.022;
    for (const z of Z) {
      const p = [z[0] * L.sx, 0.024, z[2] + 0.014];
      pointAt3(A, horn3(lg, 0.0068, 4), kc, p, [0, -0.45, 1], { bone: L.foot, mat: 'face', shine: 0.3 });
    }
  }
  // Rücken und Flanken genau auf der Hülle; Teile hinter der Lende hängen an der Hüfte (Knochen 12)
  const r = blRoh3(BLENDER3[name]);
  const oben = (x, z) => blHoehe3(r, x, z);
  const hz = W.R[12][2];
  const kn = (z) => (z < hz ? 12 : BQ.body);
  const sattel = (x, z) => [kn(z), [x, oben(x, z), z]];
  const kr = an.krone;
  return {
    rig: W.rig, height: eis ? 0.84 : 0.92, family: 'beast', bodyY: 0.56, jaw: true, len: 0.5, bw: 1.2, hp: [0, 0.64, eis ? 0.74 : 0.66], legLen: 0.32,
    topY: oben(0, 0.1), accTops: blenderTops3(name, [[0.08, 0.14, 1.0], [-0.07, -0.24, 1.0]]), crownAt: [0, kr[1] + 0.03, kr[2]],
    wolf: { beine: W.beine, an, pr: BAER3_PR, modell: name, hz, fl: BAER3_FL[name], sattel, halsNeig: 0.13 }
  };
}
