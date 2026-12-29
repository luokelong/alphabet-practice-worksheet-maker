import React, { useMemo } from 'react';
import type {
  AlphabetMode,
  HostTier,
  PaperConfig,
  ThemeId,
  ThemeOption,
  TileShape,
  TraceStyle,
} from '../types/print';
import {
  LOWERCASE_ALPHABET,
  PAIRED_ALPHABET,
  UPPERCASE_ALPHABET,
  buildGlyphGeometry,
  getGlyphBoundsWidth,
} from '../utils/vectorAlphabet';

export const THEME_OPTIONS: ThemeOption[] = [
  {
    id: 'ink-saver',
    name: 'Ink Saver',
    description: 'Crisp black & white for low-ink printing',
    isPro: false,
    swatchClasses: ['bg-[#FFFFFF]', 'bg-[#334155]', 'bg-[#CBD5E1]'],
  },
  {
    id: 'soft-sky',
    name: 'Soft Sky',
    description: 'Pastel sky-blue frame with charcoal tracing dots',
    isPro: true,
    swatchClasses: ['bg-[#B8D2EC]', 'bg-[#FFFFFF]', 'bg-[#2B303A]'],
  },
  {
    id: 'warm-peach',
    name: 'Warm Peach',
    description: 'Soft peach pastel frame with warm espresso ink',
    isPro: true,
    swatchClasses: ['bg-[#F4C8B4]', 'bg-[#FFFFFF]', 'bg-[#3B2E2A]'],
  },
  {
    id: 'mint-garden',
    name: 'Mint Garden',
    description: 'Gentle sage-mint frame with deep forest-slate ink',
    isPro: true,
    swatchClasses: ['bg-[#BFE2D0]', 'bg-[#FFFFFF]', 'bg-[#22332C]'],
  },
];

interface WorksheetPalette {
  outerFrameFill: string | null;
  innerCardFill: string;
  innerCardStroke: string | null;
  tileFill: string;
  tileStroke: string;
  minimalGuideStroke: string;
  headingFill: string;
  subtitleFill: string;
  labelFill: string;
  ruleStroke: string;
  traceInk: string;
  ghostInk: string;
  mutedTextFill: string;
  watermarkFill: string;
}

const WORKSHEET_PALETTES: Record<ThemeId, WorksheetPalette> = {
  'ink-saver': {
    outerFrameFill: null,
    innerCardFill: '#FFFFFF',
    innerCardStroke: '#CBD5E1',
    tileFill: '#FFFFFF',
    tileStroke: '#94A3B8',
    minimalGuideStroke: '#CBD5E1',
    headingFill: '#1E293B',
    subtitleFill: '#334155',
    labelFill: '#1E293B',
    ruleStroke: '#334155',
    traceInk: '#1E293B',
    ghostInk: '#CBD5E1',
    mutedTextFill: '#64748B',
    watermarkFill: '#94A3B8',
  },
  'soft-sky': {
    outerFrameFill: '#B8D2EC',
    innerCardFill: '#FFFFFF',
    innerCardStroke: null,
    tileFill: '#FFFFFF',
    tileStroke: '#B8C8D8',
    minimalGuideStroke: '#C8D6E4',
    headingFill: '#2B303A',
    subtitleFill: '#3A414D',
    labelFill: '#2B303A',
    ruleStroke: '#2B303A',
    traceInk: '#2B303A',
    ghostInk: '#C4D3E2',
    mutedTextFill: '#6B7B8C',
    watermarkFill: '#94A3B8',
  },
  'warm-peach': {
    outerFrameFill: '#F4C8B4',
    innerCardFill: '#FFFFFF',
    innerCardStroke: null,
    tileFill: '#FFFFFF',
    tileStroke: '#DCB8A7',
    minimalGuideStroke: '#E5C8BA',
    headingFill: '#3B2E2A',
    subtitleFill: '#54423C',
    labelFill: '#3B2E2A',
    ruleStroke: '#3B2E2A',
    traceInk: '#3B2E2A',
    ghostInk: '#DFC2B4',
    mutedTextFill: '#8B7066',
    watermarkFill: '#A8948C',
  },
  'mint-garden': {
    outerFrameFill: '#BFE2D0',
    innerCardFill: '#FFFFFF',
    innerCardStroke: null,
    tileFill: '#FFFFFF',
    tileStroke: '#A7CAB8',
    minimalGuideStroke: '#BDD9CB',
    headingFill: '#22332C',
    subtitleFill: '#334B41',
    labelFill: '#22332C',
    ruleStroke: '#22332C',
    traceInk: '#22332C',
    ghostInk: '#B8D4C6',
    mutedTextFill: '#617C70',
    watermarkFill: '#8AA397',
  },
};

