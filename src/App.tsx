import React, { useState, useEffect } from 'react';
import {
  Match,
  Innings,
  Team,
  Player,
  ExtraType,
  Dismissal,
} from './types/cricket';
import {
  recordBallDelivery,
  undoLastBall,
  checkMatchStatus,
  sanitizeMatchPlayerNames,
  applyMatchRosterUpdates,
  addPlayerToMatchTeam,
} from './utils/cricketRules';
import {
  getStoredMatches,
  saveMatch,
  getActiveMatchId,
  setActiveMatchId,
  deleteMatch,
  createNewQuickMatch,
  hasAppBeenInitialized,
  markAppAsInitialized,
  clearAllMatches,
} from './utils/storage';
import { Header } from './components/Header';
import { LiveScoreboard } from './components/LiveScoreboard';
import { ScoringPad } from './components/ScoringPad';
import { FullScorecard } from './components/FullScorecard';
import { OverLogCommentary } from './components/OverLogCommentary';
import { MatchCharts } from './components/MatchCharts';
import { NewMatchModal } from './components/NewMatchModal';
import { OpenersSelectionModal } from './components/OpenersSelectionModal';
import { WicketModal } from './components/WicketModal';
import { ChangeBowlerModal } from './components/ChangeBowlerModal';
import { ChangeBatsmanModal } from './components/ChangeBatsmanModal';
import { InningsBreakModal } from './components/InningsBreakModal';
import { MatchCompletedModal } from './components/MatchCompletedModal';
import { MatchesArchiveModal } from './components/MatchesArchiveModal';
import { EditTeamsPlayersModal } from './components/EditTeamsPlayersModal';
import { MatchHistory } from './components/MatchHistory';
import {
  ClipboardList,
  FileText,
  Activity,
  BarChart2,
  Trophy,
  ArrowRight,
  AlertCircle,
  Trash2,
  History,
} from 'lucide-react';

