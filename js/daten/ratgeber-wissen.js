// Wissen der Ratgeberin (seit 13.91): Fragen und Antworten für neue Spieler, Kategorien und der Leitfaden
// „Erste Schritte“. Anzeige und Suche in js/ratgeber.js.
//
// Alle Angaben sind aus dem Spielcode nachgelesen (Stand 13.90). Ändert sich eine Zahl im Spiel, hier mitziehen – wo
// es geht, liest eine Antwort die Zahl selbst aus den Spieldaten (Antwort als Funktion, z. B. Karten, Seelensteine,
// Pferde, Turnierarena).
//
// Eintrag: { c: Kategorie, q: Frage, a: Antwort (HTML oder Funktion, die HTML liefert), k: Stichwörter für die Suche,
//            p: Vorrang bei gleicher Trefferzahl (optional) }
// Platzhalter in Fragen und Antworten:
//   {n:rolle}  Name der Person in der eigenen Startstadt, z. B. {n:schmied} → „Schmied Doran“ (aus der Welt gelesen, siehe rgName)
//   {stadt}    die eigene Startstadt: Kazehana (Licht) oder Mondfall (Schatten), seit 17.01
//   [[am PC|am Handy]]  Text je Gerät, z. B. [[drück {k:interact}|tipp auf den Knopf]], seit 17.01
//   {k:aktion} Taste dieser Aktion, z. B. {k:inv} → I (beachtet die eigene Tastenbelegung, tasten.js)

const RATGEBER_KATEGORIEN = [
  { id: 'start', name: 'Erste Schritte', icon: '★' },
  { id: 'sinn', name: 'Sinn des Spiels', icon: '🎯' },
  { id: 'steuerung', name: 'Steuerung PC & Handy', icon: '🎮' },
  { id: 'kampf', name: 'Kampf & Fertigkeiten', icon: '⚔' },
  { id: 'klassen', name: 'Klassen & Wege', icon: '🧙' },
  { id: 'ausruestung', name: 'Ausrüstung & Schmied', icon: '🛡' },
  { id: 'quests', name: 'Quests', icon: '📜' },
  { id: 'steine', name: 'Seelensteine', icon: '◆' },
  { id: 'dungeons', name: 'Dungeons & Endbosse', icon: '🏰' },
  { id: 'karten', name: 'Karten & Reisen', icon: '🗺' },
  { id: 'zusammen', name: 'Gruppe, Gilde & Handel', icon: '🤝' },
  { id: 'pvp', name: 'PvP-Arena', icon: '🏆' },
  { id: 'pruefung', name: 'Prüfungsarena', icon: '🏟' },
  { id: 'pferd', name: 'Pferd', icon: '🐎' },
  { id: 'konto', name: 'Konto & Cloud', icon: '☁' },
  { id: 'einstellungen', name: 'Einstellungen', icon: '⚙' }
];

// kleine Helfer für Antworten, die Zahlen aus den Spieldaten lesen
const rgFmt = (n) => Math.round(n).toLocaleString('de-DE');
const rgPct = (x) => Math.round(x * 100) + ' %';

