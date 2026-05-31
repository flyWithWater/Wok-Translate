import type { MeasureUnit } from '../data/types';
import unitsData from '../data/units.json';
import { cToF, convertUnit, fToC, formatResult } from './conversion';

declare const describe: any;
declare const it: any;
declare const expect: any;

const units = unitsData as MeasureUnit[];

function findUnit(id: string): MeasureUnit {
  const unit = units.find((entry) => entry.id === id);

  if (!unit) {
    throw new Error(`Missing unit: ${id}`);
  }

  return unit;
}

describe('conversion', () => {
  it('converts weight units', () => {
    expect(convertUnit(1, findUnit('jin'), findUnit('g'))).toBe(500);
    expect(convertUnit(1, findUnit('kg'), findUnit('jin'))).toBe(2);
    expect(convertUnit(1, findUnit('lb'), findUnit('g'))).toBeCloseTo(453.592, 3);
    expect(convertUnit(100, findUnit('g'), findUnit('oz'))).toBeCloseTo(3.5274, 3);
    expect(convertUnit(2, findUnit('liang'), findUnit('g'))).toBe(100);
  });

  it('converts volume units with system-specific sizes', () => {
    expect(convertUnit(1, findUnit('cup_metric'), findUnit('ml'))).toBe(250);
    expect(convertUnit(1, findUnit('cup_us'), findUnit('ml'))).toBeCloseTo(236.588, 3);
    expect(convertUnit(1, findUnit('tbsp_au'), findUnit('ml'))).toBe(20);
    expect(convertUnit(1, findUnit('tbsp_metric'), findUnit('ml'))).toBe(15);
    expect(convertUnit(1, findUnit('cup_cn'), findUnit('ml'))).toBe(180);
    expect(convertUnit(3, findUnit('tsp'), findUnit('ml'))).toBe(15);
  });

  it('returns null across unit types', () => {
    expect(convertUnit(1, findUnit('g'), findUnit('ml'))).toBeNull();
    expect(convertUnit(1, findUnit('cup_metric'), findUnit('g'))).toBeNull();
  });

  it('converts temperature', () => {
    expect(cToF(0)).toBe(32);
    expect(cToF(100)).toBe(212);
    expect(cToF(180)).toBe(356);
    expect(fToC(32)).toBe(0);
    expect(fToC(356)).toBeCloseTo(180, 5);
    expect(fToC(cToF(180))).toBeCloseTo(180, 5);
  });

  it('handles invalid and boundary values', () => {
    expect(convertUnit(Number.NaN, findUnit('g'), findUnit('kg'))).toBeNull();
    expect(convertUnit(Number.POSITIVE_INFINITY, findUnit('g'), findUnit('kg'))).toBeNull();
    expect(convertUnit(0, findUnit('jin'), findUnit('g'))).toBe(0);
    expect(convertUnit(-100, findUnit('g'), findUnit('kg'))).toBe(-0.1);
  });

  it('formats results', () => {
    expect(formatResult(500)).toBe('500');
    expect(formatResult(3.52746)).toBe('3.5');
    expect(formatResult(0.05)).toBe('0.1');
    expect(formatResult(Number.NaN)).toBe('—');
  });
});