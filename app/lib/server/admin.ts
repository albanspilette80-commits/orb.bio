import { createClient } from '@supabase/supabase-js';
import { supabaseUrl } from '../data/client';

/** Accès complet à la base, réservé aux routes de l'app ; `null` si la clé n'est pas configurée. */
export function getAdminClient() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  return key ? createClient(supabaseUrl, key, { auth: { persistSession: false } }) : null;
}
