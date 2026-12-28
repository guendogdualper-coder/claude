'use strict';
// Der Discord-Server von Seelenstein: Rollen, Kanäle, Rechte, Regeln, Texte, Schutz und Aufnahme.
// Das hier ist nur der Plan. Aufgebaut wird er mit tools/discord/server.js, Anleitung in docs/discord.md.
//
// In Texten: {#regeln} = Kanal, {@leitung} = Rolle (ohne Benachrichtigung), {:krieger:} = eigenes Emoji.
// Kanäle, Rollen und Emojis werden am Namen erkannt (ohne Bildchen davor). Wer einen umbenennt, ändert ihn auch hier.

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
  { key: 'leitung', name: 'Spielleitung', farbe: 0xf2c14e, eigen: true, rechte: LEITUNG },
  { key: 'moderation', name: 'Moderation', farbe: 0xff8f3f, eigen: true, rufbar: true, rechte: MOD },
  { key: 'helfer', name: 'Helfer', farbe: 0xe9d8a6, eigen: true, rechte: ['BYPASS_SLOWMODE'] },
  { key: 'gruender', name: 'Gründungsmitglied', farbe: 0 },
  { key: 'krieger', name: 'Krieger', farbe: 0xd9574a, eigen: true },
  { key: 'ninja', name: 'Ninja', farbe: 0x9a7fe0, eigen: true },
  { key: 'magier', name: 'Magier', farbe: 0x5aa9e6, eigen: true },
  { key: 'schamane', name: 'Schamane', farbe: 0x3cbfa4, eigen: true },
  { key: 'nekromant', name: 'Nekromant', farbe: 0x8bc34a, eigen: true },
  { key: 'abenteurer', name: 'Abenteurer', farbe: 0 },
  { key: 'r-neu', name: '🔔 Neuigkeiten', farbe: 0 },
  { key: 'r-event', name: '🔔 Events', farbe: 0 },
  { key: 'r-gruppe', name: '🔔 Gruppensuche', farbe: 0, rufbar: true }
];

