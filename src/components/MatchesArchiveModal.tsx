import React, { useRef, useState } from 'react';
import { Match } from '../types/cricket';
import { X, Play, Trash2, Download, Upload, Plus, Calendar, Trophy, AlertTriangle, CheckCircle2, FileText } from 'lucide-react';
import { exportMatchJSON, importMatchJSON, createNewQuickMatch } from '../utils/storage';

interface MatchesArchiveModalProps {
  isOpen: boolean;
  onClose: () => void;
  matches: Match[];
  activeMatchId: string | null;
  onSelectMatch: (match: Match) => void;
  onViewScorecard?: (match: Match) => void;
  onDeleteMatch: (id: string) => void;
  onNewMatchClick: () => void;
  onImportSuccess: (importedMatch: Match) => void;
  onClearAllMatches?: () => void;
}

export const MatchesArchiveModal: React.FC<MatchesArchiveModalProps> = ({
  isOpen,
  onClose,
  matches,
  activeMatchId,
  onSelectMatch,
  onViewScorecard,
  onDeleteMatch,
  onNewMatchClick,
  onImportSuccess,
  onClearAllMatches,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [matchToDelete, setMatchToDelete] = useState<Match | null>(null);
  const [showClearAllConfirm, setShowClearAllConfirm] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setErrorMessage(null);
      const imported = await importMatchJSON(file);
      onImportSuccess(imported);
      setSuccessMessage(`Imported "${imported.title}" successfully.`);
      setTimeout(() => setSuccessMessage(null), 3500);
    } catch {
      setErrorMessage('Failed to import match. Please ensure it is a valid CricketScorer JSON file.');
      setTimeout(() => setErrorMessage(null), 4000);
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleLoadDemo = () => {
    const demo = createNewQuickMatch();
    onSelectMatch(demo);
  };

  const handleConfirmDelete = () => {
    if (!matchToDelete) return;
    const deletedTitle = matchToDelete.title;
    onDeleteMatch(matchToDelete.id);
    setMatchToDelete(null);
    setSuccessMessage(`Deleted "${deletedTitle}" from offline storage.`);
    setTimeout(() => setSuccessMessage(null), 3000);
  };

  const handleConfirmClearAll = () => {
    if (onClearAllMatches) {
      onClearAllMatches();
    } else {
      matches.forEach((m) => onDeleteMatch(m.id));
    }
    setShowClearAllConfirm(false);
    setSuccessMessage('All saved matches removed from offline storage.');
    setTimeout(() => setSuccessMessage(null), 3000);
  };

  return (
    <>
      {/* Primary Modal Container */}
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto">
        <div className="relative w-full max-w-xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-5 sm:p-6 text-slate-100 max-h-[90vh] flex flex-col">
          {/* Header */}
          <div className="flex items-center justify-between pb-3 border-b border-slate-800 shrink-0">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-white tracking-tight">
                Saved Offline Matches
              </h2>
              <p className="text-xs text-slate-400">
                Matches stored safely in your device’s offline storage ({matches.length})
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition"
              aria-label="Close matches modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {successMessage && (
            <div className="mt-3 p-3 rounded-xl bg-emerald-950/70 border border-emerald-800 text-emerald-200 text-xs flex items-center gap-2 shrink-0 animate-in fade-in">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
              <span>{successMessage}</span>
            </div>
          )}

          {errorMessage && (
            <div className="mt-3 p-3 rounded-xl bg-rose-950/70 border border-rose-800 text-rose-200 text-xs flex items-center gap-2 shrink-0">
              <AlertTriangle className="w-4 h-4 shrink-0 text-rose-400" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Action bar: Import JSON / Create / Quick Demo */}
          <div className="flex flex-wrap items-center justify-between gap-2 py-3 shrink-0">
            <div className="flex items-center gap-2">
              <button
                onClick={() => fileInputRef.current?.click()}
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 border border-slate-700 flex items-center gap-1.5 transition"
              >
                <Upload className="w-3.5 h-3.5 text-blue-400" />
                <span>Import JSON</span>
              </button>
              <input
                type="file"
                ref={fileInputRef}
                accept=".json"
                onChange={handleFileUpload}
                className="hidden"
              />

              <button
                onClick={handleLoadDemo}
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 border border-slate-700 transition"
              >
                Demo Match
              </button>
            </div>

            <div className="flex items-center gap-2">
              {matches.length > 1 && (
                <button
                  onClick={() => setShowClearAllConfirm(true)}
                  className="px-2.5 py-1.5 rounded-xl bg-slate-900 hover:bg-rose-950/60 text-slate-400 hover:text-rose-300 text-xs font-medium border border-slate-800 hover:border-rose-800/60 transition"
                  title="Delete all matches"
                >
                  Clear All
                </button>
              )}

              <button
                onClick={() => {
                  onClose();
                  onNewMatchClick();
                }}
                className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white flex items-center gap-1.5 transition shadow-sm"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Create New</span>
              </button>
            </div>
          </div>

          {/* Matches list */}
          <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
            {matches.length === 0 ? (
              <div className="p-12 text-center space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-slate-800/80 text-slate-400 mx-auto flex items-center justify-center border border-slate-700">
                  <Trophy className="w-6 h-6" />
                </div>
                <p className="text-slate-300 font-medium text-sm">No saved matches in offline storage</p>
                <p className="text-xs text-slate-500 max-w-xs mx-auto">
                  Click "+ Create New" above or "Demo Match" to start scoring offline.
                </p>
                <button
                  onClick={() => {
                    onClose();
                    onNewMatchClick();
                  }}
                  className="mt-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition shadow-md"
                >
                  + Create New Match
                </button>
              </div>
            ) : (
              matches.map((m) => {
                const isActive = m.id === activeMatchId;
                const isCompleted = m.status === 'completed';

                return (
                  <div
                    key={m.id}
                    className={`p-3.5 rounded-xl border transition flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                      isActive
                        ? 'bg-slate-950 border-emerald-500/80 shadow-md ring-1 ring-emerald-500/30'
                        : 'bg-slate-950/70 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-white text-xs sm:text-sm truncate">
                          {m.title}
                        </span>
                        {isActive && (
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/40">
                            Active
                          </span>
                        )}
                        {isCompleted && (
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-slate-800 text-slate-300">
                            Finished
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11px] text-slate-400 mt-1 font-mono">
                        <span>{m.settings.totalOvers} ov</span>
                        <span>·</span>
                        <span className="text-slate-200 font-bold">
                          {m.innings1.battingTeamName}: {m.innings1.totalRuns}/{m.innings1.totalWickets} ({m.innings1.displayOvers})
                        </span>
                        {m.innings2 && (
                          <>
                            <span>·</span>
                            <span className="text-slate-200 font-bold">
                              {m.innings2.battingTeamName}: {m.innings2.totalRuns}/{m.innings2.totalWickets} ({m.innings2.displayOvers})
                            </span>
                          </>
                        )}
                      </div>

                      {m.result ? (
                        <div className="text-[11px] text-emerald-400 font-medium mt-0.5 truncate flex items-center gap-1">
                          <Trophy className="w-3 h-3 shrink-0" />
                          {m.result.summary}
                        </div>
                      ) : (
                        <div className="text-[11px] text-slate-500 mt-0.5 flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {m.venue} · {m.date}
                        </div>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex flex-wrap items-center gap-2 shrink-0 self-end sm:self-center">
                      <button
                        type="button"
                        onClick={() => exportMatchJSON(m)}
                        title="Download JSON backup"
                        aria-label="Download JSON backup"
                        className="min-h-[36px] p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition"
                      >
                        <Download className="w-4 h-4" />
                      </button>

                      {/* Explicit, responsive Delete Match Button */}
                      <button
                        type="button"
                        onClick={() => setMatchToDelete(m)}
                        title={`Delete ${m.title}`}
                        aria-label={`Delete match ${m.title}`}
                        className="min-h-[36px] px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-rose-950/70 border border-slate-700/80 hover:border-rose-700/70 text-slate-300 hover:text-rose-300 transition active:scale-95 flex items-center gap-1.5 text-xs font-semibold"
                      >
                        <Trash2 className="w-3.5 h-3.5 text-rose-400" />
                        <span>Delete</span>
                      </button>

                      {onViewScorecard && (
                        <button
                          type="button"
                          onClick={() => {
                            onViewScorecard(m);
                            onClose();
                          }}
                          className="min-h-[36px] px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-emerald-300 text-xs font-semibold flex items-center gap-1.5 transition"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          <span>Scorecard</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => {
                          onSelectMatch(m);
                          onClose();
                        }}
                        className="min-h-[36px] px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center gap-1.5 transition shadow-sm"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        <span>{isActive ? 'Continue' : 'Open'}</span>
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Global Centered Confirmation Dialog for Deleting a Match */}
      {matchToDelete && (
        <div className="fixed inset-0 z-[120] bg-black/85 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="w-full max-w-sm bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-6 text-center space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-rose-500/10 text-rose-400 mx-auto flex items-center justify-center border border-rose-500/30 shadow-lg">
              <Trash2 className="w-7 h-7 text-rose-500" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white tracking-tight">Delete Match?</h3>
              <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                Are you sure you want to permanently delete <strong className="text-white">"{matchToDelete.title}"</strong>?
                All ball-by-ball deliveries, wickets, and player scores will be removed from your offline storage.
              </p>
            </div>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setMatchToDelete(null)}
                className="w-1/2 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-300 transition"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="w-1/2 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-xs font-bold text-white shadow-lg shadow-rose-950/50 transition active:scale-95"
              >
                Yes, Delete Match
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Global Confirmation Dialog for Clearing All Matches */}
      {showClearAllConfirm && (
        <div className="fixed inset-0 z-[120] bg-black/85 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="w-full max-w-sm bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-6 text-center space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-rose-500/10 text-rose-400 mx-auto flex items-center justify-center border border-rose-500/30 shadow-lg">
              <Trash2 className="w-7 h-7 text-rose-500" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white tracking-tight">Clear All Matches?</h3>
              <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                This will delete all <strong className="text-white">{matches.length} matches</strong> from offline storage.
              </p>
            </div>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowClearAllConfirm(false)}
                className="w-1/2 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-300 transition"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmClearAll}
                className="w-1/2 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-xs font-bold text-white shadow-lg shadow-rose-950/50 transition active:scale-95"
              >
                Yes, Delete All
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
