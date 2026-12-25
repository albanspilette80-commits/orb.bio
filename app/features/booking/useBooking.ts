import React, { useEffect, useState } from 'react';
import { openInNewTab } from '../../lib/browser';
import { deleteRemoteBooking, loadRemoteBookings, setRemoteBookingStatus } from '../../lib/data/bookings';
import { trackEvent } from '../../lib/data/events';
import { useUi } from '../../lib/i18n/useUi';
import { pageAddress } from '../../lib/site';
import type { BookingChannel, BookingRequest, Planet } from '../../lib/types';
import type { AuthState } from '../auth/useAuth';
import type { PageAccessState } from '../auth/usePageAccess';
import type { PageDataState } from '../page/usePageData';
import type { PageModesState } from '../shell/usePageModes';
import type { ShowToast } from '../shell/useToast';

async function sendBooking(booking: Record<string, string>): Promise<{ ok?: boolean; notified?: boolean }> {
  try {
    const res = await fetch('/api/booking', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(booking),
    });
    return await res.json();
  } catch {
    return {};
  }
}

interface BookingParams {
  pageSlug: string;
  triggerToast: ShowToast;
  modes: PageModesState;
  page: PageDataState;
  auth: AuthState;
  access: PageAccessState;
}

export function useBooking({ pageSlug, triggerToast, modes, page, auth, access }: BookingParams) {
  const ui = useUi();
  const { isFromAbout } = modes;
  const { creator } = page;
  const { authUser } = auth;
  const { isPageOwner } = access;

  const [bookingSender, setBookingSender] = useState('');
  const [bookingContact, setBookingContact] = useState('');
  const [bookingType, setBookingType] = useState('Concert / Live');
  const [bookingMessage, setBookingMessage] = useState('');
  const [bookingSent, setBookingSent] = useState(false);
  const [bookingDate, setBookingDate] = useState('');
  const [bookingCity, setBookingCity] = useState('');
  const [bookingBudget, setBookingBudget] = useState('');
  const [isSendingBooking, setIsSendingBooking] = useState(false);
  const [bookings, setBookings] = useState<BookingRequest[]>([]);

  const handleSubmitBooking = async (e: React.FormEvent, planet: Planet) => {
    e.preventDefault();
    const senderName = bookingSender.trim();
    const contactInfo = bookingContact.trim();
    const msg = bookingMessage.trim();
    if (!senderName || !contactInfo || !msg) {
      triggerToast(ui.requestIncomplete);
      return;
    }
    const sender = `${senderName} · ${contactInfo}`;
    if (isFromAbout) {
      triggerToast(ui.previewOnly);
      return;
    }
    setIsSendingBooking(true);
    const saved = await sendBooking({
      slug: pageSlug,
      planetLabel: planet.label,
      name: senderName,
      contact: contactInfo,
      type: bookingType,
      message: msg,
      eventDate: bookingDate,
      city: bookingCity,
      budget: bookingBudget,
    });
    setIsSendingBooking(false);
    if (!saved.ok) {
      triggerToast(ui.requestFailed);
      return;
    }
    trackEvent(pageSlug, 'contact', { planetId: planet.id, linkId: 'booking' });
    setBookingSender('');
    setBookingContact('');
    setBookingMessage('');
    setBookingDate('');
    setBookingCity('');
    setBookingBudget('');
    setBookingSent(true);
    window.setTimeout(() => setBookingSent(false), 4500);

    // Envoi automatique vers le canal configuré par l'administrateur (Email, Instagram DM, WhatsApp, ou lien)
    const channel: BookingChannel = creator.bookingChannel || 'email';
    const rawTarget = (creator.bookingTarget || creator.epk?.bookingEmail || '').trim();
    const formattedBody = `[${bookingType} • ${planet.label}]\nDe : ${sender}\nMessage : ${msg}\n— Envoyé via ${pageAddress(pageSlug)}`;

    // Déjà prévenu par ORB : inutile d'ouvrir la messagerie du visiteur
    if (rawTarget && !(channel === 'email' && saved.notified)) {
      if (channel === 'email') {
        const subject = encodeURIComponent(`[ORB] ${bookingType} — ${sender}`);
        const body = encodeURIComponent(formattedBody);
        window.location.href = `mailto:${rawTarget}?subject=${subject}&body=${body}`;
        triggerToast(ui.openingEmail(rawTarget));
      } else if (channel === 'whatsapp') {
        let digits = rawTarget.replace(/[^0-9]/g, '');
        if (digits.length === 10 && digits.startsWith('0')) {
          digits = `33${digits.slice(1)}`;
        }
        if (digits) {
          window.open(
            `https://wa.me/${digits}?text=${encodeURIComponent(formattedBody)}`,
            '_blank',
            'noopener,noreferrer'
          );
          triggerToast(ui.openingWhatsApp);
        }
      } else if (channel === 'instagram') {
        const igHandle = rawTarget
          .replace(/^@/, '')
          .replace(/^https?:\/\/(www\.)?instagram\.com\//i, '')
          .replace(/\/.*$/, '')
          .trim();
        if (typeof navigator !== 'undefined' && navigator.clipboard) {
          navigator.clipboard.writeText(formattedBody);
        }
        if (igHandle) {
          if (typeof navigator !== 'undefined' && navigator.clipboard) {
            navigator.clipboard.writeText(formattedBody).catch(() => {});
          }
          openInNewTab(`https://ig.me/m/${encodeURIComponent(igHandle)}`);
          triggerToast(ui.copiedForInstagram(igHandle));
        }
      } else {
        if (typeof navigator !== 'undefined' && navigator.clipboard) {
          navigator.clipboard.writeText(formattedBody).catch(() => {});
        }
        openInNewTab(/^https?:\/\//i.test(rawTarget) ? rawTarget : `https://${rawTarget}`);
        triggerToast(ui.copiedForOther);
      }
    } else {
      triggerToast(ui.requestSaved(creator.handle));
    }
  };

  // Chargement des demandes Booking depuis Supabase pour le propriétaire
  useEffect(() => {
    if (!authUser || !isPageOwner) return;
    loadRemoteBookings(pageSlug).then((remoteBks) => {
      if (remoteBks.length > 0) {
        setBookings(remoteBks);
      }
    });
  }, [authUser, isPageOwner, pageSlug]);

  const handleDeleteBooking = (bookingId: string) => {
    deleteRemoteBooking(bookingId).catch(() => {});
    setBookings((prev) => prev.filter((b) => b.id !== bookingId));
    triggerToast('Demande supprimée');
  };

  const handleSetBookingStatus = async (bookingId: string, status: BookingRequest['status']) => {
    if (!isFromAbout && !(await setRemoteBookingStatus(bookingId, status))) {
      triggerToast('Modification impossible, réessaie dans un instant');
      return;
    }
    setBookings((prev) => prev.map((b) => (b.id === bookingId ? { ...b, status } : b)));
  };

  return {
    bookingSender,
    setBookingSender,
    bookingContact,
    setBookingContact,
    bookingType,
    setBookingType,
    bookingMessage,
    setBookingMessage,
    bookingSent,
    setBookingSent,
    bookingDate,
    setBookingDate,
    bookingCity,
    setBookingCity,
    bookingBudget,
    setBookingBudget,
    isSendingBooking,
    bookings,
    setBookings,
    handleSubmitBooking,
    handleDeleteBooking,
    handleSetBookingStatus,
  };
}

export type BookingState = ReturnType<typeof useBooking>;
