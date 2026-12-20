/**
 * Parser for Dungeon Helper v5 Fred plugin exports (*.fredbuild JSON).
 * Maps live DDO character, enhancement trees, and past lives directly into
 * ddotracker's character and build shapes.
 */

const STAT_MAP = [
  ['STR', 'Strength'],
  ['DEX', 'Dexterity'],
  ['CON', 'Constitution'],
  ['INT', 'Intelligence'],
  ['WIS', 'Wisdom'],
  ['CHA', 'Charisma'],
];

function formatClassSplit(classLevels) {
  if (!classLevels?.ByClass || !classLevels?.Names) return '';
  return Object.entries(classLevels.ByClass)
    .map(([did, count]) => ({
      name: classLevels.Names[did] || `Class ${did}`,
      count: Number(count) || 0,
    }))
    .filter((p) => p.count > 0)
    .sort((a, b) => b.count - a.count)
    .map((p) => `${p.count} ${p.name}`)
    .join(' / ');
}

function parseEnhancementTrees(trees) {
  if (!Array.isArray(trees)) return [];
  return trees
    .filter((t) => t?.Name)
    .map((t) => {
      const enhancements = Array.isArray(t.Enhancements)
        ? t.Enhancements.filter((e) => e?.Name).map((e) => ({
            did: e.Did,
            name: e.Name,
            ranks: Number(e.Ranks ?? 1),
            maxRanks: Number(e.MaxRanks ?? e.Ranks ?? 1),
            apSpent: Number(e.ApSpent ?? 0),
            selection: e.Selection || null,
          }))
        : [];
      const computedAp = enhancements.reduce((sum, e) => sum + e.apSpent, 0);
      return {
        did: t.Did,
        name: t.Name,
        apSpent: Number(t.ActionPointsSpent ?? t.PointsSpent ?? computedAp),
        targetAp: Number(t.ActionPointsSpent ?? t.PointsSpent ?? computedAp),
        enhancements,
      };
    });
}

function parsePastLives(rawPastLives, rawCounts) {
  const heroic = [];
  const racial = [];
  const iconic = [];
  const epic = [];

  if (Array.isArray(rawPastLives)) {
    for (const pl of rawPastLives) {
      if (!pl?.Name) continue;
      const item = {
        did: pl.Did,
        name: pl.Name,
        count: Number(pl.Count ?? 1),
        sphere: pl.Sphere || null,
      };
      const kind = Number(pl.Kind ?? 0);
      if (kind === 2) iconic.push(item);
      else if (kind === 3) epic.push(item);
      else if (kind === 1) racial.push(item);
      else heroic.push(item);
    }
  }

  const counts = {
    heroic: Number(rawCounts?.Heroic ?? heroic.reduce((s, x) => s + x.count, 0)),
    racial: Number(rawCounts?.Racial ?? racial.reduce((s, x) => s + x.count, 0)),
    iconic: Number(rawCounts?.Iconic ?? iconic.reduce((s, x) => s + x.count, 0)),
    epic: Number(rawCounts?.Epic ?? epic.reduce((s, x) => s + x.count, 0)),
    total: Number(rawCounts?.Total ?? (heroic.length + racial.length + iconic.length + epic.length)),
  };

  // Build map compatible with ddotracker's existing pastLives state (for Header badge & LevelingView)
  const trackerHeroic = {};
  for (const h of heroic) {
    const baseName = h.name.replace(/\s*\([^)]*\)\s*$/, '').trim();
    trackerHeroic[baseName] = Math.min(3, (trackerHeroic[baseName] || 0) + h.count);
  }
  const trackerRacial = {};
  for (const r of racial) trackerRacial[r.name] = Math.min(3, r.count);
  const trackerIconic = {};
  for (const ic of iconic) trackerIconic[ic.name] = Math.min(3, ic.count);

  return {
    counts,
    heroic: heroic.sort((a, b) => a.name.localeCompare(b.name)),
    racial: racial.sort((a, b) => a.name.localeCompare(b.name)),
    iconic: iconic.sort((a, b) => a.name.localeCompare(b.name)),
    epic: epic.sort((a, b) => (a.sphere || '').localeCompare(b.sphere || '') || a.name.localeCompare(b.name)),
    trackerPatch: {
      heroic: trackerHeroic,
      racial: trackerRacial,
      iconic: trackerIconic,
      epic: counts.epic,
    },
  };
}

export function parseFredBuildJson(rawText) {
  const data = typeof rawText === 'string' ? JSON.parse(rawText) : rawText;
  const b = data?.Build;
  if (!b || !b.CharacterName) {
    throw new Error('Not a valid .fredbuild file (missing Build.CharacterName).');
  }

  const stats = {};
  const tomes = {};
  for (const [shortKey, fredKey] of STAT_MAP) {
    const s = b[fredKey];
    stats[shortKey] = Number(s?.Starting ?? s?.Base ?? 8);
    tomes[shortKey] = Number(s?.Tome ?? 0);
  }

  const classSplit = formatClassSplit(b.ClassLevels);
  const race = b.Race?.Name || 'Unknown';
  const totalLevel = Number(b.TotalLevel ?? data.TotalLevels ?? 1);

  const levelPlan = Array.isArray(b.Levels)
    ? b.Levels.map((lvl) => {
        const normalFeats = (lvl.Feats || [])
          .filter((f) => f?.Name && f.IsNormal)
          .map((f) => f.Name);
        return {
          level: Number(lvl.CharacterLevel),
          classPick: lvl.Class || '',
          feat: normalFeats.join(', '),
          notes: lvl.ClassLevel ? `${lvl.Class} ${lvl.ClassLevel}` : '',
        };
      })
    : [];

  const enhancementTrees = parseEnhancementTrees(b.Trees);
  const enhancementsSummary = enhancementTrees
    .filter((t) => t.apSpent > 0)
    .map((t) => `${t.name} (${t.apSpent} AP)`)
    .join(' • ');

  const pastLives = parsePastLives(b.PastLives, b.PastLifeCounts);
  const skillTomes = Array.isArray(b.SkillTomes)
    ? b.SkillTomes.filter((t) => t?.Name && Number(t.Value) > 0)
        .map((t) => ({ name: t.Name, value: Number(t.Value) }))
        .sort((a, b) => a.name.localeCompare(b.name))
    : [];
  const specialTomes = {
    universalAp: Array.isArray(b.Tomes?.UniversalActionPointNames) ? b.Tomes.UniversalActionPointNames : [],
    destinyAp: Array.isArray(b.Tomes?.DestinyActionPointNames) ? b.Tomes.DestinyActionPointNames : [],
  };

  return {
    exportedUtc: data.ExportedUtc || null,
    characterPatch: {
      name: b.CharacterName,
      level: totalLevel,
      race,
      classSplit: classSplit || 'Unknown',
    },
    pastLives,
    build: {
      id: `fred-${b.CharacterId || Date.now()}`,
      name: `${b.CharacterName} — ${classSplit || 'Fred Import'}`,
      archetype: 'Fred Live Export',
      race,
      classSplit: classSplit || 'Unknown',
      alignment: b.Alignment || 'Neutral',
      playstyle: `Imported from ${data.Generator || 'Fred'}`,
      stats,
      tomes,
      skillTomes,
      specialTomes,
      enhancements: enhancementsSummary,
      enhancementTrees,
      pastLives,
      destinies: '',
      skills: '',
      notes: `Imported from Fred export (${data.ExportedUtc ? new Date(data.ExportedUtc).toLocaleDateString() : 'unknown date'}).`,
      levelPlan,
    },
  };
}
