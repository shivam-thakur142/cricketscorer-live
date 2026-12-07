import React, { useState, useEffect } from 'react';
import { Innings, Team, DismissalType, Dismissal, Player } from '../types/cricket';
import { X, AlertCircle, Plus } from 'lucide-react';

interface WicketModalProps {
  isOpen: boolean;
  onClose: () => void;
  innings: Innings;
  battingTeam: Team;
  bowlingTeam: Team;
  onConfirmWicket: (dismissal: Dismissal, newBatsmanId?: string, runsCompleted?: number) => void;
  onAddPlayer?: (teamId: string, name: string) => Player | null;
}

export const WicketModal: React.FC<WicketModalProps> = ({
  isOpen,
  onClose,
  innings,
  battingTeam,
  bowlingTeam,
  onConfirmWicket,
  onAddPlayer,
}) => {
  const [dismissalType, setDismissalType] = useState<DismissalType>('bowled');
  const [outBatsmanId, setOutBatsmanId] = useState<string>('');
  const [fielderId, setFielderId] = useState<string>('');
  const [runOutRunsCompleted, setRunOutRunsCompleted] = useState<number>(0);
  const [newBatsmanId, setNewBatsmanId] = useState<string>('');
  const [quickNewPlayerName, setQuickNewPlayerName] = useState<string>('');

  // Available batsmen who haven't batted yet
  const battedPlayerIds = Object.keys(innings.batsmen);
  const availableNextBatsmen = battingTeam.players.filter(
    (p) => !battedPlayerIds.includes(p.id)
  );

  // Sync state whenever modal opens
  useEffect(() => {
    if (isOpen) {
      setDismissalType('bowled');
      const defaultOut = innings.currentStrikerId || '';
      setOutBatsmanId(defaultOut);
      setFielderId('');
      setRunOutRunsCompleted(0);
      setQuickNewPlayerName('');

      const unbatted = battingTeam.players.filter((p) => !Object.keys(innings.batsmen).includes(p.id));
      setNewBatsmanId(unbatted[0]?.id || '');
    }
  }, [isOpen, innings.currentStrikerId, innings.currentNonStrikerId]);

  if (!isOpen) return null;

  const handleQuickAddBatsman = () => {
    const trimmed = quickNewPlayerName.trim();
    if (!trimmed || !onAddPlayer) return;
    const created = onAddPlayer(battingTeam.id, trimmed);
    if (created) {
      setNewBatsmanId(created.id);
      setQuickNewPlayerName('');
    }
  };

  const striker =
    innings.batsmen[innings.currentStrikerId || ''] ||
    battingTeam.players.find((p) => p.id === innings.currentStrikerId);
  const nonStriker =
    innings.batsmen[innings.currentNonStrikerId || ''] ||
    battingTeam.players.find((p) => p.id === innings.currentNonStrikerId);
  const bowler =
    innings.bowlers[innings.currentBowlerId || ''] ||
    bowlingTeam.players.find((p) => p.id === innings.currentBowlerId);

  const effectiveOutId =
    outBatsmanId === innings.currentNonStrikerId
      ? innings.currentNonStrikerId || ''
      : innings.currentStrikerId || outBatsmanId;

  const maxWickets = Math.max(1, battingTeam.players.length - 1);
  const isLastWicket = innings.totalWickets + 1 >= maxWickets;

  const handleConfirm = () => {
    const outPlayer =
      battingTeam.players.find((p) => p.id === effectiveOutId) ||
      innings.batsmen[effectiveOutId];
    const outName =
      outPlayer?.name ||
      (effectiveOutId === innings.currentStrikerId ? striker?.name : nonStriker?.name) ||
      'Batsman';
    const bowlerName = bowler?.name || 'Bowler';
    const fielder = bowlingTeam.players.find((p) => p.id === fielderId);
    const fielderName = fielder?.name;

    let desc = '';
    switch (dismissalType) {
      case 'bowled':
        desc = `b ${bowlerName}`;
        break;
      case 'caught':
        desc = `c ${fielderName || 'sub'} b ${bowlerName}`;
        break;
      case 'lbw':
        desc = `lbw b ${bowlerName}`;
        break;
      case 'run_out':
        desc = `run out (${fielderName || 'direct hit'})`;
        break;
      case 'stumped':
        desc = `st ${fielderName || 'wk'} b ${bowlerName}`;
        break;
      case 'hit_wicket':
        desc = `hit wicket b ${bowlerName}`;
        break;
      case 'retired_hurt':
        desc = 'retired hurt';
        break;
      default:
        desc = `${dismissalType} b ${bowlerName}`;
    }

    const dismissal: Dismissal = {
      type: dismissalType,
      bowlerId: innings.currentBowlerId || undefined,
      bowlerName,
      fielderId: fielder?.id,
      fielderName,
      outBatsmanId: effectiveOutId,
      outBatsmanName: outName,
      description: desc,
    };

    onConfirmWicket(
      dismissal,
      isLastWicket ? undefined : newBatsmanId,
      dismissalType === 'run_out' ? runOutRunsCompleted : 0
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-5 sm:p-6 text-slate-100 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-4">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-rose-400">Record Wicket / Dismissal</h2>
            <p className="text-xs text-slate-400">Current Bowler: {bowler?.name || 'Bowler'}</p>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4">
          {/* Who is out */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Which Batsman is Dismissed?
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setOutBatsmanId(innings.currentStrikerId || '')}
                className={`p-3 rounded-xl text-xs font-bold border transition text-left ${
                  effectiveOutId === innings.currentStrikerId
                    ? 'bg-rose-950/60 border-rose-500 text-rose-300 shadow-sm'
                    : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                }`}
              >
                <div className="text-white">{striker?.name || 'Striker'}</div>
                <div className="text-[11px] text-slate-400 font-normal">Striker ({striker?.runs || 0} runs)</div>
              </button>
              <button
                type="button"
                onClick={() => setOutBatsmanId(innings.currentNonStrikerId || '')}
                className={`p-3 rounded-xl text-xs font-bold border transition text-left ${
                  effectiveOutId === innings.currentNonStrikerId
                    ? 'bg-rose-950/60 border-rose-500 text-rose-300 shadow-sm'
                    : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                }`}
              >
                <div className="text-white">{nonStriker?.name || 'Non-Striker'}</div>
                <div className="text-[11px] text-slate-400 font-normal">Non-Striker ({nonStriker?.runs || 0} runs)</div>
              </button>
            </div>
          </div>

          {/* Dismissal Method */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Dismissal Type</label>
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-1.5">
              {[
                { type: 'bowled', label: 'Bowled' },
                { type: 'caught', label: 'Caught' },
                { type: 'lbw', label: 'LBW' },
                { type: 'run_out', label: 'Run Out' },
                { type: 'stumped', label: 'Stumped' },
                { type: 'hit_wicket', label: 'Hit Wicket' },
                { type: 'retired_hurt', label: 'Retired' },
              ].map((item) => (
                <button
                  key={item.type}
                  type="button"
                  onClick={() => setDismissalType(item.type as DismissalType)}
                  className={`py-2 px-1.5 rounded-xl text-xs font-semibold border transition text-center ${
                    dismissalType === item.type
                      ? 'bg-rose-600 text-white border-rose-500 shadow-sm'
                      : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Fielder Selection (Caught, Stumped, Run Out) */}
          {(dismissalType === 'caught' ||
            dismissalType === 'stumped' ||
            dismissalType === 'run_out') && (
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                {dismissalType === 'caught'
                  ? 'Fielder who took the catch'
                  : dismissalType === 'stumped'
                  ? 'Wicket-Keeper / Fielder'
                  : 'Fielder involved in Run Out'}
              </label>
              <select
                value={fielderId}
                onChange={(e) => setFielderId(e.target.value)}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs sm:text-sm text-white focus:outline-none focus:border-rose-500 font-medium"
              >
                <option value="">Select Fielder (optional)</option>
                {bowlingTeam.players.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} {p.isWicketKeeper ? '(WK)' : ''}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Runs Completed for Run Out */}
          {dismissalType === 'run_out' && (
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Runs Completed Before Run Out
              </label>
              <div className="grid grid-cols-4 gap-2">
                {[0, 1, 2, 3].map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRunOutRunsCompleted(r)}
                    className={`py-2 rounded-xl text-xs font-bold border transition ${
                      runOutRunsCompleted === r
                        ? 'bg-rose-600 text-white border-rose-500'
                        : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    {r} {r === 1 ? 'Run' : 'Runs'}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Next Batsman Selection */}
          {!isLastWicket ? (
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-slate-300">
                Next Batsman to Arrive
              </label>
              {availableNextBatsmen.length > 0 ? (
                <select
                  value={newBatsmanId}
                  onChange={(e) => setNewBatsmanId(e.target.value)}
                  className="w-full px-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs sm:text-sm text-white focus:outline-none focus:border-emerald-500 font-medium"
                >
                  {availableNextBatsmen.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              ) : (
                <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-amber-400">
                  No more reserve batsmen left in the squad.
                </div>
              )}

              {onAddPlayer && (
                <div className="flex gap-2 pt-1">
                  <input
                    type="text"
                    value={quickNewPlayerName}
                    onChange={(e) => setQuickNewPlayerName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleQuickAddBatsman();
                      }
                    }}
                    placeholder="Or add a new batsman name..."
                    className="flex-1 px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-500"
                  />
                  <button
                    type="button"
                    onClick={handleQuickAddBatsman}
                    disabled={!quickNewPlayerName.trim()}
                    className="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-800 disabled:text-slate-500 text-white text-xs font-bold flex items-center gap-1 transition shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="p-3 bg-amber-950/40 border border-amber-800/80 rounded-xl text-xs text-amber-300 space-y-2">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>
                  This is the final wicket ({maxWickets} down). The batting team will be <strong>All Out</strong>!
                </span>
              </div>
              {onAddPlayer && (
                <div className="flex gap-2 pt-1">
                  <input
                    type="text"
                    value={quickNewPlayerName}
                    onChange={(e) => setQuickNewPlayerName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleQuickAddBatsman();
                      }
                    }}
                    placeholder="Need another batter? Add player..."
                    className="flex-1 px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-500"
                  />
                  <button
                    type="button"
                    onClick={handleQuickAddBatsman}
                    disabled={!quickNewPlayerName.trim()}
                    className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-800 disabled:text-slate-500 text-white text-xs font-bold flex items-center gap-1 transition shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="mt-6 pt-4 border-t border-slate-800 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-slate-400 hover:text-white transition"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            className="px-6 py-2.5 bg-rose-600 hover:bg-rose-500 active:scale-[0.98] text-white rounded-xl text-xs sm:text-sm font-bold shadow-lg shadow-rose-950/50 transition"
          >
            Confirm Wicket
          </button>
        </div>
      </div>
    </div>
  );
};
