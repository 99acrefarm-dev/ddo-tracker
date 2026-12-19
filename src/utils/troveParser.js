/**
 * Client-side parser & build-aware gear upgrader for Dungeon Helper 5 Trove JSONs (SchemaVersion 4 + legacy).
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

const SET_PATTERNS = [
  { key: 'feywild-summer', label: 'Eminence of Summer', match: /eminence of summer|summer season|summer set/i },
  { key: 'feywild-spring', label: 'Eminence of Spring', match: /eminence of spring|spring season|spring set/i },
  { key: 'feywild-autumn', label: 'Eminence of Autumn', match: /eminence of autumn|autumn season|autumn set/i },
  { key: 'feywild-winter', label: 'Eminence of Winter', match: /eminence of winter|winter season|winter set/i },
  { key: 'adherent', label: 'Adherent of the Mists', match: /adherent of the mists/i },
  { key: 'beacon', label: 'Beacon of Magic', match: /beacon of magic/i },
  { key: 'knight-shadows', label: 'Knight of the Shadows', match: /knight of the shadows/i },
  { key: 'silent-avenger', label: 'Silent Avenger', match: /silent avenger/i },
  { key: 'wallwatch', label: 'Wallwatch', match: /wallwatch/i },
  { key: 'family', label: 'Part of the Family', match: /part of the family/i },
  { key: 'esoteric', label: 'Esoteric Initiate', match: /esoteric initiate/i },
  { key: 'flamecleansed', label: 'Flamecleansed Fury', match: /flamecleansed fury/i },
  { key: 'hruit', label: "Hruit's Influence", match: /hruit'?s influence/i },
  { key: 'saltmarsh', label: 'Saltmarsh Explorer', match: /explorer of saltmarsh|saltmarsh/i },
  { key: 'pathfinders', label: 'Pathfinders', match: /pathfinders/i },
  { key: 'ravenloft-mist', label: 'Mists of Ravenloft', match: /mists of ravenloft/i },
];

const KNOWN_BOW_NAMES = /longbow|shortbow|greatbow|sapphire sting|bow of |silver bow|ferrocrystal bow|barovian.*bow|ether.*bow|chaosbow/i;
const KNOWN_XBOW_NAMES = /crossbow|repeater|inquisitive|ratcatcher|diplomat/i;
const KNOWN_NON_BOW_WEAPONS = /mace|club|dagger|sword|axe|hammer|maul|staff|quarterstaff|sceptre|scepter|rod|wand|orb|shield|buckler|kopesh|khopesh|scimitar|rapier|pick|morningstar|flail|spear|halberd|glaive|kukri|sickle|handwrap|dart|shuriken|throwing/i;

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

function detectSets(name, effects) {
  const hay = `${name} ${(effects || []).join(' ')}`;
  const found = [];
  for (const s of SET_PATTERNS) {
    if (s.match.test(hay)) found.push(s.label);
  }
  return found;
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
  const sets = detectSets(name, effects);

  return {
    name,
    slot,
    minLevel,
    itemType,
    binding: raw.Binding || raw.binding || '',
    source: sourceLabel,
    owner: ownerName || raw.CharacterName || 'Shared',
    container: raw.Container || sourceLabel,
    effects: effects.slice(0, 10),
    sets,
  };
}

function extractBankItems(bank, sourceLabel, ownerName) {
  const items = [];
  if (!bank || typeof bank !== 'object') return items;

  if (Array.isArray(bank.Items)) {
    for (const raw of bank.Items) {
      const it = normalizeItem(raw, sourceLabel, ownerName);
      if (it) items.push(it);
    }
  }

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

export function parseTroveJson(json) {
  const owner = json.Name || json.CharacterName || json.characterName || 'Account';
  const server = json.Server || json.server || null;
  const equipped = {};
  const items = [];
  let sourceType = 'unknown';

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

  if (json.PersonalBank || json.ReincarnationBank || json.ReincarnationCache) {
    sourceType = sourceType === 'character-inventory' ? 'character' : 'character-bank';
    items.push(...extractBankItems(json.PersonalBank, 'Personal Bank', owner));
    items.push(...extractBankItems(json.ReincarnationBank, 'TR Cache', owner));
    items.push(...extractBankItems(json.ReincarnationCache, 'TR Cache', owner));
  }

  if (json.SharedBank || json.CraftingBank) {
    sourceType = sourceType === 'unknown' ? 'account' : 'combined';
    items.push(...extractBankItems(json.SharedBank, 'Shared Bank', 'Shared Account'));
    items.push(...extractBankItems(json.CraftingBank, 'Crafting Bank', 'Shared Account'));
  }

  return { sourceType, owner, server, equipped, items };
}

export function mergeTroveFiles(parsedList, activeCharName = '') {
  const target = (activeCharName || '').toLowerCase();
  const equipped = {};
  const owners = new Set();
  let server = null;
  const allItems = [];
  const fileCount = parsedList.length;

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

  const seen = new Set();
  const deduped = [];
  for (const it of allItems) {
    const k = `${it.owner}|${it.source}|${it.name}|${it.slot || ''}|${it.minLevel}`;
    if (seen.has(k)) continue;
    seen.add(k);
    deduped.push(it);
  }

  return {
    sourceType: fileCount > 1 ? `multi (${fileCount} files)` : parsedList[0]?.sourceType || 'trove',
    characterName: target
      ? parsedList.find((p) => p.owner.toLowerCase() === target)?.owner || activeCharName
      : [...owners][0] || 'Account',
    owners: [...owners].sort((a, b) => a.localeCompare(b)),
    server,
    fileCount,
    equippableCount: deduped.filter((i) => i.slot).length,
    equipped,
    items: deduped,
  };
}

/**
 * Infer combat archetype & constraints from active build + character.
 */
