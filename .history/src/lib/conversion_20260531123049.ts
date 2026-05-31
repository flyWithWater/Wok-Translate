import type { MeasureUnit } from '../data/types';

export function convertUnit(value: number, from: MeasureUnit, to: MeasureUnit): number | null {
  if (!Number.isFinite(value)) {
    return null;
  }

  if (from.type !== to.type) {
    return null;
  }

  return (value * from.toBase) / to.toBase;
}

export function cToF(c: number): number {
  return (c * 9) / 5 + 32;
}

export function fToC(f: number): number {
  return ((f - 32) * 5) / 9;
}

export function formatResult(n: number): string {
  if (!Number.isFinite(n)) {
    return '—';
  }

  if (Number.isInteger(n)) {
    return String(n);
  }

  const fixed = n.toFixed(1);

  if (fixed.includes('e') || fixed.includes('E')) {
    return n.toLocaleString('en-US', {
      useGrouping: false,
      maximumFractionDigits: 1,
    });
  }

  return fixed;
}