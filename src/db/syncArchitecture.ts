/**
 * Future Cloud Synchronization Architecture (MVP = Local Device Only)
 *
 * IMPORTANT: REFILLO MVP stores all data locally in IndexedDB via Dexie.js.
 * We intentionally do NOT display "Synced" because no cloud server is connected.
 *
 * When cloud sync is added later:
 * 1. Add a `syncQueue` Dexie table storing `{ entity, entityId, op, payload, createdAt }`.
 * 2. Enqueue writes inside existing `db.transaction('rw', ...)` calls.
 * 3. Implement a `CloudSyncAdapter` below and flush the queue only when online.
 */

export type SyncMode = 'local-only' | 'pending' | 'syncing' | 'synced';

export interface CloudSyncAdapter {
  readonly enabled: boolean;
  pushPendingChanges(): Promise<{ pushed: number }>;
  pullRemoteChanges(sinceIso?: string): Promise<{ pulled: number }>;
}

export const noopLocalOnlyAdapter: CloudSyncAdapter = {
  enabled: false,
  async pushPendingChanges() {
    return { pushed: 0 };
  },
  async pullRemoteChanges() {
    return { pulled: 0 };
  },
};

export function getCurrentSyncMode(): SyncMode {
  return 'local-only';
}
