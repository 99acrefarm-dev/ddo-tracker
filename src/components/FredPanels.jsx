import React, { useState } from 'react';
import { Award, GitBranch, Plus, Minus, Trash2 } from 'lucide-react';

const HEROIC_AP_CAP = 80;

export function PastLivesCard({ pastLives }) {
  if (!pastLives) return null;
  const counts = pastLives.counts || { heroic: 0, racial: 0, iconic: 0, epic: 0, total: 0 };

  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Award className="h-4 w-4 text-amber-400" />
          <h3 className="text-sm font-bold text-slate-100">Past Lives (from Fred)</h3>
        </div>
        <div className="flex flex-wrap gap-1.5 font-mono text-[11px]">
          <Badge label={`Heroic ${counts.heroic}`} tone="sky" />
          {counts.racial > 0 && <Badge label={`Racial ${counts.racial}`} tone="emerald" />}
          <Badge label={`Iconic ${counts.iconic}`} tone="violet" />
          <Badge label={`Epic ${counts.epic}`} tone="amber" />
          <Badge label={`Total ${counts.total}`} tone="slate" />
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        <PastLifeGroup title="Heroic" items={pastLives.heroic || []} tone="sky" />
        <PastLifeGroup title="Iconic & Racial" items={[...(pastLives.iconic || []), ...(pastLives.racial || [])]} tone="violet" />
        <PastLifeGroup title="Epic" items={pastLives.epic || []} tone="amber" showSphere />
      </div>
    </section>
  );
}

