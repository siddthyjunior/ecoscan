import {
  calculateAvoidedEmissions,
  calculateRewardPoints,
  calculateTotalFootprint,
  getActionFactor,
  getCarbonFactor,
} from '../../data/carbonFactors.js';
import { AppError } from '../../utils/errors.js';

export const MAX_ITEMS_PER_SCAN = 25;

function normalizeConfidence(rawConfidence) {
  const num = Number(rawConfidence);
  if (!Number.isFinite(num)) {
    return 75;
  }
  const scaled = num > 0 && num <= 1 ? num * 100 : num;
  return Math.max(0, Math.min(100, Math.round(scaled)));
}

function sanitizeText(value, fallback = '', maxLen = 180) {
  if (typeof value !== 'string') {
    return fallback;
  }
  const trimmed = value.trim().replace(/\s+/g, ' ');
  return trimmed ? trimmed.slice(0, maxLen) : fallback;
}

export function enrichGarmentItem(rawItem, index = 0) {
  if (!rawItem || typeof rawItem !== 'object') {
    throw new AppError('Each garment entry must be an object.', 400, 'INVALID_GARMENT_ITEM');
  }

  const factor = getCarbonFactor(rawItem.category);
  const rawId = sanitizeText(rawItem.id, `item-${index + 1}`, 48);
  const name = sanitizeText(rawItem.name, factor.label, 80);
  const description = sanitizeText(
    rawItem.description,
    `${factor.label} identified for wardrobe carbon footprint estimation.`,
    220
  );
  const material = sanitizeText(rawItem.material, '', 60) || null;

  return {
    id: rawId,
    name,
    category: factor.category,
    categoryLabel: factor.label,
    description,
    confidence: normalizeConfidence(rawItem.confidence ?? 85),
    material,
    carbonKg: factor.carbonKg,
    factorSource: factor.source,
    referenceNote: factor.referenceNote,
  };
}

export function enrichGarmentList(rawItems) {
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    throw new AppError('At least one garment item is required.', 400, 'EMPTY_ITEMS');
  }

  if (rawItems.length > MAX_ITEMS_PER_SCAN) {
    throw new AppError(
      `A single scan can include at most ${MAX_ITEMS_PER_SCAN} garments.`,
      400,
      'TOO_MANY_ITEMS'
    );
  }

  return rawItems.map((item, idx) => enrichGarmentItem(item, idx));
}

export function calculateScanScore({ items, actionKey }) {
  const enrichedItems = enrichGarmentList(items);
  const action = getActionFactor(actionKey);
  const totalFootprintKg = calculateTotalFootprint(enrichedItems);
  const estimatedAvoidedEmissionsKg = calculateAvoidedEmissions(totalFootprintKg, action.key);
  const pointsEarned = calculateRewardPoints(estimatedAvoidedEmissionsKg);

  return {
    items: enrichedItems,
    totalFootprintKg,
    action,
    estimatedAvoidedEmissionsKg,
    pointsEarned,
  };
}
