'use client';

import { type CSSProperties, type KeyboardEvent, type ReactNode, useEffect, useRef, useState } from 'react';

const FOCUSABLE = 'a[href], button:enabled, input:enabled, select:enabled, textarea:enabled, audio[controls], iframe';

interface DialogProps {
  label: string;
  onClose: () => void;
  overlayClassName?: string;
  className: string;
  style?: CSSProperties;
  children: ReactNode;
}

/** Fenêtre modale : garde le focus clavier, se ferme avec Échap ou un clic à côté, puis rend le focus. */
export function Dialog({
  label,
  onClose,
  overlayClassName = 'z-50 bg-slate-950/80 backdrop-blur-md',
  className,
  style,
  children,
}: DialogProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const [opener] = useState(() => document.activeElement as HTMLElement | null);

  useEffect(() => {
    const panel = panelRef.current;
    if (!panel?.contains(document.activeElement)) panel?.focus();
    return () => opener?.focus({ preventScroll: true });
  }, [opener]);

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key !== 'Escape' && e.key !== 'Tab') return;
    e.stopPropagation(); // seule la fenêtre du dessus réagit
    if (e.key === 'Escape') {
      onClose();
      return;
    }
    const items = [...panelRef.current!.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
      (el) => el.tabIndex >= 0 && el.getClientRects().length > 0
    );
    const [leaving, entering] = e.shiftKey ? [items[0], items.at(-1)] : [items.at(-1), items[0]];
    const current = document.activeElement;
    if (current === leaving || (e.shiftKey && current === panelRef.current)) {
      e.preventDefault();
      entering?.focus();
    }
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      onKeyDown={handleKeyDown}
      className={`fixed inset-0 flex items-center justify-center p-4 ${overlayClassName}`}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        tabIndex={-1}
        style={style}
        className={`w-full max-h-full overflow-y-auto overscroll-contain outline-none ${className}`}
      >
        {children}
      </div>
    </div>
  );
}
