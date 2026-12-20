import React, { useMemo, useRef, useState } from 'react';
import { BookOpen, FolderSync, Search, Sparkles, Upload, ArrowUpDown } from 'lucide-react';

const VOLUME_OPTIONS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

function getKillsRemaining(entry) {
  const deeds = Array.isArray(entry.deeds) ? entry.deeds : [];
  const next = deeds
    .filter((d) => !d.completed && d.threshold > 0)
    .sort((a, b) => a.threshold - b.threshold)[0];
  return next ? Math.max(0, next.threshold - (entry.kills || 0)) : null;
}

function getCompletionPercent(entry) {
  const deeds = Array.isArray(entry.deeds) ? entry.deeds : [];
  if (deeds.length === 0) return 0;
  const done = deeds.filter((d) => d.completed).length;
  return Math.round((done / deeds.length) * 100);
}

function getUnclaimedCount(entry) {
  const deeds = Array.isArray(entry.deeds) ? entry.deeds : [];
  return deeds.filter((d) => d.completed && !d.rewardClaimed).length;
}

export default function MonsterManualView({
  manualData,
  folderConnected,
  syncing,
  onSyncFolder,
  onChangeFolder,
  onImportFiles,
}) {
  const fileRef = useRef(null);
  const [search, setSearch] = useState('');
  const [volume, setVolume] = useState(0);
  const [unclaimedOnly, setUnclaimedOnly] = useState(false);
  const [incompleteOnly, setIncompleteOnly] = useState(false);
  const [sortBy, setSortBy] = useState('name');
  const [sortDesc, setSortDesc] = useState(false);

  const activeSnapshot = useMemo(() => {
    if (!manualData) return null;
    return manualData.accountSnapshots?.[0] || manualData.characterSnapshots?.[0] || null;
  }, [manualData]);

  const entries = useMemo(() => activeSnapshot?.entries || [], [activeSnapshot]);
  const unclaimedRewards = useMemo(() => manualData?.unclaimedRewards || [], [manualData]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    const list = entries.filter((entry) => {
      if (volume !== 0 && entry.volume !== volume) return false;
      if (unclaimedOnly && getUnclaimedCount(entry) === 0) return false;
      if (incompleteOnly) {
        const deeds = Array.isArray(entry.deeds) ? entry.deeds : [];
        if (deeds.length > 0 && deeds.every((d) => d.completed)) return false;
      }
      if (!term) return true;
      const inDeeds = (entry.deeds || []).some((d) =>
        (d.rewardDescription || '').toLowerCase().includes(term)
      );
      return (
        (entry.name || '').toLowerCase().includes(term) ||
        (entry.category || '').toLowerCase().includes(term) ||
        `vol ${entry.volume}`.includes(term) ||
        inDeeds
      );
    });

    const dir = sortDesc ? -1 : 1;
    return [...list].sort((a, b) => {
      switch (sortBy) {
        case 'category':
          return dir * (a.category || '').localeCompare(b.category || '');
        case 'volume':
          return dir * ((a.volume || 0) - (b.volume || 0));
        case 'kills':
          return dir * ((a.kills || 0) - (b.kills || 0));
        case 'remaining': {
          const ra = getKillsRemaining(a);
          const rb = getKillsRemaining(b);
          return dir * ((ra ?? (sortDesc ? -1 : Number.MAX_SAFE_INTEGER)) - (rb ?? (sortDesc ? -1 : Number.MAX_SAFE_INTEGER)));
        }
        case 'pct':
          return dir * (getCompletionPercent(a) - getCompletionPercent(b));
        case 'unclaimed':
          return dir * (getUnclaimedCount(a) - getUnclaimedCount(b));
        default:
          return dir * (a.name || '').localeCompare(b.name || '');
      }
    });
  }, [entries, search, volume, unclaimedOnly, incompleteOnly, sortBy, sortDesc]);

  const totalKills = useMemo(
    () => entries.reduce((sum, e) => sum + (e.kills || 0), 0),
    [entries]
  );

  const toggleSort = (col) => {
    if (sortBy === col) {
      setSortDesc((prev) => !prev);
    } else {
      setSortBy(col);
      setSortDesc(col === 'kills' || col === 'pct' || col === 'unclaimed');
    }
  };

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) onImportFiles(files);
    e.target.value = '';
  };

  return (
    <div className="space-y-4">
      {/* Header / Sync Controls */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-800/90 bg-slate-900/70 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-rose-500/40 bg-rose-500/15 text-rose-300">
            <BookOpen className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-100">Monster Manual</h2>
            <p className="text-xs text-slate-400">
              {activeSnapshot
                ? `Synced ${entries.length} entries (${activeSnapshot.server || 'Account'})`
                : 'Connect your DdoMonsterHunter snapshots folder to load entries.'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={onSyncFolder}
            disabled={syncing}
            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/50 bg-rose-500/15 px-3 py-2 text-xs font-semibold text-rose-200 transition hover:bg-rose-500/25 disabled:opacity-50"
          >
            <FolderSync className="h-4 w-4" />
            {syncing ? 'Syncing…' : folderConnected ? 'Sync Snapshots' : 'Connect Snapshots Folder'}
          </button>
          {folderConnected && onChangeFolder && (
            <button
              onClick={onChangeFolder}
              disabled={syncing}
              className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-2 text-xs font-medium text-slate-400 transition hover:bg-slate-800 hover:text-slate-200"
              title="Pick a different Monster Manual folder"
            >
              Change
            </button>
          )}
          <button
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-medium text-slate-200 transition hover:bg-slate-800"
          >
            <Upload className="h-4 w-4 text-slate-400" />
            Import JSON
          </button>
          <input
            ref={fileRef}
            type="file"
            accept=".json,application/json"
            multiple
            className="hidden"
            onChange={handleFileChange}
          />
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <SummaryCard label="Entries" value={entries.length} />
        <SummaryCard label="Total Kills" value={totalKills.toLocaleString()} />
        <SummaryCard
          label="Unclaimed Rewards"
          value={unclaimedRewards.length}
          highlight={unclaimedRewards.length > 0}
        />
        <SummaryCard
          label="Last Exported"
          value={
            activeSnapshot?.exportedAt
              ? new Date(activeSnapshot.exportedAt).toLocaleDateString()
              : '—'
          }
        />
      </div>

      {/* Unclaimed Rewards Callout */}
      {unclaimedRewards.length > 0 && (
        <div className="rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4">
          <div className="mb-2 flex items-center gap-2 text-sm font-bold text-amber-300">
            <Sparkles className="h-4 w-4" />
            {unclaimedRewards.length} Unclaimed Monster Manual Reward
            {unclaimedRewards.length === 1 ? '' : 's'}
          </div>
          <div className="flex flex-wrap gap-2">
            {unclaimedRewards.slice(0, 12).map((r, idx) => (
              <span
                key={`${r.entryId}-${r.deedId}-${idx}`}
                className="rounded-lg border border-amber-500/30 bg-slate-950/60 px-2.5 py-1 text-xs text-amber-200"
              >
                {r.entryName}: {r.rewardDescription || r.claimType || 'Reward Ready'}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Search & Filters */}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-800/90 bg-slate-900/60 p-3">
        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search monster, category, or reward..."
            className="w-full rounded-lg border border-slate-700/80 bg-slate-950/80 py-1.5 pl-9 pr-3 text-sm text-slate-100 placeholder-slate-500 focus:border-rose-500/60 focus:outline-none"
          />
        </div>

        <select
          value={volume}
          onChange={(e) => setVolume(Number(e.target.value))}
          className="rounded-lg border border-slate-700/80 bg-slate-950/80 px-2.5 py-1.5 text-sm text-slate-200 focus:border-rose-500/60 focus:outline-none"
        >
          {VOLUME_OPTIONS.map((v) => (
            <option key={v} value={v}>
              {v === 0 ? 'All Volumes' : `Volume ${v}`}
            </option>
          ))}
        </select>

        <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-slate-300">
          <input
            type="checkbox"
            checked={unclaimedOnly}
            onChange={(e) => setUnclaimedOnly(e.target.checked)}
            className="rounded border-slate-600 bg-slate-900 text-rose-500"
          />
          Unclaimed Only
        </label>

        <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-slate-300">
          <input
            type="checkbox"
            checked={incompleteOnly}
            onChange={(e) => setIncompleteOnly(e.target.checked)}
            className="rounded border-slate-600 bg-slate-900 text-rose-500"
          />
          Incomplete Only
        </label>

        <span className="ml-auto font-mono text-xs text-slate-500">
          Showing {filtered.length} / {entries.length}
        </span>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-2xl border border-slate-800/90 bg-slate-900/60">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-slate-800 bg-slate-950/70 text-xs uppercase tracking-wider text-slate-400">
            <tr>
              <SortHeader label="Monster" col="name" active={sortBy} onClick={toggleSort} />
              <SortHeader label="Category" col="category" active={sortBy} onClick={toggleSort} />
              <SortHeader label="Vol" col="volume" active={sortBy} onClick={toggleSort} />
              <SortHeader label="Kills" col="kills" active={sortBy} onClick={toggleSort} />
              <SortHeader label="To Next" col="remaining" active={sortBy} onClick={toggleSort} />
              <SortHeader label="Done %" col="pct" active={sortBy} onClick={toggleSort} />
              <SortHeader label="Unclaimed" col="unclaimed" active={sortBy} onClick={toggleSort} />
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-xs text-slate-500">
                  {entries.length === 0
                    ? 'No snapshot loaded yet. In DDO, click "Save Snapshot" in DDO Monster Hunter, then click "Connect Snapshots Folder" above.'
                    : 'No monsters match your current filters.'}
                </td>
              </tr>
            ) : (
              filtered.map((entry) => {
                const remaining = getKillsRemaining(entry);
                const pct = getCompletionPercent(entry);
                const unclaimed = getUnclaimedCount(entry);
                return (
                  <tr key={entry.entryId} className="hover:bg-slate-800/40">
                    <td className="px-4 py-2 font-medium text-slate-100">{entry.name}</td>
                    <td className="px-4 py-2 text-xs text-slate-400">{entry.category}</td>
                    <td className="px-4 py-2 font-mono text-xs text-slate-300">{entry.volume || '—'}</td>
                    <td className="px-4 py-2 font-mono text-xs text-slate-200">{(entry.kills || 0).toLocaleString()}</td>
                    <td className="px-4 py-2 font-mono text-xs text-slate-400">{remaining ?? '—'}</td>
                    <td className="px-4 py-2 font-mono text-xs text-slate-300">{pct}%</td>
                    <td className="px-4 py-2 font-mono text-xs">
                      {unclaimed > 0 ? (
                        <span className="rounded-md border border-amber-500/40 bg-amber-500/15 px-1.5 py-0.5 font-semibold text-amber-300">
                          {unclaimed} READY
                        </span>
                      ) : (
                        <span className="text-slate-600">0</span>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function SummaryCard({ label, value, highlight }) {
  return (
    <div
      className={`rounded-xl border px-4 py-3 ${
        highlight
          ? 'border-amber-500/40 bg-amber-500/10'
          : 'border-slate-800/90 bg-slate-900/60'
      }`}
    >
      <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
        {label}
      </div>
      <div
        className={`mt-1 font-mono text-xl font-bold ${
          highlight ? 'text-amber-300' : 'text-slate-100'
        }`}
      >
        {value}
      </div>
    </div>
  );
}

function SortHeader({ label, col, active, onClick }) {
  return (
    <th
      onClick={() => onClick(col)}
      className="cursor-pointer select-none px-4 py-2.5 transition hover:text-slate-200"
    >
      <span className="inline-flex items-center gap-1">
        {label}
        <ArrowUpDown className={`h-3 w-3 ${active === col ? 'text-rose-400' : 'opacity-40'}`} />
      </span>
    </th>
  );
}
