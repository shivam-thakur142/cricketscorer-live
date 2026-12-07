import React, { useState, useEffect } from 'react';
import { Innings, Team, MatchSettings, Player } from '../types/cricket';
import { X, UserCheck, AlertTriangle, Plus } from 'lucide-react';

interface ChangeBowlerModalProps {
  isOpen: boolean;
  onClose?: () => void;
  innings: Innings;
  bowlingTeam: Team;
  settings: MatchSettings;
  isEndOfOver?: boolean;
  onSelectBowler: (bowlerId: string) => void;
  onAddPlayer?: (teamId: string, name: string) => Player | null;
}

export const ChangeBowlerModal: React.FC<ChangeBowlerModalProps> = ({
  isOpen,
  onClose,
  innings,
  bowlingTeam,
  settings,
  isEndOfOver = false,
  onSelectBowler,
  onAddPlayer,
}) => {
  const lastBowlerId = innings.lastBowlerId || innings.currentBowlerId;
  const [selectedId, setSelectedId] = useState<string>('');
  const [allowConsecutiveOverride, setAllowConsecutiveOverride] = useState(false);
  const [newBowlerName, setNewBowlerName] = useState('');

  useEffect(() => {
    if (isOpen && bowlingTeam.players.length > 0) {
      // Find a bowler different from lastBowlerId who hasn't reached max overs
      const candidate =
        bowlingTeam.players.find(
          (p) =>
            p.id !== lastBowlerId &&
            (innings.bowlers[p.id]?.overs || 0) < settings.maxOversPerBowler
        ) ||
        bowlingTeam.players.find((p) => p.id !== lastBowlerId) ||
        bowlingTeam.players[0];

      setSelectedId(candidate?.id || '');
      setNewBowlerName('');
    }
  }, [isOpen, innings.lastBowlerId, innings.currentBowlerId]);

  if (!isOpen) return null;

  const handleQuickAdd = () => {
    const trimmed = newBowlerName.trim();
    if (!trimmed || !onAddPlayer) return;
    const created = onAddPlayer(bowlingTeam.id, trimmed);
    if (created) {
      setSelectedId(created.id);
      setNewBowlerName('');
    }
  };

  const handleConfirm = () => {
    if (!selectedId) return;
    onSelectBowler(selectedId);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-5 sm:p-6 text-slate-100">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-4">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-amber-400">
              {isEndOfOver ? 'Over Finished' : 'Bowler Change'}
            </div>
            <h2 className="text-base sm:text-lg font-bold text-white tracking-tight">
              Select Next Bowler
            </h2>
          </div>
          {onClose && !isEndOfOver && (
            <button
              type="button"
              onClick={onClose}
              className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {isEndOfOver && (
          <p className="text-xs text-slate-400 mb-3">
            Last over was bowled by{' '}
            <strong className="text-white">
              {innings.bowlers[lastBowlerId || '']?.name || 'Previous bowler'}
            </strong>
            . Official rules require a different bowler for the next over.
          </p>
        )}

        {onAddPlayer && (
          <div className="mb-3 flex gap-2">
            <input
              type="text"
              value={newBowlerName}
              onChange={(e) => setNewBowlerName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleQuickAdd();
                }
              }}
              placeholder={`Add new bowler to ${bowlingTeam.name}...`}
              className="flex-1 px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
            />
            <button
              type="button"
              onClick={handleQuickAdd}
              disabled={!newBowlerName.trim()}
              className="px-3 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 disabled:bg-slate-800 disabled:text-slate-500 text-white text-xs font-bold flex items-center gap-1 transition shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add</span>
            </button>
          </div>
        )}

        <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
          {bowlingTeam.players.map((p) => {
            const stats = innings.bowlers[p.id];
            const isLastBowler = p.id === lastBowlerId && isEndOfOver;
            const oversBowled = stats?.overs || 0;
            const maxReached = oversBowled >= settings.maxOversPerBowler;
            const isDisabled = (isLastBowler && !allowConsecutiveOverride) || maxReached;

            return (
              <button
                key={p.id}
                type="button"
                disabled={isDisabled}
                onClick={() => setSelectedId(p.id)}
                className={`w-full p-3 rounded-xl border text-left transition flex items-center justify-between ${
                  selectedId === p.id
                    ? 'bg-amber-950/60 border-amber-500 text-amber-200 shadow-sm'
                    : isDisabled
                    ? 'bg-slate-950/40 border-slate-800/40 text-slate-500 cursor-not-allowed opacity-60'
                    : 'bg-slate-950 border-slate-800 text-slate-200 hover:border-slate-700'
                }`}
              >
                <div>
                  <div className="text-xs sm:text-sm font-semibold flex items-center gap-1.5">
                    {p.name}
                    {p.isWicketKeeper && <span className="text-[10px] text-slate-400">(WK)</span>}
                    {isLastBowler && (
                      <span className="text-[10px] text-amber-400/90 font-normal">
                        [Just bowled]
                      </span>
                    )}
                    {maxReached && (
                      <span className="text-[10px] text-rose-400 font-normal">
                        [Max overs reached]
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-slate-400 font-mono mt-0.5">
                    {stats
                      ? `${stats.displayOvers} ov · ${stats.maidens}m · ${stats.runsConceded}r · ${stats.wickets}w (Econ ${stats.economy})`
                      : 'Yet to bowl in this match'}
                  </div>
                </div>

                {selectedId === p.id && <UserCheck className="w-5 h-5 text-amber-400 shrink-0" />}
              </button>
            );
          })}
        </div>

        {isEndOfOver && (
          <div className="mt-3 pt-3 border-t border-slate-800/80 flex items-center gap-2">
            <input
              type="checkbox"
              id="consecutiveOverride"
              checked={allowConsecutiveOverride}
              onChange={(e) => setAllowConsecutiveOverride(e.target.checked)}
              className="w-3.5 h-3.5 rounded text-amber-500 bg-slate-950 border-slate-700 focus:ring-amber-400"
            />
            <label
              htmlFor="consecutiveOverride"
              className="text-[11px] text-slate-400 cursor-pointer flex items-center gap-1"
            >
              <AlertTriangle className="w-3 h-3 text-amber-400" />
              Gully / Turf cricket rule: Allow same bowler consecutive overs
            </label>
          </div>
        )}

        <div className="mt-5 pt-3 border-t border-slate-800 flex justify-end gap-2">
          {onClose && !isEndOfOver && (
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-400 hover:text-white transition"
            >
              Cancel
            </button>
          )}
          <button
            type="button"
            disabled={!selectedId}
            onClick={handleConfirm}
            className={`px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold shadow-lg transition ${
              selectedId
                ? 'bg-amber-600 hover:bg-amber-500 text-white active:scale-[0.98]'
                : 'bg-slate-800 text-slate-500 cursor-not-allowed'
            }`}
          >
            Confirm Bowler
          </button>
        </div>
      </div>
    </div>
  );
};
