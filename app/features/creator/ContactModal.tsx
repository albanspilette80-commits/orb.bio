import type { CreatorProfile } from '../../lib/types';
import type { PageAccessState } from '../auth/usePageAccess';
import { CrewSignup } from '../crew/CrewSignup';
import type { CrewState } from '../crew/useCrew';
import type { PageDataState } from '../page/usePageData';
import type { ShareState } from '../share/useShare';
import type { PanelsState } from '../shell/usePanels';

interface ContactModalProps {
  panels: PanelsState;
  page: PageDataState;
  access: PageAccessState;
  crew: CrewState;
  share: ShareState;
}

export function ContactModal({ panels, page, access, crew, share }: ContactModalProps) {
  const { setShowVCardModal } = panels;
  const { creator, setCreator } = page;
  const updateContact = (patch: CreatorProfile['vcard']) =>
    setCreator((prev) => ({ ...prev, vcard: { ...prev.vcard, ...patch } }));
  const { isOwnPage } = access;
  const { handleDownloadVCard } = share;

  return (
    <div
      onClick={() => setShowVCardModal(false)}
      className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-3xl bg-slate-950/95 border border-emerald-400/45 p-5 space-y-3.5 shadow-2xl max-h-[88dvh] overflow-y-auto"
      >
        <div className="flex items-center justify-between gap-2">
          <div>
            <span className="text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-400/30">
              Fiche Contact (.vcf)
            </span>
            <h2 className="font-bold text-base text-white mt-1">Informations personnelles</h2>
          </div>
          <button
            type="button"
            onClick={() => setShowVCardModal(false)}
            className="px-2.5 py-1 rounded-xl bg-white/5 hover:bg-white/10 text-cyan-200 text-xs cursor-pointer"
          >
            ✕
          </button>
        </div>

        <p className="text-[11px] text-slate-300 leading-relaxed">
          Renseigne uniquement les infos que tu souhaites partager quand un visiteur enregistre ta fiche
          contact sur son téléphone.
        </p>

        <div className="space-y-2.5">
          <input
            type="text"
            value={creator.vcard?.fullName ?? creator.handle}
            onChange={(e) => updateContact({ fullName: e.target.value })}
            placeholder="Nom complet ou nom de scène"
            className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-emerald-500/30 text-xs text-white focus:outline-none focus:border-emerald-400"
          />
          {!isOwnPage ? <CrewSignup page={page} crew={crew} /> : null}

          <div className="grid grid-cols-2 gap-2">
            <input
              type="tel"
              value={creator.vcard?.phone || ''}
              onChange={(e) => updateContact({ phone: e.target.value })}
              placeholder="Téléphone (optionnel)"
              className="px-3 py-2 rounded-xl bg-slate-900 border border-emerald-500/30 text-xs text-white focus:outline-none focus:border-emerald-400"
            />
            <input
              type="text"
              value={creator.vcard?.city || ''}
              onChange={(e) => updateContact({ city: e.target.value })}
              placeholder="Ville (optionnel)"
              className="px-3 py-2 rounded-xl bg-slate-900 border border-emerald-500/30 text-xs text-white focus:outline-none focus:border-emerald-400"
            />
          </div>
          <input
            type="email"
            value={creator.vcard?.email ?? creator.epk?.bookingEmail ?? ''}
            onChange={(e) => updateContact({ email: e.target.value })}
            placeholder="Email de contact"
            className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-emerald-500/30 text-xs text-white focus:outline-none focus:border-emerald-400"
          />
          <input
            type="text"
            value={creator.vcard?.organization ?? ''}
            onChange={(e) => updateContact({ organization: e.target.value })}
            placeholder="Collectif / Label / Entreprise (optionnel)"
            className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-emerald-500/30 text-xs text-white focus:outline-none focus:border-emerald-400"
          />
          <textarea
            rows={2}
            value={creator.vcard?.note ?? creator.bio}
            onChange={(e) => updateContact({ note: e.target.value })}
            placeholder="Note courte dans la fiche contact"
            className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-emerald-500/30 text-xs text-white focus:outline-none focus:border-emerald-400"
          />
        </div>

        <button
          type="button"
          onClick={handleDownloadVCard}
          className="w-full py-2.5 rounded-xl bg-linear-to-r from-emerald-500 to-cyan-400 text-slate-950 font-extrabold text-xs cursor-pointer hover:brightness-110 active:scale-95 transition"
        >
          📥 Télécharger &amp; tester ma fiche (.vcf)
        </button>
      </div>
    </div>
  );
}
