import { calcQuestFavor, aggregatePatronStats } from './favorMath.js';

/**
 * Dynamically recommends the next best Area/Hub questline, nearby follow-up quests
 * in the same area (to minimize running around!), other high-favor on-level runs,
 * and closest Patron rewards.
 *
 * Priority rules:
 *  1. Within ±2 levels of characterLevel
 *  2. Non-Epic-available (Heroic-only) quests FIRST when in Heroic (< 20)
 *  3. Grouped by Area/Hub to minimize running around
 *  4. Partial-progress momentum (finish areas you've started)
 */
export function getFavorRecommendations(quests, progress, characterLevel) {
  const isHeroic = characterLevel < 20;

  const isQuestDone = (q) => {
    const diff = progress[q.id] || 'none';
    return diff === 'elite' || (q.soloOnly && diff !== 'none');
  };

  const questLevel = (q) =>
    !isHeroic && q.epicLvl !== null
      ? q.epicLvl
      : q.heroicLvl ?? q.epicLvl ?? 99;

  // 1. Group by Area / Hub so recommendations minimize running around
  const hubMap = new Map();
  for (const q of quests) {
    if (q.isRaid) continue;
    const hub = q.hub || q.pack || 'Stormreach';
    if (!hubMap.has(hub)) {
      hubMap.set(hub, {
        hub,
        packSet: new Set(),
        patronSet: new Set(),
        total: 0,
        completed: 0,
        remainingOnLevel: [],
        remainingAll: [],
        heroicOnlyOnLevel: 0,
        remainingFavorOnLevel: 0,
        remainingFavorAll: 0,
      });
    }
    const h = hubMap.get(hub);
    h.total += 1;
    h.packSet.add(q.pack);
    h.patronSet.add(q.patron);

    if (isQuestDone(q)) {
      h.completed += 1;
      continue;
    }

    const rem = q.maxFavor - calcQuestFavor(q, progress[q.id]);
    const lvl = questLevel(q);
    const onLevel = lvl >= characterLevel - 2 && lvl <= characterLevel + 2;
    const heroicOnly = q.epicLvl === null && q.heroicLvl !== null;

    h.remainingAll.push(q);
    h.remainingFavorAll += rem;

    if (onLevel) {
      h.remainingOnLevel.push({ ...q, remainingFavor: rem, heroicOnly, targetLvl: lvl });
      h.remainingFavorOnLevel += rem;
      if (heroicOnly) h.heroicOnlyOnLevel += 1;
    }
  }

  const scoredHubs = [];
  for (const h of hubMap.values()) {
    if (h.remainingOnLevel.length === 0) continue;

    // Sort quests inside the hub: Heroic-only first (if < 20), then closest level, then highest favor
    h.remainingOnLevel.sort((a, b) => {
      if (isHeroic && a.heroicOnly !== b.heroicOnly) {
        return a.heroicOnly ? -1 : 1;
      }
      const distA = Math.abs(a.targetLvl - characterLevel);
      const distB = Math.abs(b.targetLvl - characterLevel);
      if (distA !== distB) return distA - distB;
      return b.remainingFavor - a.remainingFavor;
    });

    const heroicOnlyRatio = h.heroicOnlyOnLevel / h.remainingOnLevel.length;
    let score = h.remainingOnLevel.length * 22;
    if (isHeroic) {
      score += h.heroicOnlyOnLevel * 45 + heroicOnlyRatio * 40;
    }
    if (h.completed > 0) score += 30; // momentum: finish areas you already started!
    score += Math.min(50, h.remainingFavorOnLevel * 0.45);

    const primaryPack = h.remainingOnLevel[0].pack;
    const reasonParts = [];
    if (isHeroic && h.heroicOnlyOnLevel > 0) {
      reasonParts.push(`${h.heroicOnlyOnLevel} Heroic-only (no Epic dupe)`);
    }
    reasonParts.push(`${h.remainingOnLevel.length} quests within ±2 lvls`);
    if (h.completed > 0) {
      reasonParts.push(`${h.completed}/${h.total} already done`);
    }

    scoredHubs.push({
      hub: h.hub,
      pack: primaryPack,
      packs: [...h.packSet],
      patron: h.remainingOnLevel[0].patron,
      total: h.total,
      completed: h.completed,
      remainingQuests: h.remainingOnLevel,
      remainingFavor: h.remainingFavorOnLevel,
      heroicOnlyOnLevel: h.heroicOnlyOnLevel,
      score,
      reason: reasonParts.join(' • '),
    });
  }

  scoredHubs.sort((a, b) => b.score - a.score);
  const topHub = scoredHubs[0] || null;
  const topQuest = topHub?.remainingQuests?.[0] || null;

  // 2. Nearby quests in the SAME area/hub (follow-ups so you don't run across town!)
  const nearbyQuests = topHub
    ? topHub.remainingQuests.slice(1, 5)
    : [];

  // 3. Other high-favor on-level runs in OTHER areas (quick alternatives)
  const otherOnLevel = quests
    .filter((q) => {
      if (q.isRaid || isQuestDone(q)) return false;
      if (topHub && q.hub === topHub.hub) return false;
      const lvl = questLevel(q);
      return lvl >= characterLevel - 2 && lvl <= characterLevel + 2;
    })
    .map((q) => {
      const rem = q.maxFavor - calcQuestFavor(q, progress[q.id]);
      const heroicOnly = q.epicLvl === null && q.heroicLvl !== null;
      const score = rem * 2.2 + (isHeroic && heroicOnly ? 25 : 0);
      return { ...q, remainingFavor: rem, heroicOnly, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 4);

  // 4. Closest Patron Rewards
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
    topPack: topHub,
    topQuest,
    nearbyQuests,
    quickQuests: otherOnLevel,
    closePatrons,
  };
}
