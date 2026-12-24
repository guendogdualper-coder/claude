// Story-Szenen der goldenen Reihe (seit 16.56, docs/geschichte.md). Texte: js/daten/geschichte.js.
// Nach jedem abgegebenen Hauptauftrag (und beim Ankommen nach einem Reiseauftrag) erzählt eine kurze Szene, wie die
// Geschichte um Morvar, den Steinrufer, weitergeht: schwarze Kinobalken oben und unten, unten ein Kasten mit dem
// Sprecher und dem Text, der Buchstabe für Buchstabe erscheint. Die Szene hält nichts an – man läuft und kämpft weiter.
// Antippen zeigt den ganzen Satz oder die nächste Zeile, „Überspringen“ schließt sie, nach ein paar Sekunden geht es
// von selbst weiter. Jede Zeile steht auch im Chat und im Questfenster unter „Geschichte“ (storyChronicle).
// Einstellung „Story-Szenen“ (opts.story, Figur und Spiel): aus = nur Chat und Questfenster.

const storyQ = { list: [], on: null, timer: 0, tick: 0, el: null };

const storyTr = (s) => (typeof trText === 'function' ? trText(s) : s);

// Zeilen eines Auftrags (die Schattenseite hat in den gemeinsamen Kapiteln eigene)
function storyLines(main) {
  if (!main || typeof STORY === 'undefined') return null;
  const shadow = typeof myFaction === 'function' && myFaction() === 'schatten';
  return (shadow && STORY_SCHATTEN[main.id]) || STORY[main.id] || null;
}
// Sprecher '' ist der Älteste, bei dem der Auftrag endet (Reiseauftrag: der am Ziel)
function storySpeaker(main, who) {
  if (who) return who;
  const map = main.goal.type === 'talk' ? main.goal.map : main.map;
  const n = typeof elderOf === 'function' ? elderOf(map) : null;
  return n ? n.name : 'Älteste';
}

// nach einem Hauptauftrag (quests.js: finishMainQuest und Ankunft nach einer Reise)
function storyAfter(main) {
  const L = storyLines(main);
  if (!L) return;
  const rows = L.map(([who, text]) => ({ who: storySpeaker(main, who), text, chapter: main.chapterTitle }));
  for (const r of rows) ui.log(`${storyTr(r.who)}: „${storyTr(r.text)}“`, 'story');
  if (opts.story === false || (typeof game !== 'undefined' && !game.running)) return;
  storyQ.list.push(...rows);
  if (!storyQ.on) storyNext();
}

function storyEl() {
  if (storyQ.el) return storyQ.el;
  const css = document.createElement('style');
  css.textContent = `
#storyScene { position: fixed; inset: 0; z-index: 90; pointer-events: none; }
#storyScene .ss-bar { position: absolute; left: 0; right: 0; height: 7vh; max-height: 56px; background: #000; transition: transform .45s ease; }
#storyScene .ss-bar.top { top: 0; transform: translateY(-100%); }
#storyScene .ss-bar.bot { bottom: 0; transform: translateY(100%); }
#storyScene.in .ss-bar { transform: none; }
#storyScene .ss-box { position: absolute; left: 50%; bottom: calc(7vh + 18px); transform: translate(-50%, 12px); width: min(640px, 76vw);
  padding: 14px 18px 12px; border-radius: 14px; pointer-events: auto; cursor: pointer; opacity: 0; transition: opacity .35s ease, transform .35s ease;
  background: linear-gradient(180deg, rgba(20,16,12,.92), rgba(10,8,6,.95)); border: 1px solid rgba(214,178,98,.55);
  box-shadow: 0 8px 30px rgba(0,0,0,.55), inset 0 1px 0 rgba(255,230,170,.12); color: #f4ead6; }
#storyScene.in .ss-box { opacity: 1; transform: translate(-50%, 0); }
#storyScene .ss-chap { font-size: 11px; letter-spacing: .08em; text-transform: uppercase; color: #b8a47a; margin-bottom: 2px; }
#storyScene .ss-who { font-weight: 700; color: #f0c860; font-size: 15px; margin-bottom: 4px; }
#storyScene .ss-who.feind { color: #b8c4ff; text-shadow: 0 0 8px rgba(150,170,255,.6); }
#storyScene .ss-text { margin: 0; font-size: 15.5px; line-height: 1.45; min-height: 2.9em; font-style: italic; }
#storyScene .ss-foot { display: flex; justify-content: space-between; align-items: center; margin-top: 8px; gap: 10px; }
#storyScene .ss-hint { font-size: 11.5px; color: #9a8e78; }
#storyScene .ss-skip { pointer-events: auto; font: inherit; font-size: 12px; color: #e8dcc0; background: rgba(255,255,255,.08); border: 1px solid rgba(255,255,255,.18); border-radius: 999px; padding: 4px 12px; cursor: pointer; }
@media (max-height: 500px) {
  #storyScene .ss-bar { height: 5vh; }
  #storyScene .ss-box { bottom: calc(5vh + 8px); width: min(560px, 62vw); padding: 10px 14px 8px; }
  #storyScene .ss-text { font-size: 13.5px; min-height: 2.6em; }
  #storyScene .ss-who { font-size: 13.5px; margin-bottom: 2px; }
}`;
  document.head.appendChild(css);
  const el = document.createElement('div');
  el.id = 'storyScene';
  el.className = 'no-tr';
  el.hidden = true;
  el.innerHTML = '<div class="ss-bar top"></div><div class="ss-bar bot"></div><div class="ss-box" role="dialog" aria-live="polite">' +
    '<div class="ss-chap"></div><div class="ss-who"></div><p class="ss-text"></p>' +
    '<div class="ss-foot"><span class="ss-hint"></span><button type="button" class="ss-skip"></button></div></div>';
  document.body.appendChild(el);
  const box = el.querySelector('.ss-box');
  const stop = (e) => e.stopPropagation();
  for (const ev of ['pointerdown', 'touchstart', 'mousedown']) box.addEventListener(ev, stop, { passive: true });
  box.addEventListener('click', (e) => {
    e.stopPropagation();
    if (e.target.closest('.ss-skip')) return storyEnd();
    storyTap();
  });
  storyQ.el = el;
  return el;
}

