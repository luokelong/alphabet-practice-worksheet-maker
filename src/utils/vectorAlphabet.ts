export interface VectorPoint {
  x: number;
  y: number;
}

type StrokeSegment =
  | { kind: 'line'; x1: number; y1: number; x2: number; y2: number }
  | {
      kind: 'arc';
      cx: number;
      cy: number;
      rx: number;
      ry: number;
      startDeg: number;
      endDeg: number;
    }
  | {
      kind: 'cubic';
      x0: number;
      y0: number;
      x1: number;
      y1: number;
      x2: number;
      y2: number;
      x3: number;
      y3: number;
    };

interface GlyphStroke {
  segments: StrokeSegment[];
  closed?: boolean;
}

interface GlyphDefinition {
  strokes: GlyphStroke[];
  dots?: VectorPoint[];
  minX: number;
  maxX: number;
}

export interface RenderedGlyphGeometry {
  dots: VectorPoint[];
  paths: string[];
  tittleDots: VectorPoint[];
  width: number;
}

const DEG_TO_RAD = Math.PI / 180;

const line = (x1: number, y1: number, x2: number, y2: number): StrokeSegment => ({
  kind: 'line',
  x1,
  y1,
  x2,
  y2,
});

const arc = (
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  startDeg: number,
  endDeg: number
): StrokeSegment => ({
  kind: 'arc',
  cx,
  cy,
  rx,
  ry,
  startDeg,
  endDeg,
});

const cubic = (
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  x3: number,
  y3: number
): StrokeSegment => ({
  kind: 'cubic',
  x0,
  y0,
  x1,
  y1,
  x2,
  y2,
  x3,
  y3,
});

const stroke = (segments: StrokeSegment[], closed = false): GlyphStroke => ({
  segments,
  closed,
});

/**
 * Single-stroke geometric manuscript alphabet library (normalized 0..100 coordinates).
 * Cap/Ascender top: y = 12 | x-height top: y = 38 | Baseline: y = 82 | Descender: y = 98
 */
