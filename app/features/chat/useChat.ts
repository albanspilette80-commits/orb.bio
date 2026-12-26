import React, { useEffect, useRef, useState } from 'react';
import { deleteRemoteChatMessage, loadRemoteChatMessages, postRemoteChatMessage } from '../../lib/data/chat';
import { useUi } from '../../lib/i18n/useUi';
import { localStore, storageKeys } from '../../lib/storage';
import type { ChatMessage } from '../../lib/types';
import type { PageAccessState } from '../auth/usePageAccess';
import type { PageDataState } from '../page/usePageData';
import type { PageModesState } from '../shell/usePageModes';
import type { ShowToast } from '../shell/useToast';

interface ChatParams {
  pageSlug: string;
  triggerToast: ShowToast;
  modes: PageModesState;
  page: PageDataState;
  access: PageAccessState;
}

export function useChat({ pageSlug, triggerToast, modes, page, access }: ChatParams) {
  const ui = useUi();
  const { isFromAbout } = modes;
  const { creator } = page;
  const { canEdit, isPageOwner, isSuperAdmin } = access;

  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatAuthor, setChatAuthor] = useState('');
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() => [
    {
      id: 'welcome-1',
      author: creator.handle,
      text: creator.chatWelcome || 'Bienvenue dans mon univers ! Laisse un message ici ✨',
      time: 'En direct',
      isCreator: true,
    },
  ]);
  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const lastChatSentRef = useRef<number>(0);

  useEffect(() => {
    const saved = localStore.getJson<ChatMessage[]>(storageKeys.chat(creator.handle));
    if (Array.isArray(saved) && saved.length > 0) {
      setChatMessages(saved);
    } else {
      setChatMessages([
        {
          id: 'welcome-1',
          author: creator.handle,
          text: creator.chatWelcome || 'Bienvenue dans mon univers ! Laisse un message ici ✨',
          time: 'En direct',
          isCreator: true,
        },
      ]);
    }
  }, [pageSlug, creator.handle, creator.chatWelcome]);

  useEffect(() => {
    if (isChatOpen) {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatMessages, isChatOpen]);

  const sendChatText = (rawText: string) => {
    const cleanText = rawText.trim();
    if (!cleanText || isFromAbout) return;
    const isCreator = canEdit && (isPageOwner || isSuperAdmin);
    const nowMsVal = Date.now();
    if (!isCreator && nowMsVal - lastChatSentRef.current < 2000) {
      triggerToast(ui.chatTooFast);
      return;
    }
    lastChatSentRef.current = nowMsVal;
    const author = isCreator ? creator.handle : chatAuthor.trim() || 'Visiteur';
    postRemoteChatMessage(pageSlug, author, cleanText, isCreator).catch(() => {});
    const now = new Date();
    const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const nextMsg: ChatMessage = { id: `msg-${nowMsVal}`, author, text: cleanText, time, isCreator };
    setChatMessages((prev) => {
      const updated = [...prev.slice(-39), nextMsg];
      localStore.setJson(storageKeys.chat(creator.handle), updated);
      return updated;
    });
    setChatInput('');
  };

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    sendChatText(chatInput);
  };

  const handleDeleteChatMessage = (msgId: string) => {
    deleteRemoteChatMessage(msgId).catch(() => {});
    setChatMessages((prev) => {
      const updated = prev.filter((m) => m.id !== msgId);
      localStore.setJson(storageKeys.chat(creator.handle), updated);
      return updated;
    });
  };

  const handleClearChat = () => {
    const welcome: ChatMessage = {
      id: 'welcome-1',
      author: creator.handle,
      text: creator.chatWelcome || 'Bienvenue dans mon univers ! Laisse un message ici ✨',
      time: 'En direct',
      isCreator: true,
    };
    setChatMessages([welcome]);
    localStore.setJson(storageKeys.chat(creator.handle), [welcome]);
    triggerToast('Chat réinitialisé');
  };

  // Chargement des messages Chat depuis Supabase (partagés entre tous les visiteurs)
  useEffect(() => {
    let cancelled = false;
    loadRemoteChatMessages(pageSlug).then((remoteMsgs) => {
      if (cancelled || remoteMsgs.length === 0) return;
      setChatMessages((prev) => {
        const welcome = prev.find((m) => m.id === 'welcome-1');
        return welcome ? [welcome, ...remoteMsgs] : remoteMsgs;
      });
    });
    return () => {
      cancelled = true;
    };
  }, [pageSlug]);

  return {
    isChatOpen,
    setIsChatOpen,
    chatAuthor,
    setChatAuthor,
    chatInput,
    setChatInput,
    chatMessages,
    setChatMessages,
    chatEndRef,
    sendChatText,
    handleSendChat,
    handleDeleteChatMessage,
    handleClearChat,
  };
}

export type ChatState = ReturnType<typeof useChat>;
