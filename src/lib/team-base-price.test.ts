import { describe, expect, it } from 'vitest';
import { applyMarkup, basePriceSubtotal, isEntertainmentItem, isPerPaxUnit, selectedBasePriceTotal } from './team-workspace';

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

  it('identifies entertainment options and sums only selected rows', () => {
    expect(isEntertainmentItem('Gala Dinner', 'Band')).toBe(true);
    expect(isEntertainmentItem('Gala Dinner', 'Bajidor Etnik')).toBe(true);
    expect(isEntertainmentItem('Gala Dinner', 'Dangdut')).toBe(true);
    expect(isEntertainmentItem('Hiburan', 'Akustik')).toBe(true);
    expect(isEntertainmentItem('Aktivitas', 'Rafting')).toBe(false);

    const rows = [
      { id: 'rafting', price: 250_000, unit: 'per pax' },
      { id: 'band', price: 6_000_000, unit: 'paket' },
      { id: 'akustik', price: 3_000_000, unit: 'paket' },
    ];
    expect(selectedBasePriceTotal(rows, new Set(['rafting', 'band']), 150)).toBe(43_500_000);
    expect(selectedBasePriceTotal(rows, new Set(['rafting', 'akustik']), 150)).toBe(40_500_000);
  });

  it('applies markup percentage to subtotal and preserves null', () => {
    expect(applyMarkup(37_500_000, 10)).toBe(41_250_000);
    expect(applyMarkup(6_000_000, 15)).toBe(6_900_000);
    expect(applyMarkup(5_000_000, 0)).toBe(5_000_000);
    expect(applyMarkup(null, 10)).toBeNull();
  });
});