import { describe, expect, it } from '@jest/globals';
import { percentageOfTotal } from '@/lib/finance/summary';

describe('percentageOfTotal', () => {
  it('menghitung rasio', () => {
    expect(percentageOfTotal(25, 100)).toBe(0.25);
    expect(percentageOfTotal(25, 0)).toBe(0);
  });
});
