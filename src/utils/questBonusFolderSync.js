/**
 * One-click QuestBonus snapshot folder sync using the browser File System Access API
 * (Chrome / Edge) with directory handle persisted in IndexedDB.
 *
 * Reads quest-reports.jsonl (and optional quest-bonus-dataset.json) written by the
 * QuestBonus Dungeon Helper v5 plugin under:
 *   %LocalAppData%\DungeonHelperData\plugins\QuestBonus\snapshots
 *
 * Automatically maps completed runs to VERIFIED_QUESTS and upgrades difficulty
 * progress (none < casual < normal < hard < elite; Reaper counts as elite).
 */

const DB_NAME = 'ddo_tracker_fs';
const STORE_NAME = 'handles';
const HANDLE_KEY = 'quest_bonus_dir_handle';

const DIFF_RANK = {
  none: 0,
  casual: 1,
  normal: 2,
  hard: 3,
  elite: 4,
};

export function supportsQuestBonusDirectoryPicker() {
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

export async function saveQuestBonusDirHandle(handle) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(handle, HANDLE_KEY);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function loadQuestBonusDirHandle() {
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

function normalizeQuestName(name) {
  return (name || '')
    .toLowerCase()
    .replace(/['’`]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

export function mapReportDifficulty(difficulty, reaperSkullLevel) {
  if (reaperSkullLevel && reaperSkullLevel > 0) return 'elite';
  const raw = String(difficulty ?? '').trim();
  const d = raw.toLowerCase();
  if (d.includes('reaper') || d.includes('elite')) return 'elite';
  if (d.includes('hard')) return 'hard';
  if (d.includes('normal')) return 'normal';
  if (d.includes('casual') || d.includes('solo')) return 'casual';
  // DH5 IQuestExperienceReport emits numeric difficulty codes as strings:
  // 0 = Casual/Solo, 1 = Normal, 2 = Hard, 3 = Elite, 4+ = Reaper
  if (/^\d+$/.test(raw)) {
    const n = Number(raw);
    if (n >= 3) return 'elite';
    if (n === 2) return 'hard';
    if (n === 1) return 'normal';
    return 'casual';
  }
  return 'normal';
}

export function computeFavorUpdates(reports, quests, existingProgress = {}) {
  const questByNormName = new Map();
  for (const q of quests) {
    questByNormName.set(normalizeQuestName(q.name), q);
  }

  const updates = {};
  let matchedRuns = 0;
  let unmatchedCount = 0;

  for (const run of reports) {
    if (!run?.questName || run.isCompleted === false) continue;
    const quest = questByNormName.get(normalizeQuestName(run.questName));
    if (!quest) {
      unmatchedCount += 1;
      continue;
    }
    matchedRuns += 1;

    const newDiff = quest.soloOnly
      ? 'normal'
      : mapReportDifficulty(run.difficulty, run.reaperSkullLevel);

    const prevDiff = updates[quest.id] || existingProgress[quest.id] || 'none';
    if ((DIFF_RANK[newDiff] || 0) > (DIFF_RANK[prevDiff] || 0)) {
      updates[quest.id] = newDiff;
    }
  }

  return {
    updates,
    updatedQuestCount: Object.keys(updates).length,
    matchedRuns,
    unmatchedCount,
  };
}

async function readQuestBonusFiles(dirHandle) {
  let reportsText = '';
  let dataset = null;

  for await (const entry of dirHandle.values()) {
    if (entry.kind !== 'file') continue;
    const lower = entry.name.toLowerCase();
    if (lower === 'quest-reports.jsonl') {
      reportsText = await (await entry.getFile()).text();
    } else if (lower === 'quest-bonus-dataset.json') {
      try {
        dataset = JSON.parse(await (await entry.getFile()).text());
      } catch {
        // Ignore malformed dataset file
      }
    }
  }

  const reports = reportsText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      try {
        return JSON.parse(line);
      } catch {
        return null;
      }
    })
    .filter(Boolean);

  return { reports, dataset };
}

export async function pickAndSyncQuestBonusFolder() {
  const handle = await window.showDirectoryPicker({ mode: 'read' });
  await saveQuestBonusDirHandle(handle);
  const data = await readQuestBonusFiles(handle);
  return { handle, ...data };
}

export async function syncSavedQuestBonusFolder(handle) {
  const ok = await ensureReadPermission(handle);
  if (!ok) {
    throw new Error('Read permission was denied for the saved QuestBonus folder.');
  }
  return await readQuestBonusFiles(handle);
}
