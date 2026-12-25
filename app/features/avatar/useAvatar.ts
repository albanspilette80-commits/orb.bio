import React, { useEffect, useRef, useState } from 'react';
import { uploadOrbMedia } from '../../lib/data/uploads';
import { parseAvatarUrls } from '../../lib/media';
import type { AuthState } from '../auth/useAuth';
import type { PageDataState } from '../page/usePageData';
import type { ShowToast } from '../shell/useToast';

interface AvatarParams {
  triggerToast: ShowToast;
  page: PageDataState;
  auth: AuthState;
}

export function useAvatar({ triggerToast, page, auth }: AvatarParams) {
  const { creator, setCreator } = page;
  const { authUser } = auth;

  const [avatarError, setAvatarError] = useState(false);
  const [avatarIdx, setAvatarIdx] = useState(0);
  const avatarBlobUrlRef = useRef<string | null>(null);
  const [avatarAuraColor, setAvatarAuraColor] = useState<string | null>(null);

  // AURA CAMÉLÉON : EXTRAIT LA COULEUR DOMINANTE DE L'AVATAR SUR UN MINI-CANVAS 16x16
  useEffect(() => {
    if (!creator.avatarUrl || avatarError) {
      setAvatarAuraColor(null);
      return;
    }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const c = document.createElement('canvas');
        c.width = 16;
        c.height = 16;
        const ctx = c.getContext('2d');
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, 16, 16);
        const data = ctx.getImageData(0, 0, 16, 16).data;
        let r = 0;
        let g = 0;
        let b = 0;
        let count = 0;
        for (let i = 0; i < data.length; i += 4) {
          if (data[i + 3] < 128) continue;
          r += data[i];
          g += data[i + 1];
          b += data[i + 2];
          count += 1;
        }
        if (count > 0) {
          setAvatarAuraColor(`rgba(${Math.round(r / count)}, ${Math.round(g / count)}, ${Math.round(b / count)}, 0.42)`);
        }
      } catch {
        setAvatarAuraColor(null);
      }
    };
    img.onerror = () => setAvatarAuraColor(null);
    img.src = creator.avatarUrl;
  }, [creator.avatarUrl, avatarError]);

  const avatarUploadSeqRef = useRef(0);
  const handleAvatarFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      triggerToast('Format non supporté (PNG, JPG, WebP ou GIF uniquement)');
      return;
    }
    const MAX_AVATAR_BYTES = 8 * 1024 * 1024; // 8 Mo max pour préserver la fluidité mobile
    if (file.size > MAX_AVATAR_BYTES) {
      triggerToast('Image/GIF trop lourd (max 8 Mo)');
      return;
    }
    if (authUser) {
      // L'image actuelle reste en place tant que la nouvelle n'est pas envoyée
      const uploadSeq = ++avatarUploadSeqRef.current;
      triggerToast('Upload image vers le cloud…');
      uploadOrbMedia(authUser.id, file, 'avatars').then((res) => {
        if (uploadSeq !== avatarUploadSeqRef.current) return;
        if (res.url) {
          setAvatarError(false);
          setCreator((prev) => ({ ...prev, avatarUrl: res.url }));
          triggerToast('Avatar sauvegardé dans le cloud ✓');
        } else {
          triggerToast(res.error || 'Échec de sauvegarde image (réessaie).');
        }
      });
      return;
    }
    if (avatarBlobUrlRef.current) {
      URL.revokeObjectURL(avatarBlobUrlRef.current);
    }
    const objUrl = URL.createObjectURL(file);
    avatarBlobUrlRef.current = objUrl;
    setAvatarError(false);
    setCreator((prev) => ({ ...prev, avatarUrl: objUrl }));
    triggerToast(file.type === 'image/gif' ? 'GIF animé chargé sur l’étoile !' : 'Avatar de l’étoile mis à jour !');
  };

  const avatarUrlList = parseAvatarUrls(creator.avatarUrl);

  useEffect(() => {
    if (avatarUrlList.length <= 1) {
      setAvatarIdx(0);
      return;
    }
    const id = window.setInterval(() => {
      setAvatarIdx((prev) => (prev + 1) % avatarUrlList.length);
    }, 6000);
    return () => window.clearInterval(id);
  }, [avatarUrlList.length]);

  const normalizedAvatarUrl =
    avatarUrlList.length > 0 ? avatarUrlList[avatarIdx % avatarUrlList.length] : '';

  useEffect(() => {
    setAvatarError(false);
  }, [normalizedAvatarUrl]);

  const hasValidAvatar = Boolean(normalizedAvatarUrl && !avatarError);

  useEffect(
    () => () => {
      if (avatarBlobUrlRef.current) URL.revokeObjectURL(avatarBlobUrlRef.current);
    },
    []
  );

  return {
    setAvatarError,
    setAvatarIdx,
    avatarAuraColor,
    handleAvatarFileChange,
    normalizedAvatarUrl,
    hasValidAvatar,
  };
}

export type AvatarState = ReturnType<typeof useAvatar>;
