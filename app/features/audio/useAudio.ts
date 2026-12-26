import React, { useEffect, useMemo, useRef, useState } from 'react';
import { uploadOrbMedia } from '../../lib/data/uploads';
import { parseAudioTracks, resolveMediaEmbed } from '../../lib/media';
import type { AuthState } from '../auth/useAuth';
import type { PageDataState } from '../page/usePageData';
import type { ShowToast } from '../shell/useToast';

interface AudioParams {
  triggerToast: ShowToast;
  page: PageDataState;
  auth: AuthState;
}

export function useAudio({ triggerToast, page, auth }: AudioParams) {
  const { creator, setCreator } = page;
  const { authUser } = auth;

  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [isAudioOpen, setIsAudioOpen] = useState(false);
  const [trackIdx, setTrackIdx] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioBlobUrlRef = useRef<string | null>(null);

  const audioTrackList = useMemo(
    () => parseAudioTracks(creator.audioPreviewUrl, creator.audioTitle),
    [creator.audioPreviewUrl, creator.audioTitle]
  );

  const activeTrack =
    audioTrackList.length > 0 ? audioTrackList[trackIdx % audioTrackList.length] : null;
  const normalizedAudioUrl = activeTrack?.url || '';
  const activeAudioMedia = useMemo(() => resolveMediaEmbed(normalizedAudioUrl), [normalizedAudioUrl]);
  const directAudioSrc = activeAudioMedia?.kind === 'audio' ? activeAudioMedia.src : '';
  const activeTrackTitle = activeTrack?.title || creator.audioTitle || 'Extrait exclusif';

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const wasPlaying = isPlayingAudio;
    audio.pause();
    if (normalizedAudioUrl) {
      audio.load();
      if (wasPlaying) {
        audio.play().catch(() => setIsPlayingAudio(false));
      }
    } else {
      setIsPlayingAudio(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [normalizedAudioUrl]);

  const handleAudioFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('audio/') && !/\.(mp3|wav|m4a|ogg|aac)$/i.test(file.name)) {
      triggerToast('Format non supporté (MP3, WAV, M4A, OGG ou AAC uniquement)');
      return;
    }
    const MAX_AUDIO_BYTES = 15 * 1024 * 1024; // 15 Mo max pour préserver la fluidité mobile
    if (file.size > MAX_AUDIO_BYTES) {
      triggerToast('Fichier audio trop lourd (max 15 Mo)');
      return;
    }
    const cleanName = file.name.replace(/\.[^/.]+$/, '');
    if (authUser) {
      // La piste actuelle reste en place tant que la nouvelle n'est pas envoyée
      triggerToast('Upload audio vers le cloud…');
      uploadOrbMedia(authUser.id, file, 'audio').then((res) => {
        if (res.url) {
          setIsPlayingAudio(false);
          setCreator((prev) => ({
            ...prev,
            audioPreviewUrl: `${cleanName} | ${res.url}`,
            audioTitle: cleanName,
          }));
          triggerToast('Audio sauvegardé dans le cloud ✓');
        } else {
          triggerToast(res.error || 'Échec de sauvegarde audio (réessaie).');
        }
      });
      return;
    }
    if (audioBlobUrlRef.current) {
      URL.revokeObjectURL(audioBlobUrlRef.current);
    }
    const objUrl = URL.createObjectURL(file);
    audioBlobUrlRef.current = objUrl;
    setIsPlayingAudio(false);
    setCreator((prev) => ({
      ...prev,
      audioPreviewUrl: objUrl,
      audioTitle: prev.audioTitle || cleanName,
    }));
    triggerToast(`Audio "${cleanName}" prêt à la lecture !`);
  };

  const handleToggleAudio = async () => {
    const audio = audioRef.current;
    if (!audio || !normalizedAudioUrl) return;
    if (isPlayingAudio) {
      audio.pause();
      setIsPlayingAudio(false);
    } else {
      try {
        if (audio.readyState === 0) {
          audio.load();
        }
        await audio.play();
        setIsPlayingAudio(true);
      } catch {
        triggerToast('Lien MP3 non lisible (utilise un lien .mp3 direct ou importe le fichier)');
      }
    }
  };

  useEffect(
    () => () => {
      if (audioBlobUrlRef.current) URL.revokeObjectURL(audioBlobUrlRef.current);
    },
    []
  );

  return {
    isPlayingAudio,
    setIsPlayingAudio,
    isAudioOpen,
    setIsAudioOpen,
    trackIdx,
    setTrackIdx,
    audioRef,
    audioBlobUrlRef,
    audioTrackList,
    normalizedAudioUrl,
    activeAudioMedia,
    directAudioSrc,
    activeTrackTitle,
    handleAudioFileChange,
    handleToggleAudio,
  };
}

export type AudioState = ReturnType<typeof useAudio>;
