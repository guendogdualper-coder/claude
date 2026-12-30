// ignore: unused_import
import 'package:intl/intl.dart' as intl;

import 'app_localizations.dart';

// ignore_for_file: type=lint

/// The translations for Turkish (`tr`).
class AppLocalizationsTr extends AppLocalizations {
  AppLocalizationsTr([String locale = 'tr']) : super(locale);

  @override
  String get tabToday => 'Bugün';

  @override
  String get tabReminders => 'Hatırlatmalar';

  @override
  String get tabRewards => 'Ödüller';

  @override
  String get greetingMorning => 'Günaydın';

  @override
  String get greetingAfternoon => 'İyi günler';

  @override
  String get greetingEvening => 'İyi akşamlar';

  @override
  String get greetingNight => 'Hâlâ uyanıksın';

  @override
  String greetingWithName(String greeting, String name) {
    return '$greeting, $name';
  }

  @override
  String get todayTitle => 'Bugün';

  @override
  String levelChip(int level) {
    return 'Seviye $level';
  }

  @override
  String streakChip(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count günlük seri',
      one: '1 günlük seri',
      zero: 'Bugün seriye başla',
    );
    return '$_temp0';
  }

  @override
  String get remindersOffChip => 'Hatırlatmalar kapalı';

  @override
  String get noRemindersPlanned => 'Planlı hatırlatma yok';

  @override
  String get doneForToday => 'Bugünlük tamam';

  @override
  String nextReminder(String time) {
    return 'Sonraki hatırlatma: $time';
  }

  @override
  String ofGoal(String goal, int percent) {
    return 'Hedef $goal ml · %$percent';
  }

  @override
  String get editGoal => 'Günlük hedefi düzenle';

  @override
  String get glassFullGreatJob => 'Bardak doldu! Harikasın.';

  @override
  String get addDrink => 'İçecek ekle';

  @override
  String get undoLast => 'Sonuncuyu geri al';

  @override
  String drinkLogged(String ml, int xp) {
    return '+$ml ml · +$xp XP';
  }

  @override
  String get undo => 'Geri al';

  @override
  String glassSemantics(int percent) {
    return 'Bardak %$percent dolu';
  }

  @override
  String get celebrateGlassFull => 'Bardak doldu!';

  @override
  String celebrateGlassFullSub(int xp) {
    return 'Günlük hedefe ulaştın · +$xp XP bonus';
  }

  @override
  String get celebrateLevelUp => 'Seviye atladın!';

  @override
  String celebrateLevelUpSub(int level, String title) {
    return 'Seviye $level · $title';
  }

  @override
  String get celebrateNewBadge => 'Yeni rozet';

  @override
  String get keepGoing => 'Böyle devam';

  @override
  String noteTitle(int number) {
    return 'Not #$number';
  }

  @override
  String get dailyGoal => 'Günlük hedef';

  @override
  String get mlPerDay => 'ml / gün';

  @override
  String get save => 'Kaydet';

  @override
  String get cancel => 'Vazgeç';

  @override
  String get decreaseGoal => '250 ml azalt';

  @override
  String get increaseGoal => '250 ml artır';

  @override
  String get remindersTitle => 'Hatırlatmalar';

  @override
  String get remindMeToDrink => 'Su içmeyi hatırlat';

  @override
  String remindersPerDay(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Günde yaklaşık $count hatırlatma',
      one: 'Günde yaklaşık 1 hatırlatma',
    );
    return '$_temp0';
  }

  @override
  String get remindersAreOff => 'Hatırlatmalar kapalı';

  @override
  String get howOften => 'Ne sıklıkla';

  @override
  String get everyHour => 'Her saat';

  @override
  String get customInterval => 'Özel';

  @override
  String get everyMinutesLabel => 'Her … dakikada bir';

  @override
  String minutesShort(int count) {
    return '$count dk';
  }

  @override
  String get activeHours => 'Aktif saatler';

  @override
  String get fromLabel => 'Başlangıç';

  @override
  String get untilLabel => 'Bitiş';

  @override
  String get startEarlier => 'Daha erken başla';

  @override
  String get startLater => 'Daha geç başla';

  @override
  String get endEarlier => 'Daha erken bitir';

  @override
  String get endLater => 'Daha geç bitir';

  @override
  String get pauseWhenFull => 'Bardak dolunca duraklat';

  @override
  String get pauseWhenFullSub => 'Hedefine ulaşınca başka hatırlatma gelmez';

  @override
  String get notificationsBlocked =>
      'Wateroo için bildirimler kapalı. Telefonunun ayarlarından izin verebilirsin.';

  @override
  String get rewardsTitle => 'Ödüller';

  @override
  String levelLabel(int level) {
    return 'SEVİYE $level';
  }

  @override
  String xpProgress(int current, int total, int remaining, String next) {
    return '$current / $total XP · $next için $remaining XP kaldı';
  }

  @override
  String get xpToNextLevel => 'Sonraki seviyeye kalan XP';

  @override
  String streakTitle(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count günlük seri',
      one: '1 günlük seri',
      zero: 'Henüz seri yok',
    );
    return '$_temp0';
  }

  @override
  String bestStreak(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Rekor: $count gün',
      one: 'Rekor: 1 gün',
    );
    return '$_temp0';
  }

  @override
  String get todayShort => 'Bugün';

  @override
  String dayGoalReached(String day) {
    return '$day: hedefe ulaşıldı';
  }

  @override
  String dayGoalNotReached(String day) {
    return '$day: hedefe ulaşılmadı';
  }

  @override
  String badgesCount(int count, int total) {
    return 'Rozetler · $count / $total';
  }

  @override
  String badgeUnlocked(String name, String date) {
    return '$name, açıldı: $date';
  }

  @override
  String badgeLocked(String name, String hint) {
    return '$name, kilitli: $hint';
  }

  @override
  String notesHeader(int count, int total) {
    return 'Notlar · $count / $total';
  }

  @override
  String get notesExplain =>
      'Bardağının dolduğu her gün yeni bir notun kilidi açılır.';

  @override
  String noteLockedToday(int number) {
    return 'Not #$number, bugün bardağın dolunca açılacak.';
  }

  @override
  String noteLockedTomorrow(int number) {
    return 'Not #$number, yarın bardağın dolunca açılacak.';
  }

  @override
  String get badgeFirstGlass => 'İlk Bardak';

  @override
  String get badgeFirstGlassHint => 'İlk içeceğini kaydet';

  @override
  String get badgeGlassFull => 'Bardak Doldu';

  @override
  String get badgeGlassFullHint => 'Günlük hedefine ulaş';

  @override
  String get badgeEarlyBird => 'Erkenci Kuş';

  @override
  String get badgeEarlyBirdHint => 'Saat 9\'dan önce su iç';

  @override
  String get badgeStreak3 => '3 Günlük Seri';

  @override
  String get badgeStreak3Hint => '3 gün üst üste hedefe ulaş';

  @override
  String get badgeStreak7 => '7 Günlük Seri';

  @override
  String get badgeStreak7Hint => '7 gün üst üste hedefe ulaş';

  @override
  String get badgeStreak30 => '30 Gün Efsanesi';

  @override
  String get badgeStreak30Hint => '30 gün üst üste hedefe ulaş';

  @override
  String get level1 => 'Minik Damla';

  @override
  String get level2 => 'Şıpır Şıpır';

  @override
  String get level3 => 'İlk Dalga';

  @override
  String get level4 => 'Akan Dere';

  @override
  String get level5 => 'Hidro Pro';

  @override
  String get level6 => 'Bardak Ustası';

  @override
  String get level7 => 'Nehir Koşucusu';

  @override
  String get level8 => 'Okyanus Bekçisi';

  @override
  String get level9 => 'Wateroo Efsanesi';

  @override
  String get note1 => 'Başardın! Bardak doldu – bugün kendine iyi baktın.';

  @override
  String get note2 => 'Suyunu içtin, keyfin yerinde. Harika bir gün.';

  @override
  String get note3 => 'İki gündür bardağın dolu. Bir alışkanlık doğuyor.';

  @override
  String get note4 => 'Vücudun sana teşekkür ediyor. Her bardak önemli.';

  @override
  String get note5 => 'Beş dolu bardak! Çok iyi gidiyorsun.';

  @override
  String get note6 => 'Küçük adımlar, büyük fark. Böyle devam.';

  @override
  String get note7 => 'Harikasın. Yarın aynı saatte?';

  @override
  String get note8 => 'Su: günün en kolay zaferi – ve sen kazandın.';

  @override
  String get note9 => 'Dokuz gün! Wateroo seninle gurur duyuyor.';

  @override
  String get note10 =>
      'On dolu bardak. Gerçek bir Wateroo Efsanesi olma yolundasın.';

  @override
  String get welcomeTitle => 'Wateroo ile tanış';

  @override
  String get welcomeBody =>
      'Susamış küçük dostun. Nazik hatırlatmalar, sen içtikçe dolan bir bardak – ve her dolduğunda küçük bir sürpriz.';

  @override
  String get nameLabel => 'Wateroo sana nasıl seslensin?';

  @override
  String get nameHint => 'Adın (isteğe bağlı)';

  @override
  String get getStarted => 'Başlayalım';

  @override
  String get back => 'Geri';

  @override
  String stepOf(int step, int total) {
    return 'Adım $step / $total';
  }

  @override
  String get goalQuestion => 'Bardağın her gün ne kadar dolsun?';

  @override
  String get goalSub =>
      'Günlük bir hedef seç. İstediğin zaman değiştirebilirsin.';

  @override
  String get presetEasy => 'Kolay başlangıç';

  @override
  String get presetEasySub => 'Önce alışkanlık edin';

  @override
  String get presetEveryday => 'Gündelik';

  @override
  String get presetEverydaySub => 'Sağlam bir günlük rutin';

  @override
  String get presetActive => 'Aktif';

  @override
  String get presetActiveSub => 'Spor ya da sıcak bir gün';

  @override
  String get presetPower => 'Enerjik';

  @override
  String get presetPowerSub => 'Bol hareket';

  @override
  String get continueButton => 'Devam';

  @override
  String litersShort(String liters) {
    return '$liters L';
  }

  @override
  String get remindQuestion => 'Wateroo sana ne zaman hatırlatsın?';

  @override
  String remindSub(String from, String to) {
    return '$from ile $to arasında. Bunu daha sonra Hatırlatmalar\'dan ayarlayabilirsin.';
  }

  @override
  String everyNMinutes(int count) {
    return '$count dakikada bir';
  }

  @override
  String aboutPerDay(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'günde yaklaşık $count kez',
      one: 'günde yaklaşık 1 kez',
    );
    return '$_temp0';
  }

  @override
  String get previewLabel => 'Hatırlatmaların böyle görünecek';

  @override
  String get allowNotifications => 'Bildirimlere izin ver';

  @override
  String get notNow => 'Şimdi değil';

  @override
  String get readyTitle => 'Her şey hazır!';

  @override
  String get readySub => 'Bardağın boş ve hazır. Hadi dolduralım.';

  @override
  String get readyRemindersOff => 'Kapalı – istediğin zaman aç';

  @override
  String readyEveryHour(String from, String to) {
    return 'Her saat, $from – $to';
  }

  @override
  String readyEveryN(int count, String from, String to) {
    return '$count dk\'da bir, $from – $to';
  }

  @override
  String get levelWord => 'Seviye';

  @override
  String levelWithTitle(int level, String title) {
    return '$level · $title';
  }

  @override
  String firstBadgeWaiting(String badge) {
    return 'İlk rozetin seni bekliyor: “$badge” rozetini açmak için ilk bardağını kaydet.';
  }

  @override
  String get startFirstGlass => 'İlk bardağıma başla';

  @override
  String get reminderA => 'Su içme zamanı! Bardağın seni bekliyor.';

  @override
  String reminderANamed(String name) {
    return '$name, su içme zamanı! Bardağın seni bekliyor.';
  }

  @override
  String get reminderB =>
      'Şimdi bir bardak su? Gelecekteki sen teşekkür ediyor.';

  @override
  String reminderBNamed(String name) {
    return '$name, şimdi bir bardak su? Gelecekteki sen teşekkür ediyor.';
  }

  @override
  String get reminderC => 'Serini bozma – bir bardak su iç!';

  @override
  String get reminderD =>
      'Kısa mola: bir bardak su, sonra kaldığın yerden devam.';

  @override
  String get channelName => 'Su içme hatırlatmaları';

  @override
  String get channelDescription => 'Su içmen için nazik hatırlatmalar';

  @override
  String get settingsTitle => 'Ayarlar';

  @override
  String get yourName => 'Adın';

  @override
  String get nameNotSet => 'Belirlenmedi';

  @override
  String get privacyPolicy => 'Gizlilik politikası';

  @override
  String get imprint => 'Künye ve iletişim';

  @override
  String get dataNote =>
      'Tüm verilerin bu cihazda kalır. Wateroo\'da hesap, reklam ve takip yok.';

  @override
  String get medicalDisclaimer =>
      'Wateroo, düzenli su içme alışkanlığı edinmene yardımcı olur. Tıbbi bir uygulama değildir – sağlıkla ilgili soruların varsa lütfen bir doktora danış.';

  @override
  String version(String version) {
    return 'Sürüm $version';
  }

  @override
  String get deleteAllData => 'Tüm verileri sil';

  @override
  String get deleteConfirmTitle => 'Tüm veriler silinsin mi?';

  @override
  String get deleteConfirmBody =>
      'İlerlemen, rozetlerin ve ayarların bu cihazdan silinecek. Bu işlem geri alınamaz.';

  @override
  String get delete => 'Sil';

  @override
  String get linkFailed => 'Sayfa açılamadı. Lütfen daha sonra tekrar dene.';

  @override
  String get myGlasses => 'Bardaklarım';

  @override
  String get addGlass => 'Bardak ekle';

  @override
  String get addGlassTitle => 'Yeni bardak';

  @override
  String get measureWithCamera => 'Kamerayla ölç';

  @override
  String get measureWithCameraSub => 'Cetvel yerine banka kartıyla fotoğraf';

  @override
  String get enterSize => 'Hacmi gir';

  @override
  String get enterSizeSub => 'İçine ne kadar sığdığını biliyorsan';

  @override
  String get glassName => 'Ad';

  @override
  String get glassNameHint => 'ör. En sevdiğim bardak';

  @override
  String get defaultGlassName => 'Bardağım';

  @override
  String get saveGlass => 'Bardağı kaydet';

  @override
  String deleteGlass(String name) {
    return 'Sil: $name';
  }

  @override
  String get measureTitle => 'Bardak ölç';

  @override
  String get measureIntro =>
      'Bir banka kartını bardağın hemen yanına dik koy; kameraya bardakla aynı uzaklıkta olsun. Fotoğrafı tam yandan çek, telefon bardağın hizasında olsun.';

  @override
  String get measureCardNote =>
      'Banka kartı boyutundaki her kart olur (85,6 × 54 mm).';

  @override
  String get photoStaysOnPhone => 'Fotoğraf telefonunda kalır ve kaydedilmez.';

  @override
  String get takePhoto => 'Fotoğraf çek';

  @override
  String get choosePhoto => 'Fotoğraf seç';

  @override
  String get stepCard => 'Kartı işaretle';

  @override
  String get stepCardHint =>
      'İki noktayı kartın uzun kenarının iki ucuna sürükle.';

  @override
  String get stepGlass => 'Bardağı işaretle';

  @override
  String get stepGlassHint =>
      'Dört noktayı bardağın iç kenarlarına taşı: üsttekileri ağzına, alttakileri dibine.';

  @override
  String get next => 'İleri';

  @override
  String get measureResultTitle => 'Bardağının hacmi yaklaşık';

  @override
  String get measureAccuracy =>
      'Bu bir tahmin, yaklaşık ±%15. Doğrusunu biliyorsan düzelt.';

  @override
  String get retake => 'Yeni fotoğraf';

  @override
  String get photoFailed => 'Fotoğraf yüklenemedi. Lütfen başka bir tane dene.';

  @override
  String get decreaseSize => '10 ml azalt';

  @override
  String get increaseSize => '10 ml artır';

  @override
  String get thoughtTitle => 'Günün düşüncesi';

  @override
  String get thoughtContinue => 'Devam';

  @override
  String get thoughtNotificationTitle => 'Bugünün düşüncesi';

  @override
  String get thoughtChannelName => 'Günün düşüncesi';

  @override
  String get thoughtChannelDescription =>
      'Her sabah su ve şükran üzerine kısa bir düşünce';

  @override
  String get thoughtSetting => 'Günün düşüncesi';

  @override
  String thoughtSettingSub(String time) {
    return 'Her sabah (saat $time) su ve şükran üzerine kısa bir düşünce. Wateroo’yu gün içinde ilk açtığında da görünür.';
  }
}
