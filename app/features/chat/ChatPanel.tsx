import { useUi } from '../../lib/i18n/useUi';
import type { PageDataState } from '../page/usePageData';
import type { PageModesState } from '../shell/usePageModes';
import type { ChatState } from './useChat';

interface ChatPanelProps {
  modes: PageModesState;
  page: PageDataState;
  chat: ChatState;
}

export function ChatPanel({ modes, page, chat }: ChatPanelProps) {
  const ui = useUi();
  const { isAdmin, isFromAbout } = modes;
  const { creator } = page;
  const {
    chatMode,
    setChatMode,
    canManagePrivate,
    privateClosedGlobally,
    chatMessages,
    handleClearChat,
    setIsChatOpen,
    handleDeleteChatMessage,
    chatEndRef,
    handleSendChat,
    sendChatText,
    chatAuthor,
    setChatAuthor,
    chatInput,
    setChatInput,
    privateInput,
    setPrivateInput,
    privateSending,
    privateLoading,
    visitorPrivateMessages,
    visitorThreadClosed,
    privateThreads,
    selectedThreadId,
    threadMessages,
    refreshPrivateChat,
    handleSelectThread,
    handleSendPrivateMessage,
    handleToggleGlobalPrivateChat,
    handleToggleThreadClosed,
    handleDeletePrivateThread,
  } = chat;

  const selectedThread = privateThreads.find((t) => t.id === selectedThreadId) || null;
  const isVisitorLocked = privateClosedGlobally || visitorThreadClosed;
  const canModeratePublic = isAdmin || canManagePrivate;

  return (
    <div className="fixed bottom-3 left-3 z-50 w-[calc(100vw-1.5rem)] max-w-xs sm:max-w-sm rounded-2xl bg-slate-950/95 backdrop-blur-xl border border-cyan-400/40 shadow-2xl flex flex-col overflow-hidden">
      {/* EN-TÊTE DU CHAT */}
      <div className="px-3 py-2 bg-slate-900/80 border-b border-cyan-500/20 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className={`w-2 h-2 rounded-full shrink-0 ${
              chatMode === 'private' ? 'bg-violet-400' : 'bg-emerald-400'
            }`}
          />
          <span className="text-xs font-bold text-white truncate">
            {ui.channel} • {creator.handle}
          </span>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          {chatMode === 'public' && canModeratePublic && chatMessages.length > 1 && (
            <button
              type="button"
              onClick={handleClearChat}
              title="Vider le chat"
              className="px-2 py-1 rounded-lg bg-rose-500/15 hover:bg-rose-500/30 text-rose-300 text-xs font-semibold cursor-pointer"
            >
              Vider
            </button>
          )}
          {chatMode === 'private' && !isFromAbout && (
            <button
              type="button"
              onClick={refreshPrivateChat}
              title="Actualiser les messages privés"
              className="px-2 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-cyan-200 text-xs cursor-pointer"
            >
              ↻
            </button>
          )}
          <button
            type="button"
            onClick={() => setIsChatOpen(false)}
            title={ui.collapseChat}
            aria-label={ui.collapseChat}
            className="px-2 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-cyan-200 text-xs cursor-pointer"
          >
            —
          </button>
        </div>
      </div>

      {/* ONGLETS PUBLIC / PRIVÉ */}
      <div className="grid grid-cols-2 gap-1 p-1.5 bg-slate-900/55 border-b border-cyan-500/15">
        <button
          type="button"
          onClick={() => setChatMode('public')}
          className={`py-1 px-2 rounded-xl text-xs font-bold transition cursor-pointer ${
            chatMode === 'public'
              ? 'bg-cyan-500/20 text-cyan-100 border border-cyan-400/45'
              : 'text-slate-400 hover:text-white border border-transparent'
          }`}
        >
          🌐 Public
        </button>
        <button
          type="button"
          onClick={() => setChatMode('private')}
          className={`py-1 px-2 rounded-xl text-xs font-bold transition cursor-pointer flex items-center justify-center gap-1.5 ${
            chatMode === 'private'
              ? 'bg-violet-500/25 text-violet-100 border border-violet-400/50'
              : 'text-slate-400 hover:text-white border border-transparent'
          }`}
        >
          <span>🔒 Privé</span>
          {canManagePrivate && privateThreads.length > 0 && (
            <span className="px-1.5 py-0.2 rounded-full bg-violet-400/25 text-violet-100 font-mono text-[10px]">
              {privateThreads.length}
            </span>
          )}
        </button>
      </div>

      {chatMode === 'public' ? (
        <>
          <div className="max-h-52 overflow-y-auto px-3 py-2.5 space-y-2 text-xs">
            {chatMessages.map((msg) => (
              <div
                key={msg.id}
                className={`rounded-xl px-2.5 py-1.5 ${
                  msg.isCreator
                    ? 'bg-cyan-500/15 border border-cyan-400/30 text-cyan-50'
                    : 'bg-slate-900/90 border border-slate-700/60 text-slate-100'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-0.5">
                  <span
                    className={`font-bold text-xs truncate ${
                      msg.isCreator ? 'text-cyan-300' : 'text-slate-300'
                    }`}
                  >
                    {msg.author}
                  </span>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="text-xs text-slate-400">
                      {msg.id === 'welcome-1' ? ui.liveNow : msg.time}
                    </span>
                    {canModeratePublic && msg.id !== 'welcome-1' && (
                      <button
                        type="button"
                        onClick={() => handleDeleteChatMessage(msg.id)}
                        title="Supprimer ce message"
                        className="px-1.5 py-1 text-xs text-rose-300/80 hover:text-rose-200 cursor-pointer"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                </div>
                <p className="leading-snug break-words">
                  {msg.id === 'welcome-1' && !creator.chatWelcome ? ui.chatWelcome : msg.text}
                </p>
              </div>
            ))}
            <div ref={chatEndRef} />
          </div>

          {isFromAbout ? (
            <div className="p-2.5 border-t border-cyan-500/20 bg-slate-900/60 text-center text-xs text-cyan-200/80">
              {ui.previewOnly}
            </div>
          ) : (
            <form
              onSubmit={handleSendChat}
              className="p-2 border-t border-cyan-500/20 bg-slate-900/60 space-y-1.5"
            >
              <div className="flex flex-wrap gap-1">
                {ui.chatReplies.map((quick) => (
                  <button
                    key={quick}
                    type="button"
                    onClick={() => sendChatText(quick)}
                    className="px-1.5 py-1 rounded-full bg-slate-950/90 hover:bg-cyan-950 border border-cyan-500/25 hover:border-cyan-400/60 text-xs text-cyan-200 transition cursor-pointer"
                  >
                    {quick}
                  </button>
                ))}
              </div>
              <input
                type="text"
                value={chatAuthor}
                onChange={(e) => setChatAuthor(e.target.value)}
                maxLength={20}
                placeholder={canModeratePublic ? `Pseudo (${creator.handle})` : ui.nicknameOptional}
                aria-label={ui.nickname}
                className="w-full px-2.5 py-1 rounded-lg bg-slate-950 border border-cyan-500/20 text-xs text-cyan-100 focus:outline-none focus:border-cyan-400"
              />
              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  maxLength={180}
                  placeholder={ui.writeMessage}
                  aria-label={ui.message}
                  className="flex-1 min-w-0 px-2.5 py-1.5 rounded-xl bg-slate-950 border border-cyan-500/30 text-xs text-white focus:outline-none focus:border-cyan-400"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded-xl bg-linear-to-r from-blue-600 to-cyan-400 text-slate-950 font-bold text-xs cursor-pointer shrink-0 hover:brightness-110 transition"
                >
                  ➤
                </button>
              </div>
            </form>
          )}
        </>
      ) : canManagePrivate ? (
        /* VUE CRÉATEUR : BOÎTE DE RÉCEPTION DES DISCUSSIONS PRIVÉES (OUVRIR / FERMER / SUPPRIMER) */
        <div className="flex flex-col">
          {/* BARRE DE CONTRÔLE GLOBALE CRÉATEUR */}
          <div className="px-3 py-2 bg-slate-900/70 border-b border-violet-500/20 flex items-center justify-between gap-2 text-xs">
            <span className="text-slate-300 font-semibold truncate">
              {privateClosedGlobally ? '🔒 Privé fermé' : '🔓 Privé ouvert'}
            </span>
            <button
              type="button"
              onClick={handleToggleGlobalPrivateChat}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition cursor-pointer shrink-0 ${
                privateClosedGlobally
                  ? 'bg-emerald-500/20 hover:bg-emerald-500/30 border-emerald-400/50 text-emerald-200'
                  : 'bg-rose-500/15 hover:bg-rose-500/25 border-rose-400/45 text-rose-200'
              }`}
            >
              {privateClosedGlobally ? 'Rouvrir tout' : 'Fermer tout'}
            </button>
          </div>

          {selectedThread ? (
            <>
              {/* EN-TÊTE DU FIL SÉLECTIONNÉ */}
              <div className="px-3 py-2 bg-slate-950/90 border-b border-white/10 flex items-center justify-between gap-1.5 text-xs">
                <button
                  type="button"
                  onClick={() => handleSelectThread(null)}
                  className="px-2 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-cyan-200 font-bold cursor-pointer shrink-0"
                >
                  ←
                </button>
                <span className="font-bold text-white truncate flex-1">{selectedThread.visitorName}</span>
                <button
                  type="button"
                  onClick={() => handleToggleThreadClosed(selectedThread.id, !selectedThread.isClosed)}
                  className={`px-2 py-1 rounded-lg text-[11px] font-bold border cursor-pointer shrink-0 ${
                    selectedThread.isClosed
                      ? 'bg-emerald-500/15 border-emerald-400/45 text-emerald-200'
                      : 'bg-amber-500/15 border-amber-400/45 text-amber-200'
                  }`}
                >
                  {selectedThread.isClosed ? '🔓 Rouvrir' : '🔒 Fermer'}
                </button>
                <button
                  type="button"
                  onClick={() => handleDeletePrivateThread(selectedThread.id)}
                  title="Supprimer cette discussion"
                  className="px-2 py-1 rounded-lg bg-rose-500/15 hover:bg-rose-500/30 border border-rose-400/40 text-rose-200 text-[11px] font-bold cursor-pointer shrink-0"
                >
                  🗑
                </button>
              </div>

              <div className="max-h-48 overflow-y-auto px-3 py-2.5 space-y-2 text-xs">
                {privateLoading && threadMessages.length === 0 ? (
                  <p className="text-center text-slate-400 py-4">Chargement...</p>
                ) : threadMessages.length === 0 ? (
                  <p className="text-center text-slate-400 py-4">Aucun message dans ce fil.</p>
                ) : (
                  threadMessages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`rounded-xl px-2.5 py-1.5 ${
                        msg.isCreator
                          ? 'bg-violet-500/20 border border-violet-400/40 text-violet-50'
                          : 'bg-slate-900/90 border border-slate-700/60 text-slate-100'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-0.5">
                        <span
                          className={`font-bold text-xs truncate ${
                            msg.isCreator ? 'text-violet-200' : 'text-slate-300'
                          }`}
                        >
                          {msg.author}
                        </span>
                        <span className="text-[10px] text-slate-400 shrink-0">{msg.time}</span>
                      </div>
                      <p className="leading-snug break-words">{msg.text}</p>
                    </div>
                  ))
                )}
                <div ref={chatEndRef} />
              </div>

              <form
                onSubmit={handleSendPrivateMessage}
                className="p-2 border-t border-violet-500/20 bg-slate-900/60 flex gap-1.5"
              >
                <input
                  type="text"
                  value={privateInput}
                  onChange={(e) => setPrivateInput(e.target.value)}
                  maxLength={280}
                  placeholder={`Répondre à ${selectedThread.visitorName}...`}
                  className="flex-1 min-w-0 px-2.5 py-1.5 rounded-xl bg-slate-950 border border-violet-500/35 text-xs text-white focus:outline-none focus:border-violet-400"
                />
                <button
                  type="submit"
                  disabled={privateSending}
                  className="px-3 py-1.5 rounded-xl bg-linear-to-r from-violet-500 to-cyan-400 text-slate-950 font-bold text-xs cursor-pointer shrink-0 hover:brightness-110 disabled:opacity-50 transition"
                >
                  ➤
                </button>
              </form>
            </>
          ) : (
            <div className="max-h-60 overflow-y-auto p-2.5 space-y-2 text-xs">
              {privateLoading && privateThreads.length === 0 ? (
                <p className="text-center text-slate-400 py-6">Chargement des discussions...</p>
              ) : privateThreads.length === 0 ? (
                <div className="py-6 text-center space-y-1">
                  <p className="text-slate-300 font-semibold">Aucune discussion privée</p>
                  <p className="text-[11px] text-slate-400">
                    Les messages privés envoyés par tes visiteurs apparaîtront ici.
                  </p>
                </div>
              ) : (
                privateThreads.map((t) => (
                  <div
                    key={t.id}
                    className="rounded-xl bg-slate-900/90 border border-violet-500/25 hover:border-violet-400/55 p-2 flex items-center gap-2 transition"
                  >
                    <button
                      type="button"
                      onClick={() => handleSelectThread(t.id)}
                      className="flex-1 min-w-0 text-left cursor-pointer"
                    >
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-white truncate">{t.visitorName}</span>
                        <span
                          className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold shrink-0 ${
                            t.isClosed
                              ? 'bg-rose-500/20 text-rose-200 border border-rose-400/40'
                              : 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/40'
                          }`}
                        >
                          {t.isClosed ? 'Fermée' : 'Ouverte'}
                        </span>
                        <span className="text-[10px] text-slate-400 ml-auto shrink-0">{t.updatedAt}</span>
                      </div>
                      <p className="text-[11px] text-slate-300 truncate mt-0.5">
                        {t.lastMessage || `${t.messageCount} message(s)`}
                      </p>
                    </button>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleToggleThreadClosed(t.id, !t.isClosed)}
                        title={t.isClosed ? 'Rouvrir' : 'Fermer'}
                        className="px-1.5 py-1 rounded-lg bg-white/5 hover:bg-white/15 text-xs cursor-pointer"
                      >
                        {t.isClosed ? '🔓' : '🔒'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeletePrivateThread(t.id)}
                        title="Supprimer"
                        className="px-1.5 py-1 rounded-lg bg-rose-500/15 hover:bg-rose-500/30 text-rose-200 text-xs cursor-pointer"
                      >
                        🗑
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      ) : (
        /* VUE VISITEUR : FIL PRIVÉ 1-À-1 AVEC LE CRÉATEUR */
        <>
          <div className="px-3 py-1.5 bg-violet-950/35 border-b border-violet-500/20 text-[11px] text-violet-200/90">
            🔒 Seul {creator.handle} peut lire et répondre à cette discussion.
          </div>
          <div className="max-h-52 overflow-y-auto px-3 py-2.5 space-y-2 text-xs">
            {privateLoading && visitorPrivateMessages.length === 0 ? (
              <p className="text-center text-slate-400 py-4">Chargement...</p>
            ) : visitorPrivateMessages.length === 0 ? (
              <p className="text-center text-slate-400 py-4">
                Démarre une discussion privée avec {creator.handle}.
              </p>
            ) : (
              visitorPrivateMessages.map((msg) => (
                <div
                  key={msg.id}
                  className={`rounded-xl px-2.5 py-1.5 ${
                    msg.isCreator
                      ? 'bg-violet-500/20 border border-violet-400/40 text-violet-50'
                      : 'bg-slate-900/90 border border-slate-700/60 text-slate-100'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-0.5">
                    <span
                      className={`font-bold text-xs truncate ${
                        msg.isCreator ? 'text-violet-200' : 'text-slate-300'
                      }`}
                    >
                      {msg.author}
                    </span>
                    <span className="text-[10px] text-slate-400 shrink-0">{msg.time}</span>
                  </div>
                  <p className="leading-snug break-words">{msg.text}</p>
                </div>
              ))
            )}
            <div ref={chatEndRef} />
          </div>

          {isFromAbout ? (
            <div className="p-2.5 border-t border-violet-500/20 bg-slate-900/60 text-center text-xs text-cyan-200/80">
              {ui.previewOnly}
            </div>
          ) : isVisitorLocked ? (
            <div className="p-2.5 border-t border-violet-500/20 bg-slate-900/75 text-center text-xs text-rose-200/90 font-semibold">
              🔒 Discussion privée fermée par {creator.handle}.
            </div>
          ) : (
            <form
              onSubmit={handleSendPrivateMessage}
              className="p-2 border-t border-violet-500/20 bg-slate-900/60 space-y-1.5"
            >
              <input
                type="text"
                value={chatAuthor}
                onChange={(e) => setChatAuthor(e.target.value)}
                maxLength={20}
                placeholder={ui.nicknameOptional}
                aria-label={ui.nickname}
                className="w-full px-2.5 py-1 rounded-lg bg-slate-950 border border-violet-500/25 text-xs text-violet-100 focus:outline-none focus:border-violet-400"
              />
              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={privateInput}
                  onChange={(e) => setPrivateInput(e.target.value)}
                  maxLength={280}
                  placeholder={`Message privé à ${creator.handle}...`}
                  className="flex-1 min-w-0 px-2.5 py-1.5 rounded-xl bg-slate-950 border border-violet-500/35 text-xs text-white focus:outline-none focus:border-violet-400"
                />
                <button
                  type="submit"
                  disabled={privateSending}
                  className="px-3 py-1.5 rounded-xl bg-linear-to-r from-violet-500 to-cyan-400 text-slate-950 font-bold text-xs cursor-pointer shrink-0 hover:brightness-110 disabled:opacity-50 transition"
                >
                  ➤
                </button>
              </div>
            </form>
          )}
        </>
      )}
    </div>
  );
}
