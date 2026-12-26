import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  deletePrivateThread,
  deleteRemoteChatMessage,
  listCreatorPrivateThreads,
  loadCreatorPrivateMessages,
  loadRemoteChatMessages,
  loadVisitorPrivateChat,
  postRemoteChatMessage,
  replyCreatorPrivateMessage,
  sendVisitorPrivateMessage,
  setPrivateThreadClosed,
} from '../../lib/data/chat';
import { useUi } from '../../lib/i18n/useUi';
import { localStore, storageKeys } from '../../lib/storage';
import type { ChatMessage, PrivateThreadSummary } from '../../lib/types';
import type { PageAccessState } from '../auth/usePageAccess';
import type { PageDataState } from '../page/usePageData';
import type { PageModesState } from '../shell/usePageModes';
import type { ShowToast } from '../shell/useToast';

function getOrCreateVisitorToken(slug: string): string {
  const key = storageKeys.privateChatToken(slug.toLowerCase());
  const existing = localStore.get(key);
  if (existing && existing.length >= 8) return existing;
  const fresh =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `v-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  localStore.set(key, fresh);
  return fresh;
}

function nowTimeString(): string {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
}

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
  const { creator, setCreator } = page;
  const { canEdit, isPageOwner, isSuperAdmin } = access;

  const canManagePrivate = (isPageOwner || isSuperAdmin) && !isFromAbout;
  const privateClosedGlobally = Boolean(creator.privateChatClosed);

  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatMode, setChatMode] = useState<'public' | 'private'>('public');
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

  // État des discussions privées
  const [privateInput, setPrivateInput] = useState('');
  const [privateSending, setPrivateSending] = useState(false);
  const [privateLoading, setPrivateLoading] = useState(false);
  const [visitorPrivateMessages, setVisitorPrivateMessages] = useState<ChatMessage[]>([]);
  const [visitorThreadClosed, setVisitorThreadClosed] = useState(false);
  const [privateThreads, setPrivateThreads] = useState<PrivateThreadSummary[]>([]);
  const [selectedThreadId, setSelectedThreadId] = useState<number | null>(null);
  const [threadMessages, setThreadMessages] = useState<ChatMessage[]>([]);
  const privateReqSeqRef = useRef(0);

  // Réinitialiser l'état privé au changement de page pour éviter toute fuite entre systèmes
  useEffect(() => {
    privateReqSeqRef.current += 1;
    setSelectedThreadId(null);
    setPrivateThreads([]);
    setThreadMessages([]);
    setVisitorPrivateMessages([]);
    setVisitorThreadClosed(false);
    setPrivateInput('');
  }, [pageSlug]);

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
  }, [chatMessages, visitorPrivateMessages, threadMessages, isChatOpen, chatMode, selectedThreadId]);

  // Chargement des messages publics depuis Supabase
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

  // Rafraîchissement des fils privés (créateur) ou du fil privé (visiteur)
  const refreshPrivateChat = useCallback(async () => {
    if (isFromAbout) return;
    const reqSeq = ++privateReqSeqRef.current;
    setPrivateLoading(true);
    try {
      if (canManagePrivate) {
        const threads = await listCreatorPrivateThreads(pageSlug);
        if (reqSeq !== privateReqSeqRef.current) return;
        setPrivateThreads(threads);
        if (selectedThreadId !== null) {
          if (threads.some((t) => t.id === selectedThreadId)) {
            const msgs = await loadCreatorPrivateMessages(selectedThreadId);
            if (reqSeq !== privateReqSeqRef.current) return;
            setThreadMessages(msgs);
          } else {
            setSelectedThreadId(null);
            setThreadMessages([]);
          }
        }
      } else {
        const token = getOrCreateVisitorToken(pageSlug);
        const res = await loadVisitorPrivateChat(pageSlug, token);
        if (reqSeq !== privateReqSeqRef.current) return;
        setVisitorPrivateMessages(res.messages);
        setVisitorThreadClosed(res.isClosed);
      }
    } finally {
      if (reqSeq === privateReqSeqRef.current) {
        setPrivateLoading(false);
      }
    }
  }, [canManagePrivate, isFromAbout, pageSlug, selectedThreadId]);

  useEffect(() => {
    if (!isChatOpen || chatMode !== 'private') return;
    refreshPrivateChat();
  }, [isChatOpen, chatMode, refreshPrivateChat]);

  // Pré-charger le compteur de fils privés pour le créateur à l'ouverture du chat
  useEffect(() => {
    if (!isChatOpen || !canManagePrivate) return;
    let active = true;
    listCreatorPrivateThreads(pageSlug).then((threads) => {
      if (active) setPrivateThreads(threads);
    });
    return () => {
      active = false;
    };
  }, [isChatOpen, canManagePrivate, pageSlug]);

  // Charger les messages quand le créateur ouvre un fil précis
  const handleSelectThread = async (threadId: number | null) => {
    const reqSeq = ++privateReqSeqRef.current;
    setSelectedThreadId(threadId);
    if (threadId === null) {
      setThreadMessages([]);
      return;
    }
    setPrivateLoading(true);
    try {
      const msgs = await loadCreatorPrivateMessages(threadId);
      if (reqSeq === privateReqSeqRef.current) {
        setThreadMessages(msgs);
      }
    } finally {
      if (reqSeq === privateReqSeqRef.current) {
        setPrivateLoading(false);
      }
    }
  };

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
    const time = nowTimeString();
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

  const handleSendPrivateMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanText = privateInput.trim();
    if (!cleanText || isFromAbout || privateSending) return;

    if (canManagePrivate) {
      if (selectedThreadId === null) return;
      setPrivateSending(true);
      try {
        const res = await replyCreatorPrivateMessage(selectedThreadId, creator.handle, cleanText);
        if (!res.ok) {
          triggerToast('Impossible d’envoyer la réponse.');
          return;
        }
        const time = nowTimeString();
        const nextMsg: ChatMessage = {
          id: `pm-${res.messageId ?? Date.now()}`,
          author: creator.handle,
          text: cleanText,
          time,
          isCreator: true,
        };
        setThreadMessages((prev) => [...prev, nextMsg]);
        setPrivateThreads((prev) =>
          prev.map((t) =>
            t.id === selectedThreadId
              ? { ...t, lastMessage: cleanText, updatedAt: time, messageCount: t.messageCount + 1 }
              : t
          )
        );
        setPrivateInput('');
      } finally {
        setPrivateSending(false);
      }
      return;
    }

    if (privateClosedGlobally || visitorThreadClosed) {
      triggerToast(`Les discussions privées sont fermées par ${creator.handle}.`);
      return;
    }
    const nowMsVal = Date.now();
    if (nowMsVal - lastChatSentRef.current < 2000) {
      triggerToast(ui.chatTooFast);
      return;
    }
    lastChatSentRef.current = nowMsVal;
    const author = chatAuthor.trim() || 'Visiteur';
    const token = getOrCreateVisitorToken(pageSlug);
    setPrivateSending(true);
    try {
      const res = await sendVisitorPrivateMessage(pageSlug, token, author, cleanText);
      if (res.closed) {
        setVisitorThreadClosed(true);
        triggerToast(`Discussion privée fermée par ${creator.handle}.`);
        return;
      }
      if (!res.ok) {
        triggerToast('Envoi impossible — réessaie dans un instant.');
        return;
      }
      setVisitorPrivateMessages((prev) => [
        ...prev,
        {
          id: `pm-${res.messageId ?? nowMsVal}`,
          author,
          text: cleanText,
          time: nowTimeString(),
          isCreator: false,
        },
      ]);
      setPrivateInput('');
    } finally {
      setPrivateSending(false);
    }
  };

  const handleToggleGlobalPrivateChat = () => {
    if (!canManagePrivate) return;
    const nextClosed = !privateClosedGlobally;
    setCreator((prev) => ({ ...prev, privateChatClosed: nextClosed }));
    triggerToast(
      nextClosed
        ? 'Discussions privées fermées aux nouveaux messages.'
        : 'Discussions privées ouvertes !'
    );
  };

  const handleToggleThreadClosed = async (threadId: number, nextClosed: boolean) => {
    if (!canManagePrivate) return;
    const ok = await setPrivateThreadClosed(threadId, nextClosed);
    if (!ok) {
      triggerToast('Action impossible — réessaie.');
      return;
    }
    setPrivateThreads((prev) =>
      prev.map((t) => (t.id === threadId ? { ...t, isClosed: nextClosed } : t))
    );
    triggerToast(nextClosed ? 'Discussion fermée 🔒' : 'Discussion rouverte 🔓');
  };

  const handleDeletePrivateThread = async (threadId: number) => {
    if (!canManagePrivate) return;
    if (
      typeof window !== 'undefined' &&
      !window.confirm('Supprimer définitivement cette discussion privée et tous ses messages ?')
    ) {
      return;
    }
    const ok = await deletePrivateThread(threadId);
    if (!ok) {
      triggerToast('Suppression impossible — réessaie.');
      return;
    }
    setPrivateThreads((prev) => prev.filter((t) => t.id !== threadId));
    if (selectedThreadId === threadId) {
      setSelectedThreadId(null);
      setThreadMessages([]);
    }
    triggerToast('Discussion privée supprimée ✓');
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

  return {
    isChatOpen,
    setIsChatOpen,
    chatMode,
    setChatMode,
    canManagePrivate,
    privateClosedGlobally,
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
  };
}

export type ChatState = ReturnType<typeof useChat>;
