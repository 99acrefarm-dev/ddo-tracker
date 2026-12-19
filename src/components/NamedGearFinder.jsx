import React, { useEffect, useMemo, useState } from 'react';
import { Search, ExternalLink, CheckCircle2, Sparkles, Crosshair } from 'lucide-react';
import { EQUIPMENT_SLOTS } from '../data/appData.js';

export default function NamedGearFinder({ characterLevel, troveData }) {
  const [db, setDb] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [slotFilter, setSlotFilter] = useState('ALL');
  const [setFilter, setSetFilter] = useState('ALL');
  const [mlMin, setMlMin] = useState(Math.max(1, characterLevel - 2));
  const [mlMax, setMlMax] = useState(Math.min(36, characterLevel + 3));
  const [missingOnly, setMissingOnly] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetch('./data/named-gear.json')
      .then((r) => {
        if (!r.ok) throw new Error('Could not load named gear database');
        return r.json();
      })
      .then((data) => {
        if (active) setDb(data);
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  // Build owned-item map from Trove
  const ownedMap = useMemo(() => {
    const m = new Map();
    if (!troveData?.items) return m;
    for (const it of troveData.items) {
      const k = (it.name || '').toLowerCase().trim();
      if (!m.has(k)) {
        m.set(k, `${it.owner || 'Account'} • ${it.source}`);
      }
    }
    return m;
  }, [troveData]);

  const setNames = useMemo(() => {
    if (!db?.sets) return [];
    return Object.keys(db.sets).sort((a, b) => a.localeCompare(b));
  }, [db]);

  const filtered = useMemo(() => {
    if (!db?.items) return [];
    const q = search.trim().toLowerCase();
    return db.items
      .filter((it) => {
        if (it.ml < mlMin || it.ml > mlMax) return false;
        if (slotFilter !== 'ALL') {
          const s = (it.s || '').toLowerCase();
          const target = slotFilter.toLowerCase();
          if (target === 'main hand') {
            if (!s.includes('weapon') && !s.includes('main')) return false;
          } else if (target === 'ring 1' || target === 'ring 2') {
            if (!s.includes('ring')) return false;
          } else if (target === 'armor') {
            if (!s.includes('armor') && !s.includes('docent') && !s.includes('robe')) return false;
          } else if (!s.includes(target.replace('s', '')) && s !== target) {
            return false;
          }
        }
        if (setFilter !== 'ALL' && !(it.sets || []).includes(setFilter)) return false;
        const owned = ownedMap.has((it.n || '').toLowerCase().trim());
        if (missingOnly && owned) return false;
        if (q) {
          const hay = `${it.n} ${it.s} ${it.t} ${(it.q || []).join(' ')} ${(it.sets || []).join(' ')} ${(it.a || []).join(' ')}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .slice(0, 80);
  }, [db, search, slotFilter, setFilter, mlMin, mlMax, missingOnly, ownedMap]);

  const selectedSetBonuses = setFilter !== 'ALL' && db?.sets?.[setFilter] ? db.sets[setFilter] : null;

  return (
    <section className="overflow-hidden rounded-2xl border border-amber-500/30 bg-slate-900/75">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 px-4 py-3">
        <div>
          <h3 className="flex items-center gap-2 text-sm font-bold text-amber-300">
            <Crosshair className="h-4 w-4" />
            Named Gear & Set Bonus Farm List
            {db && (
              <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] font-normal text-slate-400">
                {db.items.length.toLocaleString()} items • {setNames.length} sets
              </span>
            )}
          </h3>
          <p className="text-[11px] text-slate-400">
            Powered by ddo-gear-planner (DDOWiki). Cross-referenced with your Trove inventory to flag what you own vs. what to farm.
          </p>
        </div>
        <button
          onClick={() => {
            setMlMin(Math.max(1, characterLevel - 2));
            setMlMax(Math.min(36, characterLevel + 3));
          }}
          className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-[11px] font-semibold text-amber-300 hover:bg-amber-500/20"
        >
          Snap to Lvl {characterLevel} Range
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-800/80 bg-slate-950/40 p-3">
        <div className="relative min-w-[200px] flex-1">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search item, affix, quest, or set..."
            className="w-full rounded-lg border border-slate-700 bg-slate-950 py-1.5 pl-8 pr-3 text-xs text-slate-100 placeholder-slate-500 outline-none focus:border-amber-500"
          />
        </div>

        <select
          value={slotFilter}
          onChange={(e) => setSlotFilter(e.target.value)}
          className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-200 outline-none"
        >
          <option value="ALL">All Slots</option>
          {EQUIPMENT_SLOTS.map((s) => {
            const label = typeof s === 'string' ? s : s.label || s.key;
            return <option key={label} value={label}>{label}</option>;
          })}
        </select>

        <select
          value={setFilter}
          onChange={(e) => setSetFilter(e.target.value)}
          className="max-w-[200px] rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-200 outline-none"
        >
          <option value="ALL">All Sets ({setNames.length})</option>
          {setNames.map((sn) => (
            <option key={sn} value={sn}>{sn}</option>
          ))}
        </select>

        <div className="flex items-center gap-1 text-xs text-slate-400">
          <span>ML</span>
          <input
            type="number"
            min={0}
            max={36}
            value={mlMin}
            onChange={(e) => setMlMin(Number(e.target.value))}
            className="w-12 rounded border border-slate-700 bg-slate-950 px-1.5 py-1 text-center font-mono text-xs text-slate-100"
          />
          <span>–</span>
          <input
            type="number"
            min={0}
            max={36}
            value={mlMax}
            onChange={(e) => setMlMax(Number(e.target.value))}
            className="w-12 rounded border border-slate-700 bg-slate-950 px-1.5 py-1 text-center font-mono text-xs text-slate-100"
          />
        </div>

        <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-300">
          <input
            type="checkbox"
            checked={missingOnly}
            onChange={(e) => setMissingOnly(e.target.checked)}
            className="accent-amber-400"
          />
          Unowned only
        </label>
      </div>

      {/* Selected Set Bonus Card */}
      {selectedSetBonuses && (
        <div className="border-b border-amber-500/20 bg-amber-950/15 px-4 py-2.5">
          <div className="mb-1 flex items-center gap-1.5 text-xs font-bold text-amber-300">
            <Sparkles className="h-3.5 w-3.5" /> {setFilter} Set Bonuses
          </div>
          <div className="flex flex-wrap gap-2">
            {selectedSetBonuses.map((t, i) => (
              <div key={i} className="rounded-lg border border-amber-500/30 bg-slate-950/70 px-2.5 py-1 text-[11px] text-slate-200">
                <strong className="font-mono text-amber-300">{t.th}-pc:</strong> {t.a.join(', ')}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Results */}
      {loading ? (
        <div className="p-8 text-center text-xs text-slate-400">Loading 8,220 named DDO items...</div>
      ) : error ? (
        <div className="p-6 text-center text-xs text-rose-300">{error}</div>
      ) : (
        <div className="max-h-96 overflow-y-auto divide-y divide-slate-800/60 scrollbar-thin">
          {filtered.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500">No named items match your filters.</div>
          ) : (
            filtered.map((it, idx) => {
              const ownedWhere = ownedMap.get((it.n || '').toLowerCase().trim());
              return (
                <div key={`${it.n}-${idx}`} className="flex flex-col gap-1.5 px-4 py-2.5 text-xs hover:bg-slate-800/30 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-semibold text-slate-100">{it.n}</span>
                      <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] text-slate-300">
                        ML {it.ml}
                      </span>
                      <span className="rounded bg-slate-800/70 px-1.5 py-0.5 text-[10px] text-slate-400">
                        {it.t || it.s}
                      </span>
                      {(it.sets || []).map((sn) => (
                        <button
                          key={sn}
                          onClick={() => setSetFilter(sn)}
                          className="rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-medium text-amber-300 hover:bg-amber-500/25"
                        >
                          {sn}
                        </button>
                      ))}
                      {ownedWhere ? (
                        <span className="inline-flex items-center gap-0.5 rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-300">
                          <CheckCircle2 className="h-3 w-3" /> Owned ({ownedWhere})
                        </span>
                      ) : (
                        <span className="rounded bg-sky-500/10 px-1.5 py-0.5 text-[10px] text-sky-300">
                          Farm: {(it.q || []).join(', ') || 'Check Wiki'}
                        </span>
                      )}
                    </div>
                    {it.a?.length > 0 && (
                      <p className="mt-0.5 truncate text-[11px] text-slate-400">
                        {it.a.join(' • ')}
                      </p>
                    )}
                  </div>
                  {it.u && (
                    <a
                      href={`https://ddowiki.com${it.u}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-700 bg-slate-950 px-2 py-1 text-[10px] font-medium text-slate-300 hover:border-amber-500/50 hover:text-amber-200"
                    >
                      Wiki <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}
    </section>
  );
}
