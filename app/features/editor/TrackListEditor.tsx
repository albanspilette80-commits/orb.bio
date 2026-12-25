import { DraftInput } from '../../components/ui/DraftInput';
import type { AudioState } from '../audio/useAudio';
import type { PageDataState } from '../page/usePageData';
import type { EditorState } from './useEditor';

interface TrackListEditorProps {
  page: PageDataState;
  audio: AudioState;
  editor: EditorState;
}

export function TrackListEditor({ page, audio, editor }: TrackListEditorProps) {
  const { creator, setCreator } = page;
  const { setIsPlayingAudio, setTrackIdx } = audio;
  const { setIsAudioListOpen, isAudioListOpen } = editor;

  const rawTracks = creator.audioPreviewUrl?.startsWith('blob:')
    ? []
    : (creator.audioPreviewUrl || '')
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line, i) => {
          const pipeIdx = line.indexOf('|');
          if (pipeIdx > 0) {
            return {
              title: line.slice(0, pipeIdx).trim(),
              url: line.slice(pipeIdx + 1).trim(),
            };
          }
          return {
            title: i === 0 && creator.audioTitle ? creator.audioTitle : `Piste ${i + 1}`,
            url: line,
          };
        });
  const saveTracks = (nextTracks: Array<{ title: string; url: string }>) => {
    setIsPlayingAudio(false);
    setTrackIdx(0);
    // « | » sépare le titre de l'adresse
    const cleanTitle = (title: string) => title.replace(/\s*\|\s*/g, ' ').trim() || 'Extrait';
    const serialized = nextTracks.map((t) => `${cleanTitle(t.title)} | ${t.url.trim()}`).join('\n');
    setCreator((prev) => ({
      ...prev,
      audioPreviewUrl: serialized,
      audioTitle: nextTracks[0]?.title || prev.audioTitle,
    }));
  };
  return (
    <div className="rounded-xl bg-slate-950/75 border border-cyan-500/20 overflow-hidden">
      <button
        type="button"
        onClick={() => setIsAudioListOpen((o) => !o)}
        className="w-full px-2.5 py-1.5 flex items-center justify-between text-xs text-cyan-200 hover:bg-slate-900/70 transition cursor-pointer"
      >
        <span className="font-bold flex items-center gap-1.5 text-white">
          <span>Pistes MP3</span>
          <span className="px-1.5 py-0.5 rounded-md bg-cyan-500/15 text-cyan-300 font-mono text-[10px]">
            {rawTracks.length}
          </span>
        </span>
        <span className="text-cyan-400/80 text-[10px]">{isAudioListOpen ? '▲' : '▼'}</span>
      </button>
      {isAudioListOpen && (
        <div className="px-2 pb-2 pt-1 space-y-2 border-t border-cyan-500/15">
          {rawTracks.map((tr, idx) => (
            <div
              key={`tr-row-${idx}`}
              className="rounded-lg bg-slate-900/80 border border-cyan-500/15 p-1.5 space-y-1"
            >
              <div className="flex items-center gap-1">
                <span className="text-[10px] font-mono text-cyan-400/70 px-1 shrink-0">#{idx + 1}</span>
                <DraftInput
                  type="text"
                  value={tr.title}
                  onValueChange={(title) => {
                    const next = [...rawTracks];
                    next[idx] = { ...tr, title };
                    saveTracks(next);
                  }}
                  placeholder="Titre du morceau"
                  className="flex-1 min-w-0 px-1.5 py-0.5 rounded bg-slate-950 border border-cyan-500/20 text-xs text-white focus:outline-none focus:border-cyan-400"
                />
                <button
                  type="button"
                  onClick={() => saveTracks(rawTracks.filter((_, j) => j !== idx))}
                  className="px-1.5 py-0.5 rounded bg-rose-500/15 hover:bg-rose-500/30 text-rose-300 text-[10px] cursor-pointer shrink-0"
                >
                  ✕
                </button>
              </div>
              <input
                type="url"
                value={tr.url}
                onChange={(e) => {
                  const next = [...rawTracks];
                  next[idx] = { ...tr, url: e.target.value };
                  saveTracks(next);
                }}
                placeholder="https://.../*.mp3 (ou lien Drive/Dropbox)"
                className="w-full px-1.5 py-0.5 rounded bg-slate-950 border border-cyan-500/20 text-[11px] text-cyan-200/90 focus:outline-none focus:border-cyan-400"
              />
            </div>
          ))}
          <button
            type="button"
            onClick={() =>
              saveTracks([...rawTracks, { title: `Piste ${rawTracks.length + 1}`, url: 'https://' }])
            }
            className="w-full py-1 rounded-lg border border-dashed border-cyan-400/40 hover:border-cyan-300 hover:bg-cyan-500/10 text-cyan-300 text-[11px] font-semibold transition cursor-pointer"
          >
            + Ajouter une piste MP3
          </button>
        </div>
      )}
    </div>
  );
}
