import { notFound } from 'next/navigation';
import OrbitBioPage from '../page';
import { CREATORS_DB } from '../orbitData';
import { loadOrbPage } from '../lib/supabase';

export const dynamicParams = true;

export function generateStaticParams() {
  return Object.keys(CREATORS_DB).map((slug) => ({
    slug,
  }));
}

export default async function CreatorOrbitPage({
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