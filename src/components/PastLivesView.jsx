import React, { useMemo } from 'react';
import { Award, BookOpen, CheckCircle2, Sparkles, Star, Minus, Plus } from 'lucide-react';
import {
  HEROIC_PAST_LIVES,
  RACIAL_PAST_LIVES,
  ICONIC_PAST_LIVES,
  EPIC_PAST_LIVES,
  REMNANT_TOMES,
} from '../data/pastLivesData.js';

const SPHERES = ['Arcane', 'Divine', 'Martial', 'Primal'];

export default function PastLivesView({
  build,
  pastLives,
  onUpdatePastLife,
  remnantTomes = {},
  onUpdateRemnantTome,
}) {
  // Prefer Fred-synced Epic details when available, else allow manual tracking
  const epicCountMap = useMemo(() => {
    const map = {};
    for (const e of build?.pastLives?.epic || []) {
      map[e.name] = e.count;
    }
    return map;
  }, [build]);

  const heroicCompleted = useMemo(
    () => HEROIC_PAST_LIVES.filter((h) => (pastLives?.heroic?.[h.name] || 0) > 0),
    [pastLives]
  );
  const heroicRemaining = useMemo(
    () => HEROIC_PAST_LIVES.filter((h) => (pastLives?.heroic?.[h.name] || 0) === 0),
    [pastLives]
  );
  const heroicTotalStacks = useMemo(
    () => HEROIC_PAST_LIVES.reduce((sum, h) => sum + (pastLives?.heroic?.[h.name] || 0), 0),
    [pastLives]
  );
  const racialTotalStacks = useMemo(
    () => RACIAL_PAST_LIVES.reduce((sum, r) => sum + (pastLives?.racial?.[r.name] || 0), 0),
    [pastLives]
  );
  const iconicTotalStacks = useMemo(
    () => ICONIC_PAST_LIVES.reduce((sum, ic) => sum + (pastLives?.iconic?.[ic.name] || 0), 0),
    [pastLives]
  );
  const epicTotalStacks = useMemo(() => {
    const fromFred = (build?.pastLives?.epic || []).reduce((s, e) => s + (e.count || 0), 0);
    return fromFred || Number(pastLives?.epic || 0);
  }, [build, pastLives]);

  const totalPastLives = heroicTotalStacks + racialTotalStacks + iconicTotalStacks + epicTotalStacks;
  const abilityTomes = build?.tomes || {};
  const skillTomes = build?.skillTomes || [];
  const specialTomes = build?.specialTomes || { universalAp: [], destinyAp: [] };

  return (
    <div className="space-y-5">
      {/* Top Summary Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        <SummaryCard
          label="Completionist"
          value={`${heroicCompleted.length} / ${HEROIC_PAST_LIVES.length}`}
          sub={heroicRemaining.length === 0 ? 'Unlocked!' : `${heroicRemaining.length} class(es) left`}
          tone={heroicRemaining.length === 0 ? 'emerald' : 'amber'}
        />
        <SummaryCard label="Heroic" value={heroicTotalStacks} sub={`${heroicCompleted.length} unique`} tone="sky" />
        <SummaryCard label="Racial" value={racialTotalStacks} sub={`${Math.floor(racialTotalStacks / 3)} Racial AP`} tone="emerald" />
        <SummaryCard label="Iconic" value={iconicTotalStacks} sub="Passive + stance" tone="violet" />
        <SummaryCard label="Epic" value={epicTotalStacks} sub={`${totalPastLives} total PLs`} tone="amber" />
      </div>

      {/* Still Needed for Heroic Completionist */}
      {heroicRemaining.length > 0 ? (
        <section className="rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4">
          <div className="mb-2 flex items-center gap-2 text-sm font-bold text-amber-300">
            <Star className="h-4 w-4" />
            Still Needed for Heroic Completionist ({heroicRemaining.length})
          </div>
          <div className="flex flex-wrap gap-2">
            {heroicRemaining.map((h) => (
              <button
                key={h.name}
                onClick={() => onUpdatePastLife('heroic', h.name, 1)}
                className="rounded-lg border border-amber-500/30 bg-slate-950/60 px-2.5 py-1 text-xs font-medium text-amber-200 transition hover:bg-amber-500/20"
                title={`Click to mark 1× ${h.name} complete`}
              >
                {h.name}
              </button>
            ))}
          </div>
        </section>
      ) : (
        <section className="flex items-center gap-2 rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-4 text-sm font-bold text-emerald-300">
          <CheckCircle2 className="h-5 w-5" />
          Heroic Completionist Unlocked! (+2 to all Abilities & Skills)
        </section>
      )}

      {/* Tomes Used Across Lives */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
        <div className="mb-3 flex items-center gap-2">
          <BookOpen className="h-4 w-4 text-sky-400" />
          <h3 className="text-sm font-bold text-slate-100">Tomes Used Across Lives</h3>
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          {/* Ability & AP Tomes */}
          <div className="rounded-xl border border-slate-800/80 bg-slate-950/60 p-3">
            <div className="mb-2 text-[11px] font-bold uppercase tracking-wider text-sky-300">
              Ability & Special AP Tomes
            </div>
            <div className="grid grid-cols-3 gap-2">
              {['STR', 'DEX', 'CON', 'INT', 'WIS', 'CHA'].map((stat) => (
                <div key={stat} className="rounded-lg border border-slate-800 bg-slate-900/80 px-2 py-1.5 text-center">
                  <div className="text-[10px] font-semibold text-slate-400">{stat}</div>
                  <div className="font-mono text-sm font-bold text-sky-200">+{abilityTomes[stat] ?? 0}</div>
                </div>
              ))}
            </div>
            {(specialTomes.universalAp?.length > 0 || specialTomes.destinyAp?.length > 0) && (
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {specialTomes.universalAp?.map((name) => (
                  <span key={`u-${name}`} className="rounded bg-violet-500/20 px-2 py-0.5 text-[10px] font-semibold text-violet-200">
                    Universal AP: {name}
                  </span>
                ))}
                {specialTomes.destinyAp?.map((name) => (
                  <span key={`d-${name}`} className="rounded bg-amber-500/20 px-2 py-0.5 text-[10px] font-semibold text-amber-200">
                    Destiny AP: {name}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Skill Tomes (from Fred) */}
          <div className="rounded-xl border border-slate-800/80 bg-slate-950/60 p-3">
            <div className="mb-2 text-[11px] font-bold uppercase tracking-wider text-emerald-300">
              Skill Tomes {skillTomes.length > 0 ? `(${skillTomes.length})` : ''}
            </div>
            {skillTomes.length === 0 ? (
              <p className="text-xs text-slate-500">Sync a .fredbuild file on the Build tab to auto-load your Skill Tomes.</p>
            ) : (
              <div className="grid grid-cols-2 gap-1.5 text-xs">
                {skillTomes.map((t) => (
                  <div key={t.name} className="flex items-center justify-between rounded-lg border border-slate-800/60 bg-slate-900/70 px-2 py-1">
                    <span className="truncate text-slate-300">{t.name}</span>
                    <span className="font-mono font-bold text-emerald-300">+{t.value}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Mysterious Remnant Tomes */}
          <div className="rounded-xl border border-slate-800/80 bg-slate-950/60 p-3">
            <div className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-rose-300">
              <Sparkles className="h-3.5 w-3.5" />
              Mysterious Remnant Tomes
            </div>
            <div className="max-h-48 space-y-1.5 overflow-y-auto pr-1 text-xs">
              {REMNANT_TOMES.map((t) => {
                const val = Number(remnantTomes[t.key] || 0);
                return (
                  <div key={t.key} className="flex items-center justify-between gap-2 rounded-lg border border-slate-800/60 bg-slate-900/70 px-2 py-1">
                    <span className="truncate text-slate-300" title={t.desc}>{t.name}</span>
                    <div className="flex shrink-0 items-center gap-1 font-mono">
                      <button
                        onClick={() => onUpdateRemnantTome?.(t.key, Math.max(0, val - 1))}
                        className="rounded bg-slate-800 p-0.5 text-slate-300 hover:bg-slate-700"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="w-10 text-center font-bold text-rose-200">
                        +{val}
                      </span>
                      <button
                        onClick={() => onUpdateRemnantTome?.(t.key, Math.min(t.max, val + 1))}
                        className="rounded bg-slate-800 p-0.5 text-slate-300 hover:bg-slate-700"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Heroic Past Lives Grid */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
        <div className="mb-3 flex items-center gap-2">
          <Award className="h-4 w-4 text-sky-400" />
          <h3 className="text-sm font-bold text-slate-100">Heroic Past Lives (15 Classes)</h3>
        </div>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {HEROIC_PAST_LIVES.map((item) => {
            const count = pastLives?.heroic?.[item.name] || 0;
            return (
              <PastLifeTile
                key={item.name}
                name={item.name}
                bonus={item.bonus}
                count={count}
                accent="sky"
                onSetCount={(n) => onUpdatePastLife('heroic', item.name, n)}
              />
            );
          })}
        </div>
      </section>

      {/* Epic Past Lives by Sphere */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Award className="h-4 w-4 text-amber-400" />
            <h3 className="text-sm font-bold text-slate-100">Epic Past Lives by Sphere</h3>
          </div>
          <span className="text-[11px] text-slate-400">Auto-populated from Fred sync</span>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          {SPHERES.map((sphere) => {
            const items = EPIC_PAST_LIVES.filter((e) => e.sphere === sphere);
            const sphereTotal = items.reduce((s, e) => s + (epicCountMap[e.name] || 0), 0);
            return (
              <div key={sphere} className="rounded-xl border border-slate-800/80 bg-slate-950/60 p-3">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-amber-300">{sphere}</span>
                  <span className="font-mono text-[11px] text-slate-400">{sphereTotal} / 12</span>
                </div>
                <div className="space-y-1.5">
                  {items.map((item) => {
                    const count = epicCountMap[item.name] || 0;
                    return (
                      <div key={item.name} className={`rounded-lg border px-2.5 py-1.5 text-xs ${count > 0 ? 'border-amber-500/40 bg-amber-500/10' : 'border-slate-800/60 bg-slate-900/60'}`}>
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-slate-100">{item.name}</span>
                          <span className={`font-mono text-[11px] font-bold ${count > 0 ? 'text-amber-300' : 'text-slate-600'}`}>
                            {count}/3
                          </span>
                        </div>
                        <p className="mt-0.5 text-[11px] text-slate-400">{item.bonus}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Iconic & Racial Past Lives */}
      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
          <h3 className="mb-3 text-sm font-bold text-violet-300">Iconic Past Lives</h3>
          <div className="grid gap-2 sm:grid-cols-2">
            {ICONIC_PAST_LIVES.map((item) => (
              <PastLifeTile
                key={item.name}
                name={item.name}
                bonus={item.bonus}
                count={pastLives?.iconic?.[item.name] || 0}
                accent="violet"
                onSetCount={(n) => onUpdatePastLife('iconic', item.name, n)}
              />
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
          <h3 className="mb-3 text-sm font-bold text-emerald-300">Racial Past Lives</h3>
          <div className="grid gap-2 sm:grid-cols-2">
            {RACIAL_PAST_LIVES.map((item) => (
              <PastLifeTile
                key={item.name}
                name={item.name}
                bonus={item.bonus}
                count={pastLives?.racial?.[item.name] || 0}
                accent="emerald"
                onSetCount={(n) => onUpdatePastLife('racial', item.name, n)}
              />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

function PastLifeTile({ name, bonus, count, accent, onSetCount }) {
  const activeBorder = {
    sky: 'border-sky-500/40 bg-sky-500/10',
    violet: 'border-violet-500/40 bg-violet-500/10',
    emerald: 'border-emerald-500/40 bg-emerald-500/10',
  }[accent];

  return (
    <div className={`rounded-xl border p-2.5 text-xs ${count > 0 ? activeBorder : 'border-slate-800/80 bg-slate-950/60'}`}>
      <div className="flex items-center justify-between gap-2">
        <span className="font-semibold text-slate-100">{name}</span>
        <div className="flex gap-0.5 font-mono text-[10px]">
          {[0, 1, 2, 3].map((n) => (
            <button
              key={n}
              onClick={() => onSetCount(n)}
              className={`h-5 w-5 rounded transition ${
                count === n
                  ? 'bg-slate-100 font-bold text-slate-950'
                  : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
              }`}
            >
              {n}
            </button>
          ))}
        </div>
      </div>
      <p className="mt-1 text-[11px] text-slate-400">{bonus}</p>
    </div>
  );
}

function SummaryCard({ label, value, sub, tone }) {
  const styles = {
    amber: 'border-amber-500/40 bg-amber-500/10 text-amber-300',
    sky: 'border-sky-500/40 bg-sky-500/10 text-sky-300',
    emerald: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300',
    violet: 'border-violet-500/40 bg-violet-500/10 text-violet-300',
  };
  return (
    <div className={`rounded-xl border px-3.5 py-2.5 ${styles[tone]}`}>
      <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">{label}</div>
      <div className="mt-0.5 font-mono text-xl font-bold">{value}</div>
      <div className="text-[11px] text-slate-400">{sub}</div>
    </div>
  );
}