export function detectBuildProfile(build = {}, character = {}) {
  const hay = `${build.name || ''} ${build.playstyle || ''} ${build.enhancements || ''} ${build.notes || ''} ${build.deity || ''} ${build.favoredWeapon || ''} ${character.classSplit || ''}`.toLowerCase();
  const race = String(character.race || build.race || '').toLowerCase();
  const isWarforged = race.includes('warforged') || race.includes('bladeforged');

  let style = 'melee';
  if (/inquisitive|crossbow|mechanic|repeater/.test(hay)) {
    style = 'ranged-xbow';
  } else if (/horizon walker|arcane archer|longbow|bow|ranged.*fvs|fvs.*ranged|silver flame.*ranged/.test(hay)) {
    style = 'ranged-bow';
  } else if (/sorcerer|wizard|warlock|alchemist|druid|air domain|divine disciple|nuker|blaster/.test(hay)) {
    style = 'caster';
  }

  const stats = build.stats || {};
  const primaryStats = Object.entries(stats)
    .sort((a, b) => (b[1] || 0) - (a[1] || 0))
    .slice(0, 3)
    .map(([k]) => k.toLowerCase());

  return {
    style,
    isWarforged,
    isTwoHandedRanged: style === 'ranged-bow',
    primaryStats: primaryStats.length ? primaryStats : ['dex', 'con', 'wis'],
  };
}

function isCompatibleWeapon(item, profile) {
  const name = (item.name || '').toLowerCase();
  const type = (item.itemType || '').toLowerCase();
  if (profile.style === 'ranged-bow') {
    if (KNOWN_XBOW_NAMES.test(name)) return false;
    if (KNOWN_NON_BOW_WEAPONS.test(name)) return false;
    return KNOWN_BOW_NAMES.test(name) || type.includes('bow');
  }
  if (profile.style === 'ranged-xbow') {
    if (KNOWN_NON_BOW_WEAPONS.test(name)) return false;
    return KNOWN_XBOW_NAMES.test(name) || type.includes('crossbow');
  }
  return true;
}

function isCompatibleArmor(item, profile) {
  const name = (item.name || '').toLowerCase();
  if (name.includes('docent') && !profile.isWarforged) return false;
  if (!name.includes('docent') && profile.isWarforged && item.slot === 'Armor') return false;
  return true;
}

/**
 * Score an item intelligently for the active build profile, including Feywild/Sharn/Ravenloft sets!
 */
