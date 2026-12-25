import Link from 'next/link';
import { useUi } from '../../lib/i18n/useUi';
import type { ChatState } from '../chat/useChat';
import type { ProState } from '../pro/usePro';

interface PageFooterProps {
  pageSlug: string;
  pro: ProState;
  chat: ChatState;
}

export function PageFooter({ pageSlug, pro, chat }: PageFooterProps) {
  const ui = useUi();
  const { hasProAccess } = pro;
  const { setIsChatOpen, chatMessages } = chat;

  return (
    <footer className="relative z-20 w-full px-3 sm:px-6 pb-3 pt-2">
      <div className="max-w-4xl mx-auto flex items-center justify-between sm:justify-center gap-2 relative">
        <button
          type="button"
          onClick={() => setIsChatOpen(true)}
          className="sm:fixed sm:bottom-3 sm:left-3 sm:z-40 flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1.5 rounded-full bg-slate-950/90 hover:bg-slate-900 backdrop-blur-md border border-cyan-400/40 text-xs font-semibold text-cyan-100 shadow-[0_0_14px_rgba(0,240,255,0.18)] transition cursor-pointer shrink-0"
          aria-label="Ouvrir le canal de discussion"
        >
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
          <span>{ui.chat}</span>
          <span className="px-1.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 font-mono text-[10px]">
            {chatMessages.length}
          </span>
        </button>

        {(!hasProAccess || pageSlug === 'home') && (
          <Link
            href="/about"
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full bg-slate-950/85 hover:bg-slate-900 border border-cyan-400/35 text-[10px] sm:text-[11px] font-semibold text-cyan-200/90 hover:text-white transition shadow-md whitespace-nowrap"
          >
            <span className="w-4 h-4 rounded-md overflow-hidden shrink-0 inline-flex items-center justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/orb-icon.jpg" alt="" aria-hidden="true" className="w-full h-full object-cover scale-125 brightness-110 contrast-110" />
            </span>
            <span>
              Propulsé par <strong className="text-white">ORB</strong> →
            </span>
          </Link>
        )}

      </div>
    </footer>
  );
}
