import React, { useState, useEffect } from 'react';
import { Match, Team, Innings } from '../types/cricket';
import { createEmptyInnings, initializeInningsWithOpeners } from '../utils/cricketRules';
import { Target, Flag, ArrowRight, User } from 'lucide-react';

interface InningsBreakModalProps {
  isOpen: boolean;
  match: Match;
  onStartSecondInnings: (innings2: Innings) => void;
}

export const InningsBreakModal: React.FC<InningsBreakModalProps> = ({
  isOpen,
  match,
  onStartSecondInnings,
}) => {
  const inn1 = match.innings1;
  const target = inn1.totalRuns + 1;

  // In 2nd innings, batting team is the bowling team from 1st innings
  const chasingTeam: Team =
    match.teamA.id === inn1.bowlingTeamId ? match.teamA : match.teamB;
  const defendingTeam: Team =
    match.teamA.id === inn1.battingTeamId ? match.teamA : match.teamB;

  const [strikerId, setStrikerId] = useState<string>('');
  const [nonStrikerId, setNonStrikerId] = useState<string>('');
  const [bowlerId, setBowlerId] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen && chasingTeam.players.length > 0 && defendingTeam.players.length > 0) {
      setStrikerId(chasingTeam.players[0]?.id || '');
      setNonStrikerId(chasingTeam.players[1]?.id || chasingTeam.players[0]?.id || '');
      setBowlerId(
        defendingTeam.players[defendingTeam.players.length - 1]?.id ||
        defendingTeam.players[0]?.id ||
        ''
      );
      setError(null);
    }
  }, [isOpen, chasingTeam.id, defendingTeam.id]);

  if (!isOpen) return null;

  const activeStriker =
    chasingTeam.players.find((p) => p.id === strikerId) || chasingTeam.players[0];
  const activeNonStriker =
    chasingTeam.players.find((p) => p.id === nonStrikerId) ||
    chasingTeam.players.find((p) => p.id !== activeStriker?.id) ||
    chasingTeam.players[1] ||
    activeStriker;
  const activeBowler =
    defendingTeam.players.find((p) => p.id === bowlerId) ||
    defendingTeam.players[defendingTeam.players.length - 1] ||
    defendingTeam.players[0];

  const handleStartChase = () => {
    if (!activeStriker || !activeNonStriker || !activeBowler) {
      setError('Please select striker, non-striker, and opening bowler.');
      return;
    }
    if (activeStriker.id === activeNonStriker.id) {
      setError('Striker and Non-striker cannot be the same batsman.');
      return;
    }

    let inn2 = createEmptyInnings(2, chasingTeam, defendingTeam);
    inn2 = initializeInningsWithOpeners(
      inn2,
      chasingTeam,
      defendingTeam,
      activeStriker.id,
      activeNonStriker.id,
      activeBowler.id
    );

    onStartSecondInnings(inn2);
  };

  const reqRunRate = (target / match.settings.totalOvers).toFixed(2);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 overflow-y-auto">
      <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-5 sm:p-6 text-slate-100">
        <div className="text-center pb-4 border-b border-slate-800">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-xs font-semibold mb-2">
            <Flag className="w-3.5 h-3.5" /> Innings 1 Concluded
          </div>
          <h2 className="text-xl font-black text-white tracking-tight">
            Target: {target} Runs
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            <strong className="text-slate-200">{defendingTeam.name}</strong> scored{' '}
            <strong className="text-white font-mono">{inn1.totalRuns}/{inn1.totalWickets}</strong> in{' '}
            <strong className="text-white font-mono">{inn1.displayOvers}</strong> overs ({inn1.completionReason || 'Overs completed'}).
          </p>
        </div>

        {/* Target summary banner */}
        <div className="my-4 p-4 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center">
              <Target className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs text-slate-400">Equation for {chasingTeam.name}</div>
              <div className="text-sm font-bold text-white">
                Needs {target} runs in {match.settings.totalOvers} overs
              </div>
            </div>
          </div>
          <div className="text-right font-mono">
            <div className="text-[11px] text-slate-500">Req Run Rate</div>
            <div className="text-sm font-bold text-amber-400">{reqRunRate}</div>
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-rose-950/60 border border-rose-800 text-rose-300 text-xs">
            {error}
          </div>
        )}

        {/* Lineup selection for 2nd innings */}
        <div className="space-y-3.5 text-xs">
          <div className="font-semibold text-slate-300">Set 2nd Innings Openers:</div>

          <div>
            <label className="block text-slate-400 mb-1 flex items-center gap-1">
              <User className="w-3.5 h-3.5 text-emerald-400" />
              Striker ({chasingTeam.name})
            </label>
            <select
              value={strikerId}
              onChange={(e) => setStrikerId(e.target.value)}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 focus:outline-none focus:border-emerald-500"
            >
              {chasingTeam.players.map((p) => (
                <option key={p.id} value={p.id} disabled={p.id === nonStrikerId}>
                  {p.name} {p.id === nonStrikerId ? '(Selected as Non-striker)' : ''}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-slate-400 mb-1 flex items-center gap-1">
              <User className="w-3.5 h-3.5 text-slate-400" />
              Non-Striker ({chasingTeam.name})
            </label>
            <select
              value={nonStrikerId}
              onChange={(e) => setNonStrikerId(e.target.value)}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 focus:outline-none focus:border-emerald-500"
            >
              {chasingTeam.players.map((p) => (
                <option key={p.id} value={p.id} disabled={p.id === strikerId}>
                  {p.name} {p.id === strikerId ? '(Selected as Striker)' : ''}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-slate-400 mb-1 flex items-center gap-1">
              <Target className="w-3.5 h-3.5 text-amber-400" />
              Opening Bowler ({defendingTeam.name})
            </label>
            <select
              value={bowlerId}
              onChange={(e) => setBowlerId(e.target.value)}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 focus:outline-none focus:border-emerald-500"
            >
              {defendingTeam.players.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-6 pt-4 border-t border-slate-800">
          <button
            type="button"
            onClick={handleStartChase}
            className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 active:scale-[0.98] text-white rounded-xl text-sm font-bold shadow-lg transition flex items-center justify-center gap-2"
          >
            <span>Start 2nd Innings Run Chase</span>
            <ArrowRight className="w-4 h-4 stroke-[3]" />
          </button>
        </div>
      </div>
    </div>
  );
};
