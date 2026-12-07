import React, { useState } from 'react';
import { ExtraType } from '../types/cricket';
import { RotateCcw, AlertOctagon, Undo2, ArrowLeftRight, Trash2 } from 'lucide-react';

interface ScoringPadProps {
  onScoreRuns: (runs: number) => void;
  onExtraBall: (extraType: ExtraType, batsmanRuns: number, extraRuns: number) => void;
  onWicketClick: () => void;
  onUndoClick: () => void;
  onSwapStrikeClick: () => void;
  onEndInningsClick: () => void;
  canUndo: boolean;
  disabled?: boolean;
}

export const ScoringPad: React.FC<ScoringPadProps> = ({
  onScoreRuns,
  onExtraBall,
  onWicketClick,
  onUndoClick,
  onSwapStrikeClick,
  onEndInningsClick,
  canUndo,
  disabled = false,
}) => {
  const [activeExtraModal, setActiveExtraModal] = useState<ExtraType | null>(null);

  // Extras custom run selector states
  const handleExtraSubmit = (batsmanRuns: number, extraRuns: number) => {
    if (!activeExtraModal) return;
    onExtraBall(activeExtraModal, batsmanRuns, extraRuns);
    setActiveExtraModal(null);
  };

  return (
    <div className="w-full bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xl space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
          Ball Scoring Keypad
        </span>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            disabled={!canUndo}
            onClick={onUndoClick}
            className={`px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition border ${
              canUndo
                ? 'bg-slate-800 hover:bg-rose-950/40 text-slate-200 hover:text-rose-300 border-slate-700 hover:border-rose-700/60 active:scale-95'
                : 'bg-slate-950 text-slate-600 border-slate-900 cursor-not-allowed opacity-50'
            }`}
            title="Undo and delete last recorded ball"
            aria-label="Undo last ball"
          >
            <Undo2 className="w-3.5 h-3.5 text-rose-400" />
            <span>Undo<span className="hidden sm:inline"> / Delete Ball</span></span>
          </button>
          <button
            type="button"
            disabled={disabled}
            onClick={onSwapStrikeClick}
            className="px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 flex items-center gap-1.5 transition active:scale-95"
            title="Swap batsman strike"
          >
            <ArrowLeftRight className="w-3.5 h-3.5 text-emerald-400" />
            <span className="hidden sm:inline">Swap Strike</span>
          </button>
        </div>
      </div>

      {/* Primary Runs Grid */}
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 sm:gap-2.5">
        {/* Dot ball */}
        <button
          type="button"
          disabled={disabled}
          onClick={() => onScoreRuns(0)}
          className="h-14 sm:h-16 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 active:scale-95 text-slate-200 font-bold text-lg transition flex flex-col items-center justify-center shadow-inner"
        >
          <span className="text-xl sm:text-2xl font-black font-mono">0</span>
          <span className="text-[10px] text-slate-400 uppercase font-medium">Dot</span>
        </button>

        {/* 1 Run */}
        <button
          type="button"
          disabled={disabled}
          onClick={() => onScoreRuns(1)}
          className="h-14 sm:h-16 rounded-xl bg-slate-800/90 hover:bg-slate-700 border border-slate-700 active:scale-95 text-white font-bold text-lg transition flex flex-col items-center justify-center shadow-md"
        >
          <span className="text-xl sm:text-2xl font-black font-mono">1</span>
          <span className="text-[10px] text-slate-300 font-medium">Single</span>
        </button>

        {/* 2 Runs */}
        <button
          type="button"
          disabled={disabled}
          onClick={() => onScoreRuns(2)}
          className="h-14 sm:h-16 rounded-xl bg-slate-800/90 hover:bg-slate-700 border border-slate-700 active:scale-95 text-white font-bold text-lg transition flex flex-col items-center justify-center shadow-md"
        >
          <span className="text-xl sm:text-2xl font-black font-mono">2</span>
          <span className="text-[10px] text-slate-300 font-medium">Two</span>
        </button>

        {/* 3 Runs */}
        <button
          type="button"
          disabled={disabled}
          onClick={() => onScoreRuns(3)}
          className="h-14 sm:h-16 rounded-xl bg-slate-800/90 hover:bg-slate-700 border border-slate-700 active:scale-95 text-white font-bold text-lg transition flex flex-col items-center justify-center shadow-md"
        >
          <span className="text-xl sm:text-2xl font-black font-mono">3</span>
          <span className="text-[10px] text-slate-300 font-medium">Three</span>
        </button>

        {/* 4 Boundary */}
        <button
          type="button"
          disabled={disabled}
          onClick={() => onScoreRuns(4)}
          className="h-14 sm:h-16 rounded-xl bg-emerald-600 hover:bg-emerald-500 border border-emerald-500 active:scale-95 text-white font-black text-lg transition flex flex-col items-center justify-center shadow-lg shadow-emerald-950/40"
        >
          <span className="text-xl sm:text-2xl font-black font-mono">4</span>
          <span className="text-[10px] text-emerald-100 uppercase tracking-wide font-bold">FOUR</span>
        </button>

        {/* 6 Maximum */}
        <button
          type="button"
          disabled={disabled}
          onClick={() => onScoreRuns(6)}
          className="h-14 sm:h-16 rounded-xl bg-purple-600 hover:bg-purple-500 border border-purple-500 active:scale-95 text-white font-black text-lg transition flex flex-col items-center justify-center shadow-lg shadow-purple-950/40"
        >
          <span className="text-xl sm:text-2xl font-black font-mono">6</span>
          <span className="text-[10px] text-purple-100 uppercase tracking-wide font-bold">SIX</span>
        </button>
      </div>

      {/* Extras & Wicket Action Row */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 sm:gap-2.5 pt-1">
        {/* Wide ball */}
        <button
          type="button"
          disabled={disabled}
          onClick={() => setActiveExtraModal('wide')}
          className="h-12 rounded-xl bg-amber-950/40 hover:bg-amber-900/50 border border-amber-800/70 text-amber-300 font-bold text-xs uppercase tracking-wider transition active:scale-95 flex items-center justify-center gap-1.5"
        >
          <span>Wide (WD)</span>
        </button>

        {/* No ball */}
        <button
          type="button"
          disabled={disabled}
          onClick={() => setActiveExtraModal('no_ball')}
          className="h-12 rounded-xl bg-amber-950/40 hover:bg-amber-900/50 border border-amber-800/70 text-amber-300 font-bold text-xs uppercase tracking-wider transition active:scale-95 flex items-center justify-center gap-1.5"
        >
          <span>No Ball (NB)</span>
        </button>

        {/* Bye */}
        <button
          type="button"
          disabled={disabled}
          onClick={() => setActiveExtraModal('bye')}
          className="h-12 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-300 font-bold text-xs uppercase tracking-wider transition active:scale-95 flex items-center justify-center gap-1.5"
        >
          <span>Byes (B)</span>
        </button>

        {/* Leg Bye */}
        <button
          type="button"
          disabled={disabled}
          onClick={() => setActiveExtraModal('leg_bye')}
          className="h-12 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-300 font-bold text-xs uppercase tracking-wider transition active:scale-95 flex items-center justify-center gap-1.5"
        >
          <span>Leg Byes (LB)</span>
        </button>

        {/* WICKET BUTTON (Prominent) */}
        <button
          type="button"
          disabled={disabled}
          onClick={onWicketClick}
          className="col-span-2 sm:col-span-1 h-12 rounded-xl bg-rose-600 hover:bg-rose-500 border border-rose-500 text-white font-black text-xs uppercase tracking-wider transition active:scale-95 flex items-center justify-center gap-1.5 shadow-lg shadow-rose-950/50"
        >
          <AlertOctagon className="w-4 h-4 stroke-[2.5]" />
          <span>OUT / WICKET</span>
        </button>
      </div>

      {/* Innings declaration or manual close */}
      <div className="pt-1 flex justify-end">
        <button
          type="button"
          disabled={disabled}
          onClick={onEndInningsClick}
          className="text-[11px] text-slate-500 hover:text-slate-300 transition underline disabled:opacity-40 disabled:cursor-not-allowed"
        >
          Declare / Conclude Innings Early
        </button>
      </div>

      {/* Extras Modal Dropdown / Dialog */}
      {activeExtraModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-2xl text-slate-100">
            <h3 className="text-base font-bold text-amber-400 capitalize mb-1">
              {activeExtraModal.replace('_', ' ')} Delivery
            </h3>
            <p className="text-xs text-slate-400 mb-4">
              {activeExtraModal === 'wide'
                ? 'Select runs on this wide. Strike only changes if batters run odd runs (1 or 3):'
                : 'Select additional runs scored on this delivery:'}
            </p>

            <div className="grid grid-cols-3 gap-2 mb-4">
              {activeExtraModal === 'wide' ? (
                <>
                  <button
                    type="button"
                    onClick={() => handleExtraSubmit(0, 1)}
                    className="p-3 rounded-xl bg-slate-950 border border-slate-800 hover:border-amber-500 font-bold text-sm text-center flex flex-col items-center"
                  >
                    <span>1 Wd</span>
                    <span className="text-[10px] text-slate-400 font-normal">No run</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleExtraSubmit(0, 2)}
                    className="p-3 rounded-xl bg-slate-950 border border-slate-800 hover:border-amber-500 font-bold text-sm text-center flex flex-col items-center"
                  >
                    <span>Wd + 1</span>
                    <span className="text-[10px] text-amber-400/90 font-normal">2 runs · Swap</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleExtraSubmit(0, 3)}
                    className="p-3 rounded-xl bg-slate-950 border border-slate-800 hover:border-amber-500 font-bold text-sm text-center flex flex-col items-center"
                  >
                    <span>Wd + 2</span>
                    <span className="text-[10px] text-slate-400 font-normal">3 runs</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleExtraSubmit(0, 4)}
                    className="p-3 rounded-xl bg-slate-950 border border-slate-800 hover:border-amber-500 font-bold text-sm text-center flex flex-col items-center"
                  >
                    <span>Wd + 3</span>
                    <span className="text-[10px] text-amber-400/90 font-normal">4 runs · Swap</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleExtraSubmit(0, 5)}
                    className="p-3 rounded-xl bg-slate-950 border border-slate-800 hover:border-amber-500 font-bold text-sm text-center text-emerald-400 flex flex-col items-center"
                  >
                    <span>Wd + 4</span>
                    <span className="text-[10px] text-emerald-400/80 font-normal">5 runs</span>
                  </button>
                </>
              ) : activeExtraModal === 'no_ball' ? (
                <>
                  <button
                    type="button"
                    onClick={() => handleExtraSubmit(0, 1)}
                    className="p-3 rounded-xl bg-slate-950 border border-slate-800 hover:border-amber-500 font-bold text-sm text-center"
                  >
                    1 Nb (0 off bat)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleExtraSubmit(1, 1)}
                    className="p-3 rounded-xl bg-slate-950 border border-slate-800 hover:border-amber-500 font-bold text-sm text-center"
                  >
                    Nb + 1 run
                  </button>
                  <button
                    type="button"
                    onClick={() => handleExtraSubmit(2, 1)}
                    className="p-3 rounded-xl bg-slate-950 border border-slate-800 hover:border-amber-500 font-bold text-sm text-center"
                  >
                    Nb + 2 runs
                  </button>
                  <button
                    type="button"
                    onClick={() => handleExtraSubmit(3, 1)}
                    className="p-3 rounded-xl bg-slate-950 border border-slate-800 hover:border-amber-500 font-bold text-sm text-center"
                  >
                    Nb + 3 runs
                  </button>
                  <button
                    type="button"
                    onClick={() => handleExtraSubmit(4, 1)}
                    className="p-3 rounded-xl bg-slate-950 border border-slate-800 hover:border-amber-500 font-bold text-sm text-center text-emerald-400"
                  >
                    Nb + 4 (Four)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleExtraSubmit(6, 1)}
                    className="p-3 rounded-xl bg-slate-950 border border-slate-800 hover:border-amber-500 font-bold text-sm text-center text-purple-400"
                  >
                    Nb + 6 (Six)
                  </button>
                </>
              ) : (
                /* Byes / Leg Byes */
                [1, 2, 3, 4].map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => handleExtraSubmit(0, r)}
                    className="p-3 rounded-xl bg-slate-950 border border-slate-800 hover:border-emerald-500 font-bold text-sm text-center"
                  >
                    {r} {activeExtraModal === 'bye' ? 'Bye' : 'Leg Bye'}
                  </button>
                ))
              )}
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setActiveExtraModal(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
