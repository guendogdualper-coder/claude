import 'dart:typed_data';
import 'dart:ui' as ui;

import 'package:image_picker/image_picker.dart';
import 'package:material_ui/material_ui.dart';

import '../../l10n/app_localizations.dart';
import '../../logic/glass_measure.dart';
import '../app_scope.dart';
import '../texts.dart';
import '../theme.dart';

/// Picks a photo: from the camera or the photo library. Returns its bytes.
typedef PhotoPicker = Future<Uint8List?> Function({required bool camera});

Future<Uint8List?> _pickWithImagePicker({required bool camera}) async {
  final file = await ImagePicker().pickImage(
    source: camera ? ImageSource.camera : ImageSource.gallery,
    maxWidth: 2000,
    maxHeight: 2000,
    requestFullMetadata: false,
  );
  return file?.readAsBytes();
}

/// Sheet: measure with the camera, or type in the size.
Future<void> showAddGlass(BuildContext context) {
  final l = context.l;
  final picker = AppScope.photoPickerOf(context);
  return showModalBottomSheet<void>(
    context: context,
    builder: (sheetContext) => SafeArea(
      child: Padding(
        padding: const EdgeInsets.fromLTRB(16, 0, 16, 16),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Padding(
              padding: const EdgeInsets.fromLTRB(4, 0, 4, 16),
              child: Text(l.addGlassTitle, style: display(22)),
            ),
            Group(
              children: [
                ListTile(
                  leading: const Icon(
                    Icons.photo_camera_outlined,
                    color: WColors.accent,
                  ),
                  title: Text(
                    l.measureWithCamera,
                    style: body(16, weight: 500),
                  ),
                  subtitle: Text(
                    l.measureWithCameraSub,
                    style: body(14, color: WColors.secondary),
                  ),
                  trailing: const Icon(
                    Icons.chevron_right_rounded,
                    color: WColors.tertiary,
                  ),
                  onTap: () {
                    Navigator.of(sheetContext).pop();
                    Navigator.of(context).push(
                      MaterialPageRoute<void>(
                        builder: (_) => MeasureGlassScreen(picker: picker),
                      ),
                    );
                  },
                ),
                ListTile(
                  leading: const Icon(
                    Icons.edit_outlined,
                    color: WColors.accent,
                  ),
                  title: Text(l.enterSize, style: body(16, weight: 500)),
                  subtitle: Text(
                    l.enterSizeSub,
                    style: body(14, color: WColors.secondary),
                  ),
                  trailing: const Icon(
                    Icons.chevron_right_rounded,
                    color: WColors.tertiary,
                  ),
                  onTap: () {
                    Navigator.of(sheetContext).pop();
                    showModalBottomSheet<void>(
                      context: context,
                      isScrollControlled: true,
                      builder: (_) => const _SaveGlassSheet(initialMl: 250),
                    );
                  },
                ),
              ],
            ),
          ],
        ),
      ),
    ),
  );
}

/// Name + size, then save. Used after measuring and for typing in a size.
class _SaveGlassSheet extends StatefulWidget {
  const _SaveGlassSheet({required this.initialMl});

  final int initialMl;

  @override
  State<_SaveGlassSheet> createState() => _SaveGlassSheetState();
}

class _SaveGlassSheetState extends State<_SaveGlassSheet> {
  late int _ml = widget.initialMl;
  final _name = TextEditingController();

