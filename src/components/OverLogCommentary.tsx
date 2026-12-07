import React, { useState, useEffect } from 'react';
import { Match, Innings, BallEvent } from '../types/cricket';
import { Undo2 } from 'lucide-react';

interface OverLogCommentaryProps {
  match: Match;
  onDeleteLastBall?: () => void;
}

export const OverLogCommentary: React.FC<OverLogCommentaryProps> = ({ match, onDeleteLastBall }) => {
  const [selectedInnings, setSelectedInnings] = useState<1 | 2>(
    match.currentInningsNumber || 1
  );

  useEffect(() => {
    setSelectedInnings(match.currentInningsNumber || 1);
  }, [match.id, match.currentInningsNumber]);

  const inn1 = match.innings1;
  const inn2 = match.innings2;
  const currentInnings: Innings | null =
    selectedInnings === 1 ? inn1 : inn2;
  const isViewingActiveInnings = selectedInnings === match.currentInningsNumber;

  if (!currentInnings) {
    return (
      <div className="p-8 text-center text-slate-500 text-sm">
        Second innings has not started yet.
      </div>
    );
  }

  // Group balls by overNumber
  const overGroups: { overNumber: number; balls: BallEvent[] }[] = [];
  currentInnings.balls.forEach((b) => {
    let group = overGroups.find((g) => g.overNumber === b.overNumber);
    if (!group) {
      group = { overNumber: b.overNumber, balls: [] };
      overGroups.push(group);
    }
    group.balls.push(b);
  });

  // Reverse so newest overs are at the top, or keep chronologic
  const displayedOvers = [...overGroups].reverse();

  return (
    <div className="w-full bg-slate-900 border border-slate-800 rounded-2xl shadow-xl overflow-hidden space-y-4">
      {/* Top Bar */}
      <div className="p-4 bg-slate-950/80 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedInnings(1)}
            className={`px-3 py-1 rounded-xl text-xs font-bold transition ${
              selectedInnings === 1
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            1st Innings: {inn1.battingTeamName}
          </button>
          {inn2 && (
            <button
              type="button"
              onClick={() => setSelectedInnings(2)}
              className={`px-3 py-1 rounded-xl text-xs font-bold transition ${
                selectedInnings === 2
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              2nd Innings: {inn2.battingTeamName}
            </button>
          )}
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-slate-400">
            Total Deliveries: <strong className="text-white font-mono">{currentInnings.balls.length}</strong>
          </span>
          {onDeleteLastBall && isViewingActiveInnings && currentInnings.balls.length > 0 && (
            <button
              type="button"
              onClick={onDeleteLastBall}
              className="px-2.5 py-1 rounded-xl bg-slate-800 hover:bg-rose-950/60 border border-slate-700 hover:border-rose-700/60 text-slate-200 hover:text-rose-300 text-xs font-semibold flex items-center gap-1.5 transition active:scale-95"
              title="Undo and delete the last recorded delivery in this innings"
            >
              <Undo2 className="w-3.5 h-3.5 text-rose-400" />
              <span>Undo<span className="hidden sm:inline"> Last Ball</span></span>
            </button>
          )}
        </div>
      </div>

      <div className="p-4 sm:p-5 space-y-4">
        {displayedOvers.length === 0 ? (
          <div className="p-8 text-center text-slate-500 text-sm">
            No balls bowled yet in this innings.
          </div>
        ) : (
          displayedOvers.map((group) => {
            const overRuns = group.balls.reduce((acc, b) => acc + b.totalBallRuns, 0);
            const wicketsCount = group.balls.filter((b) => b.isWicket).length;
            const bowlerName = group.balls[0]?.bowlerName || 'Bowler';

            return (
              <div
                key={group.overNumber}
                className="border border-slate-800 rounded-xl overflow-hidden bg-slate-950/60"
              >
                {/* Over Header */}
                <div className="px-4 py-2 bg-slate-950 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-white uppercase tracking-wide">
                      Over {group.overNumber + 1}
                    </span>
                    <span aria-hidden="true" className="text-slate-600">·</span>
                    <span className="text-slate-300 font-medium">Bowler: {bowlerName}</span>
                  </div>
                  <div className="flex items-center gap-2.5 font-mono">
                    <span className="text-slate-200 font-semibold">{overRuns} runs</span>
                    {wicketsCount > 0 && (
                      <span className="text-rose-400 font-bold">
                        {wicketsCount} wicket{wicketsCount > 1 ? 's' : ''}
                      </span>
                    )}
                  </div>
                </div>

                {/* Over Deliveries List */}
                <div className="divide-y divide-slate-800/40">
                  {group.balls.map((b) => (
                    <div
                      key={b.id}
                      className="px-4 py-2.5 flex items-start justify-between gap-3 text-xs hover:bg-slate-900/40 transition"
                    >
                      <div className="flex items-start gap-2.5">
                        {/* Ball indicator number e.g. 3.2 */}
                        <span className="font-mono text-slate-400 w-8 shrink-0 text-[11px] pt-0.5">
                          {b.overNumber}.{b.ballInOver}
                        </span>

                        {/* Commentary description */}
                        <div>
                          <div className="text-slate-200">
                            <span className="font-semibold text-white">{b.bowlerName}</span> to{' '}
                            <span className="font-semibold text-white">{b.strikerName}</span>
                          </div>
                          <div className="text-[11px] text-slate-400 mt-0.5">
                            {b.commentary}
                          </div>
                        </div>
                      </div>

                      {/* Result Pill */}
                      <div className="shrink-0 font-mono">
                        {b.isWicket ? (
                          <span className="px-2 py-0.5 rounded bg-rose-600 text-white font-bold text-xs">
                            WICKET
                          </span>
                        ) : b.isBoundarySix ? (
                          <span className="px-2 py-0.5 rounded bg-purple-600 text-white font-black text-xs">
                            6 RUNS
                          </span>
                        ) : b.isBoundaryFour ? (
                          <span className="px-2 py-0.5 rounded bg-emerald-600 text-white font-black text-xs">
                            4 RUNS
                          </span>
                        ) : b.extraType === 'wide' ? (
                          <span className="px-2 py-0.5 rounded bg-amber-600/90 text-white font-semibold text-xs">
                            WD (+{b.totalBallRuns})
                          </span>
                        ) : b.extraType === 'no_ball' ? (
                          <span className="px-2 py-0.5 rounded bg-amber-600/90 text-white font-semibold text-xs">
                            NB (+{b.totalBallRuns})
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-200 font-semibold text-xs border border-slate-700">
                            {b.totalBallRuns} {b.totalBallRuns === 1 ? 'run' : 'runs'}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
