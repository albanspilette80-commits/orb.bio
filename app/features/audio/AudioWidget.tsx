import { useUi } from '../../lib/i18n/useUi';
import type { PageLook } from '../page/pageLook';
import type { AudioState } from './useAudio';

interface AudioWidgetProps {
  audio: AudioState;
  look: PageLook;
}

export function AudioWidget({ audio, look }: AudioWidgetProps) {
  const ui = useUi();
  const {
    isAudioOpen,
    setIsAudioOpen,
    isPlayingAudio,
    activeAudioMedia,
    handleToggleAudio,
    activeTrackTitle,
    audioTrackList,
    setTrackIdx,
    trackIdx,
  } = audio;
  const { accentColor, bpmSeconds } = look;

  return (
    <div className="fixed bottom-12 left-3 z-40">
      {!isAudioOpen ? (
        <button
          type="button"
          onClick={() => setIsAudioOpen(true)}
          style={{
            borderColor: `${accentColor}70`,
            boxShadow: isPlayingAudio ? `0 0 16px ${accentColor}45` : `0 0 12px ${accentColor}22`,
            animationDuration: `${bpmSeconds}s`,
          }}
          className="bpm-star flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1.5 rounded-full bg-slate-950/90 hover:bg-slate-900 backdrop-blur-md border text-xs font-semibold text-cyan-100 transition cursor-pointer"
          aria-label={ui.openPlayer}
        >
          <span style={{ backgroundColor: accentColor }} className="w-2 h-2 rounded-full shrink-0" />
          <span>{isPlayingAudio ? ui.playing : 'Audio'}</span>
          <span className="text-xs" style={{ color: accentColor }}>
            {isPlayingAudio ? '⏸' : '▶'}
          </span>
        </button>
      ) : (
        <div
          style={{
            borderColor: `${accentColor}70`,
            boxShadow: isPlayingAudio ? `0 0 20px ${accentColor}38` : '0 8px 24px rgba(0,0,0,0.6)',
          }}
          className="w-72 sm:w-80 rounded-2xl bg-slate-950/95 backdrop-blur-xl border p-2.5 space-y-2"
        >
          <div className="flex items-center gap-2">
            {activeAudioMedia?.kind !== 'iframe' && (
              <button
                type="button"
                onClick={handleToggleAudio}
                style={{ backgroundColor: accentColor, animationDuration: `${bpmSeconds}s` }}
                className="bpm-star w-7 h-7 rounded-full text-slate-950 font-black text-xs flex items-center justify-center shrink-0 cursor-pointer hover:brightness-110 transition"
                aria-label={isPlayingAudio ? ui.pausePreview : ui.playPreview}
              >
                {isPlayingAudio ? '⏸' : '▶'}
              </button>
            )}

            <div className="flex-1 min-w-0 overflow-hidden">
              <div className={isPlayingAudio ? 'audio-marquee' : 'inline-flex whitespace-nowrap'}>
                <span className="text-xs font-bold text-white pr-8">{activeTrackTitle}</span>
                {isPlayingAudio && (
                  <span className="text-xs font-bold text-white pr-8" aria-hidden="true">
                    {activeTrackTitle}
                  </span>
                )}
              </div>
            </div>

            {audioTrackList.length > 1 && (
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    setTrackIdx((prev) => (prev - 1 + audioTrackList.length) % audioTrackList.length)
                  }
                  aria-label={ui.previousTrack}
                  className="p-1.5 rounded bg-white/5 hover:bg-white/15 text-cyan-200 text-xs cursor-pointer"
                >
                  ⏮
                </button>
                <span className="text-xs font-mono text-cyan-300">
                  {(trackIdx % audioTrackList.length) + 1}/{audioTrackList.length}
                </span>
                <button
                  type="button"
                  onClick={() => setTrackIdx((prev) => (prev + 1) % audioTrackList.length)}
                  aria-label={ui.nextTrack}
                  className="p-1.5 rounded bg-white/5 hover:bg-white/15 text-cyan-200 text-xs cursor-pointer"
                >
                  ⏭
                </button>
              </div>
            )}

            <div className="flex items-end gap-0.5 h-3 shrink-0" aria-hidden="true">
              <span
                style={{ backgroundColor: accentColor, animationDelay: '0s' }}
                className={`w-0.5 h-full rounded-full ${isPlayingAudio ? 'eq-bar' : 'opacity-40 h-1.5'}`}
              />
              <span
                style={{ backgroundColor: accentColor, animationDelay: '0.2s' }}
                className={`w-0.5 h-full rounded-full ${isPlayingAudio ? 'eq-bar' : 'opacity-40 h-2.5'}`}
              />
              <span
                style={{ backgroundColor: accentColor, animationDelay: '0.4s' }}
                className={`w-0.5 h-full rounded-full ${isPlayingAudio ? 'eq-bar' : 'opacity-40 h-1.5'}`}
              />
            </div>

            <button
              type="button"
              onClick={() => setIsAudioOpen(false)}
              title={ui.collapsePlayer}
              aria-label={ui.collapsePlayer}
              className="px-2 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-cyan-200 text-xs cursor-pointer shrink-0"
            >
              —
            </button>
          </div>
          {activeAudioMedia?.kind === 'iframe' && (
            <div className="rounded-xl overflow-hidden border border-cyan-500/25 bg-slate-900">
              <iframe
                src={activeAudioMedia.src}
                width="100%"
                height={Math.min(152, activeAudioMedia.height)}
                loading="lazy"
                allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                className="border-0 block"
                title={activeTrackTitle}
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
