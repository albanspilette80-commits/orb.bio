import { supabase } from '../data/client';
import { getUserOwnedSlug } from '../data/pages';

/** Adresse de la page du créateur qui envoie la requête, ou `null` s'il n'est pas connecté. */
export async function getRequestSlug(request: Request): Promise<string | null> {
  const token = request.headers.get('authorization')?.replace(/^Bearer /, '');
  if (!supabase || !token) return null;
  const { data } = await supabase.auth.getUser(token);
  return data.user ? getUserOwnedSlug(data.user.id) : null;
}
