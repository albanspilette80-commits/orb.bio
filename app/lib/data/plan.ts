import { supabase } from './client';
import { forgetCachedPage } from './pages';
import type { OrbPlan } from '../types';

export interface CreatorLoginStatus {
  found: boolean;
  plan?: OrbPlan;
  login_count?: number;
  trial_started_at?: string | null;
  trial_ends_at?: string | null;
  trial_offer_shown?: boolean;
  trial_expired_shown?: boolean;
  expired_now?: boolean;
}

export async function trackCreatorLogin(slug: string): Promise<CreatorLoginStatus | null> {
  if (!supabase) return null;
  try {
    const { data, error } = await supabase.rpc('track_creator_login', {
      p_slug: slug,
    });
    if (error || !data || typeof data !== 'object') return null;
    forgetCachedPage(slug);
    return data as CreatorLoginStatus;
  } catch {
    return null;
  }
}

export async function activateProTrial(slug: string): Promise<{
  ok: boolean;
  plan?: OrbPlan;
  trial_ends_at?: string | null;
}> {
  if (!supabase) return { ok: false };
  try {
    const { data, error } = await supabase.rpc('activate_pro_trial', {
      p_slug: slug,
    });
    if (error || !data || typeof data !== 'object') return { ok: false };
    forgetCachedPage(slug);
    const d = data as { ok?: boolean; plan?: OrbPlan; trial_ends_at?: string | null };
    return { ok: Boolean(d.ok), plan: d.plan, trial_ends_at: d.trial_ends_at };
  } catch {
    return { ok: false };
  }
}

export async function dismissProBanner(slug: string, kind: 'offer' | 'expired'): Promise<void> {
  if (!supabase) return;
  try {
    await supabase.rpc('dismiss_pro_banner', {
      p_slug: slug,
      p_kind: kind,
    });
    forgetCachedPage(slug);
  } catch {
    // Ignore
  }
}

export async function downgradeMyOrbPlan(slug: string): Promise<{ ok: boolean; error?: string }> {
  if (!supabase) return { ok: false, error: 'Supabase non configuré' };
  try {
    const { data, error } = await supabase.rpc('downgrade_my_orb_plan', { p_slug: slug });
    if (error || !data || typeof data !== 'object') {
      return { ok: false, error: error?.message || 'Erreur changement de plan' };
    }
    forgetCachedPage(slug);
    const res = data as { ok?: boolean; error?: string };
    return { ok: Boolean(res.ok), error: res.error };
  } catch {
    return { ok: false, error: 'Erreur réseau' };
  }
}
