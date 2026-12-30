'use strict';
// Der Discord-Server von Seelenstein: Rollen, Kanäle, Rechte, Regeln, Texte, Schutz und Aufnahme.
// Das hier ist nur der Plan. Aufgebaut wird er mit tools/discord/server.js, Anleitung in docs/discord.md.
//
// In Texten: {#regeln} = Kanal, {@leitung} = Rolle (ohne Benachrichtigung), {:krieger:} = eigenes Emoji.
// Kanäle, Rollen und Emojis werden am Namen erkannt (ohne Bildchen davor). Wer einen umbenennt, ändert ihn auch hier.
//
// Zwei Sprachen: Bereiche mit sprache 'de' oder 'en' sieht nur, wer beim Beitreten diese Sprache wählt (beide geht auch).
// Bereiche ohne Sprache sind für alle. Jeder deutsche Kanal hat ein englisches Gegenstück, siehe „paare“. Ändert man
// einen deutschen Text, gehört der englische mit geändert.

const SEITE = 'https://seelenstein.online/';
const WIKI = SEITE + 'wiki/';

// --- Rechte ----------------------------------------------------------------------------------------------------------
// Was jeder darf. Bewusst nicht dabei: @everyone rufen, private Threads (hier sind auch Jüngere unterwegs),
// vorgelesene Nachrichten, fremde Apps und Klänge von anderen Servern.
const ALLE = ['VIEW_CHANNEL', 'SEND_MESSAGES', 'SEND_MESSAGES_IN_THREADS', 'CREATE_PUBLIC_THREADS', 'EMBED_LINKS', 'ATTACH_FILES',
  'READ_MESSAGE_HISTORY', 'ADD_REACTIONS', 'USE_EXTERNAL_EMOJIS', 'USE_EXTERNAL_STICKERS', 'USE_APPLICATION_COMMANDS', 'CONNECT', 'SPEAK',
  'STREAM', 'USE_VAD', 'USE_SOUNDBOARD', 'USE_EMBEDDED_ACTIVITIES', 'SEND_VOICE_MESSAGES', 'SEND_POLLS', 'CHANGE_NICKNAME', 'CREATE_INSTANT_INVITE'];
const MOD = ['KICK_MEMBERS', 'BAN_MEMBERS', 'MODERATE_MEMBERS', 'MANAGE_MESSAGES', 'PIN_MESSAGES', 'MANAGE_THREADS', 'MANAGE_NICKNAMES', 'MUTE_MEMBERS',
  'DEAFEN_MEMBERS', 'MOVE_MEMBERS', 'VIEW_AUDIT_LOG', 'BYPASS_SLOWMODE'];
const LEITUNG = [...MOD, 'MANAGE_GUILD', 'MANAGE_CHANNELS', 'MANAGE_ROLES', 'MANAGE_WEBHOOKS', 'MANAGE_GUILD_EXPRESSIONS', 'CREATE_GUILD_EXPRESSIONS',
  'MANAGE_EVENTS', 'CREATE_EVENTS', 'MENTION_EVERYONE'];

// --- Rollen, von oben nach unten -------------------------------------------------------------------------------------
const rollen = [
  { key: 'leitung', name: 'Spielleitung · Game Lead', farbe: 0xf2c14e, eigen: true, rechte: LEITUNG },
  { key: 'moderation', name: 'Moderation', farbe: 0xff8f3f, eigen: true, rufbar: true, rechte: MOD },
  { key: 'helfer', name: 'Helfer · Helper', farbe: 0xe9d8a6, eigen: true, rechte: ['BYPASS_SLOWMODE'] },
  { key: 'gruender', name: 'Gründungsmitglied · Founding Member', farbe: 0 },
  { key: 'krieger', name: 'Krieger · Warrior', farbe: 0xd9574a, eigen: true },
  { key: 'ninja', name: 'Ninja', farbe: 0x9a7fe0, eigen: true },
  { key: 'magier', name: 'Magier · Mage', farbe: 0x5aa9e6, eigen: true },
  { key: 'schamane', name: 'Schamane · Shaman', farbe: 0x3cbfa4, eigen: true },
  { key: 'nekromant', name: 'Nekromant · Necromancer', farbe: 0x8bc34a, eigen: true },
  { key: 'abenteurer', name: 'Abenteurer · Adventurer', farbe: 0 },
  { key: 'sp-de', name: 'Deutsch', farbe: 0 },
  { key: 'sp-en', name: 'English', farbe: 0 },
  { key: 'r-neu', name: '🔔 Neuigkeiten', farbe: 0 },
  { key: 'r-neu-en', name: '🔔 News', farbe: 0 },
  { key: 'r-event', name: '🔔 Events', farbe: 0 },
  { key: 'r-gruppe', name: '🔔 Gruppensuche', farbe: 0, rufbar: true },
  { key: 'r-gruppe-en', name: '🔔 Find a party', farbe: 0, rufbar: true }
];

