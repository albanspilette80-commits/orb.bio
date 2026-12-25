import { supabase } from './client';

export async function uploadOrbMedia(
  userId: string,
  file: File,
  folder: 'avatars' | 'audio'
): Promise<{ url?: string; error?: string }> {
  if (!supabase) return { error: 'Supabase non configuré' };
  try {
    const ext = (file.name.split('.').pop() || 'bin').toLowerCase().replace(/[^a-z0-9]/g, '');
    const path = `${userId}/${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const { error } = await supabase.storage.from('orb-media').upload(path, file, {
      cacheControl: '31536000',
      upsert: false,
      contentType: file.type || undefined,
    });
    if (error) return { error: error.message };
    const { data } = supabase.storage.from('orb-media').getPublicUrl(path);
    return { url: data.publicUrl };
  } catch (err) {
    return { error: err instanceof Error ? err.message : 'Erreur upload' };
  }
}
