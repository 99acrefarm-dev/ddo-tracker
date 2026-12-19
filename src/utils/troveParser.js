/**
 * Client-side parser for Dungeon Helper 5 Trove plugin JSON files (SchemaVersion 4 + legacy).
 * Supports multi-file selection: load all *-inventory.json, *-bank.json, and account.json at once.
 */

const SLOT_MAP = {
  head: 'Helm',
  helm: 'Helm',
  eyes: 'Goggles',
  goggles: 'Goggles',
  neck: 'Necklace',
  necklace: 'Necklace',
  back: 'Cloak',
  cloak: 'Cloak',
  armor: 'Armor',
  body: 'Armor',
  chest: 'Armor',
  waist: 'Belt',
  belt: 'Belt',
  hands: 'Gloves',
  gloves: 'Gloves',
  wrist: 'Bracers',
  wrists: 'Bracers',
  bracers: 'Bracers',
  feet: 'Boots',
  boots: 'Boots',
  trinket: 'Trinket',
  ring1: 'Ring 1',
  ring2: 'Ring 2',
  firstfinger: 'Ring 1',
  secondfinger: 'Ring 2',
  ring: 'Ring 1',
  finger: 'Ring 1',
  mainhand: 'Main Hand',
  weapon1: 'Main Hand',
  weapon: 'Main Hand',
  offhand: 'Off Hand',
  weapon2: 'Off Hand',
  shield: 'Off Hand',
  quiver: 'Quiver',
  ammo: 'Quiver',
};

function normalizeSlot(raw) {
  if (!raw) return null;
  const val = Array.isArray(raw) ? raw[0] : raw;
  if (!val) return null;
  const k = String(val).toLowerCase().replace(/[^a-z0-9]/g, '');
  return SLOT_MAP[k] || String(val);
}

function extractMinLevel(raw) {
  if (typeof raw.MinLevel === 'number' && raw.MinLevel > 0) return raw.MinLevel;
  if (typeof raw.minLevel === 'number' && raw.minLevel > 0) return raw.minLevel;
  const hover = raw.Hover || raw.hover || '';
  const m = hover.match(/Minimum Level[:\s]+(\d+)/i);
  if (m) return Number(m[1]);
  return 0;
}

function normalizeItem(raw, sourceLabel, ownerName) {
  if (!raw || typeof raw !== 'object') return null;
  const name = raw.Name || raw.name;
  if (!name) return null;
  const rawEffects = raw.Effects || raw.effects || [];
  const effects = Array.isArray(rawEffects)
    ? rawEffects
        .map((e) => (typeof e === 'string' ? e : e?.Name || e?.Description || ''))
        .filter(Boolean)
    : [];
  const slot = normalizeSlot(raw.EquipsTo || raw.equipsTo || raw.Slot || raw.slot);
  const itemType = raw.ItemType || raw.itemType || '';
  const minLevel = extractMinLevel(raw);

  // Skip pure consumables/ingredients without equip slots if we're slimming storage
  return {
    name,
    slot,
    minLevel,
    itemType,
    binding: raw.Binding || raw.binding || '',
    source: sourceLabel,
    owner: ownerName || raw.CharacterName || 'Shared',
    container: raw.Container || sourceLabel,
    effects: effects.slice(0, 6),
  };
}

function extractBankItems(bank, sourceLabel, ownerName) {
  const items = [];
  if (!bank || typeof bank !== 'object') return items;

  // SchemaVersion 4: flat `bank.Items` array
  if (Array.isArray(bank.Items)) {
    for (const raw of bank.Items) {
      const it = normalizeItem(raw, sourceLabel, ownerName);
      if (it) items.push(it);
    }
  }

  // Legacy schema: `bank.Tabs[k].Items`
  if (items.length === 0 && bank.Tabs && typeof bank.Tabs === 'object') {
    for (const tab of Object.values(bank.Tabs)) {
      if (!tab || !Array.isArray(tab.Items)) continue;
      for (const raw of tab.Items) {
        const it = normalizeItem(raw, sourceLabel, ownerName);
        if (it) items.push(it);
      }
    }
  }
  return items;
}

/**
 * Parse a single Trove JSON object (SchemaVersion 4 or legacy).
 */
export function parseTroveJson(json) {
  const owner = json.Name || json.CharacterName || json.characterName || 'Account';
  const server = json.Server || json.server || null;
  const equipped = {};
  const items = [];
  let sourceType = 'unknown';

  // Character inventory file (SchemaVersion 4 puts Equipped + Inventory together in `json.Inventory`)
  if (Array.isArray(json.Inventory)) {
    sourceType = 'character-inventory';
    let ringIdx = 0;
    for (const raw of json.Inventory) {
      const container = String(raw.Container || '');
      const isEq = container.toLowerCase() === 'equipped';
      const it = normalizeItem(raw, isEq ? 'Equipped' : 'Inventory', owner);
      if (!it) continue;
      if (isEq && it.slot && String(it.slot).toLowerCase().startsWith('cosmetic')) {
        continue;
      }
      if (isEq && it.slot) {
        if (it.slot === 'Ring 1') {
          ringIdx += 1;
          const ringSlot = ringIdx === 2 ? 'Ring 2' : 'Ring 1';
          it.slot = ringSlot;
          equipped[ringSlot] = it;
        } else {
          equipped[it.slot] = it;
        }
      }
      items.push(it);
    }
  }

  // Legacy `json.Equipped` object
  if (json.Equipped && typeof json.Equipped === 'object') {
    sourceType = 'character';
    for (const [slotKey, raw] of Object.entries(json.Equipped)) {
      const slot = normalizeSlot(slotKey);
      const it = normalizeItem(raw, 'Equipped', owner);
      if (it && slot) {
        it.slot = slot;
        equipped[slot] = it;
        items.push(it);
      }
    }
  }

  // Character bank file (PersonalBank + ReincarnationBank / ReincarnationCache)
  if (json.PersonalBank || json.ReincarnationBank || json.ReincarnationCache) {
    sourceType = sourceType === 'character-inventory' ? 'character' : 'character-bank';
    items.push(...extractBankItems(json.PersonalBank, 'Personal Bank', owner));
    items.push(...extractBankItems(json.ReincarnationBank, 'TR Cache', owner));
    items.push(...extractBankItems(json.ReincarnationCache, 'TR Cache', owner));
  }

  // Account file (SharedBank + CraftingBank)
  if (json.SharedBank || json.CraftingBank) {
    sourceType = sourceType === 'unknown' ? 'account' : 'combined';
    items.push(...extractBankItems(json.SharedBank, 'Shared Bank', 'Shared Account'));
    items.push(...extractBankItems(json.CraftingBank, 'Crafting Bank', 'Shared Account'));
  }

  return { sourceType, owner, server, equipped, items };
}

