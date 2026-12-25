import type { AnalyticsState } from './useAnalytics';

interface InsightProps {
  analytics: AnalyticsState;
}

export function Insight({ analytics }: InsightProps) {
  const { sortedAnalyticsPlanets, handleExportStatsCsv } = analytics;

  const topPlanet = sortedAnalyticsPlanets[0];
  return (
    <div className="rounded-2xl bg-cyan-500/10 border border-cyan-400/30 p-3 space-y-2">
      <div className="text-xs font-bold text-cyan-200">Insight ORB</div>
      <p className="text-[11px] text-slate-200 leading-relaxed">
        {topPlanet && topPlanet.clicks > 0
          ? `Ta planète la plus cliquée est « ${topPlanet.label} » (${topPlanet.clicks} clics). Active le Signal Pulsar sur ta priorité du moment pour booster son CTR.`
          : 'Partage ton lien orb.bio dans ta bio Instagram/TikTok pour commencer à enregistrer tes premiers clics et courbes sur 7 jours.'}
      </p>
      <button
        type="button"
        onClick={handleExportStatsCsv}
        className="w-full py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-cyan-400/40 text-cyan-200 text-xs font-bold cursor-pointer transition"
      >
        Exporter le rapport (.CSV)
      </button>
    </div>
  );
}
