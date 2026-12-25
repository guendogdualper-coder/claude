import 'dart:async';

import 'package:flutter/services.dart';
import 'package:material_ui/material_ui.dart';
import 'package:shared_preferences/shared_preferences.dart';

import 'l10n/app_localizations.dart';
import 'services/notification_service.dart';
import 'state/app_state.dart';
import 'ui/app_scope.dart';
import 'ui/screens/home_shell.dart';
import 'ui/screens/onboarding_screen.dart';
import 'ui/theme.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  // The layout is made for portrait (iOS: Info.plist says the same).
  await SystemChrome.setPreferredOrientations([DeviceOrientation.portraitUp]);
  final notifications = NotificationService();
  await notifications.init();
  final prefs = await SharedPreferences.getInstance();
  final state = AppState(prefs: prefs, scheduler: notifications);
  runApp(
    WaterooApp(
      state: state,
      requestPermission: notifications.requestPermission,
    ),
  );
}

class WaterooApp extends StatefulWidget {
  const WaterooApp({
    super.key,
    required this.state,
    required this.requestPermission,
    this.locale,
    this.photoPicker,
  });

  final AppState state;
  final Future<bool> Function() requestPermission;

  /// Forces a language (tests, screenshots). Normally the phone's language.
  final Locale? locale;

  /// Replaces the camera / photo library (tests, screenshots).
  final Future<Uint8List?> Function({required bool camera})? photoPicker;

  @override
  State<WaterooApp> createState() => _WaterooAppState();
}

class _WaterooAppState extends State<WaterooApp> with WidgetsBindingObserver {
  Timer? _ticker;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addObserver(this);
    // Refresh reminders on every start (they are planned 3 days ahead).
    widget.state.refresh();
    _startTicker();
  }

  /// Once a minute: keeps "next reminder" current and rolls over at midnight.
  void _startTicker() {
    _ticker?.cancel();
    _ticker = Timer.periodic(
      const Duration(minutes: 1),
      (_) => widget.state.tick(),
    );
  }

  @override
  void dispose() {
    _ticker?.cancel();
    WidgetsBinding.instance.removeObserver(this);
    super.dispose();
  }

  @override
  void didChangeAppLifecycleState(AppLifecycleState lifecycle) {
    if (lifecycle == AppLifecycleState.resumed) {
      // A new day may have started while the app was in the background.
      widget.state.refresh();
      _startTicker();
    } else if (lifecycle == AppLifecycleState.paused) {
      _ticker?.cancel();
    }
  }

  @override
  Widget build(BuildContext context) {
    return AppScope(
      state: widget.state,
      requestPermission: widget.requestPermission,
      photoPicker: widget.photoPicker,
      child: MaterialApp(
        onGenerateTitle: (_) => 'Wateroo',
        debugShowCheckedModeBanner: false,
        theme: buildTheme(),
        locale: widget.locale,
        supportedLocales: AppLocalizations.supportedLocales,
        localizationsDelegates: const [
          AppLocalizations.delegate,
          ...GlobalMaterialLocalizations.delegates,
        ],
        home: ListenableBuilder(
          listenable: widget.state,
          builder: (context, _) => widget.state.onboarded
              ? const HomeShell()
              : const OnboardingScreen(),
        ),
      ),
    );
  }
}
