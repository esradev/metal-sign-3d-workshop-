import {
  DrawingUnit,
  PaperDimensionsMm,
  PaperOrientation,
  PaperSize,
} from '@/src/types/technicalDrawing';

export const PAPER_SIZES_MM: Record<PaperSize, PaperDimensionsMm> = {
  A4: { widthMm: 210, heightMm: 297 },
  A3: { widthMm: 297, heightMm: 420 },
  A2: { widthMm: 420, heightMm: 594 },
  A1: { widthMm: 594, heightMm: 841 },
};

export const STANDARD_SCALE_DENOMS = [1, 2, 5, 10, 15, 20, 25, 30, 40, 50, 75, 100];

export function getOrientedPaperDimensionsMm(
  size: PaperSize,
  orientation: PaperOrientation
): PaperDimensionsMm {
  const base = PAPER_SIZES_MM[size];
  if (orientation === 'landscape') {
    return {
      widthMm: Math.max(base.widthMm, base.heightMm),
      heightMm: Math.min(base.widthMm, base.heightMm),
    };
  }
  return {
    widthMm: Math.min(base.widthMm, base.heightMm),
    heightMm: Math.max(base.widthMm, base.heightMm),
  };
}

/**
 * Converts a raw value in millimeters (the drawing engine's canonical model unit)
 * into display text in mm, cm, m, or in. Never mutates underlying model values.
 */
export function convertMmToUnit(mm: number, unit: DrawingUnit): number {
  switch (unit) {
    case 'mm':
      return mm;
    case 'cm':
      return mm / 10;
    case 'm':
      return mm / 1000;
    case 'in':
      return mm / 25.4;
  }
}

export function formatDrawingNumberFromMm(mm: number, unit: DrawingUnit): string {
  const converted = convertMmToUnit(mm, unit);
  switch (unit) {
    case 'mm':
      return `${Math.round(converted)}`;
    case 'cm': {
      const r = Math.round(converted * 10) / 10;
      return Number.isInteger(r) ? `${r}` : r.toFixed(1);
    }
    case 'm':
      return converted.toFixed(3);
    case 'in':
      return (Math.round(converted * 100) / 100).toFixed(2);
  }
}

export function formatDrawingDimensionMm(
  mm: number,
  unit: DrawingUnit,
  includeUnit = false
): string {
  const num = formatDrawingNumberFromMm(mm, unit);
  return includeUnit ? `${num} ${unit}` : num;
}

export function selectOptimalScaleDenom(
  modelWidthMm: number,
  modelHeightMm: number,
  availWidthMm: number,
  availHeightMm: number
): number {
  if (availWidthMm <= 0 || availHeightMm <= 0) return 20;
  for (const denom of STANDARD_SCALE_DENOMS) {
    if (
      modelWidthMm / denom <= availWidthMm &&
      modelHeightMm / denom <= availHeightMm
    ) {
      return denom;
    }
  }
  return STANDARD_SCALE_DENOMS[STANDARD_SCALE_DENOMS.length - 1];
}
