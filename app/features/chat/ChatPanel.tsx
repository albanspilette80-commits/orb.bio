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
  } = chat;

  return (
    <div className="fixed bottom-3 left-3 z-50 w-[calc(100vw-1.5rem)] max-w-xs rounded-2xl bg-slate-950/95 backdrop-blur-xl border border-cyan-400/40 shadow-2xl flex flex-col overflow-hidden">
      <div className="px-3 py-2 bg-slate-900/80 border-b border-cyan-500/20 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
          <span className="text-xs font-bold text-white truncate">{ui.channel} • {creator.handle}</span>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          {isAdmin && chatMessages.length > 1 && (
            <button
              type="button"
              onClick={handleClearChat}
              title="Vider le chat"
              className="px-2 py-1 rounded-lg bg-rose-500/15 hover:bg-rose-500/30 text-rose-300 text-xs font-semibold cursor-pointer"
            >
              Vider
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
                <span className="text-xs text-slate-400">{msg.id === 'welcome-1' ? ui.liveNow : msg.time}</span>
                {isAdmin && msg.id !== 'welcome-1' && (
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
            <p className="leading-snug break-words">{msg.id === 'welcome-1' && !creator.chatWelcome ? ui.chatWelcome : msg.text}</p>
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
            placeholder={isAdmin ? `Pseudo (${creator.handle})` : ui.nicknameOptional}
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
    </div>
  );
}
