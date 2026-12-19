import { calcQuestFavor, aggregatePatronStats } from './favorMath.js';

/**
 * Dynamically recommends the next best questline/pack, quick single quests,
 * and closest Patron reward based on current level and completed quests.
 */
export function getFavorRecommendations(quests, progress, characterLevel) {
  // 1. Score Adventure Packs near the character's current level
  const packMap = new Map();
  for (const q of quests) {
    if (q.isRaid) continue;
    const diff = progress[q.id] || 'none';
    const isMax = diff === 'elite' || (q.soloOnly && diff !== 'none');

    if (!packMap.has(q.pack)) {
      packMap.set(q.pack, {
        pack: q.pack,
        hub: q.hub,
        patron: q.patron,
        total: 0,
        completed: 0,
        remainingQuests: [],
        remainingFavor: 0,
        nearLevelCount: 0,
        heroicOnlyCount: 0,
        minLvl: 99,
        maxLvl: 0,
      });
    }
    const p = packMap.get(q.pack);
    p.total += 1;
    if (q.heroicLvl !== null) {
      p.minLvl = Math.min(p.minLvl, q.heroicLvl);
      p.maxLvl = Math.max(p.maxLvl, q.heroicLvl);
    }
    if (isMax) {
      p.completed += 1;
      continue;
    }

    const rem = q.maxFavor - calcQuestFavor(q, diff);
    p.remainingQuests.push(q);
    p.remainingFavor += rem;

    // Determine effective level relative to character
    const targetLvl =
      characterLevel >= 20 && q.epicLvl !== null
        ? q.epicLvl
        : q.heroicLvl ?? q.epicLvl ?? 99;

    if (Math.abs(targetLvl - characterLevel) <= 2) {
      p.nearLevelCount += 1;
    }
    if (q.epicLvl === null && q.heroicLvl !== null) {
      p.heroicOnlyCount += 1;
    }
  }

  const scoredPacks = [];
  for (const p of packMap.values()) {
    if (p.remainingQuests.length === 0) continue;
    if (p.pack === 'Free-to-Play') continue; // group F2P separately under quick quests

    // Favor packs with quests near level, partial momentum, heroic-only preference in Heroic
    let score = p.nearLevelCount * 35;
    if (p.completed > 0) score += 25; // finish what you started!
    if (characterLevel < 20) {
      score += (p.heroicOnlyCount / Math.max(1, p.remainingQuests.length)) * 30;
    }
    score += Math.min(40, p.remainingFavor * 0.25);

    // Light penalty if pack is way above/below character level
    if (p.nearLevelCount === 0) score -= 50;

    let reason = '';
    if (p.completed > 0 && p.nearLevelCount > 0) {
      reason = `In progress (${p.completed}/${p.total} done) • On-level favor`;
    } else if (p.heroicOnlyCount > 0 && characterLevel < 20) {
      reason = 'Heroic-only pack near your level (no Epic double-run)';
    } else if (p.nearLevelCount > 0) {
      reason = `${p.nearLevelCount} quests within ±2 levels`;
    } else {
      reason = `${p.remainingFavor} favor remaining`;
    }

    scoredPacks.push({ ...p, score, reason });
  }

  scoredPacks.sort((a, b) => b.score - a.score);

  // 2. Top quick single quests near current level
  const quickQuests = quests
    .filter((q) => {
      if (q.isRaid) return false;
      const diff = progress[q.id] || 'none';
      if (diff === 'elite' || (q.soloOnly && diff !== 'none')) return false;
      const lvl =
        characterLevel >= 20 && q.epicLvl !== null
          ? q.epicLvl
          : q.heroicLvl ?? q.epicLvl ?? 99;
      return lvl >= characterLevel - 2 && lvl <= characterLevel + 1;
    })
    .map((q) => {
      const rem = q.maxFavor - calcQuestFavor(q, progress[q.id]);
      const fpm = q.durationMin ? rem / q.durationMin : rem / 10;
      const isHeroicOnly = q.epicLvl === null && q.heroicLvl !== null;
      const score = rem * 2 + fpm * 6 + (isHeroicOnly && characterLevel < 20 ? 12 : 0);
      return { ...q, remainingFavor: rem, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 4);

  // 3. Closest Patron Milestone reward
  const patronStats = aggregatePatronStats(quests, progress);
  const closePatrons = patronStats
    .filter((p) => p.nextTier && p.earned > 0)
    .map((p) => ({
      ...p,
      gap: p.nextTier.favor - p.earned,
    }))
    .sort((a, b) => a.gap - b.gap)
    .slice(0, 3);

  return {
    topPack: scoredPacks[0] || null,
    runnerUpPacks: scoredPacks.slice(1, 3),
    quickQuests,
    closePatrons,
  };
}
