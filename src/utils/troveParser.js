/**
 * Client-side parser for Dungeon Helper 5 Trove plugin JSON files.
 * Documented location: %AppData%\Dungeon Helper\plugins\Trove\<server>\<account-id>\
 * Supports both Character JSON (`CharacterName`, `Equipped`, `Inventory`, `PersonalBank`, `ReincarnationCache`)
 * and Account JSON (`SharedBank`, `CraftingBank`).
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
  ring: 'Ring 1',
  mainhand: 'Main Hand',
  weapon1: 'Main Hand',
  offhand: 'Off Hand',
  weapon2: 'Off Hand',
  quiver: 'Quiver',
};

function normalizeSlot(raw) {
  if (!raw) return null;
  const k = String(raw).toLowerCase().replace(/[^a-z0-9]/g, '');
  return SLOT_MAP[k] || raw;
}

function normalizeItem(raw, sourceLabel) {
  if (!raw || typeof raw !== 'object') return null;
  const name = raw.Name || raw.name;
  if (!name) return null;
  const rawEffects = raw.Effects || raw.effects || [];
  const effects = Array.isArray(rawEffects)
    ? rawEffects.map((e) => (typeof e === 'string' ? e : e?.Name || e?.Description || '')).filter(Boolean)
    : [];
  const equipsTo = raw.EquipsTo || raw.equipsTo || raw.Slot || raw.slot || '';
  return {
    name,
    slot: normalizeSlot(equipsTo),
    minLevel: Number(raw.MinLevel ?? raw.minLevel ?? 0),
    itemType: raw.ItemType || raw.itemType || '',
    binding: raw.Binding || raw.binding || '',
    source: sourceLabel,
    effects,
  };
}

function extractBankItems(bank, sourceLabel) {
  const items = [];
  if (!bank || !bank.Tabs || typeof bank.Tabs !== 'object') return items;
  for (const tab of Object.values(bank.Tabs)) {
    if (!tab || !Array.isArray(tab.Items)) continue;
    for (const raw of tab.Items) {
      const item = normalizeItem(raw, sourceLabel);
      if (item) items.push(item);
    }
  }
  return items;
}

export function parseTroveJson(json) {
  const result = {
    sourceType: 'unknown',
    characterName: json.CharacterName || json.characterName || null,
    server: json.Server || json.server || null,
    equipped: {},
    items: [],
  };

  // Character Trove file
  if (json.Equipped || json.Inventory || json.PersonalBank || json.ReincarnationCache) {
    result.sourceType = 'character';
    if (json.Equipped && typeof json.Equipped === 'object') {
      for (const [slotKey, raw] of Object.entries(json.Equipped)) {
        const slot = normalizeSlot(slotKey);
        const item = normalizeItem(raw, 'Equipped');
        if (item && slot) {
          item.slot = slot;
          result.equipped[slot] = item;
          result.items.push(item);
        }
      }
    }
    if (Array.isArray(json.Inventory)) {
      for (const raw of json.Inventory) {
        const item = normalizeItem(raw, 'Inventory');
        if (item) result.items.push(item);
      }
    }
    result.items.push(...extractBankItems(json.PersonalBank, 'Personal Bank'));
    result.items.push(...extractBankItems(json.ReincarnationCache, 'TR Cache'));
  }

  // Account Trove file
  if (json.SharedBank || json.CraftingBank) {
    result.sourceType = result.sourceType === 'character' ? 'combined' : 'account';
    result.items.push(...extractBankItems(json.SharedBank, 'Shared Bank'));
    result.items.push(...extractBankItems(json.CraftingBank, 'Crafting Bank'));
  }

  // Deduplicate by name + slot + source
  const seen = new Set();
  result.items = result.items.filter((it) => {
    const k = `${it.name}|${it.slot}|${it.minLevel}|${it.source}`;
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });

  return result;
}

/**
 * Given Trove inventory + current character level + active gear set,
 * suggest potential upgrades per slot (`!` overlay badges on the Hub!).
 */
export function getGearUpgradeSuggestions(troveData, activeGearSet, characterLevel, statPriorities = ['DEX', 'CON', 'WIS']) {
  const suggestions = {};
  if (!troveData || !Array.isArray(troveData.items)) return suggestions;

  const eligible = troveData.items.filter(
    (it) => it.slot && it.source !== 'Equipped' && it.minLevel > 0 && it.minLevel <= characterLevel
  );

  // Score an item relative to character level & build stat priorities
  const scoreItem = (it) => {
    let score = it.minLevel * 2;
    const fx = (it.effects || []).join(' ').toLowerCase();
    for (const stat of statPriorities) {
      if (fx.includes(stat.toLowerCase())) score += 8;
    }
    if (fx.includes('deadly') || fx.includes('doubleshot') || fx.includes('accuracy') || fx.includes('ranged')) score += 10;
    if (fx.includes('speed') || fx.includes('fortification') || fx.includes('sheltering') || fx.includes('dodge')) score += 5;
    return score;
  };

  for (const it of eligible) {
    const eq = troveData.equipped?.[it.slot];
    const eqScore = eq ? scoreItem(eq) : 0;
    const itScore = scoreItem(it);
    const planned = activeGearSet?.slots?.[it.slot];
    const plannedMissing = !planned || planned.status === 'farm';

    if (!eq || itScore > eqScore + 2 || (plannedMissing && it.minLevel >= Math.max(1, characterLevel - 3))) {
      const existing = suggestions[it.slot];
      if (!existing || itScore > existing.score) {
        suggestions[it.slot] = {
          item: it,
          score: itScore,
          reason: !eq
            ? `Empty slot — ML ${it.minLevel} in ${it.source}`
            : `ML ${it.minLevel} in ${it.source} (vs ML ${eq.minLevel} equipped)`,
        };
      }
    }
  }

  return suggestions;
}
