import React from 'react';
import { Match, Innings, Team } from '../types/cricket';
import { calculateRunRate } from '../utils/cricketRules';
import { ArrowLeftRight, Flame, Pencil } from 'lucide-react';

interface LiveScoreboardProps {
  match: Match;
  activeInnings: Innings;
  battingTeam: Team;
  bowlingTeam: Team;
  onSwapStrike: () => void;
  onChangeBowlerClick: () => void;
  onChangeBatsmanClick?: (isStriker: boolean) => void;
  onEditTeamsClick?: (teamId?: string) => void;
}

export const LiveScoreboard: React.FC<LiveScoreboardProps> = ({
  match,
  activeInnings,
  battingTeam,
  bowlingTeam,
  onSwapStrike,
  onChangeBowlerClick,
  onChangeBatsmanClick,
  onEditTeamsClick,
}) => {
  const striker = activeInnings.batsmen[activeInnings.currentStrikerId || ''];
  const nonStriker = activeInnings.batsmen[activeInnings.currentNonStrikerId || ''];
  const bowler = activeInnings.bowlers[activeInnings.currentBowlerId || ''];

  const resolvedStrikerName =
    striker?.name && striker.name !== 'Striker'
      ? striker.name
      : battingTeam.players.find((p) => p.id === activeInnings.currentStrikerId)?.name ||
        battingTeam.players[0]?.name ||
        'Striker';

  const resolvedNonStrikerName =
    nonStriker?.name && nonStriker.name !== 'Non-Striker'
      ? nonStriker.name
      : battingTeam.players.find((p) => p.id === activeInnings.currentNonStrikerId)?.name ||
        battingTeam.players.find((p) => p.id !== activeInnings.currentStrikerId)?.name ||
        battingTeam.players[1]?.name ||
        'Non-Striker';

  const resolvedBowlerName =
    bowler?.name && bowler.name !== 'Bowler'
      ? bowler.name
      : bowlingTeam.players.find((p) => p.id === activeInnings.currentBowlerId)?.name ||
        bowlingTeam.players[0]?.name ||
        'Bowler';

  const crr = calculateRunRate(
    activeInnings.totalRuns,
    activeInnings.legalBallsBowled,
    match.settings.ballsPerOver
  );

  // 2nd innings chase calculations
  const isSecondInnings = activeInnings.inningsNumber === 2;
  const target = match.targetRuns || (match.innings1.totalRuns + 1);
  const runsNeeded = target - activeInnings.totalRuns;
  const totalInningsBalls = match.settings.totalOvers * match.settings.ballsPerOver;
  const ballsRemaining = Math.max(0, totalInningsBalls - activeInnings.legalBallsBowled);
  const rrr =
    ballsRemaining > 0 && runsNeeded > 0
      ? Number(((runsNeeded / (ballsRemaining / match.settings.ballsPerOver))).toFixed(2))
      : 0;

  // Balls in current active over
  const currentOverIndex = activeInnings.oversCompleted;
  const currentOverBalls = activeInnings.balls.filter(
    (b) => b.overNumber === currentOverIndex
  );
  const runsThisOver = currentOverBalls.reduce((acc, b) => acc + b.totalBallRuns, 0);

  return (
    <div className="w-full bg-slate-900 border border-slate-800 rounded-2xl shadow-xl overflow-hidden">
      {/* Top Banner: Match Context & Chase Status */}
      <div className="px-4 py-2 bg-slate-950/80 border-b border-slate-800/80 flex flex-wrap items-center justify-between text-xs text-slate-400 gap-2">
        <div className="flex items-center gap-1.5 font-medium flex-wrap">
          <span className="text-white font-bold">{match.title}</span>
          <span aria-hidden="true">·</span>
          <span>Innings {activeInnings.inningsNumber}</span>
          <span aria-hidden="true">·</span>
          <span className="text-slate-300">{activeInnings.battingTeamName} Batting</span>
          {onEditTeamsClick && (
            <button
              type="button"
              onClick={() => onEditTeamsClick(battingTeam.id)}
              className="ml-1 inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-800 hover:bg-slate-700 text-[11px] font-semibold text-emerald-400 hover:text-emerald-300 border border-slate-700 transition"
              title="Edit team or player names, or add new players"
            >
              <Pencil className="w-2.5 h-2.5" />
              <span>Edit Names</span>
            </button>
          )}
        </div>

        {isSecondInnings ? (
          <div className="flex items-center gap-2 font-mono">
            <span className="text-amber-400 font-semibold">Target {target}</span>
            <span aria-hidden="true">·</span>
            <span className="text-slate-200">
              Need <strong className="text-white">{runsNeeded}</strong> from{' '}
              <strong className="text-white">{ballsRemaining}b</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span className="text-slate-400">RRR: {rrr}</span>
          </div>
        ) : (
          <div className="flex items-center gap-2 font-mono text-slate-300">
            <span>CRR: <strong className="text-white">{crr}</strong></span>
            <span aria-hidden="true">·</span>
            <span>Max Overs: {match.settings.totalOvers}</span>
          </div>
        )}
      </div>

      {/* Main Score Display Zone */}
      <div className="p-4 sm:p-5 grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
        {/* Big Score Box (5 cols) */}
        <div className="md:col-span-5 flex flex-col justify-center">
          <div className="flex items-baseline gap-2">
            <span className="text-4xl sm:text-5xl font-black tracking-tight text-white font-mono tabular-nums">
              {activeInnings.totalRuns}
              <span className="text-rose-500 font-bold">/{activeInnings.totalWickets}</span>
            </span>
            <div className="flex flex-col">
              <span className="text-sm sm:text-base font-semibold text-slate-300 font-mono">
                ({activeInnings.displayOvers} / {match.settings.totalOvers} ov)
              </span>
              <span className="text-[11px] text-slate-400 font-mono">
                CRR: {crr} {isSecondInnings ? `· RRR: ${rrr}` : ''}
              </span>
            </div>
          </div>

          {/* Partnership & Free Hit */}
          <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
            <div className="text-slate-400">
              Partnership:{' '}
              <span className="text-slate-200 font-semibold font-mono">
                {activeInnings.currentPartnership.runs} runs ({activeInnings.currentPartnership.balls} balls)
              </span>
            </div>
            {activeInnings.isNextBallFreeHit && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-bold text-[11px] border border-amber-500/40 animate-pulse">
                <Flame className="w-3 h-3 text-amber-400" /> FREE HIT NEXT BALL
              </span>
            )}
          </div>
        </div>

        {/* Batsmen At Crease (7 cols) */}
        <div className="md:col-span-7 bg-slate-950/60 p-2.5 sm:p-3 rounded-xl border border-slate-800 space-y-2 min-w-0">
          {/* Header row */}
          <div className="flex items-center justify-between text-[11px] font-semibold text-slate-400 border-b border-slate-800/80 pb-1 gap-2">
            <span>Batsman</span>
            <div className="flex items-center gap-2 sm:gap-3 font-mono shrink-0">
              <span className="w-7 sm:w-8 text-right">R</span>
              <span className="w-6 text-right">B</span>
              <span className="w-5 text-right">4s</span>
              <span className="w-5 text-right">6s</span>
              <span className="w-10 sm:w-12 text-right">SR</span>
            </div>
          </div>

          {/* Striker Row */}
          <div className="flex items-center justify-between gap-2 text-xs py-0.5 bg-emerald-950/20 px-1.5 rounded-lg border border-emerald-900/30">
            <div className="flex items-center gap-1 min-w-0">
              <span className="text-emerald-400 font-bold shrink-0">🏏</span>
              <span className="font-bold text-white truncate">{resolvedStrikerName}</span>
              <span className="text-emerald-400 text-[10px] font-bold shrink-0">*</span>
              {onChangeBatsmanClick && (
                <button
                  type="button"
                  onClick={() => onChangeBatsmanClick(true)}
                  className="text-[10px] text-emerald-400/80 hover:text-emerald-300 underline ml-0.5 shrink-0"
                  title="Change batsman on strike"
                >
                  Change
                </button>
              )}
            </div>
            <div className="flex items-center gap-2 sm:gap-3 font-mono tabular-nums shrink-0">
              <span className="w-7 sm:w-8 text-right font-black text-white text-sm">{striker?.runs || 0}</span>
              <span className="w-6 text-right text-slate-400">{striker?.balls || 0}</span>
              <span className="w-5 text-right text-emerald-400">{striker?.fours || 0}</span>
              <span className="w-5 text-right text-purple-400">{striker?.sixes || 0}</span>
              <span className="w-10 sm:w-12 text-right text-slate-300 font-semibold">{striker?.strikeRate || 0}</span>
            </div>
          </div>

          {/* Non-Striker Row */}
          <div className="flex items-center justify-between gap-2 text-xs py-0.5 px-1.5">
            <div className="flex items-center gap-1 min-w-0">
              <span className="w-4 shrink-0"></span>
              <span className="font-medium text-slate-300 truncate">{resolvedNonStrikerName}</span>
              {onChangeBatsmanClick && (
                <button
                  type="button"
                  onClick={() => onChangeBatsmanClick(false)}
                  className="text-[10px] text-slate-400 hover:text-slate-200 underline ml-0.5 shrink-0"
                  title="Change non-striker batsman"
                >
                  Change
                </button>
              )}
            </div>
            <div className="flex items-center gap-2 sm:gap-3 font-mono tabular-nums shrink-0">
              <span className="w-7 sm:w-8 text-right font-bold text-slate-200">{nonStriker?.runs || 0}</span>
              <span className="w-6 text-right text-slate-400">{nonStriker?.balls || 0}</span>
              <span className="w-5 text-right text-slate-400">{nonStriker?.fours || 0}</span>
              <span className="w-5 text-right text-slate-400">{nonStriker?.sixes || 0}</span>
              <span className="w-10 sm:w-12 text-right text-slate-400">{nonStriker?.strikeRate || 0}</span>
            </div>
          </div>

          {/* Crease action bar */}
          <div className="pt-1 flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={onSwapStrike}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 active:scale-[0.98] text-[11px] font-semibold text-slate-200 border border-slate-700 transition shrink-0"
              title="Rotate / Swap batsman on strike"
            >
              <ArrowLeftRight className="w-3 h-3 text-emerald-400" />
              Swap Strike
            </button>
            <span className="text-[11px] text-slate-500 font-mono">
              Extras: {activeInnings.extras.total} (w {activeInnings.extras.wides}, nb {activeInnings.extras.noBalls}, b {activeInnings.extras.byes}, lb {activeInnings.extras.legByes})
            </span>
          </div>
        </div>
      </div>

      {/* Bowler Bar & Current Over Timeline */}
      <div className="px-4 py-3 bg-slate-950 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
        {/* Bowler Figures */}
        <div className="flex items-center gap-3">
          <div className="flex flex-col">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-semibold text-slate-400">Bowler:</span>
              <span className="text-xs font-bold text-white">{resolvedBowlerName}</span>
              <button
                onClick={onChangeBowlerClick}
                className="text-[10px] text-amber-400 hover:text-amber-300 underline ml-1"
              >
                Change
              </button>
            </div>
            <div className="text-[11px] text-slate-400 font-mono mt-0.5">
              <strong className="text-slate-200">{bowler?.displayOvers || '0.0'}</strong> ov ·{' '}
              <strong className="text-slate-200">{bowler?.maidens || 0}</strong> m ·{' '}
              <strong className="text-slate-200">{bowler?.runsConceded || 0}</strong> r ·{' '}
              <strong className="text-rose-400">{bowler?.wickets || 0}</strong> w ·{' '}
              Econ <strong className="text-slate-200">{bowler?.economy || 0}</strong>
            </div>
          </div>
        </div>

        {/* Current Over Delivery Pills */}
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <span className="text-xs text-slate-400 font-medium shrink-0">
            Over {currentOverIndex + 1}:
          </span>
          <div className="flex flex-wrap items-center gap-1.5 min-h-[28px]">
            {currentOverBalls.length === 0 ? (
              <span className="text-xs text-slate-600 italic">No balls bowled yet in this over</span>
            ) : (
              currentOverBalls.map((b) => {
                let badgeClass = 'bg-slate-800 text-slate-200 border-slate-700';
                let label = `${b.batsmanRuns}`;

                if (b.isWicket) {
                  badgeClass = 'bg-rose-600 text-white border-rose-500 font-bold';
                  label = 'W';
                } else if (b.isBoundarySix) {
                  badgeClass = 'bg-purple-600 text-white border-purple-500 font-black';
                  label = '6';
                } else if (b.isBoundaryFour) {
                  badgeClass = 'bg-emerald-600 text-white border-emerald-500 font-black';
                  label = '4';
                } else if (b.extraType === 'wide') {
                  badgeClass = 'bg-amber-600/90 text-white border-amber-500';
                  label = b.totalBallRuns > 1 ? `${b.totalBallRuns}Wd` : 'Wd';
                } else if (b.extraType === 'no_ball') {
                  badgeClass = 'bg-amber-600/90 text-white border-amber-500';
                  label = b.totalBallRuns > 1 ? `${b.totalBallRuns}Nb` : 'Nb';
                } else if (b.extraType === 'bye') {
                  badgeClass = 'bg-slate-800 text-sky-300 border-slate-700';
                  label = `${b.extraRuns}B`;
                } else if (b.extraType === 'leg_bye') {
                  badgeClass = 'bg-slate-800 text-sky-300 border-slate-700';
                  label = `${b.extraRuns}LB`;
                } else if (b.batsmanRuns === 0) {
                  badgeClass = 'bg-slate-900 text-slate-500 border-slate-800';
                  label = '•';
                }

                return (
                  <span
                    key={b.id}
                    title={b.commentary}
                    className={`min-w-[1.75rem] h-7 px-1 rounded-full flex items-center justify-center text-[11px] font-mono border shadow-sm ${badgeClass}`}
                  >
                    {label}
                  </span>
                );
              })
            )}
          </div>
          {currentOverBalls.length > 0 && (
            <span className="text-xs font-mono font-bold text-slate-300 shrink-0">
              = {runsThisOver}r
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
