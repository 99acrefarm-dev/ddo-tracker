/**
 * One-click Trove folder sync using the browser File System Access API (Chrome / Edge)
 * with directory handle persisted in IndexedDB.
 *
 * First click: user selects their Trove folder once.
 * Every click after: reads all *.json files automatically with zero file picker!
 */

const DB_NAME = 'ddo_tracker_fs';
const STORE_NAME = 'handles';
const HANDLE_KEY = 'trove_dir_handle';

export function supportsDirectoryPicker() {
  return typeof window !== 'undefined' && typeof window.showDirectoryPicker === 'function';
}

function openDb() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      if (!req.result.objectStoreNames.contains(STORE_NAME)) {
        req.result.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function saveTroveDirHandle(handle) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(handle, HANDLE_KEY);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function loadTroveDirHandle() {
  try {
    const db = await openDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(HANDLE_KEY);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return null;
  }
}

export async function clearTroveDirHandle() {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).delete(HANDLE_KEY);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function ensureReadPermission(handle) {
  const opts = { mode: 'read' };
  if ((await handle.queryPermission(opts)) === 'granted') return true;
  return (await handle.requestPermission(opts)) === 'granted';
}

async function collectJsonFiles(dirHandle, out = [], depth = 0) {
  if (depth > 3) return out;
  for await (const entry of dirHandle.values()) {
    if (entry.kind === 'file' && entry.name.toLowerCase().endsWith('.json')) {
      const file = await entry.getFile();
      out.push(file);
    } else if (entry.kind === 'directory') {
      await collectJsonFiles(entry, out, depth + 1);
    }
  }
  return out;
}

/**
 * Prompt user to select the Trove folder once, save handle, and return all JSON File objects.
 */
export async function pickAndSaveTroveFolder() {
  const handle = await window.showDirectoryPicker({ mode: 'read' });
  await saveTroveDirHandle(handle);
  const files = await collectJsonFiles(handle);
  return { handle, files };
}

/**
 * Re-read all *.json files from the previously saved Trove folder with one click.
 */
export async function syncSavedTroveFolder(handle) {
  const ok = await ensureReadPermission(handle);
  if (!ok) {
    throw new Error('Read permission was denied for the saved Trove folder.');
  }
  return await collectJsonFiles(handle);
}
