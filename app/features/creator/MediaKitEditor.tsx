import { DraftInput } from '../../components/ui/DraftInput';
import type { CreatorEpk } from '../../lib/types';
import type { PageDataState } from '../page/usePageData';

interface MediaKitEditorProps {
  page: PageDataState;
}

export function MediaKitEditor({ page }: MediaKitEditorProps) {
  const { creator, setCreator } = page;
  const updateEpk = (patch: Partial<CreatorEpk>) =>
    setCreator((prev) => ({
      ...prev,
      epk: {
        ...prev.epk,
        pressBio: prev.epk?.pressBio || prev.bio,
        bookingEmail: prev.epk?.bookingEmail || '',
        pressPhotosUrl: prev.epk?.pressPhotosUrl || '',
        keyStats: prev.epk?.keyStats || [],
        ...patch,
      },
    }));

  return (
    <div className="space-y-3">
      <div className="space-y-1">
        <label className="text-xs font-semibold text-cyan-200">Bio officielle (dossier presse)</label>
        <textarea
          rows={4}
          value={creator.epk?.pressBio ?? creator.bio}
          onChange={(e) => updateEpk({ pressBio: e.target.value })}
          placeholder="Présentation officielle prête à copier par les médias et programmateurs..."
          className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-cyan-500/30 text-xs text-white focus:outline-none focus:border-cyan-400"
        />
      </div>
      <div className="space-y-1">
        <label className="text-xs font-semibold text-cyan-200">
          Chiffres clés / Badges (séparés par des virgules)
        </label>
        <DraftInput
          type="text"
          value={(creator.epk?.keyStats || []).join(', ')}
          onValueChange={(text) => {
            const stats = text
              .split(',')
              .map((s) => s.trim())
              .filter(Boolean);
            updateEpk({ keyStats: stats });
          }}
          placeholder="Ex : 120K+ streams, Belgique, Booking ouvert"
          className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-cyan-500/30 text-xs text-white focus:outline-none focus:border-cyan-400"
        />
      </div>
      <div className="space-y-1">
        <label className="text-xs font-semibold text-cyan-200">Email Pro / Booking</label>
        <input
          type="email"
          value={creator.epk?.bookingEmail || ''}
          onChange={(e) => updateEpk({ bookingEmail: e.target.value })}
          placeholder="booking@exemple.com"
          className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-cyan-500/30 text-xs text-white focus:outline-none focus:border-cyan-400"
        />
      </div>
      <div className="space-y-1">
        <label className="text-xs font-semibold text-cyan-200">
          Lien Photos HD &amp; Logo (Drive, Dropbox...)
        </label>
        <input
          type="url"
          value={creator.epk?.pressPhotosUrl || ''}
          onChange={(e) => updateEpk({ pressPhotosUrl: e.target.value })}
          placeholder="https://drive.google.com/..."
          className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-cyan-500/30 text-xs text-white focus:outline-none focus:border-cyan-400"
        />
      </div>
      <label className="flex items-center justify-between gap-2 text-xs font-semibold text-cyan-200 cursor-pointer">
        Montrer mon audience ORB, mise à jour en direct
        <input
          type="checkbox"
          checked={Boolean(creator.epk?.showAudience)}
          onChange={(e) => updateEpk({ showAudience: e.target.checked })}
          className="accent-cyan-400"
        />
      </label>
      <p className="text-xs text-emerald-300/80">✓ Sauvegarde automatique activée sur ton compte.</p>
    </div>
  );
}
