import crypto from 'node:crypto';
import { offerStore } from '../../store/offerStore.js';
import { redemptionStore } from '../../store/redemptionStore.js';
import { walletStore } from '../../store/walletStore.js';
import { AppError } from '../../utils/errors.js';

export function listOffersWithEligibility() {
  const wallet = walletStore.getSnapshot();
  const allOffers = offerStore.listAll();

  const offers = allOffers.map((offer) => {
    const redeemedRecord = redemptionStore.getByOfferId(offer.id);
    const redeemed = Boolean(redeemedRecord);
    const eligible = !redeemed && wallet.pointsBalance >= offer.pointsRequired;
    const pointsShortfall = Math.max(0, offer.pointsRequired - wallet.pointsBalance);

    return {
      ...offer,
      eligible,
      redeemed,
      redeemedAt: redeemedRecord?.redeemedAt || null,
      voucherCode: redeemedRecord?.voucherCode || null,
      pointsShortfall,
    };
  });

  return {
    walletBalance: wallet.pointsBalance,
    offers,
    redeemedOffers: redemptionStore.listAll(),
  };
}

export function redeemOffer(offerId) {
  if (typeof offerId !== 'string' || !offerId.trim()) {
    throw new AppError('A valid offerId is required.', 400, 'INVALID_OFFER_ID');
  }

  const trimmedId = offerId.trim();
  const offer = offerStore.getById(trimmedId);
  if (!offer) {
    throw new AppError('The requested reward offer does not exist.', 404, 'OFFER_NOT_FOUND');
  }

  if (redemptionStore.hasOffer(offer.id)) {
    throw new AppError(
      'This offer has already been redeemed in the current demo wallet.',
      409,
      'ALREADY_REDEEMED'
    );
  }

  const wallet = walletStore.getSnapshot();
  if (wallet.pointsBalance < offer.pointsRequired) {
    throw new AppError(
      `Insufficient eco-points. You need ${offer.pointsRequired} points (${offer.pointsRequired - wallet.pointsBalance} more) to redeem this offer.`,
      400,
      'INSUFFICIENT_POINTS',
      {
        pointsRequired: offer.pointsRequired,
        currentBalance: wallet.pointsBalance,
      }
    );
  }

  const randomCode = crypto.randomBytes(3).toString('hex').toUpperCase();
  const voucherCode = `${offer.rewardCodePrefix}-${randomCode}`;
  const redeemedAt = new Date().toISOString();

  const redemption = redemptionStore.create({
    offerId: offer.id,
    offerName: offer.name,
    category: offer.category,
    partnerName: offer.partnerName,
    pointsSpent: offer.pointsRequired,
    voucherCode,
    redeemedAt,
  });

  const updatedWallet = walletStore.deductForRedemption({
    offerId: offer.id,
    offerName: offer.name,
    pointsRequired: offer.pointsRequired,
    voucherCode,
  });

  return {
    redemption,
    offer: {
      ...offer,
      eligible: false,
      redeemed: true,
      redeemedAt,
      voucherCode,
      pointsShortfall: 0,
    },
    wallet: updatedWallet,
  };
}