const RATGEBER_WISSEN = [
  // --- Erste Schritte ---------------------------------------------------------------------------------------
  {
    c: 'start', p: 6, q: 'Ich bin neu – was soll ich als Erstes machen?',
    a: 'Sprich mit <b>{n:aeltester}</b> in {stadt} (goldenes „!“ über dem Kopf) und nimm die Hauptquest an. Dann geh vor das Tor und jag die ersten Monster. ' +
      'Der goldene Pfeil an deiner Figur zeigt dir immer den Weg zum nächsten Ziel. Mein Leitfaden „Erste Schritte“ erklärt alles der Reihe nach.',
    k: 'anfang anfangen start starten neu noob anfaenger beginner einstieg erstes zuerst machen tun was soll ich machen wie fange ich an hilfe tutorial'
  },
  {
    c: 'start', p: 3, q: 'Wo bekomme ich die Hauptquest?',
    a: 'Beim Ältesten: in {stadt} <b>{n:aeltester}</b>, auf den anderen Maps der Lagerälteste. Ein goldenes „!“ heißt neuer Auftrag, ein goldenes „?“ heißt abgeben. ' +
      'Den laufenden Auftrag siehst du oben rechts unter der Karte, alle Quests im Questfenster (Taste {k:quests}).',
    k: 'hauptquest hauptmission auftrag kapitel aeltester quest mission story geschichte'
  },
  {
    c: 'start', q: 'Was zeigt der goldene Pfeil an meiner Figur?',
    a: 'Er zeigt den Weg zum Ziel deines verfolgten Auftrags – mit Name und Entfernung. Welchen Auftrag er verfolgt, wählst du im Questfenster (Taste {k:quests}) mit „Verfolgen“.',
    k: 'pfeil goldener weg ziel navigation finden wohin richtung verfolgen'
  },
  {
    c: 'start', q: 'Wo bekomme ich Tränke?',
    a: 'Bei <b>{n:haendler}</b>. Lebenstränke (Drachenblut) trinkst du mit dem roten Knopf (Taste {k:potHp}), Manatränke (Mondtau) mit dem blauen (Taste {k:potMp}). Es gibt sie in vier Größen: S, M ab Stufe 10, XL ab 25 und XXL ab 55 (die frühere Größe L wurde zu XL). ' +
      'Die Taste nimmt von selbst die kleinste Größe, die das Fehlende auffüllt. Monster und Seelensteine lassen auch Tränke fallen.',
    k: 'trank traenke heilen heilung leben mana potion drachenblut mondtau kaufen haendlerin'
  },
  {
    c: 'start', q: 'Ich bin gestorben – was nun?',
    a: 'Du kannst sofort sicher in der Stadt aufwachen, ohne Verlust. Oder du wartest 5 Sekunden und startest an Ort und Stelle neu: Das kostet etwas Erfahrung und du stehst mit halbem Leben auf.',
    k: 'tod tot sterben gestorben wiederbeleben respawn neu starten verloren erfahrung verlust'
  },
  {
    c: 'start', q: 'Bin ich in der Stadt sicher?',
    a: 'Ja. Innerhalb der Stadtmauer von {stadt} und in jeder Stadt und jedem Lager greifen dich Monster nicht an. Sie folgen dir auch nicht durch die Tore.',
    k: 'sicher stadt mauer lager schutz angriff monster folgen tor safe'
  },
  {
    c: 'start', q: 'Was bedeutet die Farbe der Stufe über einem Monster?',
    a: 'Grau: viel schwächer als du (kaum Erfahrung). Weiß: passend. Gelb: etwas stärker. Rot: gefährlich. ' +
      'Monster über deiner Stufe nehmen je Stufe Unterschied 8 % weniger Schaden und treffen 7 % härter – jag am besten Monster deiner Stufe oder knapp darüber.',
    k: 'farbe stufe level grau weiss gelb rot monster gefaehrlich stark schwach'
  },
  {
    c: 'start', q: 'Wo kann ich Sachen verkaufen?',
    a: 'In der Nähe eines Händlers: {n:haendler}, {n:waffen}, {n:ruestung}, {n:alchemist} oder {n:schmied}. Öffne das Inventar (Taste {k:inv}), tippe „Mehrere verkaufen“, wähle die Sachen aus ' +
      '(oder „Ganze Seite“ / „Nicht nutzbar“) und bestätige. Die Verkaufswerte stehen im Hinweis jedes Gegenstands.',
    k: 'verkaufen verkauf gold loswerden tasche voll haendler inventar muell'
  },
  {
    c: 'start', q: 'Was ist die Tagesbelohnung?',
    a: 'Einmal am Tag holst du dir eine Belohnung ab (Taste {k:daily} oder Knopf „Tagesbelohnung“). Sieben Tage in Folge bilden eine Reihe: ' +
      'Tag 1 Tränke (eine Größe größer), Tag 2 ein <b>Erfahrungsring</b> (+25 % Erfahrung für eine Stunde; auf Stufe 80 ein Ätherkern), Tag 3 Fertigkeitsbücher bzw. ab Stufe 40 Schriftrollen, ' +
      'Tag 4 Verstärkungen und Switcher, Tag 5 Segensschriftrollen, Tag 6 seltene Schmiede-Teile (Seltene Verstärkung, Sternenstein, Ätherkern) und Tag 7 die <b>Heldentruhe</b> mit einem epischen Teil für deine Klasse. ' +
      'Was genau drin ist, richtet sich nach deiner Stufe (1–19, 20–39, 40–59, 60–79, 80). Bogen-Ninjas bekommen zusätzlich Pfeile. Wer einen Tag auslässt, beginnt wieder bei Tag 1. ' +
      'Für Bücher und das Teil brauchst du freie Plätze in der Tasche – sonst wartet die Belohnung, bis du Platz gemacht hast.',
    k: 'tagesbelohnung daily login belohnung taeglich jeden tag geschenk reihe streak erfahrungsring heldentruhe truhe episch'
  },
  {
    c: 'start', p: 1, q: 'Gibt es ein Wiki zum Nachschlagen?',
    a: 'Ja, das Seelenstein-Wiki: Klassen und Fertigkeiten, alle Karten, Monster mit Fundort und Beute, Seelensteine, Dungeons, Ausrüstung, NPCs und die Hauptquest – mit eigener Suche. ' +
      'Du findest es ganz unten in meinem Fenster, auf dem Startbildschirm und in der Hilfe (Taste {k:help}).',
    k: 'wiki nachschlagen lexikon datenbank liste monster fundort beute webseite seite'
  },
  {
    c: 'start', p: 1, q: 'Seid ihr auf Discord?',
    a: 'Ja, unter <b>seelenstein.online/discord</b>: Dort findest du Mitspieler, liest die neuesten Updates und kannst Fehler melden – auf Deutsch und Englisch. ' +
      'Den Knopf „💬 Discord“ gibt es auf dem Startbildschirm, in der Hilfe (Taste {k:help}) und in den Einstellungen (Taste {k:opts}).',
    k: 'discord server community gemeinschaft mitspieler finden suchen neuigkeiten news updates einladung link'
  },
  {
    c: 'start', q: 'Wo sehe ich meine Werte?',
    a: 'Im Charakterfenster (Taste {k:char}): Auf der Seite „Status“ verteilst du Punkte, unter „Fertigkeiten“ steigerst du sie, unter „Werte“ stehen Angriff, Rüstung, Leben, kritische Treffer, Tempo und mehr.',
    k: 'werte charakter charakterfenster angriff ruestung leben staerke anzeigen stats'
  },
  {
    c: 'start', q: 'Wie werde ich schnell stärker?',
    a: 'Jag Monster deiner Stufe (graue geben kaum Erfahrung), mach die Hauptquest, verteile Statuspunkte in deinen Hauptwert und steigere deine Fertigkeiten. ' +
      'Tausch Ausrüstung gegen bessere und lass sie beim Schmied aufwerten. Seelensteine geben viel Erfahrung und Beute, in einer Gruppe gibt es mehr Erfahrung.',
    k: 'staerker schnell leveln level aufsteigen tipps besser werden farmen grind'
  },

  // --- Sinn des Spiels --------------------------------------------------------------------------------------
  {
    c: 'sinn', p: 5, q: 'Was ist der Sinn des Spiels?',
    a: 'Seelenstein ist ein Rollenspiel zum Jagen und Stärkerwerden: Monster besiegen, Stufe um Stufe aufsteigen, Ausrüstung finden und beim Schmied verbessern, Seelensteine brechen. ' +
      'Die Hauptquest führt dich Kapitel für Kapitel durch alle Maps bis zu den Endbossen. Am meisten Spaß macht es zusammen: Gruppen, Gilden, Dungeons und die Turnierarena.',
    k: 'sinn ziel worum geht es spiel zweck was macht man hier story idee langweilig'
  },
  {
    c: 'sinn', p: 3, q: 'Was kann ich machen, wenn ich weit oben bin?',
    a: 'Höchststufe 80, Ausrüstung bis +20, epische und legendäre Teile, Endbosse mit fünf Spielern, Instanzen wie der Thron der Unterwelt, ein Rang in der Turnierarena bis Champion und eine neue Bestwelle in der Prüfungsarena. ' +
      'Seit 15.75 geht es auf Stufe 80 weiter: <b>Seelenstufen</b> (bis 100, jede gibt einen Punkt), jeden Tag drei <b>Tagesaufträge</b> und jede Woche drei <b>Wochenaufträge</b> mit Truhen und alle drei Stunden ein <b>Weltboss</b> auf einer Lv-80-Karte.',
    k: 'endgame ende maximal hohe stufe was danach ziel langfristig legendaer champion seelenstufen tagesaufträge weltboss stufe 80'
  },
  {
    c: 'sinn', p: 2, q: 'Wie hoch ist die Höchststufe?',
    a: () => `Stufe ${(typeof MAX_LEVEL !== 'undefined') ? MAX_LEVEL : 80}. Jede Stufe braucht mehr Erfahrung als die davor.`,
    k: 'hoechststufe maximal max level stufe 80 cap obergrenze'
  },
  {
    c: 'sinn', p: 4, q: 'Wie bekomme ich Erfahrung (EP)?',
    a: 'Von Monstern, Seelensteinen und Aufträgen. Monster, die viel schwächer sind als du, geben kaum noch Erfahrung – dann zieh ins nächste Gebiet weiter. In einer Gruppe bekommt jedes Mitglied in der Nähe etwas mehr.',
    k: 'erfahrung ep xp exp leveln aufsteigen punkte stufe'
  },
  {
    c: 'sinn', p: 4, q: 'Wie komme ich an Gold?',
    // seit 14.75: Gold von jedem Monster nach Stufe und Gebiet (killGoldRoll, kampf.js; docs/gold-beute.md)
    a: 'Jedes Monster lässt Gold fallen – je höher seine Stufe, desto mehr. Zähe Monster, Dungeons, Nachtmonster und Elite bringen etwas mehr, ab und zu fällt ein <b>Goldbeutel</b> mit dem Fünffachen. ' +
      'Monster weit unter deiner Stufe geben kaum noch Gold. Seelensteine geben viel, der Stein der Gier sogar dreimal so viel; Bosse haben dazu ihre eigene Beute. In einer Gruppe wird das Gold der Monster geteilt (jeder bekommt seinen Anteil plus 10 % je weiterem Mitglied in der Nähe). ' +
      'Am meisten Gold je Stunde bringt die Prüfungsarena. Dazu kommen Aufträge, Verkaufen beim Händler, die Tagesbelohnung und das Auktionshaus. ' +
      'Der Bonus <b>Mehr Gold</b> auf Helm, Schultern, Umhang, Gürtel oder Schuhen erhöht das Gold von Monstern und Seelensteinen.',
    k: 'gold geld reich verdienen muenzen farmen goldbeutel drop beute monster'
  },
  {
    c: 'sinn', q: 'Gibt es Tag und Nacht?',
    a: 'Ja, nach der echten Uhrzeit, für alle gleich: Eine Runde dauert 20 Minuten – 10 Minuten Tag, 1 Minute Dämmerung, 8 Minuten Nacht, 1 Minute Morgendämmerung. Unter der Karte siehst du neben Sonne bzw. Mond, wie lange es noch bis zum Wechsel dauert. ' +
      'Nachts kommen Nachtmonster dazu. Nachtjagden gibt es bei den Nachtwanderern auf den anderen Maps, in Kazehana (Map 1) seit 13.88 nicht mehr.',
    k: 'tag nacht dunkel uhrzeit nachtmonster nachtjagd nachtwanderer daemmerung'
  },

  // --- Steuerung --------------------------------------------------------------------------------------------
  {
    c: 'steuerung', p: 4, q: 'Welche Tasten gibt es am PC?',
    a: () => {
      const rows = typeof KEY_ACTIONS !== 'undefined'
        ? KEY_ACTIONS.map((x) => `<li><kbd>${typeof actionKey === 'function' ? keyLabel(actionKey(x.id)) : keyLabel(x.key)}</kbd> ${x.label}</li>`).join('')
        : '';
      return 'Laufen mit <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> oder den Pfeiltasten, <kbd>Esc</kbd> schließt Fenster. Dazu (deine aktuelle Belegung):' +
        `<ul class="rg-keys">${rows}</ul>`;
    },
    k: 'tasten tastatur keyboard pc computer belegung hotkeys shortcuts wasd steuerung'
  },
  {
    c: 'steuerung', q: 'Kann ich die Tasten ändern?',
    a: 'Ja: Einstellungen (Taste {k:opts}) → Reiter „Tastenbelegung“. Jede Aktion lässt sich neu belegen, nur Laufen (WASD und Pfeile) und Esc bleiben fest. Die Belegung gilt für dieses Gerät.',
    k: 'tasten aendern belegung tastatur umbelegen anpassen keybind'
  },
  {
    c: 'steuerung', p: 3, q: 'Wie steuere ich am Handy?',
    a: 'Berühre die linke Bildschirmhälfte und zieh – dort erscheint der Steuerknüppel zum Laufen. Rechts den Angriffsknopf gedrückt halten. Fertigkeiten antippen; ' +
      'Fertigkeiten mit Zielort antippen und dann auf den Boden tippen. Eisstrahl und Blutsauger hältst du gedrückt. Gespielt wird im Querformat.',
    k: 'handy smartphone touch mobil iphone android tablet steuern laufen joystick knueppel tippen'
  },
  {
    c: 'steuerung', q: 'Wie greife ich an und wähle ein Ziel?',
    a: 'Halte [[{k:attack}|den Angriffsknopf]]: Ist kein Monster in Reichweite, läufst du zum nächsten. ' +
      '[[{k:target} wählt das nächste Ziel. Ein Linksklick auf ein Monster greift es an, ein Rechtsklick wählt es nur aus.|Ein Ziel wählst du, indem du das Monster antippst.]] ' +
      'Ein so gewähltes Ziel bleibt dein Fokus: Grundangriff und Fertigkeiten gehen auf es, solange es in Reichweite ist – auch ein Seelenstein, wenn seine Monster herbeieilen. ' +
      'Geschosse, Pfeile und Blitze fliegen dabei durch die Monster davor hindurch und treffen nur den Fokus; Flächenzauber treffen am Einschlagort wie gewohnt alle. ' +
      'Der Grundangriff reicht beim Magier 310 weit, beim Schamanen 300, beim Nekromanten mit Stab 290 und mit dem Bogen 680.',
    k: 'angreifen angriff ziel waehlen target anvisieren schlagen leertaste klick fokus seelenstein reichweite grundangriff durchfliegen geschoss'
  },
  {
    c: 'steuerung', q: 'Was macht der AUTO-Knopf (Auto-Angriff)?',
    a: 'Er schaltet den Auto-Angriff ein und aus (am PC rechts an der Leiste, am Handy links neben dem Lebenstrank, auch unter Einstellungen → Steuerung; gemerkt je Gerät). ' +
      'Ist er an, klickst bzw. tippst du ein Monster oder einen Seelenstein einmal an: Deine Figur läuft in Reichweite und greift es mit dem Grundangriff immer weiter an, Fertigkeiten gehen auf dasselbe Ziel. ' +
      'Der Fokus wechselt dabei nicht – auch nicht, wenn andere Monster dich angreifen oder davorstehen: Schüsse und Zauber fliegen durch sie hindurch zum Ziel. ' +
      'Schluss ist, wenn es besiegt ist, du ein anderes Ziel wählst, selbst läufst oder Esc drückst. Aus ist jeder Angriff wie gewohnt einzeln.',
    k: 'auto angriff autoangriff automatisch dauerangriff weiter angreifen auto attack fokus klick antippen knopf durchfliegen'
  },
  {
    c: 'steuerung', q: 'Kann ich mit der Maus laufen?',
    a: 'Ja: Linksklick auf den Boden läuft dorthin, gedrückt halten folgt dem Mauszeiger. Tasten, Steuerknüppel oder ein Angriff übernehmen sofort wieder.',
    k: 'maus klicken laufen bewegen mausklick click to move'
  },
  {
    c: 'steuerung', q: 'Wie spreche ich mit Leuten in der Stadt?',
    a: 'Geh nah heran und [[drück {k:interact} oder klick die Person an|tipp auf den Sprechen-Knopf (er zeigt z. B. „Handeln“ oder „Auftrag“) oder auf die Person]].',
    k: 'sprechen reden npc person handeln dorfbewohner ansprechen interagieren'
  },
  {
    c: 'steuerung', q: 'Was sind die freien Plätze 7 und 8?',
    a: 'Zwei freie Plätze in der Leiste (je Figur). Leg dort eine Fertigkeit (z. B. einen Buff), die Ultimative Attacke oder eine Aktion ab – Trank, Pferd, Ziel, Sprechen, Karte oder ein Fenster. ' +
      'Leeren Platz antippen, lange drücken oder Rechtsklick öffnet die Auswahl.',
    k: 'freie plaetze schnellzugriff leiste 7 8 belegen quick slot'
  },
  {
    c: 'steuerung', q: 'Kann ich Fertigkeiten in der Leiste umsortieren?',
    a: 'Ja: Halte eine Fertigkeit lange gedrückt und zieh sie auf einen anderen Platz oder tipp den anderen Platz an – die beiden tauschen.',
    k: 'umsortieren leiste fertigkeiten tauschen verschieben reihenfolge'
  },
  {
    c: 'steuerung', q: 'Wie öffne ich die große Karte?',
    a: '[[Mit Taste {k:map} oder einem Klick auf die kleine Karte|Tipp auf die kleine Karte]]. Dort siehst du Auftragsziele, Seelensteine und Dungeon-Eingänge (farbige Quadrate) und mich als blaues „?“.',
    k: 'karte map minimap grosse karte finden orientierung'
  },
  {
    c: 'steuerung', p: 1, q: 'Wie schreibe ich im Chat?',
    a: 'Mit [[{k:chat} oder |]]dem Sprechblasen-Knopf. Oben im Chat wählst du den Reiter: Global (alle im Kanal), Gilde (nur deine Gilde), Ort (nur Spieler in der Nähe) und System (Meldungen des Spiels).',
    k: 'chat schreiben nachricht reden global gilde ort sprechblase'
  },
  {
    c: 'steuerung', q: 'Kann ich das Spiel als App installieren?',
    a: 'Ja, auf dem Startbildschirm über „📲 Als App installieren“. iPhone: in Safari Teilen → „Zum Home-Bildschirm“, dann über das Symbol starten. Android (Chrome): Menü ⋮ → „App installieren“.',
    k: 'app installieren homescreen startbildschirm iphone android vollbild'
  },
  {
    c: 'steuerung', q: 'Kann ich die Oberfläche verschieben?',
    a: 'Ja: Einstellungen (Taste {k:opts}) → „Figur und Spiel“ → „HUD anpassen“. Dort verschiebst du Lebensanzeige, Karte, Leiste, Chat und mehr und änderst ihre Größe.',
    k: 'hud oberflaeche verschieben anpassen groesse layout knoepfe'
  },

  // --- Kampf & Fertigkeiten ---------------------------------------------------------------------------------
  {
    c: 'kampf', p: 4, q: 'Wie verteile ich Statuspunkte?',
    a: () => `Pro Stufe bekommst du ${(typeof STAT_POINTS_PER_LEVEL !== 'undefined') ? STAT_POINTS_PER_LEVEL : 2} Statuspunkte. Öffne das Charakterfenster (Taste ${rgKey('char')}) und verteile sie mit „+“, „+5“ oder „Alle“. ` +
      `Stärke: +0,5 Angriff · Vitalität: +6 Leben und +0,3 Rüstung · Intelligenz: +5 Mana und +0,5 % Fertigkeitsschaden · Geschick: kritische Treffer, Ausweichen und Angriffstempo. ` +
      `Höchstens ${(typeof MAX_ATTR !== 'undefined') ? MAX_ATTR : 90} Punkte je Wert. Ein Plus am Bild oben links zeigt freie Punkte.`,
    k: 'statuspunkte status punkte attribute verteilen staerke vitalitaet intelligenz geschick stats skillen'
  },
  {
    c: 'kampf', q: 'Welcher Wert ist für meine Klasse am wichtigsten?',
    a: 'Der Hauptwert: Krieger <b>Stärke</b>, Ninja <b>Geschick</b>, Schamane, Nekromant und Magier <b>Intelligenz</b>. Er macht zusätzlich Fertigkeiten, normale Angriffe und Buffs stärker. Etwas Vitalität gibt mehr Leben.',
    k: 'hauptwert wichtig statuspunkte wohin skillen beste verteilung stats klasse'
  },
  {
    c: 'kampf', q: 'Kann man Fertigkeiten ausweichen oder sie blocken?',
    a: 'Nein. Ausweichen und Blocken (Blocken nur mit Schild) wirken nur gegen <b>normale Angriffe</b>: Grundangriffe anderer Spieler sowie normale Schläge und Geschosse von Monstern. ' +
      '<b>Fertigkeiten</b> anderer Spieler und die <b>Fähigkeiten der Bosse</b> – Stampfer, Salven, Spezialangriffe und Gefahrenflächen – treffen immer. Gift, Brand und Blutung (Schaden über Zeit) konnte man noch nie ausweichen. ' +
      'Gegen Fähigkeiten helfen Leben, Verteidigung, Abwehr, Schilde – und aus der Warnfläche herauszulaufen.',
    k: 'ausweichen blocken block dodge fertigkeit fertigkeiten faehigkeit boss stampfer salve treffen immer verfehlen schild'
  },
  {
    c: 'kampf', q: 'Kann ich Statuspunkte oder Fertigkeiten zurücksetzen?',
    a: 'Ja, bei <b>{n:lehrmeister}</b>. Das erste Zurücksetzen kostet 10.000 Gold, jedes weitere das Doppelte (höchstens 5 Millionen) – Statuspunkte und Fertigkeiten zählen getrennt. ' +
      'Beim Zurücksetzen der Fertigkeiten bekommst du alle Punkte zurück und die Gegenstände, die die Stufen mindestens gekostet haben: Fertigkeitsbücher für E, Schriftrollen für H, Seelensteine für L und V.',
    k: 'zuruecksetzen reset neu verteilen statuspunkte fertigkeiten lehrmeister fehler buecher schriftrollen seelensteine zurueck umskillen skille um umskille'
  },
  {
    c: 'kampf', p: 3, q: 'Wie steigere ich meine Fertigkeiten?',
    // seit 14.1: E mit Büchern, H mit Schriftrollen, L und V mit Seelensteinen (Gegenstand)
    a: 'Pro Stufe gibt es einen Fertigkeitspunkt. Im Charakterfenster steigst du damit jede Fertigkeit bis Stufe 15; der Punkt auf 15 erweckt sie zu E1. ' +
      'Danach kostet jede Stufe einen Gegenstand: <b>E1–E10</b> je ein Fertigkeitsbuch der Fertigkeit, <b>Heroisch H1–H10</b> (ab Stufe 35) je eine Schriftrolle, ' +
      '<b>Legendär L1–L10</b> (ab Stufe 50) und <b>Vollendet V</b> (ab Stufe 65) je einen Seelenstein als Gegenstand. Der Aufstieg in den nächsten Rang kostet einen Gegenstand des neuen Rangs ' +
      '(E10 → H1 eine Schriftrolle, H10 → L1 und L10 → V je einen Seelenstein) und geht schon aus den letzten drei Stufen eines Rangs – die übersprungenen Stufen kosten nichts extra.',
    k: 'fertigkeiten skills steigern fertigkeitspunkt erwecken e1 heroisch legendaer vollendet rang aufstieg buch schriftrolle seelenstein'
  },
  {
    c: 'kampf', q: 'Wann bekomme ich neue Fertigkeiten?',
    a: 'Jeder Weg hat fünf eigene Fertigkeiten. Sie werden ab Stufe 1, 3, 5, 7 und 10 frei – beim Aufstieg sagt dir das Spiel, welche neu ist.',
    k: 'neue fertigkeit freischalten skill unlock stufe gesperrt ab lvl'
  },
  {
    c: 'kampf', q: 'Wo bekomme ich Fertigkeitsbücher (E1–E10)?',
    a: () => `Aus jedem Seelenstein (etwa jeder fünfte bis sechste lässt eins fallen, immer für deine Klasse), ganz selten von Monstern ab Stufe 20, ` +
      `bei {n:lehrmeister} (jede Fertigkeit deiner Klasse, ${(typeof TEACHER !== 'undefined') ? rgFmt(TEACHER.bookPrice) : '100.000'} Gold), bei {n:alchemist} (zufällige Fertigkeit deiner Klasse), ` +
      'aus Hauptquests und der Tagesbelohnung. Ein Buch gilt nur für seine Fertigkeit und nur von E1 bis E10. Bücher fremder Klassen kannst du verkaufen oder tauschen.',
    k: 'buch buecher fertigkeitsbuch fertigkeitsschriftrolle skillbuch e2 e10 lernen lehrmeister'
  },
  {
    c: 'kampf', q: 'Wo bekomme ich Schriftrollen (Heroisch)?',
    a: () => `Nur aus Seelensteinen ab Stufe ${(typeof SKILL_MAT_DROP !== 'undefined') ? SKILL_MAT_DROP.rolle.stone : 40} – je höher der Stein, desto öfter (Stufe 40 etwa 22 %, Stufe 80 etwa 42 %). ` +
      'Der Lehrmeister verkauft keine. Eine Schriftrolle gilt für jede Fertigkeit deiner Klasse: Sie bringt E10 (schon ab E8) nach H1 und hebt danach jede Stufe von H1 bis H10. ' +
      'Du findest sie im Fenster Aufwertungsteile (Taste {k:mats}); per Post und im Auktionshaus kannst du sie handeln.',
    k: 'schriftrolle schriftrollen heroisch h1 h10 rolle scroll woher drop seelenstein 40'
  },
  {
    c: 'kampf', q: 'Wo bekomme ich Seelensteine als Gegenstand (Legendär, Vollendet)?',
    a: () => `Nur aus Seelensteinen ab Stufe ${(typeof SKILL_MAT_DROP !== 'undefined') ? SKILL_MAT_DROP.seelenstein.stone : 45} – und sehr selten (Stufe 45 etwa 3,5 %, Stufe 60 etwa 5 %, Stufe 80 etwa 7 %, also grob einer aus 15 bis 30 Steinen) – freu dich über jeden. ` +
      'Ein Seelenstein (Gegenstand) gilt für jede Fertigkeit: H10 (schon ab H8) → L1, jede Stufe L1–L10 und L10 (schon ab L8) → V kosten je einen. ' +
      'Nicht verwechseln: Die großen Seelensteine in der Welt sind die Steine, die du zerschlägst; der Gegenstand fällt aus ihnen.',
    k: 'seelenstein gegenstand legendaer vollendet l1 l10 v woher drop farmen 45'
  },
  {
    c: 'kampf', q: 'Was ist die Ultimative Attacke?',
    a: () => `Ab Stufe ${(typeof ULT_UNLOCK !== 'undefined') ? ULT_UNLOCK : 20} hat jeder Weg eine eigene, sehr starke Attacke mit ${(typeof ULT_COOLDOWN !== 'undefined') ? ULT_COOLDOWN : 60} Sekunden Abklingzeit – goldener Knopf über dem Angriff oder Taste ${rgKey('ult')}. Sie wird mit deiner Stufe stärker.`,
    k: 'ultimative attacke ulti ult spezial taste 6 goldener knopf'
  },
  {
    c: 'kampf', q: 'Was ist der Klassensegen?',
    a: () => `Ab Stufe ${(typeof SEGEN_UNLOCK !== 'undefined') ? SEGEN_UNLOCK : 10} ein eigener Buff je Klasse: aktivieren mit [[Taste {k:segen} oder |]]dem runden Knopf neben der Ultimativen Attacke. Er hält 30 Minuten und wächst alle 10 Stufen. ` +
      'Schamane: Segen der Natur (Heilung: Segen des Lichts) · Ninja: Klingenschatten (Bogen: Falkenblick) · Nekromant: Blutpakt · Magier: Arkane Erleuchtung. Der Krieger hat keinen.',
    k: 'klassensegen segen buff 30 minuten taste 9 blutpakt klingenschatten'
  },
  {
    c: 'kampf', q: 'Was sind Buffs?',
    a: 'Fertigkeiten, die dich eine Weile stärken, z. B. Aura des Schwertes oder Kampfrausch. Solange einer läuft, kreist ein Lichtring um die Fertigkeit, die Restzeit steht darüber und deine Figur leuchtet in einer Aura. Mit jeder Fertigkeitsstufe halten sie länger.',
    k: 'buff buffs aura staerken dauer verstaerkung'
  },
  {
    c: 'kampf', q: 'Warum kann ich nach einem Zauber nicht gleich den nächsten wirken?',
    a: 'Schamane, Nekromant, Magier und Krieger haben eine gemeinsame Abklingzeit: Nach jeder Fertigkeit haben ihre übrigen Fertigkeiten mindestens 1,5 Sekunden Abklingzeit (Frostmagier nur 0,5 Sekunden, Ninja gar keine). ' +
      'Ulti, Klassensegen, Tränke und der Grundangriff zählen nicht. Der Bonus <b>Zaubergeschwindigkeit</b> auf der Ausrüstung verkürzt diese Pause und die Abklingzeit der Fertigkeiten.',
    k: 'abklingzeit cooldown gcd zauber warten global pause zwischen fertigkeiten zaubergeschwindigkeit'
  },
  {
    c: 'kampf', q: 'Die Monster sind zu stark – was tun?',
    a: 'Such dir Monster deiner Stufe (weiße Stufe), gelbe und rote sind gefährlich. Verteile freie Punkte, werte deine Ausrüstung beim Schmied auf, nimm Tränke mit und spiel in einer Gruppe.',
    k: 'zu stark schwer sterbe oft hilfe monster schaffen nicht'
  },
  {
    c: 'kampf', q: 'Wie funktioniert ein Duell?',
    a: 'Tipp einen Mitspieler an → „Duell“. Nimmt er an, kämpft ihr nach 3 Sekunden mit allen Angriffen und Fertigkeiten. Wer auf 1 Leben fällt oder den roten Kreis verlässt, verliert. Niemand stirbt und niemand verliert Erfahrung.',
    k: 'duell kampf spieler 1gegen1 pvp freundschaftlich'
  },

  // --- Klassen & Wege ---------------------------------------------------------------------------------------
  {
    c: 'klassen', p: 3, q: 'Welche Klassen gibt es?',
    a: () => (typeof CLASSES !== 'undefined')
      ? '<ul>' + Object.values(CLASSES).map((c) => `<li><b>${c.name}</b> (${c.role}): ${c.paths.map((x) => x.name).join(', ')}</li>`).join('') + '</ul>'
      : 'Krieger, Ninja, Schamane, Nekromant und Magier.',
    k: 'klassen klasse krieger ninja schamane nekromant magier auswahl charakter'
  },
  {
    c: 'klassen', p: 2, q: 'Welche Klasse ist gut für Anfänger?',
    a: 'Der Krieger hält am meisten aus und trifft ganze Gruppen auf einmal – der sicherste Weg zum Farmen. Aber jede Klasse ist gut spielbar; nimm die, die dir am meisten Spaß macht.',
    k: 'beste klasse anfaenger einfach empfehlung welche klasse waehlen noob'
  },
  {
    c: 'klassen', q: 'Was sind Wege?',
    a: 'Krieger, Ninja, Schamane und Nekromant haben zwei Wege: einen für Monster in Massen und einen für Zweikämpfe. Der Magier wählt eines von vier Elementen. Jeder Weg hat fünf eigene Fertigkeiten; gewählt wird bei der Erstellung.',
    k: 'weg wege pfad element pve pvp spezialisierung'
  },
  {
    c: 'klassen', q: 'Kann ich meinen Weg wechseln?',
    a: 'Ja, bei <b>{n:lehrmeister}</b>. Das kostet so viel wie ein Fertigkeiten-Zurücksetzen. Dein alter Weg bleibt mit allen Stufen gespeichert – wechselst du zurück, ist alles wieder da. Der Magier wechselt so sein Element, seine Fertigkeitsstufen bleiben.',
    k: 'weg wechseln element aendern lehrmeister umskillen'
  },
  {
    c: 'klassen', q: 'Was kann der Krieger?',
    a: 'Nahkampf mit viel Leben. <b>Weg der Klinge</b>: Flächenschaden, ideal zum Farmen; ab Stufe 30 Kampf mit zwei Waffen. <b>Weg des Leibes</b>: Verteidigung und Kontrolle, als einziger mit Zweihänder oder Streitaxt. ' +
      'Nur der Krieger trägt einen Schild. Hauptwert: Stärke.',
    k: 'krieger klinge leib schwert axt zweihaender streitaxt schild tank'
  },
  {
    c: 'klassen', q: 'Was kann der Ninja?',
    a: 'Schnell und oft kritisch. <b>Weg des Dolches</b>: Hinterhalt, Tarnung und Blitzangriff, mit einem Dolch in jeder Hand. <b>Weg des Falken</b>: Fernkampf mit Bogen, Köcher und Pfeilen. Hauptwert: Geschick.',
    k: 'ninja dolch dolche falke bogen tarnung kritisch assassine'
  },
  {
    c: 'klassen', q: 'Was kann der Schamane?',
    a: 'Fernkampf mit Fächer oder Glocke. <b>Weg des Drachen</b>: Feuer, Blitz und Eis gegen viele Gegner. <b>Weg der Heilung</b>: heilt und schützt – der Heiler jeder Gruppe. Hauptwert: Intelligenz.',
    k: 'schamane drache heilung heiler faecher glocke support'
  },
  {
    c: 'klassen', q: 'Was kann der Nekromant?',
    a: 'Fernkampf mit Stab oder Sense. <b>Weg der Seelen</b>: Blutsauger, beschworene Skelettkrieger (nach dem Erwecken Knochenhunde) und Geisterflut. <b>Weg der Knochen</b>: Blut, Knochen und Lebensraub. Hauptwert: Intelligenz.',
    k: 'nekromant seelen knochen diener skelett beschwoerung stab sense'
  },
  {
    c: 'klassen', q: 'Was kann der Magier?',
    a: 'Der Gelehrte der vier Elemente mit dem Zepter: <b>Feuer</b> setzt in Brand, <b>Frost</b> bremst und friert ein, <b>Blitz</b> springt von Gegner zu Gegner, <b>Erde</b> schleudert hoch und zieht zusammen. Jedes Element hat fünf eigene Zauber. Hauptwert: Intelligenz.',
    k: 'magier feuer frost blitz erde element zepter zauber'
  },
  {
    c: 'klassen', q: 'Wie kämpfe ich mit zwei Waffen?',
    a: 'Krieger auf dem Weg der Klinge lernen es ab Stufe 30 bei <b>{n:waffen}</b> für 20.000 Gold: ein zweites Schwert oder eine Axt in die Nebenhand. Die Nebenhand gibt 30 % ihres Angriffs, etwas Tempo und ihre Boni zur Hälfte, dafür kein Blocken. ' +
      'Der Ninja trägt ohnehin einen Dolch in jeder Hand.',
    k: 'zwei waffen beidhaendig dual wield nebenhand zweite waffe'
  },
  {
    c: 'klassen', q: 'Wer kann einen Schild tragen?',
    a: 'Nur der Krieger, und nicht mit Zweihänder oder Streitaxt. Blocken geht nur mit Schild. Bogen und Sense brauchen ebenfalls beide Hände.',
    k: 'schild blocken tragen zweihand beide haende'
  },
  {
    c: 'klassen', q: 'Woher bekomme ich Pfeile für den Bogen?',
    a: 'Bogen, Köcher und Pfeile verkauft <b>{n:bogenmacher}</b>. Der Köcher steckt in der Nebenhand.',
    k: 'pfeile koecher bogen munition bogenmacher falke'
  },

  // --- Ausrüstung & Schmied ---------------------------------------------------------------------------------
  {
    c: 'ausruestung', p: 4, q: 'Wie funktioniert der Schmied?',
    a: () => `<b>{n:schmied}</b> verbessert Ausrüstung bis +${(typeof MAX_PLUS !== 'undefined') ? MAX_PLUS : 20} – mit Gold und Seelensplittern, ab +6 (bei Ausrüstung ab Stufe 30 schon ab +4) zusätzlich mit Teilen von Monstern. ` +
      ((typeof UPGRADE_STEPS !== 'undefined') ? `Die Erfolgschance sinkt von ${rgPct(UPGRADE_STEPS[0].chance)} (+0 → +1) bis ${rgPct(UPGRADE_STEPS[UPGRADE_STEPS.length - 1].chance)} (+19 → +20). ` : '') +
      'Jedes Plus macht den Gegenstand stärker. Beim Schmied siehst du vorher alle Werte alt → neu und die Kosten.' +
      ((typeof E80 !== 'undefined') ? ` Abgründige (Lv 70) und ewige Ausrüstung (Lv 80) ist teuer: Bei Ewig kostet das erste Plus ${rgFmt(e80SmithGold(9, 0))} Gold, +19 → +20 schon ${rgFmt(e80SmithGold(9, 19))} Gold.` : ''),
    k: 'schmied aufwerten upgrade verbessern plus +20 +10 schmieden chance kosten'
  },
  // Endgame ab Stufe 80 (endgame80.js, docs/endgame-80.md)
  {
    c: 'ausruestung', p: 3, q: 'Was kostet der Schmied für Stufe-80-Ausrüstung?',
    a: () => (typeof E80 === 'undefined') ? 'Ewige Ausrüstung (Stufe 80) ist beim Schmied teurer als alles andere.' :
      `Für ewige Ausrüstung (Stufe 80) kostet das erste Plus <b>${rgFmt(e80SmithGold(9, 0))} Gold</b>, jedes weitere das ${String(E80.smith[9].g).replace('.', ',')}-Fache: +5 → +6 ${rgFmt(e80SmithGold(9, 5))}, +10 → +11 ${rgFmt(e80SmithGold(9, 10))}, +15 → +16 ${rgFmt(e80SmithGold(9, 15))}, +19 → +20 ${rgFmt(e80SmithGold(9, 19))} Gold. ` +
      `Abgründige Ausrüstung (Stufe 70) beginnt bei ${rgFmt(e80SmithGold(8, 0))} Gold. Chancen, Seelensplitter, Monster-Teile und Ätherkerne bleiben wie bisher – mit Segensschriftrollen ist ein Teil auf +15 oder gar +20 ein langes Ziel für viele Stunden Gold.`,
    k: 'schmied stufe 80 ewig teuer kosten gold plus 20 aufwerten endgame lv80 abgruendig 70'
  },
  {
    c: 'ausruestung', p: 3, q: 'Was mache ich auf Stufe 80 mit meinem Gold?',
    a: 'Ab Stufe 80 geht es erst richtig los: <b>Schmied</b> – ewige Ausrüstung hochschmieden kostet viel Gold. ' +
      '<b>Veredler</b> (in Kazehana, Mondfall, Lichtwacht und den Lagern Seelenwacht, Leuchtwacht und Sonnenhof, neben dem Schmied): einzelne Boni neu würfeln, ewige Ausrüstung in fünf Stufen veredeln und Teile färben. ' +
      'Dazu die Glutschwinge beim Stallmeister und Handel im Auktionshaus.',
    k: 'gold stufe 80 endgame was tun ausgeben veredler veredeln schmied reich geld wohin lv80'
  },
  // Seelenstufen, Tages-/Wochenaufträge, Weltbosse (seit 15.75, docs/endgame-langzeit.md)
  {
    c: 'sinn', p: 3, q: 'Was sind Seelenstufen?',
    a: 'Ab Stufe 80 geht keine Erfahrung mehr verloren: Sie füllt deine <b>Seelenstufen</b> (höchstens 100, unten in der Erfahrungsleiste mit ★). ' +
      'Jede Seelenstufe gibt einen Punkt, den du im Charakterfenster (Taste {k:char}) auf der Seite <b>„Seele“</b> verteilst – auf zehn Seelenwerte mit je höchstens 10 Punkten. ' +
      'Drei davon stärken den Kampf ein wenig (Kraft, Ausdauer, Härte – zusammen höchstens +8 %), sieben machen das Grinden angenehmer: mehr Gold, Beute, Seelensplitter, Seelen-Erfahrung, Trankwirkung, Reittempo und billigerer Schmied. ' +
      'Jede Seelenstufe braucht mehr Erfahrung als die davor. Neu verteilen kostet 500.000 Gold, jedes weitere Mal das Doppelte.',
    k: 'seelenstufe seelenstufen seele punkte stufe 80 erfahrung weiter paragon kraft ausdauer härte gier glück sammler gelehrter heilkunde reiter schmiedekunst verteilen'
  },
  {
    c: 'sinn', p: 3, q: 'Werde ich mit Seelenstufen zu stark für Bosse und Instanzen?',
    a: 'Nein. Die Kampfwerte der Seelenstufen geben <b>zusammen höchstens +8 %</b> (Kraft +3 % Schaden, Ausdauer +3 % Leben, Härte +2 % Abwehr) – das spürt man, aber kein Boss wird dadurch allein schaffbar. ' +
      'Der Rest sind Komfortwerte, die keinen Kampf leichter machen. Gegen andere Spieler zählen die Kampfwerte nur zur Hälfte. Die Mechaniken der Bosse (Stampfer, Salven, Kristallschild) bleiben gleich.',
    k: 'seelenstufen zu stark bosse instanzen alleine solo op übermächtig balance grenze deckel'
  },
  {
    c: 'quests', p: 4, q: 'Gibt es Tages- und Wochenaufträge?',
    a: 'Ja, ab Stufe 80. Jeden Tag bekommst du drei <b>Tagesaufträge</b> (z. B. Monster ab Stufe 75 besiegen, Seelensteine zerstören, Elite-Gegner, einen Instanzboss oder Gold von Monstern sammeln) und jede Woche (Montag bis Sonntag) drei <b>Wochenaufträge</b> ' +
      '(15 Tagesaufträge, 3 Weltbosse, 5 große Bosse ab Stufe 75). Der Fortschritt zählt überall, die Belohnung kommt <b>sofort</b> – ohne Abgabe. ' +
      'Alle drei eines Tages geben zusätzlich die <b>Tagestruhe</b>, alle drei einer Woche die <b>Wochentruhe</b> mit einem Ausrüstungsteil (mit Glück legendär). Du findest sie im Questfenster (Taste {k:quests}) und rechts in der Auftragsliste.',
    k: 'tagesauftrag tagesaufträge wochenauftrag wochenaufträge daily weekly täglich wöchentlich truhe stufe 80 aufgaben'
  },
  {
    c: 'kampf', p: 3, q: 'Was sind Weltbosse und wann kommen sie?',
    a: 'Alle <b>drei Stunden</b> erscheint ein riesiger Weltboss auf einer der Lv-80-Karten – reihum Kristallhänge, Seelenhain, Nebelküste und Himmelsterrassen (im Winter um 1:30, 4:30, 7:30 … Uhr). ' +
      'Fünf Minuten und eine Minute vorher kommt eine Ansage, rechts in der Auftragsliste steht, wann und wo; antippen zeigt dir den goldenen Pfeil. ' +
      'Er bleibt 15 Minuten, hat sehr viel Leben und ruft Verstärkung – am besten mit vielen Spielern. Jeder, der mitkämpft, bekommt genau ein Ausrüstungsteil (25 % legendär, sonst episch), Ätherkerne, Seelensplitter, Gold und Seelen-Erfahrung.',
    k: 'weltboss weltbosse world boss riese zeitplan wann wo uhrzeit drei stunden kristallkoloss varnhal seelenschemen aurun riffkönig morvath sonnenkoloss helyra'
  },
  // Paket 3 (seit 15.78): Ereignisse ohne Server (ereignisse.js)
  {
    c: 'sinn', p: 3, q: 'Wann gibt es doppelte Erfahrung?',
    a: 'Am <b>ersten und dritten Wochenende</b> jedes Monats (der Samstag liegt am 1.–7. oder 15.–21.) von Freitag 18 Uhr bis Sonntag 24 Uhr: doppelte Erfahrung für alle Charaktere, auf Stufe 80 doppelte Seelen-Erfahrung. ' +
      'Oben links in der Leiste steht dann ein Stern mit der Restzeit; das nächste Wochenende steht im Charakterfenster (Taste {k:char}) auf der Seite „Ereignisse“.',
    k: 'doppel ep doppelte erfahrung wochenende event xp bonus wann'
  },
  {
    c: 'sinn', p: 3, q: 'Was ist das Winterfest?',
    a: 'Vom <b>1. Dezember bis 6. Januar</b>. Monster lassen manchmal eine <b>Schneeflocke</b> fallen, Bosse fünf, Seelensteine drei (nur Gegner höchstens 10 Stufen unter dir). ' +
      'Jeden Tag holst du dir im Charakterfenster (Taste {k:char}) unter „Ereignisse“ ein Festgeschenk mit 10 Schneeflocken. Dort tauschst du sie gegen Gold, Seelensplitter und Erfahrungsringe, ab Stufe 75 auch gegen Ätherkerne und Juwelen. ' +
      'Wer 1.000 Schneeflocken sammelt, bekommt den Titel „Winterherz“.',
    k: 'winterfest winter fest schneeflocke schneeflocken geschenk festgeschenk dezember tausch'
  },
  {
    c: 'pvp', p: 3, q: 'Was sind PvP-Saisons?',
    a: 'Eine Saison der Turnierarena dauert <b>zwei Monate</b> (Saison 1 ab 1. Dezember 2026). Wer in der Saison mindestens einen Rangkampf hatte, bekommt am Ende eine Belohnung nach der <b>besten Rangstufe</b> der Saison: Gold und Seelensplitter, ab Gold auch Ätherkerne, ab Platin Juwelen. ' +
      'Danach werden die Rangpunkte halbiert. Wer eine Saison als Champion beendet, bekommt den Titel „Saisonchampion“. Die Bestenliste der Turnierarena zeigt nur die laufende Saison.',
    k: 'saison saisons pvp turnierarena rangpunkte belohnung champion halbiert rangstufe'
  },
  {
    c: 'sinn', p: 3, q: 'Bekommen weitere Charaktere einen Bonus?',
    a: 'Ja, das <b>Erbe der Ahnen</b>: Hat ein anderer Charakter auf deinem Konto Stufe 40, 60 oder 80, bekommen alle anderen <b>+15, +30 oder +50 % Erfahrung</b>, bis sie seine Stufe erreichen. ' +
      'Oben links steht dann ein Baum mit dem Bonus. Zwei Charaktere auf Stufe 80 bringen den Titel „Hüter der Ahnen“.',
    k: 'erbe ahnen twink zweitcharakter weitere charaktere bonus erfahrung zweiter charakter'
  },
  // Paket 2 (seit 15.76): Erfolge, Schwierigkeit, Pech-Schutz, Juwelen, Aufstieg
  {
    c: 'sinn', p: 3, q: 'Was sind Erfolge und Titel?',
    a: 'Im Charakterfenster (Taste {k:char}) auf der Seite <b>„Erfolge“</b> stehen 37 Ziele – von „Erreiche Stufe 10“ bis „Besiege 50 Weltbosse“. Jeder Erfolg bringt Erfolgspunkte, besondere einen <b>Titel</b>. ' +
      'Den Titel wählst du oben auf der Seite; er steht dann über deinem Kopf vor dem Gildennamen, auch für alle anderen Spieler.',
    k: 'erfolge erfolg titel achievements punkte erfolgspunkte name über kopf'
  },
  {
    c: 'dungeons', p: 3, q: 'Was bringt Heroisch oder Mythisch?',
    a: 'Ab Stufe 80 wählst du deine <b>Schwierigkeit</b> – auf der Seite „Seele“, am Tor einer Lv-80-Instanz oder am Turm. Sie gilt nur für dich und nur in Lv-80-Instanzen und im Turm: ' +
      '<b>Heroisch</b> – du machst 25 % weniger Schaden und bekommst 40 % mehr, dafür Legendär-Chance ×1,5, ein Ätherkern, eine halbe Stufe Seelen-EP und mit Glück ein Juwel. ' +
      '<b>Mythisch</b> – 40 % weniger Schaden, 80 % mehr erlitten, Legendär ×2, zwei Ätherkerne, eine Stufe Seelen-EP und ein Juwel. In einer Gruppe darf jeder seine eigene Stufe spielen. Wechseln kannst du sie nur vorher: mitten in einer Instanz oder im Turm bleibt sie, wie sie ist.',
    k: 'schwierigkeit heroisch mythisch normal schwer härter instanz turm stufe 80 bessere beute wechseln ändern'
  },
  {
    c: 'ausruestung', p: 3, q: 'Gibt es einen Pech-Schutz für legendäre Teile?',
    a: 'Ja. Bei Instanzbossen, im Turm, beim Weltboss und in der Wochentruhe steigt die Chance auf ein legendäres Teil mit jedem Fehlversuch – spätestens beim <b>9. Versuch ist es sicher legendär</b>. ' +
      'Jede Quelle zählt für sich; die nächste Chance steht nach jedem Versuch im Chat.',
    k: 'pech schutz pity legendär garantie immer nur episch kein legendäres glück'
  },
  {
    c: 'ausruestung', p: 3, q: 'Wie funktionieren Juwelen, Sockel und Aufstieg?',
    a: 'Beim <b>Veredler</b>: Ewige Teile (episch oder legendär) bekommen <b>Sockel</b> – die Waffe zwei, Rüstung und Helm je einen. Darin sitzen Juwelen: Rubin (Schaden), Saphir (Leben), Smaragd (Abwehr), Topas (Gold) und Amethyst (Seelensplitter), ' +
      'je in drei Stufen; drei gleiche verschmelzen zur nächsten. Juwelen gibt es von Weltbossen, aus den Truhen der Aufträge, aus dem Turm und selten aus Seelensteinen ab Stufe 75. ' +
      '<b>Aufstieg:</b> Ein legendäres Ewig-Teil auf +20, das voll veredelt ist, steigt bis zu dreimal auf – Grundwerte je +3 %. Teuer, aber es gelingt immer.',
    k: 'juwel juwelen sockel edelstein rubin saphir smaragd topas amethyst verschmelzen aufstieg aufsteigen legendär +20 veredler'
  },
  {
    c: 'ausruestung', p: 3, q: 'Was macht der Veredler?',
    a: () => (typeof E80 === 'undefined') ? 'Er würfelt Boni neu, veredelt und färbt Ausrüstung.' :
      `Drei Dinge, alle gegen Gold: <b>Bonus neu würfeln</b> – du wählst einen Bonus (1–7) eines Teils ab Stufe 60 und würfelst Art und Wert oder nur den Wert neu. Das kostet einen Switcher (Bonus 6/7: Sternen-Switcher) und Gold: bei Stufe 80 ${rgFmt(e80RerollCost({ tier: 9, rr: 0 }).gold)} Gold, jeder weitere Neuwurf am selben Teil das ${String(E80.reroll.g).replace('.', ',')}-Fache. Gefällt dir der neue Bonus nicht, holst du den alten gleich danach zurück (die Kosten bleiben weg). ` +
      `<b>Veredeln</b> – ewige Ausrüstung (Stufe 80) in ${E80.ved.max} Stufen, jede gibt +${Math.round(E80.ved.per * 100)} % Grundwerte (Angriff, Rüstung, Leben, Mana) und hebt das Itemlevel. Gelingt immer, nichts geht kaputt; Stufe 1 kostet ${rgFmt(E80.ved.gold[0])} Gold, Stufe 5 ${rgFmt(E80.ved.gold[E80.ved.max - 1])} Gold, dazu Ätherkerne und Seelensplitter. ` +
      `<b>Färben</b> – ewige Teile ohne Set in acht Farben, ${rgFmt(E80.dye.gold)} Gold je Färbung, nur fürs Aussehen.`,
    k: 'veredler veredeln neu wuerfeln bonus umwuerfeln reroll faerben farbe stufe veredelung gold'
  },
  {
    c: 'ausruestung', p: 2, q: 'Was sind Prägungen bei Stufe-80-Ausrüstung?',
    a: () => (typeof E80_FAM === 'undefined') ? 'Ewige Ausrüstung von den Stufe-80-Karten hat eigene Namen und ein eigenes Aussehen.' :
      `Ewige Ausrüstung ohne Set, die auf den Stufe-80-Karten, in den Stufe-80-Instanzen, im Turm der Verdammten oder bei den Endbossen ab Stufe 76 fällt, trägt eine von ${Object.keys(E80_FAM).length} <b>Prägungen</b>: ` +
      Object.values(E80_FAM).map((f) => `<span style="color:${f.a}">${f.name}</span> (${f.from})`).join(', ') + '. ' +
      'Jede Prägung hat eigene Namen, Farben und Formen an Helm, Schultern, Brust, Rücken und Waffe, dazu einen Bonus-Schwerpunkt: Ihre Boni würfeln öfter aus dem Schwerpunkt (auch beim Switcher und beim Veredler). Die Werte sind dieselben wie bei jedem ewigen Teil – entscheidend bleibt das Itemlevel.',
    k: 'praegung varianten stufe 80 ewig namen aussehen splitter prismen irrlicht ranken gischt sturmflut zenit blueten bastion fluch wyrm titan schwerpunkt'
  },
  // seit 14.86: Teilewandlerin in Lichtwacht (teilewandler.js)
  {
    c: 'ausruestung', p: 3, q: 'Was mache ich mit alten Monster-Teilen?',
    a: () => `Bring sie zu <b>${(typeof TW !== 'undefined') ? TW.name : 'der Teilewandlerin'}</b> in Lichtwacht (Kristallabgrund, neben dem Schmied). ` +
      `Für je <b>${(typeof TW !== 'undefined') ? TW.rate : 10}</b> Teile von Monstern unter Stufe ${(typeof TW !== 'undefined') ? TW.maxLevel : 50} – beliebig gemischt – bekommst du ein Teil für Ausrüstung der Stufen 60, 70 oder 80 oder einen Ätherkern. ` +
      `Teile, die du behalten willst, tippst du im Fenster vorher ab.`,
    k: 'teilewandlerin wandeln umwandeln tauschen alte teile monsterteile hundezahn wolfspelz aetherkern stufe 60 70 80 lichtwacht akane'
  },
  {
    c: 'ausruestung', p: 3, q: 'Kann Ausrüstung beim Schmied kaputtgehen?',
    a: 'Ja – schon ab +0 kann ein Fehlschlag den Gegenstand zerbrechen. Eine <b>Segensschriftrolle</b> schützt: Dann sind bei einem Fehlschlag nur die Kosten weg. Setz den Haken beim Schmied, bevor du aufwertest.',
    k: 'kaputt zerbrechen bruch brechen schmied fehlschlag verloren segensschriftrolle schutz'
  },
  {
    c: 'ausruestung', q: 'Wo bekomme ich Segensschriftrollen?',
    a: () => `Selten aus Seelensteinen ab Stufe ${(typeof BLESSING !== 'undefined') ? BLESSING.stone : 35}, an Tag 5 der Tagesbelohnung und einmal je Charakter als Dank für dein Feedback. Händler verkaufen sie nicht.`,
    k: 'segensschriftrolle segen schriftrolle schutz bruch woher'
  },
  {
    c: 'ausruestung', q: 'Was sind Seelensplitter?',
    a: 'Das Material, das der Schmied für jedes Plus braucht. Seelensteine geben viele (der Stein der Glut doppelt so viele), Monster nur ab und zu einen, die Tagesbelohnung ein paar an Tag 5.',
    k: 'seelensplitter splitter schmied material woher'
  },
  {
    c: 'ausruestung', q: 'Woher bekomme ich Monster-Teile für den Schmied?',
    a: () => `Jedes Monster lässt mit ${(typeof MOB_MAT_CHANCE !== 'undefined') ? rgPct(MOB_MAT_CHANCE) : '5 %'} sein eigenes Teil fallen (z. B. Hundezahn oder Wolfspelz), mehr, wenn ein Wanderer genau dieses Teil sammeln lässt. Seelensteine geben Teile der Monster ihres Gebiets. ` +
      `Welches Teil gebraucht wird und wo es herkommt (📍), zeigt dir der Schmied. Deine Teile siehst du im Fenster Aufwertungsteile (Taste ${rgKey('mats')}).`,
    k: 'monster teile material hundezahn wolfspelz schmied farmen aufwertungsteile'
  },
  {
    c: 'ausruestung', q: 'Welche Seltenheiten gibt es?',
    a: () => ((typeof RARITIES !== 'undefined') ? RARITIES.map((r) => `<span style="color:${r.color}">${r.name}</span>`).join(' · ') + '. ' : '') +
      'Seltenere Teile haben mehr Boni und etwas höhere Werte. Die Farbe sagt, wie gut ein Teil für seine Stufe ist – das Plus ändert sie nicht. Endbosse lassen ein legendäres Teil ihrer Stufe fallen; legendäre Stufe-80-Ausrüstung gibt es nur in den Instanzen.',
    k: 'seltenheit selten episch legendaer gewoehnlich normal farbe lila gold blau gruen'
  },
  {
    c: 'ausruestung', p: 4, q: 'Was sind Boni und wie bekomme ich mehr davon?',
    a: 'Ein Gegenstand trägt bis zu 5 normale und 2 besondere Boni. <b>Verstärkung</b> fügt Boni hinzu (bis zum 4.), <b>Seltene Verstärkung</b> den 5. (braucht genau 4), der <b>Switcher</b> würfelt Bonus 1–5 neu, ' +
      'der <b>Sternenstein</b> gibt Bonus 6 und dann 7, der <b>Sternen-Switcher</b> würfelt 6 und 7 neu. Anwenden im Inventar am Gegenstand. ' +
      'Alle diese Materialien gibt es <b>nur aus Seelensteinen</b>: Die Steine der ersten Karte (Stufe 5–15) geben vor allem Verstärkungen, Switcher nur sehr selten; ' +
      'ab Stufe 20 (zweite Karte) kommen Switcher, Seltene Verstärkung und Sternensteine richtig, je höher der Stein, desto öfter.',
    k: 'boni bonus verstaerkung switcher sternenstein sternen-switcher seltene verstaerkung wuerfeln'
  },
  // seit 15.88
  {
    c: 'ausruestung', q: 'Welche Werte hat der Bonus Leben? Gibt es noch Mana als Bonus?',
    a: 'Der Bonus <b>Max. Leben</b> hat je Gegenstandsstufe drei glatte Stufen: auf Stufe 70 und 80 <b>250, 500 oder 1000</b>, ' +
      'auf Stufe 60 200/400/800, auf 45 150/300/600, auf 30 125/250/500 und darunter entsprechend weniger. Größere Werte sind auf ' +
      'höheren Gegenständen häufiger. <b>Mana</b> gibt es nicht mehr als Bonus: Vorhandene Mana-Boni wurden zu Leben, auf Waffen ' +
      'zu einem anderen passenden Bonus. Krumme Leben-Werte alter Teile (etwa 315) sind auf die passende Stufe gerückt.',
    k: 'leben bonus max leben hp stufen 250 500 1000 mana bonus krumme werte'
  },
  // seit 15.80
  {
    c: 'ausruestung', q: 'Was bewirkt Zaubergeschwindigkeit?',
    a: () => `<b>Zaubergeschwindigkeit</b> verkürzt die Abklingzeit deiner fünf Fertigkeiten und die gemeinsame Pause zwischen zwei Fertigkeiten um ihren Anteil – bei 20 % kommt eine Fertigkeit mit 10 Sekunden Abklingzeit schon nach 8 Sekunden zurück. ` +
      `Ulti und Klassensegen verkürzt sie nicht. Es gibt sie auf Waffe, Helm, Schultern, Umhang und Gürtel, zusammen höchstens ${(typeof BONUS_CAPS !== 'undefined' && BONUS_CAPS.castSpeed) ? rgPct(BONUS_CAPS.castSpeed) : '25 %'}. ` +
      'Die Abklingzeiten im Infofeld der Fertigkeiten zeigen schon den verkürzten Wert.',
    k: 'zaubergeschwindigkeit zaubertempo cast speed abklingzeit cooldown schneller fertigkeiten bonus pause'
  },
  // seit 14.15: neue Boni
  {
    c: 'ausruestung', q: 'Was bewirkt die Vergiftungschance (Gift)?',
    a: () => {
      const T = typeof TOXIN !== 'undefined' ? TOXIN : { dur: 6, share: 0.4, bossCap: 0.02 };
      return `Die <b>Vergiftungschance</b> gibt es nur auf Waffen (insgesamt höchstens ${(typeof BONUS_CAPS !== 'undefined') ? rgPct(BONUS_CAPS.poison) : '12 %'}). ` +
        `Jeder Treffer – Grundangriff und Fertigkeit, je Ziel einmal – vergiftet mit dieser Chance: ${T.dur} Sekunden lang, jede Sekunde ein Tick, zusammen ${rgPct(T.share)} des Treffers. ` +
        `Das Ziel zeigt „Vergiftet“ mit Restzeit und Schaden je Sekunde, die Zahlen sind grün. Ein neues Gift stapelt nicht, es erneuert die Dauer und behält den stärkeren Tick. ` +
        `Bosse, Endboss-Kristalle und Seelensteine verlieren durch ein Gift höchstens ${rgPct(T.bossCap)} ihres Lebens. Im PvP nimmt ein Tick höchstens 1,5 % des Lebens.`;
    },
    k: 'gift giftig vergiftung vergiftet vergiftungschance poison toxin gruen schaden ueber zeit'
  },
  {
    c: 'ausruestung', q: 'Wie bekomme ich mehr Gold und mehr Beute?',
    a: 'Die Boni <b>Mehr Gold</b> und <b>Mehr Beute</b> gibt es auf Helm, Schultern, Umhang, Gürtel und Schuhen (je Teil bis 8 %, zusammen bis 25 %). ' +
      'Mehr Gold erhöht das Gold von Monstern, Bossen und Seelensteinen, nicht die Belohnung von Aufträgen oder der Arena. ' +
      'Mehr Beute erhöht die Chance auf Ausrüstung, Tränke und Monsterteile. Fertigkeitsbücher, Schriftrollen, Seelensteine (Gegenstand), Verstärkungen, Switcher und Sternensteine bleiben bewusst so selten wie bisher.',
    k: 'gold beute mehr gold mehr beute drop drops loot goldfund glueck finden'
  },
  {
    c: 'ausruestung', q: 'Was heißt „Stark gegen …“ und „Abwehr gegen …“?',
    a: '<b>Stark gegen</b> Tiere, Menschen, Orks und Riesen, Untote und Geister oder Teufel und Dämonen macht mehr Schaden gegen diese Art und zählt zu „Stark gegen Monster“ dazu. ' +
      'Tiere sind auch Spinnen, Schlangen und Drachen, zu Orks und Riesen zählen Oger, Trolle und Golems, Untote sind Untote Krieger, Ghule, Skelette und Geister, Teufel und Dämonen auch der Höllenhund und Abaddor. ' +
      'Seelensteine zählen wie die Monster ihres Gebiets. Andere Spieler sind Menschen: gegen sie zählt nur „Stark gegen Menschen“. ' +
      '<b>Abwehr gegen</b> Magie (Zauber von Magier, Schamane, Nekromant und zaubernden Monstern), Nahkampf oder Fernkampf senkt den Schaden dieser Angriffe, <b>Abwehr gegen Menschen</b> den von menschlichen Monstern und anderen Spielern. ' +
      'Alle Boni stehen im Charakterfenster auf der Seite „Werte“, mit ihrer Obergrenze.',
    k: 'stark gegen tiere menschen orks riesen untote geister teufel daemonen abwehr magie nahkampf fernkampf kritischer schaden boni'
  },
  {
    c: 'ausruestung', q: 'Wo kaufe ich Ausrüstung?',
    a: 'Waffen für deine Klasse hat <b>{n:waffen}</b>, Rüstung, Helm, Schultern, Umhang, Schild, Schuhe und Gürtel <b>{n:ruestung}</b>, Bögen und Köcher <b>{n:bogenmacher}</b>. ' +
      'Händler verkaufen Ausrüstung der Stufen 5, 10 und 15 – alles darüber gibt es nur als Beute.',
    k: 'ausruestung kaufen waffe ruestung helm haendler shop laden'
  },
  {
    c: 'ausruestung', q: 'Welche Ausrüstungsstufen gibt es?',
    a: () => ((typeof ITEM_TIERS !== 'undefined') ? ITEM_TIERS.map((t) => `${t.label} (ab Stufe ${t.level})`).join(' · ') : '') +
      '. Höhere Stufen kannst du erst ab der jeweiligen Charakterstufe tragen.',
    k: 'ausruestungsstufe stufe tier veteran meister himmlisch goettlich abgruendig ewig'
  },
  {
    c: 'ausruestung', q: 'Woran sehe ich, ob ein Teil besser ist?',
    a: 'In der Tasche zeigt ein grüner Pfeil ▲, dass ein Teil besser ist als dein angelegtes, ein roter ▼, dass es schwächer ist. Antippen oder mit der Maus darüberfahren zeigt jeden Wert einzeln.',
    k: 'besser vergleichen vergleich pfeil gruen rot anlegen staerker'
  },
  {
    c: 'ausruestung', q: 'Welche Ausrüstungsplätze gibt es?',
    a: 'Waffe, Rüstung, Helm, Schultern, Umhang, Schild (nur Krieger; beim Ninja Zweitdolch oder Köcher), Schuhe und Gürtel. Jedes Teil siehst du an deiner Figur.',
    k: 'plaetze slots ausruestungsplaetze anlegen helm umhang guertel schuhe'
  },
  {
    c: 'ausruestung', q: 'Meine Tasche ist voll – was tun?',
    a: () => `Die Tasche hat ${(typeof BAG_PAGES !== 'undefined') ? `${BAG_PAGES} Seiten mit je ${BAG_PAGE}` : '120'} Plätzen. Verkauf, was du nicht brauchst, nutz „Sortieren“ und leg Schätze ins Lager bei {n:lager}. Epische und legendäre Teile und Belohnungen gehen nicht verloren: Sie werden aufgehoben und kommen von selbst, sobald Platz ist.`,
    k: 'tasche voll inventar platz plaetze sortieren aufraeumen aufgehoben verloren'
  },
  {
    // seit 14.84: Seite III und IV (sozial-freischalten.js)
    c: 'ausruestung', q: 'Warum sind Seite III und IV meiner Tasche gesperrt?',
    a: () => (typeof sozialSperreAn === 'function' && sozialSperreAn()
      ? (sozialFrei() ? 'Bei dir sind Seite III und IV schon frei – danke fürs Folgen! Das gilt für alle deine Charaktere.'
        : 'Seite I und II hat jeder Charakter. Folge uns auf TikTok und Instagram und schalte Seite III und IV frei – für alle deine Charaktere. Die beiden Knöpfe findest du im Rucksack auf Seite III oder IV. Was dort schon liegt, kannst du jederzeit ansehen und herausnehmen.')
      : 'Bei dir sind alle vier Seiten der Tasche frei.'),
    k: 'seite 3 4 drei vier gesperrt freischalten tiktok instagram folgen schloss tasche rucksack'
  },
  {
    c: 'ausruestung', q: 'Was ist das Lager?',
    a: () => `Bei <b>{n:lager}</b> öffnest du einmalig für ${(typeof STORAGE !== 'undefined') ? rgFmt(STORAGE.price) : '1.000'} Gold dein Lager mit ${(typeof STORAGE_SIZE !== 'undefined') ? STORAGE_SIZE : 180} Plätzen – in jeder Stadt dasselbe. ` +
      'Mit Konto gehört der Inhalt dem ganzen Konto: Jeder deiner Charaktere mit eigenem Zugang kommt an die Sachen.',
    k: 'lager bank lagern aufbewahren platz konto charaktere teilen'
  },
  {
    c: 'ausruestung', q: 'Was verkauft der Alchemist?',
    a: () => {
      if (!(typeof ALCHEMIST_WARES !== 'undefined')) return '<b>{n:alchemist}</b> verkauft Fertigkeitsbücher.';
      const name = (id) => (id === 'book' ? 'Fertigkeitsbuch (zufällig, deine Klasse)' : (MATERIALS.find((m) => m.id === id) || { name: id }).name);
      return '<b>{n:alchemist}</b> verkauft: ' + ALCHEMIST_WARES.map((w) => `${name(w.id)} ${rgFmt(w.price)} Gold`).join(' · ') + '. Verstärkungen, Switcher und Sternensteine verkauft er nicht mehr – die gibt es nur aus Seelensteinen.';
    },
    k: 'alchemist materialien kaufen verstaerkung switcher sternenstein preis'
  },

  // --- Quests ---------------------------------------------------------------------------------------------
  {
    c: 'quests', p: 3, q: 'Welche Arten von Aufträgen gibt es?',
    a: '<b>Hauptquests</b> (golden): die Kapitel der Ältesten auf jeder Map und die Prüfung des Stallmeisters. <b>Nebenquests</b> (grün): Wanderer draußen auf den Maps, wiederholbare Jagden bei {n:jaegerin} und nachts die Nachtjagden der Nachtwanderer.',
    k: 'auftraege quests arten hauptquest nebenquest jagd wanderer'
  },
  {
    c: 'quests', p: 3, q: 'Geht die Hauptquest nach Stufe 70 weiter?',
    a: 'Ja. Nach der Heimkehr gibt dir der Älteste der Heimat zwei Dinge mit: den Auftrag <b>„Die neun Endbosse“</b> – er läuft nebenher, jeder Endboss zählt, wann immer du ihn mit Gefährten besiegst – ' +
      'und den nächsten goldenen Auftrag. Die Hauptquest geht ohne Pause weiter: über den Titanenkamm (Donnerklamm) und den Drachenhort (Feuerberg) mit Stufe 70–74 und ab Stufe 75 im Kristallabgrund bis Stufe 80.',
    k: 'hauptquest stufe 70 weiter ende endbosse finale neun nebenher kapitel titanenkamm drachenhort kristallabgrund 80 goldene quest fertig'
  },
  {
    c: 'quests', q: 'Wo sehe ich meine Quests?',
    a: 'Im Questfenster (Taste {k:quests}): Haupt- und Nebenquests mit Fortschritt. Mit „Verfolgen“ zeigt der goldene Pfeil auf das Ziel, Nebenquests kannst du dort abbrechen. Der aktuelle Auftrag steht oben rechts unter der Karte.',
    k: 'questlog questfenster quests ansehen fortschritt verfolgen abbrechen'
  },
  {
    c: 'quests', q: 'Was bedeuten „!“ und „?“ über den Köpfen?',
    a: '„!“ heißt: Hier gibt es einen neuen Auftrag. „?“ heißt: Du kannst etwas abgeben. Golden sind Hauptmissionen, grün Nebenmissionen. Mein blaues „?“ heißt nur: Hier gibt es Antworten.',
    k: 'ausrufezeichen fragezeichen zeichen kopf gold gruen blau symbol'
  },
  {
    c: 'quests', q: 'Lohnt es sich, Aufträge zu wiederholen?',
    a: 'Die erste Nebenaufgabe, Jagd und Nachtjagd bei jedem Auftraggeber bringt die volle Belohnung. Jede Wiederholung gibt das Doppelte dessen, was die Kills selbst an Erfahrung bringen (seit 13.88).',
    k: 'wiederholen wiederholung jagd nebenaufgabe belohnung erfahrung lohnt'
  },
  {
    c: 'quests', q: 'Was sind Wanderer?',
    a: 'Leute draußen auf jeder Map (drei je Map) mit Nebenaufgaben: Monster besiegen oder Teile sammeln. Ein grünes „!“ zeigt, dass sie etwas für dich haben.',
    k: 'wanderer nebenaufgabe nebenquest draussen sammeln'
  },
  {
    c: 'quests', q: 'Was macht die Jägerin?',
    a: '<b>{n:jaegerin}</b> (und die Jägerinnen und Jäger in jedem Lager) bietet wiederholbare Jagdaufträge passend zu deiner Stufe an. Du wählst aus mehreren Angeboten.',
    k: 'jaegerin jagd jagdauftrag wiederholbar'
  },
  {
    c: 'quests', q: 'Wo gebe ich einen fertigen Auftrag ab?',
    a: 'Beim Auftraggeber – dieselben Leute stehen in jeder Stadt und jedem Lager, Aufträge lassen sich überall abgeben. Ein „?“ über dem Kopf zeigt, dass du etwas abgeben kannst; im Fenster gibt es dann den Knopf „Abgeben“.',
    k: 'abgeben fertig erledigt auftrag zurueck belohnung'
  },

  // --- Seelensteine -----------------------------------------------------------------------------------------
  {
    c: 'steine', p: 3, q: 'Was ist ein Seelenstein?',
    a: 'Große Steine in den Jagdgebieten (farbige Quadrate auf der Karte), von Stufe 5 bis 80 in Fünferschritten. Greifst du einen an, ruft er Welle um Welle Monster herbei. ' +
      'Dafür gibt er viel Erfahrung, Gold, Seelensplitter, Materialien und Ausrüstung.',
    k: 'seelenstein stein steine was ist wellen beute farbige quadrate'
  },
  {
    c: 'steine', q: 'Welcher Seelenstein gibt was?',
    a: () => (typeof STONE_TYPES !== 'undefined')
      ? '<ul>' + STONE_TYPES.map((s) => `<li>Stufe ${s.level}: <b>${s.name}</b> – ${s.drop}</li>`).join('') + '</ul>'
      : 'Jeder Stein hat seine eigene Beute.',
    k: 'seelensteine liste beute stein der trauer wut gier dornen schwaerze asche glut schatten frost stille'
  },
  {
    c: 'steine', q: 'Wann kommt ein zerstörter Seelenstein wieder?',
    a: () => `Er bleibt lange weg (etwa ${(typeof STONE !== 'undefined') ? `${Math.round(STONE.respawn[0] / 60)}–${Math.round(STONE.respawn[1] / 60)}` : '10–15'} Minuten) und taucht dann an einer neuen Stelle im selben Gebiet auf.`,
    k: 'seelenstein wieder respawn zurueck zeit weg'
  },
  {
    c: 'steine', q: 'Was lassen Seelensteine ab bestimmten Stufen fallen?',
    a: 'Jeder Seelenstein kann ein Fertigkeitsbuch für deine Klasse fallen lassen – und nur Seelensteine geben Verstärkung, Switcher, Seltene Verstärkung und Sternenstein. Ab Stufe 30 Sternen-Switcher, ab 35 Segensschriftrollen, ab 40 Schriftrollen (für H1–H10) ' +
      'und ab 45 Seelensteine als Gegenstand (für L1–V) – alles selten, je höher der Stein, desto öfter. Ausnahme: Ab Stufe 30 würfelt jeder Stein zweimal auf einen Switcher (je 60 %) und zweimal auf eine Verstärkung (je 50 %).',
    k: 'seelenstein drop beute stufe 30 35 40 45 segensschriftrolle sternen-switcher schriftrolle fertigkeitsbuch'
  },
  // Map 17 · Seelenhain (daten/zonen.js, karte81.js): die Zahlen kommen aus den Spieldaten
  {
    c: 'steine', q: 'Wo kann ich in Ruhe Seelensteine farmen?',
    a: () => {
      const wm = (typeof WORLD_MAPS !== 'undefined') ? WORLD_MAPS.find((m) => m.id === 17) : null;
      const z = (typeof ZONES !== 'undefined') ? ZONES.find((x) => x.id === 'seelenhain') : null;
      const stufen = z && z.stones ? z.stones.map((st) => st[0]).join(', ').replace(/, (\d+)$/, ' und $1') : '70, 75 und 80';
      return `Im <b>Seelenhain</b> (ab Stufe ${wm ? wm.minLevel : 78}, über das Weltentor – eine gemeinsame Karte für Licht und Schatten). Rund um das Lager Seelenwacht stehen ` +
        `sehr viele Seelensteine der Stufen ${stufen} und nur wenige Monster: nah am Lager die schwächeren Steine, weiter draußen die stärkeren. ` +
        'Wie auf allen gemeinsamen Karten gilt außerhalb des Lagers der offene Kampf zwischen den Seiten.';
    },
    k: 'seelenhain seelenwacht farmen farm seelensteine steine ruhig ruhe wenige monster hain stufe 80 map 17 endgame'
  },
  // Maps 18 und 19 · Nebelküste und Himmelsterrassen (daten/zonen.js, karte82.js): Zahlen und Arten aus den Spieldaten
  {
    c: 'steine', q: 'Gibt es noch mehr ruhige Karten zum Steine-Farmen?',
    a: () => {
      const karte = (id, zid) => {
        const wm = (typeof WORLD_MAPS !== 'undefined') ? WORLD_MAPS.find((m) => m.id === id) : null;
        const z = (typeof ZONES !== 'undefined') ? ZONES.find((x) => x.id === zid) : null;
        const arten = z && z.groups && typeof MONSTER_TYPES !== 'undefined' ? z.groups.map((g) => MONSTER_TYPES[g[0]].name).join(', ').replace(/, ([^,]+)$/, ' und $1') : '';
        return { min: wm ? wm.minLevel : 78, arten };
      };
      const k = karte(18, 'nebelkueste');
      const h = karte(19, 'himmelsterrassen');
      return 'Ja, zwei – beide ab Stufe ' + k.min + ' über das Weltentor, gemeinsam für Licht und Schatten, und gebaut wie der <b>Seelenhain</b>: ' +
        'nur wenige Monster, dafür weit über hundert Seelensteine der Stufen 70, 75 und 80 (nah am Lager die schwächeren, außen die stärkeren). ' +
        `Die <b>Nebelküste</b> um das Lager Leuchtwacht – Dünen, Strand und ein graugrünes Meer im Nebel, dort leben ${k.arten}. ` +
        `Die <b>Himmelsterrassen</b> um den Sonnenhof – goldenes Gras, blühende Bäume und Terrassen aus weißem Stein, dort leben ${h.arten}. ` +
        'Außerhalb der Lager gilt der offene Kampf zwischen den Seiten.';
    },
    k: 'nebelkueste nebelküste leuchtwacht himmelsterrassen sonnenhof farmen farm seelensteine steine ruhig wenige monster küste terrassen stufe 80 map 18 map 19 endgame brandungsnaga nebelharpyie riffscherer sonnenloewe sonnenlöwe sonnenkoloss sonnenwyrm'
  },

  // --- Dungeons & Endbosse ----------------------------------------------------------------------------------
  {
    c: 'dungeons', p: 4, q: 'Was sind Dungeons und wo finde ich sie?',
    a: () => {
      const list = (typeof DUNGEONS !== 'undefined') ? DUNGEONS.filter((d) => !d.raid && !d.instanz && !d.inst60 && d.entry)
        .sort((a, b) => a.minLevel - b.minLevel)
        .map((d) => `${d.name} (ab ${d.minLevel}, ${(WORLD_MAPS.find((m) => m.id === d.entry.map) || { name: '' }).name})`).join(' · ') : '';
      return 'Drei Räume voller Monster, am Ende ein Boss. Kündigt er seinen Stampfer mit einem roten Kreis an: raus da! Bosse kommen nach 10 Minuten wieder. ' +
        'Beute: Ausrüstung +3 bis +6, Schmiede-Teile und viel Gold. Die Eingänge sind farbige Quadrate auf der Karte' + (list ? ': ' + list : '') + '.';
    },
    k: 'dungeon dungeons hoehle boss eingang spinnenhoehle orkfestung banditenkeller'
  },
  {
    c: 'dungeons', q: 'Was sind Dungeon-Risse?',
    a: 'Ab Stufe 10 öffnet sich ab und zu in deiner Nähe ein flackernder Riss (pulsierender Punkt auf der Karte). Er bleibt 5 Minuten offen und führt direkt in einen Dungeon deiner Stufe. ' +
      'Allein schließt er sich, sobald du hindurchgehst; in einer Gruppe bleibt er offen.',
    k: 'riss risse dungeon-riss portal flackern'
  },
  {
    c: 'dungeons', q: 'Was sind Endbosse?',
    a: 'Jede Map hat einen Endboss in einer großen Halle – gebaut für 5 Spieler: einer hält ihn (Tank), einer heilt, die anderen machen Schaden. Raus aus roten Flächen, bevor sie sich gefüllt haben. ' +
      'Jeder Endboss hat neben Stampfer, Meteoren, Sprung und Tankschlag eigene Angriffe aus seinem Thema – Fenris hetzt euch in Sprüngen, Ymir friert den Boden ein und tritt Lawinen los, Vritra spuckt Gift und umschlingt, Morrak ruft die Toten und fesselt eure Seelen (zu ihm laufen!), Tarkon ruft Gewitter im Schachbrett. ' +
      'Bei Wellen tritt man in das Band, das schon aufgebrochen ist; bei Bahnen wechselt man nach der ersten Welle die Bahn. Kristalle schützen nur noch Lichkönig Morrak und Aelvyr, die Vernichtung (grüne Lichtkreise) kommt nur bei einigen Endbossen. ' +
      'Jeder in der Gruppe bekommt besondere Endboss-Ausrüstung, Seelensplitter, Aufwertungsteile und viel Gold.',
    k: 'endboss raid boss halle gruppe 5 spieler tank heiler angriffe wellen bahnen lawine eisfeld gift fessel hetzjagd gewitter'
  },
  {
    c: 'dungeons', p: 4, q: 'Was sind Instanzen?',
    a: 'Große Gruppeninhalte ab Stufe 60: der <b>Thron der Unterwelt</b> im Feuerberg für 6–7 Spieler, acht Instanzen für 2–5 Spieler in den Ecken von Frostgipfel, Totenmoor, Donnerklamm und Feuerberg, ' +
      'dazu zwei im Kristallabgrund und je zwei auf der Nebelküste und den Himmelsterrassen ab Stufe 75 (allein oder bis 5 Spieler). Erst fallen die Wächter, dann der Instanzboss. Legendäre Beute gibt es nur hier; die Beute gibt es je Spieler und Instanz einmal in 60 Minuten (gezählt ab dem Betreten).',
    k: 'instanz instanzen hoellenthron thron der unterwelt abaddor legendaer stufe 60 75'
  },
  // seit 15.45: die vier Instanzen der Karten 18 und 19 (Daten: daten/instanzen.js, INSTANCES82)
  {
    c: 'dungeons', p: 2, q: 'Welche Instanzen gibt es auf der Nebelküste und den Himmelsterrassen?',
    a: () => {
      const list = typeof INSTANCES82 !== 'undefined' ? INSTANCES82 : [];
      const ecke = { tl: 'oben links', br: 'unten rechts', tr: 'oben rechts', bl: 'unten links' };
      const items = list.map((d) => {
        const map = (WORLD_MAPS.find((m) => m.id === d.entry.map) || { name: '' }).name;
        const S = ITEM_SETS[d.id];
        return `<li><b>${d.name}</b> (${map}, ${ecke[d.entry.corner]}): Wächter ${d.minis.map((id) => MONSTER_TYPES[id].name).join(', ')}; Boss <b>${MONSTER_TYPES[d.boss].name}</b>${S ? `; Set <b>${S.name}</b>` : ''}</li>`;
      }).join('');
      return 'Vier Instanzen ab Stufe 75, allein oder bis 5 Spieler, mit einem Tor in den Ecken der beiden Karten:<ul>' + items + '</ul>' +
        'Aufbau wie die Spiegelgruft: viele Räume voller Gegner, zwei Seelensteine, vier Wächter, oben der versiegelte Endboss mit seiner Ult (nur in den Lichtkreisen überlebt man sie). ' +
        'Sperre 60 Minuten je Instanz. Legendäre Teile von hier gehören meist zur <b>zweiten Reihe der Klassen-Sets</b>, sonst zum Set der Instanz.';
    },
    k: 'gezeitengrotte nebelwrack sonnentempel wolkenhort instanz instanzen nebelkueste nebelküste himmelsterrassen stufe 80 maelis haldor solgar vindrakor kragg orrun nyssa tharos grimmholt seraine ulgor quell sarik liora tharn aurex aeris kaelos hrodmar ventra sturmdrache geisterkapitaen sonnenwaechter gezeitenherrin'
  },
  {
    c: 'dungeons', q: 'Was sind Sets und Klassen-Sets, und wo bekomme ich sie?',
    a: () => {
      const p = typeof game !== 'undefined' ? game.player : null;
      const cls = p ? p.classId : 'krieger';
      const S1 = typeof KLASSEN_SETS !== 'undefined' ? KLASSEN_SETS[cls] : null;
      const S2 = typeof KLASSEN_SETS2 !== 'undefined' ? KLASSEN_SETS2[cls] : null;
      return 'Jede Instanz hat ein eigenes <b>Set</b>: epische und legendäre Teile ab Lv 60 von dort gehören dazu. Mehrere angelegte Teile desselben Sets geben Boni bei 2, 4 und 6 Teilen. ' +
        'Dazu gibt es je Klasse zwei legendäre <b>Klassen-Sets</b> (Lv 80) mit eigenem Aussehen an Helm, Schultern, Rüstung und Umhang:<ul>' +
        (S1 ? `<li><b>${S1.name}</b> – aus Spiegelgruft, Thron der Leere und Thron der Unterwelt</li>` : '') +
        (S2 ? `<li><b>${S2.name}</b> – aus Gezeitengrotte, Nebelwrack, Sonnentempel, Wolkenhort und dem Turm der Verdammten</li>` : '') +
        '</ul>Legendäre Teile aus diesen Quellen gehören meist (70 %) zum Klassen-Set ihrer Reihe. Beide Reihen zählen getrennt und nur für die eigene Klasse; man kann sie mischen. ' +
        'Welches Set es in einer Instanz gibt, steht im Fenster am Tor.';
    },
    k: 'set sets setboni set-boni klassen-set klassenset klassensets reihe legendaer legendär aussehen drachenkaiser sonnenloewe sonnenlöwe mondschatten nebelfuchs sturmgeist gezeitenrufer seelenkoenig laternenfuerst sternenweber mittagssonne woher fundort'
  },
  // Turm der Verdammten (turm.js): die Zahlen kommen aus den Spieldaten
  {
    c: 'dungeons', p: 4, q: 'Was ist der Turm der Verdammten?',
    a: () => {
      const T = (typeof TURM !== 'undefined') ? TURM : { level: 80, maxPlayers: 10, ebenen: 15, respawn: 8, wonStay: 150 };
      const min = (typeof INST !== 'undefined') ? INST.lockMin : 60;
      return `Eine Gruppen-Instanz ab Stufe ${T.level} im <b>Seelenhain</b>: der schwarze Turm steht westlich des Lagers Seelenwacht am Weg. ` +
        `Allein oder mit bis zu ${T.maxPlayers} Spielern (beide Seiten gemeinsam, ohne Kampf untereinander) kämpft ihr euch in einer Halle durch ${T.ebenen} Ebenen: ` +
        'Wellen Verdammter mit Schlächtern und Hauptleuten, der Kettenhüter, vier Seelensteine, der Schlächtersturm, die Zwillingshüter, acht Trugsteine, eine Belagerung, die Schlüsseljagd, die Hauptleute, ' +
        'die drei Hüter zugleich, die letzte Belagerung und zuletzt Kharzul, der Wächter der Verdammten. Allein ist das hart, zu mehrt wachsen Gegnerzahl, Leben und Schaden mit. ' +
        'Auf dem Weg hinein reitest du (oder fliegst auf der Glutschwinge) durch eine Glutschlucht zum Turm – das lässt sich überspringen. ' +
        'Die Halle liegt im Glutschlund; ringsum sitzen auf den Rängen Ungeheuer, die toben, wenn ihr eine Ebene schafft – und auch, wenn alle fallen. ' +
        `Nach dem Sieg wartet die Truhe des Wächters, und der Turm-Schmied wertet einmal ein Teil auf; nach ${T.wonStay || 150} Sekunden bringt euch der Turm hinaus (die Zeit läuft oben mit). ` +
        `Am Tor beginnst du einen Durchgang („nur meine Gruppe“ oder „offen für alle“) oder trittst einem laufenden bei. Wer fällt, steht nach ${T.respawn} Sekunden am Eingang der Halle wieder auf; ` +
        `fallen alle zugleich, beginnt die Ebene von vorn. Die Sperre dauert ${min} Minuten ab dem Betreten und gilt nur für den Turm.`;
    },
    k: 'turm der verdammten turm verdammte daemonenturm instanz gruppe stufe 80 seelenhain seelenwacht ebenen kharzul waechter zehn spieler'
  },
  {
    c: 'dungeons', q: 'Wie funktionieren Trugsteine, Schlüsseljagd und Kharzul im Turm?',
    a: () => {
      const T = (typeof TURM !== 'undefined') ? TURM : { keyFrom: 15, keyTo: 25, kettenZeit: 25, benommen: 6, schlag: 0.6, heilung: 0.1 };
      return '<ul><li><b>Belagerungen (Ebene 10 und 14):</b> 45 bzw. 60 Sekunden lang rücken ohne Pause Verdammte nach, auch Schlächter und Hauptleute – haltet stand, danach besiegt ihr den Rest.</li>' +
        '<li><b>Trugsteine (Ebene 9):</b> Acht Steine stehen in der Halle, nur zwei sind echt – von außen sieht man es nicht. Ein falscher Stein zerplatzt und ruft eine Strafwelle; ' +
        'sind beide echten zerstört, ist die Ebene sofort geschafft.</li>' +
        `<li><b>Schlüsseljagd (Ebene 11):</b> Schwärme kleiner Glutwichte strömen herein. Etwa alle ${T.keyFrom}–${T.keyTo} besiegten Wichte fällt ein Schlüssel (er gehört der ganzen Gruppe). ` +
        'Wer mit einem Schlüssel an ein verschlossenes Tor tritt, öffnet es. Sind alle vier Tore offen, verschwinden die Wichte.</li>' +
        '<li><b>Die drei Hüter (Ebene 13):</b> Ossarn, Ilmra und Varn kommen zugleich, jeder mit etwas weniger Leben als allein.</li>' +
        '<li><b>Kharzul (Ebene 15):</b> Bei 75 % beginnt der <b>Totentanz</b>: Er rammt die Hellebarde in die Mitte, vier Arme aus Seelenfeuer kreisen durch die Halle – lauft in den Lücken mit, er bleibt angreifbar. ' +
        'Bei 50 % zeigt er seine <b>wahre Gestalt</b>: größer, schwarz-rot in Höllenfeuer, er läuft und schlägt viel schneller und hat vier neue Angriffe (Seelenschnitt vorn und hinten, Höllensprung, Kettensturm, Höllenfeuerwelle). ' +
        'Ab 25 % kommt der <b>Seelenbann</b>: Jeder bekommt ein Brandmal, das nach 5 Sekunden alle anderen im Umkreis trifft – lauft auseinander.</li></ul>';
    },
    k: 'turm belagerung hueter drei trugsteine trugstein echt falsch strafwelle schluessel schluesseljagd glutwicht glutwichte tore tor oeffnen kharzul waechter mechanik totentanz verwandlung wahre gestalt seelenbann brandmal'
  },
  {
    c: 'dungeons', q: 'Was gibt es im Turm der Verdammten zu holen?',
    a: 'Gold für jede geschaffte Ebene. Die Hüter lassen mit etwas Glück ein episches Teil (Lv 70–80) fallen, selten ein legendäres. Fällt Kharzul, erscheint die <b>Truhe des Wächters</b>: ein Ausrüstungsteil (Lv 80) – ' +
      'mit Glück ein legendäres, das meist zur zweiten Reihe der Klassen-Sets deiner Klasse gehört, sonst ein episches –, dazu Seelensplitter, Ätherkerne, Schmiede-Teile, oft einen Seelenstein als Gegenstand und viel Gold. ' +
      'Danach steigt der <b>Turm-Schmied</b> aus der Glut: Einmal je Durchgang wertet er ein Teil um +1 auf, mit 20 Prozentpunkten mehr Chance als beim Schmied, ohne Segensschriftrolle, und nichts zerbricht (Gold, Splitter und Teile kostet es wie beim Schmied). ' +
      'Die echten Seelensteine der Ebenen 6 und 9 geben ihre gewohnte Beute. Die Beute der Hüter und des Wächters gibt es je Sperre einmal.',
    k: 'turm der verdammten beute belohnung legendaer episch klassen-set aetherkern seelenstein gold sperre truhe waechter turm-schmied turmschmied ghorvan aufwerten'
  },
  {
    c: 'dungeons', q: 'Welche Rollen gibt es in einer Gruppe?',
    a: 'Tank (hält den Boss, z. B. Krieger auf dem Weg des Leibes), Heiler (Schamane auf dem Weg der Heilung) und Schaden (alle anderen). Empfohlen sind 1 Tank, 1 Heiler und 3 Schaden – Pflicht ist das nicht.',
    k: 'rollen tank heiler schaden dps gruppe zusammenstellung'
  },

  // --- Karten & Reisen --------------------------------------------------------------------------------------
  {
    c: 'karten', p: 3, q: 'Welche Maps gibt es und für welche Stufe?',
    a: () => (typeof WORLD_MAPS !== 'undefined')
      ? '<ul>' + WORLD_MAPS.slice().sort((a, b) => a.minLevel - b.minLevel || a.id - b.id).map((m) => {
        const town = m.id === 1 ? 'Kazehana' : (ZONES.find((z) => z.map === m.id && z.safe) || { name: '' }).name;
        return `<li><b>Map ${m.id} · ${m.name}</b> – ${m.levels}${town ? ` (Stadt: ${town})` : ''}</li>`;
      }).join('') + '</ul>'
      : '',
    k: 'maps karten gebiete stufe welche map wohin level bereich zonen'
  },
  {
    c: 'karten', q: 'Wie komme ich auf eine andere Map?',
    a: 'Über das <b>Weltentor</b> in jeder Stadt und jedem Lager: kostenlos auf jede Map, deren Mindeststufe du hast.',
    k: 'andere map reisen weltentor portal teleport wechseln'
  },
  // seit 14.16: Stadtformen und Teleportsteine (daten/stadtformen.js, teleportsteine.js)
  {
    c: 'karten', q: 'Was sind Teleportsteine?',
    a: 'Ab dem Dunkelwald hat jede Stadt ihre eigene Form – Wurzelhof, Kluftwacht, Aschenhafen, Kanalstadt, Wolkenhorst, Stegdorf, Gratfeste, Basaltsechseck und das Oktogon von Lichtwacht, auf der Schattenseite Mondsichel, Palisadenstern, Dünenlinse, Kesselrand, Kreuzfeste und Fjordhafen – und jede Karte ihre eigene Gestalt: Lichtungswald, Schlucht mit Hochplateaus, Ascheinseln, Schlangenfluss mit Delta, Himmelsinseln, Moorlabyrinth, Grat und Klamm, Vulkankegel, Splitterfeld im Abgrund, Kraterseen, Brandschneisen, Dünenmeer, Kraterkessel, Terrassenhang und Fjordküste. Wo kein Weg hinführt, stehen <b>Teleportsteine</b>: zwei Steinpfosten mit leuchtendem Kristall. Bleib kurz darauf stehen oder tipp ihn an, dann stehst du sofort auf seinem Partnerstein – auch zu Pferd. Auf der großen Karte siehst du jeden Stein mit einer gestrichelten Linie zu seinem Partner. Im Ödland verbinden sie alle Ascheinseln, auf dem Frostgipfel die Himmelsinseln ohne Eisbrücke, im Totenmoor die versunkenen Inseln, im Kristallabgrund die äußeren Splitter, in Mondfall die Inseln der Kraterseen, in der Blutsteppe die Insel im Blutsee und in Nachtwacht den Kai im Hafen.',
    k: 'teleportstein teleportsteine stein steine teleport insel inseln stadt städte form steg brücke partnerstein moor totenmoor kristallabgrund lichtwacht mondfall blutsteppe nachtwacht hafen'
  },
  {
    c: 'karten', q: 'Was macht die Wegweiserin?',
    a: '<b>{n:teleport}</b> bringt dich gegen Gold an den Rand jedes Jagdgebiets. Der Preis ist die Mindeststufe des Gebiets × 25 Gold.',
    k: 'wegweiserin teleport reisen jagdgebiet schnell gold'
  },
  {
    c: 'karten', q: 'Wer ist wer in {stadt}?',
    a: () => {
      const roles = [['aeltester', 'Hauptquest'], ['haendler', 'Tränke'], ['waffen', 'Waffen'], ['ruestung', 'Rüstung'], ['bogenmacher', 'Bögen, Köcher, Pfeile'],
        ['schmied', 'Aufwerten'], ['lehrmeister', 'Fertigkeitsbücher, Zurücksetzen, Weg wechseln'], ['alchemist', 'Materialien'], ['teleport', 'Reisen in die Jagdgebiete'],
        ['lager', 'Lager'], ['jaegerin', 'Jagdaufträge'], ['stallmeister', 'Pferd'], ['post', 'Briefe'], ['auktion', 'Auktionshaus'], ['arena', 'Prüfungsarena'], ['pvp', 'Turnierarena']];
      return '<ul>' + roles.map(([id, what]) => `<li><b>${rgName(id)}</b> – ${what}</li>`).join('') + '</ul>Dazu das Weltentor zu den anderen Maps. Dieselben Leute stehen in jeder Stadt und jedem Lager.';
    },
    k: 'wer ist wer stadt vlotho leute npc haendler personen wo finde ich'
  },

  // --- Gruppe, Gilde & Handel -------------------------------------------------------------------------------
  {
    c: 'zusammen', p: 3, q: 'Wie spiele ich mit anderen zusammen?',
    a: () => `Über den Server-Knopf (Taste ${rgKey('net')}) gehst du in einen Kanal. Alle im selben Kanal spielen in derselben Welt, höchstens ${(typeof NET_MAX !== 'undefined') ? NET_MAX : 8} Spieler je Kanal. Mit „Freunde einladen“ schickst du einen Link direkt in deinen Kanal.`,
    k: 'zusammen mehrspieler multiplayer online server kanal freunde spielen'
  },
  {
    c: 'zusammen', q: 'Wie wechsle ich den Kanal?',
    a: () => `Über den Server-Knopf (Taste ${rgKey('net')}): Dort wählst du Server und Kanal oder „Allein spielen“. Wer einen leeren Kanal betritt, führt dessen Welt; geht er, übernimmt automatisch ein anderer – der Kanal bleibt offen.`,
    k: 'kanal wechseln server channel allein spielen online offline'
  },
  {
    c: 'zusammen', p: 3, q: 'Wie gründe ich eine Gruppe?',
    a: () => `Tipp einen Mitspieler an → „Gruppe“, oder im Fenster Freunde &amp; Gilde (Taste ${rgKey('social')}) den Reiter „Gruppe“. Bis zu ${(typeof PARTY !== 'undefined') ? PARTY.max : 8} Spieler; ` +
      'jedes Mitglied in der Nähe bekommt 10 % mehr Erfahrung je weiterem Mitglied in der Nähe. Die Verteilung ist gleich oder nach Stufe.',
    k: 'gruppe party einladen team zusammen erfahrung bonus'
  },
  // seit 14.72
  {
    c: 'zusammen', q: 'Können Licht und Schatten zusammen spielen?',
    a: 'Ja. Gruppe, Handel und Gruppenfinder gehen auch mit der anderen Seite, wenn ihr im selben Kanal seid. Unter Stufe 50 steht ihr auf verschiedenen Karten – ' +
      'die Gruppe zeigt das Mitglied dann mit „andere Karte“. Zusammen geht ihr in Dungeons, Instanzen und die Prüfungsarena (bis zu dritt). Nur Gilden bleiben bei der eigenen Seite.',
    k: 'licht schatten seite andere seite zusammen gruppe kanal handel arena dungeon nicht im kanal'
  },
  {
    c: 'zusammen', p: 2, q: 'Was ist der Gruppenfinder?',
    a: () => `Ab Stufe ${(typeof GF !== 'undefined') ? GF.level : 30} (Taste ${rgKey('gf')}): Wähle deine Rolle (Tank, Heiler oder Schaden), erstelle einen Eintrag für einen Dungeon oder Endboss oder tritt einem bei. ` +
      'Ist die Gruppe voll oder drückt der Anführer „Los“, fragt das Spiel alle, ob sie bereit sind, und schickt euch zum Eingang.',
    k: 'gruppenfinder lfg gruppe suchen finden dungeon rolle j'
  },
  {
    c: 'zusammen', p: 2, q: 'Wie gründe ich eine Gilde?',
    a: () => `Ab Stufe ${(typeof GUILD !== 'undefined') ? GUILD.level : 40} für ${(typeof GUILD !== 'undefined') ? rgFmt(GUILD.price) : '5.000'} Gold im Fenster Freunde &amp; Gilde (Taste ${rgKey('social')}). ` +
      `Du lädst Spieler aus dem Kanal ein, bis zu ${(typeof GUILD !== 'undefined') ? GUILD.maxMembers : 30} Mitglieder. Der Gildenname steht über euren Köpfen und ihr habt einen eigenen Gildenchat.`,
    k: 'gilde gruenden clan guild beitreten einladen'
  },
  {
    c: 'zusammen', p: 2, q: 'Wie füge ich Freunde hinzu?',
    a: 'Tipp einen Mitspieler an → „Freund“. Er bekommt eine Anfrage und nimmt an. Deine Freunde siehst du im Fenster Freunde &amp; Gilde (Taste {k:social}).',
    k: 'freunde freund hinzufuegen freundesliste anfrage'
  },
  {
    c: 'zusammen', p: 2, q: 'Wie handle ich mit anderen Spielern?',
    a: () => `Tipp einen Mitspieler an → „Handeln“. Beide legen bis zu ${(typeof TRADE_SLOTS !== 'undefined') ? TRADE_SLOTS : 8} Sachen und Gold hinein. Getauscht wird erst, wenn beide dasselbe Angebot bestätigt haben.`,
    k: 'handeln handel tauschen trade spieler gegenstaende gold mitspieler'
  },
  {
    c: 'zusammen', q: 'Wie funktioniert die Post?',
    a: () => `Bei <b>{n:post}</b> schreibst du Briefe an andere Charaktere – auch an Spieler, die gerade nicht online sind. Du kannst Gold und bis zu ${(typeof POST_MAX_WARE !== 'undefined') ? POST_MAX_WARE : 6} Sachen hineinlegen. Die Post gibt es nur mit Konto.`,
    k: 'post brief briefe schicken senden offline postmeisterin'
  },
  {
    c: 'zusammen', q: 'Wie funktioniert das Auktionshaus?',
    a: 'Bei <b>{n:auktion}</b> stellst du mit Konto Sachen zum Sofortkauf ein: Preis in Gold, Laufzeit 12, 24 oder 48 Stunden, dazu eine kleine Einstellgebühr. Andere kaufen, auch wenn du nicht spielst. ' +
      'Die Ware kommt per Post zum Käufer, das Gold per Post zu dir; Abgelaufenes schickt die Post zurück.',
    k: 'auktionshaus auktion kaufen verkaufen markt handel sofortkauf'
  },
  {
    c: 'zusammen', q: 'Wie melde oder blockiere ich jemanden?',
    a: 'Tipp den Spieler an (oder seinen Namen im Chat) → „Blockieren“ oder „Melden“. Von Blockierten verschwinden Nachrichten, Sprechblasen und Einladungen. Aufheben kannst du das über die Spielerkarte, den Chat oder Einstellungen → Konto.',
    k: 'melden blockieren beleidigung spieler ignorieren report stoeren belaestigen'
  },
  {
    c: 'zusammen', q: 'Welche Regeln gelten im Chat?',
    a: 'Die Verhaltensregeln: keine Beleidigungen, kein Betrug, kein Spam. Grobe Wörter ersetzt ein Filter durch ***. Alle Regeln stehen auf der Seite „Verhaltensregeln“ (Startbildschirm und Einstellungen → Konto).',
    k: 'regeln verhaltensregeln chat erlaubt verboten beleidigung filter'
  },

  // --- PvP-Arena (Turnierarena) -----------------------------------------------------------------------------
  {
    c: 'pvp', p: 3, q: 'Gibt es PvP? Was ist die Turnierarena?',
    a: () => `Ja, bei <b>{n:pvp}</b> (ab Stufe ${(typeof PVP !== 'undefined') ? PVP.minLevel : 10}). Online in einem Kanal kämpfst du gegen andere Spieler, sonst gegen Bots. Rangkampf 1 gegen 1, 2 gegen 2 und 3 gegen 3: Wer fällt, ist raus, das letzte Team gewinnt. ` +
      'Dazu die Turmschlacht 4 gegen 4 ohne Rang. Es gibt kein Gold und keine Beute, nur Rangpunkte – und wer fällt, verliert weder Erfahrung noch Gold.',
    k: 'pvp turnierarena arena rangkampf spieler gegen spieler 1v1 2v2 3v3 turniermeister'
  },
  {
    c: 'pvp', p: 2, q: 'Kann ich in der Turnierarena gegen Bots kämpfen?',
    a: () => {
      const B = typeof ABOT !== 'undefined' ? ABOT : { wait: 20, pause: 10 };
      const w = typeof PVP !== 'undefined' ? Math.floor(PVP.win / 2) : 25;
      const l = typeof PVP !== 'undefined' ? Math.floor(PVP.loss / 2) : 12;
      return `Ja. Beim <b>{n:pvp}</b> startet „Gegen Bots“ sofort einen Kampf in der gewählten Art (1 gegen 1, 2 gegen 2, 3 gegen 3 oder Turmschlacht), auch ohne Server. ` +
        `Wartest du in der Warteschlange ${B.wait} Sekunden, ohne dass genug Spieler kommen, füllen Bots automatisch auf – als Gegner und als Mitspieler. In einen Bot-Kampf kommen keine echten Spieler. ` +
        'Die Bots sehen aus wie Spieler (Klasse, Aussehen, Ausrüstung), haben deine Stufe und eine Ausrüstung wie deine, nutzen ihre Fertigkeiten und Tränke. Je höher dein Rang, desto stärker sind sie (Bronze etwas schwächer, Champion etwa gleich stark). ' +
        `Ranglisten-Kämpfe gegen Bots zählen <b>halb</b>: Sieg +${w}, Niederlage −${l} Rangpunkte, auch für die Saison; Siege zählen für Erfolge halb. Aufgeben und Verlassen zählen als Niederlage. ` +
        `Ein Sieg zählt nur nach einem echten Kampf (mindestens ${B.minFight || 12} Sekunden und selbst ordentlich Schaden gemacht). Zwischen zwei Bot-Kämpfen liegen ${B.pause} Sekunden.`;
    },
    k: 'bot bots computer ki gegner allein offline ohne server turnierarena pvp warten warteschlange auffüllen halbe punkte rangpunkte'
  },
  {
    c: 'pvp', q: 'Wie funktionieren die Rangpunkte?',
    a: () => (typeof PVP_TIERS !== 'undefined')
      ? `Sieg +${PVP.win}, Niederlage −${PVP.loss} (nie unter 0), gegen Bots die Hälfte. Stufen: ${PVP_TIERS.map((t) => `${t.name} ${rgFmt(t.min)}`).join(' · ')}. Ein Rang gilt für alle Rangkämpfe. Wer einen Rangkampf verlässt, verliert ihn.`
      : 'Sieg +50, Niederlage −25, gegen Bots die Hälfte.',
    k: 'rang rangpunkte bronze silber gold platin diamant champion punkte pvp'
  },
  {
    c: 'pvp', q: 'Was ist die Turmschlacht?',
    a: 'Blau gegen Rot, 4 gegen 4, zum Spaß ohne Rang. Wer fällt, steht nach ein paar Sekunden in der eigenen Basis wieder auf. Steht nur ein Team im Kreis um den Turm, lädt es ihn auf. ' +
      'Gewonnen hat, wer den Turm auf 100 % bringt oder zuerst 100 Kills holt; nach 15 Minuten, wer mehr Kills hat.',
    k: 'turmschlacht turm 4v4 blau rot basis kills'
  },
  {
    c: 'pvp', q: 'Wie viel Schaden macht man im PvP? Gibt es One-Shots?',
    a: () => {
      const P = typeof PVP_DMG !== 'undefined' ? PVP_DMG : { maxHit: 0.25, maxCrit: 0.35, windowMax: 0.45, window: 1.5, mulLow: 0.38, mulHigh: 0.3, mulFrom: 50, mulTo: 80, armorMax: 0.6, otherMax: 0.5, pad: 0.02, heal: 0.6, dodgeMul: 0.5 };
      return `Bei ähnlicher Stufe (weniger als 10 Stufen Abstand) nicht: Ein Treffer nimmt höchstens ${rgPct(P.maxHit)} des Lebens (kritisch ${rgPct(P.maxCrit)}), und in ${String(P.window).replace('.', ',')} Sekunden höchstens ${rgPct(P.windowMax)} – auch bei mehreren Gegnern. ` +
        `Der Schaden zwischen Spielern zählt weniger (bis Stufe ${P.mulFrom} zu ${rgPct(P.mulLow)}, auf Stufe ${P.mulTo} zu ${rgPct(P.mulHigh)}), Rüstung zählt doppelt (höchstens ${rgPct(P.armorMax)} weniger), ` +
        `dazu Schadensreduktion und <b>Abwehr gegen Menschen</b>, Magie, Nahkampf oder Fernkampf (zusammen höchstens ${rgPct(P.otherMax)}), und je Stufe hält man ${rgPct(P.pad)} mehr aus. ` +
        `Ausweichen und Blocken wirken im PvP halb und nur gegen Grundangriffe – Fertigkeiten treffen immer. Heilung und Lebensraub wirken zu ${rgPct(P.heal)}. Gute Werte gegen Spieler: Abwehr gegen Menschen und <b>Stark gegen Menschen</b>. ` +
        'Ein Duell dauert so bei gleicher Stufe meist 10 bis 20 Sekunden. Bei großem Stufenabstand bleibt es hart.';
    },
    k: 'pvp duell schaden one-shot oneshot einschlag ruestung abwehr menschen stark gegen menschen turnierarena rangkampf deckel heilung'
  },

  // --- Prüfungsarena ----------------------------------------------------------------------------------------
  {
    c: 'pruefung', p: 3, q: 'Was ist die Prüfungsarena?',
    a: () => `Bei <b>{n:arena}</b> (ab Stufe ${(typeof ARENA !== 'undefined') ? ARENA.minLevel : 5}) kämpfst du allein oder mit bis zu zwei Gruppenmitgliedern gegen Welle um Welle. Jede Welle ist stärker, ab Welle 4 kommen Elite-Monster, jede 5. Welle ein Wellenmeister. ` +
      `Für jede geschaffte Welle gibt es Gold – je höher deine Stufe, desto mehr –, ausgezahlt beim Verlassen. Die Monster kommen in großen Schüben, eine Welle ist meist in unter einer Minute geschafft; auf den Rängen jubeln die Zuschauer. ` +
      `Du hast ${(typeof ARENA !== 'undefined') ? ARENA.lives : 3} Leben – beim letzten Tod ist das gesammelte Gold weg.`,
    k: 'pruefungsarena arena herausforderung wellen allein gruppe gold arenameisterin'
  },
  {
    c: 'pruefung', q: 'Gibt es in der Prüfungsarena Beute?',
    a: 'Die Monster geben volle Erfahrung und etwas Gold (weniger als draußen), aber keine Gegenstände, Steine, Tränke oder Materialien. Dazu kommt das Wellengold, das mit deiner Stufe steigt – zusammen bringt die Arena je Stunde mehr Gold als Farmen draußen, auf Stufe 80 etwa anderthalbmal so viel wie auf den Karten der Stufe 80. ' +
      'Nach dem Lauf zeigt das Ergebnisfenster auch das Gold je Stunde.',
    k: 'arena beute erfahrung gold belohnung lohnt'
  },
  {
    c: 'pruefung', q: 'Kann ich mit meiner Gruppe in die Prüfungsarena?',
    // seit 14.72 (Gruppe bis zu dritt gibt es seit 14.40, die Antwort war noch „Nein“)
    a: 'Ja, zu dritt: Sprich als Gruppe mit der Arenameisterin und tippe „Mit Gruppe betreten“ (oder im Reiter „Gruppe“ „Arena mit der Gruppe betreten“). ' +
      'Bis zu zwei Mitglieder bekommen eine Einladung mit Countdown – egal, wo sie gerade sind, auch Licht und Schatten gemischt. Ihr kämpft in derselben Halle gegen dieselben Wellen; ' +
      'zu zweit kommen 1,5-mal so viele Monster, zu dritt doppelt so viele. Wellengold, Erfahrung und Gold bekommt jeder so viel wie allein, und jeder hat seine eigenen drei Leben.',
    k: 'arena gruppe zusammen allein freunde zu zweit zu dritt licht schatten pruefungsarena'
  },

  // --- Pferd ------------------------------------------------------------------------------------------------
  {
    c: 'pferd', p: 4, q: 'Wie bekomme ich ein Pferd?',
    a: () => {
      const S = (typeof STABLE_QUEST !== 'undefined') ? STABLE_QUEST : { level: 20, count: 120, minLevel: 15, time: 1200, lives: 3 };
      const H = (typeof HORSES !== 'undefined') ? HORSES[1] : { speed: 0.35, price: 100000 };
      return `Ab Stufe ${S.level} hat <b>{n:stallmeister}</b> (und jeder Stallmeister in den Lagern) eine Prüfung: ${S.count} Monster ab Stufe ${S.minLevel} in ${S.time / 60} Minuten. ` +
        `Bis zu ${S.lives}-mal darfst du dabei sterben. Danach kannst du bei ihm dein eigenes Reitpferd kaufen: ${rgFmt(H.price)} Gold, +${rgPct(H.speed)} Lauftempo.`;
    },
    k: 'pferd reiten reittier mount stallmeister pruefung bekommen'
  },
  {
    c: 'pferd', q: 'Was ist das Kriegsross?',
    a: () => {
      const W = (typeof HORSES !== 'undefined') ? HORSES[2] : { level: 40, price: 200000, speed: 0.65 };
      return `Ab Stufe ${W.level} verkauft der Stallmeister das Kriegsross für ${rgFmt(W.price)} Gold. Es gibt +${rgPct(W.speed)} Lauftempo statt +${(typeof HORSES !== 'undefined') ? rgPct(HORSES[1].speed) : '35 %'}.`;
    },
    k: 'kriegsross pferd schneller kaufen stallmeister'
  },
  {
    c: 'pferd', p: 3, q: 'Was ist der Drache (Glutschwinge)?',
    a: () => {
      const D = (typeof HORSES !== 'undefined' && HORSES[3]) ? HORSES[3] : { level: 60, price: 500000, speed: 1.1 };
      const W = (typeof HORSES !== 'undefined') ? HORSES[2] : { speed: 0.9 };
      return `Ab Stufe ${D.level} verkauft der Stallmeister die <b>Glutschwinge</b>, einen Drachen, für ${rgFmt(D.price)} Gold – ein Pferd brauchst du dafür schon. ` +
        `Sie gibt +${rgPct(D.speed)} Lauftempo (Kriegsross +${rgPct(W.speed)}) und schwebt knapp über dem Boden: Bäume, Felsen, Wasser, Lava und Abgründe überfliegt sie einfach.`;
    },
    k: 'drache drachen glutschwinge fliegen flug reittier kaufen stallmeister stufe 60 schneller dragon'
  },
  {
    c: 'pferd', q: 'Wo kann mein Drache fliegen?',
    a: 'Draußen in der Welt fast überall – nur Mauern und Palisaden, Häuser, Säulen und der Felsrand einer Karte halten ihn auf. ' +
      'In Dungeons, Instanzen, der Prüfungs- und der Turnierarena und im Duell fliegt er nicht: dort läuft er mit dir am Boden, so schnell wie ein Kriegsross, ' +
      'und hält sich an Wände, Säulen, Türen, Wasser und Lava wie jeder zu Fuß. Wer fliegend hineingeht, landet vorher. ' +
      'Steigst du über Wasser oder Bäumen ab, landest du an der nächsten freien Stelle. Mitten über Meer, Schlucht oder dichtem Wald ist kein Platz: Dort bleibst du im Sattel. ' +
      'Wer angreift oder eine Fertigkeit nutzt, steigt wie beim Pferd ab.',
    k: 'drache fliegen wasser baeume mauer dungeon instanz arena duell landen absteigen glutschwinge'
  },
  // seit 14.39: Flughöhe und Farbe
  {
    c: 'pferd', q: 'Wie fliege ich mit dem Drachen höher?',
    a: 'Solange dein Drache fliegt, steigst du mit der <b>Leertaste</b> ein Stück über die Bäume, ein zweiter Druck lässt ihn wieder sinken ' +
      '(statt anzugreifen; auch Bild↑/Bild↓). Am Handy erscheinen dafür im Flug zwei große Knöpfe „Steigen“ und „Sinken“ links neben den Fertigkeiten (in „HUD anpassen“ verschiebbar). Oben bist du genauso schnell und ' +
      'überfliegst nichts anderes als unten – Mauern und Häuser halten dich weiter auf. Absteigen, ein Angriff mit der Maus oder eine Fertigkeit, ' +
      'ein Teleport, der Tod und Dungeons, Instanzen, Arenen und Duelle bringen dich wieder nach unten.',
    k: 'drache hoch hoeher steigen sinken fliegen flughoehe leertaste bild hoch runter knopf pfeil handy glutschwinge dragon'
  },
  {
    c: 'pferd', q: 'Kann ich die Farbe meines Drachen ändern?',
    // seit 14.67: Farbe nur einmal wählbar
    a: 'Nein, nur einmal. Die Glutschwinge gibt es in Rot, Blau, Schwarz und Weiß. Die Farbe wählst du beim Kauf beim Stallmeister – ' +
      'nach einer Rückfrage ist sie endgültig. Wer seinen Drachen vor Version 14.67 gekauft hat, behält seine Farbe und darf sie beim ' +
      'Stallmeister noch genau einmal festlegen (bestätigen oder wechseln). Mitspieler sehen deinen Drachen in deiner Farbe.',
    k: 'drache farbe aendern blau rot schwarz weiss weiß stallmeister glutschwinge aussehen dragon'
  },
  {
    c: 'pferd', q: 'Wie steige ich auf mein Pferd?',
    a: 'Mit dem Pferdeknopf oder Taste {k:ride}. Wer angreift, steigt ab. Zu Fuß ist das Tempo mit Schuhen, Boni und Buffs auf +25 % begrenzt – das Pferdetempo kommt noch oben drauf.',
    k: 'aufsteigen absteigen reiten pferd taste r tempo'
  },
  {
    c: 'pferd', q: 'Meine Pferde-Prüfung ist abgelaufen.',
    a: 'Nach 20 Minuten ist die Prüfung vorbei. Sprich einfach wieder mit einem Stallmeister und starte sie neu. Abbrechen kannst du sie dort jederzeit.',
    k: 'pruefung abgelaufen zeit vorbei nochmal stallmeister'
  },

  // --- Konto & Cloud ----------------------------------------------------------------------------------------
  {
    c: 'konto', p: 3, q: 'Brauche ich ein Konto?',
    a: 'Nein, ohne Konto speichert dein Gerät. Mit Konto (Kontoname und Passwort, keine E-Mail nötig) liegen deine Charaktere sicher auf dem Server – du spielst auf Handy, PC oder Tablet weiter. Post und Auktionshaus gibt es nur mit Konto.',
    k: 'konto account registrieren anmelden cloud speichern geraet wechseln login'
  },
  {
    c: 'konto', p: 4, q: 'Wie viele Charaktere kann ich haben?',
    a: () => `Bis zu ${(typeof MAX_CHARS !== 'undefined') ? MAX_CHARS : 4} Charaktere. Wechseln geht über Einstellungen → „Figur und Spiel“ → „Charakter wechseln“.`,
    k: 'charaktere anzahl plaetze zweiter charakter neuer charakter wechseln'
  },
  {
    c: 'konto', q: 'Wird mein Spielstand gespeichert?',
    a: 'Ja, automatisch – zwischendurch, beim Aufstieg und beim Schließen. Mit Konto zusätzlich in der Cloud: Auf dem Startbildschirm steht dann „☁ im Konto gespeichert“.',
    k: 'speichern spielstand gespeichert verloren cloud sicherung'
  },
  {
    c: 'konto', p: 2, q: 'Wie kann ich euch Feedback geben oder einen Fehler melden?',
    a: () => 'Einstellungen → Konto → „Feedback senden“: Wähle Fehler, Wunsch oder Lob, gib auf Wunsch 1–5 Sterne und schreib uns ein paar Sätze. Das geht mit Konto; lesen kann es nur der Betreiber. ' +
      `Als Dankeschön gibt es einmal je Charakter ${(typeof feedbackDankText === 'function' && typeof game !== 'undefined' && game.player) ? feedbackDankText(game.player) : 'ein paar Tränke und eine Segensschriftrolle'}. ` +
      'Spieler, die sich danebenbenehmen, meldest du dagegen über ihren Namen im Chat oder ihre Spielerkarte.',
    k: 'feedback rueckmeldung fehler bug melden wunsch idee vorschlag lob kontakt schreiben entwickler support'
  },
  {
    c: 'konto', q: 'Wo kann ich Seelenstein bewerten?',
    a: () => ((typeof bewertenLink === 'function' && bewertenLink())
      ? `In der App: Einstellungen → Konto → „Bewerten“ öffnet Seelenstein ${bewertenStoreOrt()}. Danke, das hilft uns sehr!`
      : 'Bewerten geht in den Apps (App Store, Google Play, Microsoft Store): Einstellungen → Konto → „Bewerten“. Im Browser kannst du uns stattdessen Feedback schicken (Einstellungen → Konto → „Feedback senden“).'),
    k: 'bewerten bewertung sterne rezension review app store google play microsoft store'
  },
  {
    c: 'konto', q: 'Wie lösche ich mein Konto?',
    a: 'Einstellungen → Konto → „Konto löschen“ (oder die Seite „Konto löschen“ auf dem Startbildschirm). Du bestätigst mit Kontoname und Passwort, dann wird alles auf dem Server gelöscht – das lässt sich nicht rückgängig machen.',
    k: 'konto loeschen account delete entfernen daten'
  },

  // --- Einstellungen ----------------------------------------------------------------------------------------
  {
    c: 'einstellungen', p: 2, q: 'Was kann ich einstellen?',
    a: 'Zahnrad oben rechts[[ oder Taste {k:opts}| im Menü (☰)]]. Reiter: Grafik, Audio, Sprache, Steuerung, Tastenbelegung, Figur und Spiel und Konto. Alles gilt für dieses Gerät.',
    k: 'einstellungen optionen zahnrad settings menue'
  },
  {
    c: 'einstellungen', q: 'Das Spiel ruckelt oder der Akku ist schnell leer.',
    a: 'Unter Grafik: Qualität „Niedrig“ spart Akku (ohne Schatten und Gras), Bildrate „30 (Akku)“ hält das Handy kühler, und 2D statt 3D ist am sparsamsten. Ruckelt es, senkt das Spiel die Auflösung auch von selbst.',
    k: 'ruckelt lag langsam akku batterie fps grafik leistung warm'
  },
  {
    c: 'einstellungen', q: 'Kann ich zwischen 3D und 2D wechseln?',
    a: 'Ja: Einstellungen → Grafik → Ansicht 3D oder 2D. Das Spiel lädt dabei kurz neu, dein Spielstand bleibt.',
    k: '3d 2d ansicht wechseln grafik'
  },
  {
    c: 'einstellungen', q: 'Wie ändere ich die Kamera?',
    a: 'Einstellungen → Grafik → Kamera: Nah, Normal, Weit oder Schulterblick. Im Schulterblick drehst du die Kamera durch Ziehen.',
    k: 'kamera zoom weit nah schulterblick ansicht'
  },
  {
    c: 'einstellungen', q: 'Wie stelle ich die Sprache um?',
    a: () => `Einstellungen → Sprache oder der Globus oben rechts auf dem Startbildschirm. Zur Wahl: ${(typeof LANGS !== 'undefined') ? Object.values(LANGS).join(', ') : 'Deutsch und weitere'}.`,
    k: 'sprache language englisch english umstellen uebersetzung'
  },
  {
    c: 'einstellungen', q: 'Wie mache ich den Ton aus?',
    a: 'Einstellungen → Audio: Klänge, Musik und die Lautstärken. Beim Schmied gibt es zusätzlich „Ton an/aus“.',
    k: 'ton sound musik leise laut stumm audio'
  },
  {
    c: 'einstellungen', q: 'Kann ich Schadenszahlen, Namen oder das Wackeln ausschalten?',
    a: 'Ja, unter Einstellungen → Grafik: Bildschirmwackeln, Schadenszahlen, Namen der Bewohner und der eigene Lebensbalken lassen sich ein- und ausschalten.',
    k: 'schadenszahlen namen wackeln ausblenden ausschalten anzeige'
  },
  {
    c: 'einstellungen', q: 'Wie ändere ich mein Aussehen?',
    a: 'Im Charakterfenster mit „Aussehen ändern“ oder unter Einstellungen → „Figur und Spiel“. Frisur, Haar-, Haut- und Augenfarbe, Augenform und Gesichtszeichen; Mitspieler sehen dein Aussehen.',
    k: 'aussehen frisur haare gesicht aendern look'
  },
  // seit 15.49 (retten.js)
  {
    c: 'einstellungen', p: 1, q: 'Meine Figur steckt fest oder kommt nicht mehr ins Spiel – was tun?',
    a: () => `<b>Steckt sie im Spiel fest</b> (Wand, Wasser, außerhalb der Karte): Einstellungen → „Figur und Spiel“ → „Feststecken? In die Stadt zurück“. Nach ${typeof RETTEN !== 'undefined' ? RETTEN.count : 5} Sekunden bist du in der sicheren Stadt deiner Seite; Schaden bricht es ab, danach geht es erst in ${typeof RETTEN !== 'undefined' ? RETTEN.cd / 60000 : 10} Minuten wieder. In Instanz, Turm, Arena oder Dungeon geht der Fortschritt dort verloren, im Duell und in der Turnierarena geht es nicht.<br>` +
      '<b>Kommt sie gar nicht mehr hinein:</b> In der Charakterauswahl auf 🛟 (oben links an der Karte des Charakters) tippen und „Charakter retten“ bestätigen. Sie erscheint dann in der sicheren Stadt, beschädigte Daten werden repariert – Gegenstände, Gold und Stufen bleiben. Mit Konto wird die Rettung auch im Konto gespeichert. Scheitert das Betreten trotzdem, zeigt das Spiel eine Meldung mit kurzem Fehlertext – schick uns davon ein Bildschirmfoto.',
    k: 'feststecken stecken haengen haengt bug verbuggt kommt nicht rein retten rettung stadt zurueck wand wasser absturz abgestuerzt laden ladebild'
  },
  {
    c: 'einstellungen', q: 'Die Welt ist plötzlich weg oder das Spiel ist abgestürzt.',
    a: 'Auf Handys mit wenig Speicher kann das Gerät dem Spiel die 3D-Grafik wegnehmen. Das Spiel startet die Grafik dann selbst neu („Grafik wurde neu gestartet“ im Chat) und lädt notfalls neu – danach geht es direkt mit deinem Charakter weiter. Passiert das oft, hilft unter Einstellungen → Grafik eine niedrigere Qualität oder die 2D-Ansicht.',
    k: 'welt weg schwarz blau grau leer abgestuerzt absturz grafik speicher handy iphone neu laden'
  }
];

