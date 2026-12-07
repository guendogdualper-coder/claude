import 'package:material_ui/material_ui.dart';
import 'package:url_launcher/url_launcher.dart';

import '../../config.dart';
import '../app_scope.dart';
import '../texts.dart';
import '../theme.dart';
import 'today_screen.dart' show editGoal;

/// Name, goal, legal links and "delete all data".
class SettingsScreen extends StatelessWidget {
  const SettingsScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final state = AppScope.stateOf(context);
    final l = context.l;
    return Scaffold(
      appBar: AppBar(
        backgroundColor: WColors.mist,
        surfaceTintColor: WColors.mist,
        title: Text(l.settingsTitle, style: display(22)),
      ),
      body: SafeArea(
        child: ListView(
          padding: const EdgeInsets.fromLTRB(24, 8, 24, 24),
          children: [
            _Section(
              children: [
                ListTile(
                  title: Text(l.yourName, style: body(16, weight: 600)),
                  subtitle: Text(
                    state.name.isEmpty ? l.nameNotSet : state.name,
                    style: body(14, color: WColors.textSubtle),
                  ),
                  trailing: const Icon(Icons.edit_outlined),
                  onTap: () => _editName(context),
                ),
                ListTile(
                  title: Text(l.dailyGoal, style: body(16, weight: 600)),
                  subtitle: Text(
                    '${context.ml(state.goalMl)} ml',
                    style: body(14, color: WColors.textSubtle),
                  ),
                  trailing: const Icon(Icons.edit_outlined),
                  onTap: () => editGoal(context),
                ),
              ],
            ),
            const SizedBox(height: 16),
            _Section(
              children: [
                ListTile(
                  leading: const Icon(Icons.privacy_tip_outlined),
                  title: Text(l.privacyPolicy, style: body(16, weight: 600)),
                  trailing: const Icon(Icons.open_in_new_rounded, size: 18),
                  onTap: () => _open(context, privacyUrl),
                ),
                ListTile(
                  leading: const Icon(Icons.info_outline_rounded),
                  title: Text(l.imprint, style: body(16, weight: 600)),
                  trailing: const Icon(Icons.open_in_new_rounded, size: 18),
                  onTap: () => _open(context, imprintUrl),
                ),
              ],
            ),
            const SizedBox(height: 16),
            // Plain text on purpose: no in-app donation button or link
            // (App Store guideline 3.2.2, Google Play payments policy).
            Container(
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: const Color(0xFFFFF4F6),
                borderRadius: BorderRadius.circular(18),
              ),
              child: Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Icon(
                    Icons.favorite_rounded,
                    color: Color(0xFFE0446A),
                    size: 22,
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Text(
                      l.donationNote,
                      style: body(14, weight: 500, height: 1.4),
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 16),
            Text(l.dataNote, style: body(14, color: WColors.textMuted)),
            const SizedBox(height: 8),
            Text(
              l.medicalDisclaimer,
              style: body(14, color: WColors.textMuted),
            ),
            const SizedBox(height: 24),
            OutlinedButton.icon(
              style: OutlinedButton.styleFrom(
                foregroundColor: const Color(0xFFB3261E),
                side: const BorderSide(color: Color(0xFFE6B8B5)),
                minimumSize: const Size.fromHeight(52),
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(16),
                ),
              ),
              onPressed: () => _confirmDelete(context),
              icon: const Icon(Icons.delete_outline_rounded),
              label: Text(l.deleteAllData, style: body(15, weight: 600)),
            ),
            const SizedBox(height: 24),
            Center(
              child: Text(
                l.version(appVersion),
                style: body(13, color: WColors.textSubtle),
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
          FilledButton(
            style: FilledButton.styleFrom(
              backgroundColor: const Color(0xFFB3261E),
            ),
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
        FilledButton(
          onPressed: () => Navigator.of(context).pop(_controller.text),
          child: Text(l.save),
        ),
      ],
    );
  }
}

class _Section extends StatelessWidget {
  const _Section({required this.children});

  final List<Widget> children;

  @override
  Widget build(BuildContext context) => Material(
    color: Colors.white,
    clipBehavior: Clip.antiAlias,
    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
    child: Column(children: children),
  );
}
