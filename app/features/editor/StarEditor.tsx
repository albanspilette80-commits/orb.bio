import type React from 'react';
import { CosmicSelect } from '../../components/ui/CosmicSelect';
import { useUi } from '../../lib/i18n/useUi';
import { ACCENT_COLOR_PRESETS, STAR_SHAPES } from '../../lib/options';
import { localStore, storageKeys } from '../../lib/storage';
import { SPACE_THEME_ENTRIES } from '../../lib/themes';
import type { AudioState } from '../audio/useAudio';
import type { AuthState } from '../auth/useAuth';
import type { AvatarState } from '../avatar/useAvatar';
import type { ChatState } from '../chat/useChat';
import type { PageLook } from '../page/pageLook';
import type { PageDataState } from '../page/usePageData';
import type { ProState } from '../pro/usePro';
import type { ShowToast } from '../shell/useToast';
import { AudioEditor } from './AudioEditor';
import { AvatarListEditor } from './AvatarListEditor';
import { BookingChannelField } from './BookingChannelField';
import { DailyNotesEditor } from './DailyNotesEditor';
import type { EditorState } from './useEditor';

interface StarEditorProps {
  triggerToast: ShowToast;
  page: PageDataState;
  auth: AuthState;
  pro: ProState;
  avatar: AvatarState;
  audio: AudioState;
  editor: EditorState;
  chat: ChatState;
  look: PageLook;
}