// --- Kanäle ----------------------------------------------------------------------------------------------------------
// nurLesen: nur die Spielleitung schreibt. team: nur das Team sieht den Kanal. pause: so viele Sekunden zwischen zwei Nachrichten. alt: so heißt er auf einem frisch angelegten
// Server, der Kanal wird dann umbenannt statt gelöscht.
const kanaele = [
  { key: 'k-willkommen', name: 'Willkommen', kinder: [
    { key: 'willkommen', name: '👋・willkommen', art: 'text', nurLesen: true, thema: 'Worum es hier geht und wo du was findest.' },
    { key: 'regeln', name: '📜・regeln', art: 'text', nurLesen: true, thema: 'Bitte zuerst lesen. Die Regeln gelten in allen Kanälen.' },
    { key: 'neuigkeiten', name: '📣・neuigkeiten', art: 'news', nurLesen: true, reagieren: true, thema: 'Updates und Ankündigungen zum Spiel.' },
    { key: 'erste-schritte', name: '🧭・erste-schritte', art: 'text', nurLesen: true, thema: 'So kommst du ins Spiel, dazu Antworten auf häufige Fragen.' }
  ] },
  { key: 'k-lagerfeuer', name: 'Lagerfeuer', alt: ['textkanäle', 'text channels'], kinder: [
    { key: 'plauderecke', name: '🔥・plauderecke', art: 'text', alt: ['allgemein', 'general'], thema: 'Einfach reden, über Seelenstein und alles andere.' },
    { key: 'vorstellen', name: '🙋・vorstellen', art: 'text', thema: 'Neu hier? Sag kurz Hallo. Echte Namen und Adressen gehören nicht hierher.' },
    { key: 'bilder-und-clips', name: '📸・bilder-und-clips', art: 'text', pause: 10, thema: 'Deine besten Bilder und Videos aus dem Spiel.' },
    { key: 'zeig-dein-zuhause', name: '🏡・zeig-dein-zuhause', art: 'text', pause: 10, thema: 'Zeig deine Mainbase: Mauern, Türme, Garten. Schreib gern die Stufe dazu.' },
    { key: 'international', name: '🌍・international', art: 'text', thema: 'English and every other language is welcome here. You can change the language of the game in the settings.' }
  ] },
  { key: 'k-abenteuer', name: 'Abenteuer', kinder: [
    { key: 'gruppensuche', name: '🤝・gruppensuche', art: 'text', pause: 30, thema: 'Mitspieler für Dungeons, Bosse und Quests. Schreib Klasse, Stufe und wann du spielst.' },
    { key: 'gilden', name: '🏰・gilden', art: 'forum', reaktion: '🏰', pause: 120, schildPflicht: true,
      thema: 'Hier stellen sich Gilden vor, und wer eine sucht, schreibt das auch hier hinein.\n\n**Für Gilden:** Name, was euch ausmacht, ab welcher Stufe, wie man euch erreicht.\n**Für Suchende:** Klasse, Stufe, wann du meistens spielst.\n\nEine eigene Gilde gründest du im Spiel ab Stufe 40. Sie hat bis zu 30 Plätze.',
      schilder: [['Anleitung', '📌', 1], ['Sucht Mitglieder', '📣'], ['Suche Gilde', '🔍'], ['Für Anfänger', '🌱'], ['Gemütlich', '☕'], ['Bosse und Dungeons', '🐉'], ['PvP', '🏹']] },
    { key: 'tipps-und-builds', name: '💡・tipps-und-builds', art: 'text', thema: 'Fertigkeiten, Boni, Ausrüstung: Was klappt bei dir am besten?' },
    { key: 'hilfe', name: '❓・hilfe', art: 'forum', reaktion: '👍', pause: 30,
      thema: 'Du kommst nicht weiter? Frag hier.\n\n**So bekommst du schnell eine Antwort:** Schreib die Frage in den Titel und dazu, welche Klasse und Stufe du spielst.\n\nVieles steht auch schon im Wiki: seelenstein.online/wiki\n\nHat dir jemand geholfen? Setz das Schild „Gelöst“.',
      schilder: [['Anleitung', '📌', 1], ['Anfang', '🌱'], ['Klassen', '🧙'], ['Ausrüstung', '🔨'], ['Zuhause', '🏡'], ['Dungeons und Bosse', '🐉'], ['Technik und Konto', '📱'], ['Gelöst', '✅']] }
  ] },
  { key: 'k-mitgestalten', name: 'Mitgestalten', kinder: [
    { key: 'fehler-melden', name: '🐞・fehler-melden', art: 'forum', reaktion: '🙋', pause: 60, schildPflicht: true,
      thema: 'Etwas ist kaputt? Danke, dass du es meldest!\n\n**Bitte schreib dazu**\n1. Was ist passiert?\n2. Was hast du kurz davor gemacht?\n3. Handy oder PC, und welcher Browser?\n4. Welche Version? Sie steht unten auf dem Startbildschirm.\n\nEin Bild oder kurzes Video hilft sehr. Gibt es den Fehler hier schon, tippe dort auf 🙋 statt ihn neu zu melden.\n\nGeht es um dein Konto oder dein Passwort? Dann bitte nur per Mail: kontakt@seelenstein.online',
      schilder: [['Anleitung', '📌', 1], ['Handy', '📱'], ['PC', '💻'], ['Zuhause', '🏡'], ['Kampf', '🏹'], ['Grafik', '🎨'], ['Ton', '🔊'], ['Online', '🌐'],
        ['Geprüft', '🔎', 1], ['In Arbeit', '🔧', 1], ['Behoben', '✅', 1], ['Gibt es schon', '🔁', 1]] },
    { key: 'ideen', name: '✨・ideen', art: 'forum', reaktion: '👍', pause: 120,
      thema: 'Was fehlt dir im Spiel? Was wäre cool?\n\n**Eine Idee pro Beitrag**, dann kann man besser darüber reden. Gefällt dir eine Idee von jemand anderem, tippe auf 👍. So sieht man, was sich viele wünschen.\n\nNicht jede Idee klappt, aber gelesen wird jede.',
      schilder: [['Anleitung', '📌', 1], ['Zuhause', '🏡'], ['Klassen', '🧙'], ['Monster und Bosse', '🐉'], ['Welt und Dungeons', '🌋'], ['Grafik', '🎨'], ['Handy', '📱'], ['Sonstiges', '📦'],
        ['Im Blick', '👀', 1], ['Geplant', '📅', 1], ['Umgesetzt', '✅', 1], ['Kommt nicht', '🚫', 1]] }
  ] },
  { key: 'k-sprache', name: 'Sprachkanäle', alt: ['sprachkanäle', 'voice channels'], kinder: [
    { key: 'taverne', name: '🎲 Taverne', art: 'sprache', alt: ['allgemein', 'general'] },
    { key: 'gruppe-1', name: '🤝 Gruppe 1', art: 'sprache', plaetze: 5 },
    { key: 'gruppe-2', name: '🤝 Gruppe 2', art: 'sprache', plaetze: 5 },
    { key: 'gildenhalle', name: '🏰 Gildenhalle', art: 'sprache' },
    { key: 'abwesend', name: '💤 Abwesend', art: 'sprache' }
  ] },
  { key: 'k-team', name: 'Team', team: true, kinder: [
    { key: 'team-chat', name: '🔒・team-chat', art: 'text', team: true, thema: 'Absprachen im Team. Nur Spielleitung und Moderation sehen diesen Kanal.' },
    { key: 'team-protokoll', name: '🚨・team-protokoll', art: 'text', team: true, thema: 'Hier landen Alarme vom Spamschutz und Hinweise von Discord.' }
  ] }
];