  @override
  void dispose() {
    _name.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final l = context.l;
    return Padding(
      padding: EdgeInsets.only(bottom: MediaQuery.viewInsetsOf(context).bottom),
      child: SafeArea(
        child: SingleChildScrollView(
          padding: const EdgeInsets.fromLTRB(20, 0, 20, 20),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Text(l.enterSize, style: display(22)),
              const SizedBox(height: 16),
              SizeStepper(
                value: _ml,
                onChanged: (v) => setState(() => _ml = v),
              ),
              const SizedBox(height: 16),
              _NameField(controller: _name),
              const SizedBox(height: 20),
              PrimaryButton(
                label: l.saveGlass,
                onPressed: () async {
                  final state = AppScope.stateOf(context);
                  final name = _name.text.trim().isEmpty
                      ? l.defaultGlassName
                      : _name.text;
                  await state.addGlass(name, _ml);
                  if (context.mounted) Navigator.of(context).pop();
                },
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _NameField extends StatelessWidget {
  const _NameField({required this.controller});

  final TextEditingController controller;

  @override
  Widget build(BuildContext context) {
    final l = context.l;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          l.glassName,
          style: body(13, weight: 500, color: WColors.secondary),
        ),
        const SizedBox(height: 6),
        TextField(
          controller: controller,
          maxLength: 24,
          textCapitalization: TextCapitalization.sentences,
          style: body(17),
          decoration: InputDecoration(
            hintText: l.glassNameHint,
            counterText: '',
          ),
        ),
      ],
    );
  }
}

/// − 330 ml + in 10 ml steps.
class SizeStepper extends StatelessWidget {
  const SizeStepper({
    super.key,
    required this.value,
    required this.onChanged,
    this.large = false,
  });

  final int value;
  final ValueChanged<int> onChanged;

  /// Big number without a card around it (the measuring result).
  final bool large;

  @override
  Widget build(BuildContext context) {
    final l = context.l;
    Widget step(IconData icon, String tip, int delta) => IconButton.filledTonal(
      tooltip: tip,
      style: IconButton.styleFrom(
        backgroundColor: WColors.fill,
        foregroundColor: WColors.label,
        minimumSize: const Size(48, 48),
      ),
      onPressed: () => onChanged((value + delta).clamp(50, 3000)),
      icon: Icon(icon),
    );
    final row = Row(
      children: [
        step(Icons.remove_rounded, l.decreaseSize, -10),
        Expanded(
          child: FittedBox(
            fit: BoxFit.scaleDown,
            child: Text(
              '${context.ml(value)} ml',
              textAlign: TextAlign.center,
              style: display(large ? 52 : 30, height: 1.1),
            ),
          ),
        ),
        step(Icons.add_rounded, l.increaseSize, 10),
      ],
    );
    if (large) return row;
    return CardBox(
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
      child: row,
    );
  }
}

/// Photo → mark card → mark glass → result.
class MeasureGlassScreen extends StatefulWidget {
  const MeasureGlassScreen({super.key, this.picker});

  /// Injected in tests; the app uses the camera / photo library.
  final PhotoPicker? picker;

  @override
  State<MeasureGlassScreen> createState() => _MeasureGlassScreenState();
}

enum _Step { intro, card, glass, result }

class _MeasureGlassScreenState extends State<MeasureGlassScreen> {
  _Step _step = _Step.intro;
  Uint8List? _photo;
  Size? _photoSize;
  int _ml = 250;
  final _name = TextEditingController();

  // Dot positions as fractions of the photo (0–1), so they don't depend on
  // how big the photo is shown.
  final Map<String, Offset> _dots = {
    'cardA': const Offset(0.12, 0.82),
    'cardB': const Offset(0.40, 0.82),
    'topLeft': const Offset(0.55, 0.30),
    'topRight': const Offset(0.85, 0.30),
    'bottomLeft': const Offset(0.58, 0.80),
    'bottomRight': const Offset(0.82, 0.80),
  };

  @override
  void dispose() {
    _name.dispose();
    super.dispose();
  }

  Future<void> _pick({required bool camera}) async {
    final messenger = ScaffoldMessenger.of(context);
    final failed = context.l.photoFailed;
    try {
      final bytes = await (widget.picker ?? _pickWithImagePicker)(
        camera: camera,
      );
      if (bytes == null) return; // cancelled
      final codec = await ui.instantiateImageCodec(bytes);
      final frame = await codec.getNextFrame();
      final size = Size(
        frame.image.width.toDouble(),
        frame.image.height.toDouble(),
      );
      frame.image.dispose();
      if (!mounted) return;
      setState(() {
        _photo = bytes;
        _photoSize = size;
        _step = _Step.card;
      });
    } catch (_) {
      messenger.showSnackBar(SnackBar(content: Text(failed)));
    }
  }

  GlassMarks get _marks {
    final s = _photoSize!;
    Pt p(String k) => (x: _dots[k]!.dx * s.width, y: _dots[k]!.dy * s.height);
    return GlassMarks(
      cardA: p('cardA'),
      cardB: p('cardB'),
      topLeft: p('topLeft'),
      topRight: p('topRight'),
      bottomLeft: p('bottomLeft'),
      bottomRight: p('bottomRight'),
    );
  }

  void _next() {
    setState(() {
      if (_step == _Step.card) {
        _step = _Step.glass;
      } else if (_step == _Step.glass) {
        _ml = _marks.volumeMl;
        _step = _Step.result;
      }
    });
  }

  Future<void> _save() async {
    final l = context.l;
    final name = _name.text.trim().isEmpty ? l.defaultGlassName : _name.text;
    await AppScope.stateOf(context).addGlass(name, _ml);
    if (mounted) Navigator.of(context).pop();
  }

  @override
  Widget build(BuildContext context) {
    final l = context.l;
    return PopScope(
      canPop: _step == _Step.intro,
      onPopInvokedWithResult: (didPop, _) {
        if (didPop) return;
        setState(() {
          _step = switch (_step) {
            _Step.result => _Step.glass,
            _Step.glass => _Step.card,
            _ => _Step.intro,
          };
        });
      },
      child: Scaffold(
        appBar: AppBar(title: Text(l.measureTitle)),
        body: SafeArea(
          child: switch (_step) {
            _Step.intro => _intro(l),
            _Step.card || _Step.glass => _marking(l),
            _Step.result => _result(l),
          },
        ),
      ),
    );
  }

  Widget _intro(AppLocalizations l) {
    return ListView(
      padding: const EdgeInsets.fromLTRB(20, 8, 20, 24),
      children: [
        const CardBox(
          padding: EdgeInsets.symmetric(vertical: 28),
          child: SizedBox(height: 180, child: _IntroPicture()),
        ),
        const SizedBox(height: 20),
        Text(l.measureIntro, style: body(17, height: 1.45)),
        const SizedBox(height: 10),
        Text(l.measureCardNote, style: body(15, color: WColors.secondary)),
        const SizedBox(height: 6),
        Row(
          children: [
            const Icon(
              Icons.lock_outline_rounded,
              size: 16,
              color: WColors.tertiary,
            ),
            const SizedBox(width: 6),
            Expanded(
              child: Text(
                l.photoStaysOnPhone,
                style: body(13, color: WColors.secondary),
              ),
            ),
          ],
        ),
        const SizedBox(height: 28),
        PrimaryButton(
          label: l.takePhoto,
          icon: Icons.photo_camera_outlined,
          onPressed: () => _pick(camera: true),
        ),
        const SizedBox(height: 4),
        QuietButton(
          label: l.choosePhoto,
          onPressed: () => _pick(camera: false),
        ),
      ],
    );
  }

  Widget _marking(AppLocalizations l) {
    final card = _step == _Step.card;
    final keys = card
        ? const ['cardA', 'cardB']
        : const ['topLeft', 'topRight', 'bottomLeft', 'bottomRight'];
    return Column(
      children: [
        Padding(
          padding: const EdgeInsets.fromLTRB(20, 4, 20, 12),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(card ? l.stepCard : l.stepGlass, style: display(22)),
              const SizedBox(height: 4),
              Text(
                card ? l.stepCardHint : l.stepGlassHint,
                style: body(15, color: WColors.secondary, height: 1.35),
              ),
            ],
          ),
        ),
        Expanded(
          child: LayoutBuilder(
            builder: (context, box) {
              final s = _photoSize!;
              final scale =
                  (box.maxWidth / s.width) < (box.maxHeight / s.height)
                  ? box.maxWidth / s.width
                  : box.maxHeight / s.height;
              final w = s.width * scale, h = s.height * scale;
              final left = (box.maxWidth - w) / 2,
                  top = (box.maxHeight - h) / 2;
              Offset toScreen(Offset f) =>
                  Offset(left + f.dx * w, top + f.dy * h);
              return Stack(
                children: [
                  Positioned(
                    left: left,
                    top: top,
                    width: w,
                    height: h,
                    child: Image.memory(_photo!, fit: BoxFit.fill),
                  ),
                  Positioned.fill(
                    child: IgnorePointer(
                      child: CustomPaint(
                        painter: _MarksPainter(
                          dots: {
                            for (final e in _dots.entries)
                              e.key: toScreen(e.value),
                          },
                          showGlass: !card,
                        ),
                      ),
                    ),
                  ),
                  for (final k in keys)
                    _Dot(
                      position: toScreen(_dots[k]!),
                      onDrag: (delta) => setState(() {
                        final f = _dots[k]!;
                        _dots[k] = Offset(
                          (f.dx + delta.dx / w).clamp(0.0, 1.0),
                          (f.dy + delta.dy / h).clamp(0.0, 1.0),
                        );
                      }),
                    ),
                ],
              );
            },
          ),
        ),
        Padding(
          padding: const EdgeInsets.fromLTRB(20, 12, 20, 16),
          child: PrimaryButton(label: l.next, onPressed: _next),
        ),
      ],
    );
  }

  Widget _result(AppLocalizations l) {
    return ListView(
      padding: const EdgeInsets.fromLTRB(20, 16, 20, 24),
      children: [
        Text(
          l.measureResultTitle,
          textAlign: TextAlign.center,
          style: body(17, color: WColors.secondary),
        ),
        const SizedBox(height: 8),
        SizeStepper(
          value: _ml,
          large: true,
          onChanged: (v) => setState(() => _ml = v),
        ),
        const SizedBox(height: 8),
        Text(
          l.measureAccuracy,
          textAlign: TextAlign.center,
          style: body(14, color: WColors.secondary, height: 1.4),
        ),
        const SizedBox(height: 24),
        _NameField(controller: _name),
        const SizedBox(height: 24),
        PrimaryButton(label: l.saveGlass, onPressed: _save),
        const SizedBox(height: 4),
        QuietButton(
          label: l.retake,
          onPressed: () => setState(() => _step = _Step.intro),
        ),
      ],
    );
  }
}

/// A draggable marker with a 48 × 48 touch area.
class _Dot extends StatelessWidget {
  const _Dot({required this.position, required this.onDrag});