// --- Kanäle ----------------------------------------------------------------------------------------------------------
// sprache: nur für Leute, die diese Sprache gewählt haben. nurLesen: nur die Spielleitung schreibt. team: nur das Team sieht den Kanal.
// pause: so viele Sekunden zwischen zwei Nachrichten. schilder: [Name, Bildchen, nur fürs Team]. alt: so heißt der Kanal auf einem
// frisch angelegten Server, er wird dann umbenannt statt gelöscht. ohneBereich: kein eigener Bereich, die Kanäle stehen ganz oben.
const kanaele = [
  { key: 'k-oben', ohneBereich: true, kinder: [
    { key: 'neu-dabei', name: '🎉・neu-dabei・new-here', art: 'text', nurLesen: true, reagieren: true, thema: 'Hier steht jeder, der neu auf dem Server ist. Winkt mal! · Everyone who just joined. Give them a wave!' }
  ] },
  { key: 'k-willkommen', name: 'Willkommen', sprache: 'de', kinder: [
    { key: 'willkommen', name: '👋・willkommen', art: 'text', nurLesen: true, thema: 'Worum es hier geht und wo du was findest.' },
    { key: 'regeln', name: '📜・regeln', art: 'text', nurLesen: true, thema: 'Bitte zuerst lesen. Die Regeln gelten in allen Kanälen.' },
    { key: 'neuigkeiten', name: '📣・neuigkeiten', art: 'news', nurLesen: true, reagieren: true, thema: 'Updates und Ankündigungen zum Spiel.' },
    { key: 'erste-schritte', name: '🧭・erste-schritte', art: 'text', nurLesen: true, thema: 'So kommst du ins Spiel, dazu Antworten auf häufige Fragen.' }
  ] },
  { key: 'k-welcome', name: 'Welcome', sprache: 'en', kinder: [
    { key: 'welcome', name: '👋・welcome', art: 'text', nurLesen: true, thema: 'What this place is about and where to find things.' },
    { key: 'rules', name: '📜・rules', art: 'text', nurLesen: true, thema: 'Please read these first. The rules apply in every channel.' },
    { key: 'news', name: '📣・news', art: 'news', nurLesen: true, reagieren: true, thema: 'Updates and announcements about the game.' },
    { key: 'first-steps', name: '🧭・first-steps', art: 'text', nurLesen: true, thema: 'How to get into the game, plus answers to common questions.' }
  ] },
  { key: 'k-lagerfeuer', name: 'Lagerfeuer', sprache: 'de', alt: ['textkanäle', 'text channels'], kinder: [
    { key: 'plauderecke', name: '🔥・plauderecke', art: 'text', alt: ['allgemein', 'general'], thema: 'Einfach reden, über Seelenstein und alles andere.' },
    { key: 'vorstellen', name: '🙋・vorstellen', art: 'text', thema: 'Neu hier? Sag kurz Hallo. Echte Namen und Adressen gehören nicht hierher.' }
  ] },
  { key: 'k-campfire', name: 'Campfire', sprache: 'en', kinder: [
    { key: 'lounge', name: '🔥・lounge', art: 'text', thema: 'Just talk, about Seelenstein and everything else.' },
    { key: 'introductions', name: '🙋・introductions', art: 'text', thema: 'New here? Say hi. Please keep real names and addresses to yourself.' }
  ] },
  { key: 'k-alle', name: 'Alle · Everyone', kinder: [
    { key: 'screenshots', name: '📸・screenshots', art: 'text', pause: 10, thema: 'Deine besten Bilder und Videos aus dem Spiel. · Your best pictures and clips from the game.' },
    { key: 'mainbase', name: '🏡・mainbase', art: 'text', pause: 10, thema: 'Zeig deine Mainbase: Mauern, Türme, Garten. · Show us your main base: walls, towers, garden.' }
  ] },
  { key: 'k-abenteuer', name: 'Abenteuer', sprache: 'de', kinder: [
    { key: 'gruppensuche', name: '🤝・gruppensuche', art: 'text', pause: 30, thema: 'Mitspieler für Dungeons, Bosse und Quests. Schreib Klasse, Stufe und wann du spielst.' },
    { key: 'gilden', name: '🏰・gilden', art: 'forum', reaktion: '🏰', pause: 120, schildPflicht: true,
      thema: 'Hier stellen sich Gilden vor, und wer eine sucht, schreibt das auch hier hinein.\n\n**Für Gilden:** Name, was euch ausmacht, ab welcher Stufe, wie man euch erreicht.\n**Für Suchende:** Klasse, Stufe, wann du meistens spielst.\n\nEine eigene Gilde gründest du im Spiel ab Stufe 40. Sie hat bis zu 30 Plätze.',
      schilder: [['Anleitung', '📌', 1], ['Sucht Mitglieder', '📣'], ['Suche Gilde', '🔍'], ['Für Anfänger', '🌱'], ['Gemütlich', '☕'], ['Bosse und Dungeons', '🐉'], ['PvP', '🏹']] },
    { key: 'tipps-und-builds', name: '💡・tipps-und-builds', art: 'text', thema: 'Fertigkeiten, Boni, Ausrüstung: Was klappt bei dir am besten?' },
    { key: 'hilfe', name: '❓・hilfe', art: 'forum', reaktion: '👍', pause: 30,
      thema: 'Du kommst nicht weiter? Frag hier.\n\n**So bekommst du schnell eine Antwort:** Schreib die Frage in den Titel und dazu, welche Klasse und Stufe du spielst.\n\nVieles steht auch schon im Wiki: seelenstein.online/wiki\n\nHat dir jemand geholfen? Setz das Schild „Gelöst“.',
      schilder: [['Anleitung', '📌', 1], ['Anfang', '🌱'], ['Klassen', '🧙'], ['Ausrüstung', '🔨'], ['Zuhause', '🏡'], ['Dungeons und Bosse', '🐉'], ['Technik und Konto', '📱'], ['Gelöst', '✅']] }
  ] },
  { key: 'k-adventure', name: 'Adventure', sprache: 'en', kinder: [
    { key: 'find-a-party', name: '🤝・find-a-party', art: 'text', pause: 30, thema: 'Players for dungeons, bosses and quests. Post your class, your level and when you play.' },
    { key: 'guilds', name: '🏰・guilds', art: 'forum', reaktion: '🏰', pause: 120, schildPflicht: true,
      thema: 'Guilds introduce themselves here. Looking for one? Post that here too.\n\n**For guilds:** name, what you are like, from which level, how to reach you.\n**Looking for a guild:** class, level, when you usually play.\n\nYou can found your own guild in the game from level 40. It has room for up to 30 members.',
      schilder: [['Guide', '📌', 1], ['Recruiting', '📣'], ['Looking for guild', '🔍'], ['For beginners', '🌱'], ['Relaxed', '☕'], ['Bosses & dungeons', '🐉'], ['PvP', '🏹']] },
    { key: 'tips-and-builds', name: '💡・tips-and-builds', art: 'text', thema: 'Skills, bonuses, gear: what works best for you?' },
    { key: 'help', name: '❓・help', art: 'forum', reaktion: '👍', pause: 30,
      thema: 'Stuck? Ask here.\n\n**How to get a quick answer:** put your question in the title and add which class and level you play.\n\nA lot is also explained in the help menu of the game.\n\nDid someone help you? Add the tag “Solved”.',
      schilder: [['Guide', '📌', 1], ['Getting started', '🌱'], ['Classes', '🧙'], ['Gear', '🔨'], ['Home', '🏡'], ['Dungeons & bosses', '🐉'], ['Tech & account', '📱'], ['Solved', '✅']] }
  ] },
  { key: 'k-mitgestalten', name: 'Mitgestalten', sprache: 'de', kinder: [
    { key: 'fehler-melden', name: '🐞・fehler-melden', art: 'forum', reaktion: '🙋', pause: 60, schildPflicht: true,
      thema: 'Etwas ist kaputt? Danke, dass du es meldest!\n\n**Bitte schreib dazu**\n1. Was ist passiert?\n2. Was hast du kurz davor gemacht?\n3. Handy oder PC, und welcher Browser?\n4. Welche Version? Sie steht unten auf dem Startbildschirm.\n\nEin Bild oder kurzes Video hilft sehr. Gibt es den Fehler hier schon, tippe dort auf 🙋 statt ihn neu zu melden.\n\nGeht es um dein Konto oder dein Passwort? Dann bitte nur per Mail: kontakt@seelenstein.online',
      schilder: [['Anleitung', '📌', 1], ['Handy', '📱'], ['PC', '💻'], ['Zuhause', '🏡'], ['Kampf', '🏹'], ['Grafik', '🎨'], ['Ton', '🔊'], ['Online', '🌐'],
        ['Geprüft', '🔎', 1], ['In Arbeit', '🔧', 1], ['Behoben', '✅', 1], ['Gibt es schon', '🔁', 1]] },
    { key: 'ideen', name: '✨・ideen', art: 'forum', reaktion: '👍', pause: 120,
      thema: 'Was fehlt dir im Spiel? Was wäre cool?\n\n**Eine Idee pro Beitrag**, dann kann man besser darüber reden. Gefällt dir eine Idee von jemand anderem, tippe auf 👍. So sieht man, was sich viele wünschen.\n\nNicht jede Idee klappt, aber gelesen wird jede.',
      schilder: [['Anleitung', '📌', 1], ['Zuhause', '🏡'], ['Klassen', '🧙'], ['Monster und Bosse', '🐉'], ['Welt und Dungeons', '🌋'], ['Grafik', '🎨'], ['Handy', '📱'], ['Sonstiges', '📦'],
        ['Im Blick', '👀', 1], ['Geplant', '📅', 1], ['Umgesetzt', '✅', 1], ['Kommt nicht', '🚫', 1]] }
  ] },
  { key: 'k-have-your-say', name: 'Have your say', sprache: 'en', kinder: [
    { key: 'report-bugs', name: '🐞・report-bugs', art: 'forum', reaktion: '🙋', pause: 60, schildPflicht: true,
      thema: 'Is something broken? Thanks for reporting it!\n\n**Please add**\n1. What happened?\n2. What did you do right before that?\n3. Phone or PC, and which browser?\n4. Which version? You can find it at the bottom of the start screen.\n\nA picture or a short video helps a lot. If the bug is already here, tap 🙋 on that post instead of reporting it again.\n\nIs it about your account or your password? Then please only by email: kontakt@seelenstein.online',
      schilder: [['Guide', '📌', 1], ['Phone', '📱'], ['PC', '💻'], ['Home', '🏡'], ['Combat', '🏹'], ['Graphics', '🎨'], ['Sound', '🔊'], ['Online', '🌐'],
        ['Checked', '🔎', 1], ['In progress', '🔧', 1], ['Fixed', '✅', 1], ['Already reported', '🔁', 1]] },
    { key: 'ideas', name: '✨・ideas', art: 'forum', reaktion: '👍', pause: 120,
      thema: 'What is missing in the game? What would be cool?\n\n**One idea per post**, so it is easier to talk about. If you like someone else’s idea, tap 👍. That shows what many people want.\n\nNot every idea works out, but every single one gets read.',
      schilder: [['Guide', '📌', 1], ['Home', '🏡'], ['Classes', '🧙'], ['Monsters & bosses', '🐉'], ['World & dungeons', '🌋'], ['Graphics', '🎨'], ['Phone', '📱'], ['Other', '📦'],
        ['On our radar', '👀', 1], ['Planned', '📅', 1], ['Done', '✅', 1], ['Not planned', '🚫', 1]] }
  ] },
  { key: 'k-sprache', name: 'Sprachkanäle · Voice', alt: ['sprachkanäle', 'voice channels'], kinder: [
    { key: 'taverne', name: '🎲 Taverne · Tavern', art: 'sprache', alt: ['allgemein', 'general'] },
    { key: 'gruppe-1', name: '🤝 Gruppe 1 · Party 1', art: 'sprache', plaetze: 5 },
    { key: 'gruppe-2', name: '🤝 Gruppe 2 · Party 2', art: 'sprache', plaetze: 5 },
    { key: 'gildenhalle', name: '🏰 Gildenhalle · Guild Hall', art: 'sprache' },
    { key: 'abwesend', name: '💤 Abwesend · AFK', art: 'sprache' }
  ] },
  { key: 'k-team', name: 'Team', team: true, kinder: [
    { key: 'team-chat', name: '🔒・team-chat', art: 'text', team: true, thema: 'Absprachen im Team. Nur Spielleitung und Moderation sehen diesen Kanal.' },
    { key: 'team-protokoll', name: '🚨・team-protokoll', art: 'text', team: true, thema: 'Hier landen Alarme vom Spamschutz und Hinweise von Discord.' }
  ] }
];
// deutscher Kanal → englisches Gegenstück (gleiche Art, gleiche Rechte)
const paare = { willkommen: 'welcome', regeln: 'rules', neuigkeiten: 'news', 'erste-schritte': 'first-steps', plauderecke: 'lounge', vorstellen: 'introductions',
  gruppensuche: 'find-a-party', gilden: 'guilds', 'tipps-und-builds': 'tips-and-builds', hilfe: 'help', 'fehler-melden': 'report-bugs', ideen: 'ideas' };