// --- Server ----------------------------------------------------------------------------------------------------------
const server = {
  name: 'Seelenstein',
  beschreibung: 'Der offizielle Server zum kostenlosen Online-Rollenspiel Seelenstein. Neuigkeiten, Hilfe, Mitspieler.',
  sprache: 'de',
  bild: 'server.png',
  regeln: 'regeln', hinweise: 'team-protokoll', begruessung: 'vorstellen', abwesend: 'abwesend', abwesendNach: 900,
  pruefstufe: 2,        // Konto muss länger als 5 Minuten bestehen
  inhaltsfilter: 2,     // Bilder von allen prüfen
  nurErwaehnungen: 1    // Benachrichtigung nur, wenn man gemeint ist
};

// --- Aufnahme: drei kurze Fragen beim Beitreten ----------------------------------------------------------------------
const aufnahme = [
  { titel: 'Hältst du dich an die Regeln?', eine: true, pflicht: true, antworten: [
    { titel: 'Ja, versprochen', text: 'Freundlich, jugendfrei, kein Spam, kein Betrug', emoji: '📜', rollen: ['abenteurer'] }
  ] },
  { titel: 'Welche Klasse spielst du?', antworten: [
    { titel: 'Krieger', text: 'Hält viel aus und kämpft ganz vorn', emoji: ':krieger:', rollen: ['krieger'] },
    { titel: 'Ninja', text: 'Schnell, mit Dolchen oder Bogen', emoji: ':ninja:', rollen: ['ninja'] },
    { titel: 'Magier', text: 'Feuer, Frost, Blitz oder Erde', emoji: ':magier:', rollen: ['magier'] },
    { titel: 'Schamane', text: 'Drachenmagie oder Heilung', emoji: ':schamane:', rollen: ['schamane'] },
    { titel: 'Nekromant', text: 'Diener, Blut und Knochen', emoji: ':nekromant:', rollen: ['nekromant'] },
    { titel: 'Weiß ich noch nicht', text: 'In den ersten Schritten findest du alle Klassen', emoji: '🌱', kanaele: ['erste-schritte'] }
  ] },
  { titel: 'Wobei sollen wir dir Bescheid geben?', antworten: [
    { titel: 'Neue Updates', text: 'Wenn es etwas Neues im Spiel gibt', emoji: '📣', rollen: ['r-neu'] },
    { titel: 'Events', text: 'Zum Beispiel vor dem Doppel-EP-Wochenende', emoji: '📅', rollen: ['r-event'] },
    { titel: 'Gruppensuche', text: 'Wenn jemand Mitspieler sucht', emoji: '🤝', rollen: ['r-gruppe'] }
  ] }
];

