import React, { useState, useEffect } from 'react';
import { Match, Innings, Team } from '../types/cricket';
import { Printer, Copy, Check } from 'lucide-react';

interface FullScorecardProps {
  match: Match;
}

export const FullScorecard: React.FC<FullScorecardProps> = ({ match }) => {
  const [selectedInnings, setSelectedInnings] = useState<1 | 2>(
    match.currentInningsNumber || 1
  );
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setSelectedInnings(match.innings2 ? match.currentInningsNumber || 1 : 1);
  }, [match.id, match.currentInningsNumber, Boolean(match.innings2)]);

  const inn1 = match.innings1;
  const inn2 = match.innings2;

  const currentInnings: Innings | null =
    selectedInnings === 1 ? inn1 : inn2;

  const battingTeam: Team = currentInnings
    ? match.teamA.id === currentInnings.battingTeamId
      ? match.teamA
      : match.teamB
    : match.teamA;

  const bowlingTeam: Team = currentInnings
    ? match.teamA.id === currentInnings.bowlingTeamId
      ? match.teamA
      : match.teamB
    : match.teamB;

  const handlePrint = () => {
    window.print();
  };

  const handleCopySummary = () => {
    let summaryText = `${match.title} (${match.venue})\n`;
    summaryText += `Date: ${match.date}\n\n`;

    // Innings 1
    summaryText += `${inn1.battingTeamName}: ${inn1.totalRuns}/${inn1.totalWickets} (${inn1.displayOvers} ov)\n`;
    Object.values(inn1.batsmen).forEach((b) => {
      summaryText += `  ${b.name} ${b.runs} (${b.balls}) [${b.isNotOut ? 'not out' : b.dismissal?.description || 'out'}]\n`;
    });

    // Innings 2
    if (inn2) {
      summaryText += `\n${inn2.battingTeamName}: ${inn2.totalRuns}/${inn2.totalWickets} (${inn2.displayOvers} ov)\n`;
      Object.values(inn2.batsmen).forEach((b) => {
        summaryText += `  ${b.name} ${b.runs} (${b.balls}) [${b.isNotOut ? 'not out' : b.dismissal?.description || 'out'}]\n`;
      });
    }

    if (match.result) {
      summaryText += `\nResult: ${match.result.summary}\n`;
      if (match.result.manOfTheMatch) {
        summaryText += `Player of the Match: ${match.result.manOfTheMatch.playerName} (${match.result.manOfTheMatch.teamName}) - ${match.result.manOfTheMatch.reason}\n`;
      }
    }

    navigator.clipboard.writeText(summaryText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="w-full bg-slate-900 border border-slate-800 rounded-2xl shadow-xl overflow-hidden print:border-none print:shadow-none print:bg-white print:text-black">
      {/* Top Bar with Innings Selector & Export */}
      <div className="p-4 bg-slate-950/80 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3 print:hidden">
        {/* Innings Tabs */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedInnings(1)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition ${
              selectedInnings === 1
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            1st Innings: {inn1.battingTeamName} ({inn1.totalRuns}/{inn1.totalWickets})
          </button>
          {inn2 && (
            <button
              type="button"
              onClick={() => setSelectedInnings(2)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition ${
                selectedInnings === 2
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              2nd Innings: {inn2.battingTeamName} ({inn2.totalRuns}/{inn2.totalWickets})
            </button>
          )}
        </div>

        {/* Action icons */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleCopySummary}
            className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 border border-slate-700 flex items-center gap-1.5 transition"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy Text'}</span>
          </button>
          <button
            onClick={handlePrint}
            className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 border border-slate-700 flex items-center gap-1.5 transition"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Scorecard</span>
          </button>
        </div>
      </div>

      {!currentInnings ? (
        <div className="p-12 text-center text-slate-500 text-sm">
          Second innings has not commenced yet.
        </div>
      ) : (
        <div className="p-4 sm:p-6 space-y-6">
          {/* Header Info */}
          <div className="flex flex-wrap items-center justify-between border-b border-slate-800 pb-3">
            <div>
              <h3 className="text-base sm:text-lg font-bold text-white tracking-tight">
                {currentInnings.battingTeamName} Batting
              </h3>
              <p className="text-xs text-slate-400">
                Innings {currentInnings.inningsNumber} · Match Overs: {match.settings.totalOvers}
              </p>
            </div>
            <div className="text-right font-mono">
              <div className="text-2xl font-black text-white">
                {currentInnings.totalRuns}/{currentInnings.totalWickets}
              </div>
              <div className="text-xs text-slate-400">
                ({currentInnings.displayOvers} overs)
              </div>
            </div>
          </div>

          {/* BATTING TABLE */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 uppercase font-semibold text-[11px]">
                  <th className="py-2.5 px-3">Batter</th>
                  <th className="py-2.5 px-3">Dismissal</th>
                  <th className="py-2.5 px-3 text-right font-mono">R</th>
                  <th className="py-2.5 px-3 text-right font-mono">B</th>
                  <th className="py-2.5 px-3 text-right font-mono">4s</th>
                  <th className="py-2.5 px-3 text-right font-mono">6s</th>
                  <th className="py-2.5 px-3 text-right font-mono">SR</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-mono">
                {Object.values(currentInnings.batsmen).map((b) => {
                  const isCurrentStriker =
                    !currentInnings.isCompleted &&
                    currentInnings.currentStrikerId === b.playerId;
                  const isCurrentNonStriker =
                    !currentInnings.isCompleted &&
                    currentInnings.currentNonStrikerId === b.playerId;

                  return (
                    <tr key={b.playerId} className="hover:bg-slate-800/30 transition">
                      <td className="py-2.5 px-3 font-sans font-semibold text-slate-200">
                        {b.name}
                        {isCurrentStriker && (
                          <span
                            className="text-emerald-400 ml-1 font-bold"
                            title="On Strike"
                          >
                            *
                          </span>
                        )}
                        {isCurrentNonStriker && (
                          <span
                            className="text-slate-400 ml-1 text-[10px]"
                            title="At Crease (Non-striker)"
                          >
                            (ns)
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 px-3 font-sans text-slate-400 text-[11px]">
                        {b.isNotOut ? (
                          <span className="text-emerald-400 font-medium">
                            {isCurrentStriker || isCurrentNonStriker ? 'batting' : 'not out'}
                          </span>
                        ) : (
                          b.dismissal?.description || 'out'
                        )}
                      </td>
                      <td className="py-2.5 px-3 text-right font-black text-white text-sm">
                        {b.runs}
                        {b.isNotOut && <span className="text-emerald-400 text-xs font-normal">*</span>}
                      </td>
                      <td className="py-2.5 px-3 text-right text-slate-400">{b.balls}</td>
                      <td className="py-2.5 px-3 text-right text-emerald-400">{b.fours}</td>
                      <td className="py-2.5 px-3 text-right text-purple-400">{b.sixes}</td>
                      <td className="py-2.5 px-3 text-right text-slate-300">{b.strikeRate}</td>
                    </tr>
                  );
                })}

                {/* Extras Row */}
                <tr className="bg-slate-950/40 text-slate-400 font-sans">
                  <td colSpan={2} className="py-2 px-3 text-xs">
                    <span className="font-semibold text-slate-300">Extras:</span>{' '}
                    (w {currentInnings.extras.wides}, nb {currentInnings.extras.noBalls}, b {currentInnings.extras.byes}, lb {currentInnings.extras.legByes})
                  </td>
                  <td className="py-2 px-3 text-right font-mono font-bold text-white">
                    {currentInnings.extras.total}
                  </td>
                  <td colSpan={4}></td>
                </tr>

                {/* Total Row */}
                <tr className="bg-slate-950/70 font-sans font-bold text-slate-100 text-xs">
                  <td colSpan={2} className="py-2.5 px-3">
                    Total: ({currentInnings.totalWickets} wickets, {currentInnings.displayOvers} overs)
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono font-black text-white text-sm">
                    {currentInnings.totalRuns}
                  </td>
                  <td colSpan={4}></td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Did Not Bat */}
          {(() => {
            const battedIds = Object.keys(currentInnings.batsmen);
            const dnb = battingTeam.players.filter((p) => !battedIds.includes(p.id));
            if (dnb.length === 0) return null;
            return (
              <div className="text-xs text-slate-400 pt-1">
                <span className="font-semibold text-slate-300">Did not bat: </span>
                {dnb.map((p, i) => (
                  <span key={p.id}>
                    {p.name}
                    {i < dnb.length - 1 ? ', ' : ''}
                  </span>
                ))}
              </div>
            );
          })()}

          {/* FALL OF WICKETS */}
          {currentInnings.fallOfWickets.length > 0 && (
            <div className="space-y-2 pt-2 border-t border-slate-800">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Fall of Wickets
              </h4>
              <div className="flex flex-wrap gap-2 text-xs">
                {currentInnings.fallOfWickets.map((fow) => (
                  <div
                    key={fow.wicketNumber}
                    className="px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-800 font-mono text-[11px]"
                  >
                    <span className="text-rose-400 font-bold">
                      {fow.teamRuns}-{fow.wicketNumber}
                    </span>{' '}
                    <span className="text-slate-300 font-sans font-medium">
                      ({fow.batsmanName}, {fow.overs} ov)
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* BOWLING TABLE */}
          <div className="space-y-2 pt-2 border-t border-slate-800">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              {bowlingTeam.name} Bowling
            </h4>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 uppercase font-semibold text-[11px] font-sans">
                    <th className="py-2.5 px-3">Bowler</th>
                    <th className="py-2.5 px-3 text-right">O</th>
                    <th className="py-2.5 px-3 text-right">M</th>
                    <th className="py-2.5 px-3 text-right">R</th>
                    <th className="py-2.5 px-3 text-right">W</th>
                    <th className="py-2.5 px-3 text-right">Econ</th>
                    <th className="py-2.5 px-3 text-right">WD</th>
                    <th className="py-2.5 px-3 text-right">NB</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {Object.values(currentInnings.bowlers).map((b) => (
                    <tr key={b.playerId} className="hover:bg-slate-800/30 transition">
                      <td className="py-2.5 px-3 font-sans font-semibold text-slate-200">
                        {b.name}
                      </td>
                      <td className="py-2.5 px-3 text-right text-slate-300">{b.displayOvers}</td>
                      <td className="py-2.5 px-3 text-right text-slate-400">{b.maidens}</td>
                      <td className="py-2.5 px-3 text-right font-bold text-white">{b.runsConceded}</td>
                      <td className="py-2.5 px-3 text-right font-black text-rose-400 text-sm">{b.wickets}</td>
                      <td className="py-2.5 px-3 text-right text-slate-300">{b.economy}</td>
                      <td className="py-2.5 px-3 text-right text-slate-400">{b.wides}</td>
                      <td className="py-2.5 px-3 text-right text-slate-400">{b.noBalls}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