/**
 * Merge multiple Trove JSON files (all characters + bank files + account.json)
 * and focus `equipped` on `activeCharName`.
 */
export function mergeTroveFiles(parsedList, activeCharName = '') {
  const target = (activeCharName || '').toLowerCase();
  const equipped = {};
  const owners = new Set();
  let server = null;
  let allItems = [];
  let fileCount = parsedList.length;

  for (const p of parsedList) {
    if (p.server && !server) server = p.server;
    if (p.owner && p.owner !== 'Account') owners.add(p.owner);
    if (Object.keys(p.equipped).length > 0) {
      if (target && p.owner.toLowerCase() === target) {
        Object.assign(equipped, p.equipped);
      } else if (Object.keys(equipped).length === 0) {
        Object.assign(equipped, p.equipped);
      }
    }
    allItems.push(...p.items);
  }

  // Deduplicate exact matches
  const seen = new Set();
  const deduped = [];
  for (const it of allItems) {
    const k = `${it.owner}|${it.source}|${it.name}|${it.slot || ''}|${it.minLevel}`;
    if (seen.has(k)) continue;
    seen.add(k);
    deduped.push(it);
  }

  // Keep equippable gear + equipped items (still allow searching everything in memory)
  const equippableCount = deduped.filter((i) => i.slot).length;

  return {
    sourceType: fileCount > 1 ? `multi (${fileCount} files)` : parsedList[0]?.sourceType || 'trove',
    characterName: target
      ? parsedList.find((p) => p.owner.toLowerCase() === target)?.owner || activeCharName
      : [...owners][0] || 'Account',
    owners: [...owners].sort((a, b) => a.localeCompare(b)),
    server,
    fileCount,
    equippableCount,
    equipped,
    items: deduped,
  };
}

/**
 * Given merged Trove inventory + current character level + active gear set,
 * suggest potential upgrades per slot (`!` overlay badges on the Hub!).
 */
export function getGearUpgradeSuggestions(
  troveData,
  activeGearSet,
  characterLevel,
  statPriorities = ['DEX', 'CON', 'WIS']
) {
  const suggestions = {};
  if (!troveData || !Array.isArray(troveData.items)) return suggestions;

  // Consider all equippable items across ALL characters & shared banks that are usable right now
  const eligible = troveData.items.filter(
    (it) =>
      it.slot &&
      it.source !== 'Equipped' &&
      it.minLevel > 0 &&
      it.minLevel <= characterLevel &&
      !String(it.binding || '').toLowerCase().includes('character') // skip items bound to another char unless owned by active char
        ? true
        : it.slot &&
          it.source !== 'Equipped' &&
          it.minLevel > 0 &&
          it.minLevel <= characterLevel &&
          it.owner.toLowerCase() === (troveData.characterName || '').toLowerCase()
  );

  const scoreItem = (it) => {
    let score = it.minLevel * 2;
    const fx = (it.effects || []).join(' ').toLowerCase();
    for (const stat of statPriorities) {
      if (fx.includes(stat.toLowerCase())) score += 8;
    }
    if (
      fx.includes('deadly') ||
      fx.includes('doubleshot') ||
      fx.includes('accuracy') ||
      fx.includes('ranged') ||
      fx.includes('seeker')
    ) {
      score += 10;
    }
    if (
      fx.includes('speed') ||
      fx.includes('fortification') ||
      fx.includes('sheltering') ||
      fx.includes('dodge') ||
      fx.includes('resistance')
    ) {
      score += 5;
    }
    return score;
  };

  for (const it of eligible) {
    const eq = troveData.equipped?.[it.slot];
    const eqScore = eq ? scoreItem(eq) : 0;
    const itScore = scoreItem(it);
    const planned = activeGearSet?.slots?.[it.slot];
    const plannedMissing = !planned || planned.status === 'farm';

    if (!eq || itScore > eqScore + 4 || (plannedMissing && it.minLevel >= Math.max(1, characterLevel - 2))) {
      const existing = suggestions[it.slot];
      if (!existing || itScore > existing.score) {
        const where =
          it.owner && it.owner !== troveData.characterName
            ? `${it.owner} • ${it.source}`
            : it.source;
        suggestions[it.slot] = {
          item: it,
          score: itScore,
          reason: !eq
            ? `Empty slot — ML ${it.minLevel} (${where})`
            : `ML ${it.minLevel} in ${where} (vs ML ${eq.minLevel} equipped)`,
        };
      }
    }
  }

  return suggestions;
}
