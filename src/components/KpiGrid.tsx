interface KpiGridProps {
  filteredCount: number;
  totalCount: number;
  currentStreak: number;
  activeDays: number;
  periodLabel: string;
}

export function KpiGrid({
  filteredCount,
  totalCount,
  currentStreak,
  activeDays,
  periodLabel,
}: KpiGridProps) {
  return (
    <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <div className="card-surface p-5 flex flex-col justify-between">
        <div>
          <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">
            Notes in Period
          </p>
          <p className="font-sans-ui tabular-nums text-2xl sm:text-3xl font-semibold tracking-tight text-white mt-2">
            {filteredCount}
          </p>
        </div>
        <p className="text-xs text-slate-400 mt-2">{periodLabel}</p>
      </div>

      <div className="card-surface p-5 flex flex-col justify-between">
        <div>
          <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">
            Active Streak
          </p>
          <p className="font-sans-ui tabular-nums text-2xl sm:text-3xl font-semibold tracking-tight text-[#7dd3fc] mt-2">
            {currentStreak}{' '}
            <span className="text-sm font-medium text-slate-400">
              {currentStreak === 1 ? 'day' : 'days'}
            </span>
          </p>
        </div>
        <p className="text-xs text-slate-400 mt-2 tabular-nums">{activeDays} total days logged</p>
      </div>

      <div className="card-surface p-5 flex flex-col justify-between">
        <div>
          <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">
            Total Saved Notes
          </p>
          <p className="font-sans-ui tabular-nums text-2xl sm:text-3xl font-semibold tracking-tight text-white mt-2">
            {totalCount}
          </p>
        </div>
        <p className="text-xs text-slate-400 mt-2">All-time personal archive</p>
      </div>
    </section>
  );
}
