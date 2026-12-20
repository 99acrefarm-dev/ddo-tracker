/**
 * One-click Fred builds folder sync using the browser File System Access API
 * (Chrome / Edge) with directory handle persisted in IndexedDB.
 *
 * Mirrors troveFolderSync.js and monsterManualFolderSync.js so ddotracker can
 * re-read *.fredbuild files from %LocalAppData%\DungeonHelperData\plugins\Fred\builds.
 */

import { parseFredBuildJson } from './fredParser.js';

const DB_NAME = 'ddo_tracker_fs';
const STORE_NAME = 'handles';
const HANDLE_KEY = 'fred_dir_handle';

export function supportsFredDirectoryPicker() {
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

export async function saveFredDirHandle(handle) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(handle, HANDLE_KEY);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function loadFredDirHandle() {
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

async function ensureReadPermission(handle) {
  const opts = { mode: 'read' };
  if ((await handle.queryPermission(opts)) === 'granted') return true;
  return (await handle.requestPermission(opts)) === 'granted';
}

async function collectFredFiles(dirHandle, out = [], depth = 0) {
  if (depth > 3) return out;
  for await (const entry of dirHandle.values()) {
    if (entry.kind === 'file' && entry.name.toLowerCase().endsWith('.fredbuild')) {
      out.push(await entry.getFile());
    } else if (entry.kind === 'directory') {
      await collectFredFiles(entry, out, depth + 1);
    }
  }
  return out;
}

async function parseNewestFredBuild(files) {
  if (!files || files.length === 0) {
    throw new Error('No .fredbuild files found in the selected folder.');
  }

  const parsed = [];
  for (const file of files) {
    try {
      const p = parseFredBuildJson(await file.text());
      parsed.push({ fileName: file.name, lastModified: file.lastModified || 0, ...p });
    } catch {
      // Skip invalid files
    }
  }

  if (parsed.length === 0) {
    throw new Error('Could not parse any valid .fredbuild files in that folder.');
  }

  parsed.sort((a, b) => {
    const ta = a.exportedUtc ? Date.parse(a.exportedUtc) : a.lastModified;
    const tb = b.exportedUtc ? Date.parse(b.exportedUtc) : b.lastModified;
    return tb - ta;
  });

  return parsed[0];
}

export async function pickAndSyncFredFolder() {
  const handle = await window.showDirectoryPicker({ mode: 'read' });
  await saveFredDirHandle(handle);
  const files = await collectFredFiles(handle);
  const latest = await parseNewestFredBuild(files);
  return { handle, latest };
}

export async function syncSavedFredFolder(handle) {
  const ok = await ensureReadPermission(handle);
  if (!ok) {
    throw new Error('Read permission was denied for the saved Fred folder.');
  }
  const files = await collectFredFiles(handle);
  return await parseNewestFredBuild(files);
}
