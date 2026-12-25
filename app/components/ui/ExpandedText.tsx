'use client';

import { useEffect, useState } from 'react';
import { useUi } from '../../lib/i18n/useUi';

/** Affiche en entier un texte tronqué (...) quand on clique dessus. */
export function ExpandedText() {
  const ui = useUi();
  const [expandedText, setExpandedText] = useState<string | null>(null);

  useEffect(() => {
    // Clic sur un texte tronqué (...) non-interactif -> affiche le texte complet sans bloquer aucun bouton/lien
    const onDocClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (target.closest('button, a, input, textarea, select, label')) return;
      const truncEl = target.closest('.truncate') as HTMLElement | null;
      if (truncEl && truncEl.scrollWidth > truncEl.clientWidth + 2) {
        const fullText = (truncEl.textContent || '').trim();
        if (fullText) setExpandedText(fullText);
      }
    };
    document.addEventListener('click', onDocClick);
    return () => document.removeEventListener('click', onDocClick);
  }, []);

  if (!expandedText) return null;

  return (
    <div
      onClick={() => setExpandedText(null)}
      className="fixed inset-0 z-[80] bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm rounded-2xl bg-slate-950/95 border border-cyan-400/50 p-4 shadow-[0_0_40px_rgba(34,211,238,0.22)] space-y-3"
      >
        <p className="text-sm text-white leading-relaxed break-words">{expandedText}</p>
        <button
          type="button"
          onClick={() => setExpandedText(null)}
          className="w-full py-1.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/45 text-cyan-100 text-xs font-bold cursor-pointer"
        >
          {ui.closeX}
        </button>
      </div>
    </div>
  );
}
