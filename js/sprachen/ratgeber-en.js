// Antworten der Ratgeberin auf Englisch (seit 16.75, docs/sprachen.md).
//
// Geladen wird diese Datei erst, wenn jemand das Fenster der Ratgeberin in einer anderen Sprache als Deutsch öffnet
// (rgEnHolen in js/ratgeber.js). Schlüssel ist die deutsche Frage, genau so geschrieben wie in RATGEBER_WISSEN. Fehlt
// eine Frage hier, zeigt das Fenster die deutsche Antwort. Ob alles da ist und welche deutsche Antwort sich seit der
// Übersetzung geändert hat, zeigt: node tools/sprachen/ratgeber.js
//
// w         { deutsche Frage: { q: Frage, k: Stichwörter für die Suche, a: Antwort } } – die Antwort ist HTML oder eine
//           Funktion, die HTML liefert (sie bekommt den deutschen Eintrag, z. B. für dessen z)
// schritte  Texte des Leitfadens „Erste Schritte“ in der Reihenfolge von RATGEBER_SCHRITTE
// stop      Füllwörter der Suche · syn: andere Wörter für dasselbe (geschrieben wie nach rgNorm)
//
// Platzhalter {n:rolle} und {k:aktion} wie im Deutschen. Namen aus den Spieldaten immer mit t(…): So stehen sie auch in
// Französisch, Japanisch … so da, wie sie im Spiel heißen. Zahlen englisch (1,200 und 4.5).
(() => {
  // --- kleine Helfer für Antworten, die Zahlen und Namen aus den Spieldaten lesen ---
  const n = (x) => Math.round(x).toLocaleString('en-US');
  const p = (x) => Math.round(x * 100) + '%';
  const t = (x) => trText(String(x == null ? '' : x));
  // Wirkung eines Gerichts oder Safts („Lebensregeneration +0,3 %“) mit englischen Zahlen
  const wirk = (x) => t(x).replace(/(\d),(\d)/g, '$1.$2').replace(/(\d) %/g, '$1%');
  const liste = (l) => (l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1]);
  const karte = (id) => WORLD_MAPS.find((m) => m.id === id) || { name: '', minLevel: 1 };
  // Uhrzeiten wie überall im englischen Spiel mit 24 Stunden, immer in der Zeitzone des Geräts
  const zwei = (x) => String(x).padStart(2, '0');
  const uhr = (h) => `${h}:00`;
  const ortszeit = (ms) => { const d = new Date(ms); return `${zwei(d.getHours())}:${zwei(d.getMinutes())}`; };
  const dauer = (ms) => { const m = Math.ceil(ms / 60000), h = Math.floor(m / 60); return m < 60 ? `${m} min` : `${h} h${m % 60 ? ` ${m % 60} min` : ''}`; };
  // Weltbosse: jede volle Runde eines Tages (weltboss.js)
  const wbZeiten = () => {
    const d = new Date(), von = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
    const l = [];
    for (let z = Math.ceil((von - WB.offset) / WB.every) * WB.every + WB.offset; z < von + 24 * 3600e3; z += WB.every) l.push(ortszeit(z));
    return `in your time zone at ${liste(l)}`;
  };
  // Stadt-Angriffe: die nächsten drei (stadtangriff.js)
  const stadtZeiten = () => {
    let k = 2 * Math.floor((Date.now() - ANGRIFF.shift) / ANGRIFF.period);
    while (angStartOf(k) <= Date.now()) k++;
    return liste([k, k + 1, k + 2].map((x) => ortszeit(angStartOf(x))));
  };
  // Grenzschlacht: feste Zeiten nach Weltzeit (gilden-inhalte.js)
  const schlachtZeiten = () => { const d = new Date(); return liste(GS.times.map(([h, m]) => ortszeit(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), h, m)))); };

  const w = {
    // --- Erste Schritte ---
    'Ich bin neu – was soll ich als Erstes machen?': {
      q: "I'm new – what should I do first?",
      k: "start begin beginner new noob first steps what to do help tutorial how do i start getting started",
      a: "Talk to <b>{n:aeltester}</b> in {stadt} (golden “!” above the head) and accept the main quest. Then go out through the gate and hunt your first monsters. " +
        "The golden arrow next to your character always shows you the way to the next goal. My guide “First Steps” explains everything one step at a time."
    },
    'Wo bekomme ich die Hauptquest?': {
      q: "Where do I get the main quest?",
      k: "main quest mission story chapter elder quest task",
      a: "From the elder: <b>{n:aeltester}</b> in {stadt}, the Camp Elder on the other maps. A golden “!” means a new quest, a golden “?” means you can turn it in. " +
        "Your current quest is shown at the top right below the map, and all quests in the quest window ({k:quests} key)."
    },
    'Was zeigt der goldene Pfeil an meiner Figur?': {
      q: "What does the golden arrow next to my character show?",
      k: "arrow golden way goal navigation find where to go direction track tracking waypoint",
      a: "It points the way to the goal of the quest you are tracking, with its name and distance. Choose which quest it follows in the quest window ({k:quests} key) with “Track”."
    },
    'Wo bekomme ich Tränke?': {
      q: "Where do I get potions?",
      k: "potion potions heal healing hp health mana dragon blood moon dew buy merchant heal myself",
      a: "From <b>{n:haendler}</b>. Drink HP potions (Dragon Blood) with the red button ({k:potHp} key) and mana potions (Moon Dew) with the blue one ({k:potMp} key). They come in four sizes: S, M from level 10, XL from 25 and XXL from 55 (the old size L became XL). " +
        "The key automatically uses the smallest size that fills up what is missing. Monsters and Soulstones drop potions too."
    },
    'Ich bin gestorben – was nun?': {
      q: "I died – now what?",
      k: "death dead die died dying revive respawn restart lose lost experience penalty",
      a: "You can wake up safely in town right away without losing anything. Or you wait 5 seconds and restart on the spot: that costs a little experience and you get up with half your HP."
    },
    'Bin ich in der Stadt sicher?': {
      q: "Am I safe in town?",
      k: "safe town city wall camp protection attack monsters follow gate safe zone",
      a: "Yes. Monsters don't attack you inside the city wall of {stadt} or in any town or camp. They don't follow you through the gates either."
    },
    'Was bedeutet die Farbe der Stufe über einem Monster?': {
      q: "What does the color of the level above a monster mean?",
      k: "color colour level gray grey white yellow red monster dangerous strong weak",
      a: "Gray: much weaker than you (hardly any experience). White: a good match. Yellow: a bit stronger. Red: dangerous. " +
        "For each level a monster is above you, it takes 8% less damage and hits 7% harder – it's best to hunt monsters at your level or just above it."
    },
    'Wo kann ich Sachen verkaufen?': {
      q: "Where can I sell items?",
      k: "sell selling gold get rid of bag full merchant vendor inventory junk trash things stuff",
      a: "Near any merchant: {n:haendler}, {n:waffen}, {n:ruestung}, {n:alchemist} or {n:schmied}. Open your inventory ({k:inv} key), tap “Sell multiple”, pick the items " +
        "(or use “Whole page” / “Unusable”) and confirm. The selling price is shown in the info box of each item."
    },
    'Was ist die Tagesbelohnung?': {
      q: "What is the Daily Reward?",
      k: "daily reward login bonus every day gift streak experience ring heros chest epic",
      a: "Once a day you can claim a reward ({k:daily} key or the “Daily Reward” button). Seven days in a row make a streak: " +
        "day 1 potions (one size larger), day 2 an <b>Experience Ring</b> (+25% experience for one hour; an Aether Core at level 80), day 3 Skill Books, or scrolls from level 40, " +
        "day 4 Enhancements and Switchers, day 5 Blessing Scrolls, day 6 rare smithing materials (Rare Enhancement, Star Stone, Aether Core) and day 7 the <b>Hero's Chest</b> with an epic item for your class. " +
        "What exactly is inside depends on your level (1–19, 20–39, 40–59, 60–79, 80). Bow Ninjas also get arrows. If you skip a day, you start again at day 1. " +
        "For books and the epic item you need free slots in your bag – otherwise the reward waits until you have made room."
    },
    'Gibt es ein Wiki zum Nachschlagen?': {
      q: "Is there a wiki where I can look things up?",
      k: "wiki look up lexicon database list monsters location loot website page",
      a: "Yes, the Seelenstein Wiki: classes and skills, all maps, monsters with location and loot, Soulstones, dungeons, gear, NPCs and the main quest – with its own search. So far it is only in German. " +
        "You'll find it at the very bottom of my window, on the start screen and in the help ({k:help} key)."
    },
    'Seid ihr auf Discord?': {
      q: "Are you on Discord?",
      k: "discord server community players find teammates news updates invite link",
      a: "Yes, at <b>seelenstein.online/discord</b>: find players to team up with, read the latest updates and report bugs – in English and German. " +
        "You'll find the “💬 Discord” button on the start screen, in the help ({k:help} key) and in the settings ({k:opts} key)."
    },
    'Wo sehe ich meine Werte?': {
      q: "Where can I see my stats?",
      k: "stats character window attack armor hp strength show attributes status",
      a: "In the character window ({k:char} key): on the “Status” page you spend your points, under “Skills” you raise your skills, and “Stats” shows attack, armor, HP, critical hits, speed and more."
    },
    'Wie werde ich schnell stärker?': {
      q: "How do I get stronger fast?",
      k: "stronger fast level up leveling tips better progress farm farming grind power level up fast level faster quick quickly",
      a: "Hunt monsters at your level (gray ones give hardly any experience), do the main quest, put Stat Points into your main stat and raise your skills. " +
        "Swap your gear for better pieces and have the Blacksmith upgrade it. Soulstones give a lot of experience and loot, and you get more experience in a party."
    },

    // --- Sinn des Spiels ---
    'Was ist der Sinn des Spiels?': {
      q: "What is the point of the game?",
      k: "point goal purpose what is it about game what do you do here story idea boring",
      a: "Seelenstein is a role-playing game about hunting and growing stronger: defeat monsters, climb level after level, find gear and improve it at the Blacksmith, break Soulstones. " +
        "The main quest leads you through all maps chapter by chapter, up to the final bosses. It's most fun together: parties, guilds, dungeons and the Tournament Arena."
    },
    'Was kann ich machen, wenn ich weit oben bin?': {
      q: "What can I do once I reach the top (endgame)?",
      k: "endgame end max high level what next goal long term legendary champion soul levels daily tasks world boss level 80",
      a: "The level cap is 80, and there is gear up to +20, epic and legendary items, final bosses with five players, instances such as the Throne of the Underworld, a rank in the Tournament Arena up to Champion and a new best wave in the Trial Arena. " +
        "Level 80 is not the end: <b>Soul Levels</b> (up to 100, each gives one point), three <b>Daily Tasks</b> every day and three <b>Weekly Tasks</b> every week with chests, and a <b>World Boss</b> on a Lv 80 map every three hours."
    },
    'Wie hoch ist die Höchststufe?': {
      q: "What is the level cap?",
      k: "level cap max level maximum highest level 80 limit what level can i get to",
      a: () => `Level ${MAX_LEVEL}. Each level needs more experience than the one before.`
    },
    'Wie bekomme ich Erfahrung (EP)?': {
      q: "How do I get experience (XP)?",
      k: "experience xp exp leveling level up points gain xp earn",
      a: "From monsters, Soulstones and quests. Monsters that are much weaker than you give hardly any experience – then move on to the next area. In a party, every member nearby gets a little more."
    },
    'Wie komme ich an Gold?': {
      q: "How do I get gold?",
      k: "gold money rich earn coins farm gold pouch drop loot monster make gold fast gold fast quick quickly",
      a: "Every monster drops gold – the higher its level, the more. Tough monsters, dungeons, night monsters and elites give a bit more, and now and then a <b>Gold Pouch</b> with five times as much drops. " +
        "Monsters far below your level give hardly any gold. Soulstones give a lot, the Stone of Greed even three times as much; bosses have their own loot on top. In a party the gold from monsters is shared (everyone gets their share plus 10% for each additional member nearby). " +
        "The Trial Arena brings the most gold per hour. Then there are quests, selling to merchants, the Daily Reward and the Auction House. " +
        "The <b>More gold</b> bonus on helmet, shoulders, cloak, belt or shoes increases the gold from monsters and Soulstones."
    },
    'Gibt es Tag und Nacht?': {
      q: "Is there day and night?",
      k: "day night dark time night monsters night hunt nightwalker dusk dawn",
      a: "Yes, based on the real time and the same for everyone: one round lasts 20 minutes – 10 minutes of day, 1 minute of dusk, 8 minutes of night, 1 minute of dawn. Below the map, next to the sun or moon, you can see how long it takes until the next change. " +
        "At night, night monsters join in. The Nightwalkers on the other maps give you Night Hunts; in Kazehana (map 1) there are none."
    },

    // --- Steuerung ---
    'Welche Tasten gibt es am PC?': {
      q: "Which keys are there on PC?",
      k: "keys keyboard pc computer bindings hotkeys shortcuts wasd controls open inventory button buttons",
      a: () => "Move with <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> or the arrow keys, <kbd>Esc</kbd> closes windows. And these (your current key bindings):" +
        `<ul class="rg-keys">${KEY_ACTIONS.map((x) => `<li>${rgKey(x.id)} ${trText(x.label)}</li>`).join('')}</ul>`
    },
    'Kann ich die Tasten ändern?': {
      q: "Can I change the keys?",
      k: "keys change bindings keyboard rebind customize keybind hotkeys key bindings change keys",
      a: "Yes: Settings ({k:opts} key) → “Key Bindings” tab. Every action can be rebound, only movement (WASD and arrows) and Esc are fixed. The bindings apply to this device."
    },
    'Wie steuere ich am Handy?': {
      q: "How do I play on my phone?",
      k: "phone smartphone touch mobile iphone android tablet controls move joystick tap",
      a: "Touch the left half of the screen and drag – the joystick for moving appears there. On the right, hold down the attack button. Tap skills to use them; " +
        "for skills with a target spot, tap the skill and then the ground. Hold down Ice Beam and Bloodsucker. The game is played in landscape mode."
    },
    'Wie greife ich an und wähle ein Ziel?': {
      q: "How do I attack and pick a target?",
      k: "attack target select aim hit space click focus soulstone range basic attack fly through projectile",
      a: "Hold [[{k:attack}|the attack button]]: if no monster is in range, you run to the nearest one. " +
        "[[{k:target} picks the next target. A left click on a monster attacks it, a right click only selects it.|Tap a monster to make it your target.]] " +
        "A target picked this way stays your focus: basic attacks and skills go to it as long as it is in range – even a Soulstone while its monsters come running. " +
        "Projectiles, arrows and lightning fly through the monsters in front of it and hit only your focus; area spells still hit everything where they land. " +
        "The basic attack reaches 310 for the Mage, 300 for the Shaman, 290 for the Necromancer with a staff and 680 with the bow."
    },
    'Was macht der AUTO-Knopf (Auto-Angriff)?': {
      q: "What does the AUTO button do (auto attack)?",
      k: "auto attack autoattack automatic keep attacking focus click tap button fly through",
      a: "It turns auto attack on and off (on PC to the right of the skill bar, on your phone to the left of the HP potion, also under Settings → Controls; saved per device). " +
        "When it is on, you click or tap a monster or a Soulstone once: your character walks into range and keeps hitting it with the basic attack, and skills go to the same target. " +
        "The focus doesn't change – not even when other monsters attack you or stand in the way: shots and spells fly through them to the target. " +
        "It ends when the target is defeated, when you pick another target, move yourself or press Esc. When it is off, every attack is a single one as usual."
    },
    'Kann ich mit der Maus laufen?': {
      q: "Can I move with the mouse?",
      k: "mouse click move walk run click to move",
      a: "Yes: left-click the ground to walk there, or hold the button to follow the mouse pointer. Keys, the joystick or an attack take over again right away."
    },
    'Wie spreche ich mit Leuten in der Stadt?': {
      q: "How do I talk to people in town?",
      k: "talk speak npc person trade villager interact",
      a: "Walk up close and [[press {k:interact} or click the person|tap the talk button (it shows “Trade” or “Quest”, for example) or the person]]."
    },
    'Was sind die freien Plätze 7 und 8?': {
      q: "What are the free slots 7 and 8?",
      k: "free slots quick bar 7 8 assign hotbar quickslot",
      a: "Two free slots in the skill bar (per character). Put a skill there (a buff, for example), the Ultimate or an action – potion, horse, target, talk, map or a window. " +
        "Tap an empty slot, or use a long press or a right click, to open the selection."
    },
    'Kann ich Fertigkeiten in der Leiste umsortieren?': {
      q: "Can I rearrange the skills in the bar?",
      k: "rearrange sort skill bar swap move order skills",
      a: "Yes: hold down a skill and drag it to another slot, or tap the other slot – the two swap places."
    },
    'Wie öffne ich die große Karte?': {
      q: "How do I open the big map?",
      k: "map minimap big map find orientation world map open map button key",
      a: "[[Press {k:map} or click the small map|Tap the small map]]. There you see quest goals, Soulstones and dungeon entrances (colored squares) and me as a blue “?”."
    },
    'Wie schreibe ich im Chat?': {
      q: "How do I write in the chat?",
      k: "chat write message talk global guild local speech bubble",
      a: "With [[{k:chat} or |]]the speech bubble button. Pick a tab at the top of the chat: Global (everyone in the channel), Guild (only your guild), Local (only players nearby) and System (messages from the game)."
    },
    'Kann ich das Spiel als App installieren?': {
      q: "Can I install the game as an app?",
      k: "app install home screen homescreen iphone android fullscreen download",
      a: "Yes, on the start screen with “📲 Install as App”. iPhone: in Safari, Share → “Add to Home Screen”, then start it from the icon. Android (Chrome): menu ⋮ → “Install app”."
    },
    'Kann ich die Oberfläche verschieben?': {
      q: "Can I move the interface around?",
      k: "hud interface ui move customize size layout buttons",
      a: "Yes: Settings ({k:opts} key) → “Character and Game” → “Customize HUD”. There you can move the HP display, map, skill bar, chat and more, and change their size."
    },

    // --- Kampf & Fertigkeiten ---
    'Wie verteile ich Statuspunkte?': {
      q: "How do I spend Stat Points?",
      k: "stat points stats attributes spend distribute strength vitality intelligence dexterity build",
      a: () => `You get ${STAT_POINTS_PER_LEVEL} Stat Points per level. Open the character window ({k:char} key) and spend them with “+”, “+5” or “All”. ` +
        "Strength: +0.5 attack · Vitality: +6 HP and +0.3 armor · Intelligence: +5 mana and +0.5% skill damage · Dexterity: critical hits, dodge and attack speed. " +
        `At most ${MAX_ATTR} points per stat. A plus sign on the portrait at the top left shows that you have free points.`
    },
    'Welcher Wert ist für meine Klasse am wichtigsten?': {
      q: "Which stat is most important for my class?",
      k: "main stat important stat points where best build distribution stats class",
      a: "The main stat: <b>Strength</b> for the Warrior, <b>Dexterity</b> for the Ninja, <b>Intelligence</b> for Shaman, Necromancer and Mage. It also makes your skills, basic attacks and buffs stronger. Some Vitality gives you more HP."
    },
    'Kann man Fertigkeiten ausweichen oder sie blocken?': {
      q: "Can skills be dodged or blocked?",
      k: "dodge block evade skill skills ability boss stomp volley always hit miss shield",
      a: "No. Dodging and blocking (blocking only with a shield) work only against <b>normal attacks</b>: basic attacks of other players and normal hits and projectiles of monsters. " +
        "Other players' <b>skills</b> and <b>boss abilities</b> – stomps, volleys, special attacks and danger zones – always hit. Poison, burning and bleeding (damage over time) can't be dodged either. " +
        "Against abilities, HP, armor, defense and shields help – and running out of the warning area."
    },
    'Kann ich Statuspunkte oder Fertigkeiten zurücksetzen?': {
      q: "Can I reset Stat Points or skills?",
      k: "reset respec redistribute stat points skills master mistake books scrolls soulstones refund",
      a: "Yes, with <b>{n:lehrmeister}</b>. The first reset costs 10,000 gold, every further one twice as much (at most 5 million) – Stat Points and skills count separately. " +
        "When you reset your skills, you get all points back, along with the items their levels cost at the very least: Skill Books for E, scrolls for H, Soulstones for L and V."
    },
    'Wie steigere ich meine Fertigkeiten?': {
      q: "How do I raise my skills?",
      k: "skills raise upgrade skill point awaken e1 heroic legendary perfected rank advance book scroll soulstone skill points use skills",
      a: "You get one Skill Point per level. In the character window you use it to raise any skill up to level 15; the point at 15 awakens it to E1. " +
        "After that, every level costs an item: <b>E1–E10</b> one Skill Book of that skill each, <b>Heroic H1–H10</b> (from level 35) one scroll each, " +
        "<b>Legendary L1–L10</b> (from level 50) and <b>Perfected V</b> (from level 65) one Soulstone (the item) each. Moving up to the next rank costs one item of the new rank " +
        "(E10 → H1 a scroll, H10 → L1 and L10 → V a Soulstone each) and is already possible from the last three levels of a rank – the levels you skip cost nothing extra."
    },
    'Wann bekomme ich neue Fertigkeiten?': {
      q: "When do I get new skills?",
      k: "new skill unlock level locked from lvl",
      a: "Each path has five skills of its own. They unlock at levels 1, 3, 5, 7 and 10 – when you level up, the game tells you which one is new."
    },
    'Wo bekomme ich Fertigkeitsbücher (E1–E10)?': {
      q: "Where do I get Skill Books (E1–E10)?",
      k: "book books skill book skillbook e2 e10 learn master",
      a: () => "From every Soulstone (about one in five or six drops one, always for your class), very rarely from monsters from level 20, " +
        `from {n:lehrmeister} (any skill of your class, ${n(TEACHER.bookPrice)} gold), from {n:alchemist} (a random skill of your class), ` +
        "from main quests and the Daily Reward. A book only works for its own skill and only from E1 to E10. You can sell or trade books of other classes."
    },
    'Wo bekomme ich Schriftrollen (Heroisch)?': {
      q: "Where do I get scrolls (Heroic)?",
      k: "scroll scrolls heroic h1 h10 where drop soulstone 40",
      a: () => `Only from Soulstones from level ${SKILL_MAT_DROP.rolle.stone} – the higher the stone, the more often (about 22% at level 40, about 42% at level 80). ` +
        "The Master doesn't sell any. A scroll works for every skill of your class: it takes E10 (E8 is already enough) to H1 and then raises every level from H1 to H10. " +
        "You'll find them in the Upgrade Parts window ({k:mats} key); you can trade them by mail and in the Auction House."
    },
    'Wo bekomme ich Seelensteine als Gegenstand (Legendär, Vollendet)?': {
      q: "Where do I get Soulstones as an item (Legendary, Perfected)?",
      k: "soulstone item legendary perfected l1 l10 v where drop farm 45",
      a: () => `Only from Soulstones from level ${SKILL_MAT_DROP.seelenstein.stone} – and very rarely (about 3.5% at level 45, about 5% at level 60, about 7% at level 80, so roughly one in 15 to 30 stones) – enjoy every single one. ` +
        "A Soulstone (the item) works for every skill: H10 (H8 is already enough) → L1, each level from L1 to L10, and L10 (L8 is already enough) → V cost one each. " +
        "Don't mix them up: the big Soulstones out in the world are the stones you smash; the item drops from them."
    },
    'Was ist die Ultimative Attacke?': {
      q: "What is the Ultimate?",
      k: "ultimate ulti ult special key 6 golden button",
      a: () => `From level ${ULT_UNLOCK}, every path has a very powerful attack of its own with a cooldown of ${ULT_COOLDOWN} seconds – the golden button above the attack button or the {k:ult} key. It grows stronger with your level.`
    },
    'Was ist der Klassensegen?': {
      q: "What is the Class Blessing?",
      k: "class blessing blessing buff 30 minutes key 9 blood pact blade shadow",
      a: () => `From level ${SEGEN_UNLOCK}, each class has a buff of its own: activate it with [[the {k:segen} key or |]]the round button next to the Ultimate. It lasts 30 minutes and grows every 10 levels. ` +
        "Shaman: Blessing of Nature (healing: Blessing of Light) · Ninja: Blade Shadow (bow: Falcon Sight) · Necromancer: Blood Pact · Mage: Arcane Enlightenment. The Warrior has none."
    },
    'Was sind Buffs?': {
      q: "What are buffs?",
      k: "buff buffs aura strengthen duration boost",
      a: "Skills that make you stronger for a while, such as Aura of the Sword or Battle Frenzy. While one is active, a ring of light circles around the skill, the remaining time is shown above it and your character glows in an aura. They last longer with every skill level."
    },
    'Warum kann ich nach einem Zauber nicht gleich den nächsten wirken?': {
      q: "Why can't I cast the next spell right after the last one?",
      k: "cooldown gcd global cooldown spell wait pause between skills cast speed",
      a: "Shaman, Necromancer, Mage and Warrior have a shared cooldown: after each skill, all their other skills have a cooldown of at least 1.5 seconds (Frost Mages only 0.5 seconds, Ninjas none at all). " +
        "The Ultimate, the Class Blessing, potions and the basic attack don't count. The <b>Cast Speed</b> bonus on your gear shortens this pause and the cooldown of your skills."
    },
    'Die Monster sind zu stark – was tun?': {
      q: "The monsters are too strong – what can I do?",
      k: "too strong hard keep dying help monsters can't beat difficult",
      a: "Look for monsters at your level (white level number); yellow and red ones are dangerous. Spend your free points, have the Blacksmith upgrade your gear, bring potions and play in a party."
    },
    'Wie funktioniert ein Duell?': {
      q: "How does a duel work?",
      k: "duel fight player 1v1 pvp friendly",
      a: "Tap another player → “Duel”. If they accept, you fight after 3 seconds with all attacks and skills. Whoever drops to 1 HP or leaves the red circle loses. Nobody dies and nobody loses experience."
    },

    // --- Klassen & Wege ---
    'Welche Klassen gibt es?': {
      q: "What classes are there?",
      k: "classes class warrior ninja shaman necromancer mage choose character",
      a: () => `<ul>${Object.values(CLASSES).map((c) => `<li><b>${t(c.name)}</b> (${t(c.role)}): ${c.paths.map((x) => t(x.name)).join(', ')}</li>`).join('')}</ul>`
    },
    'Welche Klasse ist gut für Anfänger?': {
      q: "Which class is good for beginners?",
      k: "best class beginner easy recommendation which class choose noob starter best class solo alone",
      a: "The Warrior can take the most and hits whole groups at once – the safest way to farm. But every class is fun to play; pick the one you like most."
    },
    'Was sind Wege?': {
      q: "What are paths?",
      k: "path paths way element pve pvp specialization spec build",
      a: "Warrior, Ninja, Shaman and Necromancer have two paths: one for crowds of monsters and one for one-on-one fights. The Mage chooses one of four elements. Each path has five skills of its own; you choose it when you create your character."
    },
    'Kann ich meinen Weg wechseln?': {
      q: "Can I change my path?",
      k: "path change switch element master respec",
      a: "Yes, with <b>{n:lehrmeister}</b>. It costs as much as a skill reset. Your old path stays saved with all its levels – switch back and everything is there again. The Mage changes elements this way and keeps the skill levels."
    },
    'Was kann der Krieger?': {
      q: "What can the Warrior do?",
      k: "warrior blade body sword axe two-hander battle axe shield tank",
      a: "Melee with lots of HP. <b>Path of the Blade</b>: area damage, ideal for farming; from level 30 fighting with two weapons. <b>Path of the Body</b>: defense and control, the only one with a Two-Hander or a battle axe. " +
        "Only the Warrior can carry a shield. Main stat: Strength."
    },
    'Was kann der Ninja?': {
      q: "What can the Ninja do?",
      k: "ninja dagger daggers falcon bow stealth critical assassin",
      a: "Fast, with many critical hits. <b>Path of the Dagger</b>: ambush, stealth and lightning strike, with a dagger in each hand. <b>Path of the Falcon</b>: ranged combat with bow, quiver and arrows. Main stat: Dexterity."
    },
    'Was kann der Schamane?': {
      q: "What can the Shaman do?",
      k: "shaman dragon healing healer fan bell support",
      a: "Ranged combat with a fan or bell. <b>Way of the Dragon</b>: fire, lightning and ice against many enemies. <b>Way of Healing</b>: heals and protects – the healer of every party. Main stat: Intelligence."
    },
    'Was kann der Nekromant?': {
      q: "What can the Necromancer do?",
      k: "necromancer souls bones servant skeleton summon staff scythe",
      a: "Ranged combat with a staff or scythe. <b>Way of Souls</b>: Bloodsucker, summoned skeleton warriors (bone hounds once awakened) and Spirit Flood. <b>Way of Bones</b>: blood, bones and life steal. Main stat: Intelligence."
    },
    'Was kann der Magier?': {
      q: "What can the Mage do?",
      k: "mage fire frost lightning earth element scepter spells",
      a: "The scholar of the four elements with the scepter: <b>Fire</b> sets enemies ablaze, <b>Frost</b> slows and freezes, <b>Lightning</b> jumps from enemy to enemy, <b>Earth</b> hurls enemies into the air and pulls them together. Each element has five spells of its own. Main stat: Intelligence."
    },
    'Wie kämpfe ich mit zwei Waffen?': {
      q: "How do I fight with two weapons?",
      k: "two weapons dual wield off-hand offhand second weapon",
      a: "Warriors on the Path of the Blade learn it from level 30 from <b>{n:waffen}</b> for 20,000 gold: a second sword or an axe in the off-hand. The off-hand gives 30% of its attack, a little speed and half of its bonuses, but no blocking. " +
        "The Ninja carries a dagger in each hand anyway."
    },
    'Wer kann einen Schild tragen?': {
      q: "Who can carry a shield?",
      k: "shield block carry wear two-handed both hands",
      a: "Only the Warrior, and not together with a Two-Hander or a battle axe. You can only block with a shield. Bow and scythe need both hands too."
    },
    'Woher bekomme ich Pfeile für den Bogen?': {
      q: "Where do I get arrows for the bow?",
      k: "arrows arrow quiver bow ammo ammunition bowyer falcon",
      a: "<b>{n:bogenmacher}</b> sells bows, quivers and arrows. The quiver goes into the off-hand."
    },

    // --- Ausrüstung & Schmied ---
    'Wie funktioniert der Schmied?': {
      q: "How do I upgrade my gear at the Blacksmith?",
      k: "blacksmith smith upgrade improve plus +20 +10 forge chance cost enhance work item items",
      a: () => `<b>{n:schmied}</b> upgrades gear up to +${MAX_PLUS} – with gold and Soul Shards, and from +6 (for gear from level 30 already from +4) also with parts from monsters. ` +
        `The chance of success drops from ${p(UPGRADE_STEPS[0].chance)} (+0 → +1) to ${p(UPGRADE_STEPS[UPGRADE_STEPS.length - 1].chance)} (+19 → +20). ` +
        "Every plus makes the item stronger. At the Blacksmith you see all stats, old → new, and the costs beforehand. " +
        `Abyssal (Lv 70) and Eternal gear (Lv 80) is expensive: with Eternal, the first plus costs ${n(e80SmithGold(9, 0))} gold, and +19 → +20 as much as ${n(e80SmithGold(9, 19))} gold.`
    },
    'Was kostet der Schmied für Stufe-80-Ausrüstung?': {
      q: "What does the Blacksmith charge for level 80 gear?",
      k: "blacksmith level 80 eternal expensive cost gold plus 20 upgrade endgame lv80 abyssal 70 price",
      a: () => `For Eternal gear (level 80), the first plus costs <b>${n(e80SmithGold(9, 0))} gold</b>, and each further one ${E80.smith[9].g} times as much: +5 → +6 ${n(e80SmithGold(9, 5))}, +10 → +11 ${n(e80SmithGold(9, 10))}, +15 → +16 ${n(e80SmithGold(9, 15))}, +19 → +20 ${n(e80SmithGold(9, 19))} gold. ` +
        `Abyssal gear (level 70) starts at ${n(e80SmithGold(8, 0))} gold. Chances, Soul Shards, monster parts and Aether Cores stay the same – with Blessing Scrolls, an item at +15 or even +20 is a long-term goal worth many hours of gold.`
    },
    'Was mache ich auf Stufe 80 mit meinem Gold?': {
      q: "What do I do with my gold at level 80?",
      k: "gold level 80 endgame what to do spend refiner refine blacksmith rich money where lv80",
      a: "At level 80 the game really gets going: <b>Blacksmith</b> – raising Eternal gear costs a lot of gold. " +
        "<b>Refiner</b> (in Kazehana, Moonfall, Lichtwacht and the camps Soul Watch, Beacon Watch and Sun Court, next to the Blacksmith): reroll single bonuses, refine Eternal gear in five stages and dye items. " +
        "On top of that, the Emberwing from the Stablemaster and trading in the Auction House."
    },

    // --- Sinn des Spiels ---
    'Was sind Seelenstufen?': {
      q: "What are Soul Levels?",
      k: "soul level soul levels soul points level 80 experience beyond paragon might endurance toughness greed luck collector scholar healing arts rider smithing distribute",
      a: "From level 80, experience is no longer lost: it fills your <b>Soul Levels</b> (up to 100, shown with ★ in the experience bar at the bottom). " +
        "Each Soul Level gives one point that you spend in the character window ({k:char} key) on the <b>“Soul”</b> page – on ten soul stats with at most 10 points each. " +
        "Three of them make you a little stronger in combat (Might, Endurance, Toughness – at most +8% together), seven make grinding more pleasant: more gold, loot, Soul Shards, soul experience, potion effect, riding speed and a cheaper Blacksmith. " +
        "Each Soul Level needs more experience than the one before. Redistributing the points costs 500,000 gold, and twice as much every further time."
    },
    'Werde ich mit Seelenstufen zu stark für Bosse und Instanzen?': {
      q: "Do Soul Levels make me too strong for bosses and instances?",
      k: "soul levels too strong bosses instances alone solo op overpowered balance limit cap",
      a: "No. The combat stats of the Soul Levels give <b>at most +8% together</b> (Might +3% damage, Endurance +3% HP, Toughness +2% defense) – you notice it, but no boss becomes beatable just because of it. " +
        "The rest are comfort stats that make no fight easier. Against other players, the combat stats count only half. The mechanics of the bosses (stomps, volleys, Crystal Shield) stay the same."
    },

    // --- Quests ---
    'Gibt es Tages- und Wochenaufträge?': {
      q: "Are there daily and weekly tasks?",
      k: "daily task daily tasks weekly task weekly tasks daily weekly chest level 80 quests dailies",
      a: "Yes, from level 80. Every day you get three <b>Daily Tasks</b> (e.g. defeat monsters from level 75, destroy Soulstones, beat elite enemies or an instance boss, or collect gold from monsters) and every week (Monday to Sunday) three <b>Weekly Tasks</b> " +
        "(15 Daily Tasks, 3 World Bosses, 5 big bosses from level 75). Progress counts everywhere, and the reward comes <b>right away</b> – there is nothing to turn in. " +
        "All three of a day also give you the <b>Daily Chest</b>, all three of a week the <b>Weekly Chest</b> with a piece of gear (with luck a legendary one). You'll find them in the quest window ({k:quests} key) and in the quest list on the right."
    },

    // --- Kampf & Fertigkeiten ---
    'Was sind Weltbosse und wann kommen sie?': {
      q: "What are World Bosses and when do they appear?",
      k: "world boss world bosses giant schedule when where time three hours crystal colossus varnhal soul wraith aurun reef king morvath sun colossus helyra next world boss",
      a: () => `Every <b>three hours</b> a giant World Boss appears on one of the Lv 80 maps – in turn on the Crystal Slopes, in the Soul Grove, on the Misty Coast and on the Sky Terraces (${wbZeiten()}). ` +
        "Five minutes and one minute before, there is an announcement, and the quest list on the right shows when and where; tap it and the golden arrow leads you there. " +
        "The boss stays for 15 minutes, has a huge amount of HP and calls reinforcements – it's best to fight with many players. Everyone who joins the fight gets exactly one piece of gear (25% legendary, otherwise epic), Aether Cores, Soul Shards, gold and soul experience."
    },

    // --- Sinn des Spiels ---
    'Wann gibt es doppelte Erfahrung?': {
      q: "When is there double experience?",
      k: "double xp double exp double experience weekend event xp bonus when",
      a: "On the <b>first and third weekend</b> of every month (its Saturday is the 1st–7th or the 15th–21st), from Friday 18:00 (6 p.m.) to Sunday midnight: double experience for all characters, and double soul experience at level 80. " +
        "A star with the remaining time then appears in the bar at the top left; the next weekend is shown in the character window ({k:char} key) on the “Events” page."
    },
    'Was ist das Winterfest?': {
      q: "What is the Winter Festival?",
      k: "winter festival winter snowflake snowflakes gift festival gift december exchange christmas",
      a: "It runs from <b>December 1 to January 6</b>. Monsters sometimes drop a <b>Snowflake</b>, bosses five, Soulstones three (only enemies at most 10 levels below you). " +
        "Every day you can pick up a festival gift with 10 Snowflakes in the character window ({k:char} key) under “Events”. There you exchange them for gold, Soul Shards and Experience Rings, from level 75 also for Aether Cores and gems. " +
        "Whoever collects 1,000 Snowflakes earns the title “Winterheart”."
    },

    // --- PvP-Arena ---
    'Was sind PvP-Saisons?': {
      q: "What are PvP seasons?",
      k: "season seasons pvp tournament arena rank points reward champion halved rank",
      a: "A season of the Tournament Arena lasts <b>two months</b> (season 1 started on December 1, 2026). If you fought at least one Ranked Fight in the season, you get a reward at the end based on your <b>best rank</b> of the season: gold and Soul Shards, from Gold also Aether Cores, from Platinum gems. " +
        "After that, rank points are halved. If you finish a season as a Champion, you get the title “Season Champion”. The leaderboard of the Tournament Arena shows only the current season."
    },

    // --- Sinn des Spiels ---
    'Bekommen weitere Charaktere einen Bonus?': {
      q: "Do additional characters get a bonus?",
      k: "legacy ancestors twink alt alts second character more characters bonus experience heirloom",
      a: "Yes, the <b>Legacy of the Ancestors</b>: if another character on your account is level 40, 60 or 80, all the others get <b>+15, +30 or +50% experience</b> until they reach its level. " +
        "A tree with the bonus is then shown at the top left. Two characters at level 80 bring the title “Keeper of the Ancestors”."
    },
    'Was sind Erfolge und Titel?': {
      q: "What are achievements and titles?",
      k: "achievements achievement title titles points achievement points name above head",
      a: "The <b>“Achievements”</b> page in the character window ({k:char} key) has 37 goals – from “Reach level 10” to “Defeat 50 world bosses”. Every achievement gives achievement points, special ones a <b>title</b>. " +
        "You choose the title at the top of the page; it then appears above your head in front of the guild name, for all other players too."
    },

    // --- Dungeons & Endbosse ---
    'Was bringt Heroisch oder Mythisch?': {
      q: "What do Heroic and Mythic do?",
      k: "difficulty heroic mythic normal hard harder instance tower level 80 better loot change switch",
      a: "From level 80 you choose your <b>difficulty</b> – on the “Soul” page, at the gate of a Lv 80 instance or at the tower. It applies only to you and only in Lv 80 instances and the tower: " +
        "<b>Heroic</b> – you deal 25% less damage and take 40% more; in return you get legendary chance ×1.5, one Aether Core, half a Soul Level of soul XP and, with luck, a gem. " +
        "<b>Mythic</b> – 40% less damage, 80% more taken, legendary ×2, two Aether Cores, one Soul Level of soul XP and a gem. In a party, everyone may play their own difficulty. You can only change it beforehand: in the middle of an instance or the tower it stays as it is."
    },

    // --- Ausrüstung & Schmied ---
    'Gibt es einen Pech-Schutz für legendäre Teile?': {
      q: "Is there bad luck protection for legendary items?",
      k: "bad luck protection pity legendary guarantee guaranteed always only epic no legendary luck",
      a: "Yes. With instance bosses, in the tower, with the World Boss and in the Weekly Chest, the chance of a legendary item rises with every failed try – <b>by the 9th try it is guaranteed to be legendary</b>. " +
        "Each source counts on its own; the next chance is shown in the chat after every try."
    },
    'Wie funktionieren Juwelen, Sockel und Aufstieg?': {
      q: "How do gems, sockets and ascension work?",
      k: "gem gems jewel socket sockets ruby sapphire emerald topaz amethyst merge ascension ascend legendary +20 refiner",
      a: "At the <b>Refiner</b>: Eternal items (epic or legendary) can have <b>sockets</b> – two on the weapon, one each on armor and helmet. They hold gems: Ruby (damage), Sapphire (HP), Emerald (defense), Topaz (gold) and Amethyst (Soul Shards), " +
        "each in three tiers; three of a kind merge into the next one. You get gems from World Bosses, from the task chests, from the tower and rarely from Soulstones from level 75. " +
        "<b>Ascension:</b> a legendary Eternal item at +20 that is fully refined can ascend up to three times – +3% base stats each time. Expensive, but it always succeeds."
    },
    'Was macht der Veredler?': {
      q: "What does the Refiner do?",
      k: "refiner refine reroll bonus dye color level refinement gold",
      a: () => `Three things, all for gold: <b>Reroll bonus</b> – you pick one bonus (1–7) of an item from level 60 and reroll its type and value, or just the value. That costs a Switcher (bonus 6/7: a Star Switcher) and gold: ${n(e80RerollCost({ tier: 9, rr: 0 }).gold)} gold at level 80, and every further reroll of the same item ${E80.reroll.g} times as much. If you don't like the new bonus, you can take the old one back right afterwards (what you paid stays spent). ` +
        `<b>Refine</b> – Eternal gear (level 80) in ${E80.ved.max} stages, each gives +${Math.round(E80.ved.per * 100)}% base stats (attack, armor, HP, mana) and raises the item level. It always succeeds and nothing breaks; stage 1 costs ${n(E80.ved.gold[0])} gold, stage ${E80.ved.max} ${n(E80.ved.gold[E80.ved.max - 1])} gold, plus Aether Cores and Soul Shards. ` +
        `<b>Dye</b> – Eternal items without a set in eight colors, ${n(E80.dye.gold)} gold each time, just for looks.`
    },
    'Was sind Prägungen bei Stufe-80-Ausrüstung?': {
      q: "What are imprints on level 80 gear?",
      k: "imprint imprints variants level 80 eternal names look shard prisms wisp vines spray storm surge zenith blossoms bastion curse wyrm titan focus",
      a: () => `Eternal gear without a set that drops on the level 80 maps, in the level 80 instances, in the Tower of the Damned or from the final bosses from level 76 carries one of ${Object.keys(E80_FAM).length} <b>imprints</b>: ` +
        Object.values(E80_FAM).map((f) => `<span style="color:${f.a}">${t(f.name)}</span> (${t(f.from)})`).join(', ') + ". " +
        "Each imprint has its own names, colors and shapes on helmet, shoulders, chest, back and weapon, and a bonus focus: its bonuses are rolled from that focus more often (with the Switcher and at the Refiner too). The values are the same as on any Eternal item – what counts is still the item level."
    },
    'Was mache ich mit alten Monster-Teilen?': {
      q: "What do I do with old monster parts?",
      k: "parts converter convert exchange old parts monster parts dog tooth wolf pelt aether core level 60 70 80 lichtwacht akane",
      a: () => `Take them to <b>${t(TW.name)}</b> in Lichtwacht (Crystal Abyss, next to the Blacksmith). ` +
        `For every <b>${TW.rate}</b> parts from monsters below level ${TW.maxLevel} – in any mix – you get one part for gear of level 60, 70 or 80, or an Aether Core. ` +
        "In the window, tap the parts you want to keep to deselect them first."
    },
    'Kann Ausrüstung beim Schmied kaputtgehen?': {
      q: "Can gear break at the Blacksmith?",
      k: "break broken breaking destroy blacksmith fail failure lost blessing scroll protection",
      a: "Yes – even at +0, a failed attempt can break the item. A <b>Blessing Scroll</b> protects it: if the attempt fails, only the costs are lost. Tick the box at the Blacksmith before you upgrade."
    },
    'Wo bekomme ich Segensschriftrollen?': {
      q: "Where do I get Blessing Scrolls?",
      k: "blessing scroll blessing scroll protection break where",
      a: () => `Rarely from Soulstones from level ${BLESSING.stone}, on day 5 of the Daily Reward and once per character as a thank-you for your feedback. Merchants don't sell them.`
    },
    'Was sind Seelensplitter?': {
      q: "What are Soul Shards?",
      k: "soul shards shards blacksmith material where",
      a: "The material the Blacksmith needs for every plus. Soulstones give many (the Stone of Embers twice as many), monsters only one now and then, and the Daily Reward a few on day 5."
    },
    'Woher bekomme ich Monster-Teile für den Schmied?': {
      q: "Where do I get monster parts for the Blacksmith?",
      k: "monster parts material dog tooth wolf pelt blacksmith farm upgrade parts",
      a: () => `Every monster drops its own part with a chance of ${p(MOB_MAT_CHANCE)} (Dog Tooth or Wolf Pelt, for example), more often while a Wanderer has you collect exactly this part. Soulstones give parts of the monsters in their area. ` +
        "The Blacksmith shows you which part is needed and where it comes from (📍). You can see your parts in the Upgrade Parts window ({k:mats} key)."
    },
    'Welche Seltenheiten gibt es?': {
      q: "What rarities are there?",
      k: "rarity rare epic legendary common normal color purple gold blue green",
      a: () => RARITIES.map((r) => `<span style="color:${r.color}">${t(r.name)}</span>`).join(' · ') + ". " +
        "Rarer items have more bonuses and slightly higher stats. The color tells you how good an item is for its level – the plus doesn't change it. Final bosses drop a legendary item of their level; legendary level 80 gear comes only from the instances."
    },
    'Was sind Boni und wie bekomme ich mehr davon?': {
      q: "What is a bonus, and how do I get more of them?",
      k: "bonuses bonus enhancement switcher star stone star switcher rare enhancement roll reroll",
      a: "An item holds up to 5 normal and 2 special bonuses. <b>Enhancement</b> adds bonuses (up to the 4th), <b>Rare Enhancement</b> the 5th (needs exactly 4), the <b>Switcher</b> rerolls bonuses 1–5, " +
        "the <b>Star Stone</b> gives bonus 6 and then 7, the <b>Star Switcher</b> rerolls 6 and 7. You use them on the item in your inventory. " +
        "All these materials come <b>only from Soulstones</b>: the stones of the first map (level 5–15) mainly give Enhancements and very rarely Switchers; " +
        "from level 20 (second map), Switchers, Rare Enhancements and Star Stones really start to drop – the higher the stone, the more often."
    },
    'Welche Werte hat der Bonus Leben? Gibt es noch Mana als Bonus?': {
      q: "Which values does the HP bonus have? Is there still mana as a bonus?",
      k: "hp bonus max hp life steps 250 500 1000 mana bonus odd values",
      a: "The <b>Max HP</b> bonus has three round values per item level: at levels 70 and 80 <b>250, 500 or 1,000</b>, " +
        "at level 60 200/400/800, at 45 150/300/600, at 30 125/250/500, and less below that. Higher values are more common on " +
        "higher items. <b>Mana</b> no longer exists as a bonus: existing mana bonuses became HP, and on weapons " +
        "another suitable bonus. Odd HP values on old items (around 315, for example) moved to the matching step."
    },
    'Was bewirkt Zaubergeschwindigkeit?': {
      q: "What does Cast Speed do?",
      k: "cast speed casting speed spell speed cooldown faster skills bonus pause haste",
      a: () => `<b>Cast Speed</b> shortens the cooldown of your five skills and the shared pause between two skills by its percentage – at 20%, a skill with a cooldown of 10 seconds is ready again after just 8 seconds. ` +
        `It doesn't shorten the Ultimate or the Class Blessing. You find it on weapon, helmet, shoulders, cloak and belt, at most ${p(BONUS_CAPS.castSpeed)} in total. ` +
        "The cooldowns in the info box of your skills already show the shortened value."
    },
    'Was bewirkt die Vergiftungschance (Gift)?': {
      q: "What does the Poison chance do?",
      k: "poison poisoned poison chance toxin green damage over time dot",
      a: () => `The <b>Poison chance</b> exists only on weapons (at most ${p(BONUS_CAPS.poison)} in total). ` +
        `Every hit – basic attack or skill, once per target – poisons with this chance: for ${TOXIN.dur} seconds, one tick every second, together ${p(TOXIN.share)} of the hit. ` +
        "The target shows “Poisoned” with the remaining time and the damage per second, and the numbers are green. A new poison doesn't stack; it renews the duration and keeps the stronger tick. " +
        `Bosses, final boss crystals and Soulstones lose at most ${p(TOXIN.bossCap)} of their HP to one poison. In PvP, a tick takes at most 1.5% of the HP.`
    },
    'Wie bekomme ich mehr Gold und mehr Beute?': {
      q: "How do I get more gold and more loot?",
      k: "gold loot more gold more loot drop drops gold find luck find",
      a: "The bonuses <b>More gold</b> and <b>More loot</b> come on helmet, shoulders, cloak, belt and shoes (up to 8% per item, up to 25% in total). " +
        "More gold raises the gold from monsters, bosses and Soulstones, but not the rewards of quests or the arena. " +
        "More loot raises the chance of gear, potions and monster parts. Skill Books, scrolls, Soulstones (the item), Enhancements, Switchers and Star Stones deliberately stay as rare as before."
    },
    'Was heißt „Stark gegen …“ und „Abwehr gegen …“?': {
      q: "What do “Strong against …” and “Defense against …” mean?",
      k: "strong against defense against beasts animals humans orcs giants undead spirits devils demons magic melee ranged critical damage bonuses",
      a: "<b>Strong against</b> beasts, humans, orcs and giants, undead and spirits, or devils and demons deals more damage to that kind and adds to “Strong against monsters”. " +
        "Beasts also include spiders, snakes and dragons, orcs and giants include ogres, trolls and golems, undead are Undead Warriors, Ghouls, skeletons and spirits, and devils and demons include the Hellhound and Abaddor. " +
        "Soulstones count like the monsters of their area. Other players are humans: only “Strong against humans” counts against them. " +
        "<b>Defense against</b> magic (spells from Mage, Shaman, Necromancer and spell-casting monsters), melee or ranged lowers the damage of those attacks, and <b>Defense against humans</b> the damage from human monsters and other players. " +
        "All bonuses are listed in the character window on the “Stats” page, with their caps."
    },
    'Wo kaufe ich Ausrüstung?': {
      q: "Where do I buy gear?",
      k: "gear buy weapon armor helmet merchant shop store equipment best armor swords",
      a: "<b>{n:waffen}</b> has weapons for your class, <b>{n:ruestung}</b> armor, helmets, shoulders, cloaks, shields, shoes and belts, and <b>{n:bogenmacher}</b> bows and quivers. " +
        "Merchants sell gear of levels 5, 10 and 15 – everything above that only comes as loot."
    },
    'Welche Ausrüstungsstufen gibt es?': {
      q: "What gear levels are there?",
      k: "gear level tier veteran master heavenly divine abyssal eternal item level wear wearing required level too high",
      a: () => ITEM_TIERS.map((x) => `${t(x.label)} (from level ${x.level})`).join(' · ') + ". You can only wear higher gear once your character has reached that level."
    },
    'Woran sehe ich, ob ein Teil besser ist?': {
      q: "How can I tell whether an item is better?",
      k: "better compare comparison arrow green red equip stronger upgrade",
      a: "In your bag, a green arrow ▲ means an item is better than the one you're wearing, a red ▼ means it is weaker. Tap it or move the mouse over it to see every single stat."
    },
    'Welche Ausrüstungsplätze gibt es?': {
      q: "What gear slots are there?",
      k: "slots gear slots equip helmet cloak belt shoes equip items put on wear",
      a: "Weapon, armor, helmet, shoulders, cloak, shield (Warriors only; for the Ninja a second dagger or quiver), shoes and belt. You can see every item on your character."
    },
    'Meine Tasche ist voll – was tun?': {
      q: "My bag is full – what can I do?",
      k: "bag full inventory space slots sort clean up kept lost",
      a: () => `Your bag has ${BAG_PAGES} pages with ${BAG_PAGE} slots each. Sell what you don't need, use “Sort” and put your treasures into the storage at {n:lager}. Epic and legendary items and rewards are not lost: they are kept for you and move into your bag as soon as there is room.`
    },
    'Warum sind Seite III und IV meiner Tasche gesperrt?': {
      q: "Why are pages III and IV of my bag locked?",
      k: "page 3 4 three four locked unlock tiktok instagram follow lock bag backpack unlock bag slots more bag space",
      a: () => (typeof sozialSperreAn === 'function' && sozialSperreAn()
        ? (sozialFrei() ? "Pages III and IV are already unlocked for you – thanks for following! That applies to all your characters."
          : "Every character has pages I and II. Follow us on TikTok and Instagram to unlock pages III and IV – for all your characters. You'll find the two buttons in your bag on page III or IV. You can look at and take out what is already in there at any time.")
        : "All four pages of the bag are unlocked for you.")
    },
    'Was ist das Lager?': {
      q: "What is the storage?",
      k: "storage bank store keep space account characters share warehouse",
      a: () => `At <b>{n:lager}</b> you open your storage once for ${n(STORAGE.price)} gold; it has ${STORAGE_SIZE} slots and is the same in every town. ` +
        "With an account, its contents belong to the whole account: each of your characters that has unlocked access can reach the items."
    },
    'Was verkauft der Alchemist?': {
      q: "What does the Alchemist sell?",
      k: "alchemist materials buy enhancement switcher star stone price",
      a: () => {
        const name = (id) => (id === 'book' ? "Skill Book (random, your class)" : t((MATERIALS.find((m) => m.id === id) || { name: id }).name));
        return "<b>{n:alchemist}</b> sells: " + ALCHEMIST_WARES.map((w) => `${name(w.id)} ${n(w.price)} gold`).join(' · ') + ". Enhancements, Switchers and Star Stones are no longer sold – they only come from Soulstones.";
      }
    },

    // --- Quests ---
    'Welche Arten von Aufträgen gibt es?': {
      q: "What kinds of quests are there?",
      k: "quests kinds types main quest side quest hunt wanderer tasks",
      a: "<b>Main Quests</b> (golden): the elders' chapters on every map and the Stablemaster's Trial. <b>Side Quests</b> (green): Wanderers out on the maps, repeatable hunts from {n:jaegerin} and, at night, the Night Hunts of the Nightwalkers."
    },
    'Geht die Hauptquest nach Stufe 70 weiter?': {
      q: "Does the main quest continue after level 70?",
      k: "main quest level 70 continue end final bosses finale nine on the side chapter titan ridge dragon's lair crystal abyss 80 golden quest finished",
      a: "Yes. When you return home, the elder of your home city gives you two things: the quest <b>“The Nine End Bosses”</b> – it runs on the side, and every final boss counts whenever you defeat it with your companions – " +
        "and the next golden quest. The main quest continues without a break: across Titan Ridge (Thunder Gorge) and the Dragon's Lair (Fire Mountain) at levels 70–74, and from level 75 in the Crystal Abyss up to level 80."
    },
    'Wo sehe ich meine Quests?': {
      q: "Where can I see my quests?",
      k: "quest log questlog quest window quests view progress track cancel abandon",
      a: "In the quest window ({k:quests} key): Main and Side Quests with their progress. With “Track”, the golden arrow points to the goal, and you can cancel Side Quests there. The current quest is shown at the top right below the map."
    },
    'Was bedeuten „!“ und „?“ über den Köpfen?': {
      q: "What do “!” and “?” above people's heads mean?",
      k: "exclamation mark question mark sign head gold green blue symbol icon",
      a: "“!” means: there is a new quest here. “?” means: you can turn something in. Golden ones are Main Quests, green ones Side Quests. My blue “?” simply means: you'll find answers here."
    },
    'Lohnt es sich, Aufträge zu wiederholen?': {
      q: "Is it worth repeating quests?",
      k: "repeat repeating repeatable hunt side quest reward experience worth",
      a: "The first side task, hunt and Night Hunt from each quest giver brings the full reward. Every repeat gives twice the experience you get from the kills themselves."
    },
    'Was sind Wanderer?': {
      q: "What are Wanderers?",
      k: "wanderer wanderers side task side quest outside collect",
      a: "People out on every map (three per map) with side tasks: defeat monsters or collect parts. A green “!” shows that they have something for you."
    },
    'Was macht die Jägerin?': {
      q: "What does the Huntress do?",
      k: "huntress hunt hunting quest repeatable",
      a: "<b>{n:jaegerin}</b> (and the hunters in every camp) offers repeatable hunting quests that match your level. You choose from several offers."
    },
    'Wo gebe ich einen fertigen Auftrag ab?': {
      q: "Where do I turn in a finished quest?",
      k: "turn in finished done complete quest return reward hand in",
      a: "To the person who gave it to you – the same people stand in every town and camp, so you can turn quests in anywhere. A “?” above the head shows that you can turn something in; the window then has the “Turn In” button."
    },

    // --- Seelensteine ---
    'Was ist ein Seelenstein?': {
      q: "What is a Soulstone?",
      k: "soulstone soulstones stone stones what is waves loot colored squares",
      a: "Big stones in the hunting grounds (colored squares on the map), from level 5 to 80 in steps of five. When you attack one, it calls wave after wave of monsters. " +
        "In return it gives a lot of experience, gold, Soul Shards, materials and gear."
    },
    'Welcher Seelenstein gibt was?': {
      q: "Which Soulstone gives what?",
      k: "soulstones list loot stone of grief wrath greed thorns ash embers shadows frost silence",
      a: () => `<ul>${STONE_TYPES.map((s) => `<li>Level ${s.level}: <b>${t(s.name)}</b> – ${t(s.drop)}</li>`).join('')}</ul>`
    },
    'Wann kommt ein zerstörter Seelenstein wieder?': {
      q: "When does a destroyed Soulstone come back?",
      k: "soulstone respawn again back time gone",
      a: () => `It stays away for a while (about ${Math.round(STONE.respawn[0] / 60)}–${Math.round(STONE.respawn[1] / 60)} minutes) and then appears at a new spot in the same area.`
    },
    'Was lassen Seelensteine ab bestimmten Stufen fallen?': {
      q: "What do Soulstones drop from certain levels?",
      k: "soulstone drop loot level 30 35 40 45 blessing scroll star switcher scroll skill book",
      a: "Every Soulstone can drop a Skill Book for your class – and only Soulstones give Enhancements, Switchers, Rare Enhancements and Star Stones. From level 30 they also drop Star Switchers, from 35 Blessing Scrolls, from 40 scrolls (for H1–H10) " +
        "and from 45 Soulstones as an item (for L1–V) – all of them rare, and the higher the stone, the more often. One exception: from level 30, every stone rolls twice for a Switcher (60% each) and twice for an Enhancement (50% each)."
    },
    'Wo kann ich in Ruhe Seelensteine farmen?': {
      q: "Where can I farm Soulstones in peace?",
      k: "soul grove soul watch farm farming soulstones stones quiet peace few monsters grove level 80 map 17 endgame",
      a: () => {
        const z = ZONES.find((x) => x.id === 'seelenhain');
        return `In the <b>Soul Grove</b> (from level ${karte(17).minLevel}, through the World Gate – a map shared by Light and Shadow). Around the camp Soul Watch there are ` +
          `lots of Soulstones of levels ${liste(z.stones.map((st) => st[0]))} and only a few monsters: the weaker stones close to the camp, the stronger ones further out. ` +
          "As on all shared maps, open combat between the sides applies outside the camp.";
      }
    },
    'Gibt es noch mehr ruhige Karten zum Steine-Farmen?': {
      q: "Are there more quiet maps for farming stones?",
      k: "misty coast beacon watch sky terraces sun court farm farming soulstones stones quiet few monsters coast terraces level 80 map 18 map 19 endgame",
      a: () => {
        const arten = (id) => liste(ZONES.find((x) => x.id === id).groups.map((g) => t(MONSTER_TYPES[g[0]].name)));
        return `Yes, two – both from level ${karte(18).minLevel} through the World Gate, shared by Light and Shadow, and built like the <b>Soul Grove</b>: ` +
          "only a few monsters, but well over a hundred Soulstones of levels 70, 75 and 80 (the weaker ones close to the camp, the stronger ones further out). " +
          `The <b>Misty Coast</b> around the camp Beacon Watch – dunes, a beach and a gray-green sea in the mist, home to ${arten('nebelkueste')}. ` +
          `The <b>Sky Terraces</b> around the Sun Court – golden grass, blossoming trees and terraces of white stone, home to ${arten('himmelsterrassen')}. ` +
          "Outside the camps, open combat between the sides applies.";
      }
    },

    // --- Dungeons & Endbosse ---
    'Was sind Dungeons und wo finde ich sie?': {
      q: "What are dungeons and where do I find them?",
      k: "dungeon dungeons cave boss entrance spider cave orc fortress bandit cellar",
      a: () => {
        const list = DUNGEONS.filter((d) => !d.raid && !d.instanz && !d.inst60 && d.entry).sort((a, b) => a.minLevel - b.minLevel)
          .map((d) => `${t(d.name)} (from ${d.minLevel}, ${t(karte(d.entry.map).name)})`).join(' · ');
        return "Three rooms full of monsters with a boss at the end. When it announces its stomp with a red circle: get out! Bosses come back after 10 minutes. " +
          `Loot: gear from +3 to +6, smithing materials and lots of gold. The entrances are colored squares on the map: ${list}.`;
      }
    },
    'Was sind Dungeon-Risse?': {
      q: "What are Dungeon Rifts?",
      k: "rift rifts dungeon rift portal flicker",
      a: "From level 10, a flickering rift opens near you now and then (a pulsing dot on the map). It stays open for 5 minutes and leads straight into a dungeon of your level. " +
        "If you're alone, it closes as soon as you step through; in a party it stays open."
    },
    'Was sind Endbosse?': {
      q: "What are final bosses?",
      k: "final boss end boss endboss raid boss hall party 5 players tank healer attacks waves lanes avalanche ice field poison chain hunt thunderstorm",
      a: "Every map has a final boss in a big hall – built for 5 players: one holds the boss (tank), one heals, the others deal damage. Get out of red areas before they fill up. " +
        "Besides the stomp, meteors, a leap and the tank hit, every final boss has attacks that match its theme – Fenris hunts you in leaps, Ymir freezes the ground and sets off avalanches, Vritra spits poison and coils around you, Morrak calls the dead and chains your souls (run to him!), Tarkon calls thunderstorms in a checkerboard pattern. " +
        "With waves, step into the ring that has already erupted; with lanes, change lanes after the first wave. Only Lich King Morrak and Aelvyr are still protected by crystals, and the Annihilation (green circles of light) comes only with some final bosses. " +
        "Everyone in the party gets special final boss gear, Soul Shards, Upgrade Parts and lots of gold."
    },
    'Was sind Instanzen?': {
      q: "What are instances?",
      k: "instance instances hell throne throne of the underworld abaddor legendary level 60 75",
      a: "Big party content from level 60: the <b>Throne of the Underworld</b> in the Fire Mountain for 6–7 players, eight instances for 2–5 players in the corners of Frost Peak, Dead Marsh, Thunder Gorge and Fire Mountain, " +
        "two more in the Crystal Abyss, and two each on the Misty Coast and the Sky Terraces from level 75 (alone or with up to 5 players). First you beat the Guardians, then the instance boss. Legendary loot comes only from here; each player gets the loot of an instance once every 60 minutes (counted from entering)."
    },
    'Welche Instanzen gibt es auf der Nebelküste und den Himmelsterrassen?': {
      q: "What instances are there on the Misty Coast and the Sky Terraces?",
      k: "tidal grotto mist wreck sun temple cloud eyrie instance instances misty coast sky terraces level 80 maelis haldor solgar vindrakor kragg orrun nyssa tharos grimmholt seraine ulgor quell sarik liora tharn aurex aeris kaelos hrodmar ventra",
      a: () => {
        const ecke = { tl: "top left", br: "bottom right", tr: "top right", bl: "bottom left" };
        const items = INSTANCES82.map((d) => {
          const S = ITEM_SETS[d.id];
          return `<li><b>${t(d.name)}</b> (${t(karte(d.entry.map).name)}, ${ecke[d.entry.corner]}): Guardians ${d.minis.map((id) => t(MONSTER_TYPES[id].name)).join(', ')}; boss <b>${t(MONSTER_TYPES[d.boss].name)}</b>${S ? `; set <b>${t(S.name)}</b>` : ''}</li>`;
        }).join('');
        return `Four instances from level 75, alone or with up to 5 players, with a gate in the corners of the two maps:<ul>${items}</ul>` +
          "Built like the Mirror Crypt: many rooms full of enemies, two Soulstones, four Guardians, and at the top the sealed final boss with an Ultimate (you only survive it inside the circles of light). " +
          "The lockout is 60 minutes per instance. Legendary items from here usually belong to the <b>second line of class sets</b>, otherwise to the set of the instance.";
      }
    },
    'Was sind Sets und Klassen-Sets, und wo bekomme ich sie?': {
      q: "What are sets and class sets, and where do I get them?",
      k: "set sets set bonus set bonuses class set class sets line legendary look dragon emperor sun lion moon shadow mist fox storm spirit tide caller soul king lantern prince star weaver midday sun where location",
      a: () => {
        const cls = game.player ? game.player.classId : 'krieger';
        const S1 = KLASSEN_SETS[cls];
        const S2 = KLASSEN_SETS2[cls];
        return "Every instance has a <b>set</b> of its own: epic and legendary items from Lv 60 from there belong to it. Wearing several items of the same set gives bonuses with 2, 4 and 6 items. " +
          "In addition, there are two legendary <b>class sets</b> per class (Lv 80) with their own look on helmet, shoulders, armor and cloak:<ul>" +
          (S1 ? `<li><b>${t(S1.name)}</b> – from the Mirror Crypt, the Throne of the Void and the Throne of the Underworld</li>` : '') +
          (S2 ? `<li><b>${t(S2.name)}</b> – from the Tidal Grotto, Mist Wreck, Sun Temple, Cloud Eyrie and the Tower of the Damned</li>` : '') +
          "</ul>Legendary items from these sources usually (70%) belong to the class set of their line. Both lines count separately and only for your own class; you can mix them. " +
          "The window at the gate shows which set an instance has.";
      }
    },
    'Was ist der Turm der Verdammten?': {
      q: "What is the Tower of the Damned?",
      k: "tower of the damned tower damned demon tower instance party level 80 soul grove soul watch floors kharzul warden ten players",
      a: () => `A group instance from level ${TURM.level} in the <b>Soul Grove</b>: the black tower stands by the path west of the camp Soul Watch. ` +
        `Alone or with up to ${TURM.maxPlayers} players (both sides together, without fighting each other) you battle through ${TURM.ebenen} floors in one hall: ` +
        "waves of the Damned with Butchers and Captains, the Chain Keeper, four Soulstones, the Butcher Storm, the Twin Keepers, eight Decoy Stones, a siege, the Key Hunt, the Captains, " +
        "the Three Keepers at once, the last siege and finally Kharzul, the Warden of the Damned. Alone it's tough; with more players, the number of enemies, their HP and their damage grow too. " +
        "On the way in you ride (or fly on the Emberwing) through a gorge of embers to the tower – you can skip that. " +
        "The hall lies in a fiery abyss; monsters sit in the stands all around and go wild when you clear a floor – and also when everyone falls. " +
        `After the victory, the Guardian's Chest is waiting, and the Tower Smith upgrades one item once; after ${TURM.wonStay || 150} seconds the tower takes you out (the time is shown at the top). ` +
        `At the gate you start a run (“my party only” or “open to all”) or join one in progress. If you fall, you get up again at the entrance of the hall after ${TURM.respawn} seconds; ` +
        `if everyone falls at the same time, the floor starts over. The lockout lasts ${INST.lockMin} minutes from entering and applies only to the tower.`
    },
    'Wie funktionieren Trugsteine, Schlüsseljagd und Kharzul im Turm?': {
      q: "How do Decoy Stones, the Key Hunt and Kharzul work in the tower?",
      k: "tower siege keepers three decoy stones decoy stone real fake punishment wave key key hunt ember imp ember imps gates gate open kharzul warden mechanics dance of the dead transformation true form soul brand brand",
      a: () => "<ul><li><b>Sieges (floors 10 and 14):</b> for 45 or 60 seconds, the Damned keep coming without a pause, including Butchers and Captains – hold your ground, then defeat the rest.</li>" +
        "<li><b>Decoy Stones (floor 9):</b> Eight stones stand in the hall, only two are real – you can't tell from the outside. A fake stone bursts and calls a punishment wave; " +
        "once both real ones are destroyed, the floor is cleared at once.</li>" +
        `<li><b>Key Hunt (floor 11):</b> Swarms of little Ember Imps pour in. About every ${TURM.keyFrom}–${TURM.keyTo} defeated imps, a key drops (it belongs to the whole party). ` +
        "Walk up to a locked gate with a key to open it. Once all four gates are open, the imps disappear.</li>" +
        "<li><b>The Three Keepers (floor 13):</b> Ossarn, Ilmra and Varn come at once, each with a little less HP than alone.</li>" +
        "<li><b>Kharzul (floor 15):</b> At 75% the <b>Dance of the Dead</b> begins: he rams his halberd into the center, and four arms of soul fire circle through the hall – run along in the gaps; he can still be attacked. " +
        "At 50% he shows his <b>true form</b>: bigger, black and red in hellfire; he runs and strikes much faster and has four new attacks (Soul Slash in front and behind, Hell Leap, Chain Storm, Hellfire Wave). " +
        "From 25% comes the <b>Soul Brand</b>: everyone gets a brand that hits everyone else around them after 5 seconds – spread out.</li></ul>"
    },
    'Was gibt es im Turm der Verdammten zu holen?': {
      q: "What loot is there in the Tower of the Damned?",
      k: "tower of the damned loot reward legendary epic class set aether core soulstone gold lockout chest warden tower smith ghorvan upgrade",
      a: "Gold for every floor you clear. With some luck, the Keepers drop an epic item (Lv 70–80), rarely a legendary one. When Kharzul falls, the <b>Guardian's Chest</b> appears: one piece of gear (Lv 80) – " +
        "with luck a legendary one that usually belongs to the second line of class sets for your class, otherwise an epic one – plus Soul Shards, Aether Cores, smithing materials, often a Soulstone as an item and lots of gold. " +
        "After that, the <b>Tower Smith</b> rises from the embers: once per run he upgrades an item by +1, with a chance 20 percentage points higher than at the Blacksmith, without a Blessing Scroll, and nothing breaks (gold, shards and parts cost the same as at the Blacksmith). " +
        "The real Soulstones on floors 6 and 9 give their usual loot. The loot of the Keepers and the Warden comes once per lockout."
    },
    'Welche Rollen gibt es in einer Gruppe?': {
      q: "What roles are there in a party?",
      k: "roles role tank healer damage dps party group setup composition",
      a: "Tank (holds the boss, e.g. a Warrior on the Path of the Body), healer (a Shaman on the Way of Healing) and damage (everyone else). We recommend 1 tank, 1 healer and 3 damage dealers – but it's not required."
    },

    // --- Karten & Reisen ---
    'Welche Maps gibt es und für welche Stufe?': {
      q: "Which maps are there and for which level?",
      k: "maps map areas level which map where to go range zones region",
      a: () => `<ul>${WORLD_MAPS.slice().sort((a, b) => a.minLevel - b.minLevel || a.id - b.id).map((m) => {
        const stadt = m.id === 1 ? 'Kazehana' : (ZONES.find((z) => z.map === m.id && z.safe) || { name: '' }).name;
        return `<li><b>Map ${m.id} · ${t(m.name)}</b> – ${t(m.levels)}${stadt ? ` (town: ${t(stadt)})` : ''}</li>`;
      }).join('')}</ul>`
    },
    'Wie komme ich auf eine andere Map?': {
      q: "How do I get to another map?",
      k: "other map another travel world gate portal teleport switch",
      a: "Through the <b>World Gate</b> in every town and camp: free of charge to any map whose minimum level you have reached."
    },
    'Was sind Teleportsteine?': {
      q: "What are Teleport stones?",
      k: "teleport stone teleport stones stone stones teleport island islands town towns shape jetty bridge partner stone marsh dead marsh crystal abyss lichtwacht moonfall blood steppe nightwatch harbor",
      a: "From Darkwood on, every town has a shape of its own – a courtyard of roots, a watch above a chasm, an ash harbor, a city of canals, an aerie in the clouds, a village on jetties, a fortress on a ridge, a basalt hexagon and the octagon of Lichtwacht; on the Shadow side a crescent moon, a star of palisades, a town among the dunes, one on a crater rim, a cross-shaped fortress and a fjord harbor. " +
        "Every map has a landscape of its own too: a forest of clearings, a canyon with high plateaus, ash islands, a winding river with a delta, sky islands, a marsh labyrinth, ridge and gorge, a volcano, a field of shards in the abyss, crater lakes, burnt clearings, a sea of dunes, a crater basin, terraced slopes and a fjord coast. " +
        "Where no path leads, you'll find <b>Teleport stones</b>: two stone posts with a glowing crystal. Stand on one for a moment or tap it, and you are on its partner stone right away – even on horseback. On the big map, every stone has a dashed line to its partner. " +
        "In the Wasteland they connect all the ash islands, on Frost Peak the sky islands without an ice bridge, in the Dead Marsh the sunken islands, in the Crystal Abyss the outer shards, in Moonfall the islands of the crater lakes, in the Blood Steppe the island in the Blood Lake and in Nightwatch the quay in the harbor."
    },
    'Was macht die Wegweiserin?': {
      q: "What does the Guide do?",
      k: "guide teleport travel hunting ground fast gold",
      a: "<b>{n:teleport}</b> takes you to the edge of any hunting ground for gold. The price is the minimum level of the area × 25 gold."
    },
    'Wer ist wer in {stadt}?': {
      q: "Who is who in {stadt}?",
      k: "who is who town city people npc merchants persons where do i find",
      a: () => `<ul>${[['aeltester', "main quest"], ['haendler', "potions"], ['waffen', "weapons"], ['ruestung', "armor"], ['bogenmacher', "bows, quivers, arrows"],
        ['schmied', "upgrading gear"], ['lehrmeister', "Skill Books, resets, changing your path"], ['alchemist', "materials"], ['teleport', "travel to the hunting grounds"],
        ['lager', "storage"], ['jaegerin', "hunting quests"], ['stallmeister', "horse"], ['post', "mail"], ['auktion', "Auction House"], ['arena', "Trial Arena"], ['pvp', "Tournament Arena"]]
        .map(([id, was]) => `<li><b>${rgName(id)}</b> – ${was}</li>`).join('')}</ul>And there is the World Gate to the other maps. The same people stand in every town and camp.`
    },

    // --- Gruppe, Gilde & Handel ---
    'Wie spiele ich mit anderen zusammen?': {
      q: "How do I play together with others?",
      k: "together multiplayer online server channel friends play coop co-op see other players find players",
      a: () => `Use the server button ({k:net} key) to enter a channel. Everyone in the same channel plays in the same world, at most ${NET_MAX} players per channel. With “Invite friends” you send a link straight to your channel.`
    },
    'Wie wechsle ich den Kanal?': {
      q: "How do I switch channels?",
      k: "channel switch change server play solo alone online offline",
      a: "With the server button ({k:net} key): there you choose a server and channel, or “Play Solo”. Whoever enters an empty channel runs its world; if they leave, someone else takes over automatically – the channel stays open."
    },
    'Wie gründe ich eine Gruppe?': {
      q: "How do I form a party?",
      k: "party group invite team together experience bonus create party make party leave party",
      a: () => `Tap another player → “Party”, or open the “Party” tab in the Friends &amp; Guild window ({k:social} key). Up to ${PARTY.max} players; ` +
        "every member nearby gets 10% more experience for each additional member nearby. The split is equal or by level."
    },
    'Können Licht und Schatten zusammen spielen?': {
      q: "Can Light and Shadow play together?",
      k: "light shadow side other side together party channel trade arena dungeon not in channel",
      a: "Yes. Party, trading and the Group Finder also work with the other side if you are in the same channel. Below level 50 you are on different maps – " +
        "the party then shows the member with “other map”. Together you can enter dungeons, instances and the Trial Arena (up to three of you). Only guilds stay within their own side."
    },
    'Was ist der Gruppenfinder?': {
      q: "What is the Group Finder?",
      k: "group finder lfg party search find dungeon role j",
      a: () => `From level ${GF.level} ({k:gf} key): choose your role (tank, healer or damage), create a listing for a dungeon or final boss, or join one. ` +
        "When the party is full or the leader presses “Go”, the game asks everyone whether they are ready and sends you to the entrance."
    },
    'Wie gründe ich eine Gilde?': {
      q: "How do I found a guild?",
      k: "guild found create clan join invite start leave join quit guild",
      a: () => `From level ${GUILD.level} for ${n(GUILD.price)} gold in the Friends &amp; Guild window ({k:social} key). ` +
        `You invite players from your channel, up to ${GUILD.maxMembers} members. The guild name is shown above your heads, and you have a guild chat of your own.`
    },
    'Wie füge ich Freunde hinzu?': {
      q: "How do I add friends?",
      k: "friends friend add friend list request invite friends add friends",
      a: "Tap another player → “Friend”. They get a request and accept it. You can see your friends in the Friends &amp; Guild window ({k:social} key)."
    },
    'Wie handle ich mit anderen Spielern?': {
      q: "How do I trade with other players?",
      k: "trade trading exchange swap player items gold other players",
      a: () => `Tap another player → “Trade”. Both of you put in up to ${TRADE_SLOTS} items and gold. The trade only goes through once both have confirmed the same offer.`
    },
    'Wie funktioniert die Post?': {
      q: "How does the mail work?",
      k: "mail post letter letters send offline postmistress",
      a: () => `At <b>{n:post}</b> you write letters to other characters – even to players who aren't online right now. You can add gold and up to ${POST_MAX_WARE} items. Mail is only available with an account.`
    },
    'Wie funktioniert das Auktionshaus?': {
      q: "How does the Auction House work?",
      k: "auction house auction buy sell market trade buyout",
      a: "At <b>{n:auktion}</b> you can offer items for instant purchase if you have an account: a price in gold, a duration of 12, 24 or 48 hours, plus a small listing fee. Others can buy even when you're not playing. " +
        "The item goes to the buyer by mail, the gold comes to you by mail; unsold items are sent back by mail."
    },
    'Wie melde oder blockiere ich jemanden?': {
      q: "How do I report or block someone?",
      k: "report block insult player ignore harass annoy abuse",
      a: "Tap the player (or their name in the chat) → “Block” or “Report”. Messages, speech bubbles and invitations from blocked players disappear. You can undo this on the player card, in the chat or under Settings → Account."
    },
    'Welche Regeln gelten im Chat?': {
      q: "What are the chat rules?",
      k: "rules code of conduct chat allowed forbidden insult filter swear swearing insults offensive toxic spam behavior",
      a: "The Code of Conduct: no insults, no scams, no spam. A filter replaces rude words with ***. All rules are on the “Code of Conduct” page (start screen and Settings → Account)."
    },

    // --- PvP-Arena ---
    'Gibt es PvP? Was ist die Turnierarena?': {
      q: "Is there PvP? What is the Tournament Arena?",
      k: "pvp tournament arena arena ranked fight player vs player 1v1 2v2 3v3 tournament master other players attack kill attacked",
      a: () => `Yes, at <b>{n:pvp}</b> (from level ${PVP.minLevel}). Online in a channel you fight against other players, otherwise against bots. Ranked Fight 1 vs. 1, 2 vs. 2 and 3 vs. 3: whoever falls is out, and the last team standing wins. ` +
        "There is also the unranked Tower Battle, 4 vs. 4. There is no gold and no loot, only rank points – and whoever falls loses neither experience nor gold."
    },
    'Kann ich in der Turnierarena gegen Bots kämpfen?': {
      q: "Can I fight bots in the Tournament Arena?",
      k: "bot bots computer ai opponent alone offline without server tournament arena pvp wait queue fill half points rank points",
      a: () => `Yes. At <b>{n:pvp}</b>, “Vs. Bots” starts a fight in the chosen mode right away (1 vs. 1, 2 vs. 2, 3 vs. 3 or Tower Battle), even without a server. ` +
        `If you wait in the queue for ${ABOT.wait} seconds without enough players joining, bots fill up automatically – as opponents and as teammates. No real players join a bot fight. ` +
        "The bots look like players (class, appearance, gear), have your level and gear like yours, and use their skills and potions. The higher your rank, the stronger they are (a bit weaker in Bronze, about equal at Champion). " +
        `Ranked fights against bots count <b>half</b>: win +${Math.floor(PVP.win / 2)}, loss −${Math.floor(PVP.loss / 2)} rank points, for the season too; wins count half for achievements. Giving up and leaving count as a loss. ` +
        `A win only counts after a real fight (at least ${ABOT.minFight || 12} seconds, and you must have dealt a good deal of damage yourself). There are ${ABOT.pause} seconds between two bot fights.`
    },
    'Wie funktionieren die Rangpunkte?': {
      q: "How do rank points work?",
      k: "rank ranks rank points bronze silver gold platinum diamond champion points pvp elo",
      a: () => `Win +${PVP.win}, loss −${PVP.loss} (never below 0), half of that against bots. Ranks: ${PVP_TIERS.map((x) => `${t(x.name)} ${n(x.min)}`).join(' · ')}. One rank applies to all Ranked Fights. If you leave a Ranked Fight, you lose it.`
    },
    'Was ist die Turmschlacht?': {
      q: "What is the Tower Battle?",
      k: "tower battle tower 4v4 blue red base kills",
      a: "Blue against Red, 4 vs. 4, just for fun and unranked. Whoever falls gets up again in their own base after a few seconds. If only one team stands in the circle around the tower, it charges the tower. " +
        "The team that brings the tower to 100% or gets 100 kills first wins; after 15 minutes, the team with more kills."
    },
    'Wie viel Schaden macht man im PvP? Gibt es One-Shots?': {
      q: "How much damage do you deal in PvP? Are there one-shots?",
      k: "pvp duel damage one-shot oneshot hit armor defense humans strong against humans tournament arena ranked fight cap healing",
      a: () => {
        const P = PVP_DMG;
        return `Not at similar levels (less than 10 levels apart): one hit takes at most ${p(P.maxHit)} of the HP (critical ${p(P.maxCrit)}), and at most ${p(P.windowMax)} within ${P.window} seconds – even with several opponents. ` +
          `Damage between players counts less (${p(P.mulLow)} up to level ${P.mulFrom}, ${p(P.mulHigh)} at level ${P.mulTo}), armor counts double (at most ${p(P.armorMax)} less), ` +
          `then come damage reduction and <b>Defense against humans</b>, magic, melee or ranged (at most ${p(P.otherMax)} together), and with every level you withstand ${p(P.pad)} more. ` +
          `Dodging and blocking work at half strength in PvP and only against basic attacks – skills always hit. Healing and life steal work at ${p(P.heal)}. Good stats against players: Defense against humans and <b>Strong against humans</b>. ` +
          "At equal levels, a duel usually lasts 10 to 20 seconds. With a big level gap it stays tough.";
      }
    },

    // --- Prüfungsarena ---
    'Was ist die Prüfungsarena?': {
      q: "What is the Trial Arena?",
      k: "trial arena arena challenge waves alone party gold arena master",
      a: () => `At <b>{n:arena}</b> (from level ${ARENA.minLevel}) you fight wave after wave, alone or with up to two party members. Every wave is stronger, elite monsters join from wave 4, and every 5th wave has a Wave Master. ` +
        "You get gold for every wave you clear – the higher your level, the more – paid out when you leave. The monsters come in big groups, and a wave is usually cleared in less than a minute; the spectators cheer in the stands. " +
        `You have ${ARENA.lives} lives – with your last death, the gold you've collected is gone.`
    },
    'Gibt es in der Prüfungsarena Beute?': {
      q: "Is there loot in the Trial Arena?",
      k: "arena loot experience gold reward worth",
      a: "The monsters give full experience and some gold (less than outside), but no items, stones, potions or materials. On top of that comes the wave gold, which grows with your level – all in all, the arena brings more gold per hour than farming outside, at level 80 about one and a half times as much as on the level 80 maps. " +
        "After the run, the result window also shows the gold per hour."
    },
    'Kann ich mit meiner Gruppe in die Prüfungsarena?': {
      q: "Can I enter the Trial Arena with my party?",
      k: "arena party group together alone friends two three players light shadow trial arena",
      a: "Yes, with up to three players: talk to the Arena Master as a party and tap “Enter with party” (or “Enter arena with party” in the “Party” tab). " +
        "Up to two members get an invitation with a countdown – no matter where they are, and Light and Shadow can mix. You fight in the same hall against the same waves; " +
        "with two players there are 1.5 times as many monsters, with three twice as many. Everyone gets as much wave gold, experience and gold as alone, and everyone has three lives of their own."
    },

    // --- Pferd ---
    'Wie bekomme ich ein Pferd?': {
      q: "How do I get a horse?",
      k: "horse ride riding mount stablemaster trial get",
      a: () => `From level ${STABLE_QUEST.level}, <b>{n:stallmeister}</b> (and every Stablemaster in the camps) has a trial for you: ${STABLE_QUEST.count} monsters from level ${STABLE_QUEST.minLevel} in ${STABLE_QUEST.time / 60} minutes. ` +
        `You may die up to ${STABLE_QUEST.lives} times along the way. After that you can buy a riding horse of your own there: ${n(HORSES[1].price)} gold, +${p(HORSES[1].speed)} move speed.`
    },
    'Was ist das Kriegsross?': {
      q: "What is the Warhorse?",
      k: "warhorse horse faster buy stablemaster mount",
      a: () => `From level ${HORSES[2].level}, the Stablemaster sells the Warhorse for ${n(HORSES[2].price)} gold. It gives +${p(HORSES[2].speed)} move speed instead of +${p(HORSES[1].speed)}.`
    },
    'Was ist der Drache (Glutschwinge)?': {
      q: "What is the dragon (Emberwing)?",
      k: "dragon dragons emberwing fly flying flight mount buy stablemaster level 60 faster price cost get a dragon",
      a: () => `From level ${HORSES[3].level}, the Stablemaster sells the <b>Emberwing</b>, a dragon, for ${n(HORSES[3].price)} gold – you need to own a horse first. ` +
        `It gives +${p(HORSES[3].speed)} move speed (Warhorse +${p(HORSES[2].speed)}) and hovers just above the ground: it simply flies over trees, rocks, water, lava and chasms.`
    },
    'Wo kann mein Drache fliegen?': {
      q: "Where can my dragon fly?",
      k: "dragon fly flying water trees wall dungeon instance arena duel land dismount emberwing",
      a: "Almost everywhere out in the world – only walls and palisades, houses, pillars and the rocky edge of a map stop it. " +
        "In dungeons, instances, the Trial Arena, the Tournament Arena and in duels it doesn't fly: there it walks with you on the ground, as fast as a Warhorse, " +
        "and walls, pillars, doors, water and lava stop it like anyone on foot. If you fly up to one of them, you land first. " +
        "If you dismount above water or trees, you land on the nearest free spot. Far out over the sea, a gorge or dense forest there is no room to land, so you stay in the saddle. " +
        "As with a horse, attacking or using a skill makes you dismount."
    },
    'Wie fliege ich mit dem Drachen höher?': {
      q: "How do I fly higher with the dragon?",
      k: "dragon high higher climb descend fly altitude space page up page down button arrow phone emberwing",
      a: "While your dragon is flying, <b>Space</b> takes you a bit above the trees, and pressing it again brings you back down " +
        "(instead of attacking; PgUp/PgDn work too). On your phone, two big buttons, “Climb” and “Descend”, appear to the left of the skills while you fly (you can move them in “Customize HUD”). Up there you're just as fast and " +
        "can't fly over anything you couldn't fly over below – walls and houses still stop you. Dismounting, attacking with the mouse, using a skill, " +
        "teleporting, dying, and dungeons, instances, arenas and duels bring you back down."
    },
    'Kann ich die Farbe meines Drachen ändern?': {
      q: "Can I change the color of my dragon?",
      k: "dragon color colour change blue red black white stablemaster emberwing look",
      a: "No, you choose it only once. The Emberwing comes in red, blue, black and white. You pick the color when you buy it from the Stablemaster – " +
        "after a confirmation, it's final. If you bought your dragon before version 14.67, it keeps its color, and you may set it exactly once more at the " +
        "Stablemaster (confirm or change it). Other players see your dragon in your color."
    },
    'Wie steige ich auf mein Pferd?': {
      q: "How do I mount my horse?",
      k: "mount dismount ride horse key r speed",
      a: "With the horse button or the {k:ride} key. Attacking makes you dismount. On foot, your speed from shoes, bonuses and buffs is capped at +25% – the horse's speed comes on top of that."
    },
    'Meine Pferde-Prüfung ist abgelaufen.': {
      q: "My horse trial has run out of time.",
      k: "trial expired time over again stablemaster failed",
      a: "The trial is over after 20 minutes. Simply talk to a Stablemaster again and start it over. You can also cancel it there at any time."
    },

    // --- Konto & Cloud ---
    'Brauche ich ein Konto?': {
      q: "Do I need an account?",
      k: "account register sign up log in login cloud save change device play without account no account offline transfer another phone new phone device password forgot",
      a: "No, without an account your device saves the game. With an account (account name and password, no email needed), your characters are safe on the server – you can continue on phone, PC or tablet. Mail and the Auction House are only available with an account."
    },
    'Wie viele Charaktere kann ich haben?': {
      q: "How many characters can I have?",
      k: "characters number slots second character new character switch delete character create character",
      a: () => `Up to ${MAX_CHARS} characters. To switch, go to Settings → “Character and Game” → “Switch character”.`
    },
    'Wird mein Spielstand gespeichert?': {
      q: "Is my progress saved?",
      k: "save saved progress savegame lost cloud backup",
      a: "Yes, automatically – every now and then, when you level up and when you close the game. With an account, also in the cloud: the start screen then shows “☁ saved to account”."
    },
    'Wie kann ich euch Feedback geben oder einen Fehler melden?': {
      q: "How can I give you feedback or report a bug?",
      k: "feedback bug error report wish idea suggestion praise contact write developer support",
      a: () => "Settings → Account → “Send feedback”: choose bug, wish or praise, add 1–5 stars if you like and write us a few sentences. You need an account for this; only the operator can read it. " +
        `As a thank-you, each character gets the following once: ${game.player ? `${FEEDBACK_DANK.potions} × ${t(potionInfo('hp').name)}, ${FEEDBACK_DANK.potions} × ${t(potionInfo('mp').name)} (${potionSizeFor(game.player.level).id}) and ${FEEDBACK_DANK.scrolls} × ${t(BLESSING.name)}` : "a few potions and a Blessing Scroll"}. ` +
        "Players who misbehave should be reported through their name in the chat or their player card instead."
    },
    'Wo kann ich Seelenstein bewerten?': {
      q: "Where can I rate Seelenstein?",
      k: "rate rating stars review app store google play microsoft store",
      a: () => (typeof bewertenLink === 'function' && bewertenLink()
        ? `In the app: Settings → Account → “Rate” opens Seelenstein ${t(bewertenStoreOrt())}. Thank you, that helps us a lot!`
        : "You can rate the game in the apps (App Store, Google Play, Microsoft Store): Settings → Account → “Rate”. In the browser you can send us feedback instead (Settings → Account → “Send feedback”).")
    },
    'Wie lösche ich mein Konto?': {
      q: "How do I delete my account?",
      k: "account delete remove erase data",
      a: "Settings → Account → “Delete account” (or the “Delete account” page on the start screen). You confirm with your account name and password, and then everything on the server is deleted – this can't be undone."
    },

    // --- Einstellungen ---
    'Was kann ich einstellen?': {
      q: "What settings are there?",
      k: "settings options gear cog menu graphics quality",
      a: "[[Click the gear at the top right or press {k:opts}|Tap the gear in the menu (☰) at the top right]]. Tabs: Graphics, Audio, Language, Controls, Key Bindings, Character and Game, and Account. Everything applies to this device."
    },
    'Das Spiel ruckelt oder der Akku ist schnell leer.': {
      q: "The game stutters or the battery drains fast.",
      k: "stutter lag slow battery fps graphics performance hot warm gets hot heat overheating phone",
      a: "Under Graphics: quality “Low” saves battery (no shadows or grass), frame rate “30 (Battery)” keeps your phone cooler, and 2D instead of 3D uses the least power."
    },
    'Kann ich zwischen 3D und 2D wechseln?': {
      q: "Can I switch between 3D and 2D?",
      k: "3d 2d view switch graphics",
      a: "Yes: Settings → Graphics → View 3D or 2D. The game reloads briefly, and your progress stays."
    },
    'Wie ändere ich die Kamera?': {
      q: "How do I change the camera?",
      k: "camera zoom far near over the shoulder view",
      a: "Settings → Graphics → Camera: Near, Normal, Far or Over-the-shoulder. In the over-the-shoulder view, you turn the camera by dragging."
    },
    'Wie stelle ich die Sprache um?': {
      q: "How do I change the language?",
      k: "language english german change translation",
      a: () => `Settings → Language, or the globe at the top right of the start screen. You can choose: ${Object.values(LANGS).join(', ')}.`
    },
    'Wie mache ich den Ton aus?': {
      q: "How do I turn off the sound?",
      k: "sound music quiet loud mute audio volume",
      a: "Settings → Audio: sound effects, music and their volumes. The Blacksmith also has a sound button of its own."
    },
    'Kann ich Schadenszahlen, Namen oder das Wackeln ausschalten?': {
      q: "Can I turn off damage numbers, names or the screen shake?",
      k: "damage numbers names shake hide turn off display",
      a: "Yes, under Settings → Graphics: you can turn screen shake, damage numbers, villager names and your own life bar on and off."
    },
    'Wie ändere ich mein Aussehen?': {
      q: "How do I change my appearance?",
      k: "appearance hairstyle hair face change look gender male female eyes skin color customize",
      a: "In the character window with “Change Appearance” or under Settings → “Character and Game”. Hairstyle, hair, skin and eye color, eye shape and face markings; other players see your look."
    },
    'Meine Figur steckt fest oder kommt nicht mehr ins Spiel – was tun?': {
      q: "My character is stuck or can't get back into the game – what can I do?",
      k: "stuck hang hangs bug bugged can't enter rescue town back wall water crash crashed loading screen",
      a: () => `<b>If it is stuck in the game</b> (wall, water, outside the map): Settings → “Character and Game” → “Stuck? Return to town”. After ${RETTEN.count} seconds you're in the safe town of your side; damage interrupts it, and afterwards you have to wait ${RETTEN.cd / 60000} minutes before using it again. In an instance, the tower, the arena or a dungeon, the progress there is lost; in a duel and in the Tournament Arena it doesn't work.<br>` +
        "<b>If it can't get in at all:</b> in the character selection, tap 🛟 (at the top left of the character's card) and confirm “Rescue character”. The character then appears in the safe town, and damaged data is repaired – items, gold and levels stay. With an account, the rescue is saved to the account too. If entering still fails, the game shows a message with a short error text – please send us a screenshot of it."
    },
    'Die Welt ist plötzlich weg oder das Spiel ist abgestürzt.': {
      q: "The world is suddenly gone or the game has crashed.",
      k: "world gone black blue gray empty crashed crash graphics memory phone iphone reload black screen blank screen white screen",
      a: "On phones with little memory, the device can take the 3D graphics away from the game. The game then restarts the graphics by itself (“Graphics restarted” in the chat) and reloads if necessary – after that, you continue right away with your character. If this happens often, a lower quality or the 2D view under Settings → Graphics helps."
    },

    // --- angeln.js ---
    'Wie funktioniert Angeln?': {
      q: "How does fishing work?",
      k: "fishing fish fishing rod rod float bite strike reel line water lake river sea catch fish bait lure how to fish",
      a: "Buy a fishing rod from the Fisherwoman (in every town and camp; {n:haendler} also has the Hazel Rod). Stand by the water and [[press {k:angeln} or {k:interact}|tap the “Fishing” button that appears there]]. " +
        "When the float dips, tap at once (the <b>strike</b>). Then the fight begins: holding reels in and tightens the line, letting go loosens it. " +
        "Keep the marker in the green zone until the catch bar is full. If the line is too tight, it snaps; if it's too loose, the fish shakes itself free."
    },
    'Wo bekomme ich eine Angel und welche ist die beste?': {
      q: "Where do I get a fishing rod and which one is best?",
      k: "fishing rod rod buy fisherwoman hazel bamboo ash emberfiber moonsilver best price",
      a: () => `The Fisherwoman in every town and camp sells five fishing rods: ${ANGELN.ruten.map((R) => `<b>${t(R.name)}</b> (from level ${R.level}, Fishing Level ${R.stufe}, ${n(R.preis)} gold)`).join(', ')}. ` +
        "Better rods make fish bite faster, widen the green zone while reeling in and bring rare catches more often. For lava you need the Emberfiber Rod or the Moonsilver Rod."
    },
    'Welche Fische gibt es wo?': {
      q: "Which fish are there, and where?",
      k: "fish kinds species where which waters lake marsh sea ice lava blood lake night rare legendary catch log fishing spot fishing spots",
      a: () => `Every kind of water has its own species: ${Object.values(AN_POOLS).map((x) => t(x.name)).join(', ')}. ` +
        "Rare fish only come with a higher Fishing Level, legendary ones from a certain Fishing Level. Some bite only at night. Your Catch Log is in the character window under “Fishing &amp; Cooking”."
    },
    'Was bringt die Angelstufe?': {
      q: "What does the Fishing Level do?",
      k: "fishing level level skill experience rise chance rare better",
      a: "Every catch gives fishing experience (rare ones more, a new species an extra 15). With a higher Fishing Level (1–100), fish bite faster, the green zone gets wider, and rare fish, treasures and legendary species become more common. Junk becomes rarer."
    },
    'Was mache ich mit Fischen?': {
      q: "What do I do with fish?",
      k: "fish sell trade mail auction house cook supplies bag stack",
      a: "Fish are in your bag under “Supplies” (they stack). You can sell them to any merchant and the Fisherwoman, send them by mail, offer them in the Auction House or cook them into dishes with small buffs at a Cooking Spot."
    },
    'Kann ich beim Angeln Schätze finden?': {
      q: "Can I find treasure while fishing?",
      k: "treasure treasures message in a bottle treasure box pearl fire opal gold junk boot",
      a: "Yes, rarely: a Message in a Bottle (gold), a Small Treasure Box (gold, Soul Shards, sometimes a Blessing Scroll), a Pearl or, in lava and the Blood Lake, a Fire Opal – merchants pay a lot of gold for both. The higher your Fishing Level and the better your rod, the more often treasures come."
    },

    // --- begleiter.js ---
    'Kann ich Dungeons, Instanzen und den Turm allein spielen?': {
      q: "Can I play dungeons, instances and the tower alone?",
      k: "companions companion alone solo ai bot bots allies party fill dungeon instance tower hell throne final boss raid tank healer damage formation distance ranged melee sign symbol role",
      a: "Yes – with <b>companions</b>. These are AI allies who fill up your party: “Enter with companions” at the entrance, " +
        "“Fill up with companions” at the stone circle of the exit inside, “Start with companions” at the tower, or “Go with companions” in the Group Finder ({k:gf} key). " +
        "You choose the roles yourself or let the game pick them to match yours: the tank goes ahead and holds the monsters, the healer heals from the back row " +
        "(green beam, green number), and damage dealers join the attack – ranged fighters from a distance, melee fighters up close. They attack nearby monsters by themselves, " +
        "even when you're standing still, and then return to their loose formation around you. The sign above their heads shows the role " +
        "(shield, cross, sword, bow or spark). They are about 55% as strong as a character of your level with your gear, and they run out of red warning areas."
    },
    'Was kosten Begleiter und was bekommen sie?': {
      q: "What do companions cost and what do they get?",
      k: "companions rent cost gold price loot experience pay expensive",
      a: "Companions cost <b>rent in gold each time you enter</b>. It depends on your level and on the content (a dungeon is cheapest, " +
        "then instance, final boss, Hell Throne and tower). The table is in the character window on the “Companions” page. They get <b>no loot</b> " +
        "and no experience – everything stays as if you were alone. If you step out briefly or fall, they wait 5 minutes without new rent."
    },
    'Warum sind meine Begleiter gegangen?': {
      q: "Why did my companions leave?",
      k: "companions gone left disappeared goodbye other players party dead fallen revive",
      a: "You only have companions while you're alone. If you're in a party with real players, or a real player enters the same content, " +
        "they leave after a few seconds. They also leave if you stay outside for more than 5 minutes. Fallen companions get up again after the fight."
    },

    // --- benachrichtigung.js ---
    'Kann mich das Spiel erinnern (Benachrichtigungen)?': {
      q: "Can the game remind me (notifications)?",
      k: "notification notifications reminder reminders remind push message messages iphone ipad windows app daily reward world boss double xp weekend season break",
      a: (e) => "Yes, in the <b>iPhone/iPad app</b> and in the <b>Windows app</b>: Settings → “Character and Game” → " +
        "turn on <b>Notifications</b> (off by default; the iPhone asks for permission once). Seelenstein then reminds " +
        "you of the <b>Daily Reward</b> (the next day at about the time you last played), " +
        `of the start of every <b>Double XP Weekend</b> (Friday ${uhr(EV.ep.ab)}), ${e.z.saisonVor} days before the <b>end of the PvP season</b> ` +
        `(if you have fought Ranked Fights), from level ${WB.minLevel} of the next <b>World Boss</b> in the evening (${Math.round(e.z.bossVor / 60000)} minutes before) ` +
        `and once with a friendly hello after ${e.z.pause} days without playing. At most ${e.z.proTag} a day, never between ` +
        `${uhr(e.z.nacht)} and ${uhr(e.z.morgen)}, and not while you're playing. Everything is scheduled only on your device, without a server; ` +
        "turning it off deletes all scheduled notifications. The Windows app notifies you as long as it is running (even when minimized). " +
        "<b>In the browser and in the Android app</b> there are no notifications – the game would need a push server of its own for that."
    },

    // --- bossansturm.js ---
    'Was ist der Boss-Ansturm?': {
      q: "What is the Boss Rush?",
      k: "boss rush final bosses time leaderboard week arena master trial arena level 80 endgame",
      a: () => "From level 80, the <b>Arena Master</b> sends you into the Boss Rush: all ten final bosses of your side, one after another, in a hall of the Trial Arena, " +
        `alone or with up to two party members. The clock runs from the first boss to the last; you have ${BA.lives} lives, and every death costs time. ` +
        `The first clear each day brings ${n(BA.lohn.gold)} gold, ${BA.lohn.spl} Soul Shards and one Aether Core. ` +
        "Your times are on the <b>leaderboard</b> under “Boss Rush”: per week and class, separately for solo and party."
    },

    // --- emotes.js ---
    'Wie winke, tanze oder setze ich mich hin (Emotes)?': {
      q: "How do I wave, dance or sit down (emotes)?",
      k: "emote emotes gesture gestures wave sit sit down dance cheer bow laugh command chat",
      a: "Tap the small button with the face on the right side of the chat – all emotes are there: Wave, Sit, Dance, Cheer, Bow and Laugh. " +
        "Commands work in the chat too: <b>/wave</b>, <b>/sit</b>, <b>/dance</b>, <b>/cheer</b>, <b>/bow</b>, <b>/laugh</b>. " +
        "Other players see your gesture; it ends as soon as you move or attack."
    },

    // --- garderobe.js ---
    'Wie ändere ich das Aussehen meiner Ausrüstung (Garderobe)?': {
      q: "How do I change the look of my gear (Wardrobe)?",
      k: "wardrobe look transmog appearance skin clothes fashion recolor change appearance armor weapon collection",
      a: "Every look you equip or loot once goes into your <b>Wardrobe</b> (character window → <b>Collection</b> → Wardrobe). " +
        "Pick a slot and a collected look there: your character shows a preview, and for some gold the item you're wearing takes on that look. " +
        "Stats, bonuses, plus and rarity stay, only the look changes – other players see it too. You can go back to the original for free at any time."
    },
    'Welche Aussehen darf ich in der Garderobe nutzen?': {
      q: "Which looks may I use in the Wardrobe?",
      k: "wardrobe locked which looks allowed class path level weapon type sword axe two-hander trade look gone",
      a: "Only what you could wear yourself: your class, your path (Two-Handers only on the Path of the Body) and your level (an Eternal look only from level 80). " +
        "Weapons stay within their type – sword and axe can be swapped with each other, and so can Two-Hander and battle axe. " +
        "If you give an item away (trade, mail, Auction House, Account storage), it leaves in its original look; you keep the looks you have collected."
    },

    // --- gilden-inhalte.js ---
    'Was sind Gildenstufen?': {
      q: "What is the guild level?",
      k: "guild level guild levels guild contribution contribution guild bonus experience gold crest banner sign",
      a: "Every member collects guild contribution: monsters (at most 10 levels below you) 1 point, elites 2, Soulstones 8, dungeon bosses and instance Guardians 25, instance bosses, final bosses and the tower 60, every quest 15, Daily Task 10, Weekly Task 40, World Boss 120, guild boss 300, Border battle 150 (win) or 60. " +
        "The total of all members determines the guild level from 1 to 10: +1% experience for every two levels (up to +5%), from level 3 more gold from monsters (up to +10%) and signs above your name: Guild ribbon (3), Crest (5), Gold trim (8), Standard (10). Everything is shown in the Friends &amp; Guild window ({k:social} key) on the “Guild” tab."
    },
    'Warum sieht ein Mitglied eine andere Gildenstufe als ich?': {
      q: "Why does another member see a different guild level than I do?",
      k: "guild level different sync guild contribution server",
      a: "Guilds have no storage of their own on the server. Everyone remembers the contributions they have seen from the other members. When you're in the same channel at the same time, your devices compare their lists – then everyone also knows the contributions of members who aren't there right now. Play together, and the level is the same everywhere. " +
        "A member collects at most 10,000 points a day and counts for at most 130,000 towards the guild level – a guild only reaches level 10 with at least four hard-working members."
    },
    'Wie funktioniert der Gildenboss?': {
      q: "How does the guild boss work?",
      k: "guild boss guild hall hall boss oathwarden ostrun week guild call summon",
      a: "In the Friends &amp; Guild window ({k:social} key), “To the guild hall” takes you to your guild's hall. Once a week (Monday to Sunday, UTC), a member can call Oathwarden Ostrun there. Everyone in the hall joins the fight; he gets more HP with every fighter – he can be beaten alone. " +
        "Watch the warning areas: Oath Strike (in front, then behind), Banner Storm (lanes), Crest Rain (checkerboard), Vow Leap and his Oathguards. Once a week, every participant gets a piece of gear, gold, Soul Shards and 300 guild contribution. After 15 minutes he withdraws – then you can call him again."
    },
    'Was ist die Grenzschlacht?': {
      q: "What is the Border battle?",
      k: "border battle battle light shadow flag flags honor evening pvp bots",
      a: () => `Twice every evening (18:00 and 20:00 UTC, right now ${schlachtZeiten()} in your time zone) for 30 minutes: Light against Shadow on the Tower Meadow, from level 50. ` +
        "Join through Character ({k:char} key) → Events, at the Tournament Master or in the guild window. Bots fill up the teams. There are three flags: whoever stands at a flag alone captures it; each flag you own brings one point per second, each kill two – at 600 points your side wins. After that, the result window shows the ranking of the battle."
    },
    'Wofür ist Ehre gut?': {
      q: "What is honor good for?",
      k: "honor exchange border battle reward",
      a: "You get honor in the Border battle (win 30, loss 12, at most three times per round). Under Character ({k:char} key) → Events you can exchange it: 20 honor for 30 Soul Shards, 40 for an Experience Ring, and from level 75, 60 for 2 Aether Cores and 120 for a gem."
    },

    // --- haustiere.js ---
    'Wie bekomme ich ein Haustier?': {
      q: "How do I get a pet?",
      k: "pet pets companion animal fox owl hedgehog beetle salamander crystal spirit snow hare moth mushling sheep lamb mini boss loot farm luck location collection",
      a: "Every character has the <b>Little Hedgehog</b> from the start. All other pets are rare loot from defeating monsters – everyone rolls for themselves: " +
        "Fox Kit in Sunny Meadows, Darkwood and Dusk Meadows, Owlet from monsters at night, Lantern Beetle in dungeons, Crystal Spirit at " +
        "Soulstones, Snow Hare on Frost Peak and in Nightfrost, Mushling in Dead Marsh, Black Moor and Naga Jungle, Ember Salamander at the Fire Mountain, " +
        "on Titan Ridge and in Ashwood, Moon Moth in the Soul Grove and on the Misty Coast, Cloud Lamb on the Sky Terraces and in Thunder Gorge. " +
        "Then there are seven <b>Mini Bosses</b> – small versions of big bosses, only from exactly that boss: World Dragon Ignar, Thunder Titan Tarkon, Lich King " +
        "Morrak and the four World Bosses. If you farm for it, a pet takes 2–4 hours on average, a Mini Boss about 11–15 wins. A luck counter makes " +
        "the find certain after 2.5 times that at the latest. Location, chance and luck are shown in the character window on the <b>Pets</b> tab."
    },
    'Sehen andere Spieler mein Haustier?': {
      q: "Can other players see my pet?",
      k: "pet visible other players see show graphics low name level badge inspect",
      a: "Yes – the pet you've called also runs behind you for other players (2D and 3D). Its level is always shown next to it as a small round badge, " +
        "and its name too if names are turned on. When someone inspects you, it is listed below your level. It hides when you're invisible " +
        "or flying high on the dragon. With “Low” graphics, the game only shows the pets of the players closest to you."
    },
    'Welchen Bonus gibt mein Haustier?': {
      q: "What bonus does my pet give?",
      k: "pet bonus buff strong against monsters bosses soulstones players damage experience gold shards move speed regeneration defense pvp mini",
      a: "Every pet has a bonus of its own. It only works while the pet is with you (always just one); at level 1 it's a fifth of the maximum, " +
        "growing evenly up to level 20. <b>Little Hedgehog</b> Strong against monsters up to 5%, <b>Fox Kit</b> gold from monsters up to 5%, <b>Owlet</b> " +
        "experience from monsters up to 6%, <b>Lantern Beetle</b> Soul Shards up to 8%, <b>Crystal Spirit</b> Strong against Soulstones up to 8%, " +
        "<b>Snow Hare</b> move speed out of combat up to 5%, <b>Mushling</b> HP regeneration up to 0.5%, <b>Ember Salamander</b> Defense against " +
        "monsters up to 6%, <b>Moon Moth</b> experience up to 8%, <b>Cloud Lamb</b> Defense against monsters up to 8%. Mini Bosses: <b>Mini Ignar</b> Strong against " +
        "monsters up to 10%, <b>Mini Varnhal</b> Strong against Soulstones up to 10%, <b>Mini Helyra</b> Strong against bosses up to 10%, <b>Mini Aurun</b> Strong " +
        "against bosses up to 8%, <b>Mini Morvath</b> Defense against monsters up to 9%, <b>Mini Morrak</b> Strong against players up to 5% and <b>Mini Tarkon</b> " +
        "Defense against players up to 5%. The monster bonuses rest in PvP; the two player bonuses only work in open combat between the sides, never in duels and " +
        "not in the Tournament Arena. You can see your value in the character window under Stats."
    },
    'Wie steigt mein Haustier eine Stufe auf?': {
      q: "How does my pet level up?",
      k: "pet level up leveling xp experience animal level 20 fast rise",
      a: "The pet you've called gets experience when you defeat monsters: about one point per monster of your level, more for Soulstones and " +
        "bosses (at most 50 per kill), almost nothing for much weaker monsters – just like your own experience. This keeps going at " +
        "level 80 too. The first levels come quickly (level 2 after 20 points, level 5 after 345), while level 20 takes " +
        "15,635 points in total – a few weeks of playing. Every pet levels up on its own. The level, the experience bar and the bonus now, at the next " +
        "level and at level 20 are shown in the character window on the <b>Pets</b> tab."
    },

    // --- kochen.js ---
    'Wie koche ich?': {
      q: "How do I cook?",
      k: "cook cooking cooking spot stove campfire recipe recipes dish dishes food cooking level",
      a: "Go to a Cooking Spot (in every town and camp, next to the Fisherwoman) or light a campfire outdoors, then [[press {k:interact}|tap “Cook”]]. " +
        "Every recipe needs fish and ingredients. Your Cooking Level rises with every dish, and better recipes only come at a certain Cooking Level."
    },
    'Was bringen Gerichte?': {
      q: "What do dishes do?",
      k: "dish dishes food eat meal buff effect regeneration experience mana defense hp minutes foods hungry",
      a: () => `A dish you've eaten works for ${Math.round(KOCH.dauer / 60)} minutes of playing time, one made from your own harvest even for an hour – always just one, a new one replaces the old one. The effects are small: ` +
        KOCH_REZEPTE.map((R) => `<b>${t(R.name)}</b> (${wirk(kochWirkungText(R.w))})`).join(', ') + ". You can eat in your bag under “Supplies” or at the Cooking Spot."
    },
    'Woher bekomme ich Zutaten?': {
      q: "Where do I get ingredients?",
      k: "ingredients ingredient herbs sea salt flatbread bread butter game meat meat frost mint ember pepper",
      a: "The Fisherwoman sells Bundles of Herbs, Sea Salt, Flatbread and Butter. Game Meat is dropped by wild animals (wolves, boars, bears, big cats), Frost Mint by monsters on Frost Peak and in Nightfrost, Ember Pepper by monsters at the Fire Mountain, on Titan Ridge and in Ashwood."
    },
    'Wie mache ich ein Lagerfeuer?': {
      q: "How do I make a campfire?",
      k: "campfire fire light make outdoors cook wilderness",
      a: () => `In the character window ({k:char}) under “Fishing &amp; Cooking”: “Light a campfire” – or put “Campfire” on a free slot of the action bar. It burns for ${Math.round(KOCH.feuer / 60)} minutes in front of your character (not in towns, there is a Cooking Spot there). Other players see it and may cook at it too.`
    },

    // --- risslauf.js ---
    'Was sind Rissläufe?': {
      q: "What are Rift Runs?",
      k: "rift rifts rift run runs time timed dungeon key keys key level rift keeper rift lord level 80 endgame mythic",
      a: "From level 80, the <b>Rift Keeper</b> (Kazehana, Moonfall and the camps of the level 80 maps) opens a rift: a timed dungeon that is rolled anew for every run – alone or with up to five players. " +
        "Defeated monsters fill the <b>rift energy</b>; when it is full, the Rift Lord appears in the last room. When he falls, the rift is closed. You have 10 minutes, and every death costs 10 seconds."
    },
    'Wie funktioniert die Schlüsselstufe bei Rissläufen?': {
      q: "How does the Key level work in Rift Runs?",
      k: "key level keys rise drop rift time third best record",
      a: "You start with Key level 1. If you close the rift in time, it goes up by 1 – with more than a third of the time left, by 2. Too late, left or cancelled (reloading counts too) once the clock is running: it goes down by 1. " +
        "Every level gives the monsters 8% more HP and 4.5% more damage – there is no upper limit. You may also choose any lower level – nothing is taken off there."
    },
    'Was sind die Regeln der Woche bei Rissläufen?': {
      q: "What are the weekly rules in Rift Runs?",
      k: "weekly rules rule week affix affixes bursting frenzy shield time pressure elite lightning poison swarm rift",
      a: "Every week (from Monday, 0:00 UTC), two or three rules apply to everyone: <b>Bursting Bodies</b> (monsters explode when they die), <b>Frenzy</b> (wounded monsters go into a rage), <b>Shield Ward</b> (the Rift Lord calls shield wardens), " +
        "<b>Time Pressure</b> (less time, more loot), <b>Elite Flood</b>, <b>Rift Lightning</b>, <b>Poison Trail</b> and <b>Swarm</b>. The Rift Keeper and the character window under “Rift Runs” show which ones are active right now."
    },
    'Was gibt es für Rissläufe?': {
      q: "What do I get for Rift Runs?",
      k: "reward rewards loot rift run gold shards gem aether core leaderboard best record",
      a: "Depending on the Key level: gold, Soul Shards, experience, from level 4 Aether Cores and a chance of a gem (from level 20 also Tier II). Closed too late: half of it, and no gem. " +
        "Your best runs are in the character window and on the leaderboard under “Rift Runs” (players in your channel and your own characters)."
    },

    // --- ruf.js ---
    'Was bringt der Ruf bei den vier Lagern?': {
      q: "What does Reputation with the four camps do?",
      k: "reputation camp camps lichtwacht soul watch beacon watch sun court elder camp task dye recipe cooking title keeper pet sun lion level 80 endgame",
      a: () => `From level ${RUF.minLevel} you make a name for yourself in the camps of the level 80 maps: <b>Lichtwacht</b> (Crystal Abyss), <b>Soul Watch</b> (Soul Grove), ` +
        "<b>Beacon Watch</b> (Misty Coast) and <b>Sun Court</b> (Sky Terraces). You earn Reputation for monsters and Soulstones on the camp's map, " +
        `for its World Boss, for treasure chests and, once a day, for the elder's <b>Camp task</b> (+${RUF.auftrag.ruf}). ` +
        "Ranks: Stranger, Known, Valued, Allied, Keeper. Known brings a cooking recipe of the camp, Valued a dye for Eternal gear (at the Refiner), " +
        "Keeper a title. Whoever is Allied with all four camps gets the <b>Sun Lion Cub</b>. The elder of each camp shows you where you stand."
    },

    // --- stadtangriff.js ---
    'Was sind Stadt-Angriffe?': {
      q: "What are city attacks?",
      k: "city attack attacks town siege wave waves gate city guard defend leader",
      a: () => `Every two to three hours (next at ${stadtZeiten()} in your time zone), monsters attack the town of every map where someone is playing. Five minutes before, the chat tells you which gate will be hit. ` +
        "The fight takes place outside the gate – the town itself stays safe. Four City Guards help. After three to five waves comes a leader; when they fall, the town is saved. If the attackers are left alone at the gate, they smash it in."
    },
    'Was bringt die Verteidigung einer Stadt?': {
      q: "What do I get for defending a town?",
      k: "city town attack defend reward contribution gate gold experience aether core gem",
      a: "Everyone is rewarded by their <b>contribution</b> (your own damage to the attackers compared with the others outside the gate; if you only heal or help, by your time outside the gate): experience and gold, from level 40 with some luck an Aether Core, from level 75 rarely a gem. " +
        "On top of that come experience and loot for every monster you hit yourself. If the gate falls or it takes too long, there is less. The attackers' strength depends on the number of players – alone it's easily doable."
    },

    // --- zuhause-ausbau.js ---
    'Wie verbessere ich meine Mainbase, Türme und Mauern?': {
      q: "How do I upgrade my Main Base, towers and walls?",
      k: "main base base house level upgrade improve expand cost price expensive build time builder builders tap click tower wall gold mine home hut palace upgrade tower upgrade wall upgrade house towers walls",
      a: () => "At home, simply tap whatever you want to upgrade: the <b>Main Base</b> (your house), a <b>tower</b>, a <b>wall</b>, the <b>Gold Mine</b> or a <b>garden plot</b>. " +
        `The card shows what the next level brings, what it costs and how long it takes to build. Everything costs only gold, and every level more than the one before. The Main Base starts as a small wooden hut and has ${ZA.base.length} levels up to the “${t(ZA.base[ZA.base.length - 1].name)}” (${n(ZA.base[1].gold)} gold for level 2, ${n(ZA.base[9].gold)} for level 10, ${n(ZA.base[ZA.base.length - 1].gold)} for the last one); ` +
        `with every level it looks better and withstands more, and you get more and better towers, walls and Gold Mine levels. Higher levels also need a certain character level: level 10 is available from ${zaLv(10)}, level 15 from ${zaLv(15)} and level ${ZA.base.length} from ${zaLv(ZA.base.length)}. ` +
        `The first levels take 10 to 20 seconds, later ones minutes and hours – building goes on even when you're not playing. Every construction needs a <b>builder</b>: you start with ${ZA.bauer[0]}, and with a higher Main Base you get up to ${ZA.bauer[ZA.bauer.length - 1]}.`
    },
    'Wie stelle ich zu Hause etwas um?': {
      q: "How do I move something at home?",
      k: "move moving relocate place change position house tower wall gold mine plot furniture decor home rearrange",
      a: "Tap the piece and then <b>Move</b>. It sticks to your mouse pointer right away: a click puts it down, <b>R</b> rotates it, <b>Esc</b> cancels. On your phone, drag it to its new place with your finger and tap <b>✓</b>. " +
        "Green means it fits; if it's red, the reason is shown at the top. It costs nothing. The Main Base takes everything inside along with it. If you want to rearrange a lot at once, you can also use <b>Build → Move</b>."
    },
    'Wie drehe ich zu Hause etwas?': {
      q: "How do I rotate something at home?",
      k: "rotate turn direction orientation align side sideways lengthwise move door house tower gold mine plot furniture decor home key r",
      a: "Tap the piece and then <b>Rotate</b> (on PC also the <b>R</b> key): it makes a quarter turn on the spot, as often as you like and for free. This works with towers, the Gold Mine, garden plots, the Cooking Spot, most furniture and almost all decor. " +
        "A rotated plot lies lengthwise and then needs three tiles to the back instead of to the side. For the Main Base, the button is called <b>Move door</b>: the front door moves to the left, to the middle or to the right, while the house itself always faces the front. " +
        "While building and moving, <b>R</b> or the <b>Rotate</b> button also turns whatever you are holding. Walls, trees, lanterns and the Water Block look the same from all sides, so they have no button for it."
    },
    'Wie streiche ich mein Haus?': {
      q: "How do I paint my house?",
      k: "house color colors colour paint painting wall walls roof material wood stone metal iron steel marble gold main base home look",
      a: () => `At home, tap your <b>Main Base</b> and then <b>Colors</b>. There are ${ZF_WAND.length - 1} colors each for the walls and the roof, plus “Nature”, the color of the material itself. It costs nothing, and you can do it as often as you like. ` +
        `Every two levels, your house is built from something better: ${ZF_STOFF.slice(1, -1).map((x) => t(x.name)).join(', ')} and ${t(ZF_STOFF[ZF_STOFF.length - 1].name)}. If you like an earlier material better, choose it under Colors → Material.`
    },
    'Wie funktioniert die Goldmine?': {
      q: "How does the Gold Mine work?",
      k: "gold mine mine gold passive collect earn money storage home hour idle",
      a: () => `The <b>Gold Mine</b> (Build → Resources, one per home, free of charge) collects gold by itself, even when you're not playing. At level 1 it's ${n(ZA.mine.std[0])} gold per hour, at level 10 ${n(ZA.mine.std[9])} and at level ${ZA.mine.std.length} ` +
        `${n(ZA.mine.std[ZA.mine.std.length - 1])}. Its storage holds ${ZA.mine.lager} hours' worth: when the coin floats above the mine, tap it and the gold is yours. The mine can always go one level higher than your Main Base.`
    },

    // --- zuhause-saft.js ---
    'Wie mache ich Säfte?': {
      q: "How do I make juice?",
      k: "juice juices juice press press drink buff hour experience xp intelligence carrot carrot juice lemonade nectar cider milk honey",
      a: () => "Place a Juice Press at home (Build → Resources) and tap it: choose a juice, “Press”, “Drink”. A juice works for one hour of playing time, always just one – a meal may work at the same time. " +
        SAFT_REZEPTE.map((R) => `<b>${t(R.name)}</b> (${R.zut.map(([, id, m]) => `${m} × ${t(FANG[id].name)}`).join(', ')}): ${wirk(saftText(R.w))}`).join('; ') + ". You can also drink on the go, in your bag under “Supplies”. Juices don't help in PvP."
    },
    'Was bringt der Bauernhof?': {
      q: "What does the Farm do?",
      k: "farm chicken chickens hen egg eggs bee bees honey cow cows milk barn collect",
      a: () => `From Main Base level ${HOF.mb[0]} you can place it under Build → Resources. Chickens lay eggs, bees make honey (from Farm level 3), cows give milk (from Farm level 5) – even when you're not playing. The storage holds one day's worth. ` +
        "Tap the Farm to collect everything or to upgrade it. Eggs, milk and honey become juices at the Juice Press and dishes at the Cooking Spot that work for an hour. Merchants buy them too."
    },

    // --- zuhause-samen.js ---
    'Woher bekomme ich Samen?': {
      q: "Where do I get seeds?",
      k: "seed seeds sow buy gardener garden plot harvest seed potatoes kind crop",
      a: "Seeds are sold by the <b>Gardener</b>. She stands at her seed stall in every town and camp – on the big map she is marked with her name. " +
        "To plant, <b>tap an empty plot</b> and choose seeds from your bag. " +
        "One seed is enough for one plot, and <b>every harvest gives 1–2 seeds back</b>: your supply grows by itself, and with a higher Garden Level you get two more often. " +
        "She sells you new kinds (strawberries, tomatoes, corn, sunflowers) as soon as your Garden Level is high enough. You can also sell her your harvest."
    },

    // --- zuhause-turmkraft.js ---
    'Wie verteidige ich mein Zuhause?': {
      q: "How do I defend my home?",
      k: "tower towers wall gate raid raiders wave defend defense skill double arrow fire rate range damage frost tower fire tower thunder tower golem tower dragon tower soul tower lightning golem dragon soul repair raiders attack my home start a wave start wave waves",
      a: () => "You start the next wave yourself: at home, tap the round <b>“Wave”</b> button with the horn (on PC, “Choose” in the “Your Home” box), pick a wave and start it. In the same window you set whether waves should also come by themselves. Under <b>Build</b> you place <b>walls</b>, <b>gates</b> and <b>towers</b>, right up to the last tile of your land if you like. A gate is three tiles wide; its wings open for you and your guests, but not for raiders. " +
        "Arrow Towers hit single raiders, Frost Towers slow them down, Fire Towers hit everyone around the target. " +
        `With a higher Main Base, four special towers join in: ${[4, 5, 6, 7].map((ai) => `the ${t(ZU.arten[ai].name)} from level ${ZU.arten[ai].stufen[0].ws} (${t(ZU.arten[ai].text)}, at most ${ZU.arten[ai].je})`).join(', ')}. ` +
        "<b>Tap a tower or a wall</b>, and you see right away what you can upgrade. Upgrading costs gold and some time; how high you can go depends on the level of your Main Base. " +
        "Towers have <b>20 levels</b>. At levels 5, 10, 15 and 20 they get a <b>new look</b> each time; the tower's card shows you what the next one looks like. " +
        "There you also improve the <b>skills</b>: fire rate, range and damage. With every new look of the tower, they can go one level higher. " +
        "Each kind also has a skill of its own in three steps (from Tower Level 5, 10 and 20): " +
        [0, 1, 2, 4, 5, 6, 7].map((ai) => `${t(ZU.arten[ai].name)}: ${ZT_EIGEN[ai].map((e) => t(e.name)).join(' → ')}`).join('; ') + ". " +
        "After the raid the damage stays until you tap “Repair”."
    },

    // --- zuhause-sterne.js, zuhause-aufgaben.js ---
    'Wie bekomme ich Sterne und Truhen?': {
      q: "How do I get stars and chests?",
      k: "star stars chest chests star chest wave waves leaderboard main base nothing destroyed reward loot",
      a: () => "From the waves at your home. Each wave earns you up to <b>three stars</b>: one for repelling it, one if your Main Base still has " +
        `at least ${ZST.haus}% at the end, and one if nothing was destroyed: no wall, no gate, no tower, and no plot trampled. ` +
        "You collect them one by one. Whatever you've earned stays, and you can go back for missing ones at any time: [[click “Choose” in the “Your Home” box|tap “Wave” at home]] and start the wave again. " +
        "Once a wave has all three, it gives you a <b>Star Chest</b>, one time only, and every fifth wave gives a great one. Inside are gold and seeds, often juices too, and the great one adds Soul Shards or material for your gear. " +
        "Chests wait at home until you open them. Whoever has the most stars is at the top of the <b>Leaderboard</b> under “Stars”."
    },
    'Was sind die Tagesaufgaben zu Hause?': {
      q: "What are the daily tasks at home?",
      k: "daily task tasks today home daily chest weekly chest swap reward",
      a: () => "Once your Main Base is standing, <b>three small tasks</b> wait for you at home every day, such as harvesting plots, repelling a wave or upgrading something. " +
        "You'll find them [[in the “Your Home” box|in the “Tasks” badge at the top]]. Each one gives gold and experience right away, and all three together give a <b>Daily Chest</b>. " +
        `Finish all three on ${ZAU.woche} days and you get a <b>Weekly Chest</b>. The days don't have to be in a row: if you take a break, you lose nothing. ` +
        "If you don't like a task, swap it. You can do that once a day. New ones come at midnight."
    },

    // --- zuhause.js ---
    'Habe ich ein eigenes Zuhause?': {
      q: "Do I have a home (house) of my own?",
      k: "home house valley land own housing garden pond go home live build path ground trophy trophies statue mannequin vegetable garden plots visit invite furnish decorate base",
      a: () => `Yes, from level ${ZH.minLevel}: a piece of land of your own in the middle of the forest. At first it is empty – with <b>Build</b> you place ` +
        "everything yourself: first your <b>Main Base</b> (a small wooden hut that gets prettier with every level and is made of better materials), then the Gold Mine, walls, towers, garden plots, paths, furniture and decor. For many things a basic amount " +
        "is free, everything beyond that costs gold; demolishing gives half of it back, a quarter for towers and the Gold Mine. You buy more land under <b>Build → Land</b>. " +
        "You get there with the house button next to the map or in the character window under “Home” – from anywhere, just not in the middle of a fight, " +
        "in the arena, in the tower, in a Rift Run or in a duel. You get back through the yard gate with the blue light or with “Leave”, exactly to the place " +
        "you left from. In every pond you dig there, five kinds of fish bite that you won't find anywhere else. " +
        "For final bosses you've defeated you can put up <b>trophies</b>, and the <b>Armor Stand</b> wears the look you dress it in. " +
        "The more you furnish, the higher your Comfort Level. You may invite your party and friends to your home."
    },
    'Wie baue ich Gemüse an?': {
      q: "How do I grow vegetables in my garden?",
      k: "garden gardening vegetable vegetables plot plots raised bed beds sow seed seeds harvest carrot carrots onion potato pumpkin sunberries herbs grow plant garden level watering water sprinkler water block dry wet moist moisture wilted withered",
      a: () => `At your home (from level ${ZH.minLevel}) you place <b>raised beds</b> wherever you like (Build → Resources): the first six are free, up to twenty in total. ` +
        "To sow, you need <b>seeds</b>: a few are ready for you at the start, the <b>Gardener</b> in every town sells new ones, and every harvest gives 1–2 back. " +
        "Tap a free plot and choose the seeds – for all free plots at once if you like. " +
        `Things grow in minutes: ${ZH.saat.map((c) => `${t(c.name)} ${dauer(c.min * 60000)}`).join(', ')} – but <b>only with water</b>: if the soil is dry, growth stops and the plants let their leaves droop. ` +
        `When a <b>water drop</b> bounces above a plot, tap <b>Water</b> (bottom right on your phone, in the “Your Home” box on PC): that waters all dry plots at once and lasts ${dauer(ZH.wasser.dauer)}. A <b>Water Block</b> keeps ` +
        "up to five plots next to it moist by itself, even when you're not playing: tap a plot, and the <b>Water Block</b> button places one next to it right away. A pond made of painted water does the same, and the Rain Barrel " +
        "(Build → Resources) waters everything within its range. Above every plot you see what is growing and how much longer it takes; the green bar shows the growth, the blue one how moist the soil is. " +
        "You harvest ripe crops on the tab or at the plot; sometimes there is a good harvest with one extra piece. Your <b>Garden Level</b> (1–10) rises with every harvest: " +
        "everything grows faster (up to 30%), you harvest more per plot and get good harvests more often, and you unlock more plots, frames of stone, " +
        "fine frames, new crops (strawberries, tomatoes, corn, sunflowers), and a Scarecrow and a Beehive to put up. Your harvest goes into your supplies and is used in the " +
        "garden recipes, such as <b>Vegetable Soup</b>, <b>Baked Fish with Potatoes</b>, <b>Pumpkin Stew</b>, <b>Sunberry Cake</b>, <b>Tomato Soup</b> and <b>Strawberry Cake</b> – you cook right " +
        "at your own Cooking Spot (Build → Resources) or at any other Cooking Spot and at the campfire."
    },
    'Kann ich meine Gruppe zu mir nach Hause einladen?': {
      q: "Can I invite my party to my home?",
      k: "visit visitors invite invitation guest guests party home house show friends bring",
      a: "Yes – everyone in your party who is in the channel right now. In the character window under “Home”, tap " +
        "<b>Invite party</b>: you go home, and the others get an invitation. Whoever accepts comes to your land " +
        "and sees everything you have built. Guests may fish in your pond and cook at your Cooking Spot; only you can build, sow and " +
        "harvest. Everyone gets back through the yard gate or with “Leave” – " +
        "exactly to where they each left from. You can also invite friends without a party: friends list ({k:social} key) → " +
        "<b>Invite</b> next to a friend who is in the channel. The fastest way home is the house button below the map."
    },
    'Wie baue ich mein Zuhause?': {
      q: "How do I build up my home?",
      k: "build building build menu build shop furnish rotate furniture decor decorate decoration carpet bed canopy bed table shelf wall path floor house line demolish move buy land well comfort level comfort rest rested sleep recover home build a house build house",
      a: () => "At home, tap <b>Build</b>: the Build Shop opens with nine sections – <b>Resources</b> (Gold Mine, garden plots, water, Cooking Spot), <b>Defense</b> " +
        "(walls, gates, towers), Main Base, Paths, Nature, Decor, Furniture, Trophies and Land. Tap a card, then tap or drag on the ground – what will be built is marked green, what doesn't fit is red. " +
        "You draw paths and walls as a <b>straight line</b>, as a frame or as an area; nothing is built until you let go. " +
        "With <b>Move</b> you pick something up and put it down elsewhere, with <b>Demolish</b> you first mark things in red and then confirm " +
        "(half of the gold comes back, a quarter for towers and the Gold Mine). <b>Rotate</b> or the R key turns whatever you are holding. <b>Undo</b> takes back the last step. " +
        "Every kind of item adds comfort (♥), and so do the dressed mannequin and every trophy you put up. " +
        `This decides your <b>Comfort Level</b> (${ZH.wohn.map((W) => t(W.name)).join(', ')}); some pieces only come at a certain ` +
        "Comfort Level. If you rest in your bed (<b>Rest</b>), your HP and mana are full and you are " +
        `<b>rested</b> for one hour: ${ZH.wohn.map((W) => `${t(W.name)} +${p(W.xp)} experience${W.hp ? ` and +${p(W.hp)} HP` : ''}`).join(', ')}.`
    }
  };

  // --- Leitfaden „Erste Schritte“ (die Überschriften stehen in den Wörterbüchern) ---
  const schritte = [
    "Talk to <b>{n:aeltester}</b> (golden “!”). The main quest leads you through the whole game, and the golden arrow shows the way.",
    "Go out through the gate into the meadows and hold [[{k:attack}|the attack button]]. Hunt monsters with a white or yellow level.",
    "Every level gives 2 Stat Points. Open the character window ({k:char}) and put them mostly into your main stat.",
    "Your skills are [[on {k:skill1} to {k:skill5}|around the attack button]]. Every level gives one Skill Point – spend it in the character window.",
    "You get potions from {n:haendler}, and from level 5 better weapons from {n:waffen} and armor from {n:ruestung}.",
    "{n:schmied} makes your gear stronger (+1, +2 …). Careful: a failed attempt can break it; a Blessing Scroll protects it.",
    "From level 5, Soulstones stand in the hunting grounds (colored squares on the map). They call monsters but give lots of loot.",
    "Use the server button ({k:net}) to enter a channel, then party, friends and later a guild. And pick up the Daily Reward every day ({k:daily})!"
  ];

  // --- Suche ---------------------------------------------------------------------------------------------------
  const stop = ('i im me my mine myself you your yours u he his him she her it its we our us they them their this that these those ' +
    'a an the and or but if so as of off to too at in into on onto up down out from for with without by about over under than then there here ' +
    'what whats which who whos whom whose when where wheres why how hows ' +
    'is isn are aren am was wasn were weren be been being do does doesn did didn done doing can cannot cant could couldn may might must shall should shouldn will wont won would wouldn ' +
    'have haven has hasn had having get gets getting got find finding found need needs needed want wants wanted use uses using used let lets make makes ' +
    'please hello hi hey thanks thank ok okay not no yes also just only really very any some every each more most again now right s t d m re ve ll ' +
    'game next good better best tell explain mean means meaning work works working happen happens exactly actually').split(' ');
  const syn = {
    noob: ['new', 'beginners'], noobs: ['new', 'beginners'], newbie: ['new', 'beginners'], newbies: ['new', 'beginners'], newcomer: ['new', 'beginners'], beginner: ['new', 'beginners'], beginning: ['first', 'new'], begin: ['first', 'start'], tutorial: ['first', 'start'], guide: ['first', 'guide'],
    lvl: ['level'], lv: ['level'], leveling: ['level', 'experience'], levelling: ['level', 'experience'], levelup: ['level', 'experience'], xp: ['experience'], exp: ['experience'], ep: ['experience'],
    ability: ['skill', 'skills'], abilities: ['skills', 'skill'], spell: ['skill', 'spell'], spells: ['skills', 'spell'], talent: ['skill', 'paths'], talents: ['skills', 'paths'], skilltree: ['skills', 'paths'], hotbar: ['bar', 'skills'],
    item: ['gear', 'item'], items: ['gear', 'item'], equipment: ['gear'], equip: ['gear'], armour: ['armor', 'gear'], weapon: ['weapons', 'gear'], weapons: ['weapon', 'gear'],
    upgrade: ['upgrade', 'blacksmith'], upgrading: ['upgrade', 'blacksmith'], enhance: ['blacksmith', 'upgrade'], enhancement: ['blacksmith', 'bonuses'], enchant: ['bonuses', 'refiner'], enchanting: ['bonuses', 'refiner'], reroll: ['bonuses', 'switcher'], forge: ['blacksmith'], forging: ['blacksmith'], smith: ['blacksmith'], smithy: ['blacksmith'], anvil: ['blacksmith'], improve: ['upgrade'],
    ride: ['horse', 'mount'], riding: ['horse', 'mount'], mount: ['horse', 'dragon'], mounts: ['horse', 'dragon'], pony: ['horse'], horseback: ['horse', 'mount'], steed: ['horse', 'warhorse'], stable: ['stablemaster', 'horse'], stables: ['stablemaster', 'horse'],
    fly: ['fly', 'dragon'], flying: ['fly', 'dragon'], wings: ['dragon', 'fly'], dragons: ['dragon'],
    pvp: ['tournament', 'duel'], ranked: ['ranked', 'rank'], ladder: ['rank', 'leaderboard'], duels: ['duel'], arenas: ['arena'], elo: ['rank'],
    money: ['gold'], coin: ['gold'], coins: ['gold'], cash: ['gold'], currency: ['gold'], rich: ['gold'], income: ['gold'],
    keyboard: ['keys'], hotkey: ['keys'], hotkeys: ['keys'], shortcut: ['keys'], shortcuts: ['keys'], keybind: ['keys'], keybinds: ['keys'], keybinding: ['keys'], keybindings: ['keys'], bindings: ['keys'], button: ['keys', 'button'], buttons: ['keys', 'button'], control: ['keys'], controls: ['keys', 'phone'],
    mobile: ['phone'], smartphone: ['phone'], iphone: ['phone'], android: ['phone'], ipad: ['phone'], tablet: ['phone'], touchscreen: ['phone'], joystick: ['phone'], cellphone: ['phone'],
    clan: ['guild'], clans: ['guild'], guilds: ['guild'], group: ['party', 'group'], groups: ['party', 'group'], team: ['party'], squad: ['party'], coop: ['together'], multiplayer: ['together', 'channel'], lfg: ['group', 'finder'], matchmaking: ['group', 'finder'], server: ['channel'], servers: ['channel', 'channels'],
    raid: ['final', 'raid'], raids: ['final', 'raid'], bosses: ['boss', 'bosses'], worldboss: ['world', 'boss'], instance: ['instances'], dungeon: ['dungeons'],
    stat: ['stat', 'stats'], stats: ['stat', 'stats'], attribute: ['stat', 'stats'], attributes: ['stat', 'stats'], strength: ['stat', 'stats'], respec: ['reset'], reskill: ['reset'], refund: ['reset'],
    dead: ['died', 'die'], die: ['died', 'death'], dies: ['died', 'die'], dying: ['died', 'die'], death: ['died', 'die'], killed: ['died', 'die'], respawn: ['died', 'respawn'], revive: ['died', 'revive'], resurrect: ['died', 'revive'],
    login: ['account'], signup: ['account'], signin: ['account'], register: ['account'], registration: ['account'], password: ['account', 'password'], email: ['account'], cloud: ['account', 'saved'], save: ['saved'], saving: ['saved'], savegame: ['saved'],
    mission: ['quest'], missions: ['quests'], questline: ['quest', 'main'], dailies: ['daily', 'tasks'], weeklies: ['weekly', 'tasks'], tasks: ['tasks', 'quests'], story: ['main', 'quest'],
    purpose: ['point'], goal: ['point'], aim: ['point'], objective: ['point'], endgame: ['top', 'endgame'], maxlevel: ['cap'], max: ['cap', 'max'], maximum: ['cap', 'max'],
    area: ['map'], areas: ['maps'], zone: ['map'], zones: ['maps'], region: ['map'], location: ['map', 'where'], world: ['world', 'map'], minimap: ['map'],
    teleporter: ['teleport'], portal: ['gate', 'teleport'], travel: ['guide', 'map'], warp: ['teleport', 'gate'], waypoint: ['teleport'],
    backpack: ['bag'], inventory: ['bag'], bags: ['bag'], bank: ['storage'], stash: ['storage'], vault: ['storage'], warehouse: ['storage'], chest: ['storage', 'chest'],
    shop: ['merchant', 'buy'], store: ['buy', 'store'], vendor: ['merchant', 'sell'], merchant: ['merchant', 'buy'], seller: ['merchant', 'sell'], purchase: ['buy'], sell: ['sell', 'auction'],
    potion: ['potions'], heal: ['potions', 'healer'], healing: ['potions', 'healer'], health: ['potions', 'hp'], hp: ['hp', 'potions'], mana: ['potions', 'mana'], life: ['hp'], dps: ['damage'], healer: ['roles', 'healer'], tank: ['roles', 'tank'],
    option: ['settings'], options: ['settings'], config: ['settings'], preferences: ['settings'], menu: ['settings'], audio: ['sound'], music: ['sound', 'music'], volume: ['sound'], mute: ['sound'], translate: ['language'], translation: ['language'], english: ['language'], german: ['language'],
    broken: ['break'], broke: ['break'], destroyed: ['break', 'destroyed'], shatter: ['break'], lost: ['lost', 'saved'],
    gift: ['daily', 'reward'], reward: ['reward'], rewards: ['reward'], bonus: ['bonuses', 'bonus'],
    lag: ['stutters', 'fps'], laggy: ['stutters', 'fps'], lagging: ['stutters', 'fps'], lags: ['stutters', 'fps'], slow: ['stutters'], stutter: ['stutters'], freezes: ['stutters', 'crashed'], freeze: ['stutters', 'crashed'], hot: ['battery'], overheating: ['battery', 'hot'], crash: ['crashed'], crashes: ['crashed'], bugged: ['bug', 'stuck'], glitch: ['bug'], bugs: ['bug'], unstuck: ['stuck'],
    housing: ['home'], house: ['home', 'house'], homestead: ['home'], base: ['base', 'home'], building: ['build'], builds: ['build'], farming: ['farm', 'gold'], garden: ['vegetables', 'garden'], gardening: ['vegetables', 'garden'], plants: ['vegetables', 'seeds'], plant: ['vegetables', 'seeds'], crops: ['vegetables', 'seeds'], crop: ['vegetables', 'seeds'], carrots: ['vegetables', 'carrots'], water: ['water', 'vegetables'], colour: ['color'], colours: ['color', 'colors'], paint: ['paint', 'color'],
    fishing: ['fishing'], fish: ['fish', 'fishing'], angling: ['fishing'], rod: ['rod', 'fishing'], pets: ['pet'], animal: ['pet'], animals: ['pet'], bots: ['bots', 'companions'], bot: ['bots', 'companions'], ai: ['bots', 'companions'], solo: ['alone', 'solo'], npc: ['people', 'who'], npcs: ['people', 'who'],
    transmog: ['wardrobe', 'look'], skin: ['wardrobe', 'appearance'], skins: ['wardrobe', 'looks'], cosmetic: ['wardrobe', 'looks'], cosmetics: ['wardrobe', 'looks'], outfit: ['wardrobe', 'look'], hair: ['appearance'], hairstyle: ['appearance'], customize: ['appearance', 'interface'], customization: ['appearance'], hud: ['interface'], ui: ['interface'], fullscreen: ['app', 'install'], download: ['app', 'install'], pwa: ['app', 'install'],
    push: ['notifications'], reminder: ['notifications', 'remind'], reminders: ['notifications', 'remind'], notification: ['notifications'], support: ['feedback', 'report'], contact: ['feedback', 'report'], developer: ['feedback'], cheater: ['report'], hacker: ['report'], ban: ['report', 'block'], chatting: ['chat'], whisper: ['chat'], message: ['chat', 'mail'],
    alts: ['characters'], alt: ['characters'], twink: ['characters'], character: ['character', 'characters'], logout: ['switch'], craft: ['cook', 'blacksmith'], crafting: ['cook', 'blacksmith'], food: ['dishes', 'cook'], eat: ['dishes'], recipe: ['cook'], recipes: ['cook'], drink: ['juice', 'potions'],
    rift: ['rift'], rifts: ['rift'], keystone: ['key', 'rift'], keystones: ['key', 'rift'], mythicplus: ['rift', 'key'], christmas: ['winter'], xmas: ['winter'], event: ['border', 'double'], events: ['double', 'winter'], leaderboards: ['leaderboard']
  };

  // Wörter der anderen Sprachen, die viele eintippen, die aber in keinem Wörterbuch stehen (Wort=englisches Wort, mehrere mit „/“)
  const fremd = {
    fr: 'maison=home/house, argent=gold, monture=horse, monter=mount, mort=died, mourir=died, sorts=skills, quête=quest',
    es: 'casa=home/house, dinero=gold, montura=horse, muerte=died, morir=died, configuración=settings, hechizos=skills',
    it: 'casa=home/house, soldi=gold, denaro=gold, cavalcatura=horse, morte=died, morire=died, incantesimi=skills',
    pl: 'dom=home/house, pieniądze=gold, wierzchowiec=horse, śmierć=died, czary=skills',
    nl: 'huis=home/house, geld=gold, niveau=level, harnas=armor, rijdier=horse, dood=died, spreuken=skills',
    pt: 'casa=home/house, dinheiro=gold, montaria=horse, morte=died, morrer=died, configurações=settings, configuração=settings, magias=skills',
    tr: 'ev=home/house, para=gold, ejderha=dragon, binek=horse, ölüm=died, ölmek=died, patron=boss, büyü=skills',
    id: 'rumah=home/house, uang=gold, keahlian=skills, tunggangan=horse, mati=died, kematian=died, tukar=trade, tas=bag',
    ru: 'дом=home/house, деньги=gold, лошадь=horse, лошади=horse, скакун=horse, маунт=horse, навык=skill, навыки=skills, броня=armor, смерть=died, умер=died',
    vi: 'nhà=home/house, tiền=gold, thú cưỡi=horse, rồng=dragon, nhóm=party, tổ đội=party, chết=died, câu cá=fishing, thú cưng=pet, ngôn ngữ=language, bạn bè=friends, giao dịch=trade, kỹ năng=skills, bản đồ=map, hầm ngục=dungeon, nhiệm vụ=quest, thợ rèn=blacksmith, bang hội=guild, cài đặt=settings',
    zh: '家=home/house, 房子=house/home, 钱=gold, 坐骑=horse, 骑马=horse, 龙=dragon, 死=died, 死亡=died, 背包=bag/inventory, 副本=dungeon, 新手=beginner',
    ja: '家=home/house, お金=gold, 乗り物=horse, ドラゴン=dragon, 竜=dragon, 死=died, 死亡=died, 防具=armor, 地図=map, 初心者=beginner',
    ko: '집=home/house, 돈=gold, 탈것=horse, 드래곤=dragon, 죽음=died, 사망=died, 갑옷=armor, 방어구=armor, 초보자=beginner'
  };
  window.RATGEBER_EN = { w, schritte, stop, syn, fremd };
})();
