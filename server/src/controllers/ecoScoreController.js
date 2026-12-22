import {
  calculateTotalFootprint,
} from '../data/carbonFactors.js';
import { calculateScanScore, enrichGarmentList } from '../services/carbon/carbonService.js';
import { scanStore } from '../store/scanStore.js';
import { walletStore } from '../store/walletStore.js';
import { AppError } from '../utils/errors.js';

function applyCategoryCorrections(existingItems, correctedCategories) {
  if (!correctedCategories) {
    return existingItems;
  }

  // Support either { [itemId]: category } object or [{ itemId, category }] array
  const lookup = new Map();
  if (Array.isArray(correctedCategories)) {
    for (const entry of correctedCategories) {
      if (entry && typeof entry.itemId === 'string' && typeof entry.category === 'string') {
        lookup.set(entry.itemId, entry.category);
      }
    }
  } else if (typeof correctedCategories === 'object') {
    for (const [itemId, category] of Object.entries(correctedCategories)) {
      lookup.set(itemId, category);
    }
  } else {
    throw new AppError('correctedCategories must be an object or an array.', 400, 'INVALID_CORRECTIONS');
  }

  return existingItems.map((item) =>
    lookup.has(item.id)
      ? {
          ...item,
          category: lookup.get(item.id),
          name: item.name,
        }
      : item
  );
}

function resolveCandidateItems(scan, { items, correctedCategories }) {
  return Array.isArray(items)
    ? items
    : applyCategoryCorrections(scan.items, correctedCategories);
}

export function previewEcoScore(req, res, next) {
  try {
    const { scanId, selectedAction, correctedCategories, items } = req.body || {};

    let candidateItems = items;
    if (!Array.isArray(candidateItems)) {
      if (typeof scanId !== 'string' || !scanId.trim()) {
        throw new AppError('Provide either items or a valid scanId to preview.', 400, 'MISSING_SCAN_ID');
      }
      const scan = scanStore.getById(scanId.trim());
      if (!scan) {
        throw new AppError('Scan session not found or expired.', 404, 'SCAN_NOT_FOUND');
      }
      candidateItems = resolveCandidateItems(scan, { items, correctedCategories });
    }

    if (!selectedAction) {
      const enrichedItems = enrichGarmentList(candidateItems);
      const totalFootprintKg = calculateTotalFootprint(enrichedItems);
      return res.status(200).json({
        items: enrichedItems,
        totalFootprintKg,
        action: null,
        estimatedAvoidedEmissionsKg: null,
        pointsEarned: null,
      });
    }

    const scoreResult = calculateScanScore({
      items: candidateItems,
      actionKey: selectedAction,
    });

    return res.status(200).json({
      items: scoreResult.items,
      totalFootprintKg: scoreResult.totalFootprintKg,
      action: scoreResult.action,
      estimatedAvoidedEmissionsKg: scoreResult.estimatedAvoidedEmissionsKg,
      pointsEarned: scoreResult.pointsEarned,
    });
  } catch (error) {
    next(error);
  }
}

export function submitEcoScore(req, res, next) {
  try {
    const { scanId, selectedAction, correctedCategories, items } = req.body || {};

    if (typeof scanId !== 'string' || !scanId.trim()) {
      throw new AppError('A valid scanId is required.', 400, 'MISSING_SCAN_ID');
    }

    const scan = scanStore.getById(scanId.trim());
    if (!scan) {
      throw new AppError('Scan session not found or expired.', 404, 'SCAN_NOT_FOUND');
    }

    if (scan.scored) {
      throw new AppError(
        'Points have already been awarded for this scan session.',
        409,
        'DUPLICATE_SCAN_SCORE'
      );
    }

    const candidateItems = resolveCandidateItems(scan, { items, correctedCategories });

    const scoreResult = calculateScanScore({
      items: candidateItems,
      actionKey: selectedAction,
    });

    const scoredAt = new Date().toISOString();
    const updatedScan = scanStore.update(scan.scanId, {
      items: scoreResult.items,
      totalFootprintKg: scoreResult.totalFootprintKg,
      scored: true,
      scoredAt,
      selectedAction: scoreResult.action.key,
      ecoScore: {
        totalFootprintKg: scoreResult.totalFootprintKg,
        estimatedAvoidedEmissionsKg: scoreResult.estimatedAvoidedEmissionsKg,
        pointsEarned: scoreResult.pointsEarned,
        action: scoreResult.action,
      },
    });

    const itemsSummary = scoreResult.items.map((item) => item.categoryLabel).join(', ');
    const wallet = walletStore.recordScanReward({
      scanId: updatedScan.scanId,
      pointsEarned: scoreResult.pointsEarned,
      avoidedEmissionsKg: scoreResult.estimatedAvoidedEmissionsKg,
      totalFootprintKg: scoreResult.totalFootprintKg,
      actionLabel: scoreResult.action.label,
      itemCount: scoreResult.items.length,
      itemsSummary,
    });

    res.status(200).json({
      scanId: updatedScan.scanId,
      scored: true,
      scoredAt,
      items: scoreResult.items,
      totalFootprintKg: scoreResult.totalFootprintKg,
      action: scoreResult.action,
      estimatedAvoidedEmissionsKg: scoreResult.estimatedAvoidedEmissionsKg,
      pointsEarned: scoreResult.pointsEarned,
      disclaimer:
        'Avoided emissions and eco-points are illustrative reward-program estimates, not verified product-level LCA values.',
      wallet,
    });
  } catch (error) {
    next(error);
  }
}
