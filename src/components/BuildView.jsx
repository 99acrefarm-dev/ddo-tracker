import React, { useRef, useState } from 'react';
import {
  UserCheck,
  Sparkles,
  BookOpen,
  FileText,
  Edit3,
  Check,
  ArrowRight,
  Compass,
  Layers,
  Shield,
  Plus,
  Upload,
  FolderSync,
} from 'lucide-react';
import { DARK_GIFTS, PRESET_BUILDS, SAMPLE_DDOBUILDER_EXPORT } from '../data/appData.js';
import { parseDDOBuildText } from '../utils/ddoBuilderParser.js';
import { parseFredBuildJson } from '../utils/fredParser.js';
import { PastLivesCard, EnhancementTreePlanner } from './FredPanels.jsx';
import MiniBuilderPanel from './MiniBuilderPanel.jsx';

export default function BuildView({
  character,
  onUpdateCharacter,
  build,
  onUpdateBuild,
  onLoadBuild,
  onJumpToTab,
  totalFavor,
  favorGoal,
  completedQuests,
  totalQuests,
  heroicUniqueCount,
  activeGearTier,
  fredFolderConnected = false,
  fredSyncing = false,
  onSyncFredFolder,
  onChangeFredFolder,
  onImportFredParsed,
}) {
  const [editing, setEditing] = useState(false);
  const [showLibrary, setShowLibrary] = useState(false);
  const [showImport, setShowImport] = useState(false);
  const [importText, setImportText] = useState('');
  const [importError, setImportError] = useState('');
  const fredInputRef = useRef(null);

  const handleImportFredFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const parsed = parseFredBuildJson(await file.text());
      if (onImportFredParsed) {
        onImportFredParsed(parsed);
      } else {
        onUpdateCharacter({ ...character, ...parsed.characterPatch });
        onLoadBuild({
          ...parsed.build,
          reaperPoints: build.reaperPoints || 0,
          darkGift: build.darkGift || 'None',
        });
      }
      setImportError('');
    } catch (err) {
      setImportError(err?.message || 'Failed to parse .fredbuild file.');
      setShowImport(true);
    }
  };

  const handleImportBuild = () => {
    const parsed = parseDDOBuildText(importText);
    if (!parsed) {
      setImportError('Paste a DDOBuilder or forum build export first.');
      return;
    }
    onLoadBuild({
      ...parsed,
      tomes: build.tomes || { STR: 2, DEX: 2, CON: 2, INT: 2, WIS: 2, CHA: 2 },
      reaperPoints: build.reaperPoints || 0,
      darkGift: build.darkGift || 'None',
    });
    setImportText('');
    setImportError('');
    setShowImport(false);
  };

  const statKeys = ['STR', 'DEX', 'CON', 'INT', 'WIS', 'CHA'];
  const favorPct = Math.min(100, Math.round((totalFavor / favorGoal) * 100));

  return (
    <div className="space-y-5">
      {/* Build Hero Banner */}
      <section className="rounded-2xl border border-slate-800 bg-gradient-to-br from-slate-900 via-slate-900/95 to-violet-950/30 p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full border border-violet-500/40 bg-violet-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-violet-200">
                <UserCheck className="h-3 w-3" />
                Active Build
              </span>
              {build.playstyle && (
                <span className="rounded-full border border-slate-700 bg-slate-800/80 px-2.5 py-0.5 text-[11px] text-slate-300">
                  {build.playstyle}
                </span>
              )}
              {build.darkGift && build.darkGift !== 'None' && (
                <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 text-[11px] text-amber-300">
                  Dark Gift: {build.darkGift}
                </span>
              )}
            </div>

            {editing ? (
              <div className="grid gap-2 sm:grid-cols-2">
                <input
                  value={build.name || ''}
                  onChange={(e) => onUpdateBuild({ ...build, name: e.target.value })}
                  className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-base font-bold text-slate-100 outline-none focus:border-violet-500"
                  placeholder="Build Name"
                />
                <input
                  value={character.name || ''}
                  onChange={(e) => onUpdateCharacter({ ...character, name: e.target.value })}
                  className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-sm text-slate-100 outline-none focus:border-amber-500"
                  placeholder="Character Name"
                />
                <input
                  value={character.race || ''}
                  onChange={(e) => onUpdateCharacter({ ...character, race: e.target.value })}
                  className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-200 outline-none"
                  placeholder="Race"
                />
                <input
                  value={character.classSplit || ''}
                  onChange={(e) => onUpdateCharacter({ ...character, classSplit: e.target.value })}
                  className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-200 outline-none"
                  placeholder="Class Split"
                />
              </div>
            ) : (
              <>
                <h2 className="text-2xl font-bold tracking-tight text-slate-100">
                  {build.name}
                </h2>
                <p className="text-sm text-slate-400">
                  <strong className="text-slate-200">{character.name}</strong> • Life #{character.life} •{' '}
                  {character.race} • {character.classSplit} • {build.alignment || 'Neutral'}
                </p>
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setShowLibrary((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800"
            >
              <BookOpen className="h-3.5 w-3.5 text-amber-400" />
              Build Library ({PRESET_BUILDS.length})
            </button>
            {onSyncFredFolder && (
              <div className="inline-flex items-center gap-1">
                <button
                  onClick={onSyncFredFolder}
                  disabled={fredSyncing}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-violet-500/50 bg-violet-500/20 px-3 py-1.5 text-xs font-semibold text-violet-200 hover:bg-violet-500/30 disabled:opacity-50"
                  title="One-click sync newest *.fredbuild from Fred's builds folder"
                >
                  <FolderSync className="h-3.5 w-3.5" />
                  {fredSyncing ? 'Syncing…' : fredFolderConnected ? 'Sync Fred Folder' : 'Connect Fred Folder'}
                </button>
                {fredFolderConnected && onChangeFredFolder && (
                  <button
                    onClick={onChangeFredFolder}
                    disabled={fredSyncing}
                    className="rounded-lg border border-slate-700 bg-slate-900 px-2 py-1.5 text-xs font-medium text-slate-400 hover:bg-slate-800 hover:text-slate-200"
                    title="Pick a different Fred folder"
                  >
                    Change
                  </button>
                )}
              </div>
            )}
            <button
              onClick={() => fredInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-violet-500/40 bg-violet-500/15 px-3 py-1.5 text-xs font-semibold text-violet-200 hover:bg-violet-500/25"
              title="Import a *.fredbuild file exported by Dungeon Helper's Fred plugin"
            >
              <Upload className="h-3.5 w-3.5" />
              Import .fredbuild
            </button>
            <input
              ref={fredInputRef}
              type="file"
              accept=".fredbuild,.json,application/json"
              className="hidden"
              onChange={handleImportFredFile}
            />
            <button
              onClick={() => setShowImport((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-sky-300 hover:bg-slate-800"
            >
              <FileText className="h-3.5 w-3.5" />
              Import DDOBuilder
            </button>
            <button
              onClick={() => setEditing((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                editing
                  ? 'border-emerald-500/50 bg-emerald-500/20 text-emerald-200'
                  : 'border-slate-700 bg-slate-900 text-slate-200 hover:bg-slate-800'
              }`}
            >
              {editing ? <Check className="h-3.5 w-3.5" /> : <Edit3 className="h-3.5 w-3.5" />}
              {editing ? 'Done Editing' : 'Edit Build'}
            </button>
          </div>
        </div>

        {/* 3 Pillar Quick-Jump Cards off Build */}
        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          <PillarCard
            icon={Layers}
            title="Leveling"
            metric={`Level ${character.level}`}
            sub={`${heroicUniqueCount}/15 Heroic Unique Past Lives`}
            cta="Open Leveling Plan"
            accent="sky"
            onClick={() => onJumpToTab('leveling')}
          />
          <PillarCard
            icon={Compass}
            title="Favor (Priority Goal)"
            metric={`${totalFavor.toLocaleString()} / ${favorGoal.toLocaleString()}`}
            sub={`${favorPct}% • ${completedQuests}/${totalQuests} verified quests`}
            cta="Open Favor Tracker"
            accent="amber"
            onClick={() => onJumpToTab('favor')}
            highlight
          />
          <PillarCard
            icon={Shield}
            title="Gear & TR Cache"
            metric={activeGearTier || 'ML 1–3'}
            sub="8 ML tiers × 14 equipment slots"
            cta="Open Gear Sets"
            accent="emerald"
            onClick={() => onJumpToTab('gear')}
          />
        </div>
      </section>

      {/* Build Library Drawer */}
      {showLibrary && (
        <section className="rounded-2xl border border-amber-500/30 bg-slate-900/90 p-4">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-bold text-amber-300">Preset Build Library</h3>
            <button onClick={() => setShowLibrary(false)} className="text-xs text-slate-400 hover:text-slate-200">
              Close
            </button>
          </div>
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {PRESET_BUILDS.map((pb) => {
              const isActive = build.id === pb.id;
              return (
                <button
                  key={pb.id}
                  onClick={() => {
                    onLoadBuild(pb);
                    onUpdateCharacter({
                      ...character,
                      race: pb.race || character.race,
                      classSplit: pb.classSplit || character.classSplit,
                    });
                    setShowLibrary(false);
                  }}
                  className={`rounded-xl border p-3 text-left transition ${
                    isActive
                      ? 'border-violet-500/60 bg-violet-500/15'
                      : 'border-slate-800 bg-slate-950/70 hover:border-slate-600'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm font-semibold text-slate-100">{pb.name}</span>
                    {isActive && (
                      <span className="shrink-0 rounded bg-violet-500/30 px-1.5 py-0.5 text-[10px] font-bold text-violet-200">
                        ACTIVE
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-slate-400">
                    {pb.race} • {pb.classSplit}
                  </p>
                  {pb.playstyle && (
                    <p className="mt-1 text-[11px] text-amber-300/80">{pb.playstyle}</p>
                  )}
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Import DDOBuilder Drawer */}
      {showImport && (
        <section className="rounded-2xl border border-sky-500/30 bg-slate-900/90 p-4">
          <div className="mb-2 flex items-center justify-between">
            <h3 className="text-sm font-bold text-sky-300">Import DDOBuilder / Forum Text</h3>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setImportText(SAMPLE_DDOBUILDER_EXPORT)}
                className="text-xs text-slate-400 underline hover:text-slate-200"
              >
                Load Sample
              </button>
              <button onClick={() => setShowImport(false)} className="text-xs text-slate-400 hover:text-slate-200">
                Close
              </button>
            </div>
          </div>
          <textarea
            value={importText}
            onChange={(e) => setImportText(e.target.value)}
            rows={7}
            placeholder="Paste a DDOBuilder export (Name, Race, Class, Alignment, Stats, Level 1–36 feats, Enhancements, Destinies)..."
            className="w-full rounded-xl border border-slate-700 bg-slate-950 p-3 font-mono text-xs text-slate-200 placeholder-slate-500 outline-none focus:border-sky-500"
          />
          {importError && <p className="mt-1.5 text-xs text-rose-400">{importError}</p>}
          <div className="mt-3 flex justify-end">
            <button
              onClick={handleImportBuild}
              className="inline-flex items-center gap-1.5 rounded-lg bg-sky-500 px-3.5 py-1.5 text-xs font-bold text-slate-950 hover:bg-sky-400"
            >
              <Plus className="h-3.5 w-3.5" />
              Parse & Load Build
            </button>
          </div>
        </section>
      )}

      {/* Stats + Enhancements + Destinies Grid */}
      <div className="grid gap-4 lg:grid-cols-3">
        {/* Base Stats & Tomes */}
        <section className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="flex items-center gap-2 text-sm font-bold text-slate-100">
              <Sparkles className="h-4 w-4 text-amber-400" />
              Ability Scores & Tomes
            </h3>
            <span className="font-mono text-[11px] text-slate-400">
              RP: {build.reaperPoints ?? 0}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {statKeys.map((k) => {
              const base = (build.stats || {})[k] ?? 10;
              const tome = (build.tomes || {})[k] ?? 0;
              return (
                <div key={k} className="rounded-xl border border-slate-800 bg-slate-950/70 p-2.5 text-center">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    {k}
                  </div>
                  {editing ? (
                    <div className="mt-1 flex items-center justify-center gap-1">
                      <input
                        type="number"
                        value={base}
                        onChange={(e) =>
                          onUpdateBuild({
                            ...build,
                            stats: { ...(build.stats || {}), [k]: Number(e.target.value) },
                          })
                        }
                        className="w-11 rounded border border-slate-700 bg-slate-900 py-0.5 text-center font-mono text-xs text-slate-100"
                      />
                      <span className="text-[10px] text-slate-500">+</span>
                      <input
                        type="number"
                        value={tome}
                        onChange={(e) =>
                          onUpdateBuild({
                            ...build,
                            tomes: { ...(build.tomes || {}), [k]: Number(e.target.value) },
                          })
                        }
                        className="w-9 rounded border border-slate-700 bg-slate-900 py-0.5 text-center font-mono text-xs text-emerald-300"
                      />
                    </div>
                  ) : (
                    <>
                      <div className="mt-0.5 font-mono text-lg font-bold text-slate-100">
                        {base + tome}
                      </div>
                      <div className="font-mono text-[10px] text-slate-500">
                        {base} <span className="text-emerald-400">+{tome}</span>
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>

          {editing && (
            <div className="mt-3 grid grid-cols-2 gap-2">
              <div>
                <label className="text-[10px] uppercase text-slate-500">Reaper Points</label>
                <input
                  type="number"
                  value={build.reaperPoints ?? 0}
                  onChange={(e) => onUpdateBuild({ ...build, reaperPoints: Number(e.target.value) })}
                  className="mt-0.5 w-full rounded-lg border border-slate-700 bg-slate-950 px-2 py-1 font-mono text-xs text-slate-100"
                />
              </div>
              <div>
                <label className="text-[10px] uppercase text-slate-500">Dark Gift</label>
                <select
                  value={build.darkGift || 'None'}
                  onChange={(e) => onUpdateBuild({ ...build, darkGift: e.target.value })}
                  className="mt-0.5 w-full rounded-lg border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-slate-100"
                >
                  <option value="None">None</option>
                  {DARK_GIFTS.map((g) => (
                    <option key={g.id || g} value={g.name || g}>
                      {g.name || g}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}
        </section>

        {/* Enhancements, Destinies & Skills */}
        <section className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 lg:col-span-2">
          <h3 className="mb-3 text-sm font-bold text-slate-100">
            Enhancements, Destinies & Skills
          </h3>
          <div className="space-y-3 text-sm">
            <BuildField
              label="Enhancement Trees"
              value={build.enhancements}
              editing={editing}
              onChange={(v) => onUpdateBuild({ ...build, enhancements: v })}
            />
            <BuildField
              label="Epic Destinies"
              value={build.destinies}
              editing={editing}
              onChange={(v) => onUpdateBuild({ ...build, destinies: v })}
            />
            <BuildField
              label="Key Skills"
              value={build.skills}
              editing={editing}
              onChange={(v) => onUpdateBuild({ ...build, skills: v })}
            />
            <BuildField
              label="Build Notes"
              value={build.notes}
              editing={editing}
              multiline
              onChange={(v) => onUpdateBuild({ ...build, notes: v })}
            />
          </div>
        </section>
      </div>
      {/* Live Past Lives & Enhancement Tree Planner (populated by Fred sync/import) */}
      <PastLivesCard pastLives={build.pastLives} />
      <EnhancementTreePlanner
        trees={build.enhancementTrees || []}
        onUpdateTrees={(nextTrees) => {
          const summary = nextTrees
            .filter((t) => (t.apSpent || 0) > 0)
            .map((t) => `${t.name} (${t.apSpent} AP)`)
            .join(' • ');
          onUpdateBuild({ ...build, enhancementTrees: nextTrees, enhancements: summary });
        }}
      />
      {/* Mini-Builder Knowledge Base (Deities, Feats, Enhancement Trees, Epic Destinies, Spells) */}
      <MiniBuilderPanel build={build} onUpdateBuild={onUpdateBuild} />
    </div>
  );
}

function PillarCard({ icon: Icon, title, metric, sub, cta, accent, onClick, highlight }) {
  const styles = {
    amber: highlight
      ? 'border-amber-500/50 bg-amber-500/10 hover:border-amber-400'
      : 'border-slate-800 bg-slate-950/60 hover:border-amber-500/40',
    sky: 'border-slate-800 bg-slate-950/60 hover:border-sky-500/40',
    emerald: 'border-slate-800 bg-slate-950/60 hover:border-emerald-500/40',
  };
  const iconColors = {
    amber: 'text-amber-400',
    sky: 'text-sky-400',
    emerald: 'text-emerald-400',
  };

  return (
    <button
      onClick={onClick}
      className={`group flex flex-col justify-between rounded-xl border p-4 text-left transition ${styles[accent]}`}
    >
      <div>
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            {title}
          </span>
          <Icon className={`h-4 w-4 ${iconColors[accent]}`} />
        </div>
        <div className="mt-2 font-mono text-xl font-bold text-slate-100">{metric}</div>
        <p className="mt-0.5 text-xs text-slate-400">{sub}</p>
      </div>
      <div className={`mt-3 inline-flex items-center gap-1 text-xs font-semibold ${iconColors[accent]}`}>
        <span>{cta}</span>
        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
      </div>
    </button>
  );
}

function BuildField({ label, value, editing, onChange, multiline }) {
  const display =
    Array.isArray(value)
      ? value.join(' • ')
      : typeof value === 'object' && value !== null
      ? JSON.stringify(value)
      : value || '—';

  return (
    <div>
      <div className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
        {label}
      </div>
      {editing ? (
        multiline ? (
          <textarea
            value={typeof value === 'string' ? value : display}
            onChange={(e) => onChange(e.target.value)}
            rows={3}
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-200 outline-none focus:border-violet-500"
          />
        ) : (
          <input
            value={typeof value === 'string' ? value : display}
            onChange={(e) => onChange(e.target.value)}
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-200 outline-none focus:border-violet-500"
          />
        )
      ) : (
        <div className="whitespace-pre-line rounded-lg border border-slate-800/80 bg-slate-950/50 px-3 py-2 text-xs text-slate-200">
          {display}
        </div>
      )}
    </div>
  );
}
