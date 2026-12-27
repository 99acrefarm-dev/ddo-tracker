import React, { useRef } from 'react';
import { Crown, Download, Upload, RotateCcw, Minus, Plus, Compass, Layers, Shield, UserCheck, LayoutDashboard, BookOpen, Award } from 'lucide-react';
import { calcDDOPoints } from '../utils/favorMath.js';

export default function Header({
  character,
  displayLife,
  onLevelChange,
  totalFavor,
  favorGoal,
  totalMaxFavor,
  completedQuests,
  totalQuests,
  activeTab,
  setActiveTab,
  onExport,
  onImport,
  onOpenTR,
  activeGearTier,
  heroicUniqueCount,
  manualUnclaimedCount = 0,
}) {
  const fileRef = useRef(null);
  const pct = Math.min(100, Math.round((totalFavor / favorGoal) * 100));
  const ddoPts = calcDDOPoints(totalFavor);

  const handleFile = (e) => {
    const file = e.target.files?.[0];
    if (file) onImport(file);
    e.target.value = '';
  };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-800/90 bg-slate-950/90 backdrop-blur-md">
      <div className="mx-auto max-w-[1440px] px-4 py-3 sm:px-6">
        {/* Top Row: Identity + Favor Meter + Actions */}
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {/* Character Identity & Level Stepper */}
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-amber-500/40 bg-gradient-to-br from-amber-500/20 to-amber-700/10 text-amber-400 shadow-lg shadow-amber-900/20">
              <Crown className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="truncate text-lg font-bold tracking-tight text-slate-100">
                  {character.name}
                </h1>
                <span className="rounded-md border border-slate-700 bg-slate-800/80 px-1.5 py-0.5 font-mono text-[11px] font-medium text-slate-300">
                  Life #{displayLife ?? character.life}
                </span>
              </div>
              <p className="truncate text-xs text-slate-400">
                {character.race} •{' '}
                {/^\d+\s+[A-Za-z ]+$/.test(String(character.classSplit || ''))
                  ? `${Math.min(20, character.level)} ${String(character.classSplit).replace(/^\d+\s+/, '').trim()}`
                  : character.classSplit}
              </p>
            </div>

            {/* Level Stepper */}
            <div className="ml-2 flex items-center gap-1 rounded-xl border border-slate-700/80 bg-slate-900/90 px-2 py-1">
              <button
                onClick={() => onLevelChange(Math.max(1, character.level - 1))}
                className="rounded-md p-1 text-slate-400 transition hover:bg-slate-800 hover:text-slate-100"
                title="Decrease level"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <div className="flex flex-col items-center px-1.5 leading-none">
                <span className="text-[9px] font-semibold uppercase tracking-wider text-slate-500">
                  LVL
                </span>
                <span className="font-mono text-base font-bold text-amber-300">
                  {character.level}
                </span>
              </div>
              <button
                onClick={() => onLevelChange(Math.min(36, character.level + 1))}
                className="rounded-md p-1 text-slate-400 transition hover:bg-slate-800 hover:text-slate-100"
                title="Increase level"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Favor Goal Progress Bar */}
          <div className="flex-1 lg:mx-8 lg:max-w-xl">
            <div className="mb-1 flex items-center justify-between text-xs">
              <div className="flex items-center gap-2 font-mono font-semibold text-amber-300">
                <span>
                  {totalFavor.toLocaleString()} / {favorGoal.toLocaleString()} Favor
                </span>
                <span className="text-[11px] font-normal text-slate-500">
                  ({totalMaxFavor.toLocaleString()} max)
                </span>
              </div>
              <div className="flex items-center gap-2 font-mono text-xs">
                <span className="text-slate-300">{pct}%</span>
                <span className="text-slate-600">•</span>
                <span className="text-emerald-400">{ddoPts.toLocaleString()} DDO Pts</span>
              </div>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800/90 p-[1px]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-amber-600 via-amber-400 to-yellow-300 transition-all duration-300"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2">
            <button
              onClick={onExport}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-900 px-2.5 py-2 text-xs font-medium text-slate-200 transition hover:border-slate-600 hover:bg-slate-800"
              title="Export Backup JSON"
            >
              <Download className="h-4 w-4 text-slate-400" />
              <span className="hidden sm:inline">Export</span>
            </button>
            <button
              onClick={() => fileRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-900 px-2.5 py-2 text-xs font-medium text-sky-300 transition hover:border-sky-500/40 hover:bg-slate-800"
              title="Import Backup JSON (supports old Google Site backups!)"
            >
              <Upload className="h-4 w-4" />
              <span className="hidden sm:inline">Import</span>
            </button>
            <input
              ref={fileRef}
              type="file"
              accept=".json,application/json"
              className="hidden"
              onChange={handleFile}
            />
            <button
              onClick={onOpenTR}
              className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-amber-500 to-yellow-400 px-3 py-2 text-xs font-bold text-slate-950 shadow-md shadow-amber-500/20 transition hover:brightness-110"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              TR Reset
            </button>
          </div>
        </div>

        {/* Navigation Row: Hub -> Build -> 3 Core Categories (Leveling, Favor, Gear) */}
        <nav className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-800/70 pt-2.5">
          <NavPill
            active={activeTab === 'hub'}
            onClick={() => setActiveTab('hub')}
            icon={LayoutDashboard}
            label="Hub"
            badge="Home"
            accent="amber"
          />
          <NavPill
            active={activeTab === 'build'}
            onClick={() => setActiveTab('build')}
            icon={UserCheck}
            label="Build"
            badge={`Lvl ${character.level}`}
            accent="violet"
          />

          <div className="mx-1 hidden h-5 w-px bg-slate-800 sm:block" />

          {/* 3 Tabbed Categories off Build */}
          <NavPill
            active={activeTab === 'leveling'}
            onClick={() => setActiveTab('leveling')}
            icon={Layers}
            label="Leveling"
            badge={`${heroicUniqueCount}/15 PL`}
            accent="sky"
          />
          <NavPill
            active={activeTab === 'favor'}
            onClick={() => setActiveTab('favor')}
            icon={Compass}
            label="Favor"
            badge={`${completedQuests}/${totalQuests}`}
            accent="amber"
            priority
          />
          <NavPill
            active={activeTab === 'gear'}
            onClick={() => setActiveTab('gear')}
            icon={Shield}
            label="Gear"
            badge={activeGearTier || 'ML 1–3'}
            accent="emerald"
          />
          <NavPill
            active={activeTab === 'manual'}
            onClick={() => setActiveTab('manual')}
            icon={BookOpen}
            label="Manual"
            badge={manualUnclaimedCount > 0 ? `${manualUnclaimedCount} ready` : 'MM'}
            accent="rose"
            priority={manualUnclaimedCount > 0}
          />
          <NavPill
            active={activeTab === 'pastlives'}
            onClick={() => setActiveTab('pastlives')}
            icon={Award}
            label="Past Lives"
            badge={`${heroicUniqueCount}/15`}
            accent="amber"
          />
        </nav>
      </div>
    </header>
  );
}