// nächste Zeile zeigen (oder die Szene schließen)
function storyNext() {
  clearInterval(storyQ.tick);
  clearTimeout(storyQ.timer);
  const r = storyQ.list.shift();
  const el = storyEl();
  if (!r) return storyEnd();
  storyQ.on = r;
  const full = storyTr(r.text);
  const feind = /^(Morvar|Glasrabe|Stimme)$/.test(r.who);
  el.querySelector('.ss-chap').textContent = storyTr(r.chapter || '');
  const who = el.querySelector('.ss-who');
  who.textContent = storyTr(r.who);
  who.classList.toggle('feind', feind);
  el.querySelector('.ss-hint').textContent = storyTr(storyQ.list.length ? 'Antippen: weiter' : 'Antippen: schließen');
  el.querySelector('.ss-skip').textContent = storyTr('Überspringen');
  const p = el.querySelector('.ss-text');
  p.textContent = '';
  r.full = full;
  r.shown = 0;
  if (el.hidden) {
    el.hidden = false;
    requestAnimationFrame(() => el.classList.add('in'));
  }
  // Buchstabe für Buchstabe (etwa 45 je Sekunde), dann eine Lesepause und weiter
  storyQ.tick = setInterval(() => {
    r.shown = Math.min(full.length, r.shown + 2);
    p.textContent = full.slice(0, r.shown);
    if (r.shown >= full.length) storyDone(r);
  }, 44);
}
function storyDone(r) {
  clearInterval(storyQ.tick);
  clearTimeout(storyQ.timer);
  storyQ.el.querySelector('.ss-text').textContent = r.full;
  r.shown = r.full.length;
  storyQ.timer = setTimeout(storyNext, 2600 + r.full.length * 38);
}
function storyTap() {
  const r = storyQ.on;
  if (!r) return;
  if (r.shown < r.full.length) storyDone(r);
  else storyNext();
}
function storyEnd() {
  clearInterval(storyQ.tick);
  clearTimeout(storyQ.timer);
  storyQ.list.length = 0;
  storyQ.on = null;
  const el = storyQ.el;
  if (!el || el.hidden) return;
  el.classList.remove('in');
  setTimeout(() => { if (!storyQ.on) el.hidden = true; }, 450);
}

// Chronik fürs Questfenster: alle Szenen der schon erledigten Aufträge, nach Kapitel
function storyChronicle() {
  const q = questState();
  const list = mainQuestList().slice(0, q.main || 0);
  const out = [];
  let cur = null;
  for (const m of list) {
    const L = storyLines(m);
    if (!L) continue;
    if (!cur || cur.title !== m.chapterTitle) out.push((cur = { title: m.chapterTitle, rows: [] }));
    for (const [who, text] of L) cur.rows.push({ who: storySpeaker(m, who), text, quest: m.title });
  }
  return out;
}
function storyChronicleHtml() {
  const ch = storyChronicle();
  if (!ch.length) return '<p class="qw-empty">Noch keine Geschichte. Nimm beim Ältesten den ersten goldenen Auftrag an – nach jedem Auftrag geht sie ein Stück weiter.</p>';
  // neuestes Kapitel oben
  // schon übersetzt und als no-tr markiert: der Wörterbuch-Beobachter fände „Text.“ mit Anführungszeichen nicht
  return '<div class="qw-story no-tr">' + ch.slice().reverse().map((c, i) => `<details class="qs-ch"${i === 0 ? ' open' : ''}><summary>${storyTr(c.title)}</summary>` +
    c.rows.map((r) => `<p class="qs-row"><b class="${/^(Morvar|Glasrabe|Stimme)$/.test(r.who) ? 'feind' : ''}">${storyTr(r.who)}</b> <span>„${storyTr(r.text)}“</span></p>`).join('') +
    '</details>').join('') + '</div>';
}
