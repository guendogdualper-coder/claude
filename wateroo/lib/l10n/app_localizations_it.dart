// ignore: unused_import
import 'package:intl/intl.dart' as intl;

import 'app_localizations.dart';

// ignore_for_file: type=lint

/// The translations for Italian (`it`).
class AppLocalizationsIt extends AppLocalizations {
  AppLocalizationsIt([String locale = 'it']) : super(locale);

  @override
  String get tabToday => 'Oggi';

  @override
  String get tabReminders => 'Promemoria';

  @override
  String get tabRewards => 'Premi';

  @override
  String get greetingMorning => 'Buongiorno';

  @override
  String get greetingAfternoon => 'Buon pomeriggio';

  @override
  String get greetingEvening => 'Buonasera';

  @override
  String get greetingNight => 'Ancora in piedi';

  @override
  String greetingWithName(String greeting, String name) {
    return '$greeting, $name';
  }

  @override
  String get todayTitle => 'Oggi';

  @override
  String levelChip(int level) {
    return 'Livello $level';
  }

  @override
  String streakChip(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Serie di $count giorni',
      one: 'Serie di 1 giorno',
      zero: 'Inizia una serie oggi',
    );
    return '$_temp0';
  }

  @override
  String get remindersOffChip => 'Promemoria spenti';

  @override
  String get noRemindersPlanned => 'Nessun promemoria previsto';

  @override
  String get doneForToday => 'Fatto per oggi';

  @override
  String nextReminder(String time) {
    return 'Prossimo promemoria: $time';
  }

  @override
  String ofGoal(String goal, int percent) {
    return 'di $goal ml · $percent%';
  }

  @override
  String get editGoal => 'Modifica obiettivo';

  @override
  String get glassFullGreatJob => 'Bicchiere pieno! Ottimo lavoro.';

  @override
  String get addDrink => 'Aggiungi bevanda';

  @override
  String get undoLast => 'Annulla l’ultimo';

  @override
  String drinkLogged(String ml, int xp) {
    return '+$ml ml · +$xp XP';
  }

  @override
  String get undo => 'Annulla';

  @override
  String glassSemantics(int percent) {
    return 'Bicchiere pieno al $percent%';
  }

  @override
  String get celebrateGlassFull => 'Bicchiere pieno!';

  @override
  String celebrateGlassFullSub(int xp) {
    return 'Obiettivo del giorno raggiunto · bonus di +$xp XP';
  }

  @override
  String get celebrateLevelUp => 'Nuovo livello!';

  @override
  String celebrateLevelUpSub(int level, String title) {
    return 'Livello $level · $title';
  }

  @override
  String get celebrateNewBadge => 'Nuovo badge';

  @override
  String get keepGoing => 'Continua così';

  @override
  String noteTitle(int number) {
    return 'Bigliettino #$number';
  }

  @override
  String get dailyGoal => 'Obiettivo giornaliero';

  @override
  String get mlPerDay => 'ml al giorno';

  @override
  String get save => 'Salva';

  @override
  String get cancel => 'Annulla';

  @override
  String get decreaseGoal => 'Diminuisci di 250 ml';

  @override
  String get increaseGoal => 'Aumenta di 250 ml';

  @override
  String get remindersTitle => 'Promemoria';

  @override
  String get remindMeToDrink => 'Ricordami di bere';

  @override
  String remindersPerDay(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Circa $count promemoria al giorno',
      one: 'Circa 1 promemoria al giorno',
    );
    return '$_temp0';
  }

  @override
  String get remindersAreOff => 'I promemoria sono disattivati';

  @override
  String get howOften => 'Ogni quanto';

  @override
  String get everyHour => 'Ogni ora';

  @override
  String get customInterval => 'Su misura';

  @override
  String get everyMinutesLabel => 'Ogni … minuti';

  @override
  String minutesShort(int count) {
    return '$count min';
  }

  @override
  String get activeHours => 'Fascia oraria';

  @override
  String get fromLabel => 'Dalle';

  @override
  String get untilLabel => 'Alle';

  @override
  String get startEarlier => 'Inizia prima';

  @override
  String get startLater => 'Inizia dopo';

  @override
  String get endEarlier => 'Finisci prima';

  @override
  String get endLater => 'Finisci dopo';

  @override
  String get pauseWhenFull => 'Pausa a bicchiere pieno';

  @override
  String get pauseWhenFullSub =>
      'Niente più promemoria quando raggiungi l’obiettivo';

  @override
  String get notificationsBlocked =>
      'Le notifiche di Wateroo sono disattivate. Puoi attivarle nelle impostazioni del telefono.';

  @override
  String get rewardsTitle => 'Premi';

  @override
  String levelLabel(int level) {
    return 'LIVELLO $level';
  }

  @override
  String xpProgress(int current, int total, int remaining, String next) {
    return '$current / $total XP · ancora $remaining XP per $next';
  }

  @override
  String get xpToNextLevel => 'XP al prossimo livello';

  @override
  String streakTitle(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Serie di $count giorni',
      one: 'Serie di 1 giorno',
      zero: 'Ancora nessuna serie',
    );
    return '$_temp0';
  }

  @override
  String bestStreak(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Record: $count giorni',
      one: 'Record: 1 giorno',
    );
    return '$_temp0';
  }

  @override
  String get todayShort => 'Oggi';

  @override
  String dayGoalReached(String day) {
    return '$day: obiettivo raggiunto';
  }

  @override
  String dayGoalNotReached(String day) {
    return '$day: obiettivo non raggiunto';
  }

  @override
  String badgesCount(int count, int total) {
    return 'Badge · $count su $total';
  }

  @override
  String badgeUnlocked(String name, String date) {
    return '$name, sbloccato il $date';
  }

  @override
  String badgeLocked(String name, String hint) {
    return '$name, bloccato: $hint';
  }

  @override
  String notesHeader(int count, int total) {
    return 'Bigliettini · $count su $total';
  }

  @override
  String get notesExplain =>
      'Ogni giorno in cui riempi il bicchiere, si sblocca un nuovo bigliettino.';

  @override
  String noteLockedToday(int number) {
    return 'Il bigliettino #$number si sblocca quando riempi il bicchiere oggi.';
  }

  @override
  String noteLockedTomorrow(int number) {
    return 'Il bigliettino #$number si sblocca quando riempi il bicchiere domani.';
  }

  @override
  String get badgeFirstGlass => 'Primo bicchiere';

  @override
  String get badgeFirstGlassHint => 'Registra la tua prima bevanda';

  @override
  String get badgeGlassFull => 'Bicchiere pieno';

  @override
  String get badgeGlassFullHint => 'Raggiungi l’obiettivo giornaliero';

  @override
  String get badgeEarlyBird => 'Di buon’ora';

  @override
  String get badgeEarlyBirdHint => 'Bevi prima delle 9';

  @override
  String get badgeStreak3 => 'Serie di 3 giorni';

  @override
  String get badgeStreak3Hint => 'Obiettivo 3 giorni di fila';

  @override
  String get badgeStreak7 => 'Serie di 7 giorni';

  @override
  String get badgeStreak7Hint => 'Obiettivo 7 giorni di fila';

  @override
  String get badgeStreak30 => 'Leggenda 30 giorni';

  @override
  String get badgeStreak30Hint => 'Obiettivo 30 giorni di fila';

  @override
  String get level1 => 'Gocciolina';

  @override
  String get level2 => 'Spruzzetto';

  @override
  String get level3 => 'Prima onda';

  @override
  String get level4 => 'Ruscello vivace';

  @override
  String get level5 => 'Pro dell’acqua';

  @override
  String get level6 => 'Asso del bicchiere';

  @override
  String get level7 => 'Fiume in piena';

  @override
  String get level8 => 'Cuore d’oceano';

  @override
  String get level9 => 'Leggenda Wateroo';

  @override
  String get note1 =>
      'Ce l’hai fatta! Bicchiere pieno – e oggi hai pensato a te.';

  @override
  String get note2 => 'Idratazione e buonumore: che bella giornata.';

  @override
  String get note3 =>
      'Due giorni di bicchieri pieni. Sta nascendo un’abitudine.';

  @override
  String get note4 => 'Il tuo corpo ti ringrazia. Ogni bicchiere conta.';

  @override
  String get note5 => 'Cinque bicchieri pieni! Non ti ferma più nessuno.';

  @override
  String get note6 => 'Piccoli passi, grande differenza. Continua così.';

  @override
  String get note7 => 'Stai andando alla grande. Stessa ora domani?';

  @override
  String get note8 =>
      'L’acqua: la vittoria più facile della giornata – e l’hai conquistata.';

  @override
  String get note9 => 'Nove giorni! Wateroo è fiero di te.';

  @override
  String get note10 =>
      'Dieci bicchieri pieni. Stai diventando una vera Leggenda Wateroo.';

  @override
  String get welcomeTitle => 'Ecco Wateroo';

  @override
  String get welcomeBody =>
      'Il tuo piccolo amico assetato. Promemoria gentili, un bicchiere che si riempie mentre bevi – e una piccola sorpresa ogni volta che è pieno.';

  @override
  String get nameLabel => 'Come deve chiamarti Wateroo?';

  @override
  String get nameHint => 'Il tuo nome (facoltativo)';

  @override
  String get getStarted => 'Iniziamo';

  @override
  String get back => 'Indietro';

  @override
  String stepOf(int step, int total) {
    return 'Passo $step di $total';
  }

  @override
  String get goalQuestion => 'Quanto vuoi riempire il bicchiere ogni giorno?';

  @override
  String get goalSub =>
      'Scegli un obiettivo giornaliero. Puoi cambiarlo quando vuoi.';

  @override
  String get presetEasy => 'Con calma';

  @override
  String get presetEasySub => 'Prima crea l’abitudine';

  @override
  String get presetEveryday => 'Quotidiano';

  @override
  String get presetEverydaySub => 'Una buona routine di tutti i giorni';

  @override
  String get presetActive => 'Attivo';

  @override
  String get presetActiveSub => 'Sport o giornata calda';

  @override
  String get presetPower => 'Intenso';

  @override
  String get presetPowerSub => 'Tanto movimento';

  @override
  String get continueButton => 'Continua';

  @override
  String litersShort(String liters) {
    return '$liters L';
  }

  @override
  String get remindQuestion => 'Quando deve ricordartelo Wateroo?';

  @override
  String remindSub(String from, String to) {
    return 'Dalle $from alle $to. Potrai regolarlo meglio più avanti in Promemoria.';
  }

  @override
  String everyNMinutes(int count) {
    return 'Ogni $count minuti';
  }

  @override
  String aboutPerDay(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'circa $count al giorno',
      one: 'circa 1 al giorno',
    );
    return '$_temp0';
  }

  @override
  String get previewLabel => 'Ecco come saranno i tuoi promemoria';

  @override
  String get allowNotifications => 'Consenti notifiche';

  @override
  String get notNow => 'Non ora';

  @override
  String get readyTitle => 'Tutto pronto!';

  @override
  String get readySub => 'Il tuo bicchiere è vuoto e pronto. Riempiamolo!';

  @override
  String get readyRemindersOff => 'Disattivati – attivali quando vuoi';

  @override
  String readyEveryHour(String from, String to) {
    return 'Ogni ora, $from – $to';
  }

  @override
  String readyEveryN(int count, String from, String to) {
    return 'Ogni $count min, $from – $to';
  }

  @override
  String get levelWord => 'Livello';

  @override
  String levelWithTitle(int level, String title) {
    return '$level · $title';
  }

  @override
  String firstBadgeWaiting(String badge) {
    return 'Primo badge in arrivo: registra il tuo primo bicchiere per sbloccare “$badge”.';
  }

  @override
  String get startFirstGlass => 'Riempi il primo bicchiere';

  @override
  String get reminderA => 'È ora di bere acqua! Il tuo bicchiere ti aspetta.';

  @override
  String reminderANamed(String name) {
    return '$name, è ora di bere acqua! Il tuo bicchiere ti aspetta.';
  }

  @override
  String get reminderB =>
      'Un bicchiere d’acqua adesso? Il te del futuro ringrazia.';

  @override
  String reminderBNamed(String name) {
    return '$name, un bicchiere d’acqua adesso? Il te del futuro ringrazia.';
  }

  @override
  String get reminderC => 'Tieni viva la tua serie – bevi un bicchiere!';

  @override
  String get reminderD =>
      'Pausa veloce: un bicchiere d’acqua e poi si riparte.';

  @override
  String get channelName => 'Promemoria per bere';

  @override
  String get channelDescription => 'Promemoria gentili per bere acqua';

  @override
  String get settingsTitle => 'Impostazioni';

  @override
  String get yourName => 'Il tuo nome';

  @override
  String get nameNotSet => 'Non impostato';

  @override
  String get privacyPolicy => 'Informativa sulla privacy';

  @override
  String get imprint => 'Note legali e contatti';

  @override
  String get dataNote =>
      'Tutti i tuoi dati restano su questo dispositivo. Wateroo non ha account, pubblicità né tracciamento.';

  @override
  String get medicalDisclaimer =>
      'Wateroo ti aiuta a prendere l’abitudine di bere. Non è un’app medica – se hai domande sulla salute, chiedi a un medico.';

  @override
  String version(String version) {
    return 'Versione $version';
  }

  @override
  String get deleteAllData => 'Elimina tutti i dati';

  @override
  String get deleteConfirmTitle => 'Eliminare tutti i dati?';

  @override
  String get deleteConfirmBody =>
      'Progressi, badge e impostazioni verranno rimossi da questo dispositivo. L’operazione non si può annullare.';

  @override
  String get delete => 'Elimina';

  @override
  String get linkFailed => 'Impossibile aprire la pagina. Riprova più tardi.';

  @override
  String get myGlasses => 'I miei bicchieri';

  @override
  String get addGlass => 'Aggiungi bicchiere';

  @override
  String get addGlassTitle => 'Nuovo bicchiere';

  @override
  String get measureWithCamera => 'Misura con la fotocamera';

  @override
  String get measureWithCameraSub =>
      'Foto con una carta bancaria come righello';

  @override
  String get enterSize => 'Inserisci capienza';

  @override
  String get enterSizeSub => 'Se sai quanto ci sta';

  @override
  String get glassName => 'Nome';

  @override
  String get glassNameHint => 'es. Bicchiere preferito';

  @override
  String get defaultGlassName => 'Il mio bicchiere';

  @override
  String get saveGlass => 'Salva bicchiere';

  @override
  String deleteGlass(String name) {
    return 'Elimina $name';
  }

  @override
  String get measureTitle => 'Misura un bicchiere';

  @override
  String get measureIntro =>
      'Metti una carta bancaria in piedi proprio accanto al bicchiere, alla stessa distanza dalla fotocamera. Scatta la foto dritta di lato, con il telefono all’altezza del bicchiere.';

  @override
  String get measureCardNote =>
      'Va bene qualsiasi carta in formato carta bancaria (85,6 × 54 mm).';

  @override
  String get photoStaysOnPhone =>
      'La foto resta sul tuo telefono e non viene salvata.';

  @override
  String get takePhoto => 'Scatta foto';

  @override
  String get choosePhoto => 'Scegli foto';

  @override
  String get stepCard => 'Segna la carta';

  @override
  String get stepCardHint =>
      'Trascina i due punti alle estremità del lato lungo della carta.';

  @override
  String get stepGlass => 'Segna il bicchiere';

  @override
  String get stepGlassHint =>
      'Sposta i quattro punti all’interno del bicchiere: il bordo in alto, il fondo in basso.';

  @override
  String get next => 'Avanti';

  @override
  String get measureResultTitle => 'Il tuo bicchiere contiene circa';

  @override
  String get measureAccuracy =>
      'È una stima, circa ±15%. Correggila se conosci il valore esatto.';

  @override
  String get retake => 'Nuova foto';

  @override
  String get photoFailed => 'Impossibile caricare la foto. Provane un’altra.';

  @override
  String get decreaseSize => '10 ml in meno';

  @override
  String get increaseSize => '10 ml in più';

  @override
  String get thoughtTitle => 'Pensiero del giorno';

  @override
  String get thoughtContinue => 'Continua';

  @override
  String get thoughtNotificationTitle => 'Il tuo pensiero del giorno';

  @override
  String get thoughtChannelName => 'Pensiero del giorno';

  @override
  String get thoughtChannelDescription =>
      'Ogni mattina un breve pensiero sull’acqua e sulla gratitudine';

  @override
  String get thoughtSetting => 'Pensiero del giorno';

  @override
  String thoughtSettingSub(String time) {
    return 'Ogni mattina alle $time: un breve pensiero sull’acqua e sulla gratitudine. Compare anche la prima volta che apri Wateroo durante il giorno.';
  }
}
