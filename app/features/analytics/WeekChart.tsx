import type { AnalyticsState } from './useAnalytics';

interface WeekChartProps {
  analytics: AnalyticsState;
}

export function WeekChart({ analytics }: WeekChartProps) {
  const { clicksLast7dTotal, clickHistory7d, detailedAnalytics } = analytics;
  const maxVal = Math.max(1, ...clickHistory7d.map((d) => d.count));

  return (
    <div className="rounded-2xl bg-slate-900/85 border border-cyan-500/25 p-3 space-y-2.5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold text-white">Activité (7 derniers jours)</span>
        <span className="text-[10px] font-mono text-cyan-300">{clicksLast7dTotal} clics</span>
      </div>

      <div className="flex items-end justify-between gap-1.5 h-24 pt-2">
        {clickHistory7d.map((d) => {
          const hPct = Math.max(8, Math.round((d.count / maxVal) * 100));
          return (
            <div
              key={d.dayKey}
              className="flex-1 flex flex-col items-center justify-end gap-1 h-full"
              title={`${d.label} : ${d.count} clic(s)`}
            >
              <span className="text-[10px] font-mono text-cyan-200/80">{d.count > 0 ? d.count : ''}</span>
              <div className="w-full flex-1 flex items-end">
                <div
                  style={{ height: `${hPct}%` }}
                  className={`w-full rounded-t-md transition-all ${
                    d.count > 0
                      ? 'bg-linear-to-t from-blue-600 to-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.35)]'
                      : 'bg-slate-800/80'
                  }`}
                />
              </div>
              <span className="text-[10px] text-slate-400 font-semibold">{d.label}</span>
            </div>
          );
        })}
      </div>

      {detailedAnalytics?.bestDayLabel && (
        <div className="text-[10px] text-cyan-200/80 pt-1 border-t border-white/10">
          Meilleur jour : <strong className="text-white">{detailedAnalytics.bestDayLabel}</strong>
        </div>
      )}
    </div>
  );
}
