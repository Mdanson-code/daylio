// Simplified: No Supabase sync, all data stays local
// This file is kept for potential future sync features

export const queueSync = async (
  tableName: string,
  recordId: string,
  action: 'create' | 'update' | 'delete',
  _data: any
) => {
  // Currently a no-op - all data is local only
  // Could be extended later for cloud backup or multi-device sync
  console.log(`Local action: ${action} on ${tableName}`, recordId);
};

export const processSyncQueue = async () => {
  // No-op: We're not syncing to Supabase
  // All data stays in IndexedDB
};

export const initializeOfflineSync = () => {
  // No-op: No background sync needed
  console.log('Daylio: Running in local-only mode (no cloud sync)');
};

export const fullSync = async (_userId: string) => {
  // No-op: No cloud data to sync
  console.log('Daylio: All data is stored locally on your device');
};
