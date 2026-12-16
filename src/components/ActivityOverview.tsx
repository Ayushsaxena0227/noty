import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Flame } from 'lucide-react';
import type { ActivityPoint, HeatmapCell } from '../lib/analytics';

interface ActivityOverviewProps {
  activityData: ActivityPoint[];
  heatmap: HeatmapCell[][];
}

const LEVEL_STYLES: Record<0 | 1 | 2 | 3, string> = {
  0: 'bg-[#111214] border-white/[0.06]',
  1: 'bg-[#7dd3fc]/35 border-[#7dd3fc]/40',
  2: 'bg-[#f472b6]/65 border-[#f472b6]/75',
  3: 'bg-gradient-to-br from-[#f472b6] to-[#7dd3fc] border-white/30',
};

export function ActivityOverview({ activityData, heatmap }: ActivityOverviewProps) {
  return (
    <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Left 7 cols: Simple Notes Activity Bar Chart */}
      <div className="lg:col-span-7 card-surface p-4 sm:p-6 flex flex-col justify-between">
        <div className="mb-4">
          <h2 className="font-sans-ui text-base font-semibold tracking-tight text-white">
            Notes Activity
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">Number of notes saved over time</p>
        </div>

        <div className="h-52 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={activityData} margin={{ top: 8, right: 8, left: -22, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.06)" />
              <XAxis
                dataKey="label"
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#94a3b8', fontSize: 11 }}
                minTickGap={16}
              />
              <YAxis
                allowDecimals={false}
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#64748b', fontSize: 11 }}
              />
              <Tooltip
                cursor={{ fill: 'rgba(255,255,255,0.04)' }}
                contentStyle={{
                  backgroundColor: '#111214',
                  border: '1px solid rgba(255,255,255,0.14)',
                  borderRadius: '12px',
                  fontSize: '12px',
                  color: '#ffffff',
                }}
                labelStyle={{ color: '#94a3b8', fontWeight: 500, marginBottom: '2px' }}
                itemStyle={{ color: '#ffffff', fontWeight: 600 }}
              />
              <Bar dataKey="notesCount" name="Notes" radius={[6, 6, 0, 0]} maxBarSize={32}>
                {activityData.map((entry, idx) => (
                  <Cell
                    key={entry.date}
                    fill={idx % 2 === 0 ? '#7dd3fc' : '#f472b6'}
                    fillOpacity={entry.notesCount === 0 ? 0.15 : 0.9}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Right 5 cols: 16-Week Consistency Heatmap */}
      <div className="lg:col-span-5 card-surface p-4 sm:p-6 flex flex-col justify-between">
        <div className="flex items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="font-sans-ui text-base font-semibold tracking-tight text-white flex items-center gap-2">
              <Flame className="w-4 h-4 text-[#f472b6]" />
              Daily Record
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">Last 16 weeks of pasted notes</p>
          </div>
          <div className="flex items-center gap-1 text-[11px] text-slate-400">
            <span>0</span>
            {([0, 1, 2, 3] as const).map((lvl) => (
              <span key={lvl} className={`w-2.5 h-2.5 rounded-[3px] border ${LEVEL_STYLES[lvl]}`} />
            ))}
            <span>3+</span>
          </div>
        </div>

        <div className="overflow-x-auto pb-1">
          <div className="inline-grid grid-flow-col gap-1.5 min-w-max">
            {heatmap.map((col, wIdx) => (
              <div key={wIdx} className="grid grid-rows-7 gap-1.5">
                {col.map((cell) => (
                  <div
                    key={cell.date}
                    title={`${cell.date}: ${cell.notesCount} note(s)`}
                    className={`w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-[4px] border transition-transform hover:scale-110 ${LEVEL_STYLES[cell.level]}`}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
