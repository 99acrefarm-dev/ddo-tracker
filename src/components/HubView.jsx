import React, { useMemo } from 'react';
import {
  Compass,
  Sparkles,
  Shield,
  Layers,
  Award,
  ArrowRight,
  AlertCircle,
  CheckSquare,
  Square,
  Zap,
  Target,
  Upload,
  RefreshCw,
  FolderSync,
} from 'lucide-react';
import { EQUIPMENT_SLOTS } from '../data/appData.js';
import { getFavorRecommendations } from '../utils/recommendations.js';
import { getGearUpgradeSuggestions, detectBuildProfile } from '../utils/troveParser.js';
import { supportsDirectoryPicker } from '../utils/troveFolderSync.js';
import LiveLfmWidget from './LiveLfmWidget.jsx';

const DEFAULT_ROADMAP = [
  {
    id: 'trove-import',
    title: 'Import Dungeon Helper Trove JSON inventory',
    desc: 'Load local JSON from %AppData%\\Dungeon Helper\\plugins\\Trove\\ to inspect real bank, cache & equipped items.',
    status: 'ready',
  },
  {
    id: 'gear-alerts',
    title: 'Automatic `!` upgrade badges on Gear Loadout',
    desc: 'Flags empty / To-Farm slots and higher-value Trove items matching your build stats.',
    status: 'ready',
  },
  {
    id: 'dh5-bridge',
    title: 'Dungeon Helper 5 live plugin bridge (WebSocket)',
    desc: 'Auto-sync quest completions & favor directly from the live DDO client while you play.',
    status: 'planned',
  },
  {
    id: 'ddoaudit-live',
    title: 'Live DDO Audit server status & LFM widget',
    desc: 'Show live server population, active LFMs for your level range, and group-finder pings.',
    status: 'planned',
  },
  {
    id: 'favor-diff',
    title: 'In-game Patron Favor diff checker',
    desc: 'Enter your in-game P-menu patron totals to instantly pinpoint any unchecked quests.',
    status: 'planned',
  },
];

