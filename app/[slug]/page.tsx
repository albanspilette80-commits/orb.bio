import { Suspense } from 'react';
import type { Metadata } from 'next';
import { cacheLife } from 'next/cache';
import { notFound } from 'next/navigation';
import { OrbPage } from '../features/OrbPage';
import { loadOrbPage } from '../lib/data/pages';

export function generateStaticParams() {
  return [{ slug: 'home' }];
}

async function getCachedRemoteOrbPage(normalizedSlug: string) {
  'use cache';
  cacheLife({ stale: 60, revalidate: 60, expire: 300 });
  return loadOrbPage(normalizedSlug).catch(() => null);
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const normalizedSlug = slug.toLowerCase();
  const creator = (await getCachedRemoteOrbPage(normalizedSlug))?.creator;

  if (!creator) {
    return { title: 'ORB — Univers créatif en orbite' };
  }

  const title = `${creator.handle} — ORB`;
  const description = creator.bio || `Découvre le système solaire interactif de ${creator.handle} sur ORB.`;
  const avatar =
    creator.avatarUrl && /^https?:\/\//i.test(creator.avatarUrl.split(/\r?\n/)[0] || '')
      ? creator.avatarUrl.split(/\r?\n/)[0].trim()
      : undefined;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: 'profile',
      ...(avatar ? { images: [{ url: avatar }] } : {}),
    },
    twitter: {
      card: avatar ? 'summary_large_image' : 'summary',
      title,
      description,
      ...(avatar ? { images: [avatar] } : {}),
    },
  };
}

async function CreatorOrbitContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const normalizedSlug = slug.toLowerCase();
  // Lecture directe pour refléter immédiatement les dernières modifications sans flash d'ancienne version
  const remote =
    (await loadOrbPage(normalizedSlug).catch(() => null)) ?? (await getCachedRemoteOrbPage(normalizedSlug));
  if (!remote) {
    notFound();
  }

  return (
    <OrbPage
      pageSlug={normalizedSlug}
      initialCreator={remote.creator}
      initialPlanets={remote.planets}
      initialPage={remote}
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
