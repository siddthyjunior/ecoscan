import { scanStore } from './scanStore.js';
import { walletStore } from './walletStore.js';
import { redemptionStore } from './redemptionStore.js';

export function resetAllStores() {
  scanStore.clear();
  walletStore.reset();
  redemptionStore.clear();
}
