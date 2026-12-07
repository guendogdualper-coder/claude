import 'package:material_ui/material_ui.dart';

import '../../logic/reminders.dart';
import '../app_scope.dart';
import '../texts.dart';
import '../theme.dart';
import '../widgets/glass.dart';
import 'today_screen.dart' show GoalStepper;

/// Four steps: welcome (with name), daily goal, reminders, ready.
class OnboardingScreen extends StatefulWidget {
  const OnboardingScreen({super.key});

  @override
  State<OnboardingScreen> createState() => _OnboardingScreenState();
}

class _OnboardingScreenState extends State<OnboardingScreen> {
  final _pages = PageController();
  late final _name = TextEditingController(
    text: AppScope.stateOf(context).name,
  );
  int _step = 0;
  int _goal = 2000;
  int _every = 60;
  bool _remindersOn = true;

  @override
  void dispose() {
    _pages.dispose();
    _name.dispose();
    super.dispose();
  }

  void _go(int step) {
    FocusScope.of(context).unfocus();
    setState(() => _step = step);
    _pages.animateToPage(
      step,
      duration: const Duration(milliseconds: 350),
      curve: Curves.easeOutCubic,
    );
  }

  Future<void> _allowNotifications() async {
    final granted = await AppScope.permissionOf(context)();
    if (!mounted) return;
    setState(() => _remindersOn = granted);
    _go(3);
  }

