import type {
  DocumentTag,
  LibraryDocumentMeta,
  LibraryDocumentRecord,
} from '../types';
import {inferMimeType} from './documentPreview';

const DB_NAME = 'ace-apply-library';
const DB_VERSION = 1;
const STORE_NAME = 'documents';

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('Browser storage (IndexedDB) is unavailable.'));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, {keyPath: 'id'});
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(request.error ?? new Error('Unable to open Document Library.'));
  });
}

function toMeta(record: LibraryDocumentRecord): LibraryDocumentMeta {
  const {blob: _blob, ...meta} = record;
  return meta;
}

export function generateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export async function listDocuments(): Promise<LibraryDocumentMeta[]> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    const request = store.getAll();
    request.onsuccess = () => {
      const records = (request.result as LibraryDocumentRecord[]) || [];
      records.sort((a, b) => b.uploadedAt.localeCompare(a.uploadedAt));
      resolve(records.map(toMeta));
    };
    request.onerror = () => reject(request.error);
  });
}

export async function saveDocumentFile(
  file: File,
  tag: DocumentTag,
  displayName?: string
): Promise<LibraryDocumentMeta> {
  const db = await openDatabase();
  const record: LibraryDocumentRecord = {
    id: generateId(),
    name: displayName?.trim() || file.name,
    tag,
    mimeType: inferMimeType(file.name, file.type),
    size: file.size,
    uploadedAt: new Date().toISOString(),
    blob: file,
  };

  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const request = store.put(record);
    request.onsuccess = () => resolve(toMeta(record));
    request.onerror = () => reject(request.error);
  });
}

export async function getDocumentRecord(
  id: string
): Promise<LibraryDocumentRecord | null> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    const request = store.get(id);
    request.onsuccess = () =>
      resolve((request.result as LibraryDocumentRecord) ?? null);
    request.onerror = () => reject(request.error);
  });
}

export async function updateDocumentMeta(
  id: string,
  updates: {name?: string; tag?: DocumentTag}
): Promise<LibraryDocumentMeta | null> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const getReq = store.get(id);

    getReq.onsuccess = () => {
      const existing = getReq.result as LibraryDocumentRecord | undefined;
      if (!existing) {
        resolve(null);
        return;
      }
      const next: LibraryDocumentRecord = {
        ...existing,
        name: updates.name !== undefined ? updates.name.trim() || existing.name : existing.name,
        tag: updates.tag ?? existing.tag,
      };
      const putReq = store.put(next);
      putReq.onsuccess = () => resolve(toMeta(next));
      putReq.onerror = () => reject(putReq.error);
    };
    getReq.onerror = () => reject(getReq.error);
  });
}

export async function deleteDocumentFile(id: string): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const request = store.delete(id);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}
