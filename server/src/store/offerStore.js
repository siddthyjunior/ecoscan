import { INITIAL_OFFERS } from '../data/offersData.js';

const offersMap = new Map(INITIAL_OFFERS.map((offer) => [offer.id, offer]));

export const offerStore = {
  listAll() {
    return Array.from(offersMap.values());
  },
  getById(offerId) {
    return offersMap.get(offerId) || null;
  },
};
