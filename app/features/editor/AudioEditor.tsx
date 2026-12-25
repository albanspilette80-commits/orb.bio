import { useUi } from '../../lib/i18n/useUi';
import type { AudioState } from '../audio/useAudio';
import type { PageDataState } from '../page/usePageData';
import type { ShowToast } from '../shell/useToast';
import { TrackListEditor } from './TrackListEditor';
import type { EditorState } from './useEditor';

interface AudioEditorProps {
  triggerToast: ShowToast;
  page: PageDataState;
  audio: AudioState;
  editor: EditorState;
}

export function AudioEditor({ triggerToast, page, audio, editor }: AudioEditorProps) {
  const ui = useUi();
  const { creator, setCreator } = page;
  const { setIsPlayingAudio, setIsAudioOpen, audioBlobUrlRef, handleAudioFileChange } = audio;

  return (
    <div className="pt-1.5 border-t border-white/10 space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-bold tracking-wide text-white">{ui.audioPreview}</span>
        {creator.audioPreviewUrl && (
          <button
            type="button"
            onClick={() => {
              setIsPlayingAudio(false);
              setIsAudioOpen(false);
              if (audioBlobUrlRef.current) {
                URL.revokeObjectURL(audioBlobUrlRef.current);
                audioBlobUrlRef.current = null;
              }
              setCreator((prev) => ({ ...prev, audioPreviewUrl: '', audioTitle: '' }));
              triggerToast('Extrait audio supprimé');
            }}
            className="text-[10px] text-rose-300 hover:underline cursor-pointer"
          >
            {ui.remove}
          </button>
        )}
      </div>
      <label className="w-full py-1.5 px-2.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/40 text-cyan-200 text-xs font-semibold text-center transition cursor-pointer block">
        {ui.uploadAudio}
        <input
          type="file"
          accept="audio/mpeg,audio/mp3,audio/wav,audio/ogg,audio/mp4,audio/aac,audio/*"
          onChange={handleAudioFileChange}
          className="hidden"
        />
      </label>
      {/* ACCORDÉON MULTI-PISTES MP3 (COMME LES LIENS DES PLANÈTES) */}
      <TrackListEditor page={page} audio={audio} editor={editor} />
    </div>
  );
}
