import { postAsCreator } from './api';
import { supabase } from './client';

export async function deleteMyOrbAccount(): Promise<{ ok: boolean; error?: string }> {
  if (!supabase) return { ok: false, error: 'Supabase non configuré' };
  // Un abonnement encore actif continuerait d'être débité après la suppression
  const { error: billingError } = await postAsCreator('/api/stripe/cancel');
  if (billingError) return { ok: false, error: billingError };
  try {
    const { data, error } = await supabase.rpc('delete_my_orb_account');
    if (error) {
      return { ok: false, error: error.message || 'Erreur suppression' };
    }
    if (data && typeof data === 'object' && 'ok' in data && (data as { ok?: boolean }).ok === false) {
      return { ok: false, error: (data as { error?: string }).error || 'Erreur suppression' };
    }
    return { ok: true };
  } catch {
    return { ok: false, error: 'Erreur réseau' };
  }
}
