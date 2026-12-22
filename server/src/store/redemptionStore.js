// In-memory store for redeemed offers keyed by offerId to prevent duplicate redemptions.
const redemptions = new Map();

export const redemptionStore = {
  hasOffer(offerId) {
    return redemptions.has(offerId);
  },
  getByOfferId(offerId) {
    return redemptions.get(offerId) || null;
  },
  create(record) {
    redemptions.set(record.offerId, record);
    return record;
  },
  listAll() {
    return Array.from(redemptions.values()).sort(
      (a, b) => new Date(b.redeemedAt).getTime() - new Date(a.redeemedAt).getTime()
    );
  },
  clear() {
    redemptions.clear();
  },
};
