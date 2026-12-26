import { useUi } from '../../lib/i18n/useUi';
import { type ImportedLink, mergeImportedLinks } from '../../lib/importedLinks';
import type { PageDataState } from '../page/usePageData';
import type { ProState } from '../pro/usePro';
import type { ShowToast } from '../shell/useToast';
import type { EditorState } from './useEditor';

interface LinkImportProps {
  triggerToast: ShowToast;
  page: PageDataState;
  pro: ProState;
  editor: EditorState;
}

export function LinkImport({ triggerToast, page, pro, editor }: LinkImportProps) {
  const ui = useUi();
  const { setPlanets } = page;
  const { hasProAccess } = pro;
  const { importBioUrl, setImportBioUrl, importBioLoading, setImportBioLoading } = editor;

  return (
    <div className="pt-2 border-t border-white/10 space-y-1.5">
      <span className="block text-[11px] font-bold text-cyan-200">
        Importer depuis Linktree, Beacons, Bento…
      </span>
      <div className="flex gap-1.5">
        <input
          type="text"
          value={importBioUrl}
          onChange={(e) => setImportBioUrl(e.target.value)}
          placeholder="linktr.ee/tonnom ou beacons.ai/..."
          className="flex-1 min-w-0 px-2.5 py-1.5 rounded-xl bg-slate-950 border border-cyan-500/25 text-[11px] text-white focus:outline-none focus:border-cyan-400"
        />
        <button
          type="button"
          disabled={importBioLoading || !importBioUrl.trim()}
          onClick={async () => {
            if (importBioLoading || !importBioUrl.trim()) return;
            setImportBioLoading(true);
            try {
              const res = await fetch('/api/import-links', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ url: importBioUrl.trim() }),
              });
              const data = (await res.json()) as {
                links?: ImportedLink[];
                error?: string;
              };
              if (!res.ok || !data.links || data.links.length === 0) {
                triggerToast(data.error || 'Aucun lien trouvé sur cette page.');
                return;
              }
              const source = importBioUrl
                .trim()
                .replace(/^https?:\/\//i, '')
                .slice(0, 28);
              const { planets: mergedPlanets, added } = mergeImportedLinks(
                page.planets,
                data.links,
                source,
                hasProAccess
              );
              setPlanets(mergedPlanets);
              triggerToast(
                added > 0
                  ? `${added} lien(s) rangé(s) dans tes planètes !`
                  : 'Tous ces liens étaient déjà dans tes planètes.'
              );
              setImportBioUrl('');
            } catch {
              triggerToast('Erreur réseau lors de l’import.');
            } finally {
              setImportBioLoading(false);
            }
          }}
          className="px-2.5 py-1.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/35 border border-cyan-400/50 text-cyan-100 font-bold text-[11px] whitespace-nowrap cursor-pointer transition disabled:opacity-50 shrink-0"
        >
          {importBioLoading ? '...' : ui.import}
        </button>
      </div>
    </div>
  );
}