// --- Schutz (AutoMod) ------------------------------------------------------------------------------------------------
// Die Schimpfwörter kommen aus dem Wortfilter des Spiels (js/spielerschutz.js), damit es nur eine Liste gibt.
const schutz = [
  { name: 'Beleidigungen und Hetze', art: 'woerter', ausSpiel: true, hinweis: 'Das verstößt gegen die Regeln. Deine Nachricht wurde nicht gesendet.',
    woerter: ['*sieg heil*', '*heil hitler*', '*bring dich um*', '*kill yourself*', '*juden raus*', '*ausländer raus*'],
    erlaubt: ['nigeria', 'mongolei', 'mongolisch', 'mongole', 'spastik', 'sextant', 'sexta'] },
  { name: 'Sexuelles und Hetze (Liste von Discord)', art: 'liste', listen: [2, 3], hinweis: 'Das passt nicht hierher. Deine Nachricht wurde nicht gesendet.' },
  { name: 'Spam', art: 'spam', hinweis: 'Das sieht nach Spam aus. Deine Nachricht wurde nicht gesendet.' },
  { name: 'Zu viele Erwähnungen', art: 'erwaehnungen', grenze: 5, auszeit: 600, hinweis: 'Bitte nicht so viele Leute auf einmal rufen.' },
  { name: 'Einladungen zu anderen Servern', art: 'woerter', hinweis: 'Einladungen und Werbung sind hier nicht erlaubt.', eigeneEinladung: true,
    woerter: ['*discord.gg/*', '*discord.com/invite/*', '*discordapp.com/invite/*', '*dsc.gg/*', '*t.me/*', '*chat.whatsapp.com/*'] },
  { name: 'Betrug und Verkauf', art: 'woerter', hinweis: 'Das sieht nach Betrug oder Verkauf aus. Deine Nachricht wurde nicht gesendet.',
    woerter: ['*free nitro*', '*nitro free*', '*gratis nitro*', '*nitro gratis*', '*nitro kostenlos*', '*kostenlos nitro*', '*steam gift*', '*free robux*', '*gratis robux*'],
    muster: ['(?i)\\b(gold|account|acc|konto|items?|charakter)\\b.{0,40}\\b(paypal|paysafe\\w*|echtgeld|gegen euro)\\b', '(?i)\\b(paypal|paysafe\\w*|echtgeld)\\b.{0,40}\\b(gold|account|acc|konto|items?|charakter)\\b'] },
  { name: 'Telefonnummern', art: 'woerter', hinweis: 'Zu deinem Schutz: Bitte schreib hier keine Telefonnummern hinein.',
    muster: ['(?:\\+49|\\b0049|\\b0)[ \\-/]?1[567]\\d(?:[ \\-/]?\\d){7,9}\\b'] },
  { name: 'Namen, die nach Team aussehen', art: 'profil', woerter: ['*spielleitung*', '*seelenstein team*', '*seelenstein-team*', '*seelenstein support*', '*discord.gg*'] }
];

