import { Router } from 'express';
import {
  createAnalysisController,
  getCarbonFactors,
} from '../controllers/analysisController.js';
import { previewEcoScore, submitEcoScore } from '../controllers/ecoScoreController.js';
import { getHealth } from '../controllers/healthController.js';
import { getOffers, postRedeemOffer } from '../controllers/offersController.js';
import { getWallet } from '../controllers/walletController.js';
import { analysisApiLimiter } from '../middleware/rateLimiter.js';
import { uploadClothingImage, validateUploadedImage } from '../middleware/upload.js';

export function createApiRouter({ recognitionService }) {
  const router = Router();
  const analyzeClothing = createAnalysisController({ recognitionService });

  router.get('/health', getHealth);
  router.get('/carbon-factors', getCarbonFactors);

  router.post(
    '/analysis',
    analysisApiLimiter,
    uploadClothingImage,
    validateUploadedImage,
    analyzeClothing
  );

  router.post('/eco-score/preview', previewEcoScore);
  router.post('/eco-score', submitEcoScore);
  router.get('/wallet', getWallet);
  router.get('/offers', getOffers);
  router.post('/redeem', postRedeemOffer);

  return router;
}