const GLYPH_DEFINITIONS: Record<string, GlyphDefinition> = {
  // Uppercase A - Z
  A: {
    minX: 20,
    maxX: 80,
    strokes: [
      stroke([line(50, 12, 20, 82)]),
      stroke([line(50, 12, 80, 82)]),
      stroke([line(31, 58, 69, 58)]),
    ],
  },
  B: {
    minX: 24,
    maxX: 77,
    strokes: [
      stroke([line(24, 12, 24, 82)]),
      stroke([line(24, 12, 52, 12), arc(52, 28.5, 20, 16.5, 270, 450), line(52, 45, 24, 45)]),
      stroke([line(24, 45, 54, 45), arc(54, 63.5, 23, 18.5, 270, 450), line(54, 82, 24, 82)]),
    ],
  },
  C: {
    minX: 21,
    maxX: 78,
    strokes: [stroke([arc(54, 47, 33, 35, 318, 42)])],
  },
  D: {
    minX: 22,
    maxX: 79,
    strokes: [
      stroke([line(22, 12, 22, 82)]),
      stroke([line(22, 12, 46, 12), arc(46, 47, 33, 35, 270, 450), line(46, 82, 22, 82)]),
    ],
  },
  E: {
    minX: 24,
    maxX: 76,
    strokes: [
      stroke([line(24, 12, 24, 82)]),
      stroke([line(24, 12, 76, 12)]),
      stroke([line(24, 46, 68, 46)]),
      stroke([line(24, 82, 76, 82)]),
    ],
  },
  F: {
    minX: 26,
    maxX: 76,
    strokes: [
      stroke([line(26, 12, 26, 82)]),
      stroke([line(26, 12, 76, 12)]),
      stroke([line(26, 46, 67, 46)]),
    ],
  },
  G: {
    minX: 20,
    maxX: 84,
    strokes: [
      stroke([arc(52, 47, 32, 35, 322, 0)]),
      stroke([line(84, 47, 56, 47)]),
    ],
  },
  H: {
    minX: 23,
    maxX: 77,
    strokes: [
      stroke([line(23, 12, 23, 82)]),
      stroke([line(77, 12, 77, 82)]),
      stroke([line(23, 46, 77, 46)]),
    ],
  },
  I: {
    minX: 44,
    maxX: 56,
    strokes: [stroke([line(50, 12, 50, 82)])],
  },
  J: {
    minX: 29,
    maxX: 68,
    strokes: [stroke([line(68, 12, 68, 62), arc(48, 62, 20, 20, 0, 162)])],
  },
  K: {
    minX: 25,
    maxX: 76,
    strokes: [
      stroke([line(25, 12, 25, 82)]),
      stroke([line(74, 12, 25, 48)]),
      stroke([line(25, 48, 76, 82)]),
    ],
  },
  L: {
    minX: 26,
    maxX: 76,
    strokes: [stroke([line(26, 12, 26, 82)]), stroke([line(26, 82, 76, 82)])],
  },
  M: {
    minX: 18,
    maxX: 82,
    strokes: [
      stroke([line(18, 82, 18, 12)]),
      stroke([line(18, 12, 50, 56)]),
      stroke([line(50, 56, 82, 12)]),
      stroke([line(82, 12, 82, 82)]),
    ],
  },
  N: {
    minX: 23,
    maxX: 77,
    strokes: [
      stroke([line(23, 82, 23, 12)]),
      stroke([line(23, 12, 77, 82)]),
      stroke([line(77, 82, 77, 12)]),
    ],
  },
  O: {
    minX: 19,
    maxX: 81,
    strokes: [stroke([arc(50, 47, 31, 35, 270, 630)], true)],
  },
  P: {
    minX: 26,
    maxX: 76,
    strokes: [
      stroke([line(26, 12, 26, 82)]),
      stroke([line(26, 12, 54, 12), arc(54, 30, 22, 18, 270, 450), line(54, 48, 26, 48)]),
    ],
  },
  Q: {
    minX: 19,
    maxX: 82,
    strokes: [
      stroke([arc(50, 47, 31, 35, 270, 630)], true),
      stroke([line(57, 63, 81, 86)]),
    ],
  },
  R: {
    minX: 26,
    maxX: 76,
    strokes: [
      stroke([line(26, 12, 26, 82)]),
      stroke([line(26, 12, 54, 12), arc(54, 30, 22, 18, 270, 450), line(54, 48, 26, 48)]),
      stroke([line(50, 48, 76, 82)]),
    ],
  },
  S: {
    minX: 24,
    maxX: 76,
    strokes: [
      stroke([
        cubic(73, 24, 71, 14, 59, 12, 49, 12),
        cubic(49, 12, 35, 12, 26, 19, 26, 29),
        cubic(26, 29, 26, 40, 37, 44, 50, 47),
        cubic(50, 47, 64, 50, 75, 55, 75, 66),
        cubic(75, 66, 75, 76, 65, 82, 49, 82),
        cubic(49, 82, 36, 82, 26, 77, 24, 68),
      ]),
    ],
  },
  T: {
    minX: 18,
    maxX: 82,
    strokes: [stroke([line(18, 12, 82, 12)]), stroke([line(50, 12, 50, 82)])],
  },
  U: {
    minX: 23,
    maxX: 77,
    strokes: [
      stroke([line(23, 12, 23, 56), arc(50, 56, 27, 26, 180, 0), line(77, 56, 77, 12)]),
    ],
  },
  V: {
    minX: 20,
    maxX: 80,
    strokes: [stroke([line(20, 12, 50, 82)]), stroke([line(50, 82, 80, 12)])],
  },
  W: {
    minX: 14,
    maxX: 86,
    strokes: [
      stroke([line(14, 12, 31, 82)]),
      stroke([line(31, 82, 50, 32)]),
      stroke([line(50, 32, 69, 82)]),
      stroke([line(69, 82, 86, 12)]),
    ],
  },
  X: {
    minX: 22,
    maxX: 78,
    strokes: [stroke([line(22, 12, 78, 82)]), stroke([line(78, 12, 22, 82)])],
  },
  Y: {
    minX: 21,
    maxX: 79,
    strokes: [
      stroke([line(21, 12, 50, 47)]),
      stroke([line(79, 12, 50, 47)]),
      stroke([line(50, 47, 50, 82)]),
    ],
  },
  Z: {
    minX: 22,
    maxX: 78,
    strokes: [
      stroke([line(22, 12, 78, 12)]),
      stroke([line(78, 12, 22, 82)]),
      stroke([line(22, 82, 78, 82)]),
    ],
  },

  // Lowercase a - z (clean manuscript ball-and-stick forms)
  a: {
    minX: 26,
    maxX: 70,
    strokes: [
      stroke([arc(48, 60, 21, 22, 270, 630)], true),
      stroke([line(69, 38, 69, 82)]),
    ],
  },
  b: {
    minX: 28,
    maxX: 71,
    strokes: [
      stroke([line(28, 12, 28, 82)]),
      stroke([arc(49, 60, 21, 22, 180, 540)], true),
    ],
  },
  c: {
    minX: 31,
    maxX: 72,
    strokes: [stroke([arc(53, 60, 22, 22, 318, 42)])],
  },
  d: {
    minX: 28,
    maxX: 71,
    strokes: [
      stroke([arc(49, 60, 21, 22, 270, 630)], true),
      stroke([line(70, 12, 70, 82)]),
    ],
  },
  e: {
    minX: 28,
    maxX: 72,
    strokes: [
      stroke([line(28, 60, 72, 60)]),
      stroke([arc(50, 60, 22, 22, 360, 38)]),
    ],
  },
  f: {
    minX: 30,
    maxX: 69,
    strokes: [
      stroke([arc(58, 25, 13, 13, 335, 180), line(45, 25, 45, 82)]),
      stroke([line(30, 42, 65, 42)]),
    ],
  },
  g: {
    minX: 28,
    maxX: 71,
    strokes: [
      stroke([arc(49, 60, 21, 22, 270, 630)], true),
      stroke([line(70, 38, 70, 82), arc(51, 82, 19, 16, 0, 162)]),
    ],
  },
  h: {
    minX: 29,
    maxX: 71,
    strokes: [
      stroke([line(29, 12, 29, 82)]),
      stroke([arc(50, 56, 21, 18, 180, 360), line(71, 56, 71, 82)]),
    ],
  },
  i: {
    minX: 44,
    maxX: 56,
    strokes: [stroke([line(50, 38, 50, 82)])],
    dots: [{ x: 50, y: 22 }],
  },
  j: {
    minX: 29,
    maxX: 60,
    strokes: [stroke([line(56, 38, 56, 82), arc(42, 82, 14, 16, 0, 155)])],
    dots: [{ x: 56, y: 22 }],
  },
  k: {
    minX: 31,
    maxX: 70,
    strokes: [
      stroke([line(31, 12, 31, 82)]),
      stroke([line(68, 38, 31, 61)]),
      stroke([line(31, 61, 70, 82)]),
    ],
  },
  l: {
    minX: 44,
    maxX: 56,
    strokes: [stroke([line(50, 12, 50, 82)])],
  },
  m: {
    minX: 17,
    maxX: 83,
    strokes: [
      stroke([line(17, 38, 17, 82)]),
      stroke([arc(33.5, 55, 16.5, 17, 180, 360), line(50, 55, 50, 82)]),
      stroke([arc(66.5, 55, 16.5, 17, 180, 360), line(83, 55, 83, 82)]),
    ],
  },
  n: {
    minX: 29,
    maxX: 71,
    strokes: [
      stroke([line(29, 38, 29, 82)]),
      stroke([arc(50, 56, 21, 18, 180, 360), line(71, 56, 71, 82)]),
    ],
  },
  o: {
    minX: 28,
    maxX: 72,
    strokes: [stroke([arc(50, 60, 22, 22, 270, 630)], true)],
  },
  p: {
    minX: 29,
    maxX: 71,
    strokes: [
      stroke([line(29, 38, 29, 98)]),
      stroke([arc(50, 60, 21, 22, 180, 540)], true),
    ],
  },
  q: {
    minX: 29,
    maxX: 71,
    strokes: [
      stroke([arc(50, 60, 21, 22, 270, 630)], true),
      stroke([line(71, 38, 71, 98)]),
    ],
  },
  r: {
    minX: 35,
    maxX: 68,
    strokes: [
      stroke([line(35, 38, 35, 82)]),
      stroke([arc(54, 56, 19, 18, 180, 310)]),
    ],
  },
  s: {
    minX: 30,
    maxX: 69,
    strokes: [
      stroke([
        cubic(68, 46, 65, 39, 57, 38, 49, 38),
        cubic(49, 38, 39, 38, 32, 43, 32, 50),
        cubic(32, 50, 32, 57, 40, 59, 50, 61),
        cubic(50, 61, 61, 63, 69, 66, 69, 73),
        cubic(69, 73, 69, 79, 61, 82, 49, 82),
        cubic(49, 82, 40, 82, 33, 79, 30, 73),
      ]),
    ],
  },
  t: {
    minX: 33,
    maxX: 65,
    strokes: [
      stroke([line(48, 18, 48, 70), arc(58, 70, 10, 12, 180, 75)]),
      stroke([line(33, 40, 65, 40)]),
    ],
  },
  u: {
    minX: 29,
    maxX: 71,
    strokes: [
      stroke([line(29, 38, 29, 64), arc(50, 64, 21, 18, 180, 0)]),
      stroke([line(71, 38, 71, 82)]),
    ],
  },
  v: {
    minX: 27,
    maxX: 73,
    strokes: [stroke([line(27, 38, 50, 82)]), stroke([line(50, 82, 73, 38)])],
  },
  w: {
    minX: 18,
    maxX: 82,
    strokes: [
      stroke([line(18, 38, 32, 82)]),
      stroke([line(32, 82, 50, 48)]),
      stroke([line(50, 48, 68, 82)]),
      stroke([line(68, 82, 82, 38)]),
    ],
  },
  x: {
    minX: 28,
    maxX: 72,
    strokes: [stroke([line(28, 38, 72, 82)]), stroke([line(72, 38, 28, 82)])],
  },
  y: {
    minX: 27,
    maxX: 73,
    strokes: [stroke([line(27, 38, 51, 82)]), stroke([line(73, 38, 43, 98)])],
  },
  z: {
    minX: 29,
    maxX: 71,
    strokes: [
      stroke([line(29, 38, 71, 38)]),
      stroke([line(71, 38, 29, 82)]),
      stroke([line(29, 82, 71, 82)]),
    ],
  },
};