// --- Server ----------------------------------------------------------------------------------------------------------
const server = {
  name: 'Seelenstein',
  beschreibung: 'Der offizielle Server zum kostenlosen Online-Rollenspiel · The official server of the free online RPG',
  sprache: 'de',
  bild: 'server.png',
  regeln: 'regeln', hinweise: 'team-protokoll', begruessung: 'neu-dabei', abwesend: 'abwesend', abwesendNach: 900,
  pruefstufe: 2,        // Konto muss länger als 5 Minuten bestehen
  inhaltsfilter: 2,     // Bilder von allen prüfen
  nurErwaehnungen: 1    // Benachrichtigung nur, wenn man gemeint ist
};

// --- Aufnahme: vier kurze Fragen beim Beitreten ----------------------------------------------------------------------
// sprache an einer Antwort: schaltet alle Kanäle dieser Sprache frei. Ändern kann man alles später unter „Kanäle & Rollen“.
const aufnahme = [
  { titel: 'Sprache · Language', pflicht: true, antworten: [
    { titel: 'Deutsch', text: 'Du siehst die deutschen Kanäle', emoji: '🇩🇪', rollen: ['sp-de'], sprache: 'de' },
    { titel: 'English', text: 'You will see the English channels', emoji: '🇬🇧', rollen: ['sp-en'], sprache: 'en' }
  ] },
  { titel: 'Hältst du dich an die Regeln? · Will you follow the rules?', eine: true, pflicht: true, antworten: [
    { titel: 'Ja, versprochen · Yes, I promise', text: 'Freundlich, jugendfrei, kein Betrug · Be kind, keep it clean, no scams', emoji: '📜', rollen: ['abenteurer'] }
  ] },
  { titel: 'Welche Klasse spielst du? · Which class do you play?', antworten: [
    { titel: 'Krieger · Warrior', text: 'Hält viel aus, kämpft ganz vorn · Tough, fights up front', emoji: ':krieger:', rollen: ['krieger'] },
    { titel: 'Ninja', text: 'Schnell, mit Dolchen oder Bogen · Fast, with daggers or a bow', emoji: ':ninja:', rollen: ['ninja'] },
    { titel: 'Magier · Mage', text: 'Feuer, Frost, Blitz oder Erde · Fire, frost, lightning or earth', emoji: ':magier:', rollen: ['magier'] },
    { titel: 'Schamane · Shaman', text: 'Drachenmagie oder Heilung · Dragon magic or healing', emoji: ':schamane:', rollen: ['schamane'] },
    { titel: 'Nekromant · Necromancer', text: 'Diener, Blut und Knochen · Servants, blood and bones', emoji: ':nekromant:', rollen: ['nekromant'] },
    { titel: 'Weiß ich noch nicht · Not sure yet', text: 'Kannst du später ändern · You can change this later', emoji: '🌱', rollen: ['abenteurer'] }
  ] },
  { titel: 'Wobei sollen wir dir Bescheid geben? · What should we notify you about?', antworten: [
    { titel: 'Neue Updates', text: 'Auf Deutsch, wenn es etwas Neues im Spiel gibt', emoji: '📣', rollen: ['r-neu'] },
    { titel: 'New updates', text: 'In English, when there is something new in the game', emoji: '📣', rollen: ['r-neu-en'] },
    { titel: 'Events', text: 'Zum Beispiel Doppel-EP · For example double XP', emoji: '📅', rollen: ['r-event'] },
    { titel: 'Gruppensuche', text: 'Wenn jemand auf Deutsch Mitspieler sucht', emoji: '🤝', rollen: ['r-gruppe'] },
    { titel: 'Find a party', text: 'When someone is looking for players in English', emoji: '🤝', rollen: ['r-gruppe-en'] }
  ] }
];

