'use client';

import { useEffect, useState } from 'react';

export function CosmicSelect<T extends string>({
  label,
  value,
  options,
  onChange,
  className = '',
}: {
  label: string;
  value: T;
  options: Array<{ value: T; label: string }>;
  onChange: (nextVal: T) => void;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const current = options.find((o) => o.value === value);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const useGrid = options.length >= 6;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={label}
        className={`flex items-center justify-between gap-1.5 text-left cursor-pointer transition hover:border-cyan-400 ${className}`}
      >
        <span className="truncate">{current ? current.label : value}</span>
        <span className="text-[10px] text-cyan-300/80 shrink-0">▾</span>
      </button>
      {open && (
        <div
          onClick={() => setOpen(false)}
          className="fixed inset-0 bg-slate-950/75 backdrop-blur-md z-[60] flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="cosmic-select-panel w-full max-w-sm rounded-3xl bg-slate-950/95 border border-cyan-400/50 p-4 space-y-3 shadow-[0_0_50px_rgba(34,211,238,0.22)] max-h-[78dvh] flex flex-col overflow-hidden"
          >
            <div className="relative flex items-center justify-center pb-2.5 border-b border-white/10">
              <span className="text-xs font-extrabold tracking-wide text-white text-center px-7 truncate">
                {label}
              </span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Fermer"
                className="absolute right-0 px-2 py-0.5 rounded-lg bg-white/5 hover:bg-white/15 text-cyan-200 text-xs cursor-pointer"
              >
                ✕
              </button>
            </div>
            <div
              className={`overflow-y-auto overflow-x-hidden overscroll-contain p-0.5 ${
                useGrid ? 'grid grid-cols-2 gap-1.5' : 'space-y-1.5'
              }`}
            >
              {options.map((opt) => {
                const selected = opt.value === value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => {
                      onChange(opt.value);
                      setOpen(false);
                    }}
                    className={`w-full px-3 py-2.5 rounded-2xl text-xs font-semibold flex items-center justify-between gap-1.5 border transition cursor-pointer ${
                      selected
                        ? 'bg-cyan-500/25 border-cyan-300 text-white shadow-[0_0_16px_rgba(34,211,238,0.25)]'
                        : 'bg-slate-900/85 border-white/10 text-slate-200 hover:border-cyan-400/45 hover:bg-slate-900'
                    }`}
                  >
                    <span className="truncate">{opt.label}</span>
                    {selected && <span className="text-cyan-300 text-xs font-black shrink-0">✓</span>}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
