import { buildReplyUrl } from '../../lib/contact';
import { copyToClipboard } from '../../lib/browser';
import type { ShowToast } from '../shell/useToast';
import type { BookingState } from './useBooking';

interface BookingRequestsProps {
  triggerToast: ShowToast;
  booking: BookingState;
}

const formatDate = (date: string, options: Intl.DateTimeFormatOptions) => new Date(date).toLocaleDateString('fr-FR', options);

/** Demandes reçues : celles à traiter d'abord, avec de quoi répondre tout de suite. */
export function BookingRequests({ triggerToast, booking }: BookingRequestsProps) {
  const { bookings, handleDeleteBooking, handleSetBookingStatus } = booking;
  const pending = bookings.filter((bk) => bk.status === 'new');
  const sorted = [...pending, ...bookings.filter((bk) => bk.status === 'done')];
  const buttonClass = 'px-2 py-1 rounded-lg text-[11px] font-bold cursor-pointer transition';

  return (
    <div
      className={`rounded-2xl bg-slate-900/80 border p-3 space-y-2 ${pending.length > 0 ? 'border-amber-400/50' : 'border-cyan-500/25'}`}
    >
      <div className="flex items-center justify-between text-xs">
        <h3 className="font-bold text-white">Demandes Booking / Collab</h3>
        <span className={pending.length > 0 ? 'font-bold text-amber-300' : 'text-slate-400'}>
          {pending.length > 0 ? `${pending.length} à traiter` : bookings.length}
        </span>
      </div>
      {sorted.length === 0 && <p className="text-[11px] text-slate-400">Aucune demande reçue pour le moment.</p>}
      {sorted.map((bk) => {
        const replyUrl = buildReplyUrl(bk.sender, bk.type);
        const details = [bk.eventDate && formatDate(bk.eventDate, { day: 'numeric', month: 'long', year: 'numeric' }), bk.city, bk.budget];
        const isDone = bk.status === 'done';
        return (
          <div
            key={bk.id}
            className={`rounded-xl bg-slate-950/85 border border-cyan-500/20 p-2 text-[11px] space-y-1.5 ${isDone ? 'opacity-60' : ''}`}
          >
            <div className="flex items-start justify-between gap-2">
              <span className="font-bold text-cyan-200 min-w-0 break-words">{bk.sender}</span>
              <span className="text-slate-400 shrink-0">{formatDate(bk.createdAt, { day: 'numeric', month: 'short' })}</span>
            </div>
            <div className="text-amber-300">{[bk.type, ...details].filter(Boolean).join(' · ')}</div>
            <p className="text-slate-200 leading-snug">{bk.message}</p>
            <div className="flex items-center gap-1.5">
              {replyUrl && (
                <a
                  href={replyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${buttonClass} bg-cyan-400 text-slate-950 hover:brightness-110`}
                >
                  Répondre
                </a>
              )}
              <button
                type="button"
                onClick={() => {
                  copyToClipboard(bk.sender);
                  triggerToast('Contact copié !');
                }}
                className={`${buttonClass} bg-cyan-500/15 hover:bg-cyan-500/30 text-cyan-200`}
              >
                Copier
              </button>
              <button
                type="button"
                onClick={() => handleSetBookingStatus(bk.id, isDone ? 'new' : 'done')}
                className={`${buttonClass} bg-emerald-500/15 hover:bg-emerald-500/30 text-emerald-200`}
              >
                {isDone ? 'Rouvrir' : '✓ Traitée'}
              </button>
              <button
                type="button"
                onClick={() => handleDeleteBooking(bk.id)}
                title="Supprimer cette demande"
                aria-label="Supprimer cette demande"
                className={`${buttonClass} ml-auto bg-rose-500/15 hover:bg-rose-500/30 text-rose-300`}
              >
                ✕
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
