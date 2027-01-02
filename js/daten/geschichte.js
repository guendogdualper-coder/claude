// Geschichte der goldenen Reihe (seit 16.56, docs/geschichte.md): Nach jedem Hauptauftrag eine kurze Szene von ein,
// zwei Sätzen (geschichte.js zeigt sie, das Questfenster sammelt sie unter „Geschichte“). Die Aufträge bleiben so
// kurz wie vorher – nur zieht sich jetzt ein roter Faden durch alle Kapitel:
//   Morvar, der Steinrufer, einst Seelenhüter des Klosters von Kazehana und Baos Bruder, ruft die Seelensteine aus der
//   Erde. Jeder Stein trinkt Seelen und schickt sie hinab in den Kristallabgrund, wo Aelvyr schläft, der alles Licht
//   frisst. Morvar glaubt, ohne Seelen gäbe es keinen Schmerz mehr. Seine Spur: Federn aus grauem Glas – er wird
//   selbst zu Stein. Die Schattenseite nennt ihn den Glasraben und hält ihn zuerst für ein Werk des Sonnenbunds; im
//   Totenmoor, wo sich beide Seiten treffen, erfahren beide, dass er keinem Bund dient.
//
// Schlüssel: id des Auftrags (MAIN_QUESTS k…, Schattenseite s…). Wert: Zeilen [Sprecher, Text]. Sprecher '' ist der
// Älteste, bei dem der Auftrag endet (bei Reiseaufträgen der am Ziel). STORY_SCHATTEN ersetzt Szenen der gemeinsamen
// Kapitel für die Schattenseite.
const STORY = {
  // Kapitel 1 · Kazehana (Bao)
  k1_1: [['', 'Die Hunde sind nicht wild geworden – sie sind geflohen. Etwas in den Wiesen macht ihnen mehr Angst als du.']],
  k1_2: [['', 'Die Füchse auch. Alle Tiere laufen in dieselbe Richtung: weg vom Hügel im Süden, wo gestern die Erde gebebt hat.']],
  k1_3: [['', 'Das lag im Krater? Zeig her … eine Feder. Aus grauem Glas.'], ['', 'Solche Federn habe ich zuletzt vor zwanzig Jahren gesehen. Behalte sie – und sprich mit niemandem darüber.']],
  k1_4: [['', 'Die Wölfe hatten Glassplitter im Fell. Wer auch immer die Steine ruft, war vor ihnen in den Wiesen.']],
  k1_5: [['', 'Ein Hirte hat nachts einen Mann gesehen, grau wie Asche. Er stand auf dem Hügel und sang, und die Hirsche rannten vor seinem Lied.']],
  k1_6: [['', 'Der letzte Alpha trug ein Halsband aus Glas. Jemand hat das Rudel gezähmt – und auf uns gehetzt.']],
  k1_7: [['', 'Die Bauern danken dir. Und sie flüstern einen Namen, den ich lange nicht gehört habe: der Steinrufer.']],
  k1_8: [['Stimme', 'Jeder Stein, den du zerbrichst, ruft zwei neue. Geh nach Hause, Kind.'], ['', 'Du hast die Stimme auch gehört? Dann ist er zurück. Morvar, der Steinrufer – einst Seelenhüter unseres Klosters.']],
  k1_9: [['', 'Bao schickt dich mit einer Glasfeder? Dann ist es wahr. Seit Wochen finden meine Späher solche Federn an den Waldwegen.']],
  // Kapitel 2 · Dunkelwald (Hagen)
  k2_1: [['', 'Die Banditen zahlen mit Seelensplittern statt mit Gold. Wer gibt Räubern so etwas?']],
  k2_2: [['', 'Die Dornen der Keiler sind aus demselben grauen Glas wie deine Feder. Jemand vergiftet den Wald.']],
  k2_3: [['', 'Ein Schütze hat geredet: Sie bewachen Träger, die Kisten durch den Wald schleppen, schwer wie Steine.']],
  k2_4: [['', 'In den Netzen hing einer der Träger. Seine Kiste war leer – bis auf rote Erde aus der Rostschlucht.']],
  k2_5: [['', 'Die Steine standen genau an den Wegen der Träger. Er pflanzt sie, wie ein Bauer seine Saat.']],
  k2_6: [['', 'Meine Späher kehren heim, dank dir. Einer schwört, er habe einen Mann ohne Schatten gesehen.']],
  k2_7: [['Banditenfürst', 'Ein grauer Mann zahlte mir, die Wege frei zu halten. Er sagte, bald brauche niemand mehr Gold …'], ['', 'Dann hat Morvar ein Ziel. Und es liegt nicht im Wald.']],
  k2_8: [['', 'Die Bären flohen aus dem Osten, wo die Träger herkamen. Alle Spuren führen in die Rostschlucht.']],
  k2_9: [['', 'Als der Stein zerbrach, flog ein Schwarm Glasfedern nach Süden. Jetzt weiß er, dass du ihn jagst.']],
  k2_10: [['', 'Hagen schickt dich? Dann weißt du schon von dem grauen Mann. Die Orks nennen ihn den Propheten.']],
  // Kapitel 3 · Rostschlucht (Thrak)
  k3_1: [['', 'Die Orks kämpfen nicht für Beute. Sie rufen „Für den Propheten!“ – und lachen, wenn sie fallen.']],
  k3_2: [['', 'Die Hyänen tragen Halsbänder aus Glas wie die Wölfe von Kazehana. Seine Handschrift.']],
  k3_3: [['', 'Die Schamanen hatten eine Karte. Darauf jeder Ort, an dem ein Stein aus der Erde brach – noch bevor es geschah.']],
  k3_4: [['', 'Die schwarzen Steine waren Geschenke des Propheten. Die Orks beteten sie an, und die Steine tranken ihre Seelen.']],
  k3_5: [['', 'In den Spalten lag ein Lager: Asche, Glassplitter, ein erloschenes Feuer. Er war hier, vor wenigen Tagen.']],
  k3_6: [['', 'Ein Hauptmann trug eine Karte mit einem roten Ring um das Ödland. Dort, schrieb er, öffnet der Prophet die Tore.']],
  k3_7: [['Morvar', 'Du bist hartnäckig. Gut. Hartnäckige Seelen leuchten am hellsten im Abgrund.']],
  k3_8: [['', 'Thrak schickt dich mit der Karte der Orks? Dann sieh selbst: Die Risse öffnen sich genau dort, wo der rote Ring ist.']],
  // Kapitel 4 · Ödland (Idris)
  k4_1: [['', 'Die Oger graben. Nicht nach Gold – nach den Rissen. Sie arbeiten für jemanden.']],
  k4_2: [['', 'Mit den Wargen lief ein Bote, eine Glasfeder am Gürtel. Er ist in einen Riss gesprungen.']],
  k4_3: [['', 'Die Dämonen kamen nicht von selbst. Jeder Riss beginnt an einem Seelenstein.']],
  k4_4: [['', 'Unter dem Stein lag eine Tafel: „Morvar, Seelenhüter von Kazehana. Was in den Steinen schläft, soll frei sein.“']],
  k4_5: [['', 'Hinter den Höllenhunden stand ein Altar voller Glasfedern. Und eine Botschaft für dich: „Folge mir nach Süden, wenn du die Wahrheit willst.“']],
  k4_6: [['', 'Idris schickt dich? Sahra braucht dich. Und du suchst den grauen Mann? Beim Wind – er war hier, bei den Nagas.']],
  // Kapitel 5 · Schlangental (Hakim)
  k5_1: [['', 'Die Kobras lauern an den Wasserstellen, weil die Nagas sie dorthin treiben. Und die Nagas handeln mit ihm.']],
  k5_2: [['', 'Eine Karawane ist frei! Der Händler erzählt, ein grauer Mann kaufte jeden Spiegel, den er hatte. Wozu braucht er Spiegel?']],
  k5_3: [['', 'Im Stein der Schatten hast du dich selbst gesehen – nur grau, wie aus Glas. Ist es das, was er aus uns machen will?']],
  k5_4: [['', 'Die Holzfäller sind zurück. Einer fand einen Brief der Nagas: „Der Nordwind wird den Alten im Eis wecken.“']],
  k5_5: [['', 'Die Panther jagten für Morvar. Wenn er den Alten im Eis wecken will, ist der Frostgipfel in Gefahr.']],
  k5_6: [['', 'Hakim schickt dich? Zu spät, Freund. Vor drei Nächten kam ein Lied vom Gipfel, und das Eis hat geantwortet.']],
  // Kapitel 6 · Frostgipfel (Olaf)
  k6_1: [['', 'Die Eiswölfe heulen im Takt eines Liedes, das keiner von uns singt.']],
  k6_2: [['', 'Die Yetis fliehen vom Gipfel. Was dort oben singt, ist schlimmer als sie.']],
  k6_3: [['', 'In den Steinen war eine Stimme gefangen. Sie bat um Hilfe – dann zerbrach der Stein, und sie war frei.']],
  k6_4: [['', 'Die Seelen in den Steinen sind die Seelen der Gefallenen. Morvar sammelt sie. Aber wofür?']],
  k6_5: [['', 'Die Frostgeister waren Seelen, die halb aus den Steinen entkommen sind. Du hast ihnen Frieden gegeben.']],
  k6_6: [['', 'Das Lied ist verstummt. Am Stein lag eine Glasfeder – noch warm, als hätte sie gerade jemand verloren.']],
  k6_7: [['Eiskönig', 'Er sang mich wach … und versprach mir Seelen. Sie gehen alle hinab … in den Schlund … zu dem, der alles frisst …']],
  k6_8: [['', 'Olaf schickt dich? Hier erheben sich die Toten, und sie wandern alle in eine Richtung – zu den Steinen.']],
  // Kapitel 7 · Totenmoor (Oswin, beide Seiten)
  k7_1: [['', 'Die Toten folgen dem Ruf der Steine. Ihre Seelen werden herausgezogen, und die Körper laufen leer hinterher.']],
  k7_2: [['', 'Licht und Schatten kämpfen hier gegeneinander – und beide finden dieselben Glasfedern. Er spielt die Bünde gegeneinander aus.']],
  k7_3: [['Sumpfhexe', 'Der Steinrufer dient keinem Bund. Er dient dem Wyrm, der unter der Welt schläft.']],
  k7_4: [['', 'Zwei Steine weniger. Ich habe Boten zu beiden Bünden geschickt: Der Feind ist nicht die andere Seite.']],
  k7_5: [['', 'Die Ghule fraßen nur, was die Hexen weckten. Jetzt ist das Moor still. Hör nur.']],
  k7_6: [['', 'Oswin schickt dich? Die Berge beben, und am Himmel kreisen Harpyien mit Federn aus Glas.']],
  // Kapitel 8 · Donnerklamm (Gunhild)
  k8_1: [['', 'Die Trolle kämpfen mit Messern aus Glas. Geschenke eines grauen Wanderers, sagen die Gefangenen.']],
  k8_2: [['', 'Die Harpyien sind seine Boten. In ihren Krallen hingen Nachrichten – alle an denselben Ort: den Feuerberg.']],
  k8_3: [['', 'Die Minotauren rannten gegen unsere Tore, weil hinter uns der Weg zum Feuerberg liegt. Sie sollten uns aufhalten.']],
  k8_4: [['', 'Der Stein schrie, als er brach. Tausend Stimmen. Morvar hat nicht nur Tiere geopfert.']],
  k8_5: [['', 'Die Titanen hatten Seelensteine statt Herzen. Er baut sich ein Heer.']],
  k8_6: [['', 'Gunhild schickt dich? Dann komm schnell. Unter dem Berg pocht etwas – wie ein riesiges Herz aus Stein.']],
  // Kapitel 9 · Feuerberg (Ember)
  k9_1: [['', 'Die Golems trugen glühende Splitter – Bruchstücke eines einzigen, gewaltigen Steins tief im Berg.']],
  k9_2: [['', 'Wo die Glutkatzen liefen, blieb eine Spur aus Glas. Sie führt zum Krater.']],
  k9_3: [['', 'Zwei Steine weniger, und das Pochen im Berg wird leiser. Wir sind nah dran.']],
  k9_4: [['Morvar', 'Du kommst zu spät, Held. Der Stein des Untergangs ist nur ein Tor. Was dahinter liegt, kannst du nicht zerbrechen.']],
  k9_5: [['', 'Die Drachen haben den Krater bewacht. Jetzt ist der Weg frei zum letzten Stein.']],
  k9_6: [['', 'Als der Stein zerbrach, hast du es auch gesehen, oder? Ein Abgrund aus Kristall, und ganz unten etwas, das atmet.'], ['', 'Und davor stand er: Morvar, halb Mensch, halb Glas. Geh heim zu Bao – er muss es erfahren.']],
  k9_7: [['', 'Du bist zurück … und du hast ihn gesehen. Ich muss dir etwas gestehen: Morvar ist mein Bruder.'], ['', 'Er glaubte, ohne Seelen gäbe es keinen Schmerz. Ich hoffte, er sei tot. Ruh dich aus – du hast die Welt schon einmal gerettet.']],
  // Zwischenspiel und Kapitel 10 · Titanenkamm (Gunhild)
  k10_1: [['', 'Gut, dass du da bist. Die Riesen sind zurück – und sie haben einen König, der aus Seelensteinen neue Krieger schlägt.']],
  k11_1: [['', 'Ohne ihre Späher sind die Riesen blind. Auf dem letzten Gargoyle saß eine Glasfeder, als wollte sie uns beobachten.']],
  k11_2: [['', 'Die Riesen tragen Seelensteine in der Brust. Dieselben, die Morvar in der Rostschlucht verteilt hat.']],
  k11_3: [['', 'Die Steine im Fels waren fast leer. Als hätte jemand den größten Teil ihrer Kraft schon abgeschöpft.']],
  k11_4: [['Titanenkönig Kroth', 'Der Glasmann gab mir Steine, und ich gab ihm Seelen. Nimm meinen Hammer … und zerschlag ihn damit.']],
  k11_5: [['', 'Die Klamm ist still. Aber Kroth sprach von einem Handel. Wohin hat Morvar all die Seelen gebracht?']],
  k11_6: [['', 'Gunhild schickt dich? Dann hör zu: Morvar war hier. Er hat den Urdrachen geweckt – mit den Seelen, die Kroth ihm verkauft hat.']],
  // Kapitel 11 · Drachenhort (Ember)
  k12_1: [['', 'Die Brut wird kühner, weil der Urdrache sie mit fremden Seelen füttert. Und Morvar füttert ihn.']],
  k12_2: [['', 'Die Steine am Berg sind leer. Ihre Seelen sind schon unterwegs – hinab, nach Süden.']],
  k12_3: [['', 'Hinter den Dämonen führen Fußspuren aus Glas in den Hort. Er ist vor dir hineingegangen.']],
  k12_4: [['Vharak', 'Der Rufer … hat mich nur geweckt, um mich zu leeren. Er ist im Abgrund … er weckt Aelvyr. Geh bis ans Ende, Kleiner.']],
  k12_5: [['', 'Ember schickt dich? Dann weißt du, wen du suchst. Morvar ist hier unten. Seit Wochen sinkt Licht zu ihm hinab – das Licht der Seelen.']],
  // Kapitel 12 · Kristallabgrund (Aurelia)
  k13_1: [['', 'Die Golems sind aus demselben Kristall, zu dem Morvar wird. Er verwandelt sich selbst in einen Seelenstein.']],
  k13_2: [['', 'In den Glasnetzen hingen Federn. Er verliert sie, wie ein Baum im Herbst seine Blätter.']],
  k13_3: [['', 'Die Steine der Leere schickten das Licht nicht in den Schlund, sondern zu ihm. Er behält einen Teil für sich.']],
  k13_4: [['', 'Die Pirscher waren einst Späher der Lichtwacht. Morvar nahm ihnen die Seelen und ließ die Schatten übrig.']],
  k13_5: [['Abgrundgeist', 'Er hat uns versprochen, dass es nicht wehtut … es tut weh … es tut so weh …']],
  k13_6: [['Vaelith', 'Ich habe in meinen Spiegeln sein Ende gesehen. Und deins. Wer zuletzt steht, war nie gewiss …']],
  k13_7: [['', 'Die Ritter sind erlöst. Ihr Hauptmann flüsterte Morvars Ziel: den Stein des Abgrunds – das Siegel über Aelvyr.']],
  k13_8: [['', 'Der Weg zum Schlund ist frei. Was jetzt kommt, kann dir niemand abnehmen.']],
  k13_9: [['Morvar', 'Sag Bao … ich wollte nur, dass es aufhört wehzutun.'], ['', 'Morvar ist zu Glas zerfallen. Doch mit dem Siegel ist auch Aelvyrs Kette gebrochen – der Wyrm erwacht.']],
  k13_10: [['', 'Aelvyr ist gefallen. Aus dem Schlund steigen tausend Lichter – die Seelen kehren heim.'], ['', 'Die Steine schweigen. Bao wird es kaum glauben: Sein Bruder ist frei, und die Welt mit ihm. Dank dir, Held.']],

  // --- Schattenseite, Kapitel 1–6 -------------------------------------------------------------------------------------
  // Kapitel 1 · Mondfall (Selenor)
  s1_1: [['', 'Die Hunde kamen nicht aus dem Brand. Sie flohen vor etwas, das im Nebel singt.']],
  s1_2: [['', 'Die Fischer schwören, sie sahen nachts einen grauen Mann über den See gehen – ohne nass zu werden.']],
  s1_3: [['', 'Das lag im Moos neben dem Stein? Eine Feder aus grauem Glas …'], ['', 'Die Alten nennen ihn den Glasraben. Ich hielt ihn für ein Märchen, das der Sonnenbund erzählt, um uns Angst zu machen.']],
  s1_4: [['', 'Im Fell der Wölfe steckten Glassplitter. Er war vor ihnen im Nebel.']],
  s1_5: [['', 'Die Hirsche rannten vor einem Lied. Wer singt in Mondfall Lieder, die Tiere in den Wahnsinn treiben?']],
  s1_6: [['', 'Ein Leitwolf trug ein Halsband aus Glas. Jemand hat die Rudel auf uns gehetzt. Der Sonnenbund?']],
  s1_7: [['', 'Die Heiler haben ihr Kraut. Und die Sterne sagen: Der Glasrabe ist kein Märchen.']],
  s1_8: [['Stimme', 'Jeder Stein, den du zerbrichst, ruft zwei neue. Geh nach Hause, Kind der Nacht.'], ['', 'Du hast ihn gehört? Dann ist der Glasrabe wirklich hier – und sein Weg führt in den Aschewald.']],
  s1_9: [['', 'Selenor schickt dich mit einer Glasfeder? Dann bist du ihm auch begegnet. Im Aschewald liegen solche Federn in jeder Brandstelle.']],
  // Kapitel 2 · Aschewald (Ascan)
  s2_1: [['', 'Die Räuber zahlen mit Seelensplittern. So etwas haben Räuber nicht – jemand gibt es ihnen.']],
  s2_2: [['', 'Die Glut in ihren Borsten ist kein Feuer. Es sind Splitter aus demselben grauen Glas.']],
  s2_3: [['', 'Ein Schütze hat geredet: Sie bewachen Träger mit schweren Kisten, die aus der Knochenwüste kommen.']],
  s2_4: [['', 'In einem Netz hing ein Träger. In seiner Kiste: Knochen und Sand. Er bringt die Toten dorthin, wo er sie braucht.']],
  s2_5: [['', 'Die Steine standen genau an den Pfaden der Träger. Er setzt sie, wie ein Köhler seine Meiler.']],
  s2_6: [['', 'Die Köhler kehren heim. Einer schwört, der Glasrabe habe keinen Schatten geworfen.']],
  s2_7: [['Banditenfürst', 'Der Glasmann zahlte mir, die Wege frei zu halten. Er sagte, bald brauche niemand mehr eine Krone …'], ['', 'Das ist kein Werk des Sonnenbunds. Das ist etwas Älteres.']],
  s2_8: [['', 'Die Bären flohen vor den Trägern aus dem Süden. Alle Spuren führen in die Knochenwüste.']],
  s2_9: [['', 'Als der Stein zerbrach, flog ein Schwarm Glasfedern davon. Jetzt weiß er, dass du ihn jagst.']],
  s2_10: [['', 'Ascan schickt dich? Dann weißt du vom Glasraben. Die Beinbrecher nennen ihn den Propheten.']],
  // Kapitel 3 · Knochenwüste (Ossian)
  s3_1: [['', 'Die Beinbrecher fürchten nichts. Sie rufen „Für den Propheten!“ und zerfallen lachend zu Staub.']],
  s3_2: [['', 'Die Hyänen tragen Halsbänder aus Glas wie die Wölfe von Mondfall. Seine Handschrift.']],
  s3_3: [['', 'Die Ruferinnen hatten eine Karte. Darauf jeder Ort, an dem ein Stein aus dem Sand brechen würde.']],
  s3_4: [['', 'Die schwarzen Steine waren seine Geschenke. Sie tranken die Seelen derer, die sie anbeteten.']],
  s3_5: [['', 'In einer Senke lag sein Lager: Asche, Glas, ein erloschenes Feuer. Er war hier, vor wenigen Tagen.']],
  s3_6: [['', 'Ein Hauptmann trug eine Karte mit einem roten Ring um die Blutsteppe. Dort öffnet er die Tümpel.']],
  s3_7: [['Glasrabe', 'Du bist hartnäckig. Gut. Hartnäckige Seelen leuchten am hellsten im Abgrund.']],
  s3_8: [['', 'Ossian schickt dich mit der Karte? Dann sieh selbst: Die Tümpel kochen genau dort, wo der rote Ring ist.']],
  // Kapitel 4 · Blutsteppe (Ruthgar)
  s4_1: [['', 'Die Oger graben nach den Quellen der Tümpel. Sie arbeiten für jemanden.']],
  s4_2: [['', 'Mit den Wargen lief ein Bote, eine Glasfeder am Gürtel. Er verschwand in einem Tümpel.']],
  s4_3: [['', 'Jeder Tümpel beginnt an einem Seelenstein. Die Dämonen sind nur, was aus ihnen kriecht.']],
  s4_4: [['', 'Unter dem Stein lag eine Tafel: „Morvar, Seelenhüter. Was in den Steinen schläft, soll frei sein.“ Der Glasrabe hat einen Namen.']],
  s4_5: [['', 'Bei den Quellen stand ein Altar voller Glasfedern. Und eine Botschaft für dich: „Folge mir zu den Klippen, wenn du die Wahrheit willst.“']],
  s4_6: [['', 'Ruthgar schickt dich? Morvar war hier. Er hat mit den Moornagas gehandelt – Spiegel gegen Seelen.']],
  // Kapitel 5 · Schattenklippen (Ysra)
  s5_1: [['', 'Die Kobras sind überall, weil die Nagas sie treiben. Und die Nagas handeln mit ihm.']],
  s5_2: [['', 'Die Pfade sind frei. Ein Händler erzählt: Ein grauer Mann kaufte jeden Spiegel, den er hatte.']],
  s5_3: [['', 'Im Stein der Schatten hast du dich selbst gesehen, grau wie Glas. Ist es das, was er aus uns machen will?']],
  s5_4: [['', 'Die Torfstecher sind zurück. Einer fand einen Brief der Nagas: „Die lange Nacht wird den Alten im Eis wecken.“']],
  s5_5: [['', 'Die Panther jagten für Morvar. Wenn er den Alten im Eis wecken will, ist Eisnacht in Gefahr.']],
  s5_6: [['', 'Ysra schickt dich? Zu spät. Vor drei Nächten kam ein Lied von den Hängen, und das Eis hat geantwortet.']],
  // Kapitel 6 · Nachtfrost (Edda)
  s6_1: [['', 'Die Eiswölfe heulen im Takt eines Liedes, das keiner von uns singt.']],
  s6_2: [['', 'Die Yetis fliehen von den Hängen. Was dort oben singt, ist schlimmer als sie.']],
  s6_3: [['', 'In den Steinen war eine Stimme gefangen. Sie bat um Hilfe – dann zerbrach der Stein, und sie war frei.']],
  s6_4: [['', 'Die Seelen in den Steinen sind die Seelen der Gefallenen. Morvar sammelt sie. Aber wofür?']],
  s6_5: [['', 'Die Gespenster waren Seelen, die halb aus den Steinen entkommen sind. Du hast ihnen Frieden gegeben.']],
  s6_6: [['', 'Das Lied ist verstummt. Am Stein lag eine Glasfeder – noch warm, als hätte sie gerade jemand verloren.']],
  s6_7: [['Eiskönig', 'Er sang mich wach … und versprach mir Seelen. Sie gehen alle hinab … in den Schlund … zu dem, der alles frisst …']],
  s6_8: [['', 'Edda schickt dich? Hier im Moor treffen sich Licht und Schatten – und beide jagen denselben Mann, ohne es zu wissen.']]
};
// Gemeinsame Kapitel: Szenen, die auf der Schattenseite anders lauten (Selenor statt Bao)
const STORY_SCHATTEN = {
  k9_6: [['', 'Als der Stein zerbrach, hast du es auch gesehen, oder? Ein Abgrund aus Kristall, und ganz unten etwas, das atmet.'], ['', 'Und davor stand er: Morvar, halb Mensch, halb Glas. Geh heim zu Selenor – er muss es erfahren.']],
  k9_7: [['', 'Du bist zurück … und du hast ihn gesehen. Bevor die Welt sich teilte, war Morvar mein Lehrer – und der Bruder von Bao aus Kazehana.'], ['', 'Er glaubte, ohne Seelen gäbe es keinen Schmerz. Ruh dich aus, Held der Nacht – du hast die Welt schon einmal gerettet.']],
  k13_10: [['', 'Aelvyr ist gefallen. Aus dem Schlund steigen tausend Lichter – die Seelen kehren heim.'], ['', 'Die Steine schweigen. Licht und Schatten werden davon erzählen, und Bao wird um seinen Bruder weinen. Dank dir, Held der Nacht.']]
};