const ROW_COUNTS = [5, 5, 5, 5, 4, 2] as const;

const PDF_SANS_FONT = '"Helvetica", Arial, sans-serif';

interface PageDescriptor {
  id: string;
  items: string[];
  modeTag: string;
}

function buildPages(alphabetMode: AlphabetMode): PageDescriptor[] {
  if (alphabetMode === 'lowercase') {
    return [{ id: 'lowercase', items: LOWERCASE_ALPHABET, modeTag: 'Lowercase a–z' }];
  }
  if (alphabetMode === 'paired') {
    return [{ id: 'paired', items: PAIRED_ALPHABET, modeTag: 'Uppercase & Lowercase Aa–Zz' }];
  }
  if (alphabetMode === 'both') {
    return [
      { id: 'uppercase', items: UPPERCASE_ALPHABET, modeTag: 'Uppercase A–Z' },
      { id: 'lowercase', items: LOWERCASE_ALPHABET, modeTag: 'Lowercase a–z' },
    ];
  }
  return [{ id: 'uppercase', items: UPPERCASE_ALPHABET, modeTag: 'Uppercase A–Z' }];
}

function clampText(text: string, maxChars: number): string {
  const cleaned = text.trim();
  if (cleaned.length <= maxChars) {
    return cleaned;
  }
  return `${cleaned.slice(0, maxChars - 1).trimEnd()}...`;
}

function estimateTextWidthPt(text: string, fontSize: number, bold = false): number {
  const factor = bold ? 0.58 : 0.54;
  return text.length * fontSize * factor;
}

function roundPt(value: number): string {
  return Number(value.toFixed(2)).toString();
}

export interface AlphabetCanvasProps {
  title: string;
  subtitle: string;
  showStudentHeader: boolean;
  leftHeaderLabel: string;
  rightHeaderLabel: string;
  alphabetMode: AlphabetMode;
  traceStyle: TraceStyle;
  tileShape: TileShape;
  paper: PaperConfig;
  themeId: ThemeId;
  hostTier?: HostTier;
  sheetWidthClass?: string;
  onRegisterSvg: (pageIndex: number, el: SVGSVGElement | null) => void;
}

