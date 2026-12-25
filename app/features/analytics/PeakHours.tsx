import type { AnalyticsState } from './useAnalytics';

interface PeakHoursProps {
  analytics: AnalyticsState;
}

export function PeakHours({ analytics }: PeakHoursProps) {
  const { detailedAnalytics } = analytics;
  if (!detailedAnalytics) return null;
  const maxSlot = Math.max(1, ...detailedAnalytics.timeSlots.map((s) => s.count));

  return (
    <div className="rounded-2xl bg-slate-900/85 border border-purple-500/25 p-3 space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold text-white">Heures de pointe (7j)</span>
        <span className="text-[10px] text-purple-300">Quand poster</span>
      </div>
      {detailedAnalytics.timeSlots.map((slot) => {
        const wPct = Math.round((slot.count / maxSlot) * 100);
        return (
          <div key={slot.id} className="space-y-0.5">
            <div className="flex justify-between text-[11px]">
              <span className="text-slate-300">{slot.label}</span>
              <span className="font-mono text-purple-200">{slot.count}</span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-slate-950 overflow-hidden">
              <div
                style={{ width: `${wPct}%` }}
                className="h-full rounded-full bg-linear-to-r from-purple-500 to-cyan-400"
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
