import 'package:material_ui/material_ui.dart';

/// Wateroo's look: calm, light and clean – grouped lists on a soft grey
/// ground, white cards, one accent colour and the water blue.
abstract final class WColors {
  /// Page background (grouped background).
  static const ground = Color(0xFFF2F2F7);
  static const card = Color(0xFFFFFFFF);

  /// Text: primary, secondary (≥ 4.5:1 on white and on [ground]).
  static const label = Color(0xFF1C1C1E);
  static const secondary = Color(0xFF6C6C70);

  /// Icons and hairlines only – too light for small text.
  static const tertiary = Color(0xFF8E8E93);
  static const separator = Color(0xFFE3E3E8);
  static const fill = Color(0xFFEDEDF0);

  /// Interactive accent and its light tint.
  static const accent = Color(0xFF0071E3);
  static const accentTint = Color(0xFFE6F0FC);

  /// The water in the glass.
  static const water = Color(0xFF3CC8F0);
  static const success = Color(0xFF248A3D);
  static const switchOn = Color(0xFF34C759);
  static const sparkle = Color(0xFFFFC300);
  static const heart = Color(0xFFFF375F);
  static const danger = Color(0xFFD70015);

  /// The app icon's background (only for the icon and the brand mark).
  static const brandNavy = Color(0xFF0E2A47);
}

FontWeight _weight(int w) => FontWeight.values[(w ~/ 100) - 1];

/// Body text (Inter 400–600).
TextStyle body(
  double size, {
  int weight = 400,
  Color color = WColors.label,
  double? height,
}) => TextStyle(
  fontFamily: 'Inter',
  fontSize: size,
  fontWeight: _weight(weight),
  color: color,
  height: height,
  letterSpacing: size >= 20 ? -0.2 : null,
);

/// Titles and big numbers (Inter Bold, tighter tracking at large sizes).
TextStyle display(
  double size, {
  int weight = 700,
  Color color = WColors.label,
  double? height,
}) => TextStyle(
  fontFamily: 'Inter',
  fontSize: size,
  fontWeight: _weight(weight),
  color: color,
  height: height,
  letterSpacing: -0.022 * size,
);

ThemeData buildTheme() {
  final scheme = ColorScheme.fromSeed(
    seedColor: WColors.accent,
    primary: WColors.accent,
    surface: WColors.card,
  );
  return ThemeData(
    useMaterial3: true,
    colorScheme: scheme,
    scaffoldBackgroundColor: WColors.ground,
    fontFamily: 'Inter',
    dividerTheme: const DividerThemeData(
      color: WColors.separator,
      thickness: 0.6,
      space: 0.6,
    ),
    appBarTheme: AppBarTheme(
      backgroundColor: WColors.ground,
      surfaceTintColor: Colors.transparent,
      scrolledUnderElevation: 0,
      elevation: 0,
      foregroundColor: WColors.accent,
      titleTextStyle: body(17, weight: 600),
      centerTitle: true,
    ),
    navigationBarTheme: NavigationBarThemeData(
      backgroundColor: WColors.card,
      surfaceTintColor: Colors.transparent,
      indicatorColor: Colors.transparent,
      height: 64,
      iconTheme: WidgetStateProperty.resolveWith(
        (s) => IconThemeData(
          size: 26,
          color: s.contains(WidgetState.selected)
              ? WColors.accent
              : WColors.tertiary,
        ),
      ),
      labelTextStyle: WidgetStateProperty.resolveWith(
        (s) => body(
          11,
          weight: 500,
          color: s.contains(WidgetState.selected)
              ? WColors.accent
              : WColors.secondary,
        ),
      ),
    ),
    switchTheme: SwitchThemeData(
      trackColor: WidgetStateProperty.resolveWith(
        (s) =>
            s.contains(WidgetState.selected) ? WColors.switchOn : WColors.fill,
      ),
      thumbColor: const WidgetStatePropertyAll(Colors.white),
      trackOutlineColor: const WidgetStatePropertyAll(Colors.transparent),
    ),
    bottomSheetTheme: const BottomSheetThemeData(
      backgroundColor: WColors.card,
      surfaceTintColor: Colors.transparent,
      showDragHandle: true,
      dragHandleColor: WColors.separator,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
      ),
    ),
    dialogTheme: DialogThemeData(
      backgroundColor: WColors.card,
      surfaceTintColor: Colors.transparent,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
      titleTextStyle: body(17, weight: 600),
      contentTextStyle: body(15, color: WColors.secondary, height: 1.4),
    ),
    snackBarTheme: SnackBarThemeData(
      behavior: SnackBarBehavior.floating,
      backgroundColor: WColors.label,
      contentTextStyle: body(14, color: Colors.white),
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
      showCloseIcon: true,
      closeIconColor: Colors.white,
    ),
    inputDecorationTheme: InputDecorationTheme(
      filled: true,
      fillColor: WColors.fill,
      hintStyle: body(17, color: WColors.secondary),
      border: OutlineInputBorder(
        borderRadius: BorderRadius.circular(12),
        borderSide: BorderSide.none,
      ),
      contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
    ),
  );
}

