import React, { useState } from 'react';
import { Match } from '../types/cricket';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { Wifi, WifiOff, Download, Plus, Archive, Share2, HelpCircle, Trash2, Users } from 'lucide-react';
import { exportMatchJSON } from '../utils/storage';

interface HeaderProps {
  currentMatch: Match | null;
  onNewMatchClick: () => void;
  onArchiveClick: () => void;
  onEditTeamsClick?: () => void;
  onDeleteCurrentMatch?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentMatch,
  onNewMatchClick,
  onArchiveClick,
  onEditTeamsClick,
  onDeleteCurrentMatch,
}) => {
  const isOnline = useOnlineStatus();
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSModal, setShowIOSModal] = useState(false);
  const [copiedNotice, setCopiedNotice] = useState(false);

  const handleShareOrExport = () => {
    if (currentMatch) {
      exportMatchJSON(currentMatch);
      setCopiedNotice(true);
      setTimeout(() => setCopiedNotice(false), 2500);
    }
  };

  return (
    <>
      <header className="sticky top-0 z-30 w-full bg-slate-900/95 backdrop-blur-md border-b border-slate-800">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-2">
          {/* Brand Wordmark (Zone 1) */}
          <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-red-600 flex items-center justify-center shadow-inner shrink-0">
              <img src="/cricket-ball.svg" alt="Cricket Ball" className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-sm sm:text-lg font-bold tracking-tight text-white leading-tight truncate">
                CricketScorer
              </span>
              <div className="flex items-center gap-1 text-[10px] sm:text-[11px] text-slate-400 truncate">
                {isOnline ? (
                  <span className="inline-flex items-center gap-1 text-emerald-400 shrink-0">
                    <Wifi className="w-3 h-3" /> Offline Ready
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-amber-400 shrink-0">
                    <WifiOff className="w-3 h-3" /> Offline Mode
                  </span>
                )}
                <span className="hidden sm:inline">·</span>
                <span className="hidden sm:inline">Auto-saved</span>
              </div>
            </div>
          </div>

          {/* Action buttons (Zone 3) */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Install PWA Button */}
            {isInstallable && !isInstalled && (
              <button
                type="button"
                onClick={install}
                className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 border border-slate-700 transition"
              >
                <Download className="w-3.5 h-3.5 text-emerald-400" />
                Install App
              </button>
            )}

            {isIOS && !isInstalled && (
              <button
                type="button"
                onClick={() => setShowIOSModal(true)}
                className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 border border-slate-700 transition"
              >
                <HelpCircle className="w-3.5 h-3.5 text-blue-400" />
                Install on iOS
              </button>
            )}

            {/* Saved Matches Drawer Button */}
            <button
              type="button"
              onClick={onArchiveClick}
              title="Saved Offline Matches"
              aria-label="Saved Offline Matches"
              className="inline-flex items-center gap-1.5 p-2 sm:px-3 sm:py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 border border-slate-700/80 transition"
            >
              <Archive className="w-3.5 h-3.5 text-slate-300" />
              <span className="hidden sm:inline">Matches</span>
            </button>

            {/* Edit Teams & Players */}
            {currentMatch && onEditTeamsClick && (
              <button
                type="button"
                onClick={onEditTeamsClick}
                title="Edit Team & Player Names or Add Players"
                aria-label="Edit Teams and Players"
                className="inline-flex items-center gap-1.5 p-2 sm:px-3 sm:py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 border border-slate-700/80 transition"
              >
                <Users className="w-3.5 h-3.5 text-emerald-400" />
                <span className="hidden sm:inline">Players</span>
              </button>
            )}

            {/* Export Match (desktop/tablet; also available in Matches drawer on mobile) */}
            {currentMatch && (
              <button
                type="button"
                onClick={handleShareOrExport}
                title="Export Match JSON"
                aria-label="Export Match JSON"
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 border border-slate-700/80 transition"
              >
                <Share2 className="w-3.5 h-3.5 text-slate-300" />
                <span>Export</span>
              </button>
            )}

            {/* Delete Active Match */}
            {currentMatch && onDeleteCurrentMatch && (
              <button
                type="button"
                onClick={onDeleteCurrentMatch}
                title={`Delete ${currentMatch.title}`}
                aria-label={`Delete ${currentMatch.title}`}
                className="inline-flex items-center gap-1.5 p-2 sm:px-3 sm:py-1.5 rounded-lg bg-slate-800 hover:bg-rose-950/60 border border-slate-700/80 hover:border-rose-700/60 text-xs font-medium text-slate-300 hover:text-rose-300 transition"
              >
                <Trash2 className="w-3.5 h-3.5 text-rose-400" />
                <span className="hidden sm:inline">Delete</span>
              </button>
            )}

            {/* New Match Button */}
            <button
              type="button"
              onClick={onNewMatchClick}
              className="inline-flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 active:scale-[0.98] text-xs font-semibold text-white shadow-sm transition"
            >
              <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>New<span className="hidden sm:inline"> Match</span></span>
            </button>
          </div>
        </div>
      </header>

      {/* iOS Installation Guide Modal */}
      {showIOSModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm rounded-2xl bg-slate-900 border border-slate-800 p-6 shadow-2xl text-slate-200">
            <h3 className="text-base font-bold text-white mb-2">Install CricketScorer on iOS</h3>
            <p className="text-xs text-slate-400 mb-4 leading-relaxed">
              Use this app 100% offline at the cricket ground or stadium without needing an internet connection:
            </p>
            <ol className="text-xs text-slate-300 space-y-2 list-decimal list-inside bg-slate-950 p-3 rounded-xl border border-slate-800/80 mb-5">
              <li>Tap the <strong className="text-white">Share</strong> button in Safari's bottom toolbar.</li>
              <li>Scroll down and tap <strong className="text-white">Add to Home Screen</strong>.</li>
              <li>Launch from your home screen for full offline fullscreen scoring!</li>
            </ol>
            <button
              onClick={() => setShowIOSModal(false)}
              className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 font-semibold text-xs text-white transition"
            >
              Got it
            </button>
          </div>
        </div>
      )}

      {/* Export feedback toast */}
      {copiedNotice && (
        <div className="fixed bottom-6 right-6 z-50 bg-emerald-600 text-white px-4 py-2 rounded-xl shadow-lg text-xs font-medium flex items-center gap-2 animate-bounce">
          <span>Match backup downloaded successfully!</span>
        </div>
      )}
    </>
  );
};
