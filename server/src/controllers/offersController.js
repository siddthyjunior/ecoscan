import { listOffersWithEligibility, redeemOffer } from '../services/rewards/rewardsService.js';

export function getOffers(_req, res) {
  const payload = listOffersWithEligibility();
  res.status(200).json(payload);
}

export function postRedeemOffer(req, res, next) {
  try {
    const result = redeemOffer(req.body?.offerId);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
}