function evaluateSegment(seg: StrokeSegment, t: number): VectorPoint {
  if (seg.kind === 'line') {
    return {
      x: seg.x1 + (seg.x2 - seg.x1) * t,
      y: seg.y1 + (seg.y2 - seg.y1) * t,
    };
  }
  if (seg.kind === 'arc') {
    const deg = seg.startDeg + (seg.endDeg - seg.startDeg) * t;
    const rad = deg * DEG_TO_RAD;
    return {
      x: seg.cx + seg.rx * Math.cos(rad),
      y: seg.cy + seg.ry * Math.sin(rad),
    };
  }
  const mt = 1 - t;
  const mt2 = mt * mt;
  const t2 = t * t;
  return {
    x:
      mt2 * mt * seg.x0 +
      3 * mt2 * t * seg.x1 +
      3 * mt * t2 * seg.x2 +
      t2 * t * seg.x3,
    y:
      mt2 * mt * seg.y0 +
      3 * mt2 * t * seg.y1 +
      3 * mt * t2 * seg.y2 +
      t2 * t * seg.y3,
  };
}

function sampleStrokePolyline(glyphStroke: GlyphStroke): VectorPoint[] {
  const points: VectorPoint[] = [];
  glyphStroke.segments.forEach((seg, segIndex) => {
    const steps = seg.kind === 'line' ? 12 : 36;
    const startStep = segIndex === 0 ? 0 : 1;
    for (let i = startStep; i <= steps; i += 1) {
      points.push(evaluateSegment(seg, i / steps));
    }
  });
  return points;
}

