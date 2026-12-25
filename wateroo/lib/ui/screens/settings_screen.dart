import 'package:material_ui/material_ui.dart';
import 'package:url_launcher/url_launcher.dart';

import '../../config.dart';
import '../app_scope.dart';
import '../texts.dart';
import '../theme.dart';
import 'glasses.dart';
import 'today_screen.dart' show editGoal;

/// Name, goal, glasses, legal links and "delete all data" – a grouped list.
class SettingsScreen extends StatelessWidget {
  const SettingsScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final state = AppScope.stateOf(context);
    final l = context.l;
    Widget chevron() =>
        const Icon(Icons.chevron_right_rounded, color: WColors.tertiary);
    Widget value(String v) =>
        Text(v, style: body(17, color: WColors.secondary));

    return Scaffold(
      appBar: AppBar(title: Text(l.settingsTitle)),
      body: SafeArea(
        child: ListView(
          padding: const EdgeInsets.fromLTRB(20, 8, 20, 28),
          children: [
            Group(
              children: [
                ListTile(
                  title: Text(l.yourName, style: body(17)),
                  trailing: Row(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      value(state.name.isEmpty ? l.nameNotSet : state.name),
                      chevron(),
                    ],
                  ),
                  onTap: () => _editName(context),
                ),
                ListTile(
                  title: Text(l.dailyGoal, style: body(17)),
                  trailing: Row(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      value('${context.ml(state.goalMl)} ml'),
                      chevron(),
                    ],
                  ),
                  onTap: () => editGoal(context),
                ),
              ],
            ),
            GroupHeader(l.myGlasses),
            Group(
              children: [
                for (final g in state.glasses)
                  ListTile(
                    leading: const Icon(
                      Icons.local_drink_outlined,
                      color: WColors.accent,
                    ),
                    title: Text(g.name, style: body(17)),
                    subtitle: Text(
                      '${context.ml(g.ml)} ml',
                      style: body(14, color: WColors.secondary),
                    ),
                    trailing: IconButton(
                      tooltip: l.deleteGlass(g.name),
                      onPressed: () => state.removeGlass(g.id),
                      icon: const Icon(
                        Icons.remove_circle_outline_rounded,
                        color: WColors.danger,
                      ),
                    ),
                  ),
                ListTile(
                  leading: const Icon(Icons.add_rounded, color: WColors.accent),
                  title: Text(
                    l.addGlass,
                    style: body(17, color: WColors.accent),
                  ),
                  onTap: () => showAddGlass(context),
                ),
              ],
            ),
            const SizedBox(height: 24),
            Group(
              children: [
                ListTile(
                  title: Text(l.privacyPolicy, style: body(17)),
                  trailing: const Icon(
                    Icons.open_in_new_rounded,
                    size: 18,
                    color: WColors.tertiary,
                  ),
                  onTap: () => _open(context, privacyUrl),
                ),
                ListTile(
                  title: Text(l.imprint, style: body(17)),
                  trailing: const Icon(
                    Icons.open_in_new_rounded,
                    size: 18,
                    color: WColors.tertiary,
                  ),
                  onTap: () => _open(context, imprintUrl),
                ),
              ],
            ),
            const SizedBox(height: 24),
            // Plain text on purpose: no in-app donation button or link
            // (App Store guideline 3.2.2, Google Play payments policy).
            CardBox(
              padding: const EdgeInsets.all(16),
              child: Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Icon(
                    Icons.favorite_rounded,
                    color: WColors.heart,
                    size: 22,
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Text(l.donationNote, style: body(15, height: 1.4)),
                  ),
                ],
              ),
            ),
            GroupFooter(l.dataNote),
            GroupFooter(l.medicalDisclaimer),
            const SizedBox(height: 24),
            Group(
              children: [
                ListTile(
                  title: Text(
                    l.deleteAllData,
                    textAlign: TextAlign.center,
                    style: body(17, color: WColors.danger),
                  ),
                  onTap: () => _confirmDelete(context),
                ),
              ],
            ),
            const SizedBox(height: 20),
            Center(
              child: Text(
                l.version(appVersion),
                style: body(13, color: WColors.secondary),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Future<void> _open(BuildContext context, String url) async {
    final messenger = ScaffoldMessenger.of(context);
    final failed = context.l.linkFailed;
    final ok = await launchUrl(
      Uri.parse(url),
      mode: LaunchMode.externalApplication,
    ).catchError((_) => false);
    if (!ok) messenger.showSnackBar(SnackBar(content: Text(failed)));
  }

  Future<void> _editName(BuildContext context) async {
    final state = AppScope.stateOf(context);
    final result = await showDialog<String>(
      context: context,
      builder: (_) => _NameDialog(initial: state.name),
    );
    if (result != null) await state.setName(result);
  }

  Future<void> _confirmDelete(BuildContext context) async {
    final state = AppScope.stateOf(context);
    final l = context.l;
    final navigator = Navigator.of(context);
    final yes = await showDialog<bool>(
      context: context,
      builder: (dialogContext) => AlertDialog(
        title: Text(l.deleteConfirmTitle),
        content: Text(l.deleteConfirmBody),
        actions: [
          TextButton(
            onPressed: () => Navigator.of(dialogContext).pop(false),
            child: Text(l.cancel),
          ),
          TextButton(
            style: TextButton.styleFrom(foregroundColor: WColors.danger),
            onPressed: () => Navigator.of(dialogContext).pop(true),
            child: Text(l.delete),
          ),
        ],
      ),
    );
    if (yes != true) return;
    navigator.popUntil((route) => route.isFirst);
    await state.deleteAllData();
  }
}

/// Owns its text controller, so it lives exactly as long as the dialog.
class _NameDialog extends StatefulWidget {
  const _NameDialog({required this.initial});

  final String initial;

  @override
  State<_NameDialog> createState() => _NameDialogState();
}

class _NameDialogState extends State<_NameDialog> {
  late final _controller = TextEditingController(text: widget.initial);

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final l = context.l;
    return AlertDialog(
      title: Text(l.yourName),
      content: TextField(
        controller: _controller,
        autofocus: true,
        maxLength: 30,
        textCapitalization: TextCapitalization.words,
        decoration: InputDecoration(hintText: l.nameHint),
        onSubmitted: (v) => Navigator.of(context).pop(v),
      ),
      actions: [
        TextButton(
          onPressed: () => Navigator.of(context).pop(),
          child: Text(l.cancel),
        ),
        TextButton(
          onPressed: () => Navigator.of(context).pop(_controller.text),
          child: Text(l.save),
        ),
      ],
    );
  }
}
