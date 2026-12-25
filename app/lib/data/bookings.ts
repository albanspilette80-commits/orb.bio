import { supabase } from './client';

export async function loadRemoteBookings(
  slug: string
): Promise<
  Array<{ id: string; planetLabel: string; sender: string; type: string; message: string; time: string }>
> {
  if (!supabase) return [];
  try {
    const { data, error } = await supabase
      .from('orb_bookings')
      .select('id, planet_label, sender, type, message, created_at')
      .eq('slug', slug.toLowerCase())
      .order('created_at', { ascending: false })
      .limit(50);
    if (error || !data) return [];
    return data.map((row) => ({
      id: `db-${row.id}`,
      planetLabel: String(row.planet_label || ''),
      sender: String(row.sender),
      type: String(row.type || 'Booking'),
      message: String(row.message),
      time: new Date(String(row.created_at)).toLocaleTimeString('fr-FR', {
        hour: '2-digit',
        minute: '2-digit',
      }),
    }));
  } catch {
    return [];
  }
}

export async function postRemoteBooking(
  slug: string,
  planetLabel: string,
  sender: string,
  type: string,
  message: string
): Promise<void> {
  if (!supabase) return;
  try {
    await supabase.from('orb_bookings').insert({
      slug: slug.toLowerCase(),
      planet_label: planetLabel,
      sender,
      type,
      message,
    });
  } catch {
    // Ignore
  }
}

export async function deleteRemoteBooking(bookingId: string): Promise<void> {
  if (!supabase || !bookingId.startsWith('db-')) return;
  const numericId = Number(bookingId.replace('db-', ''));
  if (!Number.isFinite(numericId)) return;
  try {
    await supabase.from('orb_bookings').delete().eq('id', numericId);
  } catch {
    // Ignore
  }
}
