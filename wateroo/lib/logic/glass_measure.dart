/// Measuring a glass from a photo with a bank card as the ruler.
///
/// A photo has no scale of its own, so a card of known size (ISO/IEC 7810
/// ID-1, 85.6 × 54 mm) stands next to the glass. The user marks both ends of
/// the card's long side and the inside of the glass (rim and base). The
/// glass is treated as a truncated cone – the shape of most drinking glasses.
library;

import 'dart:math' as math;

/// Length of a bank card's long side in centimetres.
const double cardLengthCm = 8.56;

/// A point in image pixels.
typedef Pt = ({double x, double y});

double _dist(Pt a, Pt b) =>
    math.sqrt(math.pow(a.x - b.x, 2) + math.pow(a.y - b.y, 2));

/// Volume of a truncated cone in millilitres (cm³).
double frustumMl({
  required double topDiameterCm,
  required double bottomDiameterCm,
  required double heightCm,
}) {
  final big = topDiameterCm, small = bottomDiameterCm;
  return math.pi * heightCm * (big * big + big * small + small * small) / 12;
}

class GlassMarks {
  const GlassMarks({
    required this.cardA,
    required this.cardB,
    required this.topLeft,
    required this.topRight,
    required this.bottomLeft,
    required this.bottomRight,
  });

  /// Both ends of the card's long side.
  final Pt cardA, cardB;

  /// Inside edges of the glass at the rim and at the base.
  final Pt topLeft, topRight, bottomLeft, bottomRight;

  /// Centimetres per pixel, from the card.
  double get cmPerPixel {
    final card = _dist(cardA, cardB);
    return card < 1 ? 0 : cardLengthCm / card;
  }

  double get topDiameterCm => _dist(topLeft, topRight) * cmPerPixel;
  double get bottomDiameterCm => _dist(bottomLeft, bottomRight) * cmPerPixel;

  /// Distance between the middle of the rim and the middle of the base.
  double get heightCm {
    final top = (
      x: (topLeft.x + topRight.x) / 2,
      y: (topLeft.y + topRight.y) / 2,
    );
    final bottom = (
      x: (bottomLeft.x + bottomRight.x) / 2,
      y: (bottomLeft.y + bottomRight.y) / 2,
    );
    return _dist(top, bottom) * cmPerPixel;
  }

  /// The estimated volume, rounded to 10 ml and kept to a sensible range.
  int get volumeMl {
    final ml = frustumMl(
      topDiameterCm: topDiameterCm,
      bottomDiameterCm: bottomDiameterCm,
      heightCm: heightCm,
    );
    return roundGlassMl(ml);
  }
}

/// Rounds to 10 ml, between 50 ml and 3,000 ml.
int roundGlassMl(double ml) {
  if (ml.isNaN || ml.isInfinite) return 50;
  return ((ml / 10).round() * 10).clamp(50, 3000);
}