// --- Begrüßung im Kanal „neu-dabei“ (tools/discord/bot.js) --------------------------------------------------------------
// {m} = der neue Name. Wer die Sprachfrage noch nicht beantwortet hat, bekommt einen Satz aus „beide“, bis die Antwort da ist.
// Gleich viele Sätze auf Deutsch und Englisch, Satz 3 bleibt so auch nach dem Umstellen Satz 3.
const begruessung = {
  de: ['{m} ist da. Setz dich zu uns ans Feuer!', '{m} hat den Weg ins Dorf gefunden.', 'Macht mal Platz, {m} ist da!', '{m} ist neu dabei. Winkt mal alle!',
    'Da ist {m}! Die Monster werden schon nervös.', '{m} ist angekommen, hoffentlich mit Angel.', '{m} fängt bei Stufe 1 an. Aber nicht mehr lange.', 'Noch ein Stuhl für die Taverne, {m} ist da.'],
  en: ['{m} is here. Come sit by the fire!', '{m} found the way to the village.', 'Make some room, {m} is here!', '{m} just joined. Everybody wave!',
    'There’s {m}! The monsters are getting nervous.', '{m} made it, hopefully with a fishing rod.', '{m} starts at level 1. But not for long.', 'One more chair for the tavern, {m} is here.'],
  beide: ['{m} ist neu dabei! · {m} just joined!'],
  // kleine Zeile darunter, führt zum Vorstellen
  fuss: { de: 'Sag gern kurz Hallo: {#vorstellen}', en: 'Say hi if you like: {#introductions}', beide: 'Sag Hallo · Say hi: {#vorstellen} {#introductions}' },
  // Schrift auf dem Bild. ohneName: wenn der Name im Wortfilter hängen bleibt
  bild: { de: { oben: 'Neu dabei', nummer: 'Mitglied Nr. {n}', ohneName: 'Neues Mitglied' }, en: { oben: 'New here', nummer: 'Member no. {n}', ohneName: 'New member' },
    beide: { oben: 'Neu dabei · New here', nummer: 'Nr. {n}', ohneName: 'Neues Mitglied' } }
};

