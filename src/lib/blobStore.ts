// Local video storage via IndexedDB. Used instead of Firebase Storage (which
// requires the paid Blaze plan). Video bytes live in the browser; Firestore
// holds only metadata. Blobs are therefore only playable on the browser/device
// where the video was posted.

const DB_NAME = 'shorts-media'
const STORE = 'videos'
const VERSION = 1

let dbPromise: Promise<IDBDatabase> | null = null

function openDB(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise
  dbPromise = new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, VERSION)
    req.onupgradeneeded = () => {
      const db = req.result
      if (!db.objectStoreNames.contains(STORE)) {
        db.createObjectStore(STORE) // keyed by videoId (out-of-line keys)
      }
    }
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
  return dbPromise
}

function tx<T>(
  mode: IDBTransactionMode,
  run: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  return openDB().then(
    (db) =>
      new Promise<T>((resolve, reject) => {
        const transaction = db.transaction(STORE, mode)
        const request = run(transaction.objectStore(STORE))
        request.onsuccess = () => resolve(request.result)
        request.onerror = () => reject(request.error)
      }),
  )
}

export function putBlob(id: string, blob: Blob): Promise<void> {
  return tx('readwrite', (store) => store.put(blob, id)).then(() => undefined)
}

export function getBlob(id: string): Promise<Blob | null> {
  return tx<Blob | undefined>('readonly', (store) => store.get(id)).then(
    (b) => b ?? null,
  )
}

export function deleteBlob(id: string): Promise<void> {
  return tx('readwrite', (store) => store.delete(id)).then(() => undefined)
}
