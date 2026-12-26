import { useEffect, useRef } from 'react';
import { uploadOrbMedia } from '../../lib/data/uploads';
import type { AuthState } from '../auth/useAuth';
import type { AvatarState } from '../avatar/useAvatar';
import type { PageDataState } from '../page/usePageData';
import type { ShowToast } from '../shell/useToast';
import type { EditorState } from './useEditor';

interface AvatarListEditorProps {
  triggerToast: ShowToast;
  page: PageDataState;
  auth: AuthState;
  avatar: AvatarState;
  editor: EditorState;
}

export function AvatarListEditor({ triggerToast, page, auth, avatar, editor }: AvatarListEditorProps) {
  const { creator, setCreator } = page;
  const { authUser } = auth;
  const { setAvatarError, setAvatarIdx } = avatar;
  const { setIsAvatarListOpen, isAvatarListOpen } = editor;
  const demoBlobUrlsRef = useRef<string[]>([]);

  useEffect(
    () => () => {
      for (const u of demoBlobUrlsRef.current) URL.revokeObjectURL(u);
      demoBlobUrlsRef.current = [];
    },
    []
  );

  const splitAvatarList = (raw?: string) =>
    (raw || '')
      .split(/\r?\n/)
      .map((s) => s.trim())
      .filter((s) => Boolean(s) && !s.startsWith('data:'));

  const rawAvatars = splitAvatarList(creator.avatarUrl);
  const updateAvatars = (nextList: string[]) => {
    setAvatarError(false);
    setAvatarIdx(0);
    setCreator((prev) => ({ ...prev, avatarUrl: nextList.join('\n') }));
  };
  const appendAvatar = (url: string) => {
    setAvatarError(false);
    setAvatarIdx(0);
    setCreator((prev) => ({
      ...prev,
      avatarUrl: [...splitAvatarList(prev.avatarUrl), url].join('\n'),
    }));
  };
  return (
    <div className="rounded-xl bg-slate-950/75 border border-cyan-500/20 overflow-hidden">
      <button
        type="button"
        onClick={() => setIsAvatarListOpen((o) => !o)}
        className="w-full px-2.5 py-1.5 flex items-center justify-between text-xs text-cyan-200 hover:bg-slate-900/70 transition cursor-pointer"
      >
        <span className="font-bold flex items-center gap-1.5 text-white">
          <span>Images / GIFs</span>
          <span className="px-1.5 py-0.5 rounded-md bg-cyan-500/15 text-cyan-300 font-mono text-[10px]">
            {rawAvatars.length}
          </span>
        </span>
        <span className="text-cyan-400/80 text-[10px]">{isAvatarListOpen ? '▲' : '▼'}</span>
      </button>
      {isAvatarListOpen && (
        <div className="px-2 pb-2 pt-1 space-y-1.5 border-t border-cyan-500/15">
          {rawAvatars.map((u, idx) => (
            <div key={`av-row-${idx}`} className="flex items-center gap-1">
              <span className="text-[10px] font-mono text-cyan-400/70 px-1 shrink-0">#{idx + 1}</span>
              {u.startsWith('blob:') ? (
                <span className="flex-1 min-w-0 px-2 py-1 rounded-lg bg-slate-900 border border-cyan-500/20 text-[11px] text-cyan-200/80 truncate">
                  Image locale (aperçu)
                </span>
              ) : (
                <input
                  type="url"
                  value={u}
                  onChange={(e) => {
                    const next = [...rawAvatars];
                    next[idx] = e.target.value;
                    updateAvatars(next);
                  }}
                  placeholder="https://..."
                  className="flex-1 min-w-0 px-2 py-1 rounded-lg bg-slate-900 border border-cyan-500/20 text-[11px] text-cyan-100 focus:outline-none focus:border-cyan-400"
                />
              )}
              <button
                type="button"
                onClick={() => updateAvatars(rawAvatars.filter((_, j) => j !== idx))}
                className="px-1.5 py-1 rounded bg-rose-500/15 hover:bg-rose-500/30 text-rose-300 text-[10px] cursor-pointer shrink-0"
              >
                ✕
              </button>
            </div>
          ))}
          <div className="flex gap-1.5 pt-0.5">
            <label className="flex-1 py-1.5 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/35 border border-cyan-400/50 text-cyan-100 text-[11px] font-bold text-center transition cursor-pointer">
              + Importer image / GIF
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif,image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  e.target.value = '';
                  if (!file) return;
                  if (!file.type.startsWith('image/')) {
                    triggerToast('Format non supporté (PNG, JPG, WebP ou GIF uniquement)');
                    return;
                  }
                  const MAX_AVATAR_BYTES = 8 * 1024 * 1024;
                  if (file.size > MAX_AVATAR_BYTES) {
                    triggerToast('Image/GIF trop lourd (max 8 Mo)');
                    return;
                  }
                  if (authUser) {
                    triggerToast('Envoi de l’image en cours…');
                    uploadOrbMedia(authUser.id, file, 'avatars').then((res) => {
                      if (res.url) {
                        appendAvatar(res.url);
                        triggerToast('Image / GIF ajouté ✓');
                      } else {
                        triggerToast(res.error || 'Échec de l’envoi');
                      }
                    });
                  } else {
                    const objUrl = URL.createObjectURL(file);
                    demoBlobUrlsRef.current.push(objUrl);
                    appendAvatar(objUrl);
                    triggerToast('Image ajoutée (mode démo)');
                  }
                }}
              />
            </label>
            <button
              type="button"
              onClick={() => updateAvatars([...rawAvatars, 'https://'])}
              className="px-2.5 py-1.5 rounded-lg border border-dashed border-cyan-400/40 hover:border-cyan-300 hover:bg-cyan-500/10 text-cyan-300 text-[10px] font-semibold transition cursor-pointer shrink-0"
            >
              + URL
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
