import React, { useMemo, useRef, useState } from 'react';
import { Match } from '../types/cricket';
import { exportAllMatchesJSON, exportMatchJSON, importMatchJSON } from '../utils/storage';
import {
  Search,
  Trophy,
  FileText,
  Play,
  Download,
  Upload,
  Trash2,
  Calendar,
  MapPin,
  Plus,
  HardDrive,
} from 'lucide-react';

interface MatchHistoryProps {
  matches: Match[];
  activeMatchId: string | null;
  onViewScorecard: (match: Match) => void;
  onResumeMatch: (match: Match) => void;
  onDeleteMatch: (id: string) => void;
  onNewMatchClick: () => void;
  onImportSuccess: (imported: Match) => void;
}

export const MatchHistory: React.FC<MatchHistoryProps> = ({
  matches,
  activeMatchId,
  onViewScorecard,
  onResumeMatch,
  onDeleteMatch,
  onNewMatchClick,
  onImportSuccess,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'completed' | 'in_progress'>('all');
  const [matchToDelete, setMatchToDelete] = useState<Match | null>(null);
  const [notice, setNotice] = useState<{ text: string; tone: 'ok' | 'err' } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const showNotice = (text: string, tone: 'ok' | 'err' = 'ok') => {
    setNotice({ text, tone });
    setTimeout(() => setNotice(null), 3200);
  };

  const sortedAndFiltered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...matches]
      .sort((a, b) => (b.updatedAt || b.createdAt || 0) - (a.updatedAt || a.createdAt || 0))
      .filter((m) => {
        if (statusFilter === 'completed' && m.status !== 'completed') return false;
        if (statusFilter === 'in_progress' && m.status === 'completed') return false;
        if (!q) return true;
        const playerNames = [
          ...m.teamA.players.map((p) => p.name),
          ...m.teamB.players.map((p) => p.name),
        ]
          .join(' ')
          .toLowerCase();
        return (
          m.title.toLowerCase().includes(q) ||
          m.teamA.name.toLowerCase().includes(q) ||
          m.teamB.name.toLowerCase().includes(q) ||
          m.venue.toLowerCase().includes(q) ||
          m.date.toLowerCase().includes(q) ||
          playerNames.includes(q)
        );
      });
  }, [matches, searchQuery, statusFilter]);

  const completedCount = matches.filter((m) => m.status === 'completed').length;
  const inProgressCount = matches.length - completedCount;

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const imported = await importMatchJSON(file);
      onImportSuccess(imported);
      showNotice(`Restored "${imported.title}" to offline history.`);
    } catch {
      showNotice('Invalid backup file. Choose a CricketScorer JSON export.', 'err');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className="w-full bg-slate-900 border border-slate-800 rounded-2xl shadow-xl overflow-hidden">
      {/* Header */}
      <div className="p-4 sm:p-5 bg-slate-950/80 border-b border-slate-800 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-white tracking-tight">
              Match History &amp; Saved Scorecards
            </h2>
            <p className="text-xs text-slate-400 flex items-center gap-1.5 mt-0.5">
              <HardDrive className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>
                100% offline on this device · {matches.length} saved match
                {matches.length === 1 ? '' : 'es'}
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {matches.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  exportAllMatchesJSON(matches);
                  showNotice(`Exported all ${matches.length} scorecards as offline backup.`);
                }}
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 border border-slate-700 flex items-center gap-1.5 transition"
                title="Download all saved scorecards as one offline backup file"
              >
                <Download className="w-3.5 h-3.5 text-emerald-400" />
                <span>Backup All</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 border border-slate-700 flex items-center gap-1.5 transition"
              title="Restore a match or full backup JSON file"
            >
              <Upload className="w-3.5 h-3.5 text-sky-400" />
              <span>Restore</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              onChange={handleImportFile}
              className="hidden"
            />
          </div>
        </div>

        {/* Search & Filter Row */}
        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by team, player, venue, or date..."
              className="w-full pl-9 pr-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs sm:text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-900 border border-slate-800 rounded-xl shrink-0">
            <button
              type="button"
              onClick={() => setStatusFilter('all')}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition ${
                statusFilter === 'all'
                  ? 'bg-emerald-600 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              All ({matches.length})
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter('completed')}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition ${
                statusFilter === 'completed'
                  ? 'bg-emerald-600 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Completed ({completedCount})
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter('in_progress')}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition ${
                statusFilter === 'in_progress'
                  ? 'bg-emerald-600 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Live ({inProgressCount})
            </button>
          </div>
        </div>

        {notice && (
          <div
            className={`px-3 py-2 rounded-xl text-xs font-medium border ${
              notice.tone === 'err'
                ? 'bg-rose-950/60 border-rose-800 text-rose-200'
                : 'bg-emerald-950/60 border-emerald-800 text-emerald-200'
            }`}
          >
            {notice.text}
          </div>
        )}
      </div>

      {/* Match Cards List */}
      <div className="p-4 sm:p-5 space-y-3">
        {sortedAndFiltered.length === 0 ? (
          <div className="py-12 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-slate-800/80 text-slate-400 mx-auto flex items-center justify-center border border-slate-700">
              <Trophy className="w-6 h-6" />
            </div>
            <p className="text-sm font-semibold text-slate-300">
              {matches.length === 0
                ? 'No previous matches saved yet'
                : 'No saved matches match your search'}
            </p>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              {matches.length === 0
                ? 'Every match you score is automatically saved offline so you can open its full scorecard anytime.'
                : 'Try clearing your search or switching the filter above.'}
            </p>
            {matches.length === 0 && (
              <button
                type="button"
                onClick={onNewMatchClick}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition"
              >
                <Plus className="w-4 h-4" />
                <span>Start New Match</span>
              </button>
            )}
          </div>
        ) : (
          sortedAndFiltered.map((m) => {
            const isActive = m.id === activeMatchId;
            const isCompleted = m.status === 'completed';

            return (
              <div
                key={m.id}
                className={`p-4 rounded-xl border transition space-y-3 ${
                  isActive
                    ? 'bg-slate-950 border-emerald-500/70 ring-1 ring-emerald-500/20'
                    : 'bg-slate-950/70 border-slate-800 hover:border-slate-700'
                }`}
              >
                {/* Top row: Title, status & date */}
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-bold text-white text-sm sm:text-base truncate">
                        {m.title}
                      </h3>
                      {isActive && (
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                          Current
                        </span>
                      )}
                      <span
                        className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                          isCompleted
                            ? 'bg-slate-800 text-slate-300'
                            : 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                        }`}
                      >
                        {isCompleted ? 'Completed' : 'In Progress'}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-400 mt-1">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3 h-3" /> {m.date}
                      </span>
                      {m.venue && (
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3 h-3" /> {m.venue}
                        </span>
                      )}
                      <span className="font-mono">{m.settings.totalOvers} overs</span>
                    </div>
                  </div>
                </div>

                {/* Scores Summary Box */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 bg-slate-900/80 border border-slate-800/80 rounded-xl p-3 font-mono text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-sans font-semibold text-slate-200 truncate">
                      {m.innings1.battingTeamName}
                    </span>
                    <span className="text-white font-bold shrink-0">
                      {m.innings1.totalRuns}/{m.innings1.totalWickets}{' '}
                      <span className="text-slate-400 font-normal">
                        ({m.innings1.displayOvers} ov)
                      </span>
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 sm:border-l sm:border-slate-800 sm:pl-3">
                    <span className="font-sans font-semibold text-slate-200 truncate">
                      {m.innings2 ? m.innings2.battingTeamName : m.innings1.bowlingTeamName}
                    </span>
                    {m.innings2 ? (
                      <span className="text-white font-bold shrink-0">
                        {m.innings2.totalRuns}/{m.innings2.totalWickets}{' '}
                        <span className="text-slate-400 font-normal">
                          ({m.innings2.displayOvers} ov)
                        </span>
                      </span>
                    ) : (
                      <span className="text-slate-500 font-sans italic text-[11px]">
                        Yet to bat
                      </span>
                    )}
                  </div>
                </div>

                {/* Result & Actions */}
                <div className="flex flex-wrap items-center justify-between gap-2.5 pt-0.5">
                  <div className="text-xs min-w-0">
                    {m.result ? (
                      <div className="text-emerald-400 font-semibold flex items-center gap-1.5">
                        <Trophy className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">{m.result.summary}</span>
                      </div>
                    ) : (
                      <span className="text-slate-400 text-[11px]">
                        Innings {m.currentInningsNumber} · {m.innings1.balls.length + (m.innings2?.balls.length || 0)} balls recorded
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onViewScorecard(m)}
                      className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 transition active:scale-95"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>Scorecard</span>
                    </button>

                    {!isCompleted && (
                      <button
                        type="button"
                        onClick={() => onResumeMatch(m)}
                        className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold flex items-center gap-1.5 transition"
                      >
                        <Play className="w-3.5 h-3.5 text-emerald-400 fill-current" />
                        <span>Resume</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => exportMatchJSON(m)}
                      title="Export this match JSON"
                      aria-label={`Export ${m.title}`}
                      className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700/80 transition"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => setMatchToDelete(m)}
                      title={`Delete ${m.title}`}
                      aria-label={`Delete ${m.title}`}
                      className="p-2 rounded-xl bg-slate-800 hover:bg-rose-950/70 text-slate-300 hover:text-rose-300 border border-slate-700/80 hover:border-rose-700/70 transition"
                    >
                      <Trash2 className="w-3.5 h-3.5 text-rose-400" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {matchToDelete && (
        <div className="fixed inset-0 z-[120] bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-6 text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-rose-500/10 text-rose-400 mx-auto flex items-center justify-center border border-rose-500/30">
              <Trash2 className="w-6 h-6 text-rose-500" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Delete Saved Scorecard?</h3>
              <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                Permanently remove <strong className="text-white">&ldquo;{matchToDelete.title}&rdquo;</strong> from this device&apos;s offline storage?
              </p>
            </div>
            <div className="flex items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => setMatchToDelete(null)}
                className="w-1/2 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-300 transition"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeleteMatch(matchToDelete.id);
                  setMatchToDelete(null);
                  showNotice('Saved match deleted.');
                }}
                className="w-1/2 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-xs font-bold text-white transition"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