export function StarEditor({
  triggerToast,
  page,
  auth,
  pro,
  avatar,
  audio,
  editor,
  chat,
  look,
}: StarEditorProps) {
  const ui = useUi();
  const { creator, setCreator } = page;
  const { hasProAccess } = pro;
  const { setAvatarError, hasValidAvatar, normalizedAvatarUrl, handleAvatarFileChange } = avatar;
  const { setChatMessages } = chat;
  const { accentColor, bpmSeconds } = look;

  return (
    <div
      style={
        {
          borderColor: `${accentColor}88`,
          background: `linear-gradient(145deg, ${accentColor}26 0%, rgba(15, 23, 42, 0.92) 55%, ${accentColor}14 100%)`,
          animationDuration: `${bpmSeconds}s`,
          '--star-glow-soft': `${accentColor}44`,
          '--star-glow-strong': `${accentColor}90`,
          '--star-glow-inner': `${accentColor}22`,
        } as React.CSSProperties
      }
      className="editor-star-glow rounded-2xl border p-3.5 space-y-3"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-extrabold tracking-wide text-white">{ui.star}</span>
        {Boolean(creator.avatarUrl?.trim()) && (
          <button
            type="button"
            onClick={() => {
              setAvatarError(false);
              setCreator((prev) => ({ ...prev, avatarUrl: '' }));
              triggerToast('Image de l’étoile retirée');
            }}
            className="text-[11px] text-rose-300 hover:underline cursor-pointer"
          >
            {ui.removeImage}
          </button>
        )}
      </div>

      <div className="flex items-center gap-2.5">
        <div className="w-10 h-10 rounded-full p-0.5 bg-linear-to-br from-cyan-300 to-blue-600 shrink-0">
          <div className="w-full h-full rounded-full bg-slate-950 flex items-center justify-center overflow-hidden text-[10px] font-black text-cyan-200">
            {hasValidAvatar ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={normalizedAvatarUrl}
                alt={creator.handle}
                onError={() => setAvatarError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              creator.shortName
            )}
          </div>
        </div>
        <label className="flex-1 py-1.5 px-2.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/40 text-cyan-200 text-xs font-semibold text-center transition cursor-pointer">
          {ui.uploadImage}
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif,image/*"
            onChange={handleAvatarFileChange}
            className="hidden"
          />
        </label>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <div className="col-span-2 space-y-1">
          <span className="text-[11px] font-bold text-slate-200">{ui.accountName}</span>
          <input
            type="text"
            value={creator.handle}
            maxLength={32}
            onChange={(e) => setCreator((prev) => ({ ...prev, handle: e.target.value }))}
            placeholder="@monpseudo"
            aria-label={ui.accountName}
            className="w-full px-2.5 py-1.5 rounded-xl bg-slate-950 border border-cyan-500/30 text-xs text-white focus:outline-none focus:border-cyan-400"
          />
        </div>
        <div className="space-y-1">
          <span className="text-[11px] font-bold text-slate-200">{ui.initials}</span>
          <input
            type="text"
            value={creator.shortName}
            maxLength={4}
            onChange={(e) =>
              setCreator((prev) => ({
                ...prev,
                shortName: e.target.value.toUpperCase().slice(0, 4),
              }))
            }
            placeholder="ORB"
            aria-label={ui.initials}
            title="Initiales dans l'étoile (4 caractères max)"
            className="w-full px-2 py-1.5 rounded-xl bg-slate-950 border border-cyan-500/30 text-xs text-center font-mono font-bold uppercase text-cyan-200 focus:outline-none focus:border-cyan-400"
          />
        </div>
      </div>

      {/* ACCORDÉON MULTI-IMAGES / GIFS (COMME LES LIENS DES PLANÈTES) */}
      <AvatarListEditor triggerToast={triggerToast} page={page} auth={auth} avatar={avatar} editor={editor} />

      <div className="pt-1.5 border-t border-white/10 space-y-1.5">
        <span className="text-xs font-bold tracking-wide text-white">{ui.spaceTheme}</span>
        <CosmicSelect
          label={ui.spaceTheme}
          value={creator.spaceTheme || 'cyber'}
          options={SPACE_THEME_ENTRIES.map(([key, val]) => ({ value: key, label: val.label }))}
          onChange={(v) =>
            setCreator((prev) => ({
              ...prev,
              spaceTheme: v,
            }))
          }
          className="w-full px-2.5 py-1.5 rounded-xl bg-slate-950 border border-cyan-500/30 text-xs text-white"
        />
      </div>

      <div className="pt-1.5 border-t border-white/10 space-y-1.5">
        <span className="text-xs font-bold tracking-wide text-white">{ui.starShape}</span>
        <CosmicSelect
          label={ui.starShape}
          value={creator.starShape || 'circle'}
          options={STAR_SHAPES.map((value) => ({ value, label: ui.starShapes[value] }))}
          onChange={(v) => setCreator((prev) => ({ ...prev, starShape: v }))}
          className="w-full px-2.5 py-1.5 rounded-xl bg-slate-950 border border-cyan-500/30 text-xs text-white"
        />
        <div className="flex items-center justify-between pt-0.5">
          <span className="text-xs font-semibold text-slate-200">{ui.accentColor}</span>
          <div className="flex items-center gap-1.5">
            {ACCENT_COLOR_PRESETS.map((col) => (
              <button
                key={col}
                type="button"
                onClick={() => setCreator((prev) => ({ ...prev, accentColor: col }))}
                style={{ backgroundColor: col }}
                aria-label={`Couleur ${col}`}
                className={`w-6 h-6 rounded-full cursor-pointer transition ${
                  accentColor === col ? 'ring-2 ring-white scale-110' : 'opacity-75 hover:opacity-100'
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      {hasProAccess && <BookingChannelField page={page} />}
      {hasProAccess && (
        <div className="pt-1.5 border-t border-white/10 space-y-1">
          <label htmlFor="support-url" className="text-xs font-bold tracking-wide text-white">
            Lien de soutien (0 % de commission)
          </label>
          <input
            id="support-url"
            type="url"
            value={creator.supportUrl ?? ''}
            onChange={(e) => setCreator((prev) => ({ ...prev, supportUrl: e.target.value || undefined }))}
            placeholder="Ton lien Stripe, PayPal ou Ko-fi"
            className="w-full px-2 py-1 rounded-xl bg-slate-950 border border-cyan-500/25 text-[11px] text-cyan-100 focus:outline-none focus:border-cyan-400"
          />
        </div>
      )}

      <div className="pt-1.5 border-t border-white/10 space-y-1">
        <div className="flex justify-between text-xs">
          <span className="font-bold tracking-wide text-white">Tempo de l’étoile (BPM)</span>
          <span className="font-mono text-cyan-300">{creator.bpm || 90} BPM</span>
        </div>
        <input
          type="range"
          min="60"
          max="160"
          step="2"
          aria-label="Tempo de l’étoile (BPM)"
          value={creator.bpm || 90}
          onChange={(e) => setCreator((prev) => ({ ...prev, bpm: parseInt(e.target.value, 10) }))}
          className="w-full accent-cyan-400 cursor-pointer"
        />
      </div>

      <div className="pt-1.5 border-t border-white/10 space-y-1.5">
        <span className="text-xs font-bold tracking-wide text-white">Message d’accueil du Chat</span>
        <input
          type="text"
          value={creator.chatWelcome ?? 'Bienvenue dans mon univers ! Laisse un message ici ✨'}
          onChange={(e) => {
            const nextWelcome = e.target.value;
            setCreator((prev) => ({ ...prev, chatWelcome: nextWelcome }));
            setChatMessages((prev) => {
              const updated = prev.map((m) =>
                m.id === 'welcome-1' ? { ...m, text: nextWelcome || 'Bienvenue !' } : m
              );
              localStore.setJson(storageKeys.chat(creator.handle), updated);
              return updated;
            });
          }}
          maxLength={140}
          placeholder="Message de bienvenue dans le chat..."
          aria-label="Message d’accueil du Chat"
          className="w-full px-2.5 py-1 rounded-xl bg-slate-950 border border-cyan-500/25 text-xs text-white focus:outline-none focus:border-cyan-400"
        />
      </div>

      <div className="pt-1.5 border-t border-white/10 space-y-1.5">
        <DailyNotesEditor page={page} />
      </div>

      <AudioEditor triggerToast={triggerToast} page={page} audio={audio} editor={editor} />
    </div>
  );
}
