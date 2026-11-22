import { openDB, type DBSchema, type IDBPDatabase } from 'idb';

export const MAX_RECORDINGS = 30;
const DB_NAME = 'alaminnna-ielts-studio';
const DB_VERSION = 1;

export interface StoredRecording {
  id: string;
  questionId: string;
  blob: Blob;
  durationSec: number;
  size: number;
  createdAt: number;
}

interface StudioDB extends DBSchema {
  kv: {
    key: string;
    value: string;
  };
  recordings: {
    key: string;
    value: StoredRecording;
    indexes: {
      'by-created': number;
      'by-question': string;
    };
  };
}

let dbPromise: Promise<IDBPDatabase<StudioDB>> | null = null;

function getDB(): Promise<IDBPDatabase<StudioDB>> | null {
  if (typeof window === 'undefined' || !('indexedDB' in window)) return null;
  if (!dbPromise) {
    dbPromise = openDB<StudioDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('kv')) {
          db.createObjectStore('kv');
        }
        if (!db.objectStoreNames.contains('recordings')) {
          const store = db.createObjectStore('recordings', { keyPath: 'id' });
          store.createIndex('by-created', 'createdAt');
          store.createIndex('by-question', 'questionId');
        }
      },
    });
  }
  return dbPromise;
}

export function selectRecordingIdsToEvict<T extends { id: string; createdAt: number }>(
  records: T[],
  maxCount: number = MAX_RECORDINGS,
): string[] {
  if (records.length <= maxCount) return [];
  const sorted = [...records].sort((a, b) => b.createdAt - a.createdAt);
  return sorted.slice(maxCount).map((r) => r.id);
}

export async function idbGetKV(key: string): Promise<string | null> {
  try {
    const db = await getDB();
    if (!db) return null;
    return (await db.get('kv', key)) ?? null;
  } catch {
    return null;
  }
}

export async function idbSetKV(key: string, value: string): Promise<void> {
  try {
    const db = await getDB();
    if (!db) return;
    await db.put('kv', value, key);
  } catch {
    // Ignore IDB failures in private mode
  }
}

export async function saveRecordingBlob(
  questionId: string,
  blob: Blob,
  durationSec: number,
): Promise<StoredRecording | null> {
  try {
    const db = await getDB();
    if (!db) return null;
    const record: StoredRecording = {
      id: `${questionId}:${Date.now()}`,
      questionId,
      blob,
      durationSec,
      size: blob.size,
      createdAt: Date.now(),
    };
    await db.put('recordings', record);

    const all = await db.getAll('recordings');
    const toEvict = selectRecordingIdsToEvict(all, MAX_RECORDINGS);
    if (toEvict.length > 0) {
      const tx = db.transaction('recordings', 'readwrite');
      for (const oldId of toEvict) {
        await tx.store.delete(oldId);
      }
      await tx.done;
    }

    return record;
  } catch {
    return null;
  }
}

export async function getLatestRecordingForQuestion(
  questionId: string,
): Promise<StoredRecording | null> {
  try {
    const db = await getDB();
    if (!db) return null;
    const matches = await db.getAllFromIndex('recordings', 'by-question', questionId);
    if (!matches.length) return null;
    matches.sort((a, b) => b.createdAt - a.createdAt);
    return matches[0];
  } catch {
    return null;
  }
}

export async function getRecordingsStats(): Promise<{
  count: number;
  totalBytes: number;
}> {
  try {
    const db = await getDB();
    if (!db) return { count: 0, totalBytes: 0 };
    const all = await db.getAll('recordings');
    return {
      count: all.length,
      totalBytes: all.reduce((sum, item) => sum + (item.size || 0), 0),
    };
  } catch {
    return { count: 0, totalBytes: 0 };
  }
}

export async function clearAllRecordings(): Promise<void> {
  try {
    const db = await getDB();
    if (!db) return;
    await db.clear('recordings');
  } catch {
    // Ignore
  }
}

export async function requestPersistentStorage(): Promise<boolean> {
  if (typeof navigator === 'undefined' || !navigator.storage?.persist) return false;
  try {
    const already = await navigator.storage.persisted?.();
    if (already) return true;
    return await navigator.storage.persist();
  } catch {
    return false;
  }
}

export async function estimateStorageUsage(): Promise<{
  usageBytes: number | null;
  quotaBytes: number | null;
  persisted: boolean;
}> {
  if (typeof navigator === 'undefined' || !navigator.storage) {
    return { usageBytes: null, quotaBytes: null, persisted: false };
  }
  try {
    const [est, persisted] = await Promise.all([
      navigator.storage.estimate ? navigator.storage.estimate() : Promise.resolve(null),
      navigator.storage.persisted ? navigator.storage.persisted() : Promise.resolve(false),
    ]);
    return {
      usageBytes: typeof est?.usage === 'number' ? est.usage : null,
      quotaBytes: typeof est?.quota === 'number' ? est.quota : null,
      persisted: Boolean(persisted),
    };
  } catch {
    return { usageBytes: null, quotaBytes: null, persisted: false };
  }
}

export function formatBytes(bytes: number | null): string {
  if (bytes === null || Number.isNaN(bytes)) return 'Unavailable';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
