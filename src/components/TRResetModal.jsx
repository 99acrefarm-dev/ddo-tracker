import React, { useState } from 'react';
import { X, RotateCcw } from 'lucide-react';
import { DDO_CLASSES, DDO_RACES, DDO_ICONICS } from '../data/appData.js';

export default function TRResetModal({ open, onClose, character, totalFavor, onConfirmTR }) {
  const [trType, setTrType] = useState('Heroic');
  const [plGrant, setPlGrant] = useState(DDO_CLASSES[0]);

  if (!open) return null;

  const options =
    trType === 'Heroic' ? DDO_CLASSES : trType === 'Racial' ? DDO_RACES : trType === 'Iconic' ? DDO_ICONICS : ['Epic'];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl border border-slate-700 bg-slate-900 p-5 shadow-2xl">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-lg font-bold text-amber-300">
            <RotateCcw className="h-5 w-5" />
            True Reincarnation Reset
          </h2>
          <button onClick={onClose} className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-slate-100">
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mt-2 text-xs text-slate-400">
          Logs Life #{character.life} (<strong className="text-slate-200">{totalFavor.toLocaleString()} favor</strong>)
          into your Completionist Log and resets quest favor for Life #{character.life + 1}.
        </p>

        <div className="mt-4 space-y-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-300">Reincarnation Type</label>
            <div className="grid grid-cols-4 gap-1.5">
              {['Heroic', 'Racial', 'Iconic', 'Epic'].map((t) => (
                <button
                  key={t}
                  onClick={() => {
                    setTrType(t);
                    if (t === 'Heroic') setPlGrant(DDO_CLASSES[0]);
                    else if (t === 'Racial') setPlGrant(DDO_RACES[0]);
                    else if (t === 'Iconic') setPlGrant(DDO_ICONICS[0]);
                    else setPlGrant('Epic');
                  }}
                  className={`rounded-lg border py-1.5 text-xs font-semibold transition ${
                    trType === t
                      ? 'border-amber-500/60 bg-amber-500/20 text-amber-200'
                      : 'border-slate-700 bg-slate-950 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {trType !== 'Epic' && (
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-300">
                Past Life Granted ({trType})
              </label>
              <select
                value={plGrant}
                onChange={(e) => setPlGrant(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 outline-none focus:border-amber-500"
              >
                {options.map((opt) => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>
          )}
        </div>

        <div className="mt-5 flex items-center justify-end gap-2">
          <button
            onClick={onClose}
            className="rounded-lg border border-slate-700 px-3.5 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800"
          >
            Cancel
          </button>
          <button
            onClick={() => {
              onConfirmTR(trType, plGrant);
              onClose();
            }}
            className="rounded-lg bg-gradient-to-r from-amber-500 to-yellow-400 px-4 py-2 text-xs font-bold text-slate-950 hover:brightness-110"
          >
            Log Past Life & Reset Favor
          </button>
        </div>
      </div>
    </div>
  );
}
