import 'package:material_ui/material_ui.dart';

import '../app_scope.dart';
import '../texts.dart';
import 'daily_thought.dart';
import 'reminders_screen.dart';
import 'rewards_screen.dart';
import 'today_screen.dart';

/// Bottom navigation: Today · Reminders · Rewards.
class HomeShell extends StatefulWidget {
  const HomeShell({super.key});

  @override
  State<HomeShell> createState() => _HomeShellState();
}

class _HomeShellState extends State<HomeShell> {
  int _tab = 0;
  bool _thoughtOpen = false;

  /// Once a day, the first time the app is opened: the thought of the day.
  void _maybeShowThought() {
    if (_thoughtOpen || !AppScope.stateOf(context).thoughtDue) return;
    _thoughtOpen = true;
    WidgetsBinding.instance.addPostFrameCallback((_) async {
      if (!mounted) return;
      await showDailyThought(context);
      _thoughtOpen = false;
    });
  }

  @override
  Widget build(BuildContext context) {
    final l = context.l;
    _maybeShowThought();
    return PopScope(
      // Android back from another tab returns to Today before leaving.
      canPop: _tab == 0,
      onPopInvokedWithResult: (didPop, _) {
        if (!didPop) setState(() => _tab = 0);
      },
      child: Scaffold(
        body: IndexedStack(
          index: _tab,
          children: [
            TodayScreen(onOpenRewards: () => setState(() => _tab = 2)),
            const RemindersScreen(),
            const RewardsScreen(),
          ],
        ),
        bottomNavigationBar: NavigationBar(
          selectedIndex: _tab,
          onDestinationSelected: (i) => setState(() => _tab = i),
          destinations: [
            NavigationDestination(
              icon: const Icon(Icons.local_drink_outlined),
              selectedIcon: const Icon(Icons.local_drink),
              label: l.tabToday,
            ),
            NavigationDestination(
              icon: const Icon(Icons.notifications_none_rounded),
              selectedIcon: const Icon(Icons.notifications_rounded),
              label: l.tabReminders,
            ),
            NavigationDestination(
              icon: const Icon(Icons.star_outline_rounded),
              selectedIcon: const Icon(Icons.star_rounded),
              label: l.tabRewards,
            ),
          ],
        ),
      ),
    );
  }
}