// --- Schutz (AutoMod) ------------------------------------------------------------------------------------------------
// Die Schimpfwörter kommen aus dem Wortfilter des Spiels (js/spielerschutz.js), damit es nur eine Liste gibt.
const schutz = [
  { name: 'Beleidigungen und Hetze', art: 'woerter', ausSpiel: true, hinweis: 'Das verstößt gegen die Regeln, deine Nachricht wurde nicht gesendet. · This breaks the rules, your message was not sent.',
    woerter: ['*sieg heil*', '*heil hitler*', '*bring dich um*', '*kill yourself*', '*juden raus*', '*ausländer raus*'],
    erlaubt: ['*bastard sword*'] },
  { name: 'Sexuelles und Hetze (Liste von Discord)', art: 'liste', listen: [2, 3], hinweis: 'Das passt nicht hierher, deine Nachricht wurde nicht gesendet. · This does not belong here, your message was not sent.' },
  { name: 'Spam', art: 'spam', hinweis: 'Das sieht nach Spam aus, deine Nachricht wurde nicht gesendet. · This looks like spam, your message was not sent.' },
  { name: 'Zu viele Erwähnungen', art: 'erwaehnungen', grenze: 5, auszeit: 600, hinweis: 'Bitte nicht so viele Leute auf einmal rufen. · Please do not ping so many people at once.' },
  { name: 'Einladungen zu anderen Servern', art: 'woerter', hinweis: 'Einladungen und Werbung sind hier nicht erlaubt. · Invites and ads are not allowed here.', eigeneEinladung: true,
    woerter: ['*discord.gg/*', '*discord.com/invite/*', '*discordapp.com/invite/*', '*dsc.gg/*', '*t.me/*', '*chat.whatsapp.com/*'] },
  { name: 'Betrug und Verkauf', art: 'woerter', hinweis: 'Das sieht nach Betrug oder Verkauf aus und wurde nicht gesendet. · This looks like a scam or a sale and was not sent.',
    woerter: ['*free nitro*', '*nitro free*', '*gratis nitro*', '*nitro gratis*', '*nitro kostenlos*', '*kostenlos nitro*', '*steam gift*', '*free robux*', '*gratis robux*'],
    muster: ['(?i)\\b(gold|account|acc|konto|items?|charakter)\\b.{0,40}\\b(paypal|paysafe\\w*|echtgeld|gegen euro)\\b', '(?i)\\b(paypal|paysafe\\w*|echtgeld)\\b.{0,40}\\b(gold|account|acc|konto|items?|charakter)\\b'] },
  { name: 'Telefonnummern', art: 'woerter', hinweis: 'Zu deinem Schutz: Bitte keine Telefonnummern schreiben. · For your safety: please do not post phone numbers.',
    muster: ['(?:\\+49|\\b0049|\\b0)[ \\-/]?1[567]\\d(?:[ \\-/]?\\d){7,9}\\b'] },
  { name: 'Namen, die nach Team aussehen', art: 'profil', woerter: ['*spielleitung*', '*seelenstein team*', '*seelenstein-team*', '*seelenstein support*', '*seelenstein staff*', '*discord.gg*'] }
];

