import crypto from 'node:crypto';
import {
  POINTS_PER_KG_AVOIDED,
  calculateTotalFootprint,
} from '../data/carbonFactors.js';
import { calculateScanScore, enrichGarmentList } from '../services/carbon/carbonService.js';
import { carbonStore } from '../store/carbonStore.js';
import { scanStore } from '../store/scanStore.js';

export function getCarbonFactors(_req, res) {
  const sampleInsight = calculateScanScore({
    items: [{ category: 'jacket' }, { category: 'jeans' }],
    actionKey: 'second_hand',
  });

  res.status(200).json({
    categories: carbonStore.listCategories(),
    actions: carbonStore.listActions(),
    pointsPerKgAvoided: POINTS_PER_KG_AVOIDED,
    sampleInsight: {
      items: sampleInsight.items,
      totalFootprintKg: sampleInsight.totalFootprintKg,
      action: sampleInsight.action,
      estimatedAvoidedEmissionsKg: sampleInsight.estimatedAvoidedEmissionsKg,
      pointsEarned: sampleInsight.pointsEarned,
    },
    methodologyNote:
      'Carbon values and action factors are illustrative educational reference assumptions rather than verified product-level life-cycle assessments (LCAs).',
  });
}

export function createAnalysisController({ recognitionService }) {
  return async function analyzeClothing(req, res, next) {
    try {
      const recognitionResult = await recognitionService.analyzeImage({
        originalName: req.file.safeOriginalName,
        mimeType: req.file.mimetype,
        buffer: req.file.buffer,
      });

      const enrichedItems = enrichGarmentList(recognitionResult.items);
      const totalFootprintKg = calculateTotalFootprint(enrichedItems);
      const scanId = crypto.randomUUID();
      const createdAt = new Date().toISOString();

      // Store only structured scan metadata; uploaded image buffer is discarded after analysis.
      const scanRecord = {
        scanId,
        createdAt,
        recognitionMode: recognitionResult.mode,
        isDemo: Boolean(recognitionResult.isDemo),
        recognitionNotice: recognitionResult.notice,
        items: enrichedItems,
        totalFootprintKg,
        scored: false,
        selectedAction: null,
        ecoScore: null,
        fileMeta: {
          mimeType: req.file.mimetype,
          sizeBytes: req.file.size,
        },
      };

      scanStore.create(scanRecord);

      res.status(200).json({
        scanId: scanRecord.scanId,
        createdAt: scanRecord.createdAt,
        recognitionMode: scanRecord.recognitionMode,
        isDemo: scanRecord.isDemo,
        recognitionNotice: scanRecord.recognitionNotice,
        items: scanRecord.items,
        totalFootprintKg: scanRecord.totalFootprintKg,
        availableCategories: carbonStore.listCategories(),
        sustainabilityActions: carbonStore.listActions(),
      });
    } catch (error) {
      next(error);
    }
  };
}
