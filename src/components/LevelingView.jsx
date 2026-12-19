import React, { useMemo, useState } from 'react';
import { CheckCircle2, Circle, Layers, Trophy, ArrowRightCircle, Plus, Minus } from 'lucide-react';
import { DDO_CLASSES, DDO_RACES, DDO_ICONICS } from '../data/appData.js';

export default function LevelingView({
  build,
  character,
  onLevelChange,
  completedLevels,
  onToggleLevelDone,
  pastLives,
  onUpdatePastLife,
  pastLifeHistory,
}) {
  const [subTab, setSubTab] = useState('checklist'); // 'checklist' | 'completionist'
  const [filter, setFilter] = useState('ALL'); // ALL | heroic | epic | remaining

  const levelPlan = useMemo(() => {
    if (Array.isArray(build.levelPlan) && build.levelPlan.length > 0) {
      return build.levelPlan;
    }
    return Array.from({ length: 34 }, (_, i) => ({
      level: i + 1,
      classPick: i < 20 ? character.classSplit : 'Epic / Legendary',
      feat: '',
      notes: '',
    }));
  }, [build.levelPlan, character.classSplit]);

  const currentEntry = levelPlan.find((e) => e.level === character.level);

  const filteredPlan = useMemo(() => {
    return levelPlan.filter((e) => {
      if (filter === 'heroic') return e.level <= 20;
      if (filter === 'epic') return e.level >= 21;
      if (filter === 'remaining') return !completedLevels[e.level];
      return true;
    });
  }, [levelPlan, filter, completedLevels]);

  const heroicCount = DDO_CLASSES.filter((c) => (pastLives.heroic?.[c] || 0) > 0).length;
  const racialCount = DDO_RACES.filter((r) => (pastLives.racial?.[r] || 0) > 0).length;
  const iconicCount = DDO_ICONICS.filter((i) => (pastLives.iconic?.[i] || 0) > 0).length;

  return (
    <div className="space-y-4">
      {/* Sub-tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl border border-slate-800 bg-slate-900/90 p-1">
          <button
            onClick={() => setSubTab('checklist')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              subTab === 'checklist'
                ? 'bg-sky-500/20 text-sky-200 ring-1 ring-sky-500/40'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            Level 1–36 Checklist
          </button>
          <button
            onClick={() => setSubTab('completionist')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              subTab === 'completionist'
                ? 'bg-amber-500/20 text-amber-200 ring-1 ring-amber-500/40'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Trophy className="h-3.5 w-3.5" />
            Completionist Log ({heroicCount}/15)
          </button>
        </div>
      </div>

      {subTab === 'checklist' ? (
        <div className="space-y-4">
          {/* Right Now Card */}
          <div className="rounded-2xl border border-sky-500/40 bg-gradient-to-r from-sky-950/40 to-slate-900/90 p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-sky-300">
                  Right Now • Level {character.level}
                </div>
                <div className="mt-1 text-base font-bold text-slate-100">
                  {currentEntry?.feat || currentEntry?.feats || currentEntry?.focus || 'Level up step'}
                </div>
                {currentEntry?.notes && (
                  <p className="mt-0.5 text-xs text-slate-300">{currentEntry.notes}</p>
                )}
              </div>
              <button
                onClick={() => {
                  if (!completedLevels[character.level]) onToggleLevelDone(character.level);
                  onLevelChange(Math.min(36, character.level + 1));
                }}
                className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-sky-500 px-4 py-2 text-xs font-bold text-slate-950 shadow-md shadow-sky-900/30 transition hover:bg-sky-400"
              >
                <ArrowRightCircle className="h-4 w-4" />
                Done & Level Up
              </button>
            </div>
          </div>

          {/* Filter Pills */}
          <div className="flex flex-wrap gap-2">
            {[
              { key: 'ALL', label: `All (${levelPlan.length})` },
              { key: 'heroic', label: 'Heroic (1–20)' },
              { key: 'epic', label: 'Epic & Legendary (21–36)' },
              { key: 'remaining', label: 'Remaining' },
            ].map((f) => (
              <button
                key={f.key}
                onClick={() => setFilter(f.key)}
                className={`rounded-lg border px-3 py-1 text-xs font-semibold transition ${
                  filter === f.key
                    ? 'border-sky-500/50 bg-sky-500/15 text-sky-200'
                    : 'border-slate-800 bg-slate-900 text-slate-400 hover:text-slate-200'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* Checklist Rows */}
          <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/75 divide-y divide-slate-800/70">
            {filteredPlan.map((entry) => {
              const done = !!completedLevels[entry.level];
              const isCurrent = entry.level === character.level;
              const featText = entry.feat || entry.feats || entry.focus || '—';
              return (
                <div
                  key={entry.level}
                  className={`flex items-start gap-3 px-4 py-3 transition ${
                    isCurrent
                      ? 'bg-sky-500/10 ring-1 ring-inset ring-sky-500/30'
                      : done
                      ? 'bg-emerald-950/15 opacity-80'
                      : 'hover:bg-slate-800/35'
                  }`}
                >
                  <button
                    onClick={() => onToggleLevelDone(entry.level)}
                    className="mt-0.5 shrink-0 text-slate-400 transition hover:text-emerald-400"
                    title={done ? 'Mark incomplete' : 'Mark complete'}
                  >
                    {done ? (
                      <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                    ) : (
                      <Circle className="h-5 w-5" />
                    )}
                  </button>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded px-1.5 py-0.5 font-mono text-xs font-bold ${
                          entry.level >= 21
                            ? 'bg-violet-500/20 text-violet-300'
                            : 'bg-slate-800 text-amber-300'
                        }`}
                      >
                        Lvl {entry.level}
                      </span>
                      <span className={`text-sm font-semibold ${done ? 'line-through text-slate-400' : 'text-slate-100'}`}>
                        {featText}
                      </span>
                      {isCurrent && (
                        <span className="rounded bg-sky-500/25 px-1.5 py-0.5 text-[10px] font-bold text-sky-200">
                          CURRENT
                        </span>
                      )}
                    </div>
                    {(entry.classPick || entry.notes) && (
                      <p className="mt-0.5 text-xs text-slate-400">
                        {entry.classPick ? <span className="text-slate-300">{entry.classPick}</span> : null}
                        {entry.classPick && entry.notes ? ' • ' : ''}
                        {entry.notes}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Summary Pills */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <StatTile label="Heroic Unique" value={`${heroicCount} / ${DDO_CLASSES.length}`} color="amber" />
            <StatTile label="Racial Unique" value={`${racialCount} / ${DDO_RACES.length}`} color="emerald" />
            <StatTile label="Iconic Unique" value={`${iconicCount} / ${DDO_ICONICS.length}`} color="violet" />
            <StatTile label="Epic Past Lives" value={`${pastLives.epic || 0}`} color="sky" />
          </div>

          {/* Heroic Classes */}
          <PastLifeGrid
            title="Heroic Past Lives (Classes)"
            items={DDO_CLASSES}
            counts={pastLives.heroic || {}}
            onUpdate={(item, val) => onUpdatePastLife('heroic', item, val)}
          />

          {/* Racial */}
          <PastLifeGrid
            title="Racial Past Lives"
            items={DDO_RACES}
            counts={pastLives.racial || {}}
            onUpdate={(item, val) => onUpdatePastLife('racial', item, val)}
          />

          {/* Iconic */}
          <PastLifeGrid
            title="Iconic Past Lives"
            items={DDO_ICONICS}
            counts={pastLives.iconic || {}}
            onUpdate={(item, val) => onUpdatePastLife('iconic', item, val)}
          />

          {/* History */}
          {pastLifeHistory.length > 0 && (
            <section className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/75">
              <div className="border-b border-slate-800 px-4 py-3 text-sm font-bold text-slate-100">
                Past Life History
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-950/70 uppercase text-slate-500">
                    <tr>
                      <th className="px-4 py-2">Life</th>
                      <th className="px-4 py-2">Type</th>
                      <th className="px-4 py-2">Race / Class</th>
                      <th className="px-4 py-2 text-right">Final Favor</th>
                      <th className="px-4 py-2 text-right">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {pastLifeHistory.map((h, i) => (
                      <tr key={i} className="hover:bg-slate-800/30">
                        <td className="px-4 py-2 font-mono font-bold text-amber-300">#{h.life}</td>
                        <td className="px-4 py-2 text-slate-300">{h.type}</td>
                        <td className="px-4 py-2 text-slate-200">{h.race} • {h.classSplit}</td>
                        <td className="px-4 py-2 text-right font-mono text-emerald-300">
                          {(h.favor || 0).toLocaleString()}
                        </td>
                        <td className="px-4 py-2 text-right text-slate-500">{h.date}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}

function StatTile({ label, value, color }) {
  const colors = {
    amber: 'text-amber-300',
    emerald: 'text-emerald-300',
    violet: 'text-violet-300',
    sky: 'text-sky-300',
  };
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/75 px-4 py-3">
      <div className="text-[11px] uppercase tracking-wider text-slate-500">{label}</div>
      <div className={`mt-1 font-mono text-xl font-bold ${colors[color]}`}>{value}</div>
    </div>
  );
}

function PastLifeGrid({ title, items, counts, onUpdate }) {
  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4">
      <h3 className="mb-3 text-sm font-bold text-slate-100">{title}</h3>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {items.map((name) => {
          const val = counts[name] || 0;
          return (
            <div
              key={name}
              className={`flex items-center justify-between rounded-xl border px-3 py-2 ${
                val >= 3
                  ? 'border-emerald-500/40 bg-emerald-500/10'
                  : val > 0
                  ? 'border-amber-500/30 bg-amber-500/5'
                  : 'border-slate-800 bg-slate-950/60'
              }`}
            >
              <span className="truncate text-xs font-medium text-slate-200">{name}</span>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => onUpdate(name, Math.max(0, val - 1))}
                  className="rounded p-0.5 text-slate-500 hover:bg-slate-800 hover:text-slate-200"
                >
                  <Minus className="h-3 w-3" />
                </button>
                <span className="w-6 text-center font-mono text-xs font-bold text-slate-100">
                  {val}/3
                </span>
                <button
                  onClick={() => onUpdate(name, Math.min(3, val + 1))}
                  className="rounded p-0.5 text-slate-500 hover:bg-slate-800 hover:text-slate-200"
                >
                  <Plus className="h-3 w-3" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
