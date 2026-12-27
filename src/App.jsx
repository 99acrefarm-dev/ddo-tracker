import React, { useEffect, useMemo, useState } from 'react';
import Header from './components/Header.jsx';
import HubView from './components/HubView.jsx';
import BuildView from './components/BuildView.jsx';
import FavorView from './components/FavorView.jsx';
import LevelingView from './components/LevelingView.jsx';
import GearView from './components/GearView.jsx';
import MonsterManualView from './components/MonsterManualView.jsx';
import PastLivesView from './components/PastLivesView.jsx';
import TRResetModal from './components/TRResetModal.jsx';
import { VERIFIED_QUESTS } from './data/questsData.js';
import {
  DDO_CLASSES,
  INITIAL_BUILD,
  INITIAL_GEAR_SETS,
} from './data/appData.js';
import { calcQuestFavor, migrateBackupPayload } from './utils/favorMath.js';
import { parseTroveJson, mergeTroveFiles } from './utils/troveParser.js';
import {
  supportsDirectoryPicker,
  loadTroveDirHandle,
  pickAndSaveTroveFolder,
  syncSavedTroveFolder,
} from './utils/troveFolderSync.js';
import {
  supportsMonsterManualDirectoryPicker,
  loadMonsterManualDirHandle,
  pickAndSyncMonsterManualFolder,
  syncSavedMonsterManualFolder,
  parseMonsterManualSnapshots,
} from './utils/monsterManualFolderSync.js';
import {
  supportsFredDirectoryPicker,
  loadFredDirHandle,
  pickAndSyncFredFolder,
  syncSavedFredFolder,
} from './utils/fredFolderSync.js';
import {
  supportsQuestBonusDirectoryPicker,
  loadQuestBonusDirHandle,
  pickAndSyncQuestBonusFolder,
  syncSavedQuestBonusFolder,
  computeFavorUpdates,
} from './utils/questBonusFolderSync.js';

const STORAGE_KEY = 'ddo_tracker_v2_state';

function defaultCharacter() {
  return {
    name: 'Bedwyr',
    life: 1,
    level: 9,
    race: 'Elf',
    classSplit: '20 Favored Soul',
  };
}