// --- Nachrichten -----------------------------------------------------------------------------------------------------
// knoepfe: höchstens fünf je Nachricht. pin: oben anheften. Ändert man einen Text, bessert server.js die Nachricht aus.
// Wiedererkannt wird eine Nachricht an ihrer ersten Zeile.
const TIKTOK = 'https://www.tiktok.com/@seelenstein.online';
const INSTAGRAM = 'https://www.instagram.com/seelenstein.online/';
const nachrichten = {
  willkommen: [
    { bild: 'willkommen.jpg', text: `# Willkommen bei Seelenstein!
🇬🇧 English? This way: {#welcome}

Seelenstein ist ein kostenloses Online-Rollenspiel. Es läuft direkt im Browser, am Handy und am PC.

**So geht es los**
1. Lies kurz die {#regeln}.
2. Sag Hallo in {#vorstellen}.
3. Öffne **seelenstein.online** und spiel los.

Sprache, Klasse und Benachrichtigungen änderst du jederzeit unter <id:customize>.`,
      knoepfe: [['Jetzt spielen', SEITE], ['Wiki', WIKI], ['TikTok', TIKTOK], ['Instagram', INSTAGRAM]] },
    { text: `**Wo finde ich was?**
{#neuigkeiten} Was es Neues im Spiel gibt
{#erste-schritte} Hilfe für den Anfang und häufige Fragen
{#screenshots} Deine besten Bilder und Videos
{#mainbase} Zeig, was du gebaut hast
{#gruppensuche} Mitspieler für Dungeons und Bosse
{#gilden} Gilden suchen und vorstellen
{#hilfe} Deine Fragen zum Spiel
{#fehler-melden} Etwas ist kaputt
{#ideen} Was du dir für das Spiel wünschst

Das Spiel wächst noch jede Woche. Was du meldest und vorschlägst, hilft dabei wirklich.` }
  ],
  welcome: [
    { bild: 'willkommen.jpg', text: `# Welcome to Seelenstein!
🇩🇪 Deutsch? Hier entlang: {#willkommen}

Seelenstein is a free online role-playing game. It runs right in your browser, on your phone and on your PC.

**How to get started**
1. Take a quick look at the {#rules}.
2. Say hi in {#introductions}.
3. Open **seelenstein.online** and start playing.

You can change your language, class and notifications at any time under <id:customize>.`,
      knoepfe: [['Play now', SEITE], ['Wiki (German)', WIKI], ['TikTok', TIKTOK], ['Instagram', INSTAGRAM]] },
    { text: `**Where to find things**
{#news} What is new in the game
{#first-steps} Help with getting started, plus common questions
{#screenshots} Your best pictures and clips
{#mainbase} Show us what you have built
{#find-a-party} Players for dungeons and bosses
{#guilds} Find a guild or introduce yours
{#help} Your questions about the game
{#report-bugs} Something is broken
{#ideas} What you would like to see in the game

The game is still growing every week. What you report and suggest really helps.` }
  ],
  regeln: [
    { text: `# Regeln
Damit sich alle wohlfühlen, gelten sie überall auf dem Server, auch in den Sprachkanälen.

**1. Sei freundlich.** Keine Beleidigungen, keine Drohungen, kein Mobbing.
**2. Keine Hetze.** Niemand wird wegen Herkunft, Religion, Geschlecht, Sexualität, Behinderung oder Alter heruntergemacht.
**3. Jugendfrei.** Nichts Sexuelles, keine echte Gewalt, nichts Verbotenes. Das gilt auch für Namen und Profilbilder.
**4. Kein Spam und keine Werbung.** Auch keine Einladungen zu anderen Servern, auch nicht per Privatnachricht.
**5. Kein Betrug.** Gold, Gegenstände und Konten werden nicht für echtes Geld verkauft.
**6. Schütz deine Daten.** Schreib keine Passwörter, Adressen oder Telefonnummern hierher. **Das Team fragt dich nie nach deinem Passwort.**
**7. Spiel fair.** Fehler bitte melden und nicht ausnutzen. Keine Cheats und keine Programme, die für dich spielen.
**8. Gib dich nicht als Team aus.** Zum Team gehört nur, wer die Rolle {@leitung} oder {@moderation} hat.
**9. Nimm den passenden Kanal.** Fehler nach {#fehler-melden}, Ideen nach {#ideen}, Fragen nach {#hilfe}.
**10. Alter.** Du musst so alt sein, wie Discord es verlangt: mindestens 13, in manchen Ländern 16.

**Was passiert, wenn sich jemand nicht daran hält?**
Erst gibt es einen Hinweis, dann eine Auszeit, dann den Ausschluss. In schlimmen Fällen sofort den Ausschluss.

**Etwas melden**
Ruf {@moderation} oder schreib an kontakt@seelenstein.online. Im Spiel tippst du den Namen im Chat an und wählst „Melden“.`,
      knoepfe: [['Verhaltensregeln im Spiel', SEITE + 'regeln.html'], ['Datenschutz', SEITE + 'datenschutz.html']] }
  ],
  rules: [
    { text: `# Rules
We want everyone to feel welcome, so these rules apply everywhere on this server, voice channels included.

**1. Be kind.** No insults, no threats, no bullying.
**2. No hate.** Nobody gets put down for their origin, religion, gender, sexuality, disability or age.
**3. Keep it clean.** Nothing sexual, no real-life violence, nothing illegal. That goes for names and profile pictures too.
**4. No spam and no ads.** No invites to other servers either, not even in private messages.
**5. No scams.** Gold, items and accounts are not sold for real money.
**6. Protect your data.** Don’t post passwords, addresses or phone numbers here. **The team will never ask for your password.**
**7. Play fair.** Report bugs instead of using them. No cheats and no programs that play for you.
**8. Don’t pretend to be on the team.** Only people with the role {@leitung} or {@moderation} are.
**9. Use the right channel.** Bugs go to {#report-bugs}, ideas to {#ideas}, questions to {#help}.
**10. Age.** You have to be as old as Discord requires: at least 13, in some countries 16.

**What happens if someone breaks the rules?**
First there is a warning, then a timeout, then a ban. In serious cases it is a ban right away.

**Reporting something**
Ping {@moderation} or write to kontakt@seelenstein.online. In the game, tap the name in the chat and choose “Report”.`,
      knoepfe: [['Code of Conduct in the game', SEITE + 'regeln.html#en'], ['Privacy', SEITE + 'datenschutz.html#en']] }
  ],
  'erste-schritte': [
    { text: `# Deine ersten Schritte
**1.** Öffne **seelenstein.online**, such dir eine Klasse aus und leg los. Du musst nichts herunterladen.
**2.** Sprich mit dem Dorfältesten. Der goldene Pfeil zeigt dir immer, wohin es geht.
**3.** Hol dir jeden Tag die Tagesbelohnung ab.
**4.** Ab Stufe 10 bekommst du dein eigenes Zuhause mit Türmen, Mauern und Garten.
**5.** Zusammen geht es leichter: In {#gruppensuche} findest du Mitspieler.

**Welche Klasse passt zu dir?**
{:krieger:} **Krieger** hält viel aus und kämpft ganz vorn. Gut für den Anfang.
{:ninja:} **Ninja** ist schnell und kämpft mit Dolchen oder Bogen.
{:magier:} **Magier** wählt ein Element: Feuer, Frost, Blitz oder Erde.
{:schamane:} **Schamane** nutzt Drachenmagie oder heilt.
{:nekromant:} **Nekromant** ruft Diener und kämpft mit Blut und Knochen.`,
      knoepfe: [['Jetzt spielen', SEITE], ['Erste Schritte im Wiki', WIKI + '#seite/start']] },
    { text: `# Häufige Fragen
**Kostet das Spiel etwas?**
Nein. Es gibt auch nichts für echtes Geld zu kaufen.

**Läuft es auf dem Handy?**
Ja, im Browser. Auf dem Startbildschirm zeigt dir „Als App installieren“, wie du es wie eine App öffnest.

**Kann ich am PC und am Handy mit derselben Figur spielen?**
Ja, mit einem Konto. Das legst du kostenlos im Spiel an.

**Wie spiele ich mit Freunden?**
Geht in denselben Kanal im Spiel und macht eine Gruppe auf. Bis zu fünf Leute passen hinein.

**Wie komme ich in mein Zuhause?**
Ab Stufe 10 über den Haus-Knopf an der kleinen Karte.

**Ab wann gibt es ein Pferd?**
Ab Stufe 15 beim Stallmeister.

**Wie gründe ich eine Gilde?**
Ab Stufe 40 für 5.000 Gold.

**Wann ist das nächste Doppel-EP-Wochenende?**
Immer am ersten und dritten Wochenende im Monat. Die Termine findest du hier ganz oben in der Kanalliste.

Deine Frage ist nicht dabei? Dann stell sie in {#hilfe}.`,
      knoepfe: [['Alle Fragen im Wiki', WIKI + '#seite/faq']] }
  ],
  'first-steps': [
    { text: `# Your first steps
**1.** Open **seelenstein.online**, pick a class and jump in. There is nothing to download.
**2.** Talk to the Village Elder. The golden arrow always shows you where to go.
**3.** Pick up your Daily Reward every day.
**4.** From level 10 you have your own home with towers, walls and a garden.
**5.** It is easier together: find other players in {#find-a-party}.

**Which class suits you?**
{:krieger:} **Warrior** can take a lot and fights right up front. Good for beginners.
{:ninja:} **Ninja** is fast and fights with daggers or a bow.
{:magier:} **Mage** picks an element: fire, frost, lightning or earth.
{:schamane:} **Shaman** uses dragon magic or heals.
{:nekromant:} **Necromancer** summons servants and fights with blood and bones.`,
      knoepfe: [['Play now', SEITE], ['Wiki (German)', WIKI + '#seite/start']] },
    { text: `# Common questions
**Does the game cost anything?**
No. There is also nothing to buy for real money.

**Can I play in English?**
Yes. You can switch the language on the start screen and in the settings. Some of the newest parts, like your home, are still in German.

**Does it run on my phone?**
Yes, in the browser. On the start screen, “Install as App” shows you how to open it like an app.

**Can I play the same character on PC and phone?**
Yes, with an account. You create it for free in the game.

**How do I play with friends?**
Join the same channel in the game and form a party. It holds up to five people.

**How do I get to my home?**
From level 10, with the house button next to the small map.

**When do I get a horse?**
From level 15, at the Stablemaster.

**How do I found a guild?**
From level 40, for 5,000 gold.

**When is the next Double XP Weekend?**
Always on the first and third weekend of the month. You can find the dates at the very top of the channel list.

Didn’t find your question? Then ask it in {#help}.`,
      knoepfe: [['Play now', SEITE]] }
  ],
  neuigkeiten: [
    { bild: 'neuigkeiten.jpg', text: `# Der Seelenstein-Discord ist offen!
Ab heute haben alle, die Seelenstein spielen, einen gemeinsamen Platz, auf Deutsch und auf Englisch.

Hier findest du Mitspieler ({#gruppensuche}), zeigst deine Mainbase ({#mainbase}) und sagst uns, was kaputt ist ({#fehler-melden}) oder was noch fehlt ({#ideen}). Neue Updates stehen ab jetzt immer hier.{?gruender}

Wer in der ersten Woche über **seelenstein.online/discord** dazukommt, behält für immer die Rolle {@gruender}.{/gruender}

Schön, dass du von Anfang an dabei bist!`,
      veroeffentlichen: true },
    { text: `# Das ist gerade neu im Spiel
**Version 16.64 bis 16.71: alles rund um dein Zuhause**

{:mainbase:} **Mainbase und Türme mit 20 Stufen**, alle fünf Stufen mit einem neuen Look
{:drachenturm:} **Vier neue Türme:** Gewitter, Golem, Drache und Seele
{:daemon:} **Wellen startest du selbst**, mit bis zu 150 Plünderern auf einmal
{:bauernhof:} **Bauernhof** mit Eiern, Honig und Milch
{:saft:} **Saftpresse** mit neun Säften, die eine Stunde lang wirken
{:moehre:} **Der Garten braucht Wasser**, und Türme, Beete und vieles mehr lassen sich jetzt drehen

Zeig uns, was du gebaut hast: {#mainbase}`,
      knoepfe: [['Jetzt spielen', SEITE], ['Zuhause im Wiki', WIKI + '#kat/zuhause']], veroeffentlichen: true }
  ],
  news: [
    { bild: 'neuigkeiten-en.jpg', text: `# The Seelenstein Discord is open!
From today, everyone who plays Seelenstein has a place to meet, in English and in German.

Find other players ({#find-a-party}), show off your main base ({#mainbase}) and tell us what is broken ({#report-bugs}) or still missing ({#ideas}). From now on you will always find new updates here.{?gruender}

If you join through **seelenstein.online/discord** in the first week, you keep the role {@gruender} forever.{/gruender}

Great to have you here from the very start!`,
      veroeffentlichen: true },
    { text: `# What is new in the game
**Versions 16.64 to 16.71: all about your home**

{:mainbase:} **Main base and towers with 20 levels**, with a new look every five levels
{:drachenturm:} **Four new towers:** Thunder, Golem, Dragon and Soul
{:daemon:} **You start the waves yourself**, with up to 150 raiders at once
{:bauernhof:} **Farm** with eggs, honey and milk
{:saft:} **Juice press** with nine juices that each last an hour
{:moehre:} **The garden needs water**, and you can now rotate towers, garden plots and much more

Show us what you have built: {#mainbase}`,
      knoepfe: [['Play now', SEITE]], veroeffentlichen: true }
  ],
  vorstellen: [
    { pin: true, text: `**Schön, dass du da bist!**
Erzähl kurz, wer du bist. Zum Beispiel:
- Wie sollen wir dich nennen? Ein Spitzname reicht.
- Welche Klasse spielst du, und auf welcher Stufe bist du?
- Handy oder PC?
- Was gefällt dir am Spiel am besten?` }
  ],
  introductions: [
    { pin: true, text: `**Great to have you here!**
Tell us a bit about yourself. For example:
- What should we call you? A nickname is enough.
- Which class do you play, and what level are you?
- Phone or PC?
- What do you like most about the game?` }
  ],
  gruppensuche: [
    { pin: true, text: `**So findest du schnell Mitspieler**
Schreib einfach das hier und füll es aus:
\`\`\`
Klasse und Stufe:
Was hast du vor:
Wann:
Kanal im Spiel:
\`\`\`
Eine Gruppe hat bis zu fünf Plätze und bekommt 10 % mehr Erfahrung. Mit {@r-gruppe} rufst du alle, die gern mitspielen. Bitte nur, wenn du wirklich gerade jemanden suchst.` }
  ],
  'find-a-party': [
    { pin: true, text: `**How to find players quickly**
Just copy this and fill it in:
\`\`\`
Class and level:
What do you want to do:
When (with time zone):
Channel in the game:
\`\`\`
A party has up to five places and gets 10% more experience. With {@r-gruppe-en} you call everyone who likes to join in. Please only do that when you are really looking for someone right now.` }
  ],
  'team-chat': [
    { pin: true, text: `**Kurz fürs Team**
- Alles gibt es doppelt, auf Deutsch und auf Englisch. Neues zum Spiel kommt immer in {#neuigkeiten} und in {#news}.
- Alarme vom Spamschutz landen in {#team-protokoll}. Dort seht ihr, wer was schreiben wollte.
- Bei Ärger: erst ein Hinweis, dann eine Auszeit, dann der Ausschluss. Rechtsklick auf den Namen, am Handy den Namen antippen.
- In {#fehler-melden} und {#ideen} setzt ihr die Schilder: Geprüft, In Arbeit, Behoben, Geplant, Umgesetzt. Genauso in {#report-bugs} und {#ideas}.
- Neue Leute ins Team: Namen anklicken und die Rolle {@moderation} oder {@helfer} geben. Bitte nur Leuten, denen ihr wirklich vertraut.
- Schaltet bei Discord die Zwei-Faktor-Anmeldung ein. Teamkonten werden gern angegriffen.
- Fragt nie jemanden nach einem Passwort.` }
  ]
};