// Leitfaden „Erste Schritte“: Titel, kurzer Text und (wo es geht) eine Prüfung, ob der Schritt schon erledigt ist.
// done(p, q): p = Spieler, q = questState(); null = ohne Haken
const RATGEBER_SCHRITTE = [
  {
    t: 'Hauptquest annehmen',
    a: 'Sprich mit <b>{n:aeltester}</b> (goldenes „!“). Die Hauptquest führt dich durchs ganze Spiel, der goldene Pfeil zeigt den Weg.',
    done: (p, q) => !!(q && (q.main > 0 || q.accepted))
  },
  {
    t: 'Erste Monster jagen',
    a: 'Geh vor das Tor auf die Wiesen und halte [[{k:attack}|den Angriffsknopf]]. Jag Monster mit weißer oder gelber Stufe.',
    done: (p) => (p.kills || 0) > 0
  },
  {
    t: 'Statuspunkte verteilen',
    a: 'Jede Stufe gibt 2 Statuspunkte. Charakterfenster ({k:char}) öffnen und vor allem in deinen Hauptwert stecken.',
    done: (p) => p.level > 1 && !p.statPoints
  },
  {
    t: 'Fertigkeiten nutzen und steigern',
    a: 'Deine Fertigkeiten liegen [[auf {k:skill1} bis {k:skill5}|rund um den Angriffsknopf]]. Jede Stufe gibt einen Fertigkeitspunkt – im Charakterfenster verteilen.',
    done: (p) => p.level > 1 && !p.skillPoints
  },
  {
    t: 'Tränke und bessere Ausrüstung',
    a: 'Tränke gibt es bei {n:haendler}, ab Stufe 5 bessere Waffen bei {n:waffen} und Rüstung bei {n:ruestung}.',
    done: (p) => Object.values(p.equipment || {}).some((it) => it && it.tier >= 1)
  },
  {
    t: 'Beim Schmied aufwerten',
    a: '{n:schmied} macht deine Ausrüstung stärker (+1, +2 …). Vorsicht: Ein Fehlschlag kann sie zerbrechen, eine Segensschriftrolle schützt.',
    done: (p) => Object.values(p.equipment || {}).some((it) => it && it.plus > 0)
  },
  {
    t: 'Seelensteine brechen',
    a: 'Ab Stufe 5 stehen Seelensteine in den Jagdgebieten (farbige Quadrate auf der Karte). Sie rufen Monster, geben aber viel Beute.',
    done: (p) => (p.stones || 0) > 0
  },
  {
    t: 'Zusammen spielen',
    a: 'Über den Server-Knopf ({k:net}) in einen Kanal, dann Gruppe, Freunde und später Gilde. Und jeden Tag die Tagesbelohnung ({k:daily}) abholen!',
    done: () => !!(game.party && game.party.members && game.party.members.length > 1)
  }
];

// Häufige Fragen auf der Startseite des Fensters (Fragen aus RATGEBER_WISSEN, genau so geschrieben)
const RATGEBER_HAEUFIG = [
  'Was ist der Sinn des Spiels?',
  'Wie verteile ich Statuspunkte?',
  'Wie funktioniert der Schmied?',
  'Wie bekomme ich ein Pferd?',
  'Welche Maps gibt es und für welche Stufe?',
  'Gibt es PvP? Was ist die Turnierarena?'
];