  Future<void> _finish() {
    return AppScope.stateOf(context).completeOnboarding(
      name: _name.text,
      goalMl: _goal,
      reminders: ReminderSettings(
        enabled: _remindersOn,
        mode: _every == 60 ? ReminderMode.hourly : ReminderMode.custom,
        intervalMinutes: _every == 60 ? 45 : _every,
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final dark = _step == 0 || _step == 3;
    return PopScope(
      // The system back gesture goes one step back instead of closing the app.
      canPop: _step == 0,
      onPopInvokedWithResult: (didPop, _) {
        if (!didPop && _step > 0) _go(_step - 1);
      },
      child: Scaffold(
        backgroundColor: dark ? WColors.deepWater : WColors.mist,
        body: SafeArea(
          child: Padding(
            padding: const EdgeInsets.fromLTRB(24, 16, 24, 24),
            child: Column(
              children: [
                _ProgressHeader(
                  step: _step,
                  dark: dark,
                  onBack: _step == 1 || _step == 2
                      ? () => _go(_step - 1)
                      : null,
                ),
                const SizedBox(height: 20),
                Expanded(
                  child: PageView(
                    controller: _pages,
                    physics: const NeverScrollableScrollPhysics(),
                    children: [
                      _Welcome(name: _name, onNext: () => _go(1)),
                      _GoalStep(
                        goal: _goal,
                        onChanged: (g) => setState(() => _goal = g),
                        onNext: () => _go(2),
                      ),
                      _ReminderStep(
                        name: _name.text.trim(),
                        every: _every,
                        onChanged: (m) => setState(() => _every = m),
                        onAllow: _allowNotifications,
                        onSkip: () {
                          setState(() => _remindersOn = false);
                          _go(3);
                        },
                      ),
                      _Ready(
                        goal: _goal,
                        every: _every,
                        remindersOn: _remindersOn,
                        onStart: _finish,
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

class _ProgressHeader extends StatelessWidget {
  const _ProgressHeader({
    required this.step,
    required this.dark,
    required this.onBack,
  });

  final int step;
  final bool dark;
  final VoidCallback? onBack;

  @override
  Widget build(BuildContext context) {
    final on = dark ? WColors.splash : WColors.actionBlue;
    final off = dark ? const Color(0xFF2C4C6E) : WColors.line;
    return SizedBox(
      height: 44,
      child: Row(
        children: [
          if (onBack != null) ...[
            IconButton.filledTonal(
              tooltip: context.l.back,
              onPressed: onBack,
              style: IconButton.styleFrom(backgroundColor: Colors.white),
              icon: const Icon(Icons.chevron_left_rounded),
            ),
            const SizedBox(width: 12),
          ],
          Expanded(
            child: Semantics(
              label: context.l.stepOf(step + 1, 4),
              excludeSemantics: true,
              child: Row(
                children: [
                  for (var i = 0; i < 4; i++) ...[
                    if (i > 0) const SizedBox(width: 6),
                    Expanded(
                      child: Container(
                        height: 4,
                        decoration: BoxDecoration(
                          color: i <= step ? on : off,
                          borderRadius: BorderRadius.circular(999),
                        ),
                      ),
                    ),
                  ],
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }
}

class _Welcome extends StatelessWidget {
  const _Welcome({required this.name, required this.onNext});

  final TextEditingController name;
  final VoidCallback onNext;

  @override
  Widget build(BuildContext context) {
    final l = context.l;
    const muted = Color(0xFFC8DFEE);
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Expanded(
          child: LayoutBuilder(
            builder: (context, c) => SingleChildScrollView(
              child: ConstrainedBox(
                constraints: BoxConstraints(minHeight: c.maxHeight),
                child: Column(
                  mainAxisAlignment: MainAxisAlignment.end,
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Center(
                      child: GlassView(fill: 0.6, size: 200, sparkle: true),
                    ),
                    const SizedBox(height: 24),
                    Text(
                      l.welcomeTitle,
                      style: display(40, color: Colors.white, height: 1.05),
                    ),
                    const SizedBox(height: 12),
                    Text(
                      l.welcomeBody,
                      style: body(17, color: muted, height: 1.5),
                    ),
                    const SizedBox(height: 12),
                    Row(
                      children: [
                        const Icon(
                          Icons.favorite_rounded,
                          size: 18,
                          color: Color(0xFFFF8FA8),
                        ),
                        const SizedBox(width: 8),
                        Expanded(
                          child: Text(
                            l.donationShort,
                            style: body(15, weight: 600, color: Colors.white),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 20),
                    Text(
                      l.nameLabel,
                      style: body(14, weight: 600, color: Colors.white),
                    ),
                    const SizedBox(height: 8),
                    TextField(
                      controller: name,
                      textCapitalization: TextCapitalization.words,
                      textInputAction: TextInputAction.done,
                      maxLength: 30,
                      style: body(17, color: WColors.deepWater),
                      decoration: InputDecoration(
                        hintText: l.nameHint,
                        hintStyle: body(17, color: WColors.textSubtle),
                        filled: true,
                        fillColor: Colors.white,
                        counterText: '',
                        border: OutlineInputBorder(
                          borderRadius: BorderRadius.circular(16),
                          borderSide: BorderSide.none,
                        ),
                      ),
                      onSubmitted: (_) => onNext(),
                    ),
                  ],
                ),
              ),
            ),
          ),
        ),
        const SizedBox(height: 16),
        PrimaryButton(
          label: l.getStarted,
          background: WColors.splash,
          foreground: WColors.deepWater,
          onPressed: onNext,
        ),
      ],
    );
  }
}

class _GoalStep extends StatelessWidget {
  const _GoalStep({
    required this.goal,
    required this.onChanged,
    required this.onNext,
  });

  final int goal;
  final ValueChanged<int> onChanged;
  final VoidCallback onNext;

  @override
  Widget build(BuildContext context) {
    final l = context.l;
    final presets = [
      (l.presetEasy, l.presetEasySub, 1500),
      (l.presetEveryday, l.presetEverydaySub, 2000),
      (l.presetActive, l.presetActiveSub, 2500),
      (l.presetPower, l.presetPowerSub, 3000),
    ];
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Expanded(
          child: ListView(
            children: [
              Text(l.goalQuestion, style: display(30, height: 1.15)),
              const SizedBox(height: 8),
              Text(l.goalSub, style: body(15, color: WColors.textMuted)),
              const SizedBox(height: 20),
              GoalStepper(value: goal, onChanged: onChanged),
              const SizedBox(height: 16),
              for (final (name, desc, ml) in presets)
                Padding(
                  padding: const EdgeInsets.only(bottom: 10),
                  child: _OptionTile(
                    selected: goal == ml,
                    onTap: () => onChanged(ml),
                    title: name,
                    subtitle: desc,
                    trailing: l.litersShort(context.liters(ml)),
                  ),
                ),
            ],
          ),
        ),
        const SizedBox(height: 12),
        PrimaryButton(label: l.continueButton, onPressed: onNext),
      ],
    );
  }
}

class _ReminderStep extends StatelessWidget {
  const _ReminderStep({
    required this.name,
    required this.every,
    required this.onChanged,
    required this.onAllow,
    required this.onSkip,
  });

  final String name;
  final int every;
  final ValueChanged<int> onChanged;
  final VoidCallback onAllow;
  final VoidCallback onSkip;

  @override
  Widget build(BuildContext context) {
    final l = context.l;
    const base = ReminderSettings();
    final preview = name.isEmpty ? l.reminderA : l.reminderANamed(name);
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Expanded(
          child: ListView(
            children: [
              Text(l.remindQuestion, style: display(30, height: 1.15)),
              const SizedBox(height: 8),
              Text(
                l.remindSub(
                  context.hour(base.fromHour),
                  context.hour(base.toHour),
                ),
                style: body(15, color: WColors.textMuted),
              ),
              const SizedBox(height: 20),
              for (final m in const [60, 45, 30, 90])
                Padding(
                  padding: const EdgeInsets.only(bottom: 10),
                  child: _OptionTile(
                    selected: every == m,
                    onTap: () => onChanged(m),
                    title: m == 60 ? l.everyHour : l.everyNMinutes(m),
                    subtitle: l.aboutPerDay(
                      base
                          .copyWith(
                            mode: ReminderMode.custom,
                            intervalMinutes: m,
                          )
                          .perDay,
                    ),
                  ),
                ),
              const SizedBox(height: 8),
              Text(
                l.previewLabel,
                style: body(13, weight: 600, color: WColors.textSubtle),
              ),
              const SizedBox(height: 8),
              Container(
                padding: const EdgeInsets.all(14),
                decoration: BoxDecoration(
                  color: Colors.white,
                  borderRadius: BorderRadius.circular(20),
                ),
                child: Row(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Container(
                      width: 40,
                      height: 40,
                      decoration: BoxDecoration(
                        color: WColors.deepWater,
                        borderRadius: BorderRadius.circular(10),
                      ),
                      child: const GlassView(fill: 0.6, size: 40),
                    ),
                    const SizedBox(width: 12),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text('Wateroo', style: body(14, weight: 600)),
                          Text(
                            preview,
                            style: body(14, color: WColors.textMuted),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
        const SizedBox(height: 12),
        PrimaryButton(label: l.allowNotifications, onPressed: onAllow),
        TextButton(
          onPressed: onSkip,
          style: TextButton.styleFrom(minimumSize: const Size.fromHeight(48)),
          child: Text(
            l.notNow,
            style: body(15, weight: 500, color: WColors.actionBlue),
          ),
        ),
      ],
    );
  }
}

class _Ready extends StatelessWidget {
  const _Ready({
    required this.goal,
    required this.every,
    required this.remindersOn,
    required this.onStart,
  });

  final int goal;
  final int every;
  final bool remindersOn;
  final VoidCallback onStart;

  @override
  Widget build(BuildContext context) {
    final l = context.l;
    const muted = Color(0xFFC8DFEE);
    const base = ReminderSettings();
    final from = context.hour(base.fromHour), to = context.hour(base.toHour);
    final rows = [
      (l.dailyGoal, '${context.ml(goal)} ml'),
      (
        l.remindersTitle,
        !remindersOn
            ? l.readyRemindersOff
            : every == 60
            ? l.readyEveryHour(from, to)
            : l.readyEveryN(every, from, to),
      ),
      (l.levelWord, l.levelWithTitle(1, context.levelTitle(1))),
    ];
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Expanded(
          child: ListView(
            children: [
              const Center(child: GlassView(fill: 0, size: 150)),
              Text(
                l.readyTitle,
                textAlign: TextAlign.center,
                style: display(34, color: Colors.white),
              ),
              const SizedBox(height: 8),
              Text(
                l.readySub,
                textAlign: TextAlign.center,
                style: body(16, color: muted),
              ),
              const SizedBox(height: 20),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 18),
                decoration: BoxDecoration(
                  color: const Color(0xFF17375A),
                  borderRadius: BorderRadius.circular(20),
                ),
                child: Column(
                  children: [
                    for (final (i, (label, value)) in rows.indexed)
                      Container(
                        constraints: const BoxConstraints(minHeight: 52),
                        padding: const EdgeInsets.symmetric(vertical: 10),
                        decoration: BoxDecoration(
                          border: i < rows.length - 1
                              ? const Border(
                                  bottom: BorderSide(
                                    color: WColors.deepWaterLight,
                                  ),
                                )
                              : null,
                        ),
                        child: Row(
                          children: [
                            Text(label, style: body(15, color: muted)),
                            const SizedBox(width: 12),
                            Expanded(
                              child: Text(
                                value,
                                textAlign: TextAlign.end,
                                style: body(
                                  15,
                                  weight: 600,
                                  color: Colors.white,
                                ),
                              ),
                            ),
                          ],
                        ),
                      ),
                  ],
                ),
              ),
              const SizedBox(height: 16),
              Container(
                padding: const EdgeInsets.all(16),
                decoration: BoxDecoration(
                  color: WColors.sparkle,
                  borderRadius: BorderRadius.circular(20),
                ),
                child: Row(
                  children: [
                    const Icon(Icons.star_rounded, color: WColors.deepWater),
                    const SizedBox(width: 12),
                    Expanded(
                      child: Text(
                        l.firstBadgeWaiting(context.badgeName('first_glass')),
                        style: body(14, height: 1.4),
                      ),
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
        const SizedBox(height: 12),
        PrimaryButton(
          label: l.startFirstGlass,
          background: WColors.splash,
          foreground: WColors.deepWater,
          onPressed: onStart,
        ),
      ],
    );
  }
}

class _OptionTile extends StatelessWidget {
  const _OptionTile({
    required this.selected,
    required this.onTap,
    required this.title,
    required this.subtitle,
    this.trailing,
  });

  final bool selected;
  final VoidCallback onTap;
  final String title;
  final String subtitle;
  final String? trailing;

  @override
  Widget build(BuildContext context) {
    return Semantics(
      selected: selected,
      button: true,
      child: Material(
        color: selected ? WColors.ice : Colors.white,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(16),
          side: BorderSide(
            color: selected ? WColors.actionBlue : WColors.line,
            width: selected ? 2 : 1.5,
          ),
        ),
        child: InkWell(
          borderRadius: BorderRadius.circular(16),
          onTap: onTap,
          child: Padding(
            padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 12),
            child: Row(
              children: [
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(title, style: body(16, weight: 600)),
                      Text(subtitle, style: body(13, color: WColors.textMuted)),
                    ],
                  ),
                ),
                if (trailing != null) ...[
                  const SizedBox(width: 8),
                  Text(trailing!, style: body(16, weight: 600)),
                ],
              ],
            ),
          ),
        ),
      ),
    );
  }
}
