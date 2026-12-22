// In-memory store for clothing scan sessions. Temporary: resets on server restart.
const scans = new Map();

export const scanStore = {
  create(scanRecord) {
    scans.set(scanRecord.scanId, scanRecord);
    return scanRecord;
  },
  getById(scanId) {
    return scans.get(scanId) || null;
  },
  update(scanId, updater) {
    const existing = scans.get(scanId);
    if (!existing) {
      return null;
    }
    const updated = typeof updater === 'function' ? updater(existing) : { ...existing, ...updater };
    scans.set(scanId, updated);
    return updated;
  },
  listRecent(limit = 10) {
    return Array.from(scans.values())
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, limit);
  },
  clear() {
    scans.clear();
  },
};