function NavPill({ active, onClick, icon: Icon, label, badge, accent, priority }) {
  const activeStyles = {
    amber: 'border-amber-500/60 bg-amber-500/15 text-amber-200 shadow-sm shadow-amber-900/30',
    violet: 'border-violet-500/60 bg-violet-500/15 text-violet-200 shadow-sm shadow-violet-900/30',
    sky: 'border-sky-500/60 bg-sky-500/15 text-sky-200 shadow-sm shadow-sky-900/30',
    emerald: 'border-emerald-500/60 bg-emerald-500/15 text-emerald-200 shadow-sm shadow-emerald-900/30',
    rose: 'border-rose-500/60 bg-rose-500/15 text-rose-200 shadow-sm shadow-rose-900/30',
  };

  return (
    <button
      onClick={onClick}
      className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-1.5 text-sm font-semibold transition ${
        active
          ? activeStyles[accent]
          : 'border-slate-800 bg-slate-900/60 text-slate-400 hover:border-slate-700 hover:text-slate-200'
      }`}
    >
      <Icon className="h-4 w-4" />
      <span>{label}</span>
      {priority && !active && (
        <span className="h-1.5 w-1.5 rounded-full bg-amber-400" title="Active priority goal" />
      )}
      <span
        className={`rounded-md px-1.5 py-0.5 font-mono text-[11px] ${
          active ? 'bg-slate-950/50 text-current' : 'bg-slate-800/80 text-slate-400'
        }`}
      >
        {badge}
      </span>
    </button>
  );
}
