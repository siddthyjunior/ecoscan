import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { resetAllStores } from '../src/store/resetAll.js';
import { AppError } from '../src/utils/errors.js';

// Minimal valid image headers for magic-byte upload verification
const VALID_PNG_BUFFER = Buffer.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d,
  0x49, 0x48, 0x44, 0x52,
]);

const VALID_JPEG_BUFFER = Buffer.from([
  0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01,
]);

const VALID_WEBP_BUFFER = Buffer.from([
  0x52, 0x49, 0x46, 0x46, 0x24, 0x00, 0x00, 0x00, 0x57, 0x45, 0x42, 0x50,
]);

function createMockRecognitionService(items = null) {
  return {
    getMode: () => 'demo',
    async analyzeImage() {
      return {
        mode: 'demo',
        isDemo: true,
        notice: 'Mock recognition provider for automated tests.',
        items: items || [
          {
            name: 'Denim Jacket',
            category: 'jacket',
            description: 'Mock outerwear item',
            confidence: 92,
            material: 'Cotton denim',
          },
          {
            name: 'White T-Shirt',
            category: 't-shirt',
            description: 'Mock base layer',
            confidence: 88,
            material: 'Cotton',
          },
        ],
      };
    },
  };
}

describe('EcoScan API integration tests', () => {
  beforeEach(() => {
    resetAllStores();
  });

  it('returns health status and carbon reference configuration', async () => {
    const app = createApp({ recognitionService: createMockRecognitionService() });

    const healthRes = await request(app).get('/api/health');
    expect(healthRes.status).toBe(200);
    expect(healthRes.body.status).toBe('ok');
    expect(healthRes.body.storage).toBe('in-memory');

    const factorsRes = await request(app).get('/api/carbon-factors');
    expect(factorsRes.status).toBe(200);
    expect(factorsRes.body.categories.length).toBeGreaterThanOrEqual(4);
    expect(factorsRes.body.actions).toHaveLength(4);
  });

  it('rejects missing image uploads with 400 MISSING_IMAGE', async () => {
    const app = createApp({ recognitionService: createMockRecognitionService() });

    const res = await request(app).post('/api/analysis');
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('MISSING_IMAGE');
  });

  it('rejects unsupported file formats and spoofed magic bytes', async () => {
    const app = createApp({ recognitionService: createMockRecognitionService() });

    const unsupportedRes = await request(app)
      .post('/api/analysis')
      .attach('image', Buffer.from('plain text payload'), {
        filename: 'notes.txt',
        contentType: 'text/plain',
      });
    expect(unsupportedRes.status).toBe(400);
    expect(unsupportedRes.body.error.code).toBe('UNSUPPORTED_IMAGE_FORMAT');

    const spoofedRes = await request(app)
      .post('/api/analysis')
      .attach('image', Buffer.from('not-actually-a-png-header-bytes'), {
        filename: 'fake.png',
        contentType: 'image/png',
      });
    expect(spoofedRes.status).toBe(400);
    expect(spoofedRes.body.error.code).toBe('INVALID_IMAGE_SIGNATURE');
  });

  it('accepts minimal JPEG magic bytes and rejects oversized or malformed images', async () => {
    const app = createApp({ recognitionService: createMockRecognitionService() });

    const tinyJpegRes = await request(app)
      .post('/api/analysis')
      .attach('image', Buffer.from([0xff, 0xd8, 0xff, 0xe0]), {
        filename: 'mini.jpg',
        contentType: 'image/jpeg',
      });
    expect(tinyJpegRes.status).toBe(200);
  });

  it('rejects files larger than 5 MB with 413 FILE_TOO_LARGE', async () => {
    const app = createApp({ recognitionService: createMockRecognitionService() });
    const oversizedBuffer = Buffer.concat([VALID_PNG_BUFFER, Buffer.alloc(5 * 1024 * 1024)]);

    const res = await request(app)
      .post('/api/analysis')
      .attach('image', oversizedBuffer, {
        filename: 'oversized.png',
        contentType: 'image/png',
      });

    expect(res.status).toBe(413);
    expect(res.body.error.code).toBe('FILE_TOO_LARGE');
  });

  it('handles recognition provider failures gracefully without leaking internals', async () => {
    const failingService = {
      getMode: () => 'groq',
      async analyzeImage() {
        throw new AppError(
          'The vision recognition provider failed to analyze the image.',
          502,
          'RECOGNITION_PROVIDER_ERROR'
        );
      },
    };
    const app = createApp({ recognitionService: failingService });

    const res = await request(app)
      .post('/api/analysis')
      .attach('image', VALID_JPEG_BUFFER, {
        filename: 'jacket.jpg',
        contentType: 'image/jpeg',
      });

    expect(res.status).toBe(502);
    expect(res.body.error.code).toBe('RECOGNITION_PROVIDER_ERROR');
    expect(res.body.error).not.toHaveProperty('stack');
  });

  it('analyzes valid images (PNG, JPEG, WEBP), supports category correction, awards points, and prevents duplicate scoring', async () => {
    const app = createApp({ recognitionService: createMockRecognitionService() });

    const analysisRes = await request(app)
      .post('/api/analysis')
      .attach('image', VALID_WEBP_BUFFER, {
        filename: 'outfit.webp',
        contentType: 'image/webp',
      });

    expect(analysisRes.status).toBe(200);
    expect(analysisRes.body.scanId).toBeTruthy();
    expect(analysisRes.body.items).toHaveLength(2);
    // jacket (15) + t-shirt (5) = 20
    expect(analysisRes.body.totalFootprintKg).toBe(20);

    // Preview calculation without selectedAction should return footprint only without mutating wallet
    const footprintOnlyPreview = await request(app)
      .post('/api/eco-score/preview')
      .send({
        scanId: analysisRes.body.scanId,
        correctedCategories: {
          'item-2': 'jeans',
        },
      });
    expect(footprintOnlyPreview.status).toBe(200);
    expect(footprintOnlyPreview.body.totalFootprintKg).toBe(25);
    expect(footprintOnlyPreview.body.action).toBeNull();
    expect(footprintOnlyPreview.body.pointsEarned).toBeNull();

    // Preview calculation endpoint should not mutate wallet
    const previewRes = await request(app)
      .post('/api/eco-score/preview')
      .send({
        scanId: analysisRes.body.scanId,
        selectedAction: 'second_hand',
        correctedCategories: {
          'item-2': 'jeans',
        },
      });

    expect(previewRes.status).toBe(200);
    expect(previewRes.body.totalFootprintKg).toBe(25);
    expect(previewRes.body.estimatedAvoidedEmissionsKg).toBe(17.5);
    expect(previewRes.body.pointsEarned).toBe(175);

    const preScoreWallet = await request(app).get('/api/wallet');
    expect(preScoreWallet.body.pointsBalance).toBe(0);

    // Correct item-2 from t-shirt (5) to jeans (10) -> total 25 kg CO2e
    const scoreRes = await request(app)
      .post('/api/eco-score')
      .send({
        scanId: analysisRes.body.scanId,
        selectedAction: 'second_hand',
        correctedCategories: {
          'item-2': 'jeans',
        },
      });

    expect(scoreRes.status).toBe(200);
    expect(scoreRes.body.totalFootprintKg).toBe(25);
    expect(scoreRes.body.estimatedAvoidedEmissionsKg).toBe(17.5);
    expect(scoreRes.body.pointsEarned).toBe(175);
    expect(scoreRes.body.wallet.pointsBalance).toBe(175);
    expect(scoreRes.body.wallet.totalScans).toBe(1);

    // Duplicate score attempt on same scanId must be blocked
    const duplicateRes = await request(app)
      .post('/api/eco-score')
      .send({
        scanId: analysisRes.body.scanId,
        selectedAction: 'second_hand',
      });

    expect(duplicateRes.status).toBe(409);
    expect(duplicateRes.body.error.code).toBe('DUPLICATE_SCAN_SCORE');

    // Wallet balance remains unchanged
    const walletRes = await request(app).get('/api/wallet');
    expect(walletRes.status).toBe(200);
    expect(walletRes.body.pointsBalance).toBe(175);
    expect(walletRes.body.totalScans).toBe(1);
  });

  it('rejects unknown garment categories and invalid sustainability actions on /api/eco-score', async () => {
    const app = createApp({ recognitionService: createMockRecognitionService() });

    const analysisRes = await request(app)
      .post('/api/analysis')
      .attach('image', VALID_PNG_BUFFER, {
        filename: 'shirt.png',
        contentType: 'image/png',
      });

    const badActionRes = await request(app)
      .post('/api/eco-score')
      .send({
        scanId: analysisRes.body.scanId,
        selectedAction: 'invalid_action',
      });
    expect(badActionRes.status).toBe(400);
    expect(badActionRes.body.error.code).toBe('INVALID_ACTION');

    const badCategoryRes = await request(app)
      .post('/api/eco-score')
      .send({
        scanId: analysisRes.body.scanId,
        selectedAction: 'rewear',
        correctedCategories: { 'item-1': 'astronaut_suit' },
      });
    expect(badCategoryRes.status).toBe(400);
    expect(badCategoryRes.body.error.code).toBe('INVALID_CATEGORY');
    const tooManyItemsRes = await request(app)
      .post('/api/eco-score')
      .send({
        scanId: analysisRes.body.scanId,
        selectedAction: 'rewear',
        items: Array.from({ length: 26 }, (_, idx) => ({
          id: `item-${idx + 1}`,
          category: 't-shirt',
        })),
      });
    expect(tooManyItemsRes.status).toBe(400);
    expect(tooManyItemsRes.body.error.code).toBe('TOO_MANY_ITEMS');
  });

  it('evaluates offer eligibility, prevents insufficient or duplicate redemptions, and deducts points on success', async () => {
    const app = createApp({ recognitionService: createMockRecognitionService() });

    // Wallet starts at 0 pts -> all offers ineligible
    const initialOffers = await request(app).get('/api/offers');
    expect(initialOffers.status).toBe(200);
    expect(initialOffers.body.walletBalance).toBe(0);
    expect(initialOffers.body.offers.every((offer) => offer.eligible === false)).toBe(true);

    // Attempt redemption with 0 pts
    const insufficientRes = await request(app)
      .post('/api/redeem')
      .send({ offerId: 'offer-repair-kit' });
    expect(insufficientRes.status).toBe(400);
    expect(insufficientRes.body.error.code).toBe('INSUFFICIENT_POINTS');

    // Invalid offer ID
    const missingOfferRes = await request(app)
      .post('/api/redeem')
      .send({ offerId: 'offer-does-not-exist' });
    expect(missingOfferRes.status).toBe(404);
    expect(missingOfferRes.body.error.code).toBe('OFFER_NOT_FOUND');

    // Earn 140 pts via real scan + eco-score workflow (jacket 15 + t-shirt 5 = 20 * 0.70 = 14 kg -> 140 pts)
    const scanRes = await request(app)
      .post('/api/analysis')
      .attach('image', VALID_PNG_BUFFER, {
        filename: 'outfit.png',
        contentType: 'image/png',
      });
    await request(app)
      .post('/api/eco-score')
      .send({
        scanId: scanRes.body.scanId,
        selectedAction: 'second_hand',
      });

    const updatedOffers = await request(app).get('/api/offers');
    const repairKit = updatedOffers.body.offers.find((o) => o.id === 'offer-repair-kit');
    const luxuryOffer = updatedOffers.body.offers.find((o) => o.id === 'offer-refill-lifestyle');
    expect(repairKit.eligible).toBe(true);
    expect(luxuryOffer.eligible).toBe(false);

    // Redeem 40-pt offer (140 - 40 = 100 pts)
    const redeemRes = await request(app)
      .post('/api/redeem')
      .send({ offerId: 'offer-repair-kit' });
    expect(redeemRes.status).toBe(200);
    expect(redeemRes.body.wallet.pointsBalance).toBe(100);
    expect(redeemRes.body.redemption.voucherCode).toMatch(/^MEND-[A-F0-9]{6}$/);

    // Duplicate redemption of same offer must fail
    const duplicateRedeemRes = await request(app)
      .post('/api/redeem')
      .send({ offerId: 'offer-repair-kit' });
    expect(duplicateRedeemRes.status).toBe(409);
    expect(duplicateRedeemRes.body.error.code).toBe('ALREADY_REDEEMED');
  });

  it('rejects disallowed HTTP methods with 405 METHOD_NOT_ALLOWED', async () => {
    const app = createApp({ recognitionService: createMockRecognitionService() });

    const res = await request(app).delete('/api/wallet');
    expect(res.status).toBe(405);
    expect(res.body.error.code).toBe('METHOD_NOT_ALLOWED');
  });
});
