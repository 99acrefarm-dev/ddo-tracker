import React, { useMemo, useState } from 'react';
import {
  Search,
  ChevronDown,
  ChevronRight,
  ListOrdered,
  Table2,
  Award,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Filter,
  CheckCircle2,
  AlertCircle,
  ChevronsDownUp,
  ChevronsUpDown,
  FolderSync,
} from 'lucide-react';
import { FAVOR_MILESTONES } from '../data/appData.js';
import { PATRON_LIST } from '../data/questsData.js';
import { DIFFICULTY_OPTIONS, calcQuestFavor, aggregatePatronStats } from '../utils/favorMath.js';

const GROUP_MODES = [
  { key: 'phase', label: 'Level & 5k Phase' },
  { key: 'pack', label: 'Adventure Pack' },
  { key: 'patron', label: 'Patron' },
  { key: 'saga', label: 'Saga' },
  { key: 'hub', label: 'Location / Hub' },
];

const stripLeadingThe = (name) => String(name || '').replace(/^the\s+/i, '').trim();
const compareQuestNames = (a, b) =>
  stripLeadingThe(a).localeCompare(stripLeadingThe(b)) || String(a || '').localeCompare(String(b || ''));

export default function FavorView({
  quests,
  progress,
  onSetDifficulty,
  onBulkSetDifficulty,
  characterLevel,
  totalFavor,
  favorGoal,
  onSetFavorGoal,
  focusRequest,
  onClearFocusRequest,
  questBonusFolderConnected = false,
  questBonusSyncing = false,
  onSyncQuestBonus,
  onChangeQuestBonusFolder,
}) {
  const [subView, setSubView] = useState('guide'); // 'guide' | 'compendium' | 'patrons'
  const [groupBy, setGroupBy] = useState('phase');
  const [search, setSearch] = useState('');
  const [patronFilter, setPatronFilter] = useState('ALL');
  const [packFilter, setPackFilter] = useState('ALL');
  const [hubFilter, setHubFilter] = useState('ALL');
  const [tierFilter, setTierFilter] = useState('ALL'); // ALL | heroic_only | has_epic | epic_only
  const [completionFilter, setCompletionFilter] = useState('ALL'); // ALL | incomplete | not_elite | done
  const [groupSizeFilter, setGroupSizeFilter] = useState('ALL'); // ALL | Solo | Party | Raid
  const [nearLevelOnly, setNearLevelOnly] = useState(false);
  const [expandedGroups, setExpandedGroups] = useState(() => new Set(['1. Early Heroic (Lvl 1–5)', '2. Mid Heroic (Lvl 6–11)']));

  // Compendium sort state (default: level asc, then name asc — matches DDO)
  const [sortCol, setSortCol] = useState('heroicLvl');
  const [sortDir, setSortDir] = useState('asc');

  // Patron table sort state
  const [patronSortCol, setPatronSortCol] = useState('earned');
  const [patronSortDir, setPatronSortDir] = useState('desc');

  // Apply deep-link filter requested from Hub "Recommended Next"
  React.useEffect(() => {
    if (!focusRequest) return;
    setSearch('');
    setCompletionFilter('ALL');
    setGroupSizeFilter('ALL');
    setNearLevelOnly(false);
    if (focusRequest.pack) {
      setPatronFilter('ALL');
      setPackFilter(focusRequest.pack);
      setSubView('compendium');
    } else if (focusRequest.patron) {
      setPackFilter('ALL');
      setPatronFilter(focusRequest.patron);
      setSubView('compendium');
    }
    if (onClearFocusRequest) onClearFocusRequest();
  }, [focusRequest, onClearFocusRequest]);

  const packList = useMemo(() => {
    const s = new Set(quests.map((q) => q.pack));
    return [...s].sort((a, b) => a.localeCompare(b));
  }, [quests]);

  const hubList = useMemo(() => {
    const s = new Set(quests.map((q) => q.hub).filter(Boolean));
    return [...s].sort((a, b) => a.localeCompare(b));
  }, [quests]);

  const patronStats = useMemo(
    () => aggregatePatronStats(quests, progress),
    [quests, progress]
  );

  // Filtered quests shared between Guide and Compendium
  const filteredQuests = useMemo(() => {
    const qLower = search.trim().toLowerCase();
    return quests.filter((q) => {
      if (qLower) {
        const hay = `${q.name} ${q.patron} ${q.pack} ${q.hub} ${q.saga}`.toLowerCase();
        if (!hay.includes(qLower)) return false;
      }
      if (patronFilter !== 'ALL' && q.patron !== patronFilter) return false;
      if (packFilter !== 'ALL' && q.pack !== packFilter) return false;
      if (hubFilter !== 'ALL' && q.hub !== hubFilter) return false;
      if (tierFilter === 'heroic_only' && q.epicLvl !== null) return false;
      if (tierFilter === 'has_epic' && q.epicLvl === null) return false;
      if (tierFilter === 'epic_only' && q.heroicLvl !== null) return false;
      if (groupSizeFilter !== 'ALL' && q.groupSize !== groupSizeFilter) return false;

      const diff = progress[q.id] || 'none';
      const isDone = diff !== 'none';
      const isMax = diff === 'elite' || (q.soloOnly && isDone);
      if (completionFilter === 'incomplete' && isDone) return false;
      if (completionFilter === 'not_elite' && isMax) return false;
      if (completionFilter === 'done' && !isDone) return false;

      if (nearLevelOnly) {
        const hMatch = q.heroicLvl !== null && Math.abs(q.heroicLvl - characterLevel) <= 2;
        const eMatch = q.epicLvl !== null && Math.abs(q.epicLvl - characterLevel) <= 2;
        if (!hMatch && !eMatch) return false;
      }
      return true;
    });
  }, [quests, search, patronFilter, packFilter, hubFilter, tierFilter, groupSizeFilter, completionFilter, nearLevelOnly, progress, characterLevel]);

  // Sorted quests for Compendium Table
  const sortedCompendium = useMemo(() => {
    const dir = sortDir === 'asc' ? 1 : -1;
    return [...filteredQuests].sort((a, b) => {
      let cmp = 0;
      switch (sortCol) {
        case 'name':
          cmp = compareQuestNames(a.name, b.name);
          break;
        case 'heroicLvl': {
          const av = a.heroicLvl ?? 999;
          const bv = b.heroicLvl ?? 999;
          cmp = av - bv;
          break;
        }
        case 'epicLvl': {
          const av = a.epicLvl ?? 999;
          const bv = b.epicLvl ?? 999;
          cmp = av - bv;
          break;
        }
        case 'patron':
          cmp = a.patron.localeCompare(b.patron);
          break;
        case 'pack':
          cmp = a.pack.localeCompare(b.pack);
          break;
        case 'baseFavor':
          cmp = a.baseFavor - b.baseFavor;
          break;
        case 'earned':
          cmp = calcQuestFavor(a, progress[a.id]) - calcQuestFavor(b, progress[b.id]);
          break;
        case 'maxFavor':
          cmp = a.maxFavor - b.maxFavor;
          break;
        default:
          cmp = a.level - b.level;
      }
      if (cmp !== 0) return cmp * dir;
      return compareQuestNames(a.name, b.name);
    });
  }, [filteredQuests, sortCol, sortDir, progress]);

  // Grouped quests for Guided Order view
  const groupedQuests = useMemo(() => {
    const groups = new Map();
    for (const q of filteredQuests) {
      let key = '';
      if (groupBy === 'phase') key = q.phase;
      else if (groupBy === 'pack') key = q.pack;
      else if (groupBy === 'patron') key = q.patron;
      else if (groupBy === 'saga') key = q.saga || 'No Saga';
      else key = q.hub;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(q);
    }
    const entries = [...groups.entries()].map(([key, items]) => {
      items.sort((a, b) => a.level - b.level || compareQuestNames(a.name, b.name));
      const earned = items.reduce((s, q) => s + calcQuestFavor(q, progress[q.id]), 0);
      const max = items.reduce((s, q) => s + q.maxFavor, 0);
      const done = items.filter((q) => (progress[q.id] || 'none') !== 'none').length;
      return { key, items, earned, max, done, total: items.length };
    });
    entries.sort((a, b) => a.key.localeCompare(b.key));
    return entries;
  }, [filteredQuests, groupBy, progress]);

  const sortedPatrons = useMemo(() => {
    const dir = patronSortDir === 'asc' ? 1 : -1;
    return [...patronStats].sort((a, b) => {
      let cmp = 0;
      if (patronSortCol === 'patron') cmp = a.patron.localeCompare(b.patron);
      else if (patronSortCol === 'earned') cmp = a.earned - b.earned;
      else if (patronSortCol === 'max') cmp = a.max - b.max;
      else if (patronSortCol === 'pct') cmp = a.pct - b.pct;
      if (cmp !== 0) return cmp * dir;
      return a.patron.localeCompare(b.patron);
    });
  }, [patronStats, patronSortCol, patronSortDir]);

  const toggleSort = (col) => {
    if (sortCol === col) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortCol(col);
      setSortDir(col === 'earned' || col === 'maxFavor' || col === 'baseFavor' ? 'desc' : 'asc');
    }
  };

  const togglePatronSort = (col) => {
    if (patronSortCol === col) {
      setPatronSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setPatronSortCol(col);
      setPatronSortDir(col === 'patron' ? 'asc' : 'desc');
    }
  };

  const toggleGroup = (key) => {
    setExpandedGroups((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const jumpToPatron = (patron) => {
    setPatronFilter(patron);
    setSubView('compendium');
  };

  const expandAll = () => setExpandedGroups(new Set(groupedQuests.map((g) => g.key)));
  const collapseAll = () => setExpandedGroups(new Set());

  const resetFilters = () => {
    setSearch('');
    setPatronFilter('ALL');
    setPackFilter('ALL');
    setHubFilter('ALL');
    setTierFilter('ALL');
    setCompletionFilter('ALL');
    setGroupSizeFilter('ALL');
    setNearLevelOnly(false);
  };

  const hasActiveFilters =
    search || patronFilter !== 'ALL' || packFilter !== 'ALL' || hubFilter !== 'ALL' || tierFilter !== 'ALL' || completionFilter !== 'ALL' || groupSizeFilter !== 'ALL' || nearLevelOnly;

  return (
    <div className="space-y-4">
      {/* Milestones Strip */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Award className="h-4 w-4 text-amber-400" />
            <h2 className="text-sm font-semibold text-slate-100">Favor Milestones</h2>
            <span className="rounded-md bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-300">
              Verified DDO Dataset • {quests.length} quests • {PATRON_LIST.length} patrons
            </span>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span>Goal:</span>
            {[1750, 2500, 5000, 7500].map((g) => (
              <button
                key={g}
                onClick={() => onSetFavorGoal(g)}
                className={`rounded-md px-2 py-0.5 font-mono transition ${
                  favorGoal === g
                    ? 'bg-amber-500/20 font-semibold text-amber-300 ring-1 ring-amber-500/40'
                    : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                {g.toLocaleString()}
              </button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
          {FAVOR_MILESTONES.map((m) => {
            const milestoneFavor = m.target ?? m.favor ?? 0;
            const reached = totalFavor >= milestoneFavor;
            const remaining = Math.max(0, milestoneFavor - totalFavor);
            return (
              <div
                key={milestoneFavor}
                className={`rounded-xl border px-3 py-2 transition ${
                  reached
                    ? 'border-emerald-500/40 bg-emerald-500/10'
                    : 'border-slate-800 bg-slate-950/60'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className={`font-mono text-sm font-bold ${reached ? 'text-emerald-300' : 'text-amber-300'}`}>
                    {milestoneFavor.toLocaleString()}
                  </span>
                  {reached ? (
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                  ) : (
                    <span className="font-mono text-[10px] text-slate-500">-{remaining.toLocaleString()}</span>
                  )}
                </div>
                <p className="mt-0.5 truncate text-[11px] text-slate-400">{m.label}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Sub-view Switcher: Guided 5k Order | DDO Compendium Table | Patrons Table */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="inline-flex rounded-xl border border-slate-800 bg-slate-900/90 p-1">
          <SubTabButton
            active={subView === 'guide'}
            onClick={() => setSubView('guide')}
            icon={ListOrdered}
            label="Guided 5k Order"
          />
          <SubTabButton
            active={subView === 'compendium'}
            onClick={() => setSubView('compendium')}
            icon={Table2}
            label="DDO Compendium"
          />
          <SubTabButton
            active={subView === 'patrons'}
            onClick={() => setSubView('patrons')}
            icon={Award}
            label="Patrons (21)"
          />
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-400">
          {onSyncQuestBonus && (
            <div className="inline-flex items-center gap-1">
              <button
                onClick={onSyncQuestBonus}
                disabled={questBonusSyncing}
                className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-1 text-[11px] font-semibold text-emerald-200 transition hover:bg-emerald-500/25 disabled:opacity-50"
                title="Auto-update completed quests from QuestBonus plugin's quest-reports.jsonl"
              >
                <FolderSync className="h-3.5 w-3.5" />
                {questBonusSyncing ? 'Syncing…' : questBonusFolderConnected ? 'Sync QuestBonus' : 'Connect QuestBonus'}
              </button>
              {questBonusFolderConnected && onChangeQuestBonusFolder && (
                <button
                  onClick={onChangeQuestBonusFolder}
                  disabled={questBonusSyncing}
                  className="rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-[11px] font-medium text-slate-400 transition hover:bg-slate-800 hover:text-slate-200"
                  title="Pick a different QuestBonus folder"
                >
                  Change
                </button>
              )}
            </div>
          )}
          <span className="font-mono">
            Showing <strong className="text-slate-100">{filteredQuests.length}</strong> of {quests.length} quests
          </span>
          {hasActiveFilters && (
            <button
              onClick={resetFilters}
              className="rounded-md border border-slate-700 bg-slate-800 px-2 py-1 text-[11px] font-medium text-amber-300 hover:bg-slate-700"
            >
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* Shared Filter Bar (shown in Guide & Compendium) */}
      {subView !== 'patrons' && (
        <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-slate-800 bg-slate-900/70 p-3">
          <div className="relative min-w-[220px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search quest, patron, pack, or location..."
              className="w-full rounded-lg border border-slate-700/80 bg-slate-950 py-1.5 pl-9 pr-3 text-sm text-slate-100 placeholder-slate-500 outline-none focus:border-amber-500/60"
            />
          </div>

          <select
            value={patronFilter}
            onChange={(e) => setPatronFilter(e.target.value)}
            className="rounded-lg border border-slate-700/80 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-200 outline-none focus:border-amber-500/60"
          >
            <option value="ALL">All Patrons (21)</option>
            {PATRON_LIST.map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>

          <select
            value={packFilter}
            onChange={(e) => setPackFilter(e.target.value)}
            className="max-w-[200px] rounded-lg border border-slate-700/80 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-200 outline-none focus:border-amber-500/60"
          >
            <option value="ALL">All Packs / Expansions ({packList.length})</option>
            {packList.map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>

          <select
            value={hubFilter}
            onChange={(e) => setHubFilter(e.target.value)}
            className="max-w-[200px] rounded-lg border border-slate-700/80 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-200 outline-none focus:border-amber-500/60"
          >
            <option value="ALL">All Areas / Hubs ({hubList.length})</option>
            {hubList.map((h) => (
              <option key={h} value={h}>{h}</option>
            ))}
          </select>

          <select
            value={tierFilter}
            onChange={(e) => setTierFilter(e.target.value)}
            className="rounded-lg border border-slate-700/80 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-200 outline-none focus:border-amber-500/60"
          >
            <option value="ALL">All Tiers</option>
            <option value="heroic_only">No Epic Available (Heroic Only)</option>
            <option value="has_epic">Has Epic / Legendary</option>
            <option value="epic_only">Epic / Legendary Only</option>
          </select>

          <select
            value={groupSizeFilter}
            onChange={(e) => setGroupSizeFilter(e.target.value)}
            className="rounded-lg border border-slate-700/80 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-200 outline-none focus:border-amber-500/60"
          >
            <option value="ALL">All Types</option>
            <option value="Solo">Solo Only</option>
            <option value="Party">Party Quests</option>
            <option value="Raid">Raids</option>
          </select>

          <select
            value={completionFilter}
            onChange={(e) => setCompletionFilter(e.target.value)}
            className="rounded-lg border border-slate-700/80 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-200 outline-none focus:border-amber-500/60"
          >
            <option value="ALL">All Status</option>
            <option value="incomplete">Unrun Only</option>
            <option value="not_elite">Needs Elite/Max</option>
            <option value="done">Completed Only</option>
          </select>

          <button
            onClick={() => setNearLevelOnly((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
              nearLevelOnly
                ? 'border-amber-500/60 bg-amber-500/15 text-amber-300'
                : 'border-slate-700/80 bg-slate-950 text-slate-300 hover:border-slate-600'
            }`}
          >
            <Filter className="h-3.5 w-3.5" />
            Near Lvl {characterLevel} (±2)
          </button>

          {subView === 'guide' && (
            <>
              <select
                value={groupBy}
                onChange={(e) => setGroupBy(e.target.value)}
                className="rounded-lg border border-amber-500/40 bg-slate-950 px-2.5 py-1.5 text-xs font-medium text-amber-200 outline-none"
              >
                {GROUP_MODES.map((m) => (
                  <option key={m.key} value={m.key}>Group: {m.label}</option>
                ))}
              </select>
              <button
                onClick={expandAll}
                className="rounded-lg border border-slate-700/80 bg-slate-950 p-1.5 text-slate-400 hover:text-slate-100"
                title="Expand all groups"
              >
                <ChevronsUpDown className="h-4 w-4" />
              </button>
              <button
                onClick={collapseAll}
                className="rounded-lg border border-slate-700/80 bg-slate-950 p-1.5 text-slate-400 hover:text-slate-100"
                title="Collapse all groups"
              >
                <ChevronsDownUp className="h-4 w-4" />
              </button>
            </>
          )}
        </div>
      )}

      {/* VIEW 1: GUIDED 5K ORDER */}
      {subView === 'guide' && (
        <div className="space-y-3">
          {groupedQuests.length === 0 ? (
            <EmptyState onReset={resetFilters} />
          ) : (
            groupedQuests.map((group) => {
              const isOpen = expandedGroups.has(group.key);
              const pct = group.max > 0 ? Math.round((group.earned / group.max) * 100) : 0;
              return (
                <section
                  key={group.key}
                  className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/75"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 hover:bg-slate-800/40">
                    <button
                      onClick={() => toggleGroup(group.key)}
                      className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                    >
                      {isOpen ? (
                        <ChevronDown className="h-4 w-4 shrink-0 text-amber-400" />
                      ) : (
                        <ChevronRight className="h-4 w-4 shrink-0 text-slate-500" />
                      )}
                      <div className="min-w-0">
                        <h3 className="truncate text-sm font-bold text-slate-100">
                          {group.key}
                        </h3>
                        <p className="text-[11px] text-slate-400">
                          {group.done} / {group.total} quests completed
                        </p>
                      </div>
                    </button>

                    <div className="flex items-center gap-3">
                      <div className="hidden w-32 sm:block">
                        <div className="mb-0.5 flex justify-between font-mono text-[11px]">
                          <span className="font-semibold text-amber-300">
                            {group.earned}/{group.max}
                          </span>
                          <span className="text-slate-500">{pct}%</span>
                        </div>
                        <div className="h-1.5 overflow-hidden rounded-full bg-slate-800">
                          <div
                            className="h-full rounded-full bg-amber-400 transition-all"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                      <button
                        onClick={() => onBulkSetDifficulty(group.items.map((q) => q.id), 'elite')}
                        className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-2.5 py-1 text-[11px] font-semibold text-amber-300 transition hover:bg-amber-500/20"
                      >
                        All Elite
                      </button>
                      <button
                        onClick={() => onBulkSetDifficulty(group.items.map((q) => q.id), 'none')}
                        className="rounded-lg border border-slate-700 bg-slate-800/80 px-2.5 py-1 text-[11px] font-medium text-slate-400 transition hover:text-slate-200"
                      >
                        Clear
                      </button>
                    </div>
                  </div>

                  {isOpen && (
                    <div className="divide-y divide-slate-800/70 border-t border-slate-800/80">
                      {group.items.map((q) => {
                        const diff = progress[q.id] || 'none';
                        const earned = calcQuestFavor(q, diff);
                        return (
                          <div
                            key={q.id}
                            className={`flex flex-col gap-2 px-4 py-2.5 transition sm:flex-row sm:items-center sm:justify-between ${
                              diff === 'elite' || (q.soloOnly && diff !== 'none')
                                ? 'bg-emerald-950/15'
                                : 'hover:bg-slate-800/30'
                            }`}
                          >
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-medium text-sm text-slate-100">
                                  {q.name}
                                </span>
                                {q.isRaid && (
                                  <span className="rounded bg-rose-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-rose-300">
                                    RAID
                                  </span>
                                )}
                                {q.soloOnly && (
                                  <span className="rounded bg-sky-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-sky-300">
                                    SOLO
                                  </span>
                                )}
                                {q.favorStatus === 'estimated' && (
                                  <span
                                    className="inline-flex items-center gap-0.5 rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-medium text-amber-300"
                                    title="Newest release quest — verify exact base favor in-game"
                                  >
                                    <AlertCircle className="h-2.5 w-2.5" /> est
                                  </span>
                                )}
                              </div>
                              <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-slate-400">
                                <span className="font-mono text-slate-300">
                                  {q.heroicLvl !== null ? `Lvl ${q.heroicLvl}` : 'No Heroic'}
                                </span>
                                {q.epicLvl !== null && (
                                  <span className="font-mono text-violet-300">
                                    Epic/Leg {q.epicLvl}
                                  </span>
                                )}
                                <span>•</span>
                                <span>{q.patron}</span>
                                <span>•</span>
                                <span className="text-slate-500">{q.pack}</span>
                                {q.durationMin ? (
                                  <>
                                    <span>•</span>
                                    <span className="text-slate-500">~{q.durationMin}m</span>
                                  </>
                                ) : null}
                              </div>
                            </div>

                            <div className="flex items-center gap-3">
                              <DifficultyButtons
                                quest={q}
                                value={diff}
                                onChange={(d) => onSetDifficulty(q.id, d)}
                              />
                              <span
                                className={`w-14 text-right font-mono text-xs font-semibold ${
                                  earned === q.maxFavor
                                    ? 'text-emerald-400'
                                    : earned > 0
                                    ? 'text-amber-300'
                                    : 'text-slate-500'
                                }`}
                              >
                                {earned}/{q.maxFavor}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </section>
              );
            })
          )}
        </div>
      )}

      {/* VIEW 2: DDO ADVENTURE COMPENDIUM TABLE */}
      {subView === 'compendium' && (
        <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/75">
          <div className="overflow-x-auto scrollbar-thin">
            <table className="w-full min-w-[920px] text-left text-sm">
              <thead className="border-b border-slate-800 bg-slate-950/90 text-[11px] uppercase tracking-wider text-slate-400">
                <tr>
                  <SortHeader label="Quest Name" col="name" sortCol={sortCol} sortDir={sortDir} onSort={toggleSort} />
                  <SortHeader label="Heroic" col="heroicLvl" sortCol={sortCol} sortDir={sortDir} onSort={toggleSort} className="w-20 text-center" />
                  <SortHeader label="Epic/Leg" col="epicLvl" sortCol={sortCol} sortDir={sortDir} onSort={toggleSort} className="w-20 text-center" />
                  <SortHeader label="Patron" col="patron" sortCol={sortCol} sortDir={sortDir} onSort={toggleSort} />
                  <SortHeader label="Adventure Pack" col="pack" sortCol={sortCol} sortDir={sortDir} onSort={toggleSort} />
                  <SortHeader label="Base" col="baseFavor" sortCol={sortCol} sortDir={sortDir} onSort={toggleSort} className="w-16 text-center" />
                  <th className="px-3 py-2.5 text-center font-semibold">Difficulty</th>
                  <SortHeader label="Favor" col="earned" sortCol={sortCol} sortDir={sortDir} onSort={toggleSort} className="w-24 text-right" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {sortedCompendium.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="p-8 text-center text-slate-400">
                      No quests match your current filters.
                    </td>
                  </tr>
                ) : (
                  sortedCompendium.map((q) => {
                    const diff = progress[q.id] || 'none';
                    const earned = calcQuestFavor(q, diff);
                    const isMax = earned === q.maxFavor;
                    return (
                      <tr
                        key={q.id}
                        className={`transition ${
                          isMax ? 'bg-emerald-950/15' : 'hover:bg-slate-800/35'
                        }`}
                      >
                        <td className="px-4 py-2">
                          <div className="flex items-center gap-1.5">
                            <span className="font-medium text-slate-100">{q.name}</span>
                            {q.isRaid && (
                              <span className="rounded bg-rose-500/15 px-1 py-0.5 text-[9px] font-bold text-rose-300">
                                RAID
                              </span>
                            )}
                            {q.soloOnly && (
                              <span className="rounded bg-sky-500/15 px-1 py-0.5 text-[9px] font-bold text-sky-300">
                                SOLO
                              </span>
                            )}
                            {q.favorStatus === 'estimated' && (
                              <span className="rounded bg-amber-500/15 px-1 py-0.5 text-[9px] font-medium text-amber-300" title="Estimated favor — verify in-game">
                                est
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-3 py-2 text-center font-mono text-xs text-slate-300">
                          {q.heroicLvl ?? '—'}
                        </td>
                        <td className="px-3 py-2 text-center font-mono text-xs text-violet-300">
                          {q.epicLvl ?? '—'}
                        </td>
                        <td className="px-3 py-2 text-xs text-slate-300">{q.patron}</td>
                        <td className="px-3 py-2 text-xs text-slate-400">
                          {q.isF2P ? (
                            <span className="text-emerald-400/90">Free-to-Play</span>
                          ) : (
                            q.pack
                          )}
                        </td>
                        <td className="px-3 py-2 text-center font-mono text-xs text-slate-400">
                          {q.baseFavor}
                        </td>
                        <td className="px-3 py-2">
                          <div className="flex justify-center">
                            <DifficultyButtons
                              quest={q}
                              value={diff}
                              onChange={(d) => onSetDifficulty(q.id, d)}
                            />
                          </div>
                        </td>
                        <td
                          className={`px-4 py-2 text-right font-mono text-xs font-semibold ${
                            isMax
                              ? 'text-emerald-400'
                              : earned > 0
                              ? 'text-amber-300'
                              : 'text-slate-500'
                          }`}
                        >
                          {earned} / {q.maxFavor}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* VIEW 3: PATRONS TABLE (mirrors DDO's Patrons tab) */}
      {subView === 'patrons' && (
        <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/75">
          <div className="overflow-x-auto scrollbar-thin">
            <table className="w-full min-w-[780px] text-left text-sm">
              <thead className="border-b border-slate-800 bg-slate-950/90 text-[11px] uppercase tracking-wider text-slate-400">
                <tr>
                  <SortHeader label="Patron" col="patron" sortCol={patronSortCol} sortDir={patronSortDir} onSort={togglePatronSort} />
                  <th className="px-3 py-2.5 text-center font-semibold">Quests</th>
                  <SortHeader label="Favor" col="earned" sortCol={patronSortCol} sortDir={patronSortDir} onSort={togglePatronSort} className="w-32 text-right" />
                  <SortHeader label="Progress" col="pct" sortCol={patronSortCol} sortDir={patronSortDir} onSort={togglePatronSort} className="w-40" />
                  <th className="px-4 py-2.5 font-semibold">Next Patron Reward</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {sortedPatrons.map((p) => (
                  <tr
                    key={p.patron}
                    onClick={() => jumpToPatron(p.patron)}
                    className="cursor-pointer transition hover:bg-slate-800/40"
                    title={`Click to view all ${p.patron} quests in Compendium`}
                  >
                    <td className="px-4 py-3 font-semibold text-slate-100">{p.patron}</td>
                    <td className="px-3 py-3 text-center font-mono text-xs text-slate-400">
                      {p.completed} / {p.total}
                    </td>
                    <td className="px-3 py-3 text-right font-mono text-xs">
                      <span className={p.earned > 0 ? 'font-bold text-amber-300' : 'text-slate-500'}>
                        {p.earned}
                      </span>
                      <span className="text-slate-600"> / {p.max}</span>
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-2">
                        <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-800">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-amber-500 to-emerald-400 transition-all"
                            style={{ width: `${p.pct}%` }}
                          />
                        </div>
                        <span className="w-9 text-right font-mono text-[11px] text-slate-400">
                          {p.pct}%
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs">
                      {p.nextTier ? (
                        <div>
                          <span className="font-mono font-semibold text-amber-300">
                            {p.nextTier.favor}
                          </span>
                          <span className="text-slate-500"> ({p.nextTier.favor - p.earned} left): </span>
                          <span className="text-slate-300">{p.nextTier.reward}</span>
                        </div>
                      ) : (
                        <span className="inline-flex items-center gap-1 font-medium text-emerald-400">
                          <CheckCircle2 className="h-3.5 w-3.5" /> All patron rewards unlocked
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

function SubTabButton({ active, onClick, icon: Icon, label }) {
  return (
    <button
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
        active
          ? 'bg-amber-500/20 text-amber-200 ring-1 ring-amber-500/40'
          : 'text-slate-400 hover:text-slate-200'
      }`}
    >
      <Icon className="h-3.5 w-3.5" />
      {label}
    </button>
  );
}

function SortHeader({ label, col, sortCol, sortDir, onSort, className = '' }) {
  const active = sortCol === col;
  return (
    <th className={`px-3 py-2.5 font-semibold ${className}`}>
      <button
        onClick={() => onSort(col)}
        className={`inline-flex items-center gap-1 transition hover:text-amber-200 ${
          active ? 'text-amber-300' : ''
        }`}
      >
        <span>{label}</span>
        {active ? (
          sortDir === 'asc' ? (
            <ArrowUp className="h-3 w-3" />
          ) : (
            <ArrowDown className="h-3 w-3" />
          )
        ) : (
          <ArrowUpDown className="h-3 w-3 opacity-40" />
        )}
      </button>
    </th>
  );
}

function DifficultyButtons({ quest, value, onChange }) {
  if (quest.soloOnly) {
    const done = value !== 'none';
    return (
      <div className="inline-flex overflow-hidden rounded-lg border border-slate-700/80 bg-slate-950">
        <button
          onClick={() => onChange('none')}
          className={`px-2 py-1 text-[11px] font-semibold transition ${
            !done ? 'bg-slate-700 text-slate-100' : 'text-slate-500 hover:text-slate-300'
          }`}
          title="Not completed"
        >
          —
        </button>
        <button
          onClick={() => onChange('normal')}
          className={`px-2.5 py-1 text-[11px] font-semibold transition ${
            done ? 'bg-sky-500/25 text-sky-200' : 'text-slate-400 hover:text-sky-300'
          }`}
          title={`Solo-only quest (${quest.baseFavor} favor)`}
        >
          Solo ({quest.baseFavor})
        </button>
      </div>
    );
  }

  return (
    <div className="inline-flex overflow-hidden rounded-lg border border-slate-700/80 bg-slate-950">
      {DIFFICULTY_OPTIONS.map((opt) => {
        const active = value === opt.key;
        const activeClass =
          opt.key === 'none'
            ? 'bg-slate-700 text-slate-200'
            : opt.key === 'casual'
            ? 'bg-sky-500/25 text-sky-200'
            : opt.key === 'normal'
            ? 'bg-indigo-500/25 text-indigo-200'
            : opt.key === 'hard'
            ? 'bg-amber-500/25 text-amber-200'
            : 'bg-emerald-500/25 text-emerald-200';
        return (
          <button
            key={opt.key}
            onClick={() => onChange(opt.key)}
            title={opt.title}
            className={`px-2 py-1 font-mono text-[11px] font-semibold transition ${
              active ? activeClass : 'text-slate-500 hover:bg-slate-800 hover:text-slate-200'
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

function EmptyState({ onReset }) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-900/40 p-10 text-center">
      <p className="text-sm text-slate-400">No quests match your current filters.</p>
      <button
        onClick={onReset}
        className="mt-3 rounded-lg bg-amber-500/20 px-4 py-1.5 text-xs font-semibold text-amber-300 hover:bg-amber-500/30"
      >
        Reset All Filters
      </button>
    </div>
  );
}
