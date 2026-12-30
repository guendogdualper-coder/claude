// ignore: unused_import
import 'package:intl/intl.dart' as intl;

import 'app_localizations.dart';

// ignore_for_file: type=lint

/// The translations for French (`fr`).
class AppLocalizationsFr extends AppLocalizations {
  AppLocalizationsFr([String locale = 'fr']) : super(locale);

  @override
  String get tabToday => 'Aujourd’hui';

  @override
  String get tabReminders => 'Rappels';

  @override
  String get tabRewards => 'Trophées';

  @override
  String get greetingMorning => 'Bonjour';

  @override
  String get greetingAfternoon => 'Bon après-midi';

  @override
  String get greetingEvening => 'Bonsoir';

  @override
  String get greetingNight => 'Encore debout';

  @override
  String greetingWithName(String greeting, String name) {
    return '$greeting, $name';
  }

  @override
  String get todayTitle => 'Aujourd’hui';

  @override
  String levelChip(int level) {
    return 'Niveau $level';
  }

  @override
  String streakChip(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Série de $count jours',
      one: 'Série de 1 jour',
      zero: 'Lance ta série',
    );
    return '$_temp0';
  }

  @override
  String get remindersOffChip => 'Rappels coupés';

  @override
  String get noRemindersPlanned => 'Aucun rappel prévu';

  @override
  String get doneForToday => 'Fini pour aujourd’hui';

  @override
  String nextReminder(String time) {
    return 'Prochain rappel à $time';
  }

  @override
  String ofGoal(String goal, int percent) {
    return 'sur $goal ml · $percent %';
  }

  @override
  String get editGoal => 'Modifier l’objectif';

  @override
  String get glassFullGreatJob => 'Verre plein ! Bravo.';

  @override
  String get addDrink => 'Ajouter une boisson';

  @override
  String get undoLast => 'Annuler le dernier';

  @override
  String drinkLogged(String ml, int xp) {
    return '+$ml ml · +$xp XP';
  }

  @override
  String get undo => 'Annuler';

  @override
  String glassSemantics(int percent) {
    return 'Verre plein à $percent %';
  }

  @override
  String get celebrateGlassFull => 'Verre plein !';

  @override
  String celebrateGlassFullSub(int xp) {
    return 'Objectif du jour atteint · bonus de +$xp XP';
  }

  @override
  String get celebrateLevelUp => 'Niveau supérieur !';

  @override
  String celebrateLevelUpSub(int level, String title) {
    return 'Niveau $level · $title';
  }

  @override
  String get celebrateNewBadge => 'Nouveau badge';

  @override
  String get keepGoing => 'Continue comme ça';

  @override
  String noteTitle(int number) {
    return 'Petit mot n° $number';
  }

  @override
  String get dailyGoal => 'Objectif du jour';

  @override
  String get mlPerDay => 'ml par jour';

  @override
  String get save => 'Enregistrer';

  @override
  String get cancel => 'Annuler';

  @override
  String get decreaseGoal => 'Diminuer de 250 ml';

  @override
  String get increaseGoal => 'Augmenter de 250 ml';

  @override
  String get remindersTitle => 'Rappels';

  @override
  String get remindMeToDrink => 'Me rappeler de boire';

  @override
  String remindersPerDay(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Environ $count rappels par jour',
      one: 'Environ 1 rappel par jour',
      zero: 'Aucun rappel par jour',
    );
    return '$_temp0';
  }

  @override
  String get remindersAreOff => 'Les rappels sont coupés';

  @override
  String get howOften => 'Fréquence';

  @override
  String get everyHour => 'Toutes les heures';

  @override
  String get customInterval => 'Perso';

  @override
  String get everyMinutesLabel => 'Toutes les … minutes';

  @override
  String minutesShort(int count) {
    return '$count min';
  }

  @override
  String get activeHours => 'Plage horaire';

  @override
  String get fromLabel => 'Début';

  @override
  String get untilLabel => 'Fin';

  @override
  String get startEarlier => 'Commencer plus tôt';

  @override
  String get startLater => 'Commencer plus tard';

  @override
  String get endEarlier => 'Finir plus tôt';

  @override
  String get endLater => 'Finir plus tard';

  @override
  String get pauseWhenFull => 'Pause quand le verre est plein';

  @override
  String get pauseWhenFullSub =>
      'Plus de rappels une fois ton objectif atteint';

  @override
  String get notificationsBlocked =>
      'Les notifications sont désactivées pour Wateroo. Tu peux les autoriser dans les réglages de ton téléphone.';

  @override
  String get rewardsTitle => 'Trophées';

  @override
  String levelLabel(int level) {
    return 'NIVEAU $level';
  }

  @override
  String xpProgress(int current, int total, int remaining, String next) {
    return '$current / $total XP · encore $remaining XP avant $next';
  }

  @override
  String get xpToNextLevel => 'XP avant le niveau suivant';

  @override
  String streakTitle(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Série de $count jours',
      one: 'Série de 1 jour',
      zero: 'Pas encore de série',
    );
    return '$_temp0';
  }

  @override
  String bestStreak(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Record : $count jours',
      one: 'Record : 1 jour',
      zero: 'Record : 0 jour',
    );
    return '$_temp0';
  }

  @override
  String get todayShort => 'Auj.';

  @override
  String dayGoalReached(String day) {
    return '$day : objectif atteint';
  }

  @override
  String dayGoalNotReached(String day) {
    return '$day : objectif non atteint';
  }

  @override
  String badgesCount(int count, int total) {
    return 'Badges · $count sur $total';
  }

  @override
  String badgeUnlocked(String name, String date) {
    return '$name, débloqué le $date';
  }

  @override
  String badgeLocked(String name, String hint) {
    return '$name, verrouillé : $hint';
  }

  @override
  String notesHeader(int count, int total) {
    return 'Petits mots · $count sur $total';
  }

  @override
  String get notesExplain =>
      'Chaque jour où ton verre est plein, un nouveau petit mot se débloque.';

  @override
  String noteLockedToday(int number) {
    return 'Le petit mot n° $number se débloque quand ton verre sera plein aujourd’hui.';
  }

  @override
  String noteLockedTomorrow(int number) {
    return 'Le petit mot n° $number se débloque quand ton verre sera plein demain.';
  }

  @override
  String get badgeFirstGlass => 'Premier verre';

  @override
  String get badgeFirstGlassHint => 'Enregistre ta première boisson';

  @override
  String get badgeGlassFull => 'Verre plein';

  @override
  String get badgeGlassFullHint => 'Atteins ton objectif du jour';

  @override
  String get badgeEarlyBird => 'Lève-tôt';

  @override
  String get badgeEarlyBirdHint => 'Bois avant 9 h';

  @override
  String get badgeStreak3 => 'Série de 3 jours';

  @override
  String get badgeStreak3Hint => 'Objectif 3 jours d’affilée';

  @override
  String get badgeStreak7 => 'Série de 7 jours';

  @override
  String get badgeStreak7Hint => 'Objectif 7 jours d’affilée';

  @override
  String get badgeStreak30 => 'Légende 30 jours';

  @override
  String get badgeStreak30Hint => 'Objectif 30 jours d’affilée';

  @override
  String get level1 => 'Petite goutte';

  @override
  String get level2 => 'Petit plouf';

  @override
  String get level3 => 'Première vague';

  @override
  String get level4 => 'Joli ruisseau';

  @override
  String get level5 => 'Pro de l’eau';

  @override
  String get level6 => 'As du verre';

  @override
  String get level7 => 'Rivière vive';

  @override
  String get level8 => 'Cœur d’océan';

  @override
  String get level9 => 'Légende Wateroo';

  @override
  String get note1 =>
      'Tu l’as fait ! Verre plein – et tu as pris soin de toi aujourd’hui.';

  @override
  String get note2 =>
      'De l’eau et de la bonne humeur : c’est une belle journée.';

  @override
  String get note3 =>
      'Deux jours de verres pleins. Une habitude est en train de naître.';

  @override
  String get note4 => 'Ton corps te dit merci. Chaque verre compte.';

  @override
  String get note5 => 'Cinq verres pleins ! Rien ne t’arrête.';

  @override
  String get note6 => 'Petits pas, grande différence. Continue comme ça.';

  @override
  String get note7 => 'Tu assures. Même heure demain ?';

  @override
  String get note8 =>
      'L’eau : la victoire la plus facile de la journée – et tu l’as remportée.';

  @override
  String get note9 => 'Neuf jours ! Wateroo est fier de toi.';

  @override
  String get note10 =>
      'Dix verres pleins. Tu deviens une vraie Légende Wateroo.';

  @override
  String get welcomeTitle => 'Voici Wateroo';

  @override
  String get welcomeBody =>
      'Ton petit compagnon assoiffé. Des rappels tout doux, un verre qui se remplit quand tu bois – et une petite surprise chaque fois qu’il est plein.';

  @override
  String get nameLabel => 'Comment Wateroo doit-il t’appeler ?';

  @override
  String get nameHint => 'Ton prénom (facultatif)';

  @override
  String get getStarted => 'C’est parti';

  @override
  String get back => 'Retour';

  @override
  String stepOf(int step, int total) {
    return 'Étape $step sur $total';
  }

  @override
  String get goalQuestion => 'Jusqu’où remplir ton verre chaque jour ?';

  @override
  String get goalSub =>
      'Choisis un objectif quotidien. Tu peux le changer à tout moment.';

  @override
  String get presetEasy => 'En douceur';

  @override
  String get presetEasySub => 'D’abord prendre l’habitude';

  @override
  String get presetEveryday => 'Au quotidien';

  @override
  String get presetEverydaySub => 'Une routine solide';

  @override
  String get presetActive => 'Dynamique';

  @override
  String get presetActiveSub => 'Sport ou journée chaude';

  @override
  String get presetPower => 'Intense';

  @override
  String get presetPowerSub => 'Beaucoup d’activité';

  @override
  String get continueButton => 'Continuer';

  @override
  String litersShort(String liters) {
    return '$liters L';
  }

  @override
  String get remindQuestion => 'Quand Wateroo doit-il te le rappeler ?';

  @override
  String remindSub(String from, String to) {
    return 'Entre $from et $to. Tu pourras ajuster ça plus tard dans Rappels.';
  }

  @override
  String everyNMinutes(int count) {
    return 'Toutes les $count minutes';
  }

  @override
  String aboutPerDay(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'environ $count par jour',
      one: 'environ 1 par jour',
      zero: 'aucun par jour',
    );
    return '$_temp0';
  }

  @override
  String get previewLabel => 'Tes rappels ressembleront à ça';

  @override
  String get allowNotifications => 'Autoriser les notifications';

  @override
  String get notNow => 'Plus tard';

  @override
  String get readyTitle => 'Tout est prêt !';

  @override
  String get readySub => 'Ton verre est vide et prêt. Remplissons-le !';

  @override
  String get readyRemindersOff => 'Coupés – active-les quand tu veux';

  @override
  String readyEveryHour(String from, String to) {
    return 'Toutes les heures, $from – $to';
  }

  @override
  String readyEveryN(int count, String from, String to) {
    return 'Toutes les $count min, $from – $to';
  }

  @override
  String get levelWord => 'Niveau';

  @override
  String levelWithTitle(int level, String title) {
    return '$level · $title';
  }

  @override
  String firstBadgeWaiting(String badge) {
    return 'Premier badge en vue : enregistre ton premier verre pour débloquer « $badge ».';
  }

  @override
  String get startFirstGlass => 'Remplir mon premier verre';

  @override
  String get reminderA =>
      'C’est l’heure de boire de l’eau ! Ton verre t’attend.';

  @override
  String reminderANamed(String name) {
    return '$name, c’est l’heure de boire de l’eau ! Ton verre t’attend.';
  }

  @override
  String get reminderB =>
      'Un verre d’eau maintenant ? Ton futur toi te dit merci.';

  @override
  String reminderBNamed(String name) {
    return '$name, un verre d’eau maintenant ? Ton futur toi te dit merci.';
  }

  @override
  String get reminderC => 'Garde ta série en vie – bois un verre !';

  @override
  String get reminderD => 'Petite pause : un verre d’eau, et on s’y remet.';

  @override
  String get channelName => 'Rappels pour boire';

  @override
  String get channelDescription => 'Des rappels tout doux pour boire de l’eau';

  @override
  String get settingsTitle => 'Réglages';

  @override
  String get yourName => 'Ton prénom';

  @override
  String get nameNotSet => 'Non défini';

  @override
  String get privacyPolicy => 'Politique de confidentialité';

  @override
  String get imprint => 'Mentions légales et contact';

  @override
  String get dataNote =>
      'Toutes tes données restent sur cet appareil. Wateroo n’a ni compte, ni pub, ni pistage.';

  @override
  String get medicalDisclaimer =>
      'Wateroo t’aide à prendre l’habitude de boire. Ce n’est pas une app médicale – si tu as des questions de santé, demande à un médecin.';

  @override
  String version(String version) {
    return 'Version $version';
  }

  @override
  String get deleteAllData => 'Supprimer toutes les données';

  @override
  String get deleteConfirmTitle => 'Supprimer toutes les données ?';

  @override
  String get deleteConfirmBody =>
      'Ta progression, tes badges et tes réglages seront supprimés de cet appareil. C’est définitif.';

  @override
  String get delete => 'Supprimer';

  @override
  String get linkFailed => 'Impossible d’ouvrir la page. Réessaie plus tard.';

  @override
  String get myGlasses => 'Mes verres';

  @override
  String get addGlass => 'Ajouter un verre';

  @override
  String get addGlassTitle => 'Nouveau verre';

  @override
  String get measureWithCamera => 'Mesurer avec l’appareil photo';

  @override
  String get measureWithCameraSub =>
      'Photo avec une carte bancaire comme règle';

  @override
  String get enterSize => 'Saisir la contenance';

  @override
  String get enterSizeSub => 'Si tu sais combien il contient';

  @override
  String get glassName => 'Nom';

  @override
  String get glassNameHint => 'p. ex. Verre préféré';

  @override
  String get defaultGlassName => 'Mon verre';

  @override
  String get saveGlass => 'Enregistrer le verre';

  @override
  String deleteGlass(String name) {
    return 'Supprimer $name';
  }

  @override
  String get measureTitle => 'Mesurer un verre';

  @override
  String get measureIntro =>
      'Pose une carte bancaire debout juste à côté du verre, à la même distance de l’appareil photo. Prends la photo bien de profil, avec le téléphone à hauteur du verre.';

  @override
  String get measureCardNote =>
      'N’importe quelle carte au format carte bancaire convient (85,6 × 54 mm).';

  @override
  String get photoStaysOnPhone =>
      'La photo reste sur ton téléphone et n’est pas enregistrée.';

  @override
  String get takePhoto => 'Prendre une photo';

  @override
  String get choosePhoto => 'Choisir une photo';

  @override
  String get stepCard => 'Repère la carte';

  @override
  String get stepCardHint =>
      'Fais glisser les deux points aux extrémités du grand côté de la carte.';

  @override
  String get stepGlass => 'Repère le verre';

  @override
  String get stepGlassHint =>
      'Place les quatre points à l’intérieur du verre : le bord en haut, le fond en bas.';

  @override
  String get next => 'Suivant';

  @override
  String get measureResultTitle => 'Ton verre contient environ';

  @override
  String get measureAccuracy =>
      'Une estimation, à ±15 % près. Corrige-la si tu connais la valeur exacte.';

  @override
  String get retake => 'Nouvelle photo';

  @override
  String get photoFailed =>
      'Impossible de charger la photo. Essaie avec une autre.';

  @override
  String get decreaseSize => '10 ml de moins';

  @override
  String get increaseSize => '10 ml de plus';

  @override
  String get thoughtTitle => 'Pensée du jour';

  @override
  String get thoughtContinue => 'Continuer';

  @override
  String get thoughtNotificationTitle => 'Ta pensée du jour';

  @override
  String get thoughtChannelName => 'Pensée du jour';

  @override
  String get thoughtChannelDescription =>
      'Chaque matin, une courte pensée sur l’eau et la gratitude';

  @override
  String get thoughtSetting => 'Pensée du jour';

  @override
  String thoughtSettingSub(String time) {
    return 'Chaque matin à $time : une courte pensée sur l’eau et la gratitude. Elle s’affiche aussi la première fois que tu ouvres Wateroo dans la journée.';
  }
}