// Erster, angehefteter Beitrag in den Foren
const beitraege = {
  gilden: { titel: 'So stellst du deine Gilde vor', schild: 'Anleitung', text: `Mach einen neuen Beitrag mit dem Namen deiner Gilde als Titel und füll das hier aus:
\`\`\`
Name der Gilde:
Was uns ausmacht:
Ab welcher Stufe:
Wann wir spielen:
So kommst du zu uns:
\`\`\`
Suchst du selbst eine Gilde, nimm das Schild „Suche Gilde“ und schreib Klasse und Stufe dazu.` },
  hilfe: { titel: 'Schau zuerst hier', schild: 'Anleitung', text: `Viele Antworten gibt es schon:
- {#erste-schritte} für den Anfang und häufige Fragen
- Das Wiki mit allen Monstern, Karten, Gegenständen und Quests: **seelenstein.online/wiki**

Nichts gefunden? Dann mach einen neuen Beitrag. Schreib deine Frage in den Titel und deine Klasse und Stufe dazu.`, knoepfe: [['Wiki öffnen', WIKI]] },
  'fehler-melden': { titel: 'So meldest du einen Fehler', schild: 'Anleitung', text: `Danke, dass du hilfst! Mach einen neuen Beitrag und schreib dazu:
\`\`\`
Was ist passiert:
Was hast du davor gemacht:
Handy oder PC, welcher Browser:
Version (unten auf dem Startbildschirm):
\`\`\`
Am besten mit Bild oder Video. An den Schildern siehst du, wie weit es ist: 🔎 Geprüft, 🔧 In Arbeit, ✅ Behoben.

Hilft oft schon: Seite einmal neu laden, damit du die neueste Version hast.` },
  ideen: { titel: 'So schlägst du etwas vor', schild: 'Anleitung', text: `Eine Idee pro Beitrag, mit einem Titel, den man gleich versteht. Schreib dazu, warum dir das im Spiel fehlt.

Gefällt dir eine Idee, tippe auf 👍. An den Schildern siehst du, was daraus wird: 👀 Im Blick, 📅 Geplant, ✅ Umgesetzt.` },
  guilds: { titel: 'How to introduce your guild', schild: 'Guide', text: `Create a new post with the name of your guild as the title and fill this in:
\`\`\`
Name of the guild:
What we are like:
From which level:
When we play (with time zone):
How to join us:
\`\`\`
Looking for a guild yourself? Then use the tag “Looking for guild” and add your class and level.` },
  help: { titel: 'Look here first', schild: 'Guide', text: `Many questions are already answered:
- {#first-steps} for getting started and common questions
- The help menu in the game
- The wiki with all monsters, maps, items and quests: **seelenstein.online/wiki** (it is in German, your browser can translate it)

Didn’t find it? Then create a new post. Put your question in the title and add your class and level.`, knoepfe: [['Open the wiki (German)', WIKI]] },
  'report-bugs': { titel: 'How to report a bug', schild: 'Guide', text: `Thanks for helping! Create a new post and add:
\`\`\`
What happened:
What did you do before that:
Phone or PC, which browser:
Version (at the bottom of the start screen):
\`\`\`
A picture or a video is best. The tags show how far we are: 🔎 Checked, 🔧 In progress, ✅ Fixed.

Quick tip: reload the page once so you have the latest version.` },
  ideas: { titel: 'How to suggest something', schild: 'Guide', text: `One idea per post, with a title that is easy to understand. Tell us why you would like to have it in the game.

If you like an idea, tap 👍. The tags show what happens to it: 👀 On our radar, 📅 Planned, ✅ Done.` }
};

