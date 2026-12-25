import type { PageDataState } from '../page/usePageData';
import type { ShowToast } from '../shell/useToast';
import { PAGE_TEMPLATES } from './pageTemplates';

interface TemplatePickerProps {
  triggerToast: ShowToast;
  page: PageDataState;
}

export function TemplatePicker({ triggerToast, page }: TemplatePickerProps) {
  const { setPlanets, setCreator } = page;

  return (
    <div className="grid grid-cols-2 gap-1.5">
      {PAGE_TEMPLATES.map((preset) => (
        <button
          key={preset.id}
          type="button"
          onClick={() => {
            if (
              typeof window !== 'undefined' &&
              !window.confirm(
                `Appliquer le modèle « ${preset.label} » ? Tes planètes actuelles seront remplacées par ce modèle prêt à l’emploi.`
              )
            ) {
              return;
            }
            setPlanets(preset.planets);
            setCreator((prev) => ({
              ...prev,
              spaceTheme: preset.theme,
              bpm: preset.bpm,
              dailyNote: preset.note,
              rotatingNotes: undefined,
            }));
            triggerToast(`Modèle ${preset.label} appliqué !`);
          }}
          className="px-2.5 py-2 rounded-xl bg-slate-950/85 hover:bg-cyan-500/15 border border-cyan-500/25 hover:border-cyan-400/55 text-[11px] font-bold text-cyan-100 text-left transition cursor-pointer truncate"
        >
          {preset.label}
        </button>
      ))}
    </div>
  );
}