/// Large page title, Apple style: small grey line above a big bold title.
class PageTitle extends StatelessWidget {
  const PageTitle({
    super.key,
    required this.title,
    this.overline,
    this.trailing,
  });

  final String title;
  final String? overline;
  final Widget? trailing;

  @override
  Widget build(BuildContext context) {
    return Row(
      crossAxisAlignment: CrossAxisAlignment.end,
      children: [
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              if (overline != null)
                Text(
                  overline!,
                  style: body(15, weight: 500, color: WColors.secondary),
                ),
              Text(title, style: display(34, height: 1.15)),
            ],
          ),
        ),
        ?trailing,
      ],
    );
  }
}

/// Small grey heading above a group.
class GroupHeader extends StatelessWidget {
  const GroupHeader(this.text, {super.key});

  final String text;

  @override
  Widget build(BuildContext context) => Padding(
    padding: const EdgeInsets.fromLTRB(16, 24, 16, 8),
    // No toUpperCase(): it is not language-aware (Turkish i → İ).
    child: Text(text, style: body(14, weight: 600, color: WColors.secondary)),
  );
}

/// Small grey text under a group.
class GroupFooter extends StatelessWidget {
  const GroupFooter(this.text, {super.key});

  final String text;

  @override
  Widget build(BuildContext context) => Padding(
    padding: const EdgeInsets.fromLTRB(16, 8, 16, 0),
    child: Text(text, style: body(13, color: WColors.secondary, height: 1.4)),
  );
}

/// An inset grouped list: white rounded block, hairlines between rows.
class Group extends StatelessWidget {
  const Group({super.key, required this.children});

  final List<Widget> children;

  @override
  Widget build(BuildContext context) {
    return Material(
      color: WColors.card,
      clipBehavior: Clip.antiAlias,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
      child: Column(
        children: [
          for (var i = 0; i < children.length; i++) ...[
            if (i > 0) const Divider(indent: 16),
            children[i],
          ],
        ],
      ),
    );
  }
}

/// White rounded card for content blocks.
class CardBox extends StatelessWidget {
  const CardBox({
    super.key,
    required this.child,
    this.padding = const EdgeInsets.all(20),
  });

  final Widget child;
  final EdgeInsetsGeometry padding;

  @override
  Widget build(BuildContext context) => Container(
    width: double.infinity,
    padding: padding,
    decoration: BoxDecoration(
      color: WColors.card,
      borderRadius: BorderRadius.circular(20),
    ),
    child: child,
  );
}

/// Big primary button used across the app.
class PrimaryButton extends StatelessWidget {
  const PrimaryButton({
    super.key,
    required this.label,
    required this.onPressed,
    this.icon,
  });

  final String label;
  final VoidCallback? onPressed;
  final IconData? icon;

  @override
  Widget build(BuildContext context) {
    final style = FilledButton.styleFrom(
      backgroundColor: WColors.accent,
      foregroundColor: Colors.white,
      minimumSize: const Size.fromHeight(52),
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
      textStyle: body(17, weight: 600),
      elevation: 0,
    );
    return icon == null
        ? FilledButton(style: style, onPressed: onPressed, child: Text(label))
        : FilledButton.icon(
            style: style,
            onPressed: onPressed,
            icon: Icon(icon),
            label: Text(label),
          );
  }
}

/// Plain text button in the accent colour (iOS-style "secondary" action).
class QuietButton extends StatelessWidget {
  const QuietButton({super.key, required this.label, required this.onPressed});

  final String label;
  final VoidCallback? onPressed;

  @override
  Widget build(BuildContext context) => TextButton(
    onPressed: onPressed,
    style: TextButton.styleFrom(
      foregroundColor: WColors.accent,
      minimumSize: const Size.fromHeight(48),
      textStyle: body(17, weight: 500),
    ),
    child: Text(label),
  );
}