function sampleEvenDotsOnPolyline(
  polyline: VectorPoint[],
  targetSpacing: number,
  closed: boolean
): VectorPoint[] {
  if (polyline.length === 0) {
    return [];
  }
  if (polyline.length === 1) {
    return [polyline[0]];
  }

  const cumLengths: number[] = [0];
  let totalLength = 0;
  for (let i = 1; i < polyline.length; i += 1) {
    const dx = polyline[i].x - polyline[i - 1].x;
    const dy = polyline[i].y - polyline[i - 1].y;
    totalLength += Math.hypot(dx, dy);
    cumLengths.push(totalLength);
  }

  if (totalLength < 0.01) {
    return [polyline[0]];
  }

  const segmentsCount = Math.max(2, Math.round(totalLength / targetSpacing));
  const lastIndex = closed ? segmentsCount - 1 : segmentsCount;
  const dots: VectorPoint[] = [];

  let cursor = 0;
  for (let k = 0; k <= lastIndex; k += 1) {
    const targetDist = (k / segmentsCount) * totalLength;
    while (cursor < cumLengths.length - 2 && cumLengths[cursor + 1] < targetDist) {
      cursor += 1;
    }
    const segStart = cumLengths[cursor];
    const segEnd = cumLengths[cursor + 1];
    const span = segEnd - segStart;
    const ratio = span > 0 ? (targetDist - segStart) / span : 0;
    const p0 = polyline[cursor];
    const p1 = polyline[cursor + 1];
    dots.push({
      x: p0.x + (p1.x - p0.x) * ratio,
      y: p0.y + (p1.y - p0.y) * ratio,
    });
  }

  return dots;
}

