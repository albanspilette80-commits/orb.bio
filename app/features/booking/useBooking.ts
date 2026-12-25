import React, { useEffect, useState } from 'react';
import { deleteRemoteBooking, loadRemoteBookings, postRemoteBooking } from '../../lib/data/bookings';
import { localStore, storageKeys } from '../../lib/storage';
import type { BookingChannel, BookingRequest, Planet } from '../../lib/types';
import type { AuthState } from '../auth/useAuth';
import type { PageAccessState } from '../auth/usePageAccess';
import type { PageDataState } from '../page/usePageData';
import type { PageModesState } from '../shell/usePageModes';
import type { ShowToast } from '../shell/useToast';

interface BookingParams {
  pageSlug: string;
  triggerToast: ShowToast;
  modes: PageModesState;
  page: PageDataState;
  auth: AuthState;
  access: PageAccessState;
}

export function useBooking({ pageSlug, triggerToast, modes, page, auth, access }: BookingParams) {
  const { isFromAbout } = modes;
  const { creator } = page;
  const { authUser } = auth;
  const { isPageOwner } = access;

  const [bookingSender, setBookingSender] = useState('');
  const [bookingContact, setBookingContact] = useState('');
  const [bookingType, setBookingType] = useState('Concert / Live');
  const [bookingMessage, setBookingMessage] = useState('');
  const [bookingSent, setBookingSent] = useState(false);
  const [bookings, setBookings] = useState<BookingRequest[]>([]);

  useEffect(() => {
    const savedBookings = localStore.getJson<BookingRequest[]>(storageKeys.bookings(creator.handle));
    if (Array.isArray(savedBookings)) setBookings(savedBookings);
  }, [creator.handle]);

  const handleSubmitBooking = (e: React.FormEvent, planet: Planet) => {
    e.preventDefault();
    const senderName = bookingSender.trim();
    const contactInfo = bookingContact.trim();
    const msg = bookingMessage.trim();
    if (!senderName || !contactInfo || !msg) {
      triggerToast('Renseigne ton nom, ton moyen de contact et ton message');
      return;
    }
    const sender = `${senderName} · ${contactInfo}`;
    const now = new Date();
    const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const entry: BookingRequest = {
      id: `bk-${Date.now()}`,
      planetLabel: planet.label,
      sender,
      type: bookingType,
      message: msg,
      time,
    };
    if (isFromAbout) {
      triggerToast('Mode aperçu — formulaire Booking désactivé.');
      return;
    }
    postRemoteBooking(pageSlug, planet.label, sender, bookingType, msg).catch(() => {});
    setBookings((prev) => {
      const updated = [entry, ...prev].slice(0, 20);
      localStore.setJson(storageKeys.bookings(creator.handle), updated);
      return updated;
    });
    setBookingSender('');
    setBookingContact('');
    setBookingMessage('');
    setBookingSent(true);
    window.setTimeout(() => setBookingSent(false), 4500);

    // Envoi automatique vers le canal configuré par l'administrateur (Email, Instagram DM, WhatsApp, ou lien)
    const channel: BookingChannel = creator.bookingChannel || 'email';
    const rawTarget = (creator.bookingTarget || creator.epk?.bookingEmail || '').trim();
    const formattedBody = `[${bookingType} • ${planet.label}]\nDe : ${sender}\nMessage : ${msg}\n— Envoyé via ${creator.profileUrl}`;

    if (rawTarget) {
      if (channel === 'email') {
        const subject = encodeURIComponent(`[ORB] ${bookingType} — ${sender}`);
        const body = encodeURIComponent(formattedBody);
        window.location.href = `mailto:${rawTarget}?subject=${subject}&body=${body}`;
        triggerToast(`Ouverture de l'e-mail vers ${rawTarget} !`);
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
          triggerToast('Redirection vers WhatsApp avec ton message prêt !');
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
          const igUrl = `https://ig.me/m/${encodeURIComponent(igHandle)}`;
          const opened = window.open(igUrl, '_blank', 'noopener,noreferrer');
          if (!opened) window.location.assign(igUrl);
          triggerToast(`Message copié — colle-le dans le DM @${igHandle} !`);
        }
      } else {
        if (typeof navigator !== 'undefined' && navigator.clipboard) {
          navigator.clipboard.writeText(formattedBody).catch(() => {});
        }
        const safeUrl = /^https?:\/\//i.test(rawTarget) ? rawTarget : `https://${rawTarget}`;
        const opened = window.open(safeUrl, '_blank', 'noopener,noreferrer');
        if (!opened) window.location.assign(safeUrl);
        triggerToast('Message copié & messagerie ouverte !');
      }
    } else {
      triggerToast(`Demande enregistrée pour ${creator.handle} !`);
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
    setBookings((prev) => {
      const updated = prev.filter((b) => b.id !== bookingId);
      localStore.setJson(storageKeys.bookings(creator.handle), updated);
      return updated;
    });
    triggerToast('Demande supprimée');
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
    bookings,
    setBookings,
    handleSubmitBooking,
    handleDeleteBooking,
  };
}

export type BookingState = ReturnType<typeof useBooking>;