function PastLifeGroup({ title, items, tone, showSphere }) {
  const toneText = {
    sky: 'text-sky-300',
    violet: 'text-violet-300',
    amber: 'text-amber-300',
  }[tone] || 'text-slate-300';

  return (
    <div className="rounded-xl border border-slate-800/80 bg-slate-950/60 p-3">
      <div className={`mb-2 text-[11px] font-bold uppercase tracking-wider ${toneText}`}>
        {title}
      </div>
      {items.length === 0 ? (
        <p className="text-xs text-slate-500">None recorded.</p>
      ) : (
        <ul className="space-y-1 text-xs">
          {items.map((item) => (
            <li key={`${title}-${item.did || item.name}`} className="flex items-center justify-between gap-2 text-slate-200">
              <span className="truncate">
                {item.name}
                {showSphere && item.sphere && (
                  <span className="ml-1.5 text-[10px] text-slate-500">({item.sphere})</span>
                )}
              </span>
              <span className="shrink-0 rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-300">
                ×{item.count}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Badge({ label, tone }) {
  const styles = {
    sky: 'border-sky-500/40 bg-sky-500/15 text-sky-200',
    emerald: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-200',
    violet: 'border-violet-500/40 bg-violet-500/15 text-violet-200',
    amber: 'border-amber-500/40 bg-amber-500/15 text-amber-200',
    slate: 'border-slate-700 bg-slate-800 text-slate-200',
  };
  return (
    <span className={`rounded-md border px-2 py-0.5 font-semibold ${styles[tone] || styles.slate}`}>
      {label}
    </span>
  );
}

export function EnhancementTreePlanner({ trees = [], onUpdateTrees }) {
  const [newTreeName, setNewTreeName] = useState('');
  const [newEnhNames, setNewEnhNames] = useState({});

  const totalApSpent = trees.reduce(
    (sum, t) => sum + (t.enhancements || []).reduce((s, e) => s + Number(e.apSpent || 0), 0),
    0
  );
  const apPct = Math.min(100, Math.round((totalApSpent / HEROIC_AP_CAP) * 100));

  const updateEnhRank = (treeIdx, enhIdx, delta) => {
    const next = trees.map((tree, ti) => {
      if (ti !== treeIdx) return tree;
      const enhancements = tree.enhancements.map((e, ei) => {
        if (ei !== enhIdx) return e;
        const max = Math.max(1, e.maxRanks || 1);
        const ranks = Math.max(0, Math.min(max, (e.ranks || 0) + delta));
        const costPerRank = e.ranks > 0 ? Math.max(1, Math.round((e.apSpent || e.ranks) / e.ranks)) : 1;
        return { ...e, ranks, apSpent: ranks * costPerRank };
      }).filter((e) => e.ranks > 0);
      return {
        ...tree,
        enhancements,
        apSpent: enhancements.reduce((s, e) => s + Number(e.apSpent || 0), 0),
      };
    });
    onUpdateTrees(next);
  };

  const addEnhancement = (treeIdx) => {
    const name = (newEnhNames[treeIdx] || '').trim();
    if (!name) return;
    const next = trees.map((tree, ti) => {
      if (ti !== treeIdx) return tree;
      const enhancements = [
        ...(tree.enhancements || []),
        { did: `plan-${Date.now()}`, name, ranks: 1, maxRanks: 3, apSpent: 1, selection: null },
      ];
      return {
        ...tree,
        enhancements,
        apSpent: enhancements.reduce((s, e) => s + Number(e.apSpent || 0), 0),
      };
    });
    setNewEnhNames((prev) => ({ ...prev, [treeIdx]: '' }));
    onUpdateTrees(next);
  };

  const addTree = () => {
    const name = newTreeName.trim();
    if (!name) return;
    onUpdateTrees([...trees, { did: `tree-${Date.now()}`, name, apSpent: 0, targetAp: 0, enhancements: [] }]);
    setNewTreeName('');
  };

  const removeTree = (treeIdx) => {
    onUpdateTrees(trees.filter((_, idx) => idx !== treeIdx));
  };

  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
      <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <GitBranch className="h-4 w-4 text-violet-400" />
          <h3 className="text-sm font-bold text-slate-100">Enhancement Tree Planner</h3>
        </div>
        <div className="flex items-center gap-3 text-xs">
          <span className="font-mono font-semibold text-violet-200">
            {totalApSpent} / {HEROIC_AP_CAP} AP
          </span>
          <div className="h-2 w-28 overflow-hidden rounded-full bg-slate-800">
            <div
              className={`h-full rounded-full transition-all ${totalApSpent > HEROIC_AP_CAP ? 'bg-rose-500' : 'bg-violet-500'}`}
              style={{ width: `${apPct}%` }}
            />
          </div>
          <span className="font-mono text-slate-400">
            {Math.max(0, HEROIC_AP_CAP - totalApSpent)} left
          </span>
        </div>
      </div>

      <div className="grid gap-3 lg:grid-cols-2">
        {trees.map((tree, treeIdx) => (
          <div key={tree.did || tree.name} className="rounded-xl border border-slate-800/80 bg-slate-950/60 p-3">
            <div className="mb-2 flex items-center justify-between gap-2">
              <div>
                <h4 className="text-sm font-bold text-slate-100">{tree.name}</h4>
                <span className="font-mono text-[11px] text-violet-300">
                  {tree.apSpent} AP spent
                </span>
              </div>
              <button
                onClick={() => removeTree(treeIdx)}
                className="rounded-md p-1 text-slate-500 hover:bg-slate-800 hover:text-rose-300"
                title="Remove tree"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>

            <ul className="mb-2.5 max-h-64 space-y-1 overflow-y-auto pr-1 text-xs">
              {(tree.enhancements || []).map((enh, enhIdx) => (
                <li
                  key={`${treeIdx}-${enh.did || enh.name}-${enhIdx}`}
                  className="flex items-center justify-between gap-2 rounded-lg border border-slate-800/60 bg-slate-900/70 px-2.5 py-1.5"
                >
                  <div className="min-w-0">
                    <span className="font-medium text-slate-200">{enh.name}</span>
                    {enh.selection && (
                      <span className="ml-1.5 rounded bg-violet-500/20 px-1.5 py-0.5 text-[10px] text-violet-200">
                        {enh.selection}
                      </span>
                    )}
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5 font-mono text-[11px]">
                    <span className="text-slate-400">{enh.apSpent} AP</span>
                    <button
                      onClick={() => updateEnhRank(treeIdx, enhIdx, -1)}
                      className="rounded bg-slate-800 p-0.5 text-slate-300 hover:bg-slate-700"
                      title="Decrease rank"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="w-8 text-center text-slate-200">
                      {enh.ranks}/{enh.maxRanks}
                    </span>
                    <button
                      onClick={() => updateEnhRank(treeIdx, enhIdx, 1)}
                      className="rounded bg-slate-800 p-0.5 text-slate-300 hover:bg-slate-700"
                      title="Increase rank"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>

            <div className="flex gap-1.5">
              <input
                type="text"
                value={newEnhNames[treeIdx] || ''}
                onChange={(e) => setNewEnhNames((prev) => ({ ...prev, [treeIdx]: e.target.value }))}
                onKeyDown={(e) => e.key === 'Enter' && addEnhancement(treeIdx)}
                placeholder="Add planned enhancement..."
                className="flex-1 rounded-lg border border-slate-700/80 bg-slate-900 px-2.5 py-1 text-xs text-slate-100 placeholder-slate-500 outline-none focus:border-violet-500/60"
              />
              <button
                onClick={() => addEnhancement(treeIdx)}
                className="inline-flex items-center gap-1 rounded-lg border border-violet-500/40 bg-violet-500/15 px-2.5 py-1 text-xs font-semibold text-violet-200 hover:bg-violet-500/25"
              >
                <Plus className="h-3 w-3" />
                Add
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-3 flex gap-2">
        <input
          type="text"
          value={newTreeName}
          onChange={(e) => setNewTreeName(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && addTree()}
          placeholder="Add another enhancement tree (e.g., Falconry)..."
          className="max-w-sm flex-1 rounded-lg border border-slate-700/80 bg-slate-950 px-3 py-1.5 text-xs text-slate-100 placeholder-slate-500 outline-none focus:border-violet-500/60"
        />
        <button
          onClick={addTree}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-700"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Tree
        </button>
      </div>
    </section>
  );
}
