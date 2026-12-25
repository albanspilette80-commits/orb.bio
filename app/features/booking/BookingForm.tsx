import type { Planet } from '../../lib/types';
import type { PageDataState } from '../page/usePageData';
import type { BookingState } from './useBooking';

interface BookingFormProps {
  planet: Planet;
  page: PageDataState;
  booking: BookingState;
}

export function BookingForm({ planet, page, booking }: BookingFormProps) {
  const { creator } = page;
  const {
    bookingSent,
    handleSubmitBooking,
    bookingSender,
    setBookingSender,
    bookingType,
    setBookingType,
    bookingContact,
    setBookingContact,
    bookingMessage,
    setBookingMessage,
  } = booking;

  return (
    <div className="rounded-2xl bg-slate-900/90 border border-cyan-400/35 p-3 space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold text-white">Booking / Collab directe</span>
        <span className="text-[10px] font-mono text-cyan-300">Réponse rapide</span>
      </div>
      {bookingSent ? (
        <div className="rounded-xl bg-emerald-500/15 border border-emerald-400/40 px-3 py-2.5 text-xs text-emerald-200 font-semibold text-center">
          ✓ Demande envoyée à {creator.handle} !
        </div>
      ) : (
        <form onSubmit={(e) => handleSubmitBooking(e, planet)} className="space-y-1.5">
          <div className="flex gap-1.5">
            <input
              type="text"
              required
              value={bookingSender}
              onChange={(e) => setBookingSender(e.target.value)}
              placeholder="Ton nom"
              maxLength={32}
              className="flex-1 min-w-0 px-2.5 py-1.5 rounded-xl bg-slate-950 border border-cyan-500/25 text-xs text-white focus:outline-none focus:border-cyan-400"
            />
            <select
              value={bookingType}
              onChange={(e) => setBookingType(e.target.value)}
              aria-label="Type de demande"
              className="w-32 px-2 py-1.5 rounded-xl bg-slate-950 border border-cyan-500/25 text-xs text-cyan-200 shrink-0"
            >
              <option value="Concert / Live">Concert / Live</option>
              <option value="Collab / Feat">Collab / Feat</option>
              <option value="Devis / Commande">Devis / Commande</option>
              <option value="Autre">Autre</option>
            </select>
          </div>
          <input
            type="text"
            required
            value={bookingContact}
            onChange={(e) => setBookingContact(e.target.value)}
            placeholder="Ton email, @Instagram ou téléphone"
            maxLength={64}
            className="w-full px-2.5 py-1.5 rounded-xl bg-slate-950 border border-cyan-500/25 text-xs text-cyan-100 focus:outline-none focus:border-cyan-400"
          />
          <textarea
            value={bookingMessage}
            onChange={(e) => setBookingMessage(e.target.value)}
            rows={2}
            maxLength={240}
            placeholder="Décris ta date, ton projet ou ta demande..."
            className="w-full px-2.5 py-1.5 rounded-xl bg-slate-950 border border-cyan-500/25 text-xs text-white focus:outline-none focus:border-cyan-400 resize-none"
          />
          <button
            type="submit"
            className="w-full py-2 rounded-xl bg-linear-to-r from-cyan-400 to-blue-500 text-slate-950 font-bold text-xs cursor-pointer hover:brightness-110 transition"
          >
            Envoyer la demande →
          </button>
        </form>
      )}
    </div>
  );
}
