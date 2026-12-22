import { walletStore } from '../store/walletStore.js';

export function getWallet(_req, res) {
  const snapshot = walletStore.getSnapshot();
  res.status(200).json({
    ...snapshot,
    storageNotice:
      'Demo wallet data is held in temporary server memory and resets when the server restarts.',
  });
}
