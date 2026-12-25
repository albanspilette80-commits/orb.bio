import type { ShowToast } from '../shell/useToast';
import type { BookingState } from './useBooking';

interface BookingRequestsProps {
  triggerToast: ShowToast;
  booking: BookingState;
}

export function BookingRequests({ triggerToast, booking }: BookingRequestsProps) {
  const { bookings, handleDeleteBooking } = booking;

  return (
    <div className="rounded-2xl bg-slate-900/80 border border-cyan-500/25 p-3 space-y-2">
      <div className="flex items-center justify-between text-xs">
        <span className="font-bold text-white">Demandes Booking / Collab</span>
        <span className="font-mono text-cyan-300">{bookings.length}</span>
      </div>
      {bookings.length === 0 ? (
        <p className="text-[11px] text-slate-400">Aucune demande reçue pour le moment.</p>
      ) : (
        <div className="space-y-1.5">
          {bookings.map((bk) => (
            <div
              key={bk.id}
              className="rounded-xl bg-slate-950/85 border border-cyan-500/20 p-2 text-[11px] space-y-0.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-cyan-200 truncate">{bk.sender}</span>
                <div className="flex items-center gap-1 shrink-0">
                  <span className="text-[10px] text-amber-300">{bk.type}</span>
                  <button
                    type="button"
                    onClick={() => {
                      if (typeof navigator !== 'undefined' && navigator.clipboard) {
                        navigator.clipboard.writeText(bk.sender).catch(() => {});
                      }
                      triggerToast('Contact copié !');
                    }}
                    title="Copier les coordonnées"
                    className="px-1.5 py-0.5 rounded bg-cyan-500/15 hover:bg-cyan-500/30 text-cyan-200 text-[10px] cursor-pointer transition"
                  >
                    Copier
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteBooking(bk.id)}
                    title="Supprimer cette demande"
                    aria-label="Supprimer cette demande"
                    className="px-1.5 py-0.5 rounded bg-rose-500/15 hover:bg-rose-500/30 text-rose-300 text-[10px] cursor-pointer transition"
                  >
                    ✕
                  </button>
                </div>
              </div>
              <p className="text-slate-200 leading-snug">{bk.message}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