// --- Emojis, Sticker, Klänge -----------------------------------------------------------------------------------------
// Emojis: alle Bilder in bilder/emoji, der Dateiname ist der Name. Klänge dürfen höchstens 5,2 Sekunden lang sein.
const sticker = [
  { name: 'Los geht’s · Let’s go', datei: 'sticker/los.png', text: 'Mira stürmt los', tags: 'crossed_swords' },
  { name: 'Autsch · Ouch', datei: 'sticker/autsch.png', text: 'Beim Aufwerten zerbrochen', tags: 'sob' },
  { name: 'Level up', datei: 'sticker/levelup.png', text: 'Eine Stufe höher', tags: 'tada' },
  { name: 'Feuer frei · Fire at will', datei: 'sticker/drache.png', text: 'Feuer frei', tags: 'fire' },
  { name: 'Bin tot · I’m dead', datei: 'sticker/tot.png', text: 'Nur noch Knochen', tags: 'skull' }
];
const klaenge = [
  { name: 'Kriegshorn · War horn', datei: 'snd/sfx/kriegshorn.mp3', emoji: '📯' },
  { name: 'Stufe geschafft · Level up', datei: 'snd/sfx/stufe.mp3', emoji: '🎉' },
  { name: 'Drache · Dragon', datei: 'tools/discord/klaenge/drache.mp3', emoji: '🐉' },
  { name: 'Aufgewertet · Upgraded', datei: 'snd/sfx/schmied_erfolg.mp3', emoji: '🔨' },
  { name: 'Zerbrochen · Broken', datei: 'snd/sfx/schmied_bruch.mp3', emoji: '💥' },
  { name: 'Gold', datei: 'snd/sfx/gold.mp3', emoji: '💰' },
  { name: 'Boss besiegt · Boss down', datei: 'snd/sfx/boss_tod.mp3', emoji: '👑' },
  { name: 'Wolf', datei: 'snd/sfx/wolf_wut.mp3', emoji: '🐺' }
];

// --- Events: die nächsten Doppel-EP-Wochenenden (gleiche Regel wie js/ereignisse.js) und das Winterfest -------------
const events = {
  doppelEp: { anzahl: 4, name: 'Doppel-EP-Wochenende · Double XP Weekend', ort: 'seelenstein.online', bild: 'event-doppelep.jpg',
    text: 'Von Freitag 18 Uhr bis Sonntag um Mitternacht gibt es doppelte Erfahrung, auf Stufe 80 doppelte Seelen-Erfahrung.\n\nFrom Friday 6 pm to Sunday midnight (German time) you get double experience, at level 80 double soul experience.' },
  winterfest: { name: 'Winterfest · Winter Festival', ort: 'seelenstein.online', bild: 'event-winterfest.jpg',
    text: 'Noch bis zum 6. Januar: Monster, Bosse und Seelensteine lassen Schneeflocken fallen, und jeden Tag wartet ein Festgeschenk. Tauschen kannst du im Charakterfenster unter „Ereignisse“.\n\nUntil January 6: monsters, bosses and Soulstones drop snowflakes, and a festival gift is waiting for you every day. You can trade them in the character window under “Events”.' }
};

// Gründungsmitglied: Einladung mit dieser Rolle, eine Woche lang (länger lässt Discord sie nicht gelten)
const gruender = { rolle: 'gruender', tage: 7 };

module.exports = { SEITE, WIKI, ALLE, rollen, kanaele, paare, server, aufnahme, begruessung, schutz, nachrichten, beitraege, sticker, klaenge, events, gruender };
