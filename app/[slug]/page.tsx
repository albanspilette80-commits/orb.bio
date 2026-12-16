import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import OrbitBioPage from '../page';
import { CREATORS_DB } from '../orbitData';
import { loadOrbPage } from '../lib/supabase';

export function generateStaticParams() {
  return Object.keys(CREATORS_DB).map((slug) => ({
    slug,
  }));
}

async function CreatorOrbitContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const normalizedSlug = slug.toLowerCase();
  const entry = CREATORS_DB[normalizedSlug];

  if (entry) {
    return (
      <OrbitBioPage
        pageSlug={normalizedSlug}
        initialCreator={entry.creator}
        initialPlanets={entry.planets}
      />
    );
  }

  const remote = await loadOrbPage(normalizedSlug);
  if (!remote) {
    notFound();
  }

  return (
    <OrbitBioPage
      pageSlug={normalizedSlug}
      initialCreator={remote.creator}
      initialPlanets={remote.planets}
    />
  );
}

export default function CreatorOrbitPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-dvh w-full bg-slate-950 flex items-center justify-center text-cyan-300 text-xs font-mono">
          Chargement du système solaire...
        </div>
      }
    >
      <CreatorOrbitContent params={params} />
    </Suspense>
  );
}