// Rubrik „Zuhause“ fürs Wiki (geladen von tools/wiki-bauen.js, aufgerufen in tools/wiki-sammeln.js).
// Alle Zahlen kommen aus den Spieldaten (ZA, ZU, HOF, ZH, SAFT_REZEPTE, KOCH_REZEPTE), die Bilder aus dem Bauladen.
window.wikiZuhause = async function ({ add, pic, tbl, de, pc, tick }) {
  const p = game.player;
  const Z = zhState(p);
  Z.v = 2;
  Z.tut = 9;
  const zeit = (s) => (s < 60 ? s + ' s' : s < 3600 ? String(Math.round(s / 6) / 10).replace('.', ',') + ' min' : String(Math.round(s / 360) / 10).replace('.', ',') + ' h');
  // Bild aus dem Bauladen (in 3D entsteht es nach und nach)
  const laden = async (name, id, hs) => {
    for (let i = 0; i < 60; i++) {
      const u = zbvIcon(id, hs);
      if (u && u[0] !== '?') return pic(name, u);
      if (typeof zbvIconArbeit === 'function') zbvIconArbeit();
      await new Promise((r) => setTimeout(r, 60));
    }
    return null;
  };
  const ware = (id) => pic('ware-' + id, fangIconUrl(id));
  const klein = (id) => `<img src="${ware(id)}" alt="">`;
  // Bild, Anzahl und Name bleiben in einer Zeile
  const fest = (s) => `<span style="white-space:nowrap">${s}</span>`;
  const zutat = ([art, id, n]) => (art === 'zutat' && FANG[id] ? fest(`${klein(id)}${n} × ${FANG[id].name}`) : `${n} × ${KOCH_GRUPPE[id] ? KOCH_GRUPPE[id].name : id}`);
  // Gezeichnete Bilder (SVG) werden zu PNG, wie alle anderen
  const ausSvg = (name, svg, b) => new Promise((ok) => {
    const im = new Image();
    im.onload = () => {
      const c = document.createElement('canvas');
      c.width = b;
      c.height = Math.round((b * (im.naturalHeight || 1)) / (im.naturalWidth || 1));
      c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
      ok(pic(name, c.toDataURL('image/png')));
    };
    im.onerror = () => ok(null);
    im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  });
  // Reihe mit den Aussehen: [[Stufe, Name, Bildadresse], …]
  const reihe = (L) => `<div style="display:flex;flex-wrap:wrap;gap:8px;margin:10px 0">${L.filter((e) => e[2]).map(([n, name, u]) => `<figure style="margin:0;text-align:center"><img src="${u}" alt="${name || 'Stufe ' + n}" style="width:104px"><figcaption>Stufe ${n}</figcaption></figure>`).join('')}</div>`;
  const eintrag = (id, name, sub, html, img, mehr = {}) => add(Object.assign({ id: 'zuhause/' + id, cat: 'zuhause', group: 'Bauen und Leben', name, sub, answer: sub, text: '', sections: [{ title: '', html }], img, prio: 18 }, mehr));

  // --- Mainbase ---
  const haus = {};
  for (const n of [1, 5, 10, 15, 20]) {
    const B = zaBase(n);
    Z.mb = n;
    Z.hs = [-(B.w >> 1), -9, B.w, B.h, 0, 0, 0, 1, 0];
    haus[n] = await laden('mainbase-' + n, 'haus', Z.hs);
  }
  Z.mb = 20;
  await tick();
  eintrag('mainbase', 'Zuhause und Mainbase', `Dein eigenes Land ab Stufe ${ZH.minLevel}, die Mainbase hat ${ZA.base.length} Stufen`,
    `<p>Ab Stufe ${ZH.minLevel} hat jede Figur ein eigenes Stück Land. Hin kommst du mit dem Haus-Knopf an der kleinen Karte oder im Charakterfenster unter „Zuhause“. Am Anfang ist es leer: Haus, Wege, Mauern, Türme, Garten und Möbel stellst du selbst auf (Knopf „Bauen“). ` +
    `Tippst du etwas an, siehst du gleich, was du verbessern, umstellen oder drehen kannst. Mehr Land gibt es für Gold.</p><p>Die <b>Mainbase</b> ist dein Haus. Mit jeder Stufe wird sie schöner, und du darfst mehr und bessere Türme bauen. Ab Stufe 5 braucht deine Figur das Vierfache als Stufe – die letzte Stufe also Stufe ${zaLv(20)}.</p>` +
    `<p>Auf Stufe 5, 10, 15 und 20 bekommt sie ein ganz neues Aussehen:</p>` + reihe([1, 5, 10, 15, 20].map((n) => [n, zaBase(n).name, haus[n]])) +
    tbl(['Stufe', 'Name', 'Gold', 'Bauzeit', 'ab Spielerstufe'], ZA.base.map((B, i) => [String(i + 1), B.name, i ? de(B.gold) : 'kostenlos', zeit(B.s), String(Math.max(ZH.minLevel, zaLv(i + 1)))])),
    haus[10], { prio: 24, tags: 'zuhause haus mainbase base bauen grundstück land hauptgebäude housing eigenes haus' });

  // --- Verteidigung ---
  const mauern = [];
  for (let i = 1; i <= ZU.stufen.length; i++) mauern.push([i, ZU.stufen[i - 1].name, await laden(i === 3 ? 'mauer' : 'mauer-' + i, 'mauer@' + i)]);
  eintrag('mauern', 'Mauern und Tore', `${ZU.stufen.length} Stufen von Holz bis Seelenstein`,
    `<p>Mauern ziehst du im Bauladen unter „Verteidigung“ in einem Zug, Tore sind der Durchgang. Jede Mauerstufe hält mehr aus, der Ausbau gilt für alle Mauern auf einmal. Was bei einer Welle kaputtgeht, reparierst du danach für Gold.</p>` + reihe(mauern) +
    tbl(['Stufe', 'Name', 'hält Treffer', 'Gold je Stück', 'Ausbau für alle', 'ab Mainbase'], ZU.stufen.map((S, i) => [String(i + 1), S.name, String(S.hp), de(S.preis), S.auf ? de(S.auf) : '–', String(S.ws)])),
    mauern[2][2], { group: 'Verteidigung', tags: 'mauer mauern wand tor zaun verteidigung palisade' });
  for (let i = 0; i < ZU.arten.length; i++) {
    const A = ZU.arten[i];
    // seit 16.70: zwanzig Stufen (Wasserspender zehn), alle fünf Stufen ein neues Aussehen
    const L = zuTTafel(i);
    const wasser = A.id === 'wasser';
    const looks = [];
    for (let f = 0; f < A.stufen.length; f++) looks.push([ZU.formAb[f], A.stufen[f].name, await laden(f === Math.min(2, A.stufen.length - 1) ? 'turm-' + A.id : `turm-${A.id}-${ZU.formAb[f]}`, `turm${i}:${f + 1}`)]);
    const km = (n) => String(n).replace('.', ',') + ' Felder';
    eintrag('turm-' + A.id, A.name, `${L.length} Stufen, ab Mainbase ${L[0].ws} · ${A.text}`,
      `<p>${A.text.charAt(0).toUpperCase() + A.text.slice(1)}. Aufstellen kannst du ihn im Bauladen ab Mainbase Stufe ${L[0].ws}${A.je ? `, höchstens ${A.je} davon` : ''}. ${wasser ? 'Er schießt nicht, sondern gießt.' : 'Auf der Karte des Turms lernst du außerdem Skills wie Schussrate, Reichweite und Schaden.'} ` +
      `Auf Stufe ${ZU.formAb.slice(1, A.stufen.length).join(', ').replace(/, (\d+)$/, ' und $1')} bekommt er ein neues Aussehen.</p>` + reihe(looks) +
      tbl(wasser ? ['Stufe', 'Name', 'Gold', 'ab Mainbase', 'gießt so weit'] : ['Stufe', 'Name', 'Gold', 'ab Mainbase', 'Reichweite', 'hält Treffer'],
        L.map((S) => (wasser ? [String(S.st), S.name, de(S.preis), String(S.ws), km(S.giess)] : [String(S.st), S.name, de(S.preis), String(S.ws), km(S.reich), String(S.hp)]))),
      looks[Math.min(2, looks.length - 1)][2], { group: 'Verteidigung', tags: 'turm türme verteidigung abwehr ' + A.kurz + ' ' + A.stufen.map((S) => S.name).join(' ') });
    await tick();
  }
  const wellen = [1, 5, 10, 15, 20, 25, 30, 36].filter((n, i, a) => i === 0 || wlZahl(n) > wlZahl(a[i - 1]));
  eintrag('wellen', 'Wellen und Überfälle', 'Du bestimmst selbst, wann die Plünderer kommen',
    `<p>Mit „Welle“ holst du dir einen Überfall auf dein Zuhause, wann du willst. Du kannst die nächste Welle nehmen oder eine frühere noch einmal spielen. Vorher siehst du, wer kommt. Die Plünderer kommen in mehreren Horden und greifen Mauern, Türme und das Haus an. Türme und du selbst halten sie auf. ` +
    `Jede neue Welle bringt Erfahrung und Gold, dazu bis zu drei [[zuhause/sterne|Sterne]]. Fällt das Haus, ist nichts verloren: Du reparierst es einfach.</p>` +
    tbl(['Welle', 'Plünderer'], wellen.map((n) => [String(n), String(wlZahl(n))])) + `<p>Mehr als ${WL.max} werden es nie. Wer möchte, stellt ein, dass Wellen auch von selbst kommen.</p>`,
    await laden('turm-voll', 'turm0:5'), { group: 'Verteidigung', tags: 'welle wellen überfall plünderer raid angriff verteidigen horde' });
  if (typeof ZST !== 'undefined') {
    const truhen = [];
    for (let i = 1; i <= 4; i++) truhen.push(await ausSvg('truhe-' + i, zstTruheBild(i, true), 220));
    const truhe = (i) => fest(`<img src="${truhen[i - 1]}" alt="">${ZST_ART[i].name}`);
    eintrag('sterne', 'Sterne und Truhen', 'Je heiler dein Zuhause bleibt, desto mehr Sterne bringt eine Welle',
      `<p>Jede Welle hat drei Sterne: einen, wenn du sie abwehrst, einen, wenn die Mainbase am Ende noch mindestens 50 % Leben hat, und einen, wenn nichts zerstört wurde – keine Mauer, kein Tor, kein Turm und kein Beet. ` +
      `Was du einmal hast, behältst du, und fehlende Sterne kannst du jederzeit nachholen. Im Fenster „Wellen“ siehst du bei jeder Welle, was dir noch fehlt.</p>` +
      `<p>Hat eine Welle zum ersten Mal alle drei Sterne, bekommst du eine Truhe. Truhen warten, bis du sie öffnest.</p>` +
      tbl(['Truhe', 'dafür gibt es sie', 'das ist drin'], [
        [truhe(1), 'drei Sterne in einer Welle', 'Gold, Samen und manchmal ein Saft'],
        [truhe(2), 'drei Sterne in jeder fünften Welle', 'viel Gold, mehr Samen, ein guter Saft, dazu Verstärkungen oder Seelensplitter'],
        [truhe(3), 'alle drei [[zuhause/aufgaben|Tagesaufgaben]]', 'Gold, Samen und manchmal ein Saft'],
        [truhe(4), 'sieben geschaffte Tage', 'sehr viel Gold, viele Samen, zwei gute Säfte, Seelensplitter und ein Erfahrungsring']
      ]) + `<p>In der Bestenliste zeigt der Reiter „Sterne“, wer die meisten hat.</p>`,
      truhen[0], { group: 'Verteidigung', tags: 'stern sterne truhe truhen kiste welle wellen belohnung bestenliste rangliste' });
    eintrag('aufgaben', 'Tagesaufgaben zu Hause', 'Jeden Tag drei kleine Aufgaben mit Gold, Erfahrung und einer Truhe',
      `<p>Steht deine Mainbase, warten daheim jeden Tag drei kleine Aufgaben: eine im Garten, eine bei den Wellen und eine beim Bauen und Sammeln. Zum Beispiel Möhren ernten, eine Welle abwehren oder etwas verbessern. ` +
      `Jede bringt sofort Gold und Erfahrung, und für alle drei gibt es eine Tagestruhe.</p>` +
      `<p>Passt dir eine Aufgabe nicht, tauschst du sie gegen eine andere, einmal am Tag. Nach sieben geschafften Tagen bekommst du die Wochentruhe. Die Tage müssen nicht hintereinander liegen – wer Pause macht, verliert nichts.</p>` +
      `<p>Du findest sie am Handy oben neben der Mainbase, am PC im Kasten „Dein Zuhause“.</p>`,
      truhen[2], { tags: 'aufgabe aufgaben tagesaufgabe tagesaufgaben täglich quest truhe tagestruhe wochentruhe belohnung zuhause' });
  }

  // --- Garten ---
  eintrag('garten', 'Garten und Beete', `${ZH.saat.length} Pflanzen für Küche und Saftpresse – sie wachsen nur mit Wasser`,
    `<p>Beete stellst du im Bauladen unter „Ressourcen“ auf. Tippst du ein Beet an, wählst du gleich den Samen aus deinem Inventar. Samen verkauft die Gärtnerin in jeder Stadt, und jede Ernte gibt ein bis zwei zurück. <b>Ohne Wasser steht das Wachstum still:</b> Gieß selbst oder stell einen Wasserblock (für fünf Beete) oder einen Wasserspender daneben.</p>` +
    tbl(['Pflanze', 'wächst in', 'Ernte', 'Samen', 'ab Gartenstufe'], ZH.saat.map((S) => [fest(`${klein(S.ernte)}${S.name}`), zeit(S.min * 60), `${S.n} Stück`, de(S.kauf) + ' Gold', String(S.gs || 1)])),
    ware('moehre'), { tags: 'garten beet beete pflanzen samen ernte gießen wasser gemüse obst ' + ZH.saat.map((S) => S.name).join(' ') });

  // --- Ressourcen ---
  const M = ZA.mine;
  eintrag('goldmine', 'Goldmine', `${M.std.length} Stufen, sammelt von selbst Gold – auch, wenn du nicht spielst`,
    `<p>Steht im Bauladen unter „Ressourcen“. Das Lager fasst ${M.lager} Stunden, ein Tipp auf die Mine sammelt alles ein.</p>` +
    reihe(await Promise.all([1, 5, 9, 13, 17].map(async (n) => [n, '', await laden('goldmine-' + n, `goldmine:L${n}F3`)]))) +
    tbl(['Stufe', 'Gold je Stunde', 'kostet', 'Bauzeit'], M.std.map((g, i) => [String(i + 1), de(g), de(M.gold[i]), zeit(M.s[i])])),
    await laden('goldmine', 'goldmine:L12F2'), { tags: 'goldmine mine gold farmen passiv einkommen' });
  if (typeof HOF !== 'undefined') eintrag('bauernhof', 'Bauernhof', 'Hühner, Bienen und Kühe liefern Eier, Honig und Milch – auch, wenn du nicht spielst',
    `<p>Steht im Bauladen unter „Ressourcen“ (ab Mainbase Stufe ${HOF.mb[0]}). Das Lager fasst ${HOF.lager} Stunden, ein Tipp auf den Hof sammelt alles ein. Aus Eiern, Milch und Honig werden Säfte an der [[zuhause/saftpresse|Saftpresse]] und Gerichte an der Kochstelle.</p>` +
    tbl(['Stufe', 'Eier je Stunde', 'Honig', 'Milch', 'kostet', 'ab Mainbase', 'Bauzeit'], HOF.std.map((w, i) => [String(i + 1), ...w.map((n) => (n ? String(n) : '–')), de(HOF.gold[i]), String(HOF.mb[i]), zeit(HOF.s[i])])),
    await laden('bauernhof', 'hof:L7F2'), { tags: 'bauernhof farm hof huhn hühner eier biene bienen honig kuh kühe milch stall' });

  // --- Säfte und Gerichte ---
  if (typeof SAFT_REZEPTE !== 'undefined') {
    eintrag('saftpresse', 'Saftpresse und Säfte', `${SAFT_REZEPTE.length} Säfte, jeder wirkt eine Stunde`,
      `<p>Die Saftpresse steht im Bauladen unter „Ressourcen“. Tipp sie an, wähl einen Saft und drück „Pressen“. Trinken kannst du ihn dort oder unterwegs im Inventar unter „Vorräte“. Es wirkt immer nur ein Saft, eine Mahlzeit darf zusätzlich wirken. Die Stunde zählt nur, während du spielst. Im PvP helfen Säfte nicht.</p>` +
      tbl(['Saft und Wirkung (1 Stunde)', 'Zutaten'], SAFT_REZEPTE.map((R) => [`${fest(`${klein(R.id)}<b>${R.name}</b>`)}<br>${saftText(R.w).split(' · ').map(fest).join(' · ')}`, R.zut.map(zutat).join('<br>')])),
      await laden('saftpresse', 'presse'), { prio: 22, tags: 'saft säfte saftpresse presse trinken buff erfahrung xp intelligenz gold ' + SAFT_REZEPTE.map((R) => R.name).join(' ') });
  }
  if (typeof KOCH_REZEPTE !== 'undefined') {
    const zeile = (R) => [`${klein(R.id)}<b>${R.name}</b><br>${kochWirkungText(R.w).split(' · ').map(fest).join(' · ')}`, String(R.stufe), R.zut.map(zutat).join('<br>')];
    eintrag('gerichte', 'Kochen und Gerichte', `${KOCH_REZEPTE.length} Gerichte – aus eigener Ernte wirken sie eine Stunde`,
      `<p>Gekocht wird an der Kochstelle in jeder Stadt, zu Hause oder am Lagerfeuer. Mit jedem Gericht steigt deine Kochstufe. Es wirkt immer nur eine Mahlzeit, ein [[zuhause/saftpresse|Saft]] darf zusätzlich wirken.</p>` +
      `<h3>Aus eigener Ernte (1 Stunde)</h3>` + tbl(['Gericht und Wirkung', 'ab Kochstufe', 'Zutaten'], KOCH_REZEPTE.filter((R) => R.garten).map(zeile)) +
      `<h3>Mit Fisch und Zutaten der Fischerin (30 Minuten)</h3>` + tbl(['Gericht und Wirkung', 'ab Kochstufe', 'Zutaten'], KOCH_REZEPTE.filter((R) => !R.garten).map(zeile)),
      ware('erntefestmahl'), { tags: 'kochen gericht gerichte rezept rezepte essen mahlzeit buff kochstelle lagerfeuer ' + KOCH_REZEPTE.map((R) => R.name).join(' ') });
  }
};
