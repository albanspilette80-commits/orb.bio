import React, { useState } from 'react';
import { postAsCreator } from '../../lib/data/api';
import type { ProState } from '../pro/usePro';
import type { PageModesState } from '../shell/usePageModes';
import type { ShowToast } from '../shell/useToast';
import type { CrewState } from './useCrew';

interface CrewCampaignProps {
  modes: PageModesState;
  pro: ProState;
  crew: CrewState;
  triggerToast: ShowToast;
}

/** Message envoyé par e-mail à tous les inscrits de l'équipage. */
export function CrewCampaign({ modes, pro, crew, triggerToast }: CrewCampaignProps) {
  const { isFromAbout } = modes;
  const { hasProAccess, openProUpgrade } = pro;
  const count = crew.missionSubscribers.length;
  const [isWriting, setIsWriting] = useState(false);
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [isSending, setIsSending] = useState(false);
  const recipients = `${count} fan${count > 1 ? 's' : ''}`;
  const fieldClass =
    'w-full px-2.5 py-1.5 rounded-xl bg-slate-950 border border-cyan-500/30 text-xs text-white focus:outline-none focus:border-cyan-400';
  const buttonClass =
    'w-full py-1.5 rounded-xl bg-linear-to-r from-cyan-400 to-blue-500 text-slate-950 text-xs font-extrabold cursor-pointer hover:brightness-110 transition disabled:opacity-50';

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanSubject = subject.trim();
    const cleanBody = body.trim();
    if (!cleanSubject || !cleanBody) {
      triggerToast('Remplis l’objet et le message avant d’envoyer.');
      return;
    }
    if (isFromAbout) {
      triggerToast('Aperçu seulement : aucun e-mail n’est envoyé');
      return;
    }
    if (!window.confirm(`Envoyer « ${cleanSubject} » à ${recipients} ?`)) return;
    setIsSending(true);
    const { sent, error } = await postAsCreator<{ sent?: number }>('/api/campaign', {
      subject: cleanSubject,
      body: cleanBody,
    });
    setIsSending(false);
    if (error) {
      triggerToast(error);
      return;
    }
    setIsWriting(false);
    setSubject('');
    setBody('');
    triggerToast(`Message envoyé à ${sent} fan${sent! > 1 ? 's' : ''} ✓`);
  };

  if (!isWriting) {
    return (
      <button
        type="button"
        onClick={() => {
          if (hasProAccess) setIsWriting(true);
          else openProUpgrade('Écris à tout ton équipage par e-mail avec ORB PRO.');
        }}
        className={buttonClass}
      >
        Écrire à mon équipage{hasProAccess ? '' : ' 🔒'}
      </button>
    );
  }
  return (
    <form onSubmit={handleSend} className="space-y-1.5">
      <input
        type="text"
        required
        maxLength={120}
        value={subject}
        onChange={(e) => setSubject(e.target.value)}
        placeholder="Objet : mon nouveau single sort vendredi"
        aria-label="Objet du message"
        className={fieldClass}
      />
      <textarea
        required
        rows={5}
        maxLength={3000}
        value={body}
        onChange={(e) => setBody(e.target.value)}
        placeholder="Ton message. Un bouton vers ta page est ajouté à la fin."
        aria-label="Message"
        className={`${fieldClass} resize-none`}
      />
      <div className="flex gap-1.5">
        <button
          type="button"
          disabled={isSending}
          onClick={() => setIsWriting(false)}
          className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-slate-200 text-xs font-semibold cursor-pointer transition disabled:opacity-50 shrink-0"
        >
          Annuler
        </button>
        <button type="submit" disabled={isSending} className={buttonClass}>
          {isSending ? 'Envoi…' : `Envoyer à ${recipients}`}
        </button>
      </div>
      <p className="text-[11px] text-slate-400">Un message par jour. Chaque fan peut se désinscrire en un clic.</p>
    </form>
  );
}
