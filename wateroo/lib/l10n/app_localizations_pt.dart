// ignore: unused_import
import 'package:intl/intl.dart' as intl;

import 'app_localizations.dart';

// ignore_for_file: type=lint

/// The translations for Portuguese (`pt`).
class AppLocalizationsPt extends AppLocalizations {
  AppLocalizationsPt([String locale = 'pt']) : super(locale);

  @override
  String get tabToday => 'Hoje';

  @override
  String get tabReminders => 'Lembretes';

  @override
  String get tabRewards => 'Prêmios';

  @override
  String get greetingMorning => 'Bom dia';

  @override
  String get greetingAfternoon => 'Boa tarde';

  @override
  String get greetingEvening => 'Boa noite';

  @override
  String get greetingNight => 'Boa madrugada';

  @override
  String greetingWithName(String greeting, String name) {
    return '$greeting, $name';
  }

  @override
  String get todayTitle => 'Hoje';

  @override
  String levelChip(int level) {
    return 'Nível $level';
  }

  @override
  String streakChip(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Sequência de $count dias',
      one: 'Sequência de 1 dia',
      zero: 'Comece uma sequência hoje',
    );
    return '$_temp0';
  }

  @override
  String get remindersOffChip => 'Sem lembretes';

  @override
  String get noRemindersPlanned => 'Nenhum lembrete previsto';

  @override
  String get doneForToday => 'Por hoje é só';

  @override
  String nextReminder(String time) {
    return 'Próximo lembrete: $time';
  }

  @override
  String ofGoal(String goal, int percent) {
    return 'de $goal ml · $percent%';
  }

  @override
  String get editGoal => 'Mudar meta diária';

  @override
  String get glassFullGreatJob => 'Copo cheio! Mandou bem.';

  @override
  String get addDrink => 'Adicionar bebida';

  @override
  String get undoLast => 'Desfazer última';

  @override
  String drinkLogged(String ml, int xp) {
    return '+$ml ml · +$xp XP';
  }

  @override
  String get undo => 'Desfazer';

  @override
  String glassSemantics(int percent) {
    return 'Copo $percent% cheio';
  }

  @override
  String get celebrateGlassFull => 'Copo cheio!';

  @override
  String celebrateGlassFullSub(int xp) {
    return 'Meta diária batida · +$xp XP de bônus';
  }

  @override
  String get celebrateLevelUp => 'Subiu de nível!';

  @override
  String celebrateLevelUpSub(int level, String title) {
    return 'Nível $level · $title';
  }

  @override
  String get celebrateNewBadge => 'Nova medalha';

  @override
  String get keepGoing => 'Continue assim';

  @override
  String noteTitle(int number) {
    return 'Recado #$number';
  }

  @override
  String get dailyGoal => 'Meta diária';

  @override
  String get mlPerDay => 'ml por dia';

  @override
  String get save => 'Salvar';

  @override
  String get cancel => 'Cancelar';

  @override
  String get decreaseGoal => 'Diminuir 250 ml';

  @override
  String get increaseGoal => 'Aumentar 250 ml';

  @override
  String get remindersTitle => 'Lembretes';

  @override
  String get remindMeToDrink => 'Me lembre de beber água';

  @override
  String remindersPerDay(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Cerca de $count lembretes por dia',
      one: 'Cerca de 1 lembrete por dia',
    );
    return '$_temp0';
  }

  @override
  String get remindersAreOff => 'Lembretes desativados';

  @override
  String get howOften => 'Frequência';

  @override
  String get everyHour => 'A cada hora';

  @override
  String get customInterval => 'Personalizar';

  @override
  String get everyMinutesLabel => 'A cada … minutos';

  @override
  String minutesShort(int count) {
    return '$count min';
  }

  @override
  String get activeHours => 'Horário ativo';

  @override
  String get fromLabel => 'Início';

  @override
  String get untilLabel => 'Fim';

  @override
  String get startEarlier => 'Começar mais cedo';

  @override
  String get startLater => 'Começar mais tarde';

  @override
  String get endEarlier => 'Terminar mais cedo';

  @override
  String get endLater => 'Terminar mais tarde';

  @override
  String get pauseWhenFull => 'Pausar com o copo cheio';

  @override
  String get pauseWhenFullSub => 'Sem mais lembretes depois de bater a meta';

  @override
  String get notificationsBlocked =>
      'As notificações do Wateroo estão desativadas. Você pode ativá-las nas configurações do celular.';

  @override
  String get rewardsTitle => 'Prêmios';

  @override
  String levelLabel(int level) {
    return 'NÍVEL $level';
  }

  @override
  String xpProgress(int current, int total, int remaining, String next) {
    return '$current / $total XP · faltam $remaining XP para $next';
  }

  @override
  String get xpToNextLevel => 'XP para o próximo nível';

  @override
  String streakTitle(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Sequência de $count dias',
      one: 'Sequência de 1 dia',
      zero: 'Ainda sem sequência',
    );
    return '$_temp0';
  }

  @override
  String bestStreak(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Recorde: $count dias',
      one: 'Recorde: 1 dia',
    );
    return '$_temp0';
  }

  @override
  String get todayShort => 'Hoje';

  @override
  String dayGoalReached(String day) {
    return '$day: meta batida';
  }

  @override
  String dayGoalNotReached(String day) {
    return '$day: meta não batida';
  }

  @override
  String badgesCount(int count, int total) {
    return 'Medalhas · $count de $total';
  }

  @override
  String badgeUnlocked(String name, String date) {
    return '$name, desbloqueada em $date';
  }

  @override
  String badgeLocked(String name, String hint) {
    return '$name, bloqueada: $hint';
  }

  @override
  String notesHeader(int count, int total) {
    return 'Recados · $count de $total';
  }

  @override
  String get notesExplain =>
      'A cada dia de copo cheio, um novo recado é desbloqueado.';

  @override
  String noteLockedToday(int number) {
    return 'O recado #$number será desbloqueado quando seu copo encher hoje.';
  }

  @override
  String noteLockedTomorrow(int number) {
    return 'O recado #$number será desbloqueado quando seu copo encher amanhã.';
  }

  @override
  String get badgeFirstGlass => 'Primeiro copo';

  @override
  String get badgeFirstGlassHint => 'Registre seu primeiro copo';

  @override
  String get badgeGlassFull => 'Copo cheio';

  @override
  String get badgeGlassFullHint => 'Bata sua meta diária';

  @override
  String get badgeEarlyBird => 'Logo cedo';

  @override
  String get badgeEarlyBirdHint => 'Beba água antes das 9h';

  @override
  String get badgeStreak3 => 'Sequência de 3 dias';

  @override
  String get badgeStreak3Hint => 'Meta 3 dias seguidos';

  @override
  String get badgeStreak7 => 'Sequência de 7 dias';

  @override
  String get badgeStreak7Hint => 'Meta 7 dias seguidos';

  @override
  String get badgeStreak30 => 'Lenda dos 30 dias';

  @override
  String get badgeStreak30Hint => 'Meta 30 dias seguidos';

  @override
  String get level1 => 'Gotinha';

  @override
  String get level2 => 'Respingo';

  @override
  String get level3 => 'Primeira onda';

  @override
  String get level4 => 'Riacho constante';

  @override
  String get level5 => 'Hidro Pro';

  @override
  String get level6 => 'Fera do copo';

  @override
  String get level7 => 'Correnteza';

  @override
  String get level8 => 'Alma oceânica';

  @override
  String get level9 => 'Lenda Wateroo';

  @override
  String get note1 => 'Você conseguiu! Copo cheio – e hoje você se cuidou.';

  @override
  String get note2 => 'Hidratação em dia, sorriso no rosto. Que dia ótimo.';

  @override
  String get note3 => 'Dois dias de copo cheio. Um hábito está nascendo.';

  @override
  String get note4 => 'Seu corpo agradece. Cada copo conta.';

  @override
  String get note5 => 'Cinco copos cheios! Você está com tudo.';

  @override
  String get note6 => 'Pequenos passos, grande diferença. Continue assim.';

  @override
  String get note7 => 'Você está indo muito bem. Amanhã no mesmo horário?';

  @override
  String get note8 => 'Água: a vitória mais fácil do dia – e ela é sua.';

  @override
  String get note9 => 'Nove dias! O Wateroo está orgulhoso de você.';

  @override
  String get note10 =>
      'Dez copos cheios. Você está virando uma verdadeira Lenda Wateroo.';

  @override
  String get welcomeTitle => 'Conheça o Wateroo';

  @override
  String get welcomeBody =>
      'Seu amiguinho sedento. Lembretes gentis, um copo que enche conforme você bebe – e uma surpresinha toda vez que ele fica cheio.';

  @override
  String get nameLabel => 'Como o Wateroo deve chamar você?';

  @override
  String get nameHint => 'Seu primeiro nome (opcional)';

  @override
  String get getStarted => 'Começar';

  @override
  String get back => 'Voltar';

  @override
  String stepOf(int step, int total) {
    return 'Passo $step de $total';
  }

  @override
  String get goalQuestion => 'Quanto seu copo deve encher por dia?';

  @override
  String get goalSub => 'Escolha uma meta diária. Dá para mudar quando quiser.';

  @override
  String get presetEasy => 'Começo leve';

  @override
  String get presetEasySub => 'Primeiro, crie o hábito';

  @override
  String get presetEveryday => 'Dia a dia';

  @override
  String get presetEverydaySub => 'Uma rotina diária firme';

  @override
  String get presetActive => 'Ativo';

  @override
  String get presetActiveSub => 'Esporte ou dia quente';

  @override
  String get presetPower => 'Intenso';

  @override
  String get presetPowerSub => 'Muito movimento';

  @override
  String get continueButton => 'Continuar';

  @override
  String litersShort(String liters) {
    return '$liters L';
  }

  @override
  String get remindQuestion => 'Quando o Wateroo deve lembrar você?';

  @override
  String remindSub(String from, String to) {
    return 'Entre $from e $to. Você pode ajustar isso depois em Lembretes.';
  }

  @override
  String everyNMinutes(int count) {
    return 'A cada $count minutos';
  }

  @override
  String aboutPerDay(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'cerca de $count por dia',
      one: 'cerca de 1 por dia',
    );
    return '$_temp0';
  }

  @override
  String get previewLabel => 'Seus lembretes vão ficar assim';

  @override
  String get allowNotifications => 'Permitir notificações';

  @override
  String get notNow => 'Agora não';

  @override
  String get readyTitle => 'Tudo pronto!';

  @override
  String get readySub => 'Seu copo está vazio e pronto. Vamos enchê-lo!';

  @override
  String get readyRemindersOff => 'Desativados – ative quando quiser';

  @override
  String readyEveryHour(String from, String to) {
    return 'A cada hora, $from – $to';
  }

  @override
  String readyEveryN(int count, String from, String to) {
    return 'A cada $count min, $from – $to';
  }

  @override
  String get levelWord => 'Nível';

  @override
  String levelWithTitle(int level, String title) {
    return '$level · $title';
  }

  @override
  String firstBadgeWaiting(String badge) {
    return 'Sua primeira medalha está esperando: registre seu primeiro copo para desbloquear “$badge”.';
  }

  @override
  String get startFirstGlass => 'Começar meu primeiro copo';

  @override
  String get reminderA => 'Hora de beber água! Seu copo está esperando.';

  @override
  String reminderANamed(String name) {
    return '$name, hora de beber água! Seu copo está esperando.';
  }

  @override
  String get reminderB => 'Um copo de água agora? Seu eu do futuro agradece.';

  @override
  String reminderBNamed(String name) {
    return '$name, um copo de água agora? Seu eu do futuro agradece.';
  }

  @override
  String get reminderC => 'Não deixe sua sequência acabar – beba água!';

  @override
  String get reminderD => 'Pausa rápida: um copo de água e depois é só voltar.';

  @override
  String get channelName => 'Lembretes para beber água';

  @override
  String get channelDescription => 'Lembretes gentis para beber água';

  @override
  String get settingsTitle => 'Configurações';

  @override
  String get yourName => 'Seu nome';

  @override
  String get nameNotSet => 'Não definido';

  @override
  String get privacyPolicy => 'Política de privacidade';

  @override
  String get imprint => 'Informações legais e contato';

  @override
  String get dataNote =>
      'Todos os seus dados ficam neste aparelho. O Wateroo não tem conta, anúncios nem rastreamento.';

  @override
  String get medicalDisclaimer =>
      'O Wateroo ajuda você a criar o hábito de beber água. Ele não é um app médico – se tiver dúvidas sobre saúde, consulte um médico.';

  @override
  String version(String version) {
    return 'Versão $version';
  }

  @override
  String get deleteAllData => 'Apagar todos os dados';

  @override
  String get deleteConfirmTitle => 'Apagar todos os dados?';

  @override
  String get deleteConfirmBody =>
      'Seu progresso, suas medalhas e suas configurações serão removidos deste aparelho. Isso não pode ser desfeito.';

  @override
  String get delete => 'Apagar';

  @override
  String get linkFailed =>
      'Não foi possível abrir a página. Tente de novo mais tarde.';

  @override
  String get myGlasses => 'Meus copos';

  @override
  String get addGlass => 'Adicionar copo';

  @override
  String get addGlassTitle => 'Novo copo';

  @override
  String get measureWithCamera => 'Medir com a câmera';

  @override
  String get measureWithCameraSub => 'Foto com um cartão bancário como régua';

  @override
  String get enterSize => 'Informar tamanho';

  @override
  String get enterSizeSub => 'Se você sabe quanto cabe';

  @override
  String get glassName => 'Nome';

  @override
  String get glassNameHint => 'ex.: Copo favorito';

  @override
  String get defaultGlassName => 'Meu copo';

  @override
  String get saveGlass => 'Salvar copo';

  @override
  String deleteGlass(String name) {
    return 'Apagar $name';
  }

  @override
  String get measureTitle => 'Medir um copo';

  @override
  String get measureIntro =>
      'Coloque um cartão bancário em pé bem ao lado do copo, à mesma distância da câmera. Tire a foto reta, de lado, com o celular na altura do copo.';

  @override
  String get measureCardNote =>
      'Serve qualquer cartão do tamanho de um cartão bancário (85,6 × 54 mm).';

  @override
  String get photoStaysOnPhone => 'A foto fica no seu celular e não é salva.';

  @override
  String get takePhoto => 'Tirar foto';

  @override
  String get choosePhoto => 'Escolher foto';

  @override
  String get stepCard => 'Marque o cartão';

  @override
  String get stepCardHint =>
      'Arraste os dois pontos até as pontas do lado maior do cartão.';

  @override
  String get stepGlass => 'Marque o copo';

  @override
  String get stepGlassHint =>
      'Mova os quatro pontos para a parte de dentro do copo: a borda em cima, o fundo embaixo.';

  @override
  String get next => 'Próximo';

  @override
  String get measureResultTitle => 'No seu copo cabem cerca de';

  @override
  String get measureAccuracy =>
      'É uma estimativa, cerca de ±15%. Ajuste se você souber o valor exato.';

  @override
  String get retake => 'Nova foto';

  @override
  String get photoFailed => 'Não foi possível carregar a foto. Tente outra.';

  @override
  String get decreaseSize => '10 ml a menos';

  @override
  String get increaseSize => '10 ml a mais';

  @override
  String get thoughtTitle => 'Pensamento do dia';

  @override
  String get thoughtContinue => 'Continuar';

  @override
  String get thoughtNotificationTitle => 'Seu pensamento do dia';

  @override
  String get thoughtChannelName => 'Pensamento do dia';

  @override
  String get thoughtChannelDescription =>
      'Toda manhã, um breve pensamento sobre a água e a gratidão';

  @override
  String get thoughtSetting => 'Pensamento do dia';

  @override
  String thoughtSettingSub(String time) {
    return 'Toda manhã às $time: um breve pensamento sobre a água e a gratidão. Ele também aparece na primeira vez que você abre o Wateroo no dia.';
  }
}
