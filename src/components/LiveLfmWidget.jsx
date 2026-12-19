import React, { useEffect, useMemo, useState, useCallback } from 'react';
import { Radio, RefreshCw, Users, Clock, CheckCircle2, Sparkles } from 'lucide-react';
import { calcQuestFavor } from '../utils/favorMath.js';

const DEFAULT_SERVER = 'Cormyr';

export default function LiveLfmWidget({ server = DEFAULT_SERVER, characterLevel, quests, progress, onJumpToFavorPack }) {
  const [serverInfo, setServerInfo] = useState(null);
  const [lfms, setLfms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [myLevelOnly, setMyLevelOnly] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(null);

  const questByDdoId = useMemo(() => {
    const m = new Map();
    for (const q of quests) {
      if (q.ddoId) m.set(q.ddoId, q);
    }
    return m;
  }, [quests]);

  const fetchLive = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [infoRes, lfmRes] = await Promise.all([
        fetch(`https://api.ddoaudit.com/v1/game/server-info/${encodeURIComponent(server)}`),
        fetch(`https://api.ddoaudit.com/v1/lfms/${encodeURIComponent(server)}`),
      ]);
      if (!infoRes.ok || !lfmRes.ok) {
        throw new Error('DDO Audit API temporarily unavailable');
      }
      const infoJson = await infoRes.json();
      const lfmJson = await lfmRes.json();
      setServerInfo(infoJson);
      const rawMap = lfmJson?.data || {};
      const list = Object.values(rawMap).map((l) => {
        const q = l.quest_id ? questByDdoId.get(l.quest_id) : null;
        const diff = q ? progress[q.id] || 'none' : 'none';
        const remFavor = q ? q.maxFavor - calcQuestFavor(q, diff) : null;
        const membersCount = 1 + (Array.isArray(l.members) ? l.members.length : 0);
        return {
          ...l,
          quest: q,
          remFavor,
          isDone: q ? diff === 'elite' || (q.soloOnly && diff !== 'none') : false,
          membersCount,
        };
      });
      // Sort: in range + needs favor first, then newest
      list.sort((a, b) => {
        const aIn = characterLevel >= a.minimum_level && characterLevel <= a.maximum_level;
        const bIn = characterLevel >= b.minimum_level && characterLevel <= b.maximum_level;
        if (aIn !== bIn) return aIn ? -1 : 1;
        return (b.remFavor || 0) - (a.remFavor || 0);
      });
      setLfms(list);
      setLastUpdated(new Date());
    } catch (err) {
      setError(err.message || 'Could not reach DDO Audit API');
    } finally {
      setLoading(false);
    }
  }, [server, questByDdoId, progress, characterLevel]);

  useEffect(() => {
    fetchLive();
    const id = setInterval(fetchLive, 60000);
    return () => clearInterval(id);
  }, [fetchLive]);

  const displayed = useMemo(() => {
    if (!myLevelOnly) return lfms;
    return lfms.filter(
      (l) => characterLevel >= (l.minimum_level || 1) && characterLevel <= (l.maximum_level || 36)
    );
  }, [lfms, myLevelOnly, characterLevel]);

  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <Radio className={`h-4 w-4 ${serverInfo?.is_online ? 'text-emerald-400 animate-pulse' : 'text-slate-500'}`} />
          <h2 className="text-sm font-bold text-slate-100">Live {server} LFMs</h2>
          {serverInfo && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-700 bg-slate-950/70 px-2 py-0.5 font-mono text-[11px] text-slate-300">
              <span className={`h-1.5 w-1.5 rounded-full ${serverInfo.is_online ? 'bg-emerald-400' : 'bg-rose-400'}`} />
              {serverInfo.is_online ? 'Online' : 'Offline'} • {serverInfo.character_count} players • {serverInfo.lfm_count} LFMs
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-lg border border-slate-800 bg-slate-950 p-0.5 text-[11px]">
            <button
              onClick={() => setMyLevelOnly(true)}
              className={`rounded-md px-2 py-0.5 font-semibold transition ${
                myLevelOnly ? 'bg-emerald-500/20 text-emerald-300' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Lvl {characterLevel}
            </button>
            <button
              onClick={() => setMyLevelOnly(false)}
              className={`rounded-md px-2 py-0.5 font-semibold transition ${
                !myLevelOnly ? 'bg-amber-500/20 text-amber-300' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              All ({lfms.length})
            </button>
          </div>
          <button
            onClick={fetchLive}
            disabled={loading}
            className="rounded-lg border border-slate-700 bg-slate-950 p-1.5 text-slate-400 transition hover:text-slate-100 disabled:opacity-50"
            title={lastUpdated ? `Updated ${lastUpdated.toLocaleTimeString()}` : 'Refresh LFMs'}
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {error ? (
        <div className="rounded-xl border border-rose-500/30 bg-rose-950/20 px-3 py-2 text-xs text-rose-300">
          {error}
        </div>
      ) : displayed.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-800 bg-slate-950/50 px-4 py-5 text-center text-xs text-slate-400">
          {loading
            ? `Checking live ${server} LFMs...`
            : myLevelOnly
            ? `No active LFMs for Level ${characterLevel} right now. Toggle "All (${lfms.length})" to see every post on ${server}.`
            : `No active LFMs posted on ${server} right now.`}
        </div>
      ) : (
        <div className="grid gap-2 md:grid-cols-2">
          {displayed.slice(0, 8).map((l) => {
            const title = l.quest ? l.quest.name : l.comment || 'Open Group';
            const leaderName = l.leader?.name || 'Unknown';
            const diffBadgeColor =
              l.difficulty === 'Reaper'
                ? 'bg-rose-500/20 text-rose-300 border-rose-500/30'
                : l.difficulty === 'Elite'
                ? 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                : 'bg-slate-800 text-slate-300 border-slate-700';

            return (
              <div
                key={l.id}
                onClick={() => l.quest && onJumpToFavorPack(l.quest.pack)}
                className={`rounded-xl border border-slate-800 bg-slate-950/60 p-3 transition ${
                  l.quest ? 'cursor-pointer hover:border-amber-500/40' : ''
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="truncate text-xs font-bold text-slate-100">{title}</span>
                      {l.difficulty && (
                        <span className={`rounded border px-1.5 py-0.5 text-[10px] font-bold ${diffBadgeColor}`}>
                          {l.difficulty}
                        </span>
                      )}
                    </div>
                    {l.comment && l.quest && (
                      <p className="mt-0.5 truncate text-[11px] text-slate-400">"{l.comment}"</p>
                    )}
                  </div>
                  <div className="shrink-0 text-right">
                    <span className="font-mono text-[11px] font-semibold text-sky-300">
                      L{l.minimum_level}–{l.maximum_level}
                    </span>
                    {l.quest && (
                      <div className="mt-0.5">
                        {l.isDone ? (
                          <span className="inline-flex items-center gap-0.5 text-[10px] text-emerald-400">
                            <CheckCircle2 className="h-3 w-3" /> Done
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-0.5 font-mono text-[10px] font-bold text-amber-300">
                            <Sparkles className="h-2.5 w-2.5" /> +{l.remFavor} favor
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
                <div className="mt-2 flex items-center justify-between text-[10px] text-slate-500">
                  <span className="truncate">
                    {leaderName}
                    {l.leader?.guild_name ? ` <${l.leader.guild_name}>` : ''}
                  </span>
                  <span className="inline-flex shrink-0 items-center gap-2 font-mono">
                    <span className="inline-flex items-center gap-0.5">
                      <Users className="h-3 w-3" /> {l.membersCount}
                    </span>
                    {typeof l.adventure_active_time === 'number' && (
                      <span className="inline-flex items-center gap-0.5">
                        <Clock className="h-3 w-3" /> {l.adventure_active_time}m
                      </span>
                    )}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