export function AlphabetCanvas({
  title,
  subtitle,
  showStudentHeader,
  leftHeaderLabel,
  rightHeaderLabel,
  alphabetMode,
  traceStyle,
  tileShape,
  paper,
  themeId,
  hostTier = 'free',
  sheetWidthClass = 'sheet-fit-letter',
  onRegisterSvg,
}: AlphabetCanvasProps) {
  const palette = WORKSHEET_PALETTES[themeId];
  const activeTheme =
    THEME_OPTIONS.find((option) => option.id === themeId) ?? THEME_OPTIONS[0];
  const showFreeWatermark = hostTier !== 'pro' && !activeTheme.isPro;

  const pages = useMemo(() => buildPages(alphabetMode), [alphabetMode]);
  const pageCount = pages.length;

  const { widthPt, heightPt, marginPt } = paper;
  const centerX = widthPt / 2;

  // Content stays strictly inside the 36pt print-safe margin on every paper size
  const safeLeft = marginPt + 12;
  const safeRight = widthPt - marginPt - 12;
  const safeWidth = safeRight - safeLeft;
  const safeTop = marginPt;
  const safeBottom = heightPt - marginPt;

  const displayTitle = clampText(title || 'Alphabet Practice', 50);
  const displaySubtitle = clampText(subtitle || 'Trace each letter below!', 75);
  const cleanLeftLabel = clampText(leftHeaderLabel || 'Name:', 24);
  const cleanRightLabel = clampText(rightHeaderLabel || 'Class:', 24);

  // Dynamically scale long titles so they never clip against the safe margin
  const titleFontSize =
    displayTitle.length > 34 ? 21 : displayTitle.length > 24 ? 24 : 28;
  const subtitleFontSize = displaySubtitle.length > 52 ? 10.5 : 11.5;

  // Vertical layout rhythm
  const studentRowY = safeTop + 18;
  const titleY = showStudentHeader ? safeTop + 62 : safeTop + 36;
  const subtitleY = titleY + 21;
  const gridTopY = subtitleY + 22;
  const footerY = safeBottom - 6;
  const gridBottomY = safeBottom - (showFreeWatermark || pageCount > 1 ? 22 : 12);
  const availableGridHeight = gridBottomY - gridTopY;

  // Grid geometry matching the 5-5-5-5-4-2 centered simple style reference
  const colGap = 15;
  const rowGap = 11;
  const maxCols = 5;
  const maxTileW = (safeWidth - colGap * (maxCols - 1)) / maxCols;
  const maxTileH = (availableGridHeight - rowGap * (ROW_COUNTS.length - 1)) / ROW_COUNTS.length;
  // Keep pennant tiles close to the graceful ~1:1.02 reference proportion
  const tileW = Math.min(maxTileW, maxTileH * 1.04);
  const tileH = Math.min(maxTileH, tileW * 1.04);
  const totalGridH = ROW_COUNTS.length * tileH + (ROW_COUNTS.length - 1) * rowGap;
  const gridStartY = gridTopY + Math.max(0, (availableGridHeight - totalGridH) / 2);

  // Student header horizontal rule positions
  const headerFontSize = 10.5;
  const leftLabelW = estimateTextWidthPt(cleanLeftLabel, headerFontSize, true);
  const rightLabelW = estimateTextWidthPt(cleanRightLabel, headerFontSize, true);
  const leftLineStartX = safeLeft + leftLabelW + 6;
  const leftLineEndX = safeLeft + safeWidth * 0.56;
  const rightSectionStartX = safeLeft + safeWidth * 0.64;
  const rightLineStartX = rightSectionStartX + rightLabelW + 6;
  const rightLineEndX = safeRight;

  // Outer pastel frame inset (16pt from edge, rounded white inner sheet)
  const frameInset = 16;
  const aspectClass =
    paper.id === 'a4' ? 'aspect-[595.28/841.89]' : 'aspect-[612/792]';

  // Tile & glyph metrics
  const bannerTipH = tileShape === 'banner' ? tileH * 0.165 : 0;
  const tileBodyH = tileH - bannerTipH;

  const isPairedMode = alphabetMode === 'paired';
  const singleScale = Math.min(tileW * 0.72, tileBodyH * 0.8) / 100;
  const pairedScale = Math.min((tileW * 0.82) / 150, (tileBodyH * 0.66) / 100);
  const glyphScale = isPairedMode ? pairedScale : singleScale;

  const dotSpacingNormalized = isPairedMode ? 11.4 : 9.4;
  const dotRadius = isPairedMode ? 1.12 : 1.42;
  const dashedStrokeWidth = isPairedMode ? 1.55 : 2.1;
  const ghostStrokeWidth = isPairedMode ? 2.4 : 3.4;

  return (
    <>
      {pages.map((page, pageIndex) => {
        const pageNumber = pageIndex + 1;
        const pageSubtitle =
          pageCount > 1
            ? `${displaySubtitle}  ·  ${page.modeTag}`
            : displaySubtitle;

        // Precompute tile layout and vector glyph geometry for this page
        const tileEntries: Array<{
          key: string;
          label: string;
          x: number;
          y: number;
          glyphs: ReturnType<typeof buildGlyphGeometry>[];
          baselineY: number;
        }> = [];

        let itemCursor = 0;
        ROW_COUNTS.forEach((colsInRow, rowIndex) => {
          const rowWidth = colsInRow * tileW + (colsInRow - 1) * colGap;
          const rowStartX = centerX - rowWidth / 2;
          const tileY = gridStartY + rowIndex * (tileH + rowGap);

          for (let col = 0; col < colsInRow; col += 1) {
            const token = page.items[itemCursor];
            itemCursor += 1;
            if (!token) {
              continue;
            }
            const tileX = rowStartX + col * (tileW + colGap);
            const tileCenterX = tileX + tileW / 2;

            // Vertical optical alignment inside the tile body
            const hasDescender = /[gjpqy]/.test(token);
            const hasAscenderOrUpper = /[A-Zbdhfklt]/.test(token);
            const visualTopNorm = hasAscenderOrUpper ? 12 : 34;
            const visualBottomNorm = hasDescender ? 94 : 82;
            const visualMidNorm = (visualTopNorm + visualBottomNorm) / 2;
            const targetMidY =
              tileShape === 'banner'
                ? tileY + tileBodyH * 0.54
                : tileY + tileH * 0.51;
            const originY = targetMidY - visualMidNorm * glyphScale;
            const baselineY = originY + 82 * glyphScale;

            const glyphs: ReturnType<typeof buildGlyphGeometry>[] = [];

            if (token.length === 2) {
              const firstChar = token[0];
              const secondChar = token[1];
              const w1 = getGlyphBoundsWidth(firstChar);
              const w2 = getGlyphBoundsWidth(secondChar);
              const pairGap = 13;
              const totalPairNormW = w1 + pairGap + w2;
              const startX = tileCenterX - (totalPairNormW * glyphScale) / 2;
              const firstCenterX = startX + (w1 * glyphScale) / 2;
              const secondCenterX =
                startX + (w1 + pairGap + w2 / 2) * glyphScale;

              glyphs.push(
                buildGlyphGeometry(firstChar, {
                  originX: firstCenterX,
                  originY,
                  scale: glyphScale,
                  dotSpacingNormalized,
                }),
                buildGlyphGeometry(secondChar, {
                  originX: secondCenterX,
                  originY,
                  scale: glyphScale,
                  dotSpacingNormalized,
                })
              );
            } else {
              glyphs.push(
                buildGlyphGeometry(token, {
                  originX: tileCenterX,
                  originY,
                  scale: glyphScale,
                  dotSpacingNormalized,
                })
              );
            }

            tileEntries.push({
              key: `${page.id}-${token}`,
              label: token,
              x: tileX,
              y: tileY,
              glyphs,
              baselineY,
            });
          }
        });

        return (
          <div
            key={`${paper.id}-${page.id}`}
            className={`print-sheet-frame mx-auto shrink-0 overflow-hidden ${aspectClass} ${sheetWidthClass} bg-white shadow-[0_12px_32px_rgba(15,23,42,0.12),0_2px_6px_rgba(15,23,42,0.06)] ring-1 ring-slate-900/8`}
          >
            <svg
              ref={(el) => onRegisterSvg(pageIndex, el)}
              xmlns="http://www.w3.org/2000/svg"
              width={widthPt}
              height={heightPt}
              viewBox={`0 0 ${widthPt} ${heightPt}`}
              preserveAspectRatio="xMidYMid meet"
              className="w-full h-auto block"
              role="img"
              aria-label={`${displayTitle} (${page.modeTag}) - Page ${pageNumber} of ${pageCount}`}
            >
              {/* Full-bleed flat page background (white for Ink Saver, pastel frame for Pro themes) */}
              <rect
                x={0}
                y={0}
                width={widthPt}
                height={heightPt}
                fill={palette.outerFrameFill ?? palette.innerCardFill}
              />

              {/* Rounded white sheet card inside pastel outer frame (Pro themes) */}
              {palette.outerFrameFill ? (
                <rect
                  x={frameInset}
                  y={frameInset}
                  width={widthPt - frameInset * 2}
                  height={heightPt - frameInset * 2}
                  rx={18}
                  ry={18}
                  fill={palette.innerCardFill}
                />
              ) : null}

              {/* Minimalist Ink Saver safe-margin subtle frame */}
              {palette.innerCardStroke ? (
                <rect
                  x={marginPt - 6}
                  y={marginPt - 6}
                  width={widthPt - (marginPt - 6) * 2}
                  height={heightPt - (marginPt - 6) * 2}
                  rx={12}
                  ry={12}
                  fill="none"
                  stroke={palette.innerCardStroke}
                  strokeWidth={0.9}
                />
              ) : null}

              {/* Optional Student Header Row (Name & Class) */}
              {showStudentHeader ? (
                <g>
                  <text
                    x={safeLeft}
                    y={studentRowY}
                    fill={palette.labelFill}
                    fontFamily={PDF_SANS_FONT}
                    fontSize={headerFontSize}
                    fontWeight={700}
                    textAnchor="start"
                    dominantBaseline="alphabetic"
                  >
                    {cleanLeftLabel}
                  </text>
                  <line
                    x1={Math.min(leftLineStartX, leftLineEndX - 24)}
                    y1={studentRowY + 2}
                    x2={leftLineEndX}
                    y2={studentRowY + 2}
                    stroke={palette.ruleStroke}
                    strokeWidth={1.15}
                    strokeLinecap="round"
                  />

                  <text
                    x={rightSectionStartX}
                    y={studentRowY}
                    fill={palette.labelFill}
                    fontFamily={PDF_SANS_FONT}
                    fontSize={headerFontSize}
                    fontWeight={700}
                    textAnchor="start"
                    dominantBaseline="alphabetic"
                  >
                    {cleanRightLabel}
                  </text>
                  <line
                    x1={Math.min(rightLineStartX, rightLineEndX - 24)}
                    y1={studentRowY + 2}
                    x2={rightLineEndX}
                    y2={studentRowY + 2}
                    stroke={palette.ruleStroke}
                    strokeWidth={1.15}
                    strokeLinecap="round"
                  />
                </g>
              ) : null}

              {/* Centered Worksheet Title & Instruction */}
              <text
                x={centerX}
                y={titleY}
                fill={palette.headingFill}
                fontFamily={PDF_SANS_FONT}
                fontSize={titleFontSize}
                fontWeight={700}
                letterSpacing={0.3}
                textAnchor="middle"
                dominantBaseline="alphabetic"
              >
                {displayTitle}
              </text>

              <text
                x={centerX}
                y={subtitleY}
                fill={palette.subtitleFill}
                fontFamily={PDF_SANS_FONT}
                fontSize={subtitleFontSize}
                fontWeight={600}
                textAnchor="middle"
                dominantBaseline="alphabetic"
              >
                {pageSubtitle}
              </text>

              {/* 26-Letter Tracing Grid (5-5-5-5-4-2 centered rows) */}
              <g>
                {tileEntries.map((entry) => {
                  const { x, y } = entry;
                  const bannerPath = `M${roundPt(x)} ${roundPt(y)} L${roundPt(x + tileW)} ${roundPt(y)} L${roundPt(x + tileW)} ${roundPt(y + tileBodyH)} L${roundPt(x + tileW / 2)} ${roundPt(y + tileH)} L${roundPt(x)} ${roundPt(y + tileBodyH)} Z`;

                  return (
                    <g key={entry.key}>
                      {/* Tile Container Frame */}
                      {tileShape === 'banner' ? (
                        <path
                          d={bannerPath}
                          fill={palette.tileFill}
                          stroke={palette.tileStroke}
                          strokeWidth={1.05}
                          strokeDasharray="1.4 2.4"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      ) : tileShape === 'rounded' ? (
                        <rect
                          x={x}
                          y={y + 2}
                          width={tileW}
                          height={tileH - 6}
                          rx={10}
                          ry={10}
                          fill={palette.tileFill}
                          stroke={palette.tileStroke}
                          strokeWidth={1}
                        />
                      ) : (
                        <line
                          x1={x + 8}
                          y1={entry.baselineY}
                          x2={x + tileW - 8}
                          y2={entry.baselineY}
                          stroke={palette.minimalGuideStroke}
                          strokeWidth={0.95}
                          strokeDasharray="2.5 2.5"
                          strokeLinecap="round"
                        />
                      )}

                      {/* Vector Tracing Letterform(s) */}
                      {entry.glyphs.map((glyph, glyphIdx) => (
                        <g key={`${entry.key}-g-${glyphIdx}`}>
                          {traceStyle === 'dotted' ? (
                            glyph.dots.map((dot, dotIdx) => (
                              <circle
                                key={dotIdx}
                                cx={Number(dot.x.toFixed(2))}
                                cy={Number(dot.y.toFixed(2))}
                                r={dotRadius}
                                fill={palette.traceInk}
                              />
                            ))
                          ) : traceStyle === 'dashed' ? (
                            <>
                              {glyph.paths.map((pathD, pathIdx) => (
                                <path
                                  key={pathIdx}
                                  d={pathD}
                                  fill="none"
                                  stroke={palette.traceInk}
                                  strokeWidth={dashedStrokeWidth}
                                  strokeDasharray={isPairedMode ? '3.2 3.8' : '4 4.8'}
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                              ))}
                              {glyph.tittleDots.map((dot, dotIdx) => (
                                <circle
                                  key={`t-${dotIdx}`}
                                  cx={Number(dot.x.toFixed(2))}
                                  cy={Number(dot.y.toFixed(2))}
                                  r={dashedStrokeWidth * 0.72}
                                  fill={palette.traceInk}
                                />
                              ))}
                            </>
                          ) : (
                            <>
                              {glyph.paths.map((pathD, pathIdx) => (
                                <path
                                  key={pathIdx}
                                  d={pathD}
                                  fill="none"
                                  stroke={palette.ghostInk}
                                  strokeWidth={ghostStrokeWidth}
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                              ))}
                              {glyph.tittleDots.map((dot, dotIdx) => (
                                <circle
                                  key={`g-${dotIdx}`}
                                  cx={Number(dot.x.toFixed(2))}
                                  cy={Number(dot.y.toFixed(2))}
                                  r={ghostStrokeWidth * 0.56}
                                  fill={palette.ghostInk}
                                />
                              ))}
                            </>
                          )}
                        </g>
                      ))}
                    </g>
                  );
                })}
              </g>

              {/* Free-Tier Centered Footer Watermark (ONLY on Free theme when hostTier !== 'pro') */}
              {showFreeWatermark ? (
                <text
                  x={centerX}
                  y={footerY}
                  fill={palette.watermarkFill}
                  fontFamily={PDF_SANS_FONT}
                  fontSize={8}
                  fontWeight={400}
                  letterSpacing={0.4}
                  textAnchor="middle"
                  dominantBaseline="alphabetic"
                >
                  PrintReadyTool.com
                </text>
              ) : null}

              {/* Subtle Page Number on Multi-Page Worksheets (right-aligned, never collides with watermark) */}
              {pageCount > 1 ? (
                <text
                  x={safeRight}
                  y={footerY}
                  fill={palette.mutedTextFill}
                  fontFamily={PDF_SANS_FONT}
                  fontSize={8}
                  fontWeight={600}
                  textAnchor="end"
                  dominantBaseline="alphabetic"
                >
                  {`Page ${pageNumber} of ${pageCount}`}
                </text>
              ) : null}
            </svg>
          </div>
        );
      })}
    </>
  );
}
