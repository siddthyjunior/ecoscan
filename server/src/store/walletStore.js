import { roundToDecimals } from '../utils/errors.js';

// Single in-memory demo wallet. Temporary: resets on server restart.
const walletState = new Map([
  ['pointsBalance', 0],
  ['totalScans', 0],
  ['totalAvoidedEmissionsKg', 0],
  ['recentActivity', []],
]);

export const walletStore = {
  getSnapshot() {
    return {
      pointsBalance: walletState.get('pointsBalance'),
      totalScans: walletState.get('totalScans'),
      totalAvoidedEmissionsKg: walletState.get('totalAvoidedEmissionsKg'),
      recentActivity: [...walletState.get('recentActivity')],
    };
  },
  recordScanReward({ scanId, pointsEarned, avoidedEmissionsKg, totalFootprintKg, actionLabel, itemCount, itemsSummary }) {
    const nextPoints = walletState.get('pointsBalance') + pointsEarned;
    const nextScans = walletState.get('totalScans') + 1;
    const nextAvoided = roundToDecimals(walletState.get('totalAvoidedEmissionsKg') + avoidedEmissionsKg, 2);

    walletState.set('pointsBalance', nextPoints);
    walletState.set('totalScans', nextScans);
    walletState.set('totalAvoidedEmissionsKg', nextAvoided);

    const activity = [
      {
        id: `act-${scanId}`,
        type: 'scan',
        scanId,
        title: itemsSummary,
        subtitle: actionLabel,
        itemCount,
        totalFootprintKg,
        avoidedEmissionsKg,
        pointsDelta: pointsEarned,
        createdAt: new Date().toISOString(),
      },
      ...walletState.get('recentActivity'),
    ].slice(0, 12);

    walletState.set('recentActivity', activity);
    return this.getSnapshot();
  },
  deductForRedemption({ offerId, offerName, pointsRequired, voucherCode }) {
    const currentPoints = walletState.get('pointsBalance');
    const nextPoints = currentPoints - pointsRequired;
    walletState.set('pointsBalance', nextPoints);

    const activity = [
      {
        id: `redeem-${offerId}`,
        type: 'redemption',
        offerId,
        title: `Redeemed: ${offerName}`,
        subtitle: `Voucher ${voucherCode}`,
        pointsDelta: -pointsRequired,
        createdAt: new Date().toISOString(),
      },
      ...walletState.get('recentActivity'),
    ].slice(0, 12);

    walletState.set('recentActivity', activity);
    return this.getSnapshot();
  },
  reset() {
    walletState.set('pointsBalance', 0);
    walletState.set('totalScans', 0);
    walletState.set('totalAvoidedEmissionsKg', 0);
    walletState.set('recentActivity', []);
  },
};
