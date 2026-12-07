import React, { useState, useEffect } from 'react';
import { Match, Team, Player } from '../types/cricket';
import { X, Users, Plus, Trash2, Check, AlertCircle } from 'lucide-react';

interface EditTeamsPlayersModalProps {
  isOpen: boolean;
  onClose: () => void;
  match: Match;
  initialTeamId?: string;
  onSave: (updatedTitle: string, updatedTeamA: Team, updatedTeamB: Team) => void;
}

export const EditTeamsPlayersModal: React.FC<EditTeamsPlayersModalProps> = ({
  isOpen,
  onClose,
  match,
  initialTeamId,
  onSave,
}) => {
  const [matchTitle, setMatchTitle] = useState(match.title);
  const [teamAName, setTeamAName] = useState(match.teamA.name);
  const [teamAShort, setTeamAShort] = useState(match.teamA.shortName);
  const [teamAPlayers, setTeamAPlayers] = useState<Player[]>([]);

  const [teamBName, setTeamBName] = useState(match.teamB.name);
  const [teamBShort, setTeamBShort] = useState(match.teamB.shortName);
  const [teamBPlayers, setTeamBPlayers] = useState<Player[]>([]);

  const [activeTeamTab, setActiveTeamTab] = useState<'A' | 'B'>('A');
  const [newPlayerName, setNewPlayerName] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setMatchTitle(match.title);
      setTeamAName(match.teamA.name);
      setTeamAShort(match.teamA.shortName);
      setTeamAPlayers(match.teamA.players.map((p) => ({ ...p })));

      setTeamBName(match.teamB.name);
      setTeamBShort(match.teamB.shortName);
      setTeamBPlayers(match.teamB.players.map((p) => ({ ...p })));

      setActiveTeamTab(initialTeamId === match.teamB.id ? 'B' : 'A');
      setNewPlayerName('');
      setError(null);
    }
  }, [isOpen, match, initialTeamId]);

  if (!isOpen) return null;

  const activeInnings =
    match.currentInningsNumber === 1 ? match.innings1 : match.innings2;

  const hasPlayerParticipated = (playerId: string): boolean => {
    const checkInnings = (inn: typeof match.innings1 | null) => {
      if (!inn) return false;
      return (
        Boolean(inn.batsmen[playerId]) ||
        Boolean(inn.bowlers[playerId]) ||
        inn.currentStrikerId === playerId ||
        inn.currentNonStrikerId === playerId ||
        inn.currentBowlerId === playerId
      );
    };
    return checkInnings(match.innings1) || checkInnings(match.innings2);
  };

  const getPlayerRoleBadge = (playerId: string): string | null => {
    if (!activeInnings) return null;
    if (activeInnings.currentStrikerId === playerId) return 'Striker';
    if (activeInnings.currentNonStrikerId === playerId) return 'Non-Striker';
    if (activeInnings.currentBowlerId === playerId) return 'Bowler';
    if (hasPlayerParticipated(playerId)) return 'Played';
    return null;
  };

  const currentPlayers = activeTeamTab === 'A' ? teamAPlayers : teamBPlayers;
  const setCurrentPlayers = activeTeamTab === 'A' ? setTeamAPlayers : setTeamBPlayers;

  const handleRenamePlayer = (playerId: string, name: string) => {
    setCurrentPlayers((prev) =>
      prev.map((p) => (p.id === playerId ? { ...p, name } : p))
    );
    setError(null);
  };

  const handleAddPlayer = () => {
    const trimmed = newPlayerName.trim();
    if (!trimmed) return;
    const prefix = activeTeamTab === 'A' ? 'ta' : 'tb';
    const created: Player = {
      id: `${prefix}_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      name: trimmed,
    };
    setCurrentPlayers((prev) => [...prev, created]);
    setNewPlayerName('');
    setError(null);
  };

  const handleRemovePlayer = (playerId: string) => {
    if (hasPlayerParticipated(playerId)) return;
    if (currentPlayers.length <= 2) {
      setError('Each team needs at least 2 players.');
      return;
    }
    setCurrentPlayers((prev) => prev.filter((p) => p.id !== playerId));
    setError(null);
  };

  const handleSave = () => {
    const cleanTeamAName = teamAName.trim();
    const cleanTeamBName = teamBName.trim();
    if (!cleanTeamAName || !cleanTeamBName) {
      setError('Both team names are required.');
      return;
    }

    const cleanPlayersA = teamAPlayers.map((p) => ({ ...p, name: p.name.trim() }));
    const cleanPlayersB = teamBPlayers.map((p) => ({ ...p, name: p.name.trim() }));

    if (cleanPlayersA.some((p) => !p.name) || cleanPlayersB.some((p) => !p.name)) {
      setError('Player names cannot be empty. Please fill in or remove blank names.');
      return;
    }

    const oldDefaultTitle = `${match.teamA.name} vs ${match.teamB.name}`;
    const finalTitle =
      matchTitle.trim() === oldDefaultTitle || !matchTitle.trim()
        ? `${cleanTeamAName} vs ${cleanTeamBName}`
        : matchTitle.trim();

    const updatedTeamA: Team = {
      ...match.teamA,
      name: cleanTeamAName,
      shortName: teamAShort.trim().toUpperCase() || cleanTeamAName.substring(0, 3).toUpperCase(),
      players: cleanPlayersA,
    };

    const updatedTeamB: Team = {
      ...match.teamB,
      name: cleanTeamBName,
      shortName: teamBShort.trim().toUpperCase() || cleanTeamBName.substring(0, 3).toUpperCase(),
      players: cleanPlayersB,
    };

    onSave(finalTitle, updatedTeamA, updatedTeamB);
    onClose();
  };

  const isTeamABatting = activeInnings?.battingTeamId === match.teamA.id;
  const isTeamBBatting = activeInnings?.battingTeamId === match.teamB.id;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-3 sm:p-4 overflow-y-auto">
      <div className="w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh] text-slate-100">
        {/* Header */}
        <div className="px-5 py-4 bg-slate-950/80 border-b border-slate-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <Users className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-white tracking-tight">
                Edit Teams &amp; Players
              </h2>
              <p className="text-xs text-slate-400">
                Rename teams or players, or add new players mid-match
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-4 flex-1">
          {error && (
            <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-800 text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Match Title */}
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">
              Match Title
            </label>
            <input
              type="text"
              value={matchTitle}
              onChange={(e) => setMatchTitle(e.target.value)}
              placeholder="e.g. India vs Australia"
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white focus:outline-none focus:border-emerald-500"
            />
          </div>

          {/* Team Switcher Tabs */}
          <div className="grid grid-cols-2 gap-2 p-1 bg-slate-950 border border-slate-800 rounded-xl">
            <button
              type="button"
              onClick={() => {
                setActiveTeamTab('A');
                setNewPlayerName('');
              }}
              className={`py-2 px-3 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 ${
                activeTeamTab === 'A'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <span className="truncate">{teamAName || 'Team A'}</span>
              <span className="text-[10px] opacity-80">
                ({teamAPlayers.length}){isTeamABatting ? ' · Bat' : ''}
              </span>
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTeamTab('B');
                setNewPlayerName('');
              }}
              className={`py-2 px-3 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 ${
                activeTeamTab === 'B'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <span className="truncate">{teamBName || 'Team B'}</span>
              <span className="text-[10px] opacity-80">
                ({teamBPlayers.length}){isTeamBBatting ? ' · Bat' : ''}
              </span>
            </button>
          </div>

          {/* Active Team Name & Short Name */}
          <div className="grid grid-cols-3 gap-2.5">
            <div className="col-span-2">
              <label className="block text-xs font-semibold text-slate-400 mb-1">
                Team Name
              </label>
              <input
                type="text"
                value={activeTeamTab === 'A' ? teamAName : teamBName}
                onChange={(e) => {
                  if (activeTeamTab === 'A') setTeamAName(e.target.value);
                  else setTeamBName(e.target.value);
                  setError(null);
                }}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white focus:outline-none focus:border-emerald-500 font-medium"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">
                Short Code
              </label>
              <input
                type="text"
                maxLength={5}
                value={activeTeamTab === 'A' ? teamAShort : teamBShort}
                onChange={(e) => {
                  if (activeTeamTab === 'A') setTeamAShort(e.target.value);
                  else setTeamBShort(e.target.value);
                }}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white uppercase font-mono focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          {/* Add New Player Input */}
          <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 space-y-2">
            <label className="block text-xs font-semibold text-emerald-400">
              Add New Player to {activeTeamTab === 'A' ? teamAName || 'Team A' : teamBName || 'Team B'}
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={newPlayerName}
                onChange={(e) => setNewPlayerName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddPlayer();
                  }
                }}
                placeholder="Type new player name..."
                className="flex-1 px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-500"
              />
              <button
                type="button"
                onClick={handleAddPlayer}
                disabled={!newPlayerName.trim()}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-800 disabled:text-slate-500 text-white text-xs font-bold flex items-center gap-1.5 transition active:scale-95 shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>Add</span>
              </button>
            </div>
          </div>

          {/* Squad Players Editable List */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-400 px-1">
              <span className="font-semibold">
                Squad Roster ({currentPlayers.length} players) — tap any name to edit
              </span>
            </div>
            <div className="space-y-1.5 max-h-64 overflow-y-auto pr-1">
              {currentPlayers.map((player, index) => {
                const participated = hasPlayerParticipated(player.id);
                const roleBadge = getPlayerRoleBadge(player.id);

                return (
                  <div
                    key={player.id}
                    className="flex items-center gap-2 p-1.5 pl-2.5 rounded-xl bg-slate-950 border border-slate-800/90 focus-within:border-emerald-500/70 transition"
                  >
                    <span className="text-[11px] font-mono text-slate-500 w-5 shrink-0">
                      {index + 1}.
                    </span>
                    <input
                      type="text"
                      value={player.name}
                      onChange={(e) => handleRenamePlayer(player.id, e.target.value)}
                      aria-label={`Player ${index + 1} name`}
                      className="flex-1 min-w-0 bg-transparent text-xs sm:text-sm text-white font-medium py-1 focus:outline-none"
                    />
                    {roleBadge && (
                      <span
                        className={`px-2 py-0.5 rounded-md text-[10px] font-semibold shrink-0 ${
                          roleBadge === 'Striker'
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                            : roleBadge === 'Bowler'
                            ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                            : 'bg-slate-800 text-slate-300'
                        }`}
                      >
                        {roleBadge}
                      </span>
                    )}
                    <button
                      type="button"
                      disabled={participated || currentPlayers.length <= 2}
                      onClick={() => handleRemovePlayer(player.id)}
                      title={
                        participated
                          ? 'Cannot remove a player who already has stats in this match (you can rename them instead)'
                          : 'Remove player from squad'
                      }
                      aria-label={`Remove ${player.name}`}
                      className={`p-1.5 rounded-lg transition shrink-0 ${
                        participated || currentPlayers.length <= 2
                          ? 'text-slate-700 cursor-not-allowed'
                          : 'text-slate-400 hover:text-rose-400 hover:bg-rose-950/40'
                      }`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 bg-slate-950/80 border-t border-slate-800 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 active:scale-[0.98] text-white text-xs sm:text-sm font-bold shadow-lg flex items-center gap-1.5 transition"
          >
            <Check className="w-4 h-4 stroke-[2.5]" />
            <span>Save Changes</span>
          </button>
        </div>
      </div>
    </div>
  );
};
