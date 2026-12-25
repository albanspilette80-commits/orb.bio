import type { BookingRequest } from '../types';
import { supabase } from './client';

export async function loadRemoteBookings(slug: string): Promise<BookingRequest[]> {
  if (!supabase) return [];
  try {
    const { data, error } = await supabase
      .from('orb_bookings')
      .select('*')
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
      createdAt: String(row.created_at),
      eventDate: row.event_date ?? undefined,
      city: row.city ?? undefined,
      budget: row.budget ?? undefined,
      status: row.status === 'done' ? 'done' : 'new',
    }));
  } catch {
    return [];
  }
}

const remoteId = (bookingId: string) => Number(bookingId.replace('db-', ''));

export async function setRemoteBookingStatus(bookingId: string, status: BookingRequest['status']): Promise<boolean> {
  if (!supabase) return false;
  const { error } = await supabase.rpc('set_orb_booking_status', { p_id: remoteId(bookingId), p_status: status });
  return !error;
}

export async function deleteRemoteBooking(bookingId: string): Promise<void> {
  if (!supabase || !bookingId.startsWith('db-')) return;
  try {
    await supabase.from('orb_bookings').delete().eq('id', remoteId(bookingId));
  } catch {
    // Ignore
  }
}
