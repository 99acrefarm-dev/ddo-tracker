import { PATRON_INFO } from '../data/questsData.js';

export const DIFFICULTY_OPTIONS = [
  { key: 'none', label: '—', title: 'Not completed' },
  { key: 'casual', label: 'C', title: 'Casual (0.5× base, rounded down)' },
  { key: 'normal', label: 'N', title: 'Normal (1× base)' },
  { key: 'hard', label: 'H', title: 'Hard (2× base)' },
  { key: 'elite', label: 'E/R', title: 'Elite / Reaper (3× base)' },
];

export function calcQuestFavor(quest, difficulty = 'none') {
  if (!difficulty || difficulty === 'none') return 0;
  if (quest.soloOnly) return quest.baseFavor;
  switch (difficulty) {
    case 'casual':
      return Math.floor(quest.baseFavor * 0.5);
    case 'normal':
      return quest.baseFavor;
    case 'hard':
      return quest.baseFavor * 2;
    case 'elite':
      return quest.baseFavor * 3;
    default:
      return 0;
  }
}

export function calcDDOPoints(totalFavor) {
  return Math.floor(totalFavor / 100) * 25;
}

export function aggregatePatronStats(quests, progress) {
  const map = {};
  for (const q of quests) {
    if (!map[q.patron]) {
      map[q.patron] = {
        patron: q.patron,
        earned: 0,
        max: 0,
        completed: 0,
        eliteDone: 0,
        total: 0,
        tiers: PATRON_INFO[q.patron] || [],
      };
    }
    const diff = progress[q.id] || 'none';
    const entry = map[q.patron];
    entry.total += 1;
    entry.max += q.maxFavor;
    entry.earned += calcQuestFavor(q, diff);
    if (diff !== 'none') entry.completed += 1;
    if (diff === 'elite' || (q.soloOnly && diff !== 'none')) entry.eliteDone += 1;
  }

  return Object.values(map).map((p) => {
    const nextTier = p.tiers.find((t) => t.favor > p.earned) || null;
    const unlockedTiers = p.tiers.filter((t) => t.favor <= p.earned);
    const pct = p.max > 0 ? Math.round((p.earned / p.max) * 100) : 0;
    return { ...p, nextTier, unlockedTiers, pct };
  });
}