export default function App() {
  const [matches, setMatches] = useState<Match[]>([]);
  const [currentMatch, setCurrentMatch] = useState<Match | null>(null);

  // Tab views
  const [activeTab, setActiveTab] = useState<'scoring' | 'scorecard' | 'commentary' | 'charts' | 'history'>('scoring');

  // Modals state
  const [showNewMatchModal, setShowNewMatchModal] = useState(false);
  const [showArchiveModal, setShowArchiveModal] = useState(false);
  const [showWicketModal, setShowWicketModal] = useState(false);
  const [showChangeBowlerModal, setShowChangeBowlerModal] = useState(false);
  const [isEndOfOverBowlerModal, setIsEndOfOverBowlerModal] = useState(false);
  const [showChangeBatsmanModal, setShowChangeBatsmanModal] = useState(false);
  const [changeBatsmanIsStriker, setChangeBatsmanIsStriker] = useState(true);
  const [showOpenersModal, setShowOpenersModal] = useState(false);
  const [showInningsBreakModal, setShowInningsBreakModal] = useState(false);
  const [showMatchCompletedModal, setShowMatchCompletedModal] = useState(false);
  const [showDeleteActiveMatchModal, setShowDeleteActiveMatchModal] = useState(false);
  const [showEditTeamsModal, setShowEditTeamsModal] = useState(false);
  const [editTeamsInitialTeamId, setEditTeamsInitialTeamId] = useState<string | undefined>(undefined);
  const [toast, setToast] = useState<{ text: string; tone: 'info' | 'error' } | null>(null);

  const showToast = (text: string, tone: 'info' | 'error' = 'info') => {
    setToast({ text, tone });
  };

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(timer);
  }, [toast]);

  // Load matches from storage on mount
  useEffect(() => {
    const isInitialized = hasAppBeenInitialized();
    const stored = getStoredMatches();
    if (stored.length > 0) {
      const sanitized = stored.map((m) => sanitizeMatchPlayerNames(m));
      setMatches(sanitized);
      const activeId = getActiveMatchId();
      const active = sanitized.find((m) => m.id === activeId) || sanitized[0];
      setCurrentMatch(active);
    } else if (!isInitialized) {
      // First-time visit: Create a pre-configured match ready to score!
      markAppAsInitialized();
      const initialMatch = createNewQuickMatch();
      setMatches([initialMatch]);
      setCurrentMatch(initialMatch);
    } else {
      // User explicitly deleted all matches: keep empty
      setMatches([]);
      setCurrentMatch(null);
    }
  }, []);

  // Update match and persist
  const updateMatch = (updated: Match) => {
    updated = sanitizeMatchPlayerNames(updated);

    // Check match completion
    const statusCheck = checkMatchStatus(updated);
    if (statusCheck.isMatchCompleted && statusCheck.result) {
      updated = {
        ...updated,
        status: 'completed',
        result: statusCheck.result,
      };
      setShowMatchCompletedModal(true);
    } else if (
      updated.currentInningsNumber === 1 &&
      updated.innings1.isCompleted &&
      !updated.innings2
    ) {
      updated = {
        ...updated,
        status: 'innings_break',
      };
      setShowInningsBreakModal(true);
    }

    setCurrentMatch(updated);
    saveMatch(updated);
    setMatches(getStoredMatches());
  };

  // Helper getters for active teams & innings
  const activeInnings: Innings | null = currentMatch
    ? currentMatch.currentInningsNumber === 1
      ? currentMatch.innings1
      : currentMatch.innings2
    : null;

  const battingTeam: Team | null = currentMatch && activeInnings
    ? currentMatch.teamA.id === activeInnings.battingTeamId
      ? currentMatch.teamA
      : currentMatch.teamB
    : null;

  const bowlingTeam: Team | null = currentMatch && activeInnings
    ? currentMatch.teamA.id === activeInnings.bowlingTeamId
      ? currentMatch.teamA
      : currentMatch.teamB
    : null;

  // Handle standard run scoring (0, 1, 2, 3, 4, 6)
  const handleScoreRuns = (runs: number) => {
    if (!currentMatch || !activeInnings || !battingTeam || !bowlingTeam) return;
    if (!activeInnings.currentBowlerId) {
      setIsEndOfOverBowlerModal(true);
      setShowChangeBowlerModal(true);
      showToast('Please select the next bowler first.', 'error');
      return;
    }

    try {
      const result = recordBallDelivery(
        activeInnings,
        battingTeam,
        bowlingTeam,
        currentMatch.settings,
        {
          batsmanRuns: runs,
          extraType: 'none',
          extraRuns: 0,
          isWicket: false,
        }
      );

      const updatedInnings = result.updatedInnings;

      const updatedMatch: Match = {
        ...currentMatch,
        ...(currentMatch.currentInningsNumber === 1
          ? { innings1: updatedInnings }
          : { innings2: updatedInnings }),
      };

      updateMatch(updatedMatch);

      // Prompt for bowler if over finished and innings still ongoing
      if (result.overJustCompleted && !updatedInnings.isCompleted) {
        setIsEndOfOverBowlerModal(true);
        setShowChangeBowlerModal(true);
      }
    } catch (err: any) {
      showToast(err.message || 'Scoring error', 'error');
    }
  };

  // Handle extra ball (Wide, No Ball, Byes, Leg Byes)
  const handleExtraBall = (
    extraType: ExtraType,
    batsmanRuns: number,
    extraRuns: number
  ) => {
    if (!currentMatch || !activeInnings || !battingTeam || !bowlingTeam) return;
    if (!activeInnings.currentBowlerId) {
      setIsEndOfOverBowlerModal(true);
      setShowChangeBowlerModal(true);
      showToast('Please select the next bowler first.', 'error');
      return;
    }

    try {
      const result = recordBallDelivery(
        activeInnings,
        battingTeam,
        bowlingTeam,
        currentMatch.settings,
        {
          batsmanRuns,
          extraType,
          extraRuns,
          isWicket: false,
        }
      );

      const updatedInnings = result.updatedInnings;

      const updatedMatch: Match = {
        ...currentMatch,
        ...(currentMatch.currentInningsNumber === 1
          ? { innings1: updatedInnings }
          : { innings2: updatedInnings }),
      };

      updateMatch(updatedMatch);

      if (result.overJustCompleted && !updatedInnings.isCompleted) {
        setIsEndOfOverBowlerModal(true);
        setShowChangeBowlerModal(true);
      }
    } catch (err: any) {
      showToast(err.message || 'Extras scoring error', 'error');
    }
  };

  // Handle Wicket confirmation
  const handleConfirmWicket = (
    dismissal: Dismissal,
    newBatsmanId?: string,
    runsCompleted: number = 0
  ) => {
    if (!currentMatch || !activeInnings || !battingTeam || !bowlingTeam) return;
    if (!activeInnings.currentBowlerId) {
      setShowWicketModal(false);
      setIsEndOfOverBowlerModal(true);
      setShowChangeBowlerModal(true);
      showToast('Please select the next bowler first.', 'error');
      return;
    }

    try {
      const result = recordBallDelivery(
        activeInnings,
        battingTeam,
        bowlingTeam,
        currentMatch.settings,
        {
          batsmanRuns: runsCompleted,
          extraType: 'none',
          extraRuns: 0,
          isWicket: true,
          wicketDetails: dismissal,
          newBatsmanId,
        }
      );

      setShowWicketModal(false);

      const updatedInnings = result.updatedInnings;

      const updatedMatch: Match = {
        ...currentMatch,
        ...(currentMatch.currentInningsNumber === 1
          ? { innings1: updatedInnings }
          : { innings2: updatedInnings }),
      };

      updateMatch(updatedMatch);

      if (result.overJustCompleted && !updatedInnings.isCompleted) {
        setIsEndOfOverBowlerModal(true);
        setShowChangeBowlerModal(true);
      }
    } catch (err: any) {
      showToast(err.message || 'Wicket recording error', 'error');
    }
  };

  // Rotate strike manually
  const handleSwapStrike = () => {
    if (!currentMatch || !activeInnings) return;
    const temp = activeInnings.currentStrikerId;
    const updatedInnings: Innings = {
      ...activeInnings,
      currentStrikerId: activeInnings.currentNonStrikerId,
      currentNonStrikerId: temp,
    };
    const updatedMatch: Match = {
      ...currentMatch,
      ...(currentMatch.currentInningsNumber === 1
        ? { innings1: updatedInnings }
        : { innings2: updatedInnings }),
    };
    updateMatch(updatedMatch);
  };

  // Change bowler
  const handleSelectBowler = (bowlerId: string) => {
    if (!currentMatch || !activeInnings || !bowlingTeam) return;

    const bowlerPlayer = bowlingTeam.players.find((p) => p.id === bowlerId);
    const bowlers = { ...activeInnings.bowlers };
    if (bowlerPlayer && !bowlers[bowlerId]) {
      bowlers[bowlerId] = {
        playerId: bowlerPlayer.id,
        name: bowlerPlayer.name,
        overs: 0,
        ballsThisOver: 0,
        displayOvers: '0.0',
        maidens: 0,
        runsConceded: 0,
        wickets: 0,
        wides: 0,
        noBalls: 0,
        economy: 0,
      };
    }

    const updatedInnings: Innings = {
      ...activeInnings,
      bowlers,
      currentBowlerId: bowlerId,
    };

    const updatedMatch: Match = {
      ...currentMatch,
      ...(currentMatch.currentInningsNumber === 1
        ? { innings1: updatedInnings }
        : { innings2: updatedInnings }),
    };

    updateMatch(updatedMatch);
    setShowChangeBowlerModal(false);
    setIsEndOfOverBowlerModal(false);
  };

  // Change / Swap batsman manually at crease
  const handleSelectBatsman = (playerId: string, isStriker: boolean) => {
    if (!currentMatch || !activeInnings || !battingTeam) return;

    const player = battingTeam.players.find((p) => p.id === playerId);
    if (!player) return;

    const updatedBatsmen = { ...activeInnings.batsmen };
    if (!updatedBatsmen[playerId]) {
      updatedBatsmen[playerId] = {
        playerId: player.id,
        name: player.name,
        runs: 0,
        balls: 0,
        fours: 0,
        sixes: 0,
        strikeRate: 0,
        isNotOut: true,
        battingOrder: Object.keys(updatedBatsmen).length + 1,
      };
    }

    const updatedInnings: Innings = {
      ...activeInnings,
      batsmen: updatedBatsmen,
      currentStrikerId: isStriker ? playerId : activeInnings.currentStrikerId,
      currentNonStrikerId: !isStriker ? playerId : activeInnings.currentNonStrikerId,
    };

    const updatedMatch: Match = {
      ...currentMatch,
      ...(currentMatch.currentInningsNumber === 1
        ? { innings1: updatedInnings }
        : { innings2: updatedInnings }),
    };

    updateMatch(updatedMatch);
    setShowChangeBatsmanModal(false);
  };

  // Undo last ball
  const handleUndo = () => {
    if (!currentMatch || !activeInnings || !battingTeam || !bowlingTeam) return;
    if (activeInnings.balls.length === 0) return;

    try {
      const initialStrikerId =
        activeInnings.balls[0]?.strikerId || activeInnings.currentStrikerId || '';
      const initialNonStrikerId =
        activeInnings.balls[0]?.nonStrikerId || activeInnings.currentNonStrikerId || '';
      const initialBowlerId =
        activeInnings.balls[0]?.bowlerId || activeInnings.currentBowlerId || '';

      const rebuiltInnings = undoLastBall(
        activeInnings,
        battingTeam,
        bowlingTeam,
        currentMatch.settings,
        initialStrikerId,
        initialNonStrikerId,
        initialBowlerId
      );

      const updatedMatch: Match = {
        ...currentMatch,
        status: 'in_progress',
        result: null,
        ...(currentMatch.currentInningsNumber === 1
          ? { innings1: rebuiltInnings }
          : { innings2: rebuiltInnings }),
      };

      setShowInningsBreakModal(false);
      setShowMatchCompletedModal(false);
      setShowChangeBowlerModal(false);
      setIsEndOfOverBowlerModal(false);
      updateMatch(updatedMatch);
      showToast('Previous ball undone');
    } catch (err: any) {
      showToast(err.message || 'Could not undo last ball', 'error');
    }
  };

  // Edit team/player names & squad mid-match
  const handleSaveTeamsAndPlayers = (
    updatedTitle: string,
    updatedTeamA: Team,
    updatedTeamB: Team
  ) => {
    if (!currentMatch) return;
    const updatedMatch = applyMatchRosterUpdates(
      currentMatch,
      updatedTitle,
      updatedTeamA,
      updatedTeamB
    );
    updateMatch(updatedMatch);
    showToast('Teams & player names updated');
  };

  // Quick-add a new player to a team directly from batsman/bowler/wicket modals
  const handleQuickAddPlayer = (teamId: string, name: string): Player | null => {
    if (!currentMatch || !name.trim()) return null;
    const { updatedMatch, newPlayer } = addPlayerToMatchTeam(currentMatch, teamId, name);
    updateMatch(updatedMatch);
    showToast(`Added "${newPlayer.name}" to squad`);
    return newPlayer;
  };

  // End innings early (declaration)
  const handleEndInningsEarly = () => {
    if (!currentMatch || !activeInnings) return;

    const updatedInnings: Innings = {
      ...activeInnings,
      isCompleted: true,
      completionReason: 'Innings Declared / Concluded',
    };

    const updatedMatch: Match = {
      ...currentMatch,
      ...(currentMatch.currentInningsNumber === 1
        ? { innings1: updatedInnings }
        : { innings2: updatedInnings }),
    };

    updateMatch(updatedMatch);
  };

  // Start 2nd innings
  const handleStartSecondInnings = (inn2: Innings) => {
    if (!currentMatch) return;
    const targetRuns = currentMatch.innings1.totalRuns + 1;
    const updatedMatch: Match = {
      ...currentMatch,
      currentInningsNumber: 2,
      innings2: inn2,
      targetRuns,
      status: 'in_progress',
    };
    setShowInningsBreakModal(false);
    updateMatch(updatedMatch);
    setActiveTab('scoring');
  };

  // Match creation callback
  const handleMatchCreated = (newMatch: Match) => {
    setShowNewMatchModal(false);
    setCurrentMatch(newMatch);
    saveMatch(newMatch);
    setMatches(getStoredMatches());
    setShowOpenersModal(true);
    setActiveTab('scoring');
  };

  // Openers selected callback
  const handleOpenersConfirmed = (updatedInnings: Innings) => {
    if (!currentMatch) return;
    const updatedMatch: Match = {
      ...currentMatch,
      status: 'in_progress',
      innings1: updatedInnings,
    };
    setShowOpenersModal(false);
    updateMatch(updatedMatch);
  };

  // Switch active match
  const handleSelectMatch = (m: Match) => {
    setActiveMatchId(m.id);
    setCurrentMatch(m);
    setActiveTab(m.status === 'completed' ? 'scorecard' : 'scoring');
  };

  // Open any saved match directly to its Full Scorecard
  const handleViewMatchScorecard = (m: Match) => {
    setActiveMatchId(m.id);
    setCurrentMatch(m);
    setActiveTab('scorecard');
  };

  const handleDeleteMatch = (id: string) => {
    deleteMatch(id);
    const remaining = getStoredMatches().map((m) => sanitizeMatchPlayerNames(m));
    setMatches(remaining);
    if (currentMatch?.id === id) {
      setCurrentMatch(remaining.length > 0 ? remaining[0] : null);
    }
  };

  const handleClearAllMatches = () => {
    clearAllMatches();
    setMatches([]);
    setCurrentMatch(null);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans overflow-x-hidden">
      {/* Top Application Bar */}
      <Header
        currentMatch={currentMatch}
        onNewMatchClick={() => setShowNewMatchModal(true)}
        onArchiveClick={() => setShowArchiveModal(true)}
        onEditTeamsClick={() => {
          if (currentMatch) {
            setEditTeamsInitialTeamId(battingTeam?.id);
            setShowEditTeamsModal(true);
          }
        }}
        onDeleteCurrentMatch={() => {
          if (currentMatch) {
            setShowDeleteActiveMatchModal(true);
          }
        }}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-6xl w-full min-w-0 mx-auto p-3 sm:p-6 space-y-4 sm:space-y-6">
        {!currentMatch ? (
          /* Empty State */
          <div className="py-20 text-center space-y-4 max-w-md mx-auto">
            <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 text-emerald-400 mx-auto flex items-center justify-center border border-emerald-500/20">
              <Trophy className="w-8 h-8" />
            </div>
            <h2 className="text-xl font-bold text-white">No Match in Progress</h2>
            <p className="text-xs text-slate-400 leading-relaxed">
              Start a new offline match to score ball-by-ball with full team lineups, partnerships, and detailed stats.
            </p>
            <div className="pt-2 flex justify-center gap-3">
              <button
                onClick={() => setShowNewMatchModal(true)}
                className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold shadow-lg transition"
              >
                + Create New Match
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Match Status Banner if Completed or Break */}
            {currentMatch.status === 'completed' && currentMatch.result && (
              <div className="p-4 rounded-2xl bg-emerald-950/40 border border-emerald-500/40 flex items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2.5">
                  <Trophy className="w-5 h-5 text-emerald-400 shrink-0" />
                  <div>
                    <span className="font-bold text-emerald-300">Match Completed: </span>
                    <span className="text-white font-semibold">{currentMatch.result.summary}</span>
                  </div>
                </div>
                <button
                  onClick={() => setShowMatchCompletedModal(true)}
                  className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shrink-0 transition"
                >
                  View Summary
                </button>
              </div>
            )}

            {currentMatch.status === 'innings_break' && (
              <div className="p-4 rounded-2xl bg-amber-950/40 border border-amber-500/40 flex items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2.5">
                  <AlertCircle className="w-5 h-5 text-amber-400 shrink-0" />
                  <div>
                    <span className="font-bold text-amber-300">Innings 1 Completed: </span>
                    <span className="text-white font-semibold">
                      Target is {currentMatch.innings1.totalRuns + 1} runs. Ready for 2nd Innings chase!
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => setShowInningsBreakModal(true)}
                  className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold shrink-0 transition flex items-center gap-1"
                >
                  <span>Start 2nd Innings</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* Navigation Tabs (Single line segmented control) */}
            <div className="flex items-center gap-1.5 p-1 bg-slate-900 border border-slate-800 rounded-xl overflow-x-auto print:hidden">
              <button
                onClick={() => setActiveTab('scoring')}
                className={`px-3.5 py-2 rounded-lg text-xs font-bold transition flex items-center gap-2 shrink-0 ${
                  activeTab === 'scoring'
                    ? 'bg-slate-800 text-emerald-400 shadow-sm border border-slate-700/80'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <ClipboardList className="w-3.5 h-3.5" />
                <span>Live Scoring</span>
              </button>

              <button
                onClick={() => setActiveTab('scorecard')}
                className={`px-3.5 py-2 rounded-lg text-xs font-bold transition flex items-center gap-2 shrink-0 ${
                  activeTab === 'scorecard'
                    ? 'bg-slate-800 text-emerald-400 shadow-sm border border-slate-700/80'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Full Scorecard</span>
              </button>

              <button
                onClick={() => setActiveTab('commentary')}
                className={`px-3.5 py-2 rounded-lg text-xs font-bold transition flex items-center gap-2 shrink-0 ${
                  activeTab === 'commentary'
                    ? 'bg-slate-800 text-emerald-400 shadow-sm border border-slate-700/80'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Activity className="w-3.5 h-3.5" />
                <span>Overs Timeline ({activeInnings?.balls.length || 0})</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('charts')}
                className={`px-3.5 py-2 rounded-lg text-xs font-bold transition flex items-center gap-2 shrink-0 ${
                  activeTab === 'charts'
                    ? 'bg-slate-800 text-emerald-400 shadow-sm border border-slate-700/80'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <BarChart2 className="w-3.5 h-3.5" />
                <span>Worm & Charts</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('history')}
                className={`px-3.5 py-2 rounded-lg text-xs font-bold transition flex items-center gap-2 shrink-0 ${
                  activeTab === 'history'
                    ? 'bg-slate-800 text-emerald-400 shadow-sm border border-slate-700/80'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <History className="w-3.5 h-3.5" />
                <span>History ({matches.length})</span>
              </button>
            </div>

            {/* TAB 1: LIVE SCORING VIEW */}
            {activeTab === 'scoring' && activeInnings && battingTeam && bowlingTeam && (
              <div className="space-y-4">
                {/* Live Digital Scoreboard */}
                <LiveScoreboard
                  match={currentMatch}
                  activeInnings={activeInnings}
                  battingTeam={battingTeam}
                  bowlingTeam={bowlingTeam}
                  onSwapStrike={handleSwapStrike}
                  onChangeBowlerClick={() => {
                    setIsEndOfOverBowlerModal(false);
                    setShowChangeBowlerModal(true);
                  }}
                  onChangeBatsmanClick={(isStriker) => {
                    setChangeBatsmanIsStriker(isStriker);
                    setShowChangeBatsmanModal(true);
                  }}
                  onEditTeamsClick={(teamId) => {
                    setEditTeamsInitialTeamId(teamId);
                    setShowEditTeamsModal(true);
                  }}
                />

                {/* Tactical Touch Keypad */}
                <ScoringPad
                  onScoreRuns={handleScoreRuns}
                  onExtraBall={handleExtraBall}
                  onWicketClick={() => setShowWicketModal(true)}
                  onUndoClick={handleUndo}
                  onSwapStrikeClick={handleSwapStrike}
                  onEndInningsClick={handleEndInningsEarly}
                  canUndo={activeInnings.balls.length > 0}
                  disabled={currentMatch.status === 'completed' || currentMatch.status === 'innings_break'}
                />
              </div>
            )}

            {/* TAB 2: FULL SCORECARD */}
            {activeTab === 'scorecard' && (
              <FullScorecard match={currentMatch} />
            )}

            {/* TAB 3: OVERS LOG & COMMENTARY */}
            {activeTab === 'commentary' && (
              <OverLogCommentary
                match={currentMatch}
                onDeleteLastBall={handleUndo}
              />
            )}

            {/* TAB 4: CHARTS & STATS */}
            {activeTab === 'charts' && (
              <MatchCharts match={currentMatch} />
            )}

            {/* TAB 5: SAVED MATCH HISTORY & SCORECARDS */}
            {activeTab === 'history' && (
              <MatchHistory
                matches={matches}
                activeMatchId={currentMatch.id}
                onViewScorecard={handleViewMatchScorecard}
                onResumeMatch={handleSelectMatch}
                onDeleteMatch={handleDeleteMatch}
                onNewMatchClick={() => setShowNewMatchModal(true)}
                onImportSuccess={(imported) => {
                  const reloaded = getStoredMatches().map((m) => sanitizeMatchPlayerNames(m));
                  setMatches(reloaded);
                  setCurrentMatch(sanitizeMatchPlayerNames(imported));
                }}
              />
            )}
          </>
        )}
      </main>

      {/* Footer info */}
      <footer className="mt-auto py-4 border-t border-slate-900 bg-slate-950 text-center text-xs text-slate-500">
        <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>CricketScorer · 100% Offline Cricket Scorekeeper</span>
          <span className="font-mono text-[11px] text-slate-600">
            Local device storage active · Instant auto-save
          </span>
        </div>
      </footer>

      {/* MODALS */}
      {/* 1. New Match Wizard */}
      <NewMatchModal
        isOpen={showNewMatchModal}
        onClose={() => setShowNewMatchModal(false)}
        onMatchCreated={handleMatchCreated}
      />

      {/* 2. Openers Selection */}
      {currentMatch && activeInnings && battingTeam && bowlingTeam && (
        <OpenersSelectionModal
          isOpen={showOpenersModal}
          innings={activeInnings}
          battingTeam={battingTeam}
          bowlingTeam={bowlingTeam}
          onConfirm={handleOpenersConfirmed}
        />
      )}

      {/* 3. Wicket Modal */}
      {currentMatch && activeInnings && battingTeam && bowlingTeam && (
        <WicketModal
          isOpen={showWicketModal}
          onClose={() => setShowWicketModal(false)}
          innings={activeInnings}
          battingTeam={battingTeam}
          bowlingTeam={bowlingTeam}
          onConfirmWicket={handleConfirmWicket}
          onAddPlayer={handleQuickAddPlayer}
        />
      )}

      {/* 4. Change Bowler Modal */}
      {currentMatch && activeInnings && bowlingTeam && (
        <ChangeBowlerModal
          isOpen={showChangeBowlerModal}
          onClose={() => {
            setShowChangeBowlerModal(false);
            setIsEndOfOverBowlerModal(false);
          }}
          innings={activeInnings}
          bowlingTeam={bowlingTeam}
          settings={currentMatch.settings}
          isEndOfOver={isEndOfOverBowlerModal}
          onSelectBowler={handleSelectBowler}
          onAddPlayer={handleQuickAddPlayer}
        />
      )}

      {/* 4b. Change Batsman Modal */}
      {currentMatch && activeInnings && battingTeam && (
        <ChangeBatsmanModal
          isOpen={showChangeBatsmanModal}
          onClose={() => setShowChangeBatsmanModal(false)}
          innings={activeInnings}
          battingTeam={battingTeam}
          isStriker={changeBatsmanIsStriker}
          onSelectBatsman={handleSelectBatsman}
          onAddPlayer={handleQuickAddPlayer}
        />
      )}

      {/* 4c. Edit Teams & Players Modal */}
      {currentMatch && (
        <EditTeamsPlayersModal
          isOpen={showEditTeamsModal}
          onClose={() => setShowEditTeamsModal(false)}
          match={currentMatch}
          initialTeamId={editTeamsInitialTeamId}
          onSave={handleSaveTeamsAndPlayers}
        />
      )}

      {/* 5. Innings Break Modal */}
      {currentMatch && (
        <InningsBreakModal
          isOpen={showInningsBreakModal}
          match={currentMatch}
          onStartSecondInnings={handleStartSecondInnings}
        />
      )}

      {/* 6. Match Victory / Completion Modal */}
      {currentMatch && (
        <MatchCompletedModal
          isOpen={showMatchCompletedModal}
          match={currentMatch}
          onClose={() => setShowMatchCompletedModal(false)}
          onStartNewMatch={() => {
            setShowMatchCompletedModal(false);
            setShowNewMatchModal(true);
          }}
          onViewScorecard={() => {
            setShowMatchCompletedModal(false);
            setActiveTab('scorecard');
          }}
        />
      )}

      {/* 7. Offline Matches Archive Modal */}
      <MatchesArchiveModal
        isOpen={showArchiveModal}
        onClose={() => setShowArchiveModal(false)}
        matches={matches}
        activeMatchId={currentMatch?.id || null}
        onSelectMatch={handleSelectMatch}
        onViewScorecard={handleViewMatchScorecard}
        onDeleteMatch={handleDeleteMatch}
        onClearAllMatches={handleClearAllMatches}
        onNewMatchClick={() => setShowNewMatchModal(true)}
        onImportSuccess={(imported) => {
          const reloaded = getStoredMatches().map((m) => sanitizeMatchPlayerNames(m));
          setMatches(reloaded);
          setCurrentMatch(sanitizeMatchPlayerNames(imported));
          setShowArchiveModal(false);
        }}
      />

      {/* 8. Active Match Delete Confirmation Modal */}
      {showDeleteActiveMatchModal && currentMatch && (
        <div className="fixed inset-0 z-[120] bg-black/85 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="w-full max-w-sm bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-6 text-center space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-rose-500/10 text-rose-400 mx-auto flex items-center justify-center border border-rose-500/30 shadow-lg">
              <Trash2 className="w-7 h-7 text-rose-500" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white tracking-tight">Delete Active Match?</h3>
              <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                Are you sure you want to delete <strong className="text-white">"{currentMatch.title}"</strong>?
                All recorded deliveries, player figures, and match progress will be permanently removed.
              </p>
            </div>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowDeleteActiveMatchModal(false)}
                className="w-1/2 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-300 transition"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  handleDeleteMatch(currentMatch.id);
                  setShowDeleteActiveMatchModal(false);
                }}
                className="w-1/2 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-xs font-bold text-white shadow-lg shadow-rose-950/50 transition active:scale-95"
              >
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Toast feedback */}
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-[130] px-4 py-2.5 rounded-xl shadow-2xl text-xs font-semibold border flex items-center gap-2 ${
            toast.tone === 'error'
              ? 'bg-rose-950/95 text-rose-200 border-rose-700/80'
              : 'bg-slate-900/95 text-emerald-300 border-emerald-500/40'
          }`}
        >
          <span>{toast.text}</span>
        </div>
      )}
    </div>
  );
}