function roundCoord(value: number): string {
  return Number(value.toFixed(2)).toString();
}

function buildStrokeSvgPath(
  glyphStroke: GlyphStroke,
  transform: (pt: VectorPoint) => VectorPoint
): string {
  const polyline = sampleStrokePolyline(glyphStroke);
  if (polyline.length === 0) {
    return '';
  }

  // Use clean sampled polylines for curves so SVG paths remain 100% deterministic in svg2pdf.js
  const commands = polyline.map((pt, idx) => {
    const mapped = transform(pt);
    const prefix = idx === 0 ? 'M' : 'L';
    return `${prefix}${roundCoord(mapped.x)} ${roundCoord(mapped.y)}`;
  });

  if (glyphStroke.closed) {
    commands.push('Z');
  }

  return commands.join(' ');
}

export function getGlyphBoundsWidth(char: string): number {
  const def = GLYPH_DEFINITIONS[char];
  if (!def) {
    return 50;
  }
  return def.maxX - def.minX;
}

/**
 * Generates pure vector tracing dots and clean vector stroke paths for a single character,
 * positioned inside the target bounding box in physical SVG points.
 */
export function buildGlyphGeometry(
  char: string,
  options: {
    originX: number;
    originY: number;
    scale: number;
    dotSpacingNormalized: number;
  }
): RenderedGlyphGeometry {
  const def = GLYPH_DEFINITIONS[char];
  if (!def) {
    return { dots: [], paths: [], tittleDots: [], width: 0 };
  }

  const { originX, originY, scale, dotSpacingNormalized } = options;
  const centerNormalizedX = (def.minX + def.maxX) / 2;

  const mapPoint = (pt: VectorPoint): VectorPoint => ({
    x: originX + (pt.x - centerNormalizedX) * scale,
    y: originY + pt.y * scale,
  });

  const rawDots: VectorPoint[] = [];
  const paths: string[] = [];

  for (const glyphStroke of def.strokes) {
    const polyline = sampleStrokePolyline(glyphStroke);
    const sampled = sampleEvenDotsOnPolyline(
      polyline,
      dotSpacingNormalized,
      Boolean(glyphStroke.closed)
    );
    for (const pt of sampled) {
      rawDots.push(mapPoint(pt));
    }
    const pathD = buildStrokeSvgPath(glyphStroke, mapPoint);
    if (pathD) {
      paths.push(pathD);
    }
  }

  // Deduplicate overlapping junction dots where strokes share a vertex
  const minDotGapPt = dotSpacingNormalized * scale * 0.56;
  const minDotGapSq = minDotGapPt * minDotGapPt;
  const uniqueDots: VectorPoint[] = [];

  for (const dot of rawDots) {
    let overlaps = false;
    for (let i = 0; i < uniqueDots.length; i += 1) {
      const dx = dot.x - uniqueDots[i].x;
      const dy = dot.y - uniqueDots[i].y;
      if (dx * dx + dy * dy < minDotGapSq) {
        overlaps = true;
        break;
      }
    }
    if (!overlaps) {
      uniqueDots.push(dot);
    }
  }

  const tittleDots = (def.dots ?? []).map(mapPoint);
  for (const tittle of tittleDots) {
    uniqueDots.push(tittle);
  }

  return {
    dots: uniqueDots,
    paths,
    tittleDots,
    width: (def.maxX - def.minX) * scale,
  };
}

export const UPPERCASE_ALPHABET = Array.from({ length: 26 }, (_, i) =>
  String.fromCharCode(65 + i)
);

export const LOWERCASE_ALPHABET = Array.from({ length: 26 }, (_, i) =>
  String.fromCharCode(97 + i)
);

export const PAIRED_ALPHABET = UPPERCASE_ALPHABET.map(
  (upper, i) => `${upper}${LOWERCASE_ALPHABET[i]}`
);
