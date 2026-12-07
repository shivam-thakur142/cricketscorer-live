import React, { useState, useEffect } from 'react';
import { Innings, Team, Player } from '../types/cricket';
import { X, UserCheck, Plus } from 'lucide-react';

interface ChangeBatsmanModalProps {
  isOpen: boolean;
  onClose: () => void;
  innings: Innings;
  battingTeam: Team;
  isStriker: boolean;
  onSelectBatsman: (playerId: string, isStriker: boolean) => void;
  onAddPlayer?: (teamId: string, name: string) => Player | null;
}

export const ChangeBatsmanModal: React.FC<ChangeBatsmanModalProps> = ({
  isOpen,
  onClose,
  innings,
  battingTeam,
  isStriker,
  onSelectBatsman,
  onAddPlayer,
}) => {
  const currentSlotId = isStriker
    ? innings.currentStrikerId
    : innings.currentNonStrikerId;
  const otherSlotId = isStriker
    ? innings.currentNonStrikerId
    : innings.currentStrikerId;

  const [selectedId, setSelectedId] = useState<string>('');
  const [newPlayerName, setNewPlayerName] = useState('');

  useEffect(() => {
    if (isOpen) {
      setSelectedId(currentSlotId || '');
      setNewPlayerName('');
    }
  }, [isOpen, currentSlotId]);

  if (!isOpen) return null;

  const handleQuickAdd = () => {
    const trimmed = newPlayerName.trim();
    if (!trimmed || !onAddPlayer) return;
    const created = onAddPlayer(battingTeam.id, trimmed);
    if (created) {
      setSelectedId(created.id);
      setNewPlayerName('');
    }
  };

  const handleConfirm = () => {
    if (!selectedId) return;
    onSelectBatsman(selectedId, isStriker);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-5 sm:p-6 text-slate-100">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-4">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
              Crease Adjustment
            </div>
            <h2 className="text-base sm:text-lg font-bold text-white tracking-tight">
              Change {isStriker ? 'Striker' : 'Non-Striker'} Batsman
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-xs text-slate-400 mb-3">
          Select who should be batting at the {isStriker ? 'striker' : 'non-striker'} end:
        </p>

        {onAddPlayer && (
          <div className="mb-3 flex gap-2">
            <input
              type="text"
              value={newPlayerName}
              onChange={(e) => setNewPlayerName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleQuickAdd();
                }
              }}
              placeholder={`Add new player to ${battingTeam.name}...`}
              className="flex-1 px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-500"
            />
            <button
              type="button"
              onClick={handleQuickAdd}
              disabled={!newPlayerName.trim()}
              className="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-800 disabled:text-slate-500 text-white text-xs font-bold flex items-center gap-1 transition shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add</span>
            </button>
          </div>
        )}

        <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
          {battingTeam.players.map((p) => {
            const stats = innings.batsmen[p.id];
            const isOtherSlot = p.id === otherSlotId;
            const isDismissed = stats && !stats.isNotOut;
            const isSelected = p.id === selectedId;

            return (
              <button
                key={p.id}
                type="button"
                disabled={isOtherSlot || isDismissed}
                onClick={() => setSelectedId(p.id)}
                className={`w-full p-3 rounded-xl border text-left transition flex items-center justify-between ${
                  isSelected
                    ? 'bg-emerald-950/60 border-emerald-500 text-emerald-200 shadow-sm'
                    : isOtherSlot || isDismissed
                    ? 'bg-slate-950/40 border-slate-800/40 text-slate-500 cursor-not-allowed opacity-50'
                    : 'bg-slate-950 border-slate-800 text-slate-200 hover:border-slate-700'
                }`}
              >
                <div>
                  <div className="text-xs sm:text-sm font-semibold flex items-center gap-1.5">
                    {p.name}
                    {p.isCaptain && <span className="text-[10px] text-amber-400">(C)</span>}
                    {p.isWicketKeeper && <span className="text-[10px] text-slate-400">(WK)</span>}
                    {isOtherSlot && (
                      <span className="text-[10px] text-slate-400 font-normal">
                        [Already at other end]
                      </span>
                    )}
                    {isDismissed && (
                      <span className="text-[10px] text-rose-400 font-normal">
                        [Out: {stats?.dismissal?.description || 'Dismissed'}]
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-slate-400 font-mono mt-0.5">
                    {stats
                      ? `${stats.runs} runs (${stats.balls}b) · ${stats.fours}x4 · ${stats.sixes}x6`
                      : 'Yet to bat'}
                  </div>
                </div>

                {isSelected && <UserCheck className="w-5 h-5 text-emerald-400 shrink-0" />}
              </button>
            );
          })}
        </div>

        <div className="mt-5 pt-3 border-t border-slate-800 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-slate-400 hover:text-white transition"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={!selectedId}
            onClick={handleConfirm}
            className={`px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold shadow-lg transition ${
              selectedId
                ? 'bg-emerald-600 hover:bg-emerald-500 text-white active:scale-[0.98]'
                : 'bg-slate-800 text-slate-500 cursor-not-allowed'
            }`}
          >
            Confirm Batsman
          </button>
        </div>
      </div>
    </div>
  );
};
