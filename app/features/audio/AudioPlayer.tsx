import type { AudioState } from './useAudio';

interface AudioPlayerProps {
  audio: AudioState;
}

export function AudioPlayer({ audio }: AudioPlayerProps) {
  const { audioRef, directAudioSrc, audioTrackList, setTrackIdx, setIsPlayingAudio } = audio;

  return (
    <audio
      ref={audioRef}
      src={directAudioSrc}
      preload="metadata"
      playsInline
      onEnded={() => {
        if (audioTrackList.length > 1) {
          setTrackIdx((prev) => (prev + 1) % audioTrackList.length);
        } else {
          setIsPlayingAudio(false);
        }
      }}
    />
  );
}
