import { describe, expect, it } from 'vitest';
import { basePriceSubtotal, isPerPaxUnit } from './team-workspace';

describe('basePriceSubtotal', () => {
  it('multiplies per pax and per orang items by 150 pax', () => {
    expect(isPerPaxUnit('per pax')).toBe(true);
    expect(isPerPaxUnit('per orang')).toBe(true);
    expect(basePriceSubtotal(250_000, 'per pax', 150)).toBe(37_500_000);
    expect(basePriceSubtotal(150_000, 'per pax', 150)).toBe(22_500_000);
    expect(basePriceSubtotal(40_000, 'per orang', 150)).toBe(6_000_000);
  });

  it('keeps paket, per hari, and empty unit at 1x base price', () => {
    expect(basePriceSubtotal(5_000_000, 'paket', 150)).toBe(5_000_000);
    expect(basePriceSubtotal(250_000, 'per hari', 150)).toBe(250_000);
    expect(basePriceSubtotal(500_000, '', 150)).toBe(500_000);
  });

  it('returns null when price is empty', () => {
    expect(basePriceSubtotal(null, 'per pax', 150)).toBeNull();
  });
});