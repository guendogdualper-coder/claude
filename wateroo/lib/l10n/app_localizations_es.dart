// ignore: unused_import
import 'package:intl/intl.dart' as intl;

import 'app_localizations.dart';

// ignore_for_file: type=lint

/// The translations for Spanish Castilian (`es`).
class AppLocalizationsEs extends AppLocalizations {
  AppLocalizationsEs([String locale = 'es']) : super(locale);

  @override
  String get tabToday => 'Hoy';

  @override
  String get tabReminders => 'Avisos';

  @override
  String get tabRewards => 'Premios';

  @override
  String get greetingMorning => 'Buenos días';

  @override
  String get greetingAfternoon => 'Buenas tardes';

  @override
  String get greetingEvening => 'Buenas noches';

  @override
  String get greetingNight => 'Aún en pie';

  @override
  String greetingWithName(String greeting, String name) {
    return '$greeting, $name';
  }

  @override
  String get todayTitle => 'Hoy';

  @override
  String levelChip(int level) {
    return 'Nivel $level';
  }

  @override
  String streakChip(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Racha de $count días',
      one: 'Racha de 1 día',
      zero: 'Empieza una racha hoy',
    );
    return '$_temp0';
  }

  @override
  String get remindersOffChip => 'Sin avisos';

  @override
  String get noRemindersPlanned => 'Ningún aviso previsto';

  @override
  String get doneForToday => 'Listo por hoy';

  @override
  String nextReminder(String time) {
    return 'Próximo aviso: $time';
  }

  @override
  String ofGoal(String goal, int percent) {
    return 'de $goal ml · $percent%';
  }

  @override
  String get editGoal => 'Cambiar meta diaria';

  @override
  String get glassFullGreatJob => '¡Vaso lleno! ¡Bien hecho!';

  @override
  String get addDrink => 'Añadir bebida';

  @override
  String get undoLast => 'Quitar última';

  @override
  String drinkLogged(String ml, int xp) {
    return '+$ml ml · +$xp XP';
  }

  @override
  String get undo => 'Deshacer';

  @override
  String glassSemantics(int percent) {
    return 'Vaso lleno al $percent%';
  }

  @override
  String get celebrateGlassFull => '¡Vaso lleno!';

  @override
  String celebrateGlassFullSub(int xp) {
    return 'Meta diaria cumplida · +$xp XP extra';
  }

  @override
  String get celebrateLevelUp => '¡Nuevo nivel!';

  @override
  String celebrateLevelUpSub(int level, String title) {
    return 'Nivel $level · $title';
  }

  @override
  String get celebrateNewBadge => 'Nueva insignia';

  @override
  String get keepGoing => 'Sigue así';

  @override
  String noteTitle(int number) {
    return 'Nota #$number';
  }

  @override
  String get dailyGoal => 'Meta diaria';

  @override
  String get mlPerDay => 'ml al día';

  @override
  String get save => 'Guardar';

  @override
  String get cancel => 'Cancelar';

  @override
  String get decreaseGoal => 'Bajar 250 ml';

  @override
  String get increaseGoal => 'Subir 250 ml';

  @override
  String get remindersTitle => 'Avisos';

  @override
  String get remindMeToDrink => 'Recuérdame beber agua';

  @override
  String remindersPerDay(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Unos $count avisos al día',
      one: 'Más o menos 1 aviso al día',
    );
    return '$_temp0';
  }

  @override
  String get remindersAreOff => 'Avisos desactivados';

  @override
  String get howOften => 'Cada cuánto';

  @override
  String get everyHour => 'Cada hora';

  @override
  String get customInterval => 'Personalizar';

  @override
  String get everyMinutesLabel => 'Cada … minutos';

  @override
  String minutesShort(int count) {
    return '$count min';
  }

  @override
  String get activeHours => 'Horario activo';

  @override
  String get fromLabel => 'Desde';

  @override
  String get untilLabel => 'Hasta';

  @override
  String get startEarlier => 'Empezar antes';

  @override
  String get startLater => 'Empezar más tarde';

  @override
  String get endEarlier => 'Terminar antes';

  @override
  String get endLater => 'Terminar más tarde';

  @override
  String get pauseWhenFull => 'Pausar con el vaso lleno';

  @override
  String get pauseWhenFullSub => 'No más avisos cuando llegues a tu meta';

  @override
  String get notificationsBlocked =>
      'Las notificaciones de Wateroo están desactivadas. Puedes activarlas en los ajustes del teléfono.';

  @override
  String get rewardsTitle => 'Premios';

  @override
  String levelLabel(int level) {
    return 'NIVEL $level';
  }

  @override
  String xpProgress(int current, int total, int remaining, String next) {
    return '$current / $total XP · $remaining XP para $next';
  }

  @override
  String get xpToNextLevel => 'XP para subir de nivel';

  @override
  String streakTitle(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Racha de $count días',
      one: 'Racha de 1 día',
      zero: 'Aún sin racha',
    );
    return '$_temp0';
  }

  @override
  String bestStreak(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Récord: $count días',
      one: 'Récord: 1 día',
    );
    return '$_temp0';
  }

  @override
  String get todayShort => 'Hoy';

  @override
  String dayGoalReached(String day) {
    return '$day: meta cumplida';
  }

  @override
  String dayGoalNotReached(String day) {
    return '$day: meta no cumplida';
  }

  @override
  String badgesCount(int count, int total) {
    return 'Insignias · $count de $total';
  }

  @override
  String badgeUnlocked(String name, String date) {
    return '$name, desbloqueada el $date';
  }

  @override
  String badgeLocked(String name, String hint) {
    return '$name, bloqueada: $hint';
  }

  @override
  String notesHeader(int count, int total) {
    return 'Notas · $count de $total';
  }

  @override
  String get notesExplain =>
      'Cada día que llenas tu vaso, se desbloquea una nota nueva.';

  @override
  String noteLockedToday(int number) {
    return 'La nota #$number se desbloquea cuando llenes tu vaso hoy.';
  }

  @override
  String noteLockedTomorrow(int number) {
    return 'La nota #$number se desbloquea cuando llenes tu vaso mañana.';
  }

  @override
  String get badgeFirstGlass => 'Primer vaso';

  @override
  String get badgeFirstGlassHint => 'Anota tu primer vaso';

  @override
  String get badgeGlassFull => 'Vaso lleno';

  @override
  String get badgeGlassFullHint => 'Alcanza tu meta diaria';

  @override
  String get badgeEarlyBird => 'Al alba';

  @override
  String get badgeEarlyBirdHint => 'Bebe antes de las 9:00';

  @override
  String get badgeStreak3 => 'Racha de 3 días';

  @override
  String get badgeStreak3Hint => 'Meta 3 días seguidos';

  @override
  String get badgeStreak7 => 'Racha de 7 días';

  @override
  String get badgeStreak7Hint => 'Meta 7 días seguidos';

  @override
  String get badgeStreak30 => 'Leyenda de 30 días';

  @override
  String get badgeStreak30Hint => 'Meta 30 días seguidos';

  @override
  String get level1 => 'Gotita';

  @override
  String get level2 => 'Chapoteo';

  @override
  String get level3 => 'Primera ola';

  @override
  String get level4 => 'Arroyo constante';

  @override
  String get level5 => 'Hidro Pro';

  @override
  String get level6 => 'As del vaso';

  @override
  String get level7 => 'Navegante de río';

  @override
  String get level8 => 'Alma oceánica';

  @override
  String get level9 => 'Leyenda Wateroo';

  @override
  String get note1 => '¡Lo lograste! Vaso lleno – y hoy te cuidaste.';

  @override
  String get note2 => 'Hidratación y buen humor. ¡Qué gran día!';

  @override
  String get note3 => 'Dos días con el vaso lleno. Ya nace un hábito.';

  @override
  String get note4 => 'Tu cuerpo te lo agradece. Cada vaso cuenta.';

  @override
  String get note5 => '¡Cinco vasos llenos! Estás en racha.';

  @override
  String get note6 => 'Pasos pequeños, gran diferencia. Sigue así.';

  @override
  String get note7 => 'Lo estás haciendo genial. ¿Mañana a la misma hora?';

  @override
  String get note8 => 'Agua: la victoria más fácil del día – y es tuya.';

  @override
  String get note9 => '¡Nueve días! Wateroo está orgulloso de ti.';

  @override
  String get note10 =>
      'Diez vasos llenos. Vas camino de ser una auténtica Leyenda Wateroo.';

  @override
  String get welcomeTitle => 'Conoce a Wateroo';

  @override
  String get welcomeBody =>
      'Tu pequeño compañero sediento. Avisos suaves, un vaso que se llena a medida que bebes – y una sorpresita cada vez que está lleno.';

  @override
  String get nameLabel => '¿Cómo quieres que te llame Wateroo?';

  @override
  String get nameHint => 'Tu nombre (opcional)';

  @override
  String get getStarted => 'Empezar';

  @override
  String get back => 'Atrás';

  @override
  String stepOf(int step, int total) {
    return 'Paso $step de $total';
  }

  @override
  String get goalQuestion => '¿Cuánto debe llenarse tu vaso cada día?';

  @override
  String get goalSub =>
      'Elige una meta diaria. Puedes cambiarla cuando quieras.';

  @override
  String get presetEasy => 'Inicio suave';

  @override
  String get presetEasySub => 'Primero, crea el hábito';

  @override
  String get presetEveryday => 'Día a día';

  @override
  String get presetEverydaySub => 'Una rutina diaria sólida';

  @override
  String get presetActive => 'Activo';

  @override
  String get presetActiveSub => 'Deporte o día caluroso';

  @override
  String get presetPower => 'Intenso';

  @override
  String get presetPowerSub => 'Mucho movimiento';

  @override
  String get continueButton => 'Continuar';

  @override
  String litersShort(String liters) {
    return '$liters L';
  }

  @override
  String get remindQuestion => '¿Cuándo debe avisarte Wateroo?';

  @override
  String remindSub(String from, String to) {
    return 'Entre $from y $to. Puedes ajustarlo luego en Avisos.';
  }

  @override
  String everyNMinutes(int count) {
    return 'Cada $count minutos';
  }

  @override
  String aboutPerDay(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'unos $count al día',
      one: 'más o menos 1 al día',
    );
    return '$_temp0';
  }

  @override
  String get previewLabel => 'Así se verán tus avisos';

  @override
  String get allowNotifications => 'Permitir notificaciones';

  @override
  String get notNow => 'Ahora no';

  @override
  String get readyTitle => '¡Todo listo!';

  @override
  String get readySub => 'Tu vaso está vacío y listo. ¡Vamos a llenarlo!';

  @override
  String get readyRemindersOff => 'Desactivados – actívalos cuando quieras';

  @override
  String readyEveryHour(String from, String to) {
    return 'Cada hora, $from – $to';
  }

  @override
  String readyEveryN(int count, String from, String to) {
    return 'Cada $count min, $from – $to';
  }

  @override
  String get levelWord => 'Nivel';

  @override
  String levelWithTitle(int level, String title) {
    return '$level · $title';
  }

  @override
  String firstBadgeWaiting(String badge) {
    return 'Tu primera insignia te espera: anota tu primer vaso para desbloquear “$badge”.';
  }

  @override
  String get startFirstGlass => 'Empezar mi primer vaso';

  @override
  String get reminderA => '¡Hora de beber agua! Tu vaso te espera.';

  @override
  String reminderANamed(String name) {
    return '$name, ¡hora de beber agua! Tu vaso te espera.';
  }

  @override
  String get reminderB =>
      '¿Un vaso de agua ahora? Tu yo del futuro te lo agradecerá.';

  @override
  String reminderBNamed(String name) {
    return '$name, ¿un vaso de agua ahora? Tu yo del futuro te lo agradecerá.';
  }

  @override
  String get reminderC => 'Que no se corte tu racha: ¡bebe agua!';

  @override
  String get reminderD => 'Pausa rápida: un vaso de agua y a seguir.';

  @override
  String get channelName => 'Avisos para beber agua';

  @override
  String get channelDescription => 'Avisos suaves para beber agua';

  @override
  String get settingsTitle => 'Ajustes';

  @override
  String get yourName => 'Tu nombre';

  @override
  String get nameNotSet => 'Sin definir';

  @override
  String get privacyPolicy => 'Política de privacidad';

  @override
  String get imprint => 'Aviso legal y contacto';

  @override
  String get dataNote =>
      'Todos tus datos se quedan en este dispositivo. Wateroo no tiene cuentas, ni anuncios, ni rastreo.';

  @override
  String get medicalDisclaimer =>
      'Wateroo te ayuda a crear el hábito de beber agua. No es una app médica: si tienes dudas de salud, consulta a un médico.';

  @override
  String version(String version) {
    return 'Versión $version';
  }

  @override
  String get deleteAllData => 'Borrar todos los datos';

  @override
  String get deleteConfirmTitle => '¿Borrar todos los datos?';

  @override
  String get deleteConfirmBody =>
      'Tu progreso, tus insignias y tus ajustes se eliminarán de este dispositivo. No se puede deshacer.';

  @override
  String get delete => 'Borrar';

  @override
  String get linkFailed =>
      'No se pudo abrir la página. Inténtalo de nuevo más tarde.';

  @override
  String get myGlasses => 'Mis vasos';

  @override
  String get addGlass => 'Añadir vaso';

  @override
  String get addGlassTitle => 'Nuevo vaso';

  @override
  String get measureWithCamera => 'Medir con la cámara';

  @override
  String get measureWithCameraSub => 'Foto con una tarjeta bancaria como regla';

  @override
  String get enterSize => 'Indicar tamaño';

  @override
  String get enterSizeSub => 'Si sabes cuánto le cabe';

  @override
  String get glassName => 'Nombre';

  @override
  String get glassNameHint => 'p. ej., Vaso favorito';

  @override
  String get defaultGlassName => 'Mi vaso';

  @override
  String get saveGlass => 'Guardar vaso';

  @override
  String deleteGlass(String name) {
    return 'Borrar $name';
  }

  @override
  String get measureTitle => 'Medir un vaso';

  @override
  String get measureIntro =>
      'Coloca una tarjeta bancaria de pie justo al lado del vaso, a la misma distancia de la cámara. Haz la foto recta y de lado, con el teléfono a la altura del vaso.';

  @override
  String get measureCardNote =>
      'Sirve cualquier tarjeta del tamaño de una bancaria (85,6 × 54 mm).';

  @override
  String get photoStaysOnPhone =>
      'La foto se queda en tu teléfono y no se guarda.';

  @override
  String get takePhoto => 'Hacer foto';

  @override
  String get choosePhoto => 'Elegir foto';

  @override
  String get stepCard => 'Marca la tarjeta';

  @override
  String get stepCardHint =>
      'Arrastra los dos puntos a los extremos del lado largo de la tarjeta.';

  @override
  String get stepGlass => 'Marca el vaso';

  @override
  String get stepGlassHint =>
      'Mueve los cuatro puntos al interior del vaso: el borde arriba, el fondo abajo.';

  @override
  String get next => 'Siguiente';

  @override
  String get measureResultTitle => 'A tu vaso le caben unos';

  @override
  String get measureAccuracy =>
      'Es una estimación, de ±15% aprox. Ajústala si conoces el valor exacto.';

  @override
  String get retake => 'Otra foto';

  @override
  String get photoFailed => 'No se pudo cargar la foto. Prueba con otra.';

  @override
  String get decreaseSize => '10 ml menos';

  @override
  String get increaseSize => '10 ml más';

  @override
  String get thoughtTitle => 'Pensamiento del día';

  @override
  String get thoughtContinue => 'Continuar';

  @override
  String get thoughtNotificationTitle => 'Tu pensamiento del día';

  @override
  String get thoughtChannelName => 'Pensamiento del día';

  @override
  String get thoughtChannelDescription =>
      'Cada mañana, un breve pensamiento sobre el agua y la gratitud';

  @override
  String get thoughtSetting => 'Pensamiento del día';

  @override
  String thoughtSettingSub(String time) {
    return 'Cada mañana a las $time: un breve pensamiento sobre el agua y la gratitud. También aparece la primera vez que abres Wateroo cada día.';
  }
}
