import { AppError, roundToDecimals } from '../utils/errors.js';

/**
 * Central reference table for clothing carbon footprint estimates (kg CO2e).
 *
 * - `assignment_baseline`: Mandatory values specified by the EcoScan assignment.
 * - `prototype_assumption`: Additional illustrative categories for broader wardrobe coverage.
 *
 * These are simplified educational reference values rather than verified product-level LCAs.
 */
export const CARBON_FACTORS = Object.freeze({
  't-shirt': {
    category: 't-shirt',
    label: 'T-Shirt',
    carbonKg: 5,
    source: 'assignment_baseline',
    referenceNote: 'Assignment baseline reference estimate for a standard T-shirt.',
  },
  jeans: {
    category: 'jeans',
    label: 'Jeans',
    carbonKg: 10,
    source: 'assignment_baseline',
    referenceNote: 'Assignment baseline reference estimate for denim jeans.',
  },
  jacket: {
    category: 'jacket',
    label: 'Jacket',
    carbonKg: 15,
    source: 'assignment_baseline',
    referenceNote: 'Assignment baseline reference estimate for an outerwear jacket.',
  },
  shoes: {
    category: 'shoes',
    label: 'Shoes',
    carbonKg: 8,
    source: 'assignment_baseline',
    referenceNote: 'Assignment baseline reference estimate for a pair of shoes.',
  },
  shirt: {
    category: 'shirt',
    label: 'Shirt',
    carbonKg: 6,
    source: 'prototype_assumption',
    referenceNote: 'Prototype illustrative assumption for a button-down or collared shirt.',
  },
  dress: {
    category: 'dress',
    label: 'Dress',
    carbonKg: 12,
    source: 'prototype_assumption',
    referenceNote: 'Prototype illustrative assumption for a casual or midi dress.',
  },
  hoodie: {
    category: 'hoodie',
    label: 'Hoodie',
    carbonKg: 11,
    source: 'prototype_assumption',
    referenceNote: 'Prototype illustrative assumption for a fleece sweatshirt or hoodie.',
  },
  sweater: {
    category: 'sweater',
    label: 'Sweater',
    carbonKg: 13,
    source: 'prototype_assumption',
    referenceNote: 'Prototype illustrative assumption for a knit sweater or jumper.',
  },
  shorts: {
    category: 'shorts',
    label: 'Shorts',
    carbonKg: 4,
    source: 'prototype_assumption',
    referenceNote: 'Prototype illustrative assumption for casual shorts.',
  },
  skirt: {
    category: 'skirt',
    label: 'Skirt',
    carbonKg: 7,
    source: 'prototype_assumption',
    referenceNote: 'Prototype illustrative assumption for a skirt.',
  },
});

const CATEGORY_ALIASES = Object.freeze({
  tshirt: 't-shirt',
  't shirt': 't-shirt',
  tee: 't-shirt',
  denim: 'jeans',
  trousers: 'jeans',
  sneakers: 'shoes',
  footwear: 'shoes',
  coat: 'jacket',
  outerwear: 'jacket',
  pullover: 'sweater',
  jumper: 'sweater',
});

/**
 * Configurable sustainability action factors used for illustrative avoided emissions.
 */
export const SUSTAINABILITY_ACTIONS = Object.freeze({
  second_hand: {
    key: 'second_hand',
    label: 'Bought second-hand',
    factor: 0.7,
    description: 'Illustrative credit for replacing a new garment purchase with pre-owned clothing.',
  },
  repair: {
    key: 'repair',
    label: 'Repaired and continued using',
    factor: 0.35,
    description: 'Illustrative credit for extending useful garment life through mending or repair.',
  },
  rewear: {
    key: 'rewear',
    label: 'Rewore an existing garment',
    factor: 0.2,
    description: 'Illustrative credit for choosing an existing wardrobe piece over buying new.',
  },
  new_purchase: {
    key: 'new_purchase',
    label: 'Purchased new',
    factor: 0.0,
    description: 'Logs full baseline garment footprint with zero avoided-emissions credit.',
  },
});

export const POINTS_PER_KG_AVOIDED = 10;

export function normalizeCategory(rawCategory) {
  if (typeof rawCategory !== 'string') {
    return '';
  }
  const cleaned = rawCategory.trim().toLowerCase().replace(/\s+/g, ' ');
  if (Object.hasOwn(CARBON_FACTORS, cleaned)) {
    return cleaned;
  }
  if (Object.hasOwn(CATEGORY_ALIASES, cleaned)) {
    return CATEGORY_ALIASES[cleaned];
  }
  return cleaned;
}

export function getCarbonFactor(category) {
  const normalized = normalizeCategory(category);
  if (!normalized || !Object.hasOwn(CARBON_FACTORS, normalized)) {
    throw new AppError(
      `Unsupported garment category: "${String(category)}".`,
      400,
      'INVALID_CATEGORY',
      { allowedCategories: Object.keys(CARBON_FACTORS) }
    );
  }
  return CARBON_FACTORS[normalized];
}

export function getActionFactor(actionKey) {
  if (typeof actionKey !== 'string' || !Object.hasOwn(SUSTAINABILITY_ACTIONS, actionKey.trim())) {
    throw new AppError(
      `Unsupported sustainability action: "${String(actionKey)}".`,
      400,
      'INVALID_ACTION',
      { allowedActions: Object.keys(SUSTAINABILITY_ACTIONS) }
    );
  }
  return SUSTAINABILITY_ACTIONS[actionKey.trim()];
}

export function calculateTotalFootprint(items) {
  if (!Array.isArray(items) || items.length === 0) {
    throw new AppError('At least one garment item is required to calculate carbon footprint.', 400, 'EMPTY_ITEMS');
  }

  const total = items.reduce((sum, item) => {
    const categoryInput = typeof item === 'string' ? item : item?.category;
    const factor = getCarbonFactor(categoryInput);
    return sum + factor.carbonKg;
  }, 0);

  return roundToDecimals(total, 2);
}

export function calculateAvoidedEmissions(totalFootprintKg, actionKey) {
  const numericFootprint = Number(totalFootprintKg);
  if (!Number.isFinite(numericFootprint) || numericFootprint < 0) {
    throw new AppError('Total footprint must be a non-negative number.', 400, 'INVALID_FOOTPRINT');
  }

  const action = getActionFactor(actionKey);
  return roundToDecimals(numericFootprint * action.factor, 2);
}

export function calculateRewardPoints(estimatedAvoidedEmissionsKg) {
  const numericAvoided = Number(estimatedAvoidedEmissionsKg);
  if (!Number.isFinite(numericAvoided) || numericAvoided < 0) {
    throw new AppError('Avoided emissions must be a non-negative number.', 400, 'INVALID_AVOIDED_EMISSIONS');
  }

  return Math.round(numericAvoided * POINTS_PER_KG_AVOIDED);
}

export function listCategories() {
  return Object.values(CARBON_FACTORS);
}

export function listActions() {
  return Object.values(SUSTAINABILITY_ACTIONS);
}
