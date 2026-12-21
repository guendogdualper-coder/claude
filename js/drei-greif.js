'use strict';
// Greifen in 3D (seit 16.44, Plan in docs/mobs-neu-plan.md): der Sturmgreif aus dem Wolkenhort. Bis 16.43 stand er als
// einziger geflügelter Vierbeiner noch auf dem alten Bau: ein steifer Katzenleib mit zwei flachen, fledermausartigen
// Platten, die nur auf und ab wippten, dazu eine gelbe Schnauze. Jetzt: der Löwenkörper der Katzen (drei-katze.js,
// Modell raubkatze, mit der weißen Mähne) und Adlerflügel aus Blender (tools/blender/greif.py, Modell greiffluegel):
// Oberarm, Unterarm und Hand mit runder Flügelkante, zehn Hand- und zehn Armschwingen, Schirm-, Deck- und
// Schulterfedern und der Daumenfittich. Jede Handschwinge hängt an einem eigenen Knochen, je zwei Armschwingen und die
// Schirmfedern ebenso; angelegt (die Ruhelage der Knochen, resetBones) liegen die Federn wie ein geschlossener Fächer
// an der oberen Flanke, die Spitzen der Handschwingen über der Hüfte. Der Gang ist der der Katze (drei-wolf.js), dazu
// die Flügel: im Stand ab und zu ein Strecken mit zwei langsamen Schlägen, im Schritt und Trab angelegt, im Galopp halb
// offen und mitschlagend, beim Ausholen zum Sprung weit und flach offen, im Sprung ein Schlag nach unten.

// Gangprofil: das der Katze, dazu die Flügel (greif)
const GREIF3_PR = Object.assign({}, KATZE3_PR, { greif: true });

function greif3(b, o, P) {
  // Löwenkopf in seinen natürlichen Farben: die gelbe Schnauze der 2D-Zeichnung (dort ein Schnabel) passt nicht zum Löwen
  const res = katze3(b, Object.assign({}, o, { snout: null }), P);
  const d = BLENDER3.greiffluegel;
  const A = adder(b, P);
  const wing = o.wings || '#e8e0d0';
  const fur = o.fur;
  // Federn: Unterseite heller, Deckfedern etwas wärmer (zum Fell hin), Schwingenspitzen sturmgrau, Flügelkante zwischen
  // Feder und Fell
  A(blenderGeo3('greiffluegel', {
    fell: wing, unten: mixColor(wing, '#ffffff', 0.3), deck: mixColor(wing, fur, 0.2),
    spitze: mixColor(darker(wing, 0.62), '#3c4050', 0.35), arm: mixColor(wing, fur, 0.4)
  }), null, { bone: BQ.body, noShadow: true, ao: 0.1 });
  res.rig = rigOf(d.x.skelett);
  const FQ = d.x.falten;
  res.restQ = Object.keys(FQ).map((k) => [+k, new THREE.Quaternion(FQ[k][0], FQ[k][1], FQ[k][2], FQ[k][3])]);
  res.fk = d.x.fk;
  res.wolf.pr = GREIF3_PR;
  return res;
}

// Flügel je Bild (aus wolfAnim3): auf 0 angelegt bis 1 ganz offen, hoch hebt die Oberarme, schlag schlägt nach unten
// (Bogenmaß), nach: Unterarm und Hand folgen dem Schlag etwas später, vor zieht die Flügel nach vorn. Je Seite die
// Knochen aus fk: Oberarm, Unterarm, Hand, zehn Handschwingen, fünf Armschwingenpaare, Schirmfedern. Jede Feder öffnet
// mit ihrem Armknochen zugleich, so bleibt der Fächer beim Öffnen und Schließen geschlossen, bis er sich spreizt.
const _grQ3 = new THREE.Quaternion();
const _grZ3 = new THREE.Vector3(0, 0, 1);
const _grY3 = new THREE.Vector3(0, 1, 0);
const _grI3 = new THREE.Quaternion();
function greifFluegel3(a, B, auf, hoch, schlag, nach, vor) {
  const M = a.model;
  if (!M.restQ || !M.fk) return;
  const q = M.restMap || (M.restMap = new Map(M.restQ));
  const cl = (v) => Math.max(0, Math.min(1, v));
  const oa = cl(auf), ou = cl(auf * 1.15), oh = cl((auf - 0.06) / 0.94);
  for (let s = 0; s < 2; s++) {
    const sx = s ? -1 : 1;
    const K = M.fk[s];
    for (let j = 0; j < K.length; j++) {
      const bn = B[K[j]], rq = q.get(K[j]);
      if (!bn || !rq) continue;
      // Oberarm und Schirmfedern, Unterarm und Armschwingen, Hand und Handschwingen öffnen je gemeinsam
      const k = j === 0 || j === 18 ? oa : j === 1 || (j >= 13 && j <= 17) ? ou : oh;
      bn.quaternion.copy(rq).slerp(_grI3, k);
    }
    B[K[0]].quaternion.premultiply(_grQ3.setFromAxisAngle(_grZ3, sx * (hoch - schlag)));
    if (vor) B[K[0]].quaternion.premultiply(_grQ3.setFromAxisAngle(_grY3, -sx * vor));
    B[K[1]].quaternion.premultiply(_grQ3.setFromAxisAngle(_grZ3, sx * nach * 0.5));
    B[K[2]].quaternion.premultiply(_grQ3.setFromAxisAngle(_grZ3, sx * nach * 0.8));
  }
}
