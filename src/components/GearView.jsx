import React, { useState } from 'react';
import { Shield, Plus, CheckCircle2, Archive, Crosshair, Upload, Search, RefreshCw, FolderSync } from 'lucide-react';
import { supportsDirectoryPicker } from '../utils/troveFolderSync.js';
import NamedGearFinder from './NamedGearFinder.jsx';
import { EQUIPMENT_SLOTS } from '../data/appData.js';

const STATUS_CYCLE = ['farm', 'cache', 'equipped'];

export default function GearView({
  gearSets,
  onUpdateGearSets,
  characterLevel,
  troveData,
  troveFolderConnected,
  troveSyncing,
  onSyncTroveFolder,
  onImportTrove,
}) {
  const [selectedId, setSelectedId] = useState(gearSets[0]?.id);
  const [showAddTier, setShowAddTier] = useState(false);
  const [newTierLabel, setNewTierLabel] = useState('');
  const [newTierNote, setNewTierNote] = useState('');
  const [troveSearch, setTroveSearch] = useState('');
  const [troveOwnerFilter, setTroveOwnerFilter] = useState('ALL');

  const activeSet = gearSets.find((g) => g.id === selectedId) || gearSets[0];

  const cycleStatus = (slotKey) => {
    const updated = gearSets.map((set) => {
      if (set.id !== activeSet.id) return set;
      const cur = set.slots?.[slotKey] || { item: '', status: 'farm' };
      const idx = STATUS_CYCLE.indexOf(cur.status || 'farm');
      const nextStatus = STATUS_CYCLE[(idx + 1) % STATUS_CYCLE.length];
      return {
        ...set,
        slots: {
          ...set.slots,
          [slotKey]: { ...cur, status: nextStatus },
        },
      };
    });
    onUpdateGearSets(updated);
  };

  const updateItemName = (slotKey, item) => {
    const updated = gearSets.map((set) => {
      if (set.id !== activeSet.id) return set;
      const cur = set.slots?.[slotKey] || { item: '', status: 'farm' };
      return {
        ...set,
        slots: {
          ...set.slots,
          [slotKey]: { ...cur, item },
        },
      };
    });
    onUpdateGearSets(updated);
  };

  const addTier = () => {
    if (!newTierLabel.trim()) return;
    const newSet = {
      id: `tier-${Date.now()}`,
      name: newTierLabel.trim(),
      mlLabel: newTierLabel.trim(),
      description: newTierNote.trim() || 'Custom gear tier',
      slots: {},
    };
    onUpdateGearSets([...gearSets, newSet]);
    setSelectedId(newSet.id);
    setNewTierLabel('');
    setNewTierNote('');
    setShowAddTier(false);
  };

  return (
    <div className="space-y-4">
      {/* Tier Selector Strip */}
      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-slate-800 bg-slate-900/75 p-3">
        {gearSets.map((set) => {
          const isSelected = activeSet?.id === set.id;
          return (
            <button
              key={set.id}
              onClick={() => setSelectedId(set.id)}
              className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${isSelected
                  ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-200'
                  : 'border-slate-800 bg-slate-950/70 text-slate-400 hover:border-slate-600 hover:text-slate-200'
                }`}
            >
              {set.mlLabel || set.name}
            </button>
          );
        })}
        <button
          onClick={() => setShowAddTier((v) => !v)}
          className="inline-flex items-center gap-1 rounded-xl border border-dashed border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-400 hover:border-amber-500/50 hover:text-amber-300"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Tier
        </button>
        <div className="ml-auto flex items-center gap-2">
          {supportsDirectoryPicker() ? (
            <>
              <button
                onClick={() => onSyncTroveFolder(false)}
                disabled={troveSyncing}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition disabled:opacity-60 ${troveFolderConnected
                    ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25'
                    : 'border-sky-500/40 bg-sky-500/10 text-sky-300 hover:bg-sky-500/20'
                  }`}
              >
                {troveFolderConnected ? (
                  <RefreshCw className={`h-3.5 w-3.5 ${troveSyncing ? 'animate-spin' : ''}`} />
                ) : (
                  <FolderSync className="h-3.5 w-3.5" />
                )}
                {troveSyncing
                  ? 'Syncing...'
                  : troveFolderConnected
                    ? `Sync Trove${troveData ? ` (${troveData.items.length})` : ''}`
                    : 'Connect Trove Folder'}
              </button>
              {troveFolderConnected && (
                <button
                  onClick={() => onSyncTroveFolder(true)}
                  className="rounded-lg border border-slate-700 px-2 py-1.5 text-[11px] text-slate-400 hover:text-slate-200"
                  title="Pick a different Trove folder"
                >
                  Change
                </button>
              )}
            </>
          ) : (
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-sky-500/40 bg-sky-500/10 px-3 py-1.5 text-xs font-semibold text-sky-300 hover:bg-sky-500/20" title="Select multiple Trove JSON files at once (all alts + banks + account.json)">
              <Upload className="h-3.5 w-3.5" />
              {troveData ? `Reload Trove (${troveData.items.length})` : 'Import Trove JSONs'}
              <input
                type="file"
                accept=".json,application/json"
                multiple
                className="hidden"
                onChange={(e) => {
                  if (e.target.files?.length && onImportTrove) onImportTrove(e.target.files);
                  e.target.value = '';
                }}
              />
            </label>
          )}
        </div>
      </div>

      {showAddTier && (
        <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-amber-500/30 bg-slate-900/90 p-3">
          <input
            value={newTierLabel}
            onChange={(e) => setNewTierLabel(e.target.value)}
            placeholder="Tier label (e.g. ML 24 Epic)"
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-100 outline-none focus:border-amber-500"
          />
          <input
            value={newTierNote}
            onChange={(e) => setNewTierNote(e.target.value)}
            placeholder="Short description"
            className="flex-1 min-w-[180px] rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-100 outline-none focus:border-amber-500"
          />
          <button
            onClick={addTier}
            className="rounded-lg bg-amber-500 px-3.5 py-1.5 text-xs font-bold text-slate-950 hover:bg-amber-400"
          >
            Create
          </button>
        </div>
      )}

      {/* Active Gear Set Table */}
      {activeSet && (
        <section className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/75">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 px-4 py-3">
            <div>
              <h2 className="flex items-center gap-2 text-base font-bold text-slate-100">
                <Shield className="h-4 w-4 text-emerald-400" />
                {activeSet.name || activeSet.mlLabel}
              </h2>
              <p className="text-xs text-slate-400">
                {activeSet.description || `Current Character Level: ${characterLevel} • Click status pill to cycle`}
              </p>
            </div>
            <div className="flex items-center gap-3 text-[11px] text-slate-400">
              <span className="inline-flex items-center gap-1 text-emerald-300">
                <CheckCircle2 className="h-3.5 w-3.5" /> Equipped
              </span>
              <span className="inline-flex items-center gap-1 text-sky-300">
                <Archive className="h-3.5 w-3.5" /> TR Cache
              </span>
              <span className="inline-flex items-center gap-1 text-amber-300">
                <Crosshair className="h-3.5 w-3.5" /> To Farm
              </span>
            </div>
          </div>

          <div className="divide-y divide-slate-800/70">
            {EQUIPMENT_SLOTS.map((slot) => {
              const slotKey = typeof slot === 'string' ? slot : slot.key || slot.label;
              const slotLabel = typeof slot === 'string' ? slot : slot.label || slot.name || slot.key;
              const data = activeSet.slots?.[slotKey] || { item: '', status: 'farm' };
              const itemVal = typeof data === 'string' ? data : data.item || '';
              const status = typeof data === 'string' ? 'cache' : data.status || 'farm';

              return (
                <div
                  key={slotKey}
                  className="flex flex-col gap-2 px-4 py-2.5 sm:flex-row sm:items-center"
                >
                  <div className="w-36 shrink-0 text-xs font-semibold text-slate-400">
                    {slotLabel}
                  </div>
                  <input
                    value={itemVal}
                    onChange={(e) => updateItemName(slotKey, e.target.value)}
                    placeholder={`Enter ${slotLabel} item...`}
                    className="flex-1 rounded-lg border border-slate-800 bg-slate-950/70 px-3 py-1.5 text-sm text-slate-100 placeholder-slate-600 outline-none focus:border-emerald-500/50"
                  />
                  <button
                    onClick={() => cycleStatus(slotKey)}
                    className={`w-28 shrink-0 inline-flex items-center justify-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${status === 'equipped'
                        ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300'
                        : status === 'cache'
                          ? 'border-sky-500/50 bg-sky-500/15 text-sky-300'
                          : 'border-amber-500/40 bg-amber-500/10 text-amber-300'
                      }`}
                  >
                    {status === 'equipped' && <CheckCircle2 className="h-3.5 w-3.5" />}
                    {status === 'cache' && <Archive className="h-3.5 w-3.5" />}
                    {status === 'farm' && <Crosshair className="h-3.5 w-3.5" />}
                    {status === 'equipped' ? 'Equipped' : status === 'cache' ? 'TR Cache' : 'To Farm'}
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Trove Inventory Explorer (visible once user loads a Dungeon Helper Trove JSON) */}
      {troveData && (
        <section className="overflow-hidden rounded-2xl border border-sky-500/30 bg-slate-900/75">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 px-4 py-3">
            <div>
              <h3 className="text-sm font-bold text-sky-300">
                Dungeon Helper Trove Inventory ({troveData.items.length} items)
              </h3>
              <p className="text-[11px] text-slate-400">
                {troveData.characterName ? `Character: ${troveData.characterName}` : 'Account Bank'}
                {troveData.server ? ` • ${troveData.server}` : ''}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {troveData.owners?.length > 1 && (
                <select
                  value={troveOwnerFilter}
                  onChange={(e) => setTroveOwnerFilter(e.target.value)}
                  className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs text-slate-200 outline-none focus:border-sky-500"
                >
                  <option value="ALL">All Accounts & Alts</option>
                  {[...new Set(troveData.items.map((i) => i.owner).filter(Boolean))].sort().map((ow) => (
                    <option key={ow} value={ow}>{ow}</option>
                  ))}
                </select>
              )}
              <div className="relative min-w-[200px]">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
                <input
                  value={troveSearch}
                  onChange={(e) => setTroveSearch(e.target.value)}
                  placeholder="Search item, slot, or effect..."
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 py-1 pl-8 pr-3 text-xs text-slate-100 placeholder-slate-500 outline-none focus:border-sky-500"
                />
              </div>
            </div>
          </div>
          <div className="max-h-80 overflow-y-auto divide-y divide-slate-800/60 scrollbar-thin">
            {troveData.items
              .filter((it) => {
                if (troveOwnerFilter !== 'ALL' && it.owner !== troveOwnerFilter) return false;
                if (!troveSearch.trim()) return true;
                const q = troveSearch.toLowerCase();
                return `${it.name} ${it.slot || ''} ${it.owner || ''} ${it.source} ${(it.effects || []).join(' ')}`.toLowerCase().includes(q);
              })
              .slice(0, 120)
              .map((it, i) => (
                <div key={`${it.owner}-${it.name}-${i}`} className="flex items-center justify-between gap-3 px-4 py-2 text-xs hover:bg-slate-800/30">
                  <div className="min-w-0">
                    <div className="truncate font-medium text-slate-100">{it.name}</div>
                    <div className="truncate text-[10px] text-slate-500">
                      <span className="text-sky-300/90">{it.owner}</span> • {it.source} • {it.slot || it.itemType || 'Item'} • ML {it.minLevel || '?'}
                    </div>
                  </div>
                  {it.effects?.length > 0 && (
                    <span className="hidden max-w-[260px] truncate text-[10px] text-slate-400 sm:inline">
                      {it.effects.slice(0, 3).join(', ')}
                    </span>
                  )}
                </div>
              ))}
          </div>
        </section>
      )}
      {/* Named Gear & Set Bonus Farm List (8,220 items from ddo-gear-planner) */}
      <NamedGearFinder characterLevel={characterLevel} troveData={troveData} />
    </div>
  );
}
