import React, { useEffect, useMemo, useState } from 'react';
import { BookOpen, Sparkles, Wand2, Shield, Search, Plus } from 'lucide-react';
import { DDO_DEITIES } from '../data/deities.js';

export default function MiniBuilderPanel({ build, onUpdateBuild }) {
  const [knowledge, setKnowledge] = useState(null);
  const [loading, setLoading] = useState(false);
  const [tab, setTab] = useState('deities'); // deities | feats | trees | destinies | spells
  const [search, setSearch] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetch('./data/builder-knowledge.json')
      .then((r) => r.json())
      .then((data) => {
        if (active) setKnowledge(data);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const appendToField = (field, value) => {
    const cur = String(build[field] || '').trim();
    if (cur.toLowerCase().includes(value.toLowerCase())) return;
    onUpdateBuild({ ...build, [field]: cur ? `${cur}\n${value}` : value });
  };

  const q = search.trim().toLowerCase();

  const filteredFeats = useMemo(() => {
    if (!knowledge?.feats) return [];
    return knowledge.feats
      .filter((f) => !q || `${f.n} ${f.g} ${f.d}`.toLowerCase().includes(q))
      .slice(0, 60);
  }, [knowledge, q]);

  const filteredSpells = useMemo(() => {
    if (!knowledge?.spells) return [];
    return knowledge.spells
      .filter((s) => !q || `${s.n} ${s.sc} ${s.d}`.toLowerCase().includes(q))
      .slice(0, 60);
  }, [knowledge, q]);

  const filteredTrees = useMemo(() => {
    if (!knowledge) return { classTrees: [], universalTrees: [], racialTrees: [] };
    const f = (arr) => arr.filter((n) => !q || n.toLowerCase().includes(q));
    return {
      universalTrees: f(knowledge.universalTrees || []),
      classTrees: f(knowledge.classTrees || []),
      racialTrees: f(knowledge.racialTrees || []),
    };
  }, [knowledge, q]);

  const filteredDestinies = useMemo(() => {
    if (!knowledge?.epicDestinies) return [];
    return knowledge.epicDestinies.filter((n) => !q || n.toLowerCase().includes(q));
  }, [knowledge, q]);

  return (
    <section className="rounded-2xl border border-violet-500/30 bg-slate-900/80 p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="flex items-center gap-2 text-sm font-bold text-violet-200">
            <BookOpen className="h-4 w-4 text-violet-400" />
            Mini-Builder Knowledge Base
          </h3>
          <p className="text-[11px] text-slate-400">
            DDOBuilderV2-powered reference for Deities & Favored Weapons, Feats, Enhancement Trees, Epic Destinies, and Spells.
          </p>
        </div>
        <div className="flex flex-wrap gap-1 rounded-xl border border-slate-800 bg-slate-950 p-1 text-xs">
          {[
            { key: 'deities', label: 'Deities', icon: Shield },
            { key: 'feats', label: `Feats${knowledge ? ` (${knowledge.feats.length})` : ''}`, icon: Sparkles },
            { key: 'trees', label: 'Enhancements', icon: BookOpen },
            { key: 'destinies', label: 'Destinies', icon: Sparkles },
            { key: 'spells', label: `Spells${knowledge ? ` (${knowledge.spells.length})` : ''}`, icon: Wand2 },
          ].map((t) => (
            <button
              key={t.key}
              onClick={() => {
                setTab(t.key);
                setSearch('');
              }}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                tab === t.key
                  ? 'bg-violet-500/20 text-violet-200 ring-1 ring-violet-500/40'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {tab !== 'deities' && (
        <div className="relative mb-3">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Search ${tab}...`}
            className="w-full rounded-lg border border-slate-700 bg-slate-950 py-1.5 pl-9 pr-3 text-xs text-slate-100 placeholder-slate-500 outline-none focus:border-violet-500"
          />
        </div>
      )}

      {/* Deities & Favored Weapons */}
      {tab === 'deities' && (
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {DDO_DEITIES.map((d) => {
            const active = (build.deity || '') === d.name;
            return (
              <button
                key={d.name}
                onClick={() => onUpdateBuild({ ...build, deity: d.name, favoredWeapon: d.weapon })}
                className={`rounded-xl border p-3 text-left transition ${
                  active
                    ? 'border-violet-500/60 bg-violet-500/15'
                    : 'border-slate-800 bg-slate-950/60 hover:border-slate-600'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-100">{d.name}</span>
                  <span className="rounded bg-amber-500/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-amber-300">
                    {d.weapon}
                  </span>
                </div>
                <p className="mt-1 text-[10px] text-slate-400">{d.alignment}</p>
                <p className="mt-0.5 text-[11px] text-slate-300">{d.note}</p>
              </button>
            );
          })}
        </div>
      )}

      {tab !== 'deities' && loading && (
        <div className="p-6 text-center text-xs text-slate-400">Loading DDOBuilderV2 knowledge base...</div>
      )}

      {/* Feats */}
      {tab === 'feats' && knowledge && (
        <div className="max-h-80 overflow-y-auto divide-y divide-slate-800/60 rounded-xl border border-slate-800 bg-slate-950/50 scrollbar-thin">
          {filteredFeats.map((f) => (
            <div key={f.n} className="px-3 py-2 text-xs hover:bg-slate-800/30">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-slate-100">{f.n}</span>
                <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-400">{f.g}</span>
              </div>
              {f.d && <p className="mt-0.5 text-[11px] text-slate-400">{f.d}</p>}
            </div>
          ))}
        </div>
      )}

      {/* Enhancement Trees */}
      {tab === 'trees' && knowledge && (
        <div className="max-h-80 space-y-3 overflow-y-auto pr-1 scrollbar-thin">
          <TreeGroup title="Universal Trees" items={filteredTrees.universalTrees} color="amber" onPick={(t) => appendToField('enhancements', t)} />
          <TreeGroup title="Class Trees" items={filteredTrees.classTrees} color="violet" onPick={(t) => appendToField('enhancements', t)} />
          <TreeGroup title="Racial & Iconic Trees" items={filteredTrees.racialTrees} color="emerald" onPick={(t) => appendToField('enhancements', t)} />
        </div>
      )}

      {/* Epic Destinies */}
      {tab === 'destinies' && knowledge && (
        <div className="grid gap-2 sm:grid-cols-2 md:grid-cols-3">
          {filteredDestinies.map((d) => (
            <button
              key={d}
              onClick={() => appendToField('destinies', d)}
              className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/60 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:border-violet-500/50 hover:text-violet-200"
              title="Click to add to your build's Epic Destinies"
            >
              <span>{d}</span>
              <Plus className="h-3.5 w-3.5 text-violet-400" />
            </button>
          ))}
        </div>
      )}

      {/* Spells */}
      {tab === 'spells' && knowledge && (
        <div className="max-h-80 overflow-y-auto divide-y divide-slate-800/60 rounded-xl border border-slate-800 bg-slate-950/50 scrollbar-thin">
          {filteredSpells.map((s) => {
            const lvlText = Object.entries(s.l || {})
              .map(([cls, lv]) => `${cls} ${lv}`)
              .join(' • ');
            return (
              <div key={s.n} className="px-3 py-2 text-xs hover:bg-slate-800/30">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-slate-100">{s.n}</span>
                  <span className="rounded bg-sky-500/15 px-1.5 py-0.5 text-[10px] text-sky-300">{s.sc || 'Spell'}</span>
                </div>
                {lvlText && <p className="mt-0.5 font-mono text-[10px] text-amber-300/90">{lvlText}</p>}
                {s.d && <p className="mt-0.5 text-[11px] text-slate-400">{s.d}</p>}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

function TreeGroup({ title, items, color, onPick }) {
  if (!items.length) return null;
  const styles = {
    amber: 'hover:border-amber-500/50 hover:text-amber-200',
    violet: 'hover:border-violet-500/50 hover:text-violet-200',
    emerald: 'hover:border-emerald-500/50 hover:text-emerald-200',
  };
  return (
    <div>
      <div className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
        {title} ({items.length}) — click to add to build
      </div>
      <div className="flex flex-wrap gap-1.5">
        {items.map((t) => (
          <button
            key={t}
            onClick={() => onPick(t)}
            className={`inline-flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-950/70 px-2.5 py-1 text-xs text-slate-200 transition ${styles[color]}`}
          >
            {t} <Plus className="h-3 w-3 opacity-50" />
          </button>
        ))}
      </div>
    </div>
  );
}