export function normQuestName(s) {
  return (s || '')
    .toLowerCase()
    .trim()
    .replace(/^(?:cult of the six|threnal|sorrowdusk|stk|ww|dread|barovia|sharn|feywild|saltmarsh|vecna|myth drannor):\s*/i, '')
    .replace(/\(.*?\)/g, '')
    .replace(/[\u2019]/g, "'")
    .replace(/[:!,.'"?]/g, '')
    .replace(/^the\s+/i, '')
    .replace(/\s+/g, ' ')
    .trim();
}

// Known renamed/bundled legacy quest IDs from the original Google Site
const LEGACY_NAME_ALIASES = {
  'lost seekers': "The Kobolds' Den: Clan Gnashtooth",
  'old guard': "The Kobold's Den: Rescuing Arlos",
  'clan gnashtooth': "The Kobolds' Den: Clan Gnashtooth",
  "venn's fate": "Venn's Trail: Venn's Fate",
  "venns fate": "Venn's Trail: Venn's Fate",
  "venn's trail / the captives": "Venn's Trail: Clan Tunnelworm",
  "venns trail / the captives": "Venn's Trail: Clan Tunnelworm",
  'deadly package stronghold': 'The Deadly Package: The Stronghold Key',
  'deadly package agent': 'The Deadly Package: Agent of the Darguul',
  'doom of the witch-doctor way to zulkash': 'Doom of the Witch-doctor: The Way to Zulkash',
  'doom of the witch-doctor zulkash': 'Doom of the Witch-doctor: Zulkash, Herald of Woe',
  'grey moon waning the coalescence': "The Grey Moon's Den: Extermination",
  'grey moon waning the trollish scourge': "The Grey Moon's Den: The Trollish Scourge",
  'cult of the six the sanctum quench the flames': 'The Sanctum: Quench the Flames',
  'cult of the six the sanctum church of the fury': 'The Sanctum: Church of the Fury',
  'cult of the six the temple outpost captives of the cult': 'The Temple Outpost: Captives of the Cult',
  'cult of the six the temple outpost the libram of the six': 'The Temple Outpost: The Libram of the Six',
  'cult of the six the fane of the six cleansing the temple': 'The Fane of the Six: Cleansing the Temple',
  'cult of the six the fane of the six fall of the prelate': 'The Fane of the Six: Fall of the Prelate',
  'kobolds new ringleader': "The Kobolds' New Ringleader",
  'the kobold s new ringleader': "The Kobolds' New Ringleader",
  'the kobolds new ringleader': "The Kobolds' New Ringleader",
};

const LEGACY_ID_TO_QUEST_NAMES = {
  hw7: ["The Kobolds' New Ringleader"],
  hw9: ["The Kobolds' Den: Clan Gnashtooth"],
  hw10: ["The Kobold's Den: Rescuing Arlos"],
  hw11: ["Venn's Trail: Clan Tunnelworm"],
  hw12: ["Venn's Trail: Venn's Fate"],
  hw14: ["The Captives"],
  sd3: ["The Grey Moon's Den: Extermination"],
  sd4: ["The Grey Moon's Den: The Trollish Scourge"],
  tbc5: ["The Scoundrel's Run"],
  tbc9: ['The Stones Run Red'],
};

/**
 * Import backup JSON from:
 *  - v2 native export of THIS app (`schemaVersion: 2`)
 *  - legacy Google Site Gemini Canvas export (`version: 2`, `customPacks`, `completions`, `build.charName`, `pastLives.classes`)
 */
export function migrateBackupPayload(data, verifiedQuests) {
  const result = {
    importedCount: 0,
    unmatchedLegacy: 0,
    unmatchedNames: [],
    character: null,
    build: null,
    gearSets: null,
    pastLives: null,
    pastLifeHistory: null,
    questProgress: {},
    completedLevels: {},
    favorGoal: null,
  };

  // Detect Google Site export (`customPacks` or `build.charName`)
  const isGoogleSiteExport = Boolean(
    Array.isArray(data.customPacks) || (data.build && data.build.charName)
  );

  // Character & Build
  if (data.character) {
    result.character = data.character;
  } else if (data.build && data.build.charName) {
    result.character = {
      name: data.build.charName,
      life: data.build.lifeNumber || 1,
      level: data.build.level || 1,
      race: data.build.race || 'Human',
      classSplit: data.build.classSplit || '20 Favored Soul',
    };
  }

  if (data.build) {
    const b = data.build;
    const levelPlan = Array.isArray(b.levelPlan)
      ? b.levelPlan.map((entry) => ({
          level: entry.level ?? entry.lvl,
          classPick: entry.classPick ?? entry.classTaken ?? '',
          feat: entry.feat ?? '',
          notes: entry.notes ?? entry.skillOrNote ?? '',
          done: Boolean(entry.done),
        }))
      : [];

    // Populate completedLevels from `entry.done` flags if present
    for (const entry of levelPlan) {
      if (entry.done && entry.level) {
        result.completedLevels[entry.level] = true;
      }
    }

    result.build = {
      id: b.id || `imported-${Date.now()}`,
      name: b.name || b.buildName || 'Imported Build',
      archetype: b.archetype || b.lifeType || 'Heroic',
      playstyle: b.playstyle || `${b.race || ''} • ${b.classSplit || ''}`.trim(),
      race: b.race || 'Human',
      classSplit: b.classSplit || '20 Favored Soul',
      alignment: b.alignment || 'Neutral',
      darkGift: b.darkGift || 'None',
      reaperPoints: b.reaperPoints ?? 0,
      stats: b.stats || { STR: 10, DEX: 10, CON: 14, INT: 10, WIS: 10, CHA: 10 },
      tomes: b.tomes || { STR: 0, DEX: 0, CON: 0, INT: 0, WIS: 0, CHA: 0 },
      enhancements: b.enhancements || '',
      destinies: b.destinies || '',
      skills: b.skills || '',
      notes: b.notes || '',
      levelPlan,
    };

    if (typeof b.favorGoal === 'number') result.favorGoal = b.favorGoal;
  }

  if (typeof data.favorGoal === 'number') result.favorGoal = data.favorGoal;

  // Gear Sets (normalize Google Site `label`/`title`/`setNotes` into unified schema)
  if (Array.isArray(data.gearSets)) {
    result.gearSets = data.gearSets.map((set) => ({
      ...set,
      name: set.name || set.title || set.label || 'Gear Tier',
      mlLabel: set.mlLabel || set.label || set.name || 'Tier',
      description: set.description || set.setNotes || '',
    }));
  }

  // Past Lives (handle both native `{ heroic, racial, iconic, epic }` and Google Site `{ classes, races, iconics, epicCount, history }`)
  if (data.pastLives) {
    const pl = data.pastLives;
    result.pastLives = {
      heroic: pl.heroic || pl.classes || {},
      racial: pl.racial || pl.races || {},
      iconic: pl.iconic || pl.iconics || {},
      epic: pl.epic ?? pl.epicCount ?? 0,
    };
    if (Array.isArray(pl.history)) {
      result.pastLifeHistory = pl.history;
    }
  }
  if (Array.isArray(data.pastLifeHistory)) {
    result.pastLifeHistory = data.pastLifeHistory;
  }
  if (data.completedLevels && typeof data.completedLevels === 'object') {
    result.completedLevels = { ...result.completedLevels, ...data.completedLevels };
  }

  // Lookup tables for verified quests
  const validIds = new Set(verifiedQuests.map((q) => q.id));
  const byName = new Map();
  for (const q of verifiedQuests) {
    byName.set(normQuestName(q.name), q.id);
  }

  // Helper to resolve an old quest object to verified quest ID
  const resolveLegacyQuest = (oldQ) => {
    const n = normQuestName(oldQ.name);
    if (byName.has(n)) return byName.get(n);

    // Check substring match for Cult of the Six / Sorrowdusk / Tangleroot prefixes
    const stripped = n
      .replace(/^cult of the six\s+/, '')
      .replace(/^the\s+/, '')
      .trim();
    if (byName.has(stripped)) return byName.get(stripped);

    const aliasTarget = LEGACY_NAME_ALIASES[n] || LEGACY_NAME_ALIASES[stripped];
    if (aliasTarget && byName.has(normQuestName(aliasTarget))) {
      return byName.get(normQuestName(aliasTarget));
    }

    // Direct match on unique ID hints
    if (LEGACY_ID_TO_QUEST_NAMES[oldQ.id]) {
      for (const candidate of LEGACY_ID_TO_QUEST_NAMES[oldQ.id]) {
        if (byName.has(normQuestName(candidate))) return byName.get(normQuestName(candidate));
      }
    }

    // Fallback fuzzy: exact tail match after colon
    if ((oldQ.name || '').includes(':')) {
      const afterColon = normQuestName(oldQ.name.split(':').pop());
      if (afterColon.length >= 6 && byName.has(afterColon)) {
        return byName.get(afterColon);
      }
    }
    return null;
  };

  // Case 1: v2 native export (`questProgress` keyed by `ddo-XXXX`)
  if (data.questProgress && typeof data.questProgress === 'object') {
    for (const [qid, diff] of Object.entries(data.questProgress)) {
      if (validIds.has(qid) && diff && diff !== 'none') {
        result.questProgress[qid] = diff;
        result.importedCount += 1;
      }
    }
  }

  // Case 2: Google Site export (`customPacks` + `completions` map)
  if (isGoogleSiteExport && Array.isArray(data.customPacks) && data.completions) {
    for (const pack of data.customPacks) {
      if (!Array.isArray(pack.quests)) continue;
      for (const oldQ of pack.quests) {
        const diff = data.completions[oldQ.id];
        if (!diff || diff === 'none') continue;
        const matchId = resolveLegacyQuest(oldQ);
        if (matchId) {
          if (!result.questProgress[matchId]) {
            result.questProgress[matchId] = diff;
            result.importedCount += 1;
          }
        } else {
          result.unmatchedLegacy += 1;
          result.unmatchedNames.push(oldQ.name);
        }
      }
    }
  }

  // Case 3: Older `questPacks` export
  if (Array.isArray(data.questPacks)) {
    for (const pack of data.questPacks) {
      if (!Array.isArray(pack.quests)) continue;
      for (const oldQ of pack.quests) {
        const diff =
          oldQ.difficulty ||
          (data.questProgress && data.questProgress[oldQ.id]) ||
          (oldQ.completed ? 'elite' : 'none');
        if (!diff || diff === 'none') continue;
        const matchId = resolveLegacyQuest(oldQ);
        if (matchId && !result.questProgress[matchId]) {
          result.questProgress[matchId] = diff;
          result.importedCount += 1;
        } else if (!matchId) {
          result.unmatchedLegacy += 1;
          result.unmatchedNames.push(oldQ.name);
        }
      }
    }
  }

  // If no completedLevels saved yet, leave empty rather than null
  if (Object.keys(result.completedLevels).length === 0) {
    result.completedLevels = null;
  }

  return result;
}
