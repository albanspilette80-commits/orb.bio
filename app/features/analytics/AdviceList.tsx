import { buildAdvice } from '../../lib/advice';
import type { PageStats } from '../../lib/data/stats';
import type { PageDataState } from '../page/usePageData';
import type { PageModesState } from '../shell/usePageModes';
import type { PanelsState } from '../shell/usePanels';
import type { ShowToast } from '../shell/useToast';

interface AdviceListProps {
  stats: PageStats;
  modes: PageModesState;
  panels: PanelsState;
  page: PageDataState;
  triggerToast: ShowToast;
}

/** Quoi changer sur la page d'après les chiffres, en un clic quand c'est possible. */
export function AdviceList({ stats, modes, panels, page, triggerToast }: AdviceListProps) {
  const { isFromAbout } = modes;
  const { setDrawerMode } = panels;
  const { planets, setPlanets } = page;
  const buttonClass =
    'px-2 py-1 rounded-lg bg-cyan-400 text-slate-950 text-[11px] font-extrabold cursor-pointer hover:brightness-110 transition shrink-0';

  return (
    <div className="rounded-2xl bg-cyan-500/10 border border-cyan-400/35 p-3 space-y-2">
      <h3 className="text-xs font-bold text-cyan-100">À faire</h3>
      {buildAdvice(planets, stats).map(({ id, text, apply, opensEditor }) => (
        <div key={id} className="flex items-center justify-between gap-3">
          <p className="text-[11px] text-slate-200 leading-snug">{text}</p>
          {apply && !isFromAbout && (
            <button
              type="button"
              onClick={() => {
                setPlanets(apply);
                triggerToast('C’est fait — ta page est à jour');
              }}
              className={buttonClass}
            >
              Appliquer
            </button>
          )}
          {opensEditor && !isFromAbout && (
            <button type="button" onClick={() => setDrawerMode('editor')} className={buttonClass}>
              Modifier
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
