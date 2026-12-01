/// App-wide settings that change between releases or editions.
library;

/// Shown in Settings. Keep in sync with `version:` in pubspec.yaml.
const String appVersion = '1.0.0';

/// The Wateroo homepage: GitHub Pages of the `wateroo` repository, which
/// holds the files from `docs/`. Change this once you have your own domain.
const String websiteUrl = 'https://guendogdualper-coder.github.io/wateroo/';
const String privacyUrl = '${websiteUrl}privacy.html';
const String imprintUrl = '${websiteUrl}imprint.html';

/// The personal "Seda edition": build with
/// `flutter build ... --dart-define=SEDA_EDITION=true`.
/// It greets Seda by name and shows the love notes from personal.dart.
/// The public App Store build leaves this off.
const bool sedaEdition = bool.fromEnvironment('SEDA_EDITION');
