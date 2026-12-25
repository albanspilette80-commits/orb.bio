import type { PageDataState } from '../page/usePageData';

interface DailyNotesEditorProps {
  page: PageDataState;
}

export function DailyNotesEditor({ page }: DailyNotesEditorProps) {
  const { creator, setCreator } = page;

  const MAX_DAILY_NOTES = 5;
  const currentNotes =
    creator.rotatingNotes && creator.rotatingNotes.length > 0
      ? creator.rotatingNotes
      : creator.dailyNote
        ? [creator.dailyNote]
        : [''];
  const updateNotes = (nextList: string[]) => {
    const cleaned = nextList.map((s) => s.trim()).filter(Boolean);
    setCreator((prev) => ({
      ...prev,
      dailyNote: nextList.length === 1 ? nextList[0] : cleaned[0] || '',
      rotatingNotes: nextList.length > 1 ? nextList : undefined,
    }));
  };
  return (
    <>
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-bold tracking-wide text-white">Mot du jour (Capsule)</span>
        <span className="text-[10px] font-mono text-cyan-300/80">
          {currentNotes.filter((n) => n.trim()).length}/{MAX_DAILY_NOTES}
        </span>
      </div>
      <div className="space-y-1.5">
        {currentNotes.map((noteVal, nIdx) => (
          <div key={`daily-note-${nIdx}`} className="flex items-center gap-1">
            <input
              type="text"
              value={noteVal}
              onChange={(e) => {
                const next = [...currentNotes];
                next[nIdx] = e.target.value;
                updateNotes(next);
              }}
              maxLength={90}
              placeholder={`Message ${nIdx + 1} (ex: En studio toute la nuit)`}
              className="flex-1 min-w-0 px-2.5 py-1 rounded-xl bg-slate-950 border border-cyan-500/25 text-xs text-white focus:outline-none focus:border-cyan-400"
            />
            {currentNotes.length > 1 && (
              <button
                type="button"
                onClick={() => {
                  const next = currentNotes.filter((_, i) => i !== nIdx);
                  updateNotes(next);
                }}
                aria-label={`Supprimer le message ${nIdx + 1}`}
                className="px-1.5 py-1 rounded-lg bg-rose-500/15 hover:bg-rose-500/30 text-rose-300 text-[10px] cursor-pointer shrink-0"
              >
                ✕
              </button>
            )}
          </div>
        ))}
        {currentNotes.length < MAX_DAILY_NOTES && (
          <button
            type="button"
            onClick={() => updateNotes([...currentNotes, ''])}
            className="w-full py-1 rounded-lg border border-dashed border-cyan-400/40 hover:border-cyan-300 hover:bg-cyan-500/10 text-cyan-300 text-[11px] font-semibold transition cursor-pointer"
          >
            + Ajouter un message ({currentNotes.length}/{MAX_DAILY_NOTES})
          </button>
        )}
      </div>
    </>
  );
}
