import React, { useState } from 'react';
import { Match, Team, Player, MatchSettings, Toss } from '../types/cricket';
import { DEFAULT_SETTINGS, PRESET_TEAMS, createEmptyInnings } from '../utils/cricketRules';
import { X, Users, Trophy, Settings2, Trash2, Plus, Sparkles, Check } from 'lucide-react';

interface NewMatchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onMatchCreated: (match: Match) => void;
}

export const NewMatchModal: React.FC<NewMatchModalProps> = ({
  isOpen,
  onClose,
  onMatchCreated,
}) => {
  const [step, setStep] = useState<'details' | 'teamA' | 'teamB' | 'toss'>('details');

  // Match details state
  const [title, setTitle] = useState('Weekend League Match');
  const [venue, setVenue] = useState('Cricket Ground');
  const [overs, setOvers] = useState<number>(20);
  const [customOvers, setCustomOvers] = useState<string>('20');
  const [maxOversPerBowler, setMaxOversPerBowler] = useState<number>(4);
  const [wideRuns, setWideRuns] = useState<number>(1);
  const [noBallRuns, setNoBallRuns] = useState<number>(1);
  const [freeHit, setFreeHit] = useState<boolean>(true);

  // Team A
  const [teamAName, setTeamAName] = useState('India');
  const [teamAShort, setTeamAShort] = useState('IND');
  const [teamAPlayers, setTeamAPlayers] = useState<Player[]>([
    { id: 'ta_1', name: 'Rohit Sharma (C)', isCaptain: true },
    { id: 'ta_2', name: 'Yashasvi Jaiswal' },
    { id: 'ta_3', name: 'Virat Kohli' },
    { id: 'ta_4', name: 'Suryakumar Yadav' },
    { id: 'ta_5', name: 'Rishabh Pant (WK)', isWicketKeeper: true },
    { id: 'ta_6', name: 'Hardik Pandya' },
    { id: 'ta_7', name: 'Ravindra Jadeja' },
    { id: 'ta_8', name: 'Axar Patel' },
    { id: 'ta_9', name: 'Kuldeep Yadav' },
    { id: 'ta_10', name: 'Jasprit Bumrah' },
    { id: 'ta_11', name: 'Arshdeep Singh' },
  ]);
  const [newPlayerA, setNewPlayerA] = useState('');
  const [bulkTextA, setBulkTextA] = useState('');
  const [showBulkA, setShowBulkA] = useState(false);

  // Team B
  const [teamBName, setTeamBName] = useState('Australia');
  const [teamBShort, setTeamBShort] = useState('AUS');
  const [teamBPlayers, setTeamBPlayers] = useState<Player[]>([
    { id: 'tb_1', name: 'Travis Head' },
    { id: 'tb_2', name: 'David Warner' },
    { id: 'tb_3', name: 'Mitchell Marsh (C)', isCaptain: true },
    { id: 'tb_4', name: 'Glenn Maxwell' },
    { id: 'tb_5', name: 'Marcus Stoinis' },
    { id: 'tb_6', name: 'Tim David' },
    { id: 'tb_7', name: 'Matthew Wade (WK)', isWicketKeeper: true },
    { id: 'tb_8', name: 'Pat Cummins' },
    { id: 'tb_9', name: 'Mitchell Starc' },
    { id: 'tb_10', name: 'Adam Zampa' },
    { id: 'tb_11', name: 'Josh Hazlewood' },
  ]);
  const [newPlayerB, setNewPlayerB] = useState('');
  const [bulkTextB, setBulkTextB] = useState('');
  const [showBulkB, setShowBulkB] = useState(false);

  // Toss
  const [tossWinnerIndex, setTossWinnerIndex] = useState<'A' | 'B'>('A');
  const [tossDecision, setTossDecision] = useState<'bat' | 'bowl'>('bat');

  if (!isOpen) return null;

  // Presets
  const loadPreset = (index: number) => {
    const p = PRESET_TEAMS[index];
    if (!p) return;
    setTeamAName(p.teamA.name);
    setTeamAShort(p.teamA.shortName);
    setTeamAPlayers([...p.teamA.players]);

    setTeamBName(p.teamB.name);
    setTeamBShort(p.teamB.shortName);
    setTeamBPlayers([...p.teamB.players]);
    setTitle(`${p.teamA.name} vs ${p.teamB.name}`);
  };

  // Add player handlers
  const handleAddPlayerA = () => {
    if (!newPlayerA.trim()) return;
    setTeamAPlayers((prev) => [
      ...prev,
      { id: `ta_${Date.now()}_${Math.random().toString(36).substring(2, 5)}`, name: newPlayerA.trim() },
    ]);
    setNewPlayerA('');
  };

  const handleBulkAddA = () => {
    if (!bulkTextA.trim()) return;
    const lines = bulkTextA
      .split(/[\n,]+/)
      .map((l) => l.trim())
      .filter(Boolean);
    const newItems: Player[] = lines.map((name, i) => ({
      id: `ta_${Date.now()}_${i}`,
      name,
    }));
    setTeamAPlayers((prev) => [...prev, ...newItems]);
    setBulkTextA('');
    setShowBulkA(false);
  };

  const handleRemovePlayerA = (id: string) => {
    setTeamAPlayers((prev) => prev.filter((p) => p.id !== id));
  };

  const handleClearAllA = () => {
    setTeamAPlayers([]);
  };

  const handleAddPlayerB = () => {
    if (!newPlayerB.trim()) return;
    setTeamBPlayers((prev) => [
      ...prev,
      { id: `tb_${Date.now()}_${Math.random().toString(36).substring(2, 5)}`, name: newPlayerB.trim() },
    ]);
    setNewPlayerB('');
  };

  const handleBulkAddB = () => {
    if (!bulkTextB.trim()) return;
    const lines = bulkTextB
      .split(/[\n,]+/)
      .map((l) => l.trim())
      .filter(Boolean);
    const newItems: Player[] = lines.map((name, i) => ({
      id: `tb_${Date.now()}_${i}`,
      name,
    }));
    setTeamBPlayers((prev) => [...prev, ...newItems]);
    setBulkTextB('');
    setShowBulkB(false);
  };

  const handleRemovePlayerB = (id: string) => {
    setTeamBPlayers((prev) => prev.filter((p) => p.id !== id));
  };

  const handleClearAllB = () => {
    setTeamBPlayers([]);
  };

  const handleOversChange = (val: number) => {
    setOvers(val);
    setMaxOversPerBowler(Math.max(1, Math.ceil(val / 5)));
  };

  const handleStartMatch = () => {
    if (teamAPlayers.length < 2 || teamBPlayers.length < 2) {
      alert('Each team must have at least 2 players.');
      return;
    }

    const teamA: Team = {
      id: `team_a_${Date.now()}`,
      name: teamAName.trim() || 'Team A',
      shortName: teamAShort.trim().toUpperCase() || 'TMA',
      players: teamAPlayers,
    };

    const teamB: Team = {
      id: `team_b_${Date.now()}`,
      name: teamBName.trim() || 'Team B',
      shortName: teamBShort.trim().toUpperCase() || 'TMB',
      players: teamBPlayers,
    };

    const tossWinner = tossWinnerIndex === 'A' ? teamA : teamB;
    const tossLoser = tossWinnerIndex === 'A' ? teamB : teamA;

    const toss: Toss = {
      winnerTeamId: tossWinner.id,
      winnerTeamName: tossWinner.name,
      decision: tossDecision,
    };

    // Determine 1st innings batting & bowling teams
    const battingFirstTeam = tossDecision === 'bat' ? tossWinner : tossLoser;
    const bowlingFirstTeam = tossDecision === 'bat' ? tossLoser : tossWinner;

    const effectiveOvers = overs === -1 ? Math.max(1, parseInt(customOvers, 10) || 20) : overs;

    const settings: MatchSettings = {
      ...DEFAULT_SETTINGS,
      totalOvers: effectiveOvers,
      maxOversPerBowler: Math.min(effectiveOvers, maxOversPerBowler),
      wideRuns,
      noBallRuns,
      freeHitOnNoBall: freeHit,
    };

    const inn1 = createEmptyInnings(1, battingFirstTeam, bowlingFirstTeam);

    const match: Match = {
      id: `match_${Date.now()}`,
      title: title.trim() || `${teamA.name} vs ${teamB.name}`,
      venue: venue.trim() || 'Local Ground',
      date: new Date().toISOString().slice(0, 10),
      teamA,
      teamB,
      settings,
      toss,
      currentInningsNumber: 1,
      innings1: inn1,
      innings2: null,
      targetRuns: null,
      status: 'openers_selection',
      result: null,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    onMatchCreated(match);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-3 sm:p-4 overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl text-slate-100 flex flex-col max-h-[92vh]">
        {/* Modal Header */}
        <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between shrink-0">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-white tracking-tight">Create New Match</h2>
            <p className="text-xs text-slate-400">Add teams, set match rules, and score 100% offline</p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step Tabs */}
        <div className="flex border-b border-slate-800 bg-slate-950/60 px-4 py-2 gap-1.5 shrink-0 overflow-x-auto">
          <button
            onClick={() => setStep('details')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition flex items-center gap-1.5 ${
              step === 'details'
                ? 'bg-slate-800 text-emerald-400 shadow-sm border border-slate-700/80'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Settings2 className="w-3.5 h-3.5" /> 1. Rules & Overs
          </button>
          <button
            onClick={() => setStep('teamA')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition flex items-center gap-1.5 ${
              step === 'teamA'
                ? 'bg-slate-800 text-emerald-400 shadow-sm border border-slate-700/80'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Users className="w-3.5 h-3.5" /> 2. Team A ({teamAPlayers.length})
          </button>
          <button
            onClick={() => setStep('teamB')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition flex items-center gap-1.5 ${
              step === 'teamB'
                ? 'bg-slate-800 text-emerald-400 shadow-sm border border-slate-700/80'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Users className="w-3.5 h-3.5" /> 3. Team B ({teamBPlayers.length})
          </button>
          <button
            onClick={() => setStep('toss')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition flex items-center gap-1.5 ${
              step === 'toss'
                ? 'bg-slate-800 text-emerald-400 shadow-sm border border-slate-700/80'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Trophy className="w-3.5 h-3.5" /> 4. Toss & Batting
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 overflow-y-auto flex-1 space-y-5">
          {/* STEP 1: RULES & OVERS */}
          {step === 'details' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-1">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Quick Squad Presets
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => loadPreset(0)}
                    className="text-xs px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition flex items-center gap-1"
                  >
                    <Sparkles className="w-3 h-3 text-amber-400" /> India vs Australia
                  </button>
                  <button
                    type="button"
                    onClick={() => loadPreset(1)}
                    className="text-xs px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition"
                  >
                    Club Derby
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Match Title</label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Sunday Trophy Final"
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Venue / Ground</label>
                  <input
                    type="text"
                    value={venue}
                    onChange={(e) => setVenue(e.target.value)}
                    placeholder="e.g. Green Park Oval"
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              {/* Overs Selection */}
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-2">Total Overs per Innings</label>
                <div className="grid grid-cols-5 gap-2">
                  {[5, 10, 15, 20, -1].map((o) => (
                    <button
                      key={o}
                      type="button"
                      onClick={() => handleOversChange(o)}
                      className={`py-2 rounded-xl text-xs font-bold transition border ${
                        overs === o
                          ? 'bg-emerald-600 text-white border-emerald-500 shadow-sm'
                          : 'bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      {o === -1 ? 'Custom' : `${o} Ov`}
                    </button>
                  ))}
                </div>
                {overs === -1 && (
                  <div className="mt-2.5">
                    <input
                      type="number"
                      min="1"
                      max="100"
                      value={customOvers}
                      onChange={(e) => setCustomOvers(e.target.value)}
                      placeholder="Enter number of overs (e.g. 12)"
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                )}
              </div>

              {/* Bowler Overs & Rules */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Max Overs / Bowler</label>
                  <input
                    type="number"
                    min="1"
                    max="20"
                    value={maxOversPerBowler}
                    onChange={(e) => setMaxOversPerBowler(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Wide Ball Runs</label>
                  <input
                    type="number"
                    min="1"
                    max="5"
                    value={wideRuns}
                    onChange={(e) => setWideRuns(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">No Ball Runs</label>
                  <input
                    type="number"
                    min="1"
                    max="5"
                    value={noBallRuns}
                    onChange={(e) => setNoBallRuns(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2.5 pt-1">
                <input
                  type="checkbox"
                  id="freeHitToggle"
                  checked={freeHit}
                  onChange={(e) => setFreeHit(e.target.checked)}
                  className="w-4 h-4 rounded text-emerald-600 bg-slate-950 border-slate-700 focus:ring-emerald-500"
                />
                <label htmlFor="freeHitToggle" className="text-xs text-slate-300 cursor-pointer">
                  Award Free Hit on front-foot No Ball (Standard T20 rule)
                </label>
              </div>
            </div>
          )}

          {/* STEP 2: TEAM A & PLAYERS */}
          {step === 'teamA' && (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label className="block text-xs font-medium text-slate-300 mb-1">Team A Name</label>
                  <input
                    type="text"
                    value={teamAName}
                    onChange={(e) => setTeamAName(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Short Code</label>
                  <input
                    type="text"
                    maxLength={4}
                    value={teamAShort}
                    onChange={(e) => setTeamAShort(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white focus:outline-none focus:border-emerald-500 uppercase"
                  />
                </div>
              </div>

              {/* Add player row */}
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Player name (e.g. John Smith)"
                  value={newPlayerA}
                  onChange={(e) => setNewPlayerA(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAddPlayerA()}
                  className="flex-1 px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white focus:outline-none focus:border-emerald-500"
                />
                <button
                  type="button"
                  onClick={handleAddPlayerA}
                  className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold flex items-center gap-1 transition"
                >
                  <Plus className="w-3.5 h-3.5" /> Add
                </button>
                <button
                  type="button"
                  onClick={() => setShowBulkA(!showBulkA)}
                  className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-medium border border-slate-700 transition"
                >
                  Bulk Paste
                </button>
              </div>

              {showBulkA && (
                <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-2">
                  <label className="block text-xs text-slate-400">
                    Paste player names separated by newlines or commas:
                  </label>
                  <textarea
                    rows={3}
                    value={bulkTextA}
                    onChange={(e) => setBulkTextA(e.target.value)}
                    placeholder="Rohit Sharma&#10;Virat Kohli&#10;Jasprit Bumrah"
                    className="w-full p-2 bg-slate-900 border border-slate-800 rounded-lg text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowBulkA(false)}
                      className="px-2.5 py-1 text-xs text-slate-400 hover:text-white"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleBulkAddA}
                      className="px-3 py-1 bg-emerald-600 text-white rounded-lg text-xs font-medium"
                    >
                      Add Pasted Players
                    </button>
                  </div>
                </div>
              )}

              {/* Player list */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-400 px-1">
                  <span className="font-medium">Squad Players ({teamAPlayers.length})</span>
                  {teamAPlayers.length > 0 && (
                    <button
                      type="button"
                      onClick={handleClearAllA}
                      className="text-rose-400 hover:text-rose-300 font-semibold flex items-center gap-1 p-1 hover:underline active:scale-95 transition"
                      title="Delete all players from Team A"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete All</span>
                    </button>
                  )}
                </div>

                <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
                  {teamAPlayers.length === 0 ? (
                    <div className="p-6 text-center text-slate-500 text-xs border border-dashed border-slate-800 rounded-xl">
                      No players in Team A roster. Type a player name above and click "Add".
                    </div>
                  ) : (
                    teamAPlayers.map((p, idx) => (
                      <div
                        key={p.id}
                        className="flex items-center justify-between px-3 py-2 bg-slate-950/70 border border-slate-800/80 rounded-xl text-xs hover:border-slate-700 transition"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="text-slate-500 font-mono w-5 shrink-0">{idx + 1}.</span>
                          <span className="font-medium text-slate-200 truncate">{p.name}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemovePlayerA(p.id)}
                          className="min-w-[36px] min-h-[36px] p-2 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-950/50 active:scale-95 transition flex items-center justify-center shrink-0"
                          title={`Delete ${p.name}`}
                          aria-label={`Delete ${p.name}`}
                        >
                          <Trash2 className="w-4 h-4 text-rose-400" />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: TEAM B & PLAYERS */}
          {step === 'teamB' && (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label className="block text-xs font-medium text-slate-300 mb-1">Team B Name</label>
                  <input
                    type="text"
                    value={teamBName}
                    onChange={(e) => setTeamBName(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Short Code</label>
                  <input
                    type="text"
                    maxLength={4}
                    value={teamBShort}
                    onChange={(e) => setTeamBShort(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white focus:outline-none focus:border-emerald-500 uppercase"
                  />
                </div>
              </div>

              {/* Add player row */}
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Player name (e.g. David Warner)"
                  value={newPlayerB}
                  onChange={(e) => setNewPlayerB(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAddPlayerB()}
                  className="flex-1 px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white focus:outline-none focus:border-emerald-500"
                />
                <button
                  type="button"
                  onClick={handleAddPlayerB}
                  className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold flex items-center gap-1 transition"
                >
                  <Plus className="w-3.5 h-3.5" /> Add
                </button>
                <button
                  type="button"
                  onClick={() => setShowBulkB(!showBulkB)}
                  className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-medium border border-slate-700 transition"
                >
                  Bulk Paste
                </button>
              </div>

              {showBulkB && (
                <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-2">
                  <label className="block text-xs text-slate-400">
                    Paste player names separated by newlines or commas:
                  </label>
                  <textarea
                    rows={3}
                    value={bulkTextB}
                    onChange={(e) => setBulkTextB(e.target.value)}
                    placeholder="David Warner&#10;Glenn Maxwell&#10;Pat Cummins"
                    className="w-full p-2 bg-slate-900 border border-slate-800 rounded-lg text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowBulkB(false)}
                      className="px-2.5 py-1 text-xs text-slate-400 hover:text-white"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleBulkAddB}
                      className="px-3 py-1 bg-emerald-600 text-white rounded-lg text-xs font-medium"
                    >
                      Add Pasted Players
                    </button>
                  </div>
                </div>
              )}

              {/* Player list */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-400 px-1">
                  <span className="font-medium">Squad Players ({teamBPlayers.length})</span>
                  {teamBPlayers.length > 0 && (
                    <button
                      type="button"
                      onClick={handleClearAllB}
                      className="text-rose-400 hover:text-rose-300 font-semibold flex items-center gap-1 p-1 hover:underline active:scale-95 transition"
                      title="Delete all players from Team B"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete All</span>
                    </button>
                  )}
                </div>

                <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
                  {teamBPlayers.length === 0 ? (
                    <div className="p-6 text-center text-slate-500 text-xs border border-dashed border-slate-800 rounded-xl">
                      No players in Team B roster. Type a player name above and click "Add".
                    </div>
                  ) : (
                    teamBPlayers.map((p, idx) => (
                      <div
                        key={p.id}
                        className="flex items-center justify-between px-3 py-2 bg-slate-950/70 border border-slate-800/80 rounded-xl text-xs hover:border-slate-700 transition"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="text-slate-500 font-mono w-5 shrink-0">{idx + 1}.</span>
                          <span className="font-medium text-slate-200 truncate">{p.name}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemovePlayerB(p.id)}
                          className="min-w-[36px] min-h-[36px] p-2 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-950/50 active:scale-95 transition flex items-center justify-center shrink-0"
                          title={`Delete ${p.name}`}
                          aria-label={`Delete ${p.name}`}
                        >
                          <Trash2 className="w-4 h-4 text-rose-400" />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: TOSS & BATTING FIRST */}
          {step === 'toss' && (
            <div className="space-y-5">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                  Who Won the Toss?
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setTossWinnerIndex('A')}
                    className={`p-4 rounded-xl text-sm font-bold border transition text-center flex flex-col items-center gap-1 ${
                      tossWinnerIndex === 'A'
                        ? 'bg-emerald-950/60 border-emerald-500 text-emerald-400 shadow-md'
                        : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <span className="text-base text-white">{teamAName}</span>
                    <span className="text-xs text-slate-400 font-normal">({teamAPlayers.length} players)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setTossWinnerIndex('B')}
                    className={`p-4 rounded-xl text-sm font-bold border transition text-center flex flex-col items-center gap-1 ${
                      tossWinnerIndex === 'B'
                        ? 'bg-emerald-950/60 border-emerald-500 text-emerald-400 shadow-md'
                        : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <span className="text-base text-white">{teamBName}</span>
                    <span className="text-xs text-slate-400 font-normal">({teamBPlayers.length} players)</span>
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                  Elected To?
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setTossDecision('bat')}
                    className={`py-3 rounded-xl text-xs font-bold border transition ${
                      tossDecision === 'bat'
                        ? 'bg-emerald-600 text-white border-emerald-500 shadow-sm'
                        : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    BAT FIRST
                  </button>
                  <button
                    type="button"
                    onClick={() => setTossDecision('bowl')}
                    className={`py-3 rounded-xl text-xs font-bold border transition ${
                      tossDecision === 'bowl'
                        ? 'bg-emerald-600 text-white border-emerald-500 shadow-sm'
                        : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    BOWL FIRST
                  </button>
                </div>
              </div>

              {/* Toss Outcome Summary Box */}
              <div className="p-3.5 bg-slate-950/90 rounded-xl border border-slate-800 text-xs text-slate-300 space-y-1">
                <div className="font-semibold text-white">Match Setup Summary:</div>
                <div>
                  <strong className="text-emerald-400">
                    {tossWinnerIndex === 'A' ? teamAName : teamBName}
                  </strong>{' '}
                  won the toss and chose to{' '}
                  <strong className="text-white uppercase">{tossDecision}</strong>.
                </div>
                <div className="text-slate-400">
                  Batting 1st:{' '}
                  <span className="text-white">
                    {(tossWinnerIndex === 'A' && tossDecision === 'bat') ||
                    (tossWinnerIndex === 'B' && tossDecision === 'bowl')
                      ? teamAName
                      : teamBName}
                  </span>
                  {' · '}
                  Bowling 1st:{' '}
                  <span className="text-white">
                    {(tossWinnerIndex === 'A' && tossDecision === 'bat') ||
                    (tossWinnerIndex === 'B' && tossDecision === 'bowl')
                      ? teamBName
                      : teamAName}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer Controls */}
        <div className="px-5 py-3.5 border-t border-slate-800 bg-slate-950/50 flex items-center justify-between shrink-0">
          {step === 'details' ? (
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-400 hover:text-white transition"
            >
              Cancel
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                if (step === 'teamA') setStep('details');
                if (step === 'teamB') setStep('teamA');
                if (step === 'toss') setStep('teamB');
              }}
              className="px-4 py-2 text-xs font-medium text-slate-300 hover:text-white transition"
            >
              Back
            </button>
          )}

          {step !== 'toss' ? (
            <button
              type="button"
              onClick={() => {
                if (step === 'details') setStep('teamA');
                else if (step === 'teamA') setStep('teamB');
                else if (step === 'teamB') setStep('toss');
              }}
              className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-1"
            >
              Next Step →
            </button>
          ) : (
            <button
              type="button"
              onClick={handleStartMatch}
              className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 active:scale-[0.98] text-white rounded-xl text-xs font-bold shadow-lg transition flex items-center gap-1.5"
            >
              <Check className="w-4 h-4 stroke-[3]" />
              Choose Openers & Start Match
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
