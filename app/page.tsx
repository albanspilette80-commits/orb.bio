import { Suspense } from 'react';
import { OrbPage } from './features/OrbPage';
import { loadOrbPage } from './lib/data/pages';
import { CREATOR, INITIAL_PLANETS } from './lib/defaults';

async function HomeOrbitContent() {
  const remote = await loadOrbPage('home').catch(() => null);
  return (
    <OrbPage
      pageSlug="home"
      initialCreator={remote?.creator ?? CREATOR}
      initialPlanets={remote?.planets ?? INITIAL_PLANETS}
      initialPage={remote ?? undefined}
    />
  );
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-dvh w-full bg-slate-950 flex items-center justify-center text-cyan-300 text-xs font-mono">
          Chargement du système solaire...
        </div>
      }
    >
      <HomeOrbitContent />
    </Suspense>
  );
}
