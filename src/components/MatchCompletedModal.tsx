import React, { useEffect } from 'react';
import { Match } from '../types/cricket';
import { Trophy, Star, Download, Printer, RotateCcw, X, Share2 } from 'lucide-react';
import confetti from 'canvas-confetti';
import { exportMatchJSON } from '../utils/storage';

interface MatchCompletedModalProps {
  isOpen: boolean;
  match: Match;
  onClose: () => void;
  onStartNewMatch: () => void;
  onViewScorecard: () => void;
}

export const MatchCompletedModal: React.FC<MatchCompletedModalProps> = ({
  isOpen,
  match,
  onClose,
  onStartNewMatch,
  onViewScorecard,
}) => {
  useEffect(() => {
    if (isOpen) {
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
        });
      } catch {
        // Safe fallback if canvas is unavailable
      }
    }
  }, [isOpen]);

  if (!isOpen || !match.result) return null;

  const res = match.result;
  const inn1 = match.innings1;
  const inn2 = match.innings2;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 overflow-y-auto">
      <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl p-6 text-slate-100 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Trophy & Winner header */}
        <div className="text-center pb-4 border-b border-slate-800">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-amber-500/10 text-amber-400 border border-amber-500/20 flex items-center justify-center mb-3 shadow-lg">
            <Trophy className="w-8 h-8" />
          </div>
          <div className="text-xs font-bold uppercase tracking-wider text-emerald-400 mb-1">
            Match Finished
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
            {res.summary}
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            {match.title} · {match.venue} · {match.date}
          </p>
        </div>

        {/* Scores side by side */}
        <div className="grid grid-cols-2 gap-3 my-4">
          <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 text-center">
            <div className="text-xs text-slate-400 truncate">{inn1.battingTeamName}</div>
            <div className="text-lg font-black text-white font-mono mt-1">
              {inn1.totalRuns}/{inn1.totalWickets}
            </div>
            <div className="text-[11px] text-slate-500 font-mono">({inn1.displayOvers} ov)</div>
          </div>

          <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 text-center">
            <div className="text-xs text-slate-400 truncate">
              {inn2 ? inn2.battingTeamName : '2nd Innings'}
            </div>
            <div className="text-lg font-black text-white font-mono mt-1">
              {inn2 ? `${inn2.totalRuns}/${inn2.totalWickets}` : 'N/A'}
            </div>
            <div className="text-[11px] text-slate-500 font-mono">
              {inn2 ? `(${inn2.displayOvers} ov)` : ''}
            </div>
          </div>
        </div>

        {/* Player of the match */}
        {res.manOfTheMatch && (
          <div className="p-4 rounded-xl bg-amber-950/20 border border-amber-800/40 my-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0">
              <Star className="w-5 h-5 fill-amber-400" />
            </div>
            <div>
              <div className="text-[11px] font-bold text-amber-400 uppercase tracking-wide">
                Player of the Match
              </div>
              <div className="text-sm font-bold text-white">
                {res.manOfTheMatch.playerName}{' '}
                <span className="text-xs text-slate-400 font-normal">
                  ({res.manOfTheMatch.teamName})
                </span>
              </div>
              <div className="text-xs text-slate-300 font-mono mt-0.5">
                {res.manOfTheMatch.reason}
              </div>
            </div>
          </div>
        )}

        {/* Action Controls */}
        <div className="space-y-2 pt-2 border-t border-slate-800">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onViewScorecard}
              className="py-2.5 px-3 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-semibold border border-slate-700 transition"
            >
              View Full Scorecard
            </button>
            <button
              type="button"
              onClick={() => exportMatchJSON(match)}
              className="py-2.5 px-3 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-semibold border border-slate-700 transition flex items-center justify-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5 text-emerald-400" />
              Download JSON
            </button>
          </div>

          <button
            type="button"
            onClick={onStartNewMatch}
            className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 active:scale-[0.98] text-white rounded-xl text-xs sm:text-sm font-bold shadow-lg transition flex items-center justify-center gap-2"
          >
            <RotateCcw className="w-4 h-4 stroke-[2.5]" />
            <span>Start Another Match</span>
          </button>
        </div>
      </div>
    </div>
  );
};