// --- Nachrichten -----------------------------------------------------------------------------------------------------
// knoepfe: höchstens fünf je Nachricht. pin: oben anheften. Ändert man einen Text, bessert server.js die Nachricht aus.
const nachrichten = {
  willkommen: [
    { bild: 'willkommen.jpg', text: `# Willkommen bei Seelenstein!
Seelenstein ist ein kostenloses Online-Rollenspiel. Es läuft direkt im Browser, am Handy und am PC.

**So geht es los**
1. Lies kurz die {#regeln}.
2. Such dir unter <id:customize> deine Klasse aus.
3. Sag Hallo in {#vorstellen}.
4. Öffne **seelenstein.online** und spiel los.`,
      knoepfe: [['Jetzt spielen', SEITE], ['Wiki', WIKI], ['TikTok', 'https://www.tiktok.com/@seelenstein.online'], ['Instagram', 'https://www.instagram.com/seelenstein.online/']] },
    { text: `**Wo finde ich was?**
{#neuigkeiten} Was es Neues im Spiel gibt
{#erste-schritte} Hilfe für den Anfang und häufige Fragen
{#gruppensuche} Mitspieler für Dungeons und Bosse
{#gilden} Gilden suchen und vorstellen
{#hilfe} Deine Fragen zum Spiel
{#fehler-melden} Etwas ist kaputt
{#ideen} Was du dir für das Spiel wünschst

Das Spiel wächst noch jede Woche. Was du meldest und vorschlägst, hilft dabei wirklich.` }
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
      knoepfe: [['Verhaltensregeln im Spiel', SEITE + 'regeln.html'], ['Datenschutz', SEITE + 'datenschutz.html']] },
    { text: `# Rules in English
**1.** Be kind. No insults, threats or bullying.
**2.** No hate against anyone.
**3.** Keep it safe for all ages. Nothing sexual, violent or illegal.
**4.** No spam, no ads, no invites to other servers.
**5.** No scams. Gold, items and accounts are never sold for real money.
**6.** Protect your data. **The team will never ask for your password.**
**7.** Play fair. Report bugs, don't use them. No cheats and no programs that play for you.
**8.** Don't pretend to be part of the team.
**9.** Use the right channel. Other languages are welcome in {#international}.
**10.** You must be old enough for Discord: at least 13, in some countries 16.` }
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
  neuigkeiten: [
    { bild: 'neuigkeiten.jpg', text: `# Der Seelenstein-Discord ist offen!
Ab heute haben alle, die Seelenstein spielen, einen gemeinsamen Platz.

Hier findest du Mitspieler ({#gruppensuche}), zeigst deine Mainbase ({#zeig-dein-zuhause}) und sagst uns, was kaputt ist ({#fehler-melden}) oder was noch fehlt ({#ideen}). Neue Updates stehen ab jetzt immer hier.{?gruender}

Wer in der ersten Woche über **seelenstein.online/discord** dazukommt, behält für immer die Rolle {@gruender}.{/gruender}

Schön, dass du von Anfang an dabei bist!`,
      veroeffentlichen: true },
    { text: `# Das ist gerade neu im Spiel
**Version 16.64 bis 16.68: alles rund um dein Zuhause**

{:mainbase:} **Mainbase mit 20 Stufen**, von der Holzhütte bis zum Thron der Seelen
{:drachenturm:} **Vier neue Türme:** Gewitter, Golem, Drache und Seele
{:daemon:} **Wellen startest du selbst**, mit bis zu 150 Plünderern auf einmal
{:bauernhof:} **Bauernhof** mit Eiern, Honig und Milch
{:saft:} **Saftpresse** mit neun Säften, die eine Stunde lang wirken
{:moehre:} **Der Garten braucht Wasser**, und Türme, Beete und vieles mehr lassen sich jetzt drehen

Zeig uns, was du gebaut hast: {#zeig-dein-zuhause}`,
      knoepfe: [['Jetzt spielen', SEITE], ['Zuhause im Wiki', WIKI + '#kat/zuhause']], veroeffentlichen: true }
  ],
  vorstellen: [
    { pin: true, text: `**Schön, dass du da bist!**
Erzähl kurz, wer du bist. Zum Beispiel:
- Wie sollen wir dich nennen? Ein Spitzname reicht.
- Welche Klasse spielst du, und auf welcher Stufe bist du?
- Handy oder PC?
- Was gefällt dir am Spiel am besten?` }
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
  'team-chat': [
    { pin: true, text: `**Kurz fürs Team**
- Alarme vom Spamschutz landen in {#team-protokoll}. Dort seht ihr, wer was schreiben wollte.
- Bei Ärger: erst ein Hinweis, dann eine Auszeit, dann der Ausschluss. Rechtsklick auf den Namen, am Handy den Namen antippen.
- In {#fehler-melden} und {#ideen} setzt ihr die Schilder: Geprüft, In Arbeit, Behoben, Geplant, Umgesetzt.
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

Gefällt dir eine Idee, tippe auf 👍. An den Schildern siehst du, was daraus wird: 👀 Im Blick, 📅 Geplant, ✅ Umgesetzt.` }
};

// --- Emojis, Sticker, Klänge -----------------------------------------------------------------------------------------
// Emojis: alle Bilder in bilder/emoji, der Dateiname ist der Name. Klänge dürfen höchstens 5,2 Sekunden lang sein.
const sticker = [
  { name: 'Los geht’s', datei: 'sticker/los.png', text: 'Mira stürmt los', tags: 'crossed_swords' },
  { name: 'Autsch', datei: 'sticker/autsch.png', text: 'Beim Aufwerten zerbrochen', tags: 'sob' },
  { name: 'Level up', datei: 'sticker/levelup.png', text: 'Eine Stufe höher', tags: 'tada' },
  { name: 'Drache', datei: 'sticker/drache.png', text: 'Feuer frei', tags: 'fire' },
  { name: 'Bin tot', datei: 'sticker/tot.png', text: 'Nur noch Knochen', tags: 'skull' }
];
const klaenge = [
  { name: 'Kriegshorn', datei: 'snd/sfx/kriegshorn.mp3', emoji: '📯' },
  { name: 'Stufe geschafft', datei: 'snd/sfx/stufe.mp3', emoji: '🎉' },
  { name: 'Drache', datei: 'tools/discord/klaenge/drache.mp3', emoji: '🐉' },
  { name: 'Aufwerten geschafft', datei: 'snd/sfx/schmied_erfolg.mp3', emoji: '🔨' },
  { name: 'Zerbrochen', datei: 'snd/sfx/schmied_bruch.mp3', emoji: '💥' },
  { name: 'Gold', datei: 'snd/sfx/gold.mp3', emoji: '💰' },
  { name: 'Boss besiegt', datei: 'snd/sfx/boss_tod.mp3', emoji: '👑' },
  { name: 'Wolf', datei: 'snd/sfx/wolf_wut.mp3', emoji: '🐺' }
];

// --- Events: die nächsten Doppel-EP-Wochenenden (gleiche Regel wie js/ereignisse.js) und das Winterfest -------------
const events = {
  doppelEp: { anzahl: 4, name: 'Doppel-EP-Wochenende', ort: 'Im Spiel: seelenstein.online', bild: 'event-doppelep.jpg',
    text: 'Von Freitag 18 Uhr bis Sonntag um Mitternacht gibt es doppelte Erfahrung, auf Stufe 80 doppelte Seelen-Erfahrung.' },
  winterfest: { name: 'Winterfest', ort: 'Im Spiel: seelenstein.online', bild: 'event-winterfest.jpg',
    text: 'Noch bis zum 6. Januar: Monster, Bosse und Seelensteine lassen Schneeflocken fallen, und jeden Tag wartet ein Festgeschenk. Tauschen kannst du im Charakterfenster unter „Ereignisse“.' }
};

// Gründungsmitglied: Einladung mit dieser Rolle, eine Woche lang (länger lässt Discord sie nicht gelten)
const gruender = { rolle: 'gruender', tage: 7 };

module.exports = { SEITE, WIKI, ALLE, rollen, kanaele, server, aufnahme, schutz, nachrichten, beitraege, sticker, klaenge, events, gruender };
