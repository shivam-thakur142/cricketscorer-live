import React, { useState } from 'react';
import { Match, Innings } from '../types/cricket';
import { BarChart3, TrendingUp } from 'lucide-react';

interface MatchChartsProps {
  match: Match;
}

export const MatchCharts: React.FC<MatchChartsProps> = ({ match }) => {
  const [chartType, setChartType] = useState<'manhattan' | 'worm'>('manhattan');
  const [selectedInningsForManhattan, setSelectedInningsForManhattan] = useState<1 | 2>(1);

  const inn1 = match.innings1;
  const inn2 = match.innings2;

  // Build per-over statistics for an innings
  const getOverStats = (innings: Innings) => {
    const oversMap: { over: number; runs: number; wickets: number }[] = [];
    for (let i = 0; i < match.settings.totalOvers; i++) {
      oversMap.push({ over: i + 1, runs: 0, wickets: 0 });
    }

    innings.balls.forEach((b) => {
      if (b.overNumber < oversMap.length) {
        oversMap[b.overNumber].runs += b.totalBallRuns;
        if (b.isWicket) {
          oversMap[b.overNumber].wickets += 1;
        }
      }
    });

    // filter only up to current overs completed + 1
    const maxActiveOver = Math.min(
      match.settings.totalOvers,
      Math.floor(innings.legalBallsBowled / match.settings.ballsPerOver) + 1
    );
    return oversMap.slice(0, maxActiveOver);
  };

  // Build cumulative worm stats
  const getCumulativeStats = (innings: Innings) => {
    const points: { over: number; cumulativeRuns: number; wickets: number }[] = [
      { over: 0, cumulativeRuns: 0, wickets: 0 },
    ];
    let total = 0;
    let wickets = 0;

    const overStats = getOverStats(innings);
    overStats.forEach((os) => {
      total += os.runs;
      wickets += os.wickets;
      points.push({ over: os.over, cumulativeRuns: total, wickets });
    });

    return points;
  };

  const manhattanStats1 = getOverStats(inn1);
  const manhattanStats2 = inn2 ? getOverStats(inn2) : [];
  const currentManhattanStats =
    selectedInningsForManhattan === 1 ? manhattanStats1 : manhattanStats2;

  const maxOverRuns = Math.max(
    15,
    ...currentManhattanStats.map((o) => o.runs),
    ...manhattanStats1.map((o) => o.runs),
    ...(manhattanStats2.map((o) => o.runs))
  );

  const worm1 = getCumulativeStats(inn1);
  const worm2 = inn2 ? getCumulativeStats(inn2) : [];
  const maxCumulativeRuns = Math.max(
    50,
    inn1.totalRuns,
    inn2?.totalRuns || 0,
    match.targetRuns || 0
  );

  return (
    <div className="w-full bg-slate-900 border border-slate-800 rounded-2xl shadow-xl overflow-hidden space-y-4">
      {/* Controls Bar */}
      <div className="p-4 bg-slate-950/80 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setChartType('manhattan')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
              chartType === 'manhattan'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            Manhattan (Runs / Over)
          </button>
          <button
            onClick={() => setChartType('worm')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
              chartType === 'worm'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5" />
            Worm (Innings Comparison)
          </button>
        </div>

        {chartType === 'manhattan' && inn2 && (
          <div className="flex items-center gap-2 text-xs">
            <button
              onClick={() => setSelectedInningsForManhattan(1)}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition ${
                selectedInningsForManhattan === 1
                  ? 'bg-slate-700 text-white font-bold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {inn1.battingTeamName}
            </button>
            <button
              onClick={() => setSelectedInningsForManhattan(2)}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition ${
                selectedInningsForManhattan === 2
                  ? 'bg-slate-700 text-white font-bold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {inn2.battingTeamName}
            </button>
          </div>
        )}
      </div>

      <div className="p-4 sm:p-6">
        {/* MANHATTAN CHART */}
        {chartType === 'manhattan' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span className="font-semibold text-white">
                {selectedInningsForManhattan === 1 ? inn1.battingTeamName : inn2?.battingTeamName} Overs Breakdown
              </span>
              <div className="flex items-center gap-4">
                <span className="inline-flex items-center gap-1">
                  <span className="w-3 h-3 rounded bg-emerald-500 inline-block"></span> Runs
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500 inline-block"></span> Wicket Fallen
                </span>
              </div>
            </div>

            {currentManhattanStats.length === 0 ? (
              <div className="py-12 text-center text-slate-500 text-xs">
                No overs completed yet in this innings.
              </div>
            ) : (
              <div className="relative pt-6 pb-2">
                {/* SVG Bars Container */}
                <div className="h-56 w-full flex items-end gap-1.5 sm:gap-2 px-2 border-b border-slate-800">
                  {currentManhattanStats.map((os) => {
                    const heightPercent = Math.max(4, (os.runs / maxOverRuns) * 100);
                    return (
                      <div
                        key={os.over}
                        className="flex-1 flex flex-col items-center justify-end h-full group relative"
                      >
                        {/* Wicket marker */}
                        {os.wickets > 0 && (
                          <div className="mb-1 flex gap-0.5 justify-center">
                            {Array.from({ length: os.wickets }).map((_, wi) => (
                              <span
                                key={wi}
                                className="w-2.5 h-2.5 rounded-full bg-rose-500 shadow-sm"
                                title="Wicket in this over"
                              />
                            ))}
                          </div>
                        )}

                        {/* Bar */}
                        <div
                          style={{ height: `${heightPercent}%` }}
                          className="w-full max-w-[28px] bg-emerald-500 hover:bg-emerald-400 rounded-t-md transition-all shadow-md group-hover:brightness-110 flex items-start justify-center pt-1"
                        >
                          <span className="text-[10px] font-mono font-bold text-slate-950 opacity-0 group-hover:opacity-100 transition">
                            {os.runs}
                          </span>
                        </div>

                        {/* Over label */}
                        <span className="text-[10px] font-mono text-slate-400 mt-2">
                          {os.over}
                        </span>

                        {/* Tooltip on hover */}
                        <div className="absolute -top-9 z-20 pointer-events-none hidden group-hover:flex flex-col items-center bg-slate-950 text-white text-[10px] px-2 py-1 rounded border border-slate-700 whitespace-nowrap">
                          <span>Over {os.over}: {os.runs} runs</span>
                          {os.wickets > 0 && (
                            <span className="text-rose-400 font-bold">{os.wickets} wicket(s)</span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div className="text-center text-[11px] text-slate-500 mt-2 font-mono">
                  Overs Bowled
                </div>
              </div>
            )}
          </div>
        )}

        {/* WORM CHART */}
        {chartType === 'worm' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span className="font-semibold text-white">Cumulative Runs Progression</span>
              <div className="flex items-center gap-4">
                <span className="inline-flex items-center gap-1.5 text-emerald-400 font-medium">
                  <span className="w-3 h-0.5 bg-emerald-400 inline-block"></span> {inn1.battingTeamName}
                </span>
                {inn2 && (
                  <span className="inline-flex items-center gap-1.5 text-blue-400 font-medium">
                    <span className="w-3 h-0.5 bg-blue-400 inline-block"></span> {inn2.battingTeamName}
                  </span>
                )}
              </div>
            </div>

            <div className="relative h-64 w-full bg-slate-950/60 rounded-xl border border-slate-800 p-4">
              <svg className="w-full h-full overflow-visible" viewBox="0 0 500 200">
                {/* Grid horizontal lines */}
                {[0, 0.25, 0.5, 0.75, 1].map((pct, idx) => {
                  const y = 180 - pct * 160;
                  const val = Math.round(pct * maxCumulativeRuns);
                  return (
                    <g key={idx}>
                      <line x1="30" y1={y} x2="490" y2={y} stroke="#334155" strokeWidth="0.8" strokeDasharray="3 3" />
                      <text x="25" y={y + 3} textAnchor="end" fontSize="9" fill="#94a3b8" fontFamily="monospace">
                        {val}
                      </text>
                    </g>
                  );
                })}

                {/* Innings 1 Line */}
                {(() => {
                  const maxOvers = match.settings.totalOvers;
                  const pointsStr = worm1
                    .map((pt) => {
                      const x = 30 + (pt.over / maxOvers) * 460;
                      const y = 180 - (pt.cumulativeRuns / maxCumulativeRuns) * 160;
                      return `${x},${y}`;
                    })
                    .join(' ');
                  return (
                    <>
                      <polyline fill="none" stroke="#10b981" strokeWidth="2.5" points={pointsStr} />
                      {worm1.map((pt, i) => {
                        const x = 30 + (pt.over / maxOvers) * 460;
                        const y = 180 - (pt.cumulativeRuns / maxCumulativeRuns) * 160;
                        return (
                          <g key={i}>
                            <circle cx={x} cy={y} r="3" fill="#10b981" />
                            {pt.wickets > 0 && (
                              <circle cx={x} cy={y} r="5" fill="none" stroke="#f43f5e" strokeWidth="2" />
                            )}
                          </g>
                        );
                      })}
                    </>
                  );
                })()}

                {/* Innings 2 Line */}
                {inn2 &&
                  (() => {
                    const maxOvers = match.settings.totalOvers;
                    const pointsStr = worm2
                      .map((pt) => {
                        const x = 30 + (pt.over / maxOvers) * 460;
                        const y = 180 - (pt.cumulativeRuns / maxCumulativeRuns) * 160;
                        return `${x},${y}`;
                      })
                      .join(' ');
                    return (
                      <>
                        <polyline fill="none" stroke="#60a5fa" strokeWidth="2.5" strokeDasharray="2 1" points={pointsStr} />
                        {worm2.map((pt, i) => {
                          const x = 30 + (pt.over / maxOvers) * 460;
                          const y = 180 - (pt.cumulativeRuns / maxCumulativeRuns) * 160;
                          return (
                            <g key={i}>
                              <circle cx={x} cy={y} r="3" fill="#60a5fa" />
                              {pt.wickets > 0 && (
                                <circle cx={x} cy={y} r="5" fill="none" stroke="#f43f5e" strokeWidth="2" />
                              )}
                            </g>
                          );
                        })}
                      </>
                    );
                  })()}
              </svg>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
