import type { BookingChannel } from '../../lib/types';
import type { PageDataState } from '../page/usePageData';

interface BookingChannelFieldProps {
  page: PageDataState;
}

export function BookingChannelField({ page }: BookingChannelFieldProps) {
  const { creator, setCreator } = page;

  return (
    <div className="pt-1.5 border-t border-white/10 space-y-1.5">
      <span className="text-xs font-bold tracking-wide text-white">Réception Booking / Contact</span>
      <div className="flex gap-1.5">
        <select
          value={creator.bookingChannel || 'email'}
          onChange={(e) =>
            setCreator((prev) => ({
              ...prev,
              bookingChannel: e.target.value as BookingChannel,
            }))
          }
          aria-label="Canal de réception Booking"
          className="w-28 px-2 py-1 rounded-xl bg-slate-950 border border-cyan-500/25 text-[11px] text-white shrink-0"
        >
          <option value="email">Email</option>
          <option value="instagram">DM Insta</option>
          <option value="whatsapp">WhatsApp</option>
          <option value="url">Autre lien</option>
        </select>
        <input
          type="text"
          value={creator.bookingTarget ?? creator.epk?.bookingEmail ?? ''}
          onChange={(e) => setCreator((prev) => ({ ...prev, bookingTarget: e.target.value }))}
          placeholder={
            (creator.bookingChannel || 'email') === 'email'
              ? 'ton@email.com'
              : creator.bookingChannel === 'instagram'
                ? '@ton_insta'
                : creator.bookingChannel === 'whatsapp'
                  ? '+32470123456'
                  : 'https://t.me/...'
          }
          className="flex-1 min-w-0 px-2 py-1 rounded-xl bg-slate-950 border border-cyan-500/25 text-[11px] text-cyan-100 focus:outline-none focus:border-cyan-400"
        />
      </div>
    </div>
  );
}
