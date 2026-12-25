import { supabase } from './client';

/** Appelle une route de l'app au nom du créateur connecté. */
export async function postAsCreator<T>(path: string, body: unknown = {}): Promise<T & { error?: string }> {
  try {
    const session = await supabase?.auth.getSession();
    const res = await fetch(path, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${session?.data.session?.access_token ?? ''}`,
      },
      body: JSON.stringify(body),
    });
    return (await res.json()) as T & { error?: string };
  } catch {
    return { error: 'Erreur réseau — réessaie dans un instant.' } as T & { error?: string };
  }
}