  final Offset position;
  final ValueChanged<Offset> onDrag;

  @override
  Widget build(BuildContext context) {
    return Positioned(
      left: position.dx - 24,
      top: position.dy - 24,
      child: GestureDetector(
        behavior: HitTestBehavior.opaque,
        onPanUpdate: (d) => onDrag(d.delta),
        child: SizedBox(
          width: 48,
          height: 48,
          child: Center(
            child: Container(
              width: 22,
              height: 22,
              decoration: BoxDecoration(
                color: Colors.white,
                shape: BoxShape.circle,
                border: Border.all(color: WColors.accent, width: 4),
                boxShadow: const [
                  BoxShadow(color: Color(0x40000000), blurRadius: 6),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}

class _MarksPainter extends CustomPainter {
  _MarksPainter({required this.dots, required this.showGlass});

  final Map<String, Offset> dots;
  final bool showGlass;

  @override
  void paint(Canvas canvas, Size size) {
    final line = Paint()
      ..strokeWidth = 3
      ..strokeCap = StrokeCap.round
      ..style = PaintingStyle.stroke;
    // card: solid while marking it, faint afterwards
    line.color = WColors.accent.withValues(alpha: showGlass ? 0.45 : 1);
    canvas.drawLine(dots['cardA']!, dots['cardB']!, line);
    if (!showGlass) return;
    line.color = WColors.water;
    final path = Path()
      ..moveTo(dots['topLeft']!.dx, dots['topLeft']!.dy)
      ..lineTo(dots['topRight']!.dx, dots['topRight']!.dy)
      ..lineTo(dots['bottomRight']!.dx, dots['bottomRight']!.dy)
      ..lineTo(dots['bottomLeft']!.dx, dots['bottomLeft']!.dy)
      ..close();
    canvas.drawPath(
      path,
      Paint()..color = WColors.water.withValues(alpha: 0.18),
    );
    canvas.drawPath(path, line);
  }

  @override
  bool shouldRepaint(_MarksPainter old) => true;
}

/// A glass with a card standing next to it.
class _IntroPicture extends StatelessWidget {
  const _IntroPicture();

  @override
  Widget build(BuildContext context) => CustomPaint(painter: _IntroPainter());
}

class _IntroPainter extends CustomPainter {
  @override
  void paint(Canvas canvas, Size size) {
    final cx = size.width / 2, bottom = size.height;
    final glass = Path()
      ..moveTo(cx - 70, 0)
      ..lineTo(cx + 10, 0)
      ..lineTo(cx - 2, bottom)
      ..lineTo(cx - 58, bottom)
      ..close();
    canvas.drawPath(
      glass,
      Paint()..color = WColors.water.withValues(alpha: 0.25),
    );
    canvas.drawPath(
      glass,
      Paint()
        ..color = WColors.label
        ..style = PaintingStyle.stroke
        ..strokeWidth = 4
        ..strokeJoin = StrokeJoin.round,
    );
    // the card, standing upright: 54 mm wide, 85.6 mm tall
    final card = RRect.fromRectAndRadius(
      Rect.fromLTWH(cx + 34, bottom - 112, 70, 112),
      const Radius.circular(8),
    );
    canvas.drawRRect(card, Paint()..color = WColors.accentTint);
    canvas.drawRRect(
      card,
      Paint()
        ..color = WColors.accent
        ..style = PaintingStyle.stroke
        ..strokeWidth = 3,
    );
    canvas.drawRRect(
      RRect.fromRectAndRadius(
        Rect.fromLTWH(cx + 46, bottom - 92, 22, 16),
        const Radius.circular(3),
      ),
      Paint()..color = WColors.sparkle,
    );
  }

  @override
  bool shouldRepaint(_IntroPainter old) => false;
}
