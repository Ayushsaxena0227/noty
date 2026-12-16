import { ChevronLeft, ChevronRight, Cloud, CloudOff, Plus } from 'lucide-react';
import type { SyncStatus, Timeframe } from '../types';

interface NavbarProps {
  timeframe: Timeframe;
  onTimeframeChange: (tf: Timeframe) => void;
  periodLabel: string;
  onPrevPeriod: () => void;
  onNextPeriod: () => void;
  onToday: () => void;
  syncStatus: SyncStatus;
  userEmail: string | null;
  onOpenSyncModal: () => void;
  onOpenNewNote: () => void;
}

const TIMEFRAMES: { id: Timeframe; label: string }[] = [
  { id: 'day', label: 'Day' },
  { id: 'week', label: 'Week' },
  { id: 'month', label: 'Month' },
  { id: 'year', label: 'Year' },
];

export function Navbar({
  timeframe,
  onTimeframeChange,
  periodLabel,
  onPrevPeriod,
  onNextPeriod,
  onToday,
  syncStatus,
  userEmail,
  onOpenSyncModal,
  onOpenNewNote,
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-white/[0.07] bg-[#111214]/85 backdrop-blur-md">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3">
        {/* Brand */}
        <div className="flex items-baseline">
          <span className="font-sans-ui text-xl sm:text-2xl font-semibold tracking-tight text-white">
            noty
          </span>
          <span className="text-xs text-[#f472b6] ml-0.5 font-semibold">™</span>
        </div>

        {/* Segmented Timeframe Switcher */}
        <div className="inline-flex p-1 rounded-2xl bg-[#17181c] border border-white/[0.08]">
          {TIMEFRAMES.map((tf) => {
            const active = timeframe === tf.id;
            return (
              <button
                key={tf.id}
                type="button"
                onClick={() => onTimeframeChange(tf.id)}
                className={
                  active
                    ? 'px-3.5 sm:px-4 py-1.5 rounded-xl text-xs font-semibold bg-gradient-to-r from-[#f472b6] to-[#7dd3fc] text-[#111214] cursor-pointer transition-all'
                    : 'px-3.5 sm:px-4 py-1.5 rounded-xl text-xs font-semibold text-slate-400 hover:text-white cursor-pointer transition-colors'
                }
              >
                {tf.label}
              </button>
            );
          })}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <div className="hidden md:flex items-center gap-1 rounded-xl bg-[#17181c] border border-white/[0.08] px-1.5 py-1">
            <button
              type="button"
              onClick={onPrevPeriod}
              className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer"
              aria-label="Previous period"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={onToday}
              className="px-2 py-0.5 text-xs font-medium text-slate-200 hover:text-[#7dd3fc] transition-colors cursor-pointer whitespace-nowrap"
              title="Jump to Today"
            >
              {periodLabel}
            </button>
            <button
              type="button"
              onClick={onNextPeriod}
              className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer"
              aria-label="Next period"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={onOpenSyncModal}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#17181c] hover:bg-white/[0.07] border border-white/[0.08] px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors cursor-pointer"
          >
            {syncStatus === 'synced' || userEmail ? (
              <>
                <Cloud className="w-3.5 h-3.5 text-[#7dd3fc]" />
                <span className="hidden sm:inline">Account</span>
              </>
            ) : (
              <>
                <CloudOff className="w-3.5 h-3.5 text-[#f472b6]" />
                <span className="hidden sm:inline">
                  {syncStatus === 'connecting' ? 'Loading…' : 'Login'}
                </span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenNewNote}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#f472b6] to-[#7dd3fc] text-[#111214] font-semibold text-xs sm:text-sm px-3.5 sm:px-4 py-2 transition-opacity hover:opacity-90 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Paste Note</span>
          </button>
        </div>
      </div>

      {/* Mobile Period Bar */}
      <div className="md:hidden border-t border-white/[0.05] px-4 py-2 flex items-center justify-between text-xs text-slate-300">
        <button
          type="button"
          onClick={onPrevPeriod}
          className="p-1 rounded-lg text-slate-400 hover:text-white cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <button type="button" onClick={onToday} className="font-medium hover:text-[#7dd3fc] cursor-pointer">
          {periodLabel}
        </button>
        <button
          type="button"
          onClick={onNextPeriod}
          className="p-1 rounded-lg text-slate-400 hover:text-white cursor-pointer"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
}
