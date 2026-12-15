import { notFound } from 'next/navigation';
import OrbitBioPage from '../page';
import { CREATORS_DB } from '../orbitData';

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
  const entry = CREATORS_DB[slug.toLowerCase()];

  if (!entry) {
    notFound();
  }

  return (
    <OrbitBioPage
      pageSlug={slug.toLowerCase()}
      initialCreator={entry.creator}
      initialPlanets={entry.planets}
    />
  );
}