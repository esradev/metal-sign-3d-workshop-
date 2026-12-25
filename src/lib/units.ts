import { DimensionUnit } from '@/src/types/configurator';

/**
 * Formats a value stored in centimeters into mm, cm, or m with optional unit suffix.
 */
export function formatCmValue(
  cm: number,
  unit: DimensionUnit,
  unitLabels?: { mm: string; cm: string; m: string },
  decimalsForCm = 0
): string {
  let numStr: string;
  if (unit === 'mm') {
    numStr = `${Math.round(cm * 10)}`;
  } else if (unit === 'm') {
    numStr = (cm / 100).toFixed(2);
  } else {
    const rounded =
      decimalsForCm > 0
        ? Number(cm.toFixed(decimalsForCm))
        : Math.round(cm * 10) / 10;
    numStr = `${rounded}`;
  }

  if (!unitLabels) return numStr;
  return `${numStr} ${unitLabels[unit]}`;
}

export function formatTripleCm(
  wCm: number,
  hCm: number,
  dCm: number,
  unit: DimensionUnit,
  unitLabels: { mm: string; cm: string; m: string }
): string {
  const fmtNum = (cm: number) => formatCmValue(cm, unit);
  return `${fmtNum(wCm)}×${fmtNum(hCm)}×${fmtNum(dCm)} ${unitLabels[unit]}`;
}