export default function HubView({
  character,
  build,
  quests,
  progress,
  totalFavor,
  favorGoal,
  completedQuests,
  activeGearSet,
  troveData,
  troveFolderConnected,
  troveSyncing,
  onSyncTroveFolder,
  onImportTrove,
  onJumpToFavorPack,
  onJumpToFavorPatron,
  onJumpToTab,
  roadmapDone,
  onToggleRoadmap,
}) {
  const recs = useMemo(
    () => getFavorRecommendations(quests, progress, character.level),
    [quests, progress, character.level]
  );

  // Derive top 3 stat priorities from build stats
  const statPriorities = useMemo(() => {
    const stats = build.stats || {};
    return Object.entries(stats)
      .sort((a, b) => (b[1] || 0) - (a[1] || 0))
      .slice(0, 3)
      .map(([k]) => k);
  }, [build.stats]);

  const buildProfile = useMemo(
    () => detectBuildProfile(build, character),
    [build, character]
  );

  const troveSuggestions = useMemo(
    () => getGearUpgradeSuggestions(troveData, activeGearSet, character.level, build, character),
    [troveData, activeGearSet, character.level, build, character]
  );

  const profileLabel = {
    'ranged-bow': 'Ranged Bow',
    'ranged-xbow': 'Ranged Xbow',
    caster: 'Spellcaster',
    melee: 'Melee',
  }[buildProfile.style];

  const statKeys = ['STR', 'DEX', 'CON', 'INT', 'WIS', 'CHA'];
  const favorPct = Math.min(100, Math.round((totalFavor / favorGoal) * 100));

  return (
    <div className="space-y-5">
      {/* Row 1: Dynamic Recommended Next + Current Stats Snapshot */}
      <div className="grid gap-4 lg:grid-cols-12">
        {/* Recommended Next Questline / Pack */}
        <section className="rounded-2xl border border-amber-500/40 bg-gradient-to-br from-slate-900 via-slate-900/95 to-amber-950/25 p-5 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/20 text-amber-400">
                <Target className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-amber-200">Recommended Next</h2>
                <p className="text-[11px] text-slate-400">
                  Dynamically picked for Level {character.level} • {totalFavor.toLocaleString()} / {favorGoal.toLocaleString()} Favor ({favorPct}%)
                </p>
              </div>
            </div>
            <button
              onClick={() => onJumpToTab('favor')}
              className="inline-flex items-center gap-1 rounded-lg border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-xs font-semibold text-amber-300 hover:bg-amber-500/20"
            >
              Full Favor Tracker <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {recs.topPack ? (
            <div className="mt-4 rounded-xl border border-slate-800/90 bg-slate-950/60 p-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <span className="inline-flex items-center gap-1 rounded bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-300">
                    <Zap className="h-3 w-3" /> Best Area Right Now (Heroic-Only First)
                  </span>
                  <h3 className="mt-1.5 text-lg font-bold text-slate-100">
                    {recs.topPack.hub}
                  </h3>
                  {recs.topQuest && (
                    <p className="mt-0.5 text-xs font-medium text-amber-200">
                      Start with: <strong className="text-slate-100">{recs.topQuest.name}</strong>{' '}
                      <span className="font-mono text-amber-300">
                        (L{recs.topQuest.targetLvl} • +{recs.topQuest.remainingFavor} favor)
                      </span>
                      {recs.topQuest.heroicOnly && (
                        <span className="ml-1.5 rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-300">
                          Heroic-Only
                        </span>
                      )}
                    </p>
                  )}
                  <p className="mt-1 text-[11px] text-slate-400">
                    {recs.topPack.reason} • Primary Patron: <span className="text-slate-300">{recs.topPack.patron}</span>
                  </p>
                </div>
                <div className="shrink-0 text-left sm:text-right">
                  <div className="font-mono text-lg font-bold text-emerald-400">
                    +{recs.topPack.remainingFavor}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    {recs.topPack.remainingQuests.length} on-lvl left
                  </div>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 pt-3">
                <div className="flex flex-wrap gap-1.5">
                  {recs.nearbyQuests.slice(0, 3).map((q) => (
                    <span
                      key={q.id}
                      className="rounded-md border border-slate-800 bg-slate-900 px-2 py-0.5 text-[11px] text-slate-300"
                    >
                      {q.name} <span className="font-mono text-amber-300">({q.maxFavor})</span>
                    </span>
                  ))}
                  {recs.remainingQuests?.length > 4 && (
                    <span className="px-1.5 py-0.5 text-[11px] text-slate-500">
                      +{recs.topPack.remainingQuests.length - 4} more nearby
                    </span>
                  )}
                </div>
                <button
                  onClick={() => onJumpToFavorPack(recs.topPack.pack)}
                  className="inline-flex items-center gap-1 rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-bold text-slate-950 transition hover:bg-amber-400"
                >
                  Open Area Pack <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ) : (
            <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950/50 p-4 text-sm text-emerald-300">
              All non-raid quests completed!
            </div>
          )}

          {/* Nearby Quests in Same Area + Other High-Favor Runs */}
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-800/80 bg-slate-950/50 p-3">
              <div className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                <Compass className="h-3.5 w-3.5 text-sky-400" />
                {recs.nearbyQuests.length > 0 ? `Nearby in ${recs.topPack?.hub}` : 'Other High-Favor Runs (±2 Lvls)'}
              </div>
              <div className="space-y-1.5">
                {(recs.nearbyQuests.length > 0 ? recs.nearbyQuests : recs.quickQuests).map((q) => (
                  <button
                    key={q.id}
                    onClick={() => onJumpToFavorPack(q.pack)}
                    className="flex w-full items-center justify-between rounded-lg px-2 py-1 text-left text-xs transition hover:bg-slate-800/60"
                  >
                    <span className="truncate text-slate-200">
                      <span className="mr-1.5 font-mono text-[10px] text-slate-500">L{q.heroicLvl ?? q.epicLvl}</span>
                      {q.name}
                      {q.heroicOnly && <span className="ml-1 text-[9px] text-emerald-400">H-only</span>}
                    </span>
                    <span className="ml-2 shrink-0 font-mono text-[11px] font-semibold text-amber-300">
                      +{q.remainingFavor}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-slate-800/80 bg-slate-950/50 p-3">
              <div className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                <Award className="h-3.5 w-3.5 text-emerald-400" /> Closest Patron Rewards
              </div>
              <div className="space-y-1.5">
                {recs.closePatrons.map((p) => (
                  <button
                    key={p.patron}
                    onClick={() => onJumpToFavorPatron(p.patron)}
                    className="flex w-full items-center justify-between rounded-lg px-2 py-1 text-left text-xs transition hover:bg-slate-800/60"
                  >
                    <div className="min-w-0 truncate">
                      <span className="font-medium text-slate-200">{p.patron}</span>
                      <span className="ml-1.5 text-[10px] text-slate-500">{p.nextTier.reward}</span>
                    </div>
                    <span className="ml-2 shrink-0 font-mono text-[11px] font-semibold text-emerald-300">
                      {p.gap} left
                    </span>
                  </button>
                ))}
                {recs.closePatrons.length === 0 && (
                  <p className="px-2 py-1 text-xs text-slate-500">Complete quests to track patron milestones.</p>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Current Build Stats Snapshot (Live overview, separate from Build Plan editor) */}
        <section className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/80 p-5 lg:col-span-5">
          <div>
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="inline-flex items-center gap-1 rounded bg-violet-500/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-violet-300">
                  <Sparkles className="h-3 w-3" /> Character Stats
                </span>
                <h2 className="mt-1.5 text-xl font-bold text-slate-100">{character.name}</h2>
                <p className="text-xs text-slate-400">
                  Life #{character.life} • Lvl {character.level} • {character.race} • {character.classSplit}
                </p>
              </div>
              <button
                onClick={() => onJumpToTab('build')}
                className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs font-medium text-violet-300 hover:border-violet-500/50"
              >
                Edit Plan
              </button>
            </div>

            {/* Ability Scores */}
            <div className="mt-4 grid grid-cols-3 gap-2">
              {statKeys.map((k) => {
                const base = (build.stats || {})[k] ?? 10;
                const tome = (build.tomes || {})[k] ?? 0;
                const isTop = statPriorities[0] === k;
                return (
                  <div
                    key={k}
                    className={`rounded-xl border px-3 py-2 text-center ${isTop
                      ? 'border-violet-500/40 bg-violet-500/10'
                      : 'border-slate-800 bg-slate-950/60'
                      }`}
                  >
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      {k}
                    </div>
                    <div className="font-mono text-lg font-bold text-slate-100">{base + tome}</div>
                    <div className="font-mono text-[10px] text-slate-500">
                      {base} <span className="text-emerald-400">+{tome}</span>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
              <div className="rounded-lg border border-slate-800 bg-slate-950/50 py-1.5">
                <div className="text-[10px] text-slate-500">Alignment</div>
                <div className="font-semibold text-slate-200">{build.alignment || '—'}</div>
              </div>
              <div className="rounded-lg border border-slate-800 bg-slate-950/50 py-1.5">
                <div className="text-[10px] text-slate-500">Reaper Pts</div>
                <div className="font-mono font-semibold text-amber-300">{build.reaperPoints ?? 0}</div>
              </div>
              <div className="rounded-lg border border-slate-800 bg-slate-950/50 py-1.5">
                <div className="text-[10px] text-slate-500">Quests Done</div>
                <div className="font-mono font-semibold text-emerald-300">
                  {completedQuests}/{quests.length}
                </div>
              </div>
            </div>
          </div>

          <div className="mt-4 flex gap-2 border-t border-slate-800/80 pt-3">
            <button
              onClick={() => onJumpToTab('leveling')}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-700 bg-slate-950 py-2 text-xs font-semibold text-sky-300 hover:border-sky-500/40"
            >
              <Layers className="h-3.5 w-3.5" /> Leveling
            </button>
            <button
              onClick={() => onJumpToTab('build')}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-700 bg-slate-950 py-2 text-xs font-semibold text-violet-300 hover:border-violet-500/40"
            >
              <Sparkles className="h-3.5 w-3.5" /> Build Plan
            </button>
          </div>
        </section>
      </div>

      {/* Row 1.5: Live Cormyr LFMs */}
      <LiveLfmWidget
        server={troveData?.server || 'Cormyr'}
        characterLevel={character.level}
        quests={quests}
        progress={progress}
        onJumpToFavorPack={onJumpToFavorPack}
      />

      {/* Row 2: Current Gear Loadout with `!` Upgrade Overlays + Live DDO Roadmap */}
      <div className="grid gap-4 lg:grid-cols-12">
        {/* Gear Loadout Grid */}
        <section className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 lg:col-span-7">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="flex items-center gap-2 text-sm font-bold text-slate-100">
                <Shield className="h-4 w-4 text-emerald-400" />
                Current Gear Loadout ({activeGearSet?.mlLabel || activeGearSet?.label || 'Active Tier'})
                <span className="rounded bg-violet-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-violet-300">
                  {profileLabel}
                </span>
              </h2>
              <p className="text-[11px] text-slate-400">
                {troveData
                  ? `Trove loaded: ${troveData.items.length} items${troveData.characterName ? ` (${troveData.characterName})` : ''} • "!" flags potential upgrades`
                  : 'Connect a Dungeon Helper Trove JSON to highlight upgrades across your bank & TR cache'}
              </p>
            </div>
            <div className="flex items-center gap-2">
              {supportsDirectoryPicker() ? (
                <button
                  onClick={() => onSyncTroveFolder(false)}
                  disabled={troveSyncing}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold transition disabled:opacity-60 ${troveFolderConnected
                    ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25'
                    : 'border-sky-500/40 bg-sky-500/10 text-sky-300 hover:bg-sky-500/20'
                    }`}
                  title={
                    troveFolderConnected
                      ? 'One-click re-sync all JSON files from your saved Trove folder'
                      : 'Select your Trove folder once to enable one-click syncing'
                  }
                >
                  {troveFolderConnected ? (
                    <RefreshCw className={`h-3.5 w-3.5 ${troveSyncing ? 'animate-spin' : ''}`} />
                  ) : (
                    <FolderSync className="h-3.5 w-3.5" />
                  )}
                  {troveSyncing
                    ? 'Syncing...'
                    : troveFolderConnected
                      ? 'Sync Trove'
                      : 'Connect Trove Folder'}
                </button>
              ) : (
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-sky-500/40 bg-sky-500/10 px-2.5 py-1 text-xs font-semibold text-sky-300 hover:bg-sky-500/20">
                  <Upload className="h-3.5 w-3.5" />
                  {troveData ? 'Reload Trove' : 'Load Trove JSONs'}
                  <input
                    type="file"
                    accept=".json,application/json"
                    multiple
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files?.length) onImportTrove(e.target.files);
                      e.target.value = '';
                    }}
                  />
                </label>
              )}
              <button
                onClick={() => onJumpToTab('gear')}
                className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs font-medium text-emerald-300 hover:border-emerald-500/40"
              >
                Manage Gear
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
            {EQUIPMENT_SLOTS.map((slot) => {
              const slotKey = typeof slot === 'string' ? slot : slot.key || slot.label;
              const planned = activeGearSet?.slots?.[slotKey];
              const troveEq = troveData?.equipped?.[slotKey];
              const suggestion = troveSuggestions[slotKey];
              const displayItem = troveEq?.name || (typeof planned === 'string' ? planned : planned?.item) || '';
              const status = troveEq ? 'equipped' : planned?.status || 'empty';
              const showAlert = Boolean(suggestion) || status === 'farm';

              return (
                <button
                  key={slotKey}
                  onClick={() => onJumpToTab('gear')}
                  title={
                    suggestion
                      ? `Suggested upgrade: ${suggestion.item.name} (${suggestion.reason})`
                      : status === 'farm'
                        ? 'Marked To Farm in active tier'
                        : displayItem || 'Empty slot'
                  }
                  className={`relative rounded-xl border p-2.5 text-left transition ${suggestion
                    ? 'border-amber-500/60 bg-amber-500/10 hover:border-amber-400'
                    : status === 'equipped'
                      ? 'border-emerald-500/35 bg-emerald-950/20 hover:border-emerald-400/60'
                      : status === 'cache'
                        ? 'border-sky-500/30 bg-sky-950/15 hover:border-sky-400/60'
                        : 'border-slate-800 bg-slate-950/60 hover:border-slate-600'
                    }`}
                >
                  {showAlert && (
                    <span
                      className={`absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-black shadow-lg ${suggestion
                        ? 'bg-amber-400 text-slate-950'
                        : 'bg-rose-500/90 text-white'
                        }`}
                    >
                      !
                    </span>
                  )}
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    {slotKey}
                  </div>
                  <div className="mt-0.5 truncate text-xs font-medium text-slate-100">
                    {displayItem || <span className="text-slate-600">— Empty —</span>}
                  </div>
                  {suggestion && (
                    <div className="mt-0.5 truncate text-[10px] text-amber-300">
                      ↑ {suggestion.item.name}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </section>

        {/* Live DDO Integration To-Do / Roadmap */}
        <section className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 lg:col-span-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-sm font-bold text-slate-100">
              <AlertCircle className="h-4 w-4 text-sky-400" />
              Live DDO Integration To-Do
            </h2>
            <span className="rounded bg-slate-800 px-2 py-0.5 font-mono text-[10px] text-slate-400">
              Roadmap
            </span>
          </div>
          <div className="space-y-2">
            {DEFAULT_ROADMAP.map((item) => {
              const checked =
                item.id === 'trove-import'
                  ? Boolean(troveData) || Boolean(roadmapDone[item.id])
                  : Boolean(roadmapDone[item.id]);
              return (
                <button
                  key={item.id}
                  onClick={() => onToggleRoadmap(item.id)}
                  className={`flex w-full items-start gap-2.5 rounded-xl border p-2.5 text-left transition ${checked
                    ? 'border-emerald-500/30 bg-emerald-950/15 opacity-80'
                    : 'border-slate-800 bg-slate-950/50 hover:border-slate-700'
                    }`}
                >
                  {checked ? (
                    <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                  ) : (
                    <Square className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />
                  )}
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className={`text-xs font-semibold ${checked ? 'line-through text-slate-400' : 'text-slate-100'}`}>
                        {item.title}
                      </span>
                      <span
                        className={`rounded px-1.5 py-0.5 text-[9px] font-bold uppercase ${item.status === 'ready'
                          ? 'bg-emerald-500/15 text-emerald-300'
                          : 'bg-sky-500/15 text-sky-300'
                          }`}
                      >
                        {item.status}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-slate-400">{item.desc}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