function getActiveGearTier(level) {
  if (level <= 3) return 'ML 1–3';
  if (level <= 6) return 'ML 5';
  if (level <= 9) return 'ML 7–8';
  if (level <= 12) return 'ML 10';
  if (level <= 14) return 'ML 13';
  if (level <= 19) return 'ML 15';
  if (level <= 28) return 'ML 20–21';
  return 'ML 29–33';
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export default function App() {
  const saved = useMemo(() => loadState(), []);

  const [activeTab, setActiveTab] = useState(saved?.activeTab || 'hub');
  const [character, setCharacter] = useState(saved?.character || defaultCharacter());
  const [build, setBuild] = useState(saved?.build || INITIAL_BUILD);
  const [favorGoal, setFavorGoal] = useState(saved?.favorGoal || 5000);
  const [questProgress, setQuestProgress] = useState(saved?.questProgress || {});
  const [completedLevels, setCompletedLevels] = useState(saved?.completedLevels || {});
  const [gearSets, setGearSets] = useState(saved?.gearSets || INITIAL_GEAR_SETS);
  const [troveData, setTroveData] = useState(saved?.troveData || null);
  const [troveDirHandle, setTroveDirHandle] = useState(null);
  const [troveSyncing, setTroveSyncing] = useState(false);
  const [manualData, setManualData] = useState(saved?.manualData || null);
  const [manualDirHandle, setManualDirHandle] = useState(null);
  const [manualSyncing, setManualSyncing] = useState(false);
  const [fredDirHandle, setFredDirHandle] = useState(null);
  const [fredSyncing, setFredSyncing] = useState(false);
  const [questBonusDirHandle, setQuestBonusDirHandle] = useState(null);
  const [questBonusSyncing, setQuestBonusSyncing] = useState(false);
  const [roadmapDone, setRoadmapDone] = useState(saved?.roadmapDone || {});

  useEffect(() => {
    if (!supportsDirectoryPicker()) return;
    loadTroveDirHandle().then((h) => {
      if (h) setTroveDirHandle(h);
    });
    if (supportsMonsterManualDirectoryPicker()) {
      loadMonsterManualDirHandle().then((h) => {
        if (h) setManualDirHandle(h);
      });
    }
    if (supportsFredDirectoryPicker()) {
      loadFredDirHandle().then((h) => {
        if (h) setFredDirHandle(h);
      });
    }
    if (supportsQuestBonusDirectoryPicker()) {
      loadQuestBonusDirHandle().then((h) => {
        if (h) setQuestBonusDirHandle(h);
      });
    }
  }, []);
  const [pastLives, setPastLives] = useState(
    saved?.pastLives || { heroic: {}, racial: {}, iconic: {}, epic: 0 }
  );
  const [remnantTomes, setRemnantTomes] = useState(saved?.remnantTomes || {});
  const [pastLifeHistory, setPastLifeHistory] = useState(saved?.pastLifeHistory || []);
  const [focusRequest, setFocusRequest] = useState(null);
  const [showTRModal, setShowTRModal] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (msg, tone = 'success') => {
    setToast({ msg, tone });
    setTimeout(() => setToast(null), 4000);
  };

  useEffect(() => {
    try {
      // Slim Trove items before persisting to localStorage so 7 alts don't exceed quota
      let slimTrove = null;
      if (troveData) {
        slimTrove = {
          ...troveData,
          items: troveData.items.filter((i) => i.slot || i.source === 'Equipped'),
        };
      }
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          activeTab,
          character,
          build,
          favorGoal,
          questProgress,
          completedLevels,
          gearSets,
          troveData: slimTrove,
          manualData,
          roadmapDone,
          pastLives,
          remnantTomes,
          pastLifeHistory,
        })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [activeTab, character, build, favorGoal, questProgress, completedLevels, gearSets, troveData, manualData, roadmapDone, pastLives, remnantTomes, pastLifeHistory]);

  const { totalFavor, totalMaxFavor, completedQuests } = useMemo(() => {
    let earned = 0;
    let max = 0;
    let done = 0;
    for (const q of VERIFIED_QUESTS) {
      max += q.maxFavor;
      const diff = questProgress[q.id] || 'none';
      if (diff !== 'none') {
        done += 1;
        earned += calcQuestFavor(q, diff);
      }
    }
    return { totalFavor: earned, totalMaxFavor: max, completedQuests: done };
  }, [questProgress]);

  const heroicUniqueCount = useMemo(
    () => DDO_CLASSES.filter((c) => (pastLives.heroic?.[c] || 0) > 0).length,
    [pastLives]
  );

  const displayLife = useMemo(() => {
    const sumObj = (obj) =>
      Object.values(obj || {}).reduce((s, n) => s + (Number(n) || 0), 0);
    const totalPastLives =
      sumObj(pastLives.heroic) + sumObj(pastLives.racial) + sumObj(pastLives.iconic);
    return totalPastLives > 0 ? 1 + totalPastLives : character.life;
  }, [pastLives, character.life]);

  const handleLevelChange = (lvl) => {
    const nextLvl = Math.max(1, Math.min(36, lvl));
    setCharacter((prev) => {
      let nextSplit = prev.classSplit;
      // Keep pure single-class split text (e.g. "9 Favored Soul") in sync with current level
      const pureMatch = String(prev.classSplit || '').match(/^\d+\s+([A-Za-z ]+)$/);
      if (pureMatch) {
        const classLvl = Math.min(20, nextLvl);
        nextSplit = `${classLvl} ${pureMatch[1].trim()}`;
      }
      return { ...prev, level: nextLvl, classSplit: nextSplit };
    });
  };

  const activeGearTier = getActiveGearTier(character.level);
  const activeGearSet = useMemo(() => {
    return (
      gearSets.find((g) => (g.mlLabel || g.label) === activeGearTier) ||
      gearSets.find((g) => character.level >= (g.minLevel || 0) && character.level <= (g.maxLevel || 99)) ||
      gearSets[0]
    );
  }, [gearSets, activeGearTier, character.level]);

  const handleSetDifficulty = (questId, diff) => {
    setQuestProgress((prev) => {
      const next = { ...prev };
      if (!diff || diff === 'none') delete next[questId];
      else next[questId] = diff;
      return next;
    });
  };

  const handleBulkSetDifficulty = (questIds, diff) => {
    setQuestProgress((prev) => {
      const next = { ...prev };
      for (const id of questIds) {
        if (!diff || diff === 'none') delete next[id];
        else next[id] = diff;
      }
      return next;
    });
  };

  const handleToggleLevelDone = (lvl) => {
    setCompletedLevels((prev) => ({ ...prev, [lvl]: !prev[lvl] }));
  };

  const handleToggleRoadmap = (id) => {
    setRoadmapDone((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleUpdatePastLife = (category, item, value) => {
    setPastLives((prev) => ({
      ...prev,
      [category]: {
        ...(prev[category] || {}),
        [item]: value,
      },
    }));
  };

  const handleExport = () => {
    const payload = {
      schemaVersion: 2,
      exportedAt: new Date().toISOString(),
      character,
      build,
      favorGoal,
      questProgress,
      completedLevels,
      gearSets,
      pastLives,
      pastLifeHistory,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(character.name || 'ddo').toLowerCase().replace(/[^a-z0-9]/g, '-')}-life${character.life}-backup.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Backup JSON exported.');
  };

  const handleImport = async (file) => {
    try {
      const text = await file.text();
      const data = JSON.parse(text);
      const migrated = migrateBackupPayload(data, VERIFIED_QUESTS);

      if (migrated.character) setCharacter(migrated.character);
      if (migrated.build) setBuild(migrated.build);
      if (migrated.gearSets) setGearSets(migrated.gearSets);
      if (migrated.pastLives) setPastLives(migrated.pastLives);
      if (migrated.pastLifeHistory) setPastLifeHistory(migrated.pastLifeHistory);
      if (migrated.completedLevels) setCompletedLevels(migrated.completedLevels);
      if (migrated.favorGoal) setFavorGoal(migrated.favorGoal);
      if (Object.keys(migrated.questProgress).length > 0) {
        setQuestProgress(migrated.questProgress);
      }

      const extra = migrated.unmatchedLegacy
        ? ` (${migrated.unmatchedLegacy} legacy bundled rows skipped)`
        : '';
      showToast(`Imported ${migrated.importedCount} quests into verified DDO dataset${extra}.`);
    } catch (err) {
      showToast(`Import failed: ${err.message}`, 'error');
    }
  };

  const handleImportTrove = async (fileList) => {
    try {
      const files = Array.from(fileList || []);
      if (files.length === 0) return;
      const parsedList = [];
      for (const file of files) {
        try {
          const text = await file.text();
          // Strip UTF-8 BOM if present
          const json = JSON.parse(text.replace(/^\uFEFF/, ''));
          const parsed = parseTroveJson(json);
          if (parsed.items.length > 0 || Object.keys(parsed.equipped).length > 0) {
            parsedList.push(parsed);
          }
        } catch {
          // Skip non-Trove / malformed JSON files
        }
      }
      if (parsedList.length === 0) {
        showToast('No Trove items found in the selected JSON file(s).', 'error');
        return;
      }
      const merged = mergeTroveFiles(parsedList, character.name);
      setTroveData(merged);
      setRoadmapDone((prev) => ({ ...prev, 'trove-import': true }));
      const ownerCount = merged.owners?.length || 1;
      showToast(
        `Synced ${merged.items.length.toLocaleString()} items across ${parsedList.length} Trove file(s) & ${ownerCount} character/account source(s).`
      );
    } catch (err) {
      showToast(`Trove sync failed: ${err.message}`, 'error');
    }
  };

  const handleSyncTroveFolder = async (forcePick = false) => {
    if (!supportsDirectoryPicker()) {
      showToast('Your browser does not support folder sync — use the multi-file picker instead.', 'error');
      return;
    }
    setTroveSyncing(true);
    try {
      let files;
      if (forcePick || !troveDirHandle) {
        const res = await pickAndSaveTroveFolder();
        setTroveDirHandle(res.handle);
        files = res.files;
      } else {
        files = await syncSavedTroveFolder(troveDirHandle);
      }
      await handleImportTrove(files);
    } catch (err) {
      if (err?.name !== 'AbortError') {
        showToast(`Folder sync failed: ${err.message}`, 'error');
      }
    } finally {
      setTroveSyncing(false);
    }
  };

  const handleJumpToFavorPack = (pack) => {
    setFocusRequest({ pack });
    setActiveTab('favor');
  };

  const handleJumpToFavorPatron = (patron) => {
    setFocusRequest({ patron });
    setActiveTab('favor');
  };

  const handleConfirmTR = (trType, plGrant) => {
    const entry = {
      life: character.life,
      type: trType,
      grant: plGrant,
      race: character.race,
      classSplit: character.classSplit,
      favor: totalFavor,
      date: new Date().toLocaleDateString(),
    };
    setPastLifeHistory((prev) => [entry, ...prev]);

    if (trType === 'Epic') {
      setPastLives((prev) => ({ ...prev, epic: (prev.epic || 0) + 1 }));
      setCharacter((prev) => ({ ...prev, level: 20 }));
    } else {
      const cat = trType.toLowerCase();
      setPastLives((prev) => ({
        ...prev,
        [cat]: {
          ...(prev[cat] || {}),
          [plGrant]: Math.min(3, ((prev[cat] || {})[plGrant] || 0) + 1),
        },
      }));
      setCharacter((prev) => ({ ...prev, life: prev.life + 1, level: trType === 'Iconic' ? 15 : 1 }));
      setQuestProgress({});
      setCompletedLevels({});
    }
    showToast(`${trType} TR logged (${plGrant}). Favor reset for new life.`);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <Header
        character={character}
        displayLife={displayLife}
        onLevelChange={handleLevelChange}
        totalFavor={totalFavor}
        favorGoal={favorGoal}
        totalMaxFavor={totalMaxFavor}
        completedQuests={completedQuests}
        totalQuests={VERIFIED_QUESTS.length}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onExport={handleExport}
        onImport={handleImport}
        onOpenTR={() => setShowTRModal(true)}
        activeGearTier={activeGearTier}
        heroicUniqueCount={heroicUniqueCount}
        manualUnclaimedCount={manualData?.unclaimedRewards?.length || 0}
      />

      <main className="mx-auto max-w-[1440px] px-4 py-5 sm:px-6">
        {activeTab === 'hub' && (
          <HubView
            character={character}
            build={build}
            quests={VERIFIED_QUESTS}
            progress={questProgress}
            totalFavor={totalFavor}
            favorGoal={favorGoal}
            completedQuests={completedQuests}
            activeGearSet={activeGearSet}
            troveData={troveData}
            troveFolderConnected={Boolean(troveDirHandle)}
            troveSyncing={troveSyncing}
            onSyncTroveFolder={handleSyncTroveFolder}
            onImportTrove={handleImportTrove}
            onJumpToFavorPack={handleJumpToFavorPack}
            onJumpToFavorPatron={handleJumpToFavorPatron}
            onJumpToTab={setActiveTab}
            roadmapDone={roadmapDone}
            onToggleRoadmap={handleToggleRoadmap}
          />
        )}

        {activeTab === 'build' && (
          <BuildView
            character={character}
            onUpdateCharacter={setCharacter}
            build={build}
            onUpdateBuild={setBuild}
            onLoadBuild={setBuild}
            onJumpToTab={setActiveTab}
            totalFavor={totalFavor}
            favorGoal={favorGoal}
            completedQuests={completedQuests}
            totalQuests={VERIFIED_QUESTS.length}
            heroicUniqueCount={heroicUniqueCount}
            activeGearTier={activeGearTier}
            fredFolderConnected={Boolean(fredDirHandle)}
            fredSyncing={fredSyncing}
            onImportFredParsed={(parsed) => {
              setCharacter((prev) => ({ ...prev, ...parsed.characterPatch }));
              setBuild((prev) => ({
                ...parsed.build,
                reaperPoints: prev.reaperPoints || 0,
                darkGift: prev.darkGift || 'None',
              }));
              if (parsed.pastLives?.trackerPatch) {
                setPastLives(parsed.pastLives.trackerPatch);
              }
              showToast(`Imported ${parsed.characterPatch.name} (Lvl ${parsed.characterPatch.level}) from Fred.`);
            }}
            onSyncFredFolder={async () => {
              if (!supportsFredDirectoryPicker()) {
                showToast('Folder sync requires Chrome or Edge. Use Import .fredbuild instead.', 'error');
                return;
              }
              setFredSyncing(true);
              try {
                let latest;
                if (fredDirHandle) {
                  latest = await syncSavedFredFolder(fredDirHandle);
                } else {
                  const res = await pickAndSyncFredFolder();
                  setFredDirHandle(res.handle);
                  latest = res.latest;
                }
                setCharacter((prev) => ({ ...prev, ...latest.characterPatch }));
                setBuild((prev) => ({
                  ...latest.build,
                  reaperPoints: prev.reaperPoints || 0,
                  darkGift: prev.darkGift || 'None',
                }));
                if (latest.pastLives?.trackerPatch) {
                  setPastLives(latest.pastLives.trackerPatch);
                }
                showToast(`Synced ${latest.fileName}: ${latest.characterPatch.name} (Lvl ${latest.characterPatch.level}, ${latest.pastLives.counts.total} PL).`);
              } catch (err) {
                showToast(err?.message || 'Fred folder sync cancelled.', 'error');
              } finally {
                setFredSyncing(false);
              }
            }}
            onChangeFredFolder={async () => {
              if (!supportsFredDirectoryPicker()) return;
              setFredSyncing(true);
              try {
                const res = await pickAndSyncFredFolder();
                setFredDirHandle(res.handle);
                const latest = res.latest;
                setCharacter((prev) => ({ ...prev, ...latest.characterPatch }));
                setBuild((prev) => ({
                  ...latest.build,
                  reaperPoints: prev.reaperPoints || 0,
                  darkGift: prev.darkGift || 'None',
                }));
                if (latest.pastLives?.trackerPatch) {
                  setPastLives(latest.pastLives.trackerPatch);
                }
                showToast(`Switched Fred folder & synced ${latest.fileName}.`);
              } catch (err) {
                showToast(err?.message || 'Folder selection cancelled.', 'error');
              } finally {
                setFredSyncing(false);
              }
            }}
          />
        )}

        {activeTab === 'leveling' && (
          <LevelingView
            build={build}
            character={character}
            onLevelChange={handleLevelChange}
            completedLevels={completedLevels}
            onToggleLevelDone={handleToggleLevelDone}
            pastLives={pastLives}
            onUpdatePastLife={handleUpdatePastLife}
            pastLifeHistory={pastLifeHistory}
          />
        )}

        {activeTab === 'favor' && (
          <FavorView
            quests={VERIFIED_QUESTS}
            progress={questProgress}
            onSetDifficulty={handleSetDifficulty}
            onBulkSetDifficulty={handleBulkSetDifficulty}
            characterLevel={character.level}
            totalFavor={totalFavor}
            favorGoal={favorGoal}
            onSetFavorGoal={setFavorGoal}
            focusRequest={focusRequest}
            onClearFocusRequest={() => setFocusRequest(null)}
            questBonusFolderConnected={Boolean(questBonusDirHandle)}
            questBonusSyncing={questBonusSyncing}
            onSyncQuestBonus={async () => {
              if (!supportsQuestBonusDirectoryPicker()) {
                showToast('Folder sync requires Chrome or Edge.', 'error');
                return;
              }
              setQuestBonusSyncing(true);
              try {
                let data;
                if (questBonusDirHandle) {
                  data = await syncSavedQuestBonusFolder(questBonusDirHandle);
                } else {
                  const res = await pickAndSyncQuestBonusFolder();
                  setQuestBonusDirHandle(res.handle);
                  data = res;
                }
                const { updates, updatedQuestCount, matchedRuns } = computeFavorUpdates(
                  data.reports,
                  VERIFIED_QUESTS,
                  questProgress
                );
                if (updatedQuestCount > 0) {
                  setQuestProgress((prev) => ({ ...prev, ...updates }));
                }
                showToast(`QuestBonus sync: ${matchedRuns} run(s) matched, ${updatedQuestCount} quest(s) upgraded.`);
              } catch (err) {
                showToast(err?.message || 'QuestBonus sync cancelled.', 'error');
              } finally {
                setQuestBonusSyncing(false);
              }
            }}
            onChangeQuestBonusFolder={async () => {
              if (!supportsQuestBonusDirectoryPicker()) return;
              setQuestBonusSyncing(true);
              try {
                const res = await pickAndSyncQuestBonusFolder();
                setQuestBonusDirHandle(res.handle);
                const { updates, updatedQuestCount, matchedRuns } = computeFavorUpdates(
                  res.reports,
                  VERIFIED_QUESTS,
                  questProgress
                );
                if (updatedQuestCount > 0) {
                  setQuestProgress((prev) => ({ ...prev, ...updates }));
                }
                showToast(`Switched QuestBonus folder: ${matchedRuns} run(s) matched, ${updatedQuestCount} upgraded.`);
              } catch (err) {
                showToast(err?.message || 'Folder selection cancelled.', 'error');
              } finally {
                setQuestBonusSyncing(false);
              }
            }}
          />
        )}

        {activeTab === 'gear' && (
          <GearView
            gearSets={gearSets}
            onUpdateGearSets={setGearSets}
            characterLevel={character.level}
            troveData={troveData}
            troveFolderConnected={Boolean(troveDirHandle)}
            troveSyncing={troveSyncing}
            onSyncTroveFolder={handleSyncTroveFolder}
            onImportTrove={handleImportTrove}
          />
        )}

        {activeTab === 'pastlives' && (
          <PastLivesView
            build={build}
            pastLives={pastLives}
            onUpdatePastLife={handleUpdatePastLife}
            remnantTomes={remnantTomes}
            onUpdateRemnantTome={(key, val) => setRemnantTomes((prev) => ({ ...prev, [key]: val }))}
          />
        )}

        {activeTab === 'manual' && (
          <MonsterManualView
            manualData={manualData}
            folderConnected={Boolean(manualDirHandle)}
            syncing={manualSyncing}
            onSyncFolder={async () => {
              if (!supportsMonsterManualDirectoryPicker()) {
                showToast('Folder sync requires Chrome or Edge. Use Import JSON instead.', 'error');
                return;
              }
              setManualSyncing(true);
              try {
                if (manualDirHandle) {
                  const parsed = await syncSavedMonsterManualFolder(manualDirHandle);
                  setManualData(parsed);
                  showToast(`Synced ${parsed.accountSnapshots.length + parsed.characterSnapshots.length} Monster Manual snapshot(s).`);
                } else {
                  const { handle, ...parsed } = await pickAndSyncMonsterManualFolder();
                  setManualDirHandle(handle);
                  setManualData(parsed);
                  showToast(`Connected & synced Monster Manual folder!`);
                }
              } catch (err) {
                showToast(err?.message || 'Monster Manual sync cancelled.', 'error');
              } finally {
                setManualSyncing(false);
              }
            }}
            onChangeFolder={async () => {
              if (!supportsMonsterManualDirectoryPicker()) return;
              setManualSyncing(true);
              try {
                const { handle, ...parsed } = await pickAndSyncMonsterManualFolder();
                setManualDirHandle(handle);
                setManualData(parsed);
                showToast(`Switched & synced Monster Manual folder!`);
              } catch (err) {
                showToast(err?.message || 'Folder selection cancelled.', 'error');
              } finally {
                setManualSyncing(false);
              }
            }}
            onImportFiles={async (files) => {
              const parsed = await parseMonsterManualSnapshots(files);
              setManualData(parsed);
              showToast(`Imported ${parsed.accountSnapshots.length + parsed.characterSnapshots.length} Monster Manual snapshot(s).`);
            }}
          />
        )}
      </main>

      <TRResetModal
        open={showTRModal}
        onClose={() => setShowTRModal(false)}
        character={character}
        totalFavor={totalFavor}
        onConfirmTR={handleConfirmTR}
      />

      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 rounded-xl border px-4 py-2.5 text-xs font-semibold shadow-2xl ${toast.tone === 'error'
            ? 'border-rose-500/50 bg-rose-950/95 text-rose-200'
            : 'border-emerald-500/50 bg-emerald-950/95 text-emerald-200'
            }`}
        >
          {toast.msg}
        </div>
      )}
    </div>
  );
}