export function scoreItemForBuild(item, profile, equippedSetCounts = {}) {
  if (!item) return 0;
  let score = (item.minLevel || 1) * 2.5;
  const name = (item.name || '').toLowerCase();
  const fx = `${item.name} ${(item.effects || []).join(' ')}`.toLowerCase();

  // Named high-value leveling staples
  if (name.includes('voice of the master')) score += 45;
  if (name.includes('sapphire sting') && profile.style === 'ranged-bow') score += 55;
  if (name.includes('crown of butterflies')) score += 20;
  if (name.includes('belt of the ram')) score += 18;
  if (name.includes('barovian') && (profile.style.startsWith('ranged') || profile.style === 'melee')) score += 20;

  // Primary stat weighting
  const statMap = {
    dex: 'dexterity',
    str: 'strength',
    con: 'constitution',
    int: 'intelligence',
    wis: 'wisdom',
    cha: 'charisma',
  };
  profile.primaryStats.forEach((s, idx) => {
    const full = statMap[s] || s;
    const weight = idx === 0 ? 14 : idx === 1 ? 10 : 7;
    if (fx.includes(full) || new RegExp(`\\b${s}\\b`).test(fx)) score += weight;
  });

  // Combat-style specific weights
  if (profile.style.startsWith('ranged')) {
    if (fx.includes('ranged alacrity')) score += 16;
    if (fx.includes('doubleshot')) score += 18;
    if (fx.includes('deadly')) score += 14;
    if (fx.includes('accuracy')) score += 8;
    if (fx.includes('seeker')) score += 10;
    if (fx.includes('deception') || fx.includes('destruction')) score += 10;
    if (fx.includes('maiming') || fx.includes('increased weapon die')) score += 12;
    if (fx.includes('knowledge of battle')) score += 14;
    if (fx.includes('repair and rust') || fx.includes('reconstruction')) score -= 6;
  } else if (profile.style === 'caster') {
    if (fx.includes('spell power') || fx.includes('lore')) score += 16;
    if (fx.includes('spell focus') || fx.includes('evocation') || fx.includes('necromancy')) score += 14;
    if (fx.includes('spell penetration') || fx.includes('potency')) score += 12;
  } else {
    if (fx.includes('doublestrike')) score += 18;
    if (fx.includes('deadly') || fx.includes('seeker')) score += 14;
    if (fx.includes('melee alacrity') || fx.includes('stunning')) score += 10;
  }

  // Universal survival & utility stats
  if (fx.includes('fortification')) score += 9;
  if (fx.includes('speed') || fx.includes('striding')) score += 9;
  if (fx.includes('sheltering') || fx.includes('physical and magical resistance') || fx.includes('resistance')) score += 7;
  if (fx.includes('healing amplification') || fx.includes('devotion')) score += 7;
  if (fx.includes('dodge') || fx.includes('parrying')) score += 6;
  if (fx.includes('mythic') || fx.includes('reaper')) score += 6;
  if (fx.includes('slot -') || fx.includes('augment')) score += 5;

  // Set Bonus Synergy! (Strongly favors keeping/completing Feywild, Ravenloft, Sharn, etc.)
  for (const s of item.sets || []) {
    const count = equippedSetCounts[s] || 0;
    if (count >= 2) score += 20;
    else if (count === 1) score += 12;
    else score += 4;
  }

  return Math.round(score);
}

/**
 * Given merged Trove inventory + build profile + character level,
 * return intelligent, archetype-safe `!` upgrade suggestions per slot.
 */
export function getGearUpgradeSuggestions(
  troveData,
  activeGearSet,
  characterLevel,
  build = {},
  character = {}
) {
  const suggestions = {};
  if (!troveData || !Array.isArray(troveData.items)) return suggestions;

  const profile = detectBuildProfile(build, character);
  const equipped = troveData.equipped || {};

  // Tally equipped set bonus counts
  const equippedSetCounts = {};
  for (const eq of Object.values(equipped)) {
    const sets = eq.sets || detectSets(eq.name, eq.effects);
    for (const s of sets) {
      equippedSetCounts[s] = (equippedSetCounts[s] || 0) + 1;
    }
  }

  const activeName = (troveData.characterName || character.name || '').toLowerCase();

  // Filter strictly to usable, build-compatible items
  const eligible = troveData.items.filter((it) => {
    if (!it.slot || it.source === 'Equipped') return false;
    if (it.minLevel <= 0 || it.minLevel > characterLevel) return false;
    if (String(it.slot).toLowerCase().startsWith('cosmetic')) return false;
    // Skip Off Hand suggestions for 2H Bow builds
    if (it.slot === 'Off Hand' && profile.isTwoHandedRanged) return false;
    // Skip Character-bound items sitting on another alt
    const isCharBound = String(it.binding || '').toLowerCase().includes('character');
    if (isCharBound && it.owner.toLowerCase() !== activeName) return false;
    // Weapon & Armor compatibility
    if (it.slot === 'Main Hand' && !isCompatibleWeapon(it, profile)) return false;
    if (it.slot === 'Armor' && !isCompatibleArmor(it, profile)) return false;
    return true;
  });

  for (const it of eligible) {
    const eq = equipped[it.slot];
    // Protect XP Trinket (Voice of the Master) unless another XP item
    if (it.slot === 'Trinket' && eq && /voice of the master|mantle of the worldshaper/i.test(eq.name)) {
      continue;
    }

    const eqScore = eq ? scoreItemForBuild(eq, profile, equippedSetCounts) : 0;
    const itScore = scoreItemForBuild(it, profile, equippedSetCounts);
    const delta = itScore - eqScore;

    // Require meaningful upgrade margin (+12) over an already-equipped compatible item
    const isRealUpgrade = !eq || delta >= 12;
    if (!isRealUpgrade) continue;

    const existing = suggestions[it.slot];
    if (!existing || itScore > existing.score) {
      const where =
        it.owner && it.owner.toLowerCase() !== activeName
          ? `${it.owner} • ${it.source}`
          : it.source;
      const setHint =
        (it.sets || []).length > 0 ? ` • Set: ${it.sets[0]}` : '';
      suggestions[it.slot] = {
        item: it,
        score: itScore,
        delta,
        reason: !eq
          ? `Empty slot — ML ${it.minLevel} (${where})${setHint}`
          : `+${delta} build score • ML ${it.minLevel} (${where})${setHint}`,
      };
    }
  }

  return suggestions;
}
