/**
 * One-click Monster Manual snapshot folder sync using the browser File System Access API
 * (Chrome / Edge) with directory handle persisted in IndexedDB.
 *
 * Mirrors troveFolderSync.js so ddotracker can read JSON snapshots exported by the
 * DDO Monster Hunter Dungeon Helper v5 plugin with zero backend required.
 *
 * Expected snapshot filenames:
 *   - monster-manual-account.json
 *   - <CharacterName>-<CharacterId>-manual.json
 */

const DB_NAME = 'ddo_tracker_fs';
const STORE_NAME = 'handles';
const HANDLE_KEY = 'monster_manual_dir_handle';

export function supportsMonsterManualDirectoryPicker() {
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

export async function saveMonsterManualDirHandle(handle) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(handle, HANDLE_KEY);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function loadMonsterManualDirHandle() {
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

export async function clearMonsterManualDirHandle() {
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

async function collectManualJsonFiles(dirHandle, out = [], depth = 0) {
  if (depth > 3) return out;
  for await (const entry of dirHandle.values()) {
    if (entry.kind === 'file') {
      const lower = entry.name.toLowerCase();
      if (lower === 'monster-manual-account.json' || lower.endsWith('-manual.json')) {
        out.push(await entry.getFile());
      }
    } else if (entry.kind === 'directory') {
      await collectManualJsonFiles(entry, out, depth + 1);
    }
  }
  return out;
}

/**
 * Parse an array of Monster Manual snapshot File objects into a structured summary
 * grouped by server/character plus a flat list of unclaimed rewards.
 */
export async function parseMonsterManualSnapshots(files) {
  const accountSnapshots = [];
  const characterSnapshots = [];
  const unclaimedRewards = [];

  for (const file of files) {
    let data;
    try {
      data = JSON.parse(await file.text());
    } catch {
      continue;
    }

    if (!data || data.schemaVersion !== 1 || !Array.isArray(data.entries)) {
      continue;
    }

    const isAccount = file.name.toLowerCase() === 'monster-manual-account.json';
    if (isAccount) {
      accountSnapshots.push(data);
    } else {
      characterSnapshots.push(data);
    }

    for (const entry of data.entries) {
      const deeds = Array.isArray(entry.deeds) ? entry.deeds : [];
      for (const deed of deeds) {
        if (deed.completed && !deed.rewardClaimed) {
          unclaimedRewards.push({
            server: data.server || '',
            characterName: isAccount ? 'Account' : (data.characterName || ''),
            characterId: isAccount ? '' : (data.characterId || ''),
            entryId: entry.entryId,
            entryName: entry.name,
            category: entry.category,
            volume: entry.volume,
            deedId: deed.deedId,
            claimType: deed.claimType,
            rewardDescription: deed.rewardDescription || '',
          });
        }
      }
    }
  }

  return {
    accountSnapshots,
    characterSnapshots,
    unclaimedRewards,
  };
}

/**
 * Prompt user to select the DDO Monster Hunter snapshots folder once, save handle,
 * and return parsed Monster Manual snapshots.
 */
export async function pickAndSyncMonsterManualFolder() {
  const handle = await window.showDirectoryPicker({ mode: 'read' });
  await saveMonsterManualDirHandle(handle);
  const files = await collectManualJsonFiles(handle);
  const parsed = await parseMonsterManualSnapshots(files);
  return { handle, ...parsed };
}

/**
 * Re-read all Monster Manual JSON snapshots from the saved folder with one click.
 */
export async function syncSavedMonsterManualFolder(handle) {
  const ok = await ensureReadPermission(handle);
  if (!ok) {
    throw new Error('Read permission was denied for the saved Monster Manual folder.');
  }
  const files = await collectManualJsonFiles(handle);
  return await parseMonsterManualSnapshots(files);
}
