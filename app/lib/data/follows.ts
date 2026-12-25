import { supabase } from './client';

export async function loadFollowedSlugs(userId: string): Promise<string[]> {
  if (!supabase) return [];
  try {
    const { data, error } = await supabase
      .from('orb_follows')
      .select('target_slug')
      .eq('follower_id', userId);
    if (error || !data) return [];
    return data.map((r) => String(r.target_slug).toLowerCase());
  } catch {
    return [];
  }
}

export async function toggleFollowSlug(
  userId: string,
  targetSlug: string,
  shouldFollow: boolean
): Promise<boolean> {
  if (!supabase) return false;
  const slug = targetSlug.toLowerCase();
  try {
    if (shouldFollow) {
      const { error } = await supabase
        .from('orb_follows')
        .upsert({ follower_id: userId, target_slug: slug }, { onConflict: 'follower_id,target_slug' });
      return !error;
    } else {
      const { error } = await supabase
        .from('orb_follows')
        .delete()
        .eq('follower_id', userId)
        .eq('target_slug', slug);
      return !error;
    }
  } catch {
    return false;
  }
}

export async function loadFollowerCount(targetSlug: string): Promise<number> {
  if (!supabase) return 0;
  try {
    const { count, error } = await supabase
      .from('orb_follows')
      .select('follower_id', { count: 'exact', head: true })
      .eq('target_slug', targetSlug.toLowerCase());
    if (error || typeof count !== 'number') return 0;
    return count;
  } catch {
    return 0;
  }
}

export interface OrbFollowerEntry {
  followerId: string;
  slug: string | null;
  handle: string;
  avatarUrl?: string;
  createdAt?: string;
}

export async function loadFollowersOfSlug(targetSlug: string): Promise<OrbFollowerEntry[]> {
  if (!supabase) return [];
  try {
    const { data, error } = await supabase
      .from('orb_follows')
      .select('follower_id, created_at')
      .eq('target_slug', targetSlug.toLowerCase())
      .order('created_at', { ascending: false })
      .limit(100);
    if (error || !data || data.length === 0) return [];

    const followerIds = Array.from(new Set(data.map((r) => String(r.follower_id))));
    const { data: pages } = await supabase
      .from('orb_pages')
      .select('owner_id, slug, creator')
      .in('owner_id', followerIds);

    const byOwner = new Map<string, { slug: string; handle: string; avatarUrl?: string }>();
    for (const row of pages || []) {
      if (!row.owner_id) continue;
      const c = row.creator as { handle?: string; avatarUrl?: string } | null;
      byOwner.set(String(row.owner_id), {
        slug: String(row.slug),
        handle: c?.handle || String(row.slug),
        avatarUrl: c?.avatarUrl || undefined,
      });
    }

    return data.map((r) => {
      const fid = String(r.follower_id);
      const profile = byOwner.get(fid);
      return {
        followerId: fid,
        slug: profile?.slug ?? null,
        handle: profile?.handle ?? 'Explorateur ORB.bio',
        avatarUrl: profile?.avatarUrl,
        createdAt: r.created_at ? String(r.created_at) : undefined,
      };
    });
  } catch {
    return [];
  }
}
