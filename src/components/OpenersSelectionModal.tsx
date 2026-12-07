import React, { useState, useEffect } from 'react';
import { Innings, Team } from '../types/cricket';
import { initializeInningsWithOpeners } from '../utils/cricketRules';
import { User, ShieldAlert, Play, Check } from 'lucide-react';

interface OpenersSelectionModalProps {
  isOpen: boolean;
  innings: Innings;
  battingTeam: Team;
  bowlingTeam: Team;
  onConfirm: (updatedInnings: Innings) => void;
}

export const OpenersSelectionModal: React.FC<OpenersSelectionModalProps> = ({
  isOpen,
  innings,
  battingTeam,
  bowlingTeam,
  onConfirm,
}) => {
  const [strikerId, setStrikerId] = useState<string>('');
  const [nonStrikerId, setNonStrikerId] = useState<string>('');
  const [bowlerId, setBowlerId] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  // Synchronize openers whenever modal is opened or team players change
  useEffect(() => {
    if (isOpen && battingTeam.players.length > 0 && bowlingTeam.players.length > 0) {
      const defaultStriker = battingTeam.players[0]?.id || '';
      const defaultNonStriker =
        battingTeam.players.length > 1
          ? battingTeam.players[1]?.id
          : battingTeam.players[0]?.id || '';
      const defaultBowler =
        bowlingTeam.players[bowlingTeam.players.length - 1]?.id ||
        bowlingTeam.players[0]?.id ||
        '';

      setStrikerId(defaultStriker);
      setNonStrikerId(defaultNonStriker);
      setBowlerId(defaultBowler);
      setError(null);
    }
  }, [isOpen, battingTeam.id, bowlingTeam.id]);

  if (!isOpen) return null;

  // Ensure current IDs exist in the active squads, otherwise fallback
  const activeStriker =
    battingTeam.players.find((p) => p.id === strikerId) || battingTeam.players[0];
  const activeNonStriker =
    battingTeam.players.find((p) => p.id === nonStrikerId) ||
    battingTeam.players.find((p) => p.id !== activeStriker?.id) ||
    battingTeam.players[1] ||
    activeStriker;
  const activeBowler =
    bowlingTeam.players.find((p) => p.id === bowlerId) ||
    bowlingTeam.players[bowlingTeam.players.length - 1] ||
    bowlingTeam.players[0];

  const handleStart = () => {
    if (!activeStriker || !activeNonStriker || !activeBowler) {
      setError('Please ensure both teams have players added before starting.');
      return;
    }
    if (activeStriker.id === activeNonStriker.id) {
      setError('Striker and Non-striker must be two different batsmen.');
      return;
    }

    const updated = initializeInningsWithOpeners(
      innings,
      battingTeam,
      bowlingTeam,
      activeStriker.id,
      activeNonStriker.id,
      activeBowler.id
    );
    onConfirm(updated);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-5 sm:p-6 text-slate-100">
        <div className="mb-5 pb-3 border-b border-slate-800">
          <div className="text-xs font-semibold uppercase tracking-wider text-emerald-400 mb-1">
            Innings {innings.inningsNumber} Opening Lineup
          </div>
          <h2 className="text-lg font-bold text-white tracking-tight">
            Select Opening Batsmen & Bowler
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Batting: <strong className="text-white">{battingTeam.name}</strong> · Bowling:{' '}
            <strong className="text-white">{bowlingTeam.name}</strong>
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-rose-950/60 border border-rose-800 text-rose-300 text-xs flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="space-y-4">
          {/* Striker */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-emerald-400" />
              Striker Batsman (On Strike)
            </label>
            <select
              value={activeStriker?.id || ''}
              onChange={(e) => {
                setStrikerId(e.target.value);
                setError(null);
              }}
              className="w-full px-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs sm:text-sm text-white focus:outline-none focus:border-emerald-500 font-medium"
            >
              {battingTeam.players.map((p) => (
                <option key={p.id} value={p.id} disabled={p.id === activeNonStriker?.id}>
                  {p.name} {p.id === activeNonStriker?.id ? '(Selected as Non-striker)' : ''}
                </option>
              ))}
            </select>
          </div>

          {/* Non Striker */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-slate-400" />
              Non-Striker Batsman
            </label>
            <select
              value={activeNonStriker?.id || ''}
              onChange={(e) => {
                setNonStrikerId(e.target.value);
                setError(null);
              }}
              className="w-full px-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs sm:text-sm text-white focus:outline-none focus:border-emerald-500 font-medium"
            >
              {battingTeam.players.map((p) => (
                <option key={p.id} value={p.id} disabled={p.id === activeStriker?.id}>
                  {p.name} {p.id === activeStriker?.id ? '(Selected as Striker)' : ''}
                </option>
              ))}
            </select>
          </div>

          {/* Opening Bowler */}
          <div className="pt-2 border-t border-slate-800">
            <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1.5">
              <Play className="w-3.5 h-3.5 text-amber-400" />
              Opening Bowler ({bowlingTeam.name})
            </label>
            <select
              value={activeBowler?.id || ''}
              onChange={(e) => {
                setBowlerId(e.target.value);
                setError(null);
              }}
              className="w-full px-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs sm:text-sm text-white focus:outline-none focus:border-emerald-500 font-medium"
            >
              {bowlingTeam.players.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-6 pt-4 border-t border-slate-800 flex justify-end">
          <button
            type="button"
            onClick={handleStart}
            className="w-full sm:w-auto px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 active:scale-[0.98] text-white rounded-xl text-xs sm:text-sm font-bold shadow-lg transition flex items-center justify-center gap-2"
          >
            <Check className="w-4 h-4 stroke-[3]" />
            Begin Scoring Innings {innings.inningsNumber}
          </button>
        </div>
      </div>
    </div>
  );
};
