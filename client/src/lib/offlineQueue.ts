export type OfflineQueueStatus = "pending" | "syncing" | "synced" | "failed" | "conflict";
export type OfflineQueueItem = { clientId: string; recordType: string; payload: unknown; status: OfflineQueueStatus; attempts: number; createdAt: string; updatedAt: string; lastError?: string };

const DB_NAME = "shealink-offline-v1";
const DB_VERSION = 1;
const QUEUE_STORE = "queue";
const MEDIA_STORE = "media";

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") return reject(new Error("IndexedDB is unavailable in this browser."));
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(QUEUE_STORE)) db.createObjectStore(QUEUE_STORE, { keyPath: "clientId" });
      if (!db.objectStoreNames.contains(MEDIA_STORE)) db.createObjectStore(MEDIA_STORE, { keyPath: "clientId" });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("Unable to open offline storage."));
  });
}

export async function enqueueOfflineRecord(recordType: string, payload: unknown, clientId = crypto.randomUUID()): Promise<string> {
  const db = await openDb();
  const now = new Date().toISOString();
  const item: OfflineQueueItem = { clientId, recordType, payload, status: "pending", attempts: 0, createdAt: now, updatedAt: now };
  await new Promise<void>((resolve, reject) => { const tx = db.transaction(QUEUE_STORE, "readwrite"); tx.objectStore(QUEUE_STORE).put(item); tx.oncomplete = () => resolve(); tx.onerror = () => reject(tx.error); });
  db.close();
  return clientId;
}

export async function queueOfflineMedia(file: Blob, metadata: { recordClientId: string; stage: string; filename?: string }): Promise<string> {
  const db = await openDb();
  const clientId = crypto.randomUUID();
  await new Promise<void>((resolve, reject) => { const tx = db.transaction(MEDIA_STORE, "readwrite"); tx.objectStore(MEDIA_STORE).put({ clientId, ...metadata, file, createdAt: new Date().toISOString() }); tx.oncomplete = () => resolve(); tx.onerror = () => reject(tx.error); });
  db.close();
  return clientId;
}

export async function listOfflineQueue(): Promise<OfflineQueueItem[]> {
  const db = await openDb();
  const result = await new Promise<OfflineQueueItem[]>((resolve, reject) => { const request = db.transaction(QUEUE_STORE).objectStore(QUEUE_STORE).getAll(); request.onsuccess = () => resolve(request.result as OfflineQueueItem[]); request.onerror = () => reject(request.error); });
  db.close();
  return result.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

export async function markOfflineRecord(clientId: string, status: OfflineQueueStatus, lastError?: string) {
  const db = await openDb();
  await new Promise<void>((resolve, reject) => { const tx = db.transaction(QUEUE_STORE, "readwrite"); const store = tx.objectStore(QUEUE_STORE); const get = store.get(clientId); get.onsuccess = () => { if (get.result) store.put({ ...get.result, status, lastError, attempts: (get.result.attempts ?? 0) + (status === "syncing" ? 1 : 0), updatedAt: new Date().toISOString() }); }; tx.oncomplete = () => resolve(); tx.onerror = () => reject(tx.error); });
  db.close();
}

export async function replayOfflineQueue(send: (item: OfflineQueueItem) => Promise<"synced" | "conflict">) {
  const items = (await listOfflineQueue()).filter(item => item.status === "pending" || item.status === "failed");
  const results: Array<{ clientId: string; status: OfflineQueueStatus }> = [];
  for (const item of items) {
    await markOfflineRecord(item.clientId, "syncing");
    try {
      const result = await send(item);
      await markOfflineRecord(item.clientId, result === "synced" ? "synced" : "conflict");
      results.push({ clientId: item.clientId, status: result });
    } catch (error) {
      await markOfflineRecord(item.clientId, "failed", error instanceof Error ? error.message : "Sync failed");
      results.push({ clientId: item.clientId, status: "failed" });
    }
  }
  return results;
}
