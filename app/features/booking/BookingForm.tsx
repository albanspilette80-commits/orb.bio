import { useUi } from '../../lib/i18n/useUi';
import type { Planet } from '../../lib/types';
import type { PageDataState } from '../page/usePageData';
import type { BookingState } from './useBooking';

interface BookingFormProps {
  planet: Planet;
  page: PageDataState;
  booking: BookingState;
}

export function BookingForm({ planet, page, booking }: BookingFormProps) {
  const ui = useUi();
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
    bookingDate,
    setBookingDate,
    bookingCity,
    setBookingCity,
    bookingBudget,
    setBookingBudget,
    isSendingBooking,
  } = booking;

  return (
    <div className="rounded-2xl bg-slate-900/90 border border-cyan-400/35 p-3 space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold text-white">{ui.bookingTitle}</span>
        <span className="text-xs font-mono text-cyan-300">{ui.fastReply}</span>
      </div>
      {bookingSent ? (
        <div className="rounded-xl bg-emerald-500/15 border border-emerald-400/40 px-3 py-2.5 text-xs text-emerald-200 font-semibold text-center">
          {ui.requestSent(creator.handle)}
        </div>
      ) : (
        <form onSubmit={(e) => handleSubmitBooking(e, planet)} className="space-y-1.5">
          <div className="flex gap-1.5">
            <input
              type="text"
              required
              value={bookingSender}
              onChange={(e) => setBookingSender(e.target.value)}
              placeholder={ui.yourName}
              maxLength={32}
              className="flex-1 min-w-0 px-2.5 py-1.5 rounded-xl bg-slate-950 border border-cyan-500/25 text-xs text-white focus:outline-none focus:border-cyan-400"
            />
            <select
              value={bookingType}
              onChange={(e) => setBookingType(e.target.value)}
              aria-label={ui.requestType}
              className="w-40 px-2 py-1.5 rounded-xl bg-slate-950 border border-cyan-500/25 text-xs text-cyan-200 shrink-0"
            >
              {Object.entries(ui.requestTypes).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>
          <input
            type="text"
            required
            value={bookingContact}
            onChange={(e) => setBookingContact(e.target.value)}
            placeholder={ui.yourContact}
            maxLength={64}
            className="w-full px-2.5 py-1.5 rounded-xl bg-slate-950 border border-cyan-500/25 text-xs text-cyan-100 focus:outline-none focus:border-cyan-400"
          />
          <label className="flex items-center gap-2 text-xs text-slate-300">
            <span className="shrink-0">{ui.eventDate}</span>
            <input
              type="date"
              value={bookingDate}
              onChange={(e) => setBookingDate(e.target.value)}
              className="w-full min-w-0 px-2.5 py-1.5 rounded-xl bg-slate-950 border border-cyan-500/25 text-xs text-cyan-100 focus:outline-none focus:border-cyan-400"
            />
          </label>
          <div className="grid grid-cols-2 gap-1.5">
            <input
              type="text"
              value={bookingCity}
              onChange={(e) => setBookingCity(e.target.value)}
              placeholder={ui.eventCity}
              maxLength={60}
              className="w-full min-w-0 px-2.5 py-1.5 rounded-xl bg-slate-950 border border-cyan-500/25 text-xs text-cyan-100 focus:outline-none focus:border-cyan-400"
            />
            <input
              type="text"
              value={bookingBudget}
              onChange={(e) => setBookingBudget(e.target.value)}
              placeholder={ui.eventBudget}
              maxLength={40}
              className="w-full min-w-0 px-2.5 py-1.5 rounded-xl bg-slate-950 border border-cyan-500/25 text-xs text-cyan-100 focus:outline-none focus:border-cyan-400"
            />
          </div>
          <textarea
            value={bookingMessage}
            onChange={(e) => setBookingMessage(e.target.value)}
            rows={2}
            maxLength={240}
            placeholder={ui.yourRequest}
            className="w-full px-2.5 py-1.5 rounded-xl bg-slate-950 border border-cyan-500/25 text-xs text-white focus:outline-none focus:border-cyan-400 resize-none"
          />
          <button
            type="submit"
            disabled={isSendingBooking}
            className="w-full py-2 rounded-xl bg-linear-to-r from-cyan-400 to-blue-500 text-slate-950 font-bold text-xs cursor-pointer hover:brightness-110 transition disabled:opacity-50"
          >
            {ui.sendRequest}
          </button>
        </form>
      )}
    </div>
  );
}
