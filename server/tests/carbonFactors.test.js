import { describe, expect, it } from 'vitest';
import {
  CARBON_FACTORS,
  SUSTAINABILITY_ACTIONS,
  calculateAvoidedEmissions,
  calculateRewardPoints,
  calculateTotalFootprint,
  getCarbonFactor,
} from '../src/data/carbonFactors.js';
import { calculateScanScore } from '../src/services/carbon/carbonService.js';

describe('Carbon footprint configuration & calculations', () => {
  it('returns mandatory assignment carbon footprints for core garment categories', () => {
    expect(getCarbonFactor('t-shirt').carbonKg).toBe(5);
    expect(getCarbonFactor('jeans').carbonKg).toBe(10);
    expect(getCarbonFactor('jacket').carbonKg).toBe(15);
    expect(getCarbonFactor('shoes').carbonKg).toBe(8);
    expect(CARBON_FACTORS['t-shirt'].source).toBe('assignment_baseline');
  });

  it('normalizes case and common garment aliases safely', () => {
    expect(getCarbonFactor('T-Shirt').category).toBe('t-shirt');
    expect(getCarbonFactor('tshirt').category).toBe('t-shirt');
    expect(getCarbonFactor('Denim').category).toBe('jeans');
    expect(getCarbonFactor('sneakers').category).toBe('shoes');
  });

  it('throws a controlled error for unknown garment categories', () => {
    expect(() => getCarbonFactor('spacesuit')).toThrow(/Unsupported garment category/i);
    expect(() => getCarbonFactor('')).toThrow(/Unsupported garment category/i);
  });

  it('calculates combined carbon footprint across multiple garments', () => {
    const total = calculateTotalFootprint([
      { category: 't-shirt' }, // 5
      { category: 'jeans' }, // 10
      { category: 'jacket' }, // 15
      { category: 'shoes' }, // 8
    ]);
    expect(total).toBe(38);
  });

  it('rejects empty garment arrays when calculating total footprint', () => {
    expect(() => calculateTotalFootprint([])).toThrow(/At least one garment item/i);
  });

  it('calculates illustrative avoided emissions for each sustainability action factor', () => {
    expect(SUSTAINABILITY_ACTIONS.second_hand.factor).toBe(0.7);
    expect(SUSTAINABILITY_ACTIONS.repair.factor).toBe(0.35);
    expect(SUSTAINABILITY_ACTIONS.rewear.factor).toBe(0.2);
    expect(SUSTAINABILITY_ACTIONS.new_purchase.factor).toBe(0);

    expect(calculateAvoidedEmissions(25, 'second_hand')).toBe(17.5);
    expect(calculateAvoidedEmissions(10, 'repair')).toBe(3.5);
    expect(calculateAvoidedEmissions(15, 'rewear')).toBe(3);
    expect(calculateAvoidedEmissions(15, 'new_purchase')).toBe(0);
  });

  it('throws a controlled error for invalid sustainability actions', () => {
    expect(() => calculateAvoidedEmissions(10, 'burn_old')).toThrow(/Unsupported sustainability action/i);
  });

  it('calculates and rounds eco-reward points accurately', () => {
    // 5 kg * 0.35 = 1.75 kg avoided -> 1.75 * 10 = 17.5 -> rounded to 18
    const result = calculateScanScore({
      items: [{ category: 't-shirt', name: 'Organic Tee' }],
      actionKey: 'repair',
    });

    expect(result.totalFootprintKg).toBe(5);
    expect(result.estimatedAvoidedEmissionsKg).toBe(1.75);
    expect(result.pointsEarned).toBe(18);

    // 7 kg * 0.20 = 1.40 -> 14 pts; 0.14 * 10 = 1.4 -> 1
    expect(calculateRewardPoints(1.74)).toBe(17);
    expect(calculateRewardPoints(1.75)).toBe(18);
    expect(calculateRewardPoints(0)).toBe(0);
  });
});
