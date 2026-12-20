'use client';

import { useState } from 'react';

export function CosmicSelect({
  label,
  value,
  options,
  onChange,
  className = '',
}: {
  label: string;
  value: string;
  options: Array<{ value: string; label: string }>;
  onChange: (nextVal: string) => void;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const current = options.find((o) => o.value === value);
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
          className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-[60] flex items-end sm:items-center justify-center p-3 sm:p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-3xl bg-slate-950/95 border border-cyan-400/45 p-4 space-y-2.5 shadow-[0_0_40px_rgba(34,211,238,0.2)] max-h-[75dvh] flex flex-col"
          >
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-white/10">
              <span className="text-xs font-extrabold tracking-wide text-white truncate">
                {label}
              </span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="px-2 py-0.5 rounded-lg bg-white/5 hover:bg-white/10 text-cyan-200 text-xs cursor-pointer"
              >
                ✕
              </button>
            </div>
            <div className="overflow-y-auto overscroll-contain space-y-1.5 pr-0.5">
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
                    className={`w-full px-3 py-2.5 rounded-2xl text-left text-xs font-semibold flex items-center justify-between gap-2 border transition cursor-pointer ${
                      selected
                        ? 'bg-cyan-500/20 border-cyan-400/60 text-cyan-100'
                        : 'bg-slate-900/80 border-white/10 text-slate-200 hover:border-cyan-400/40'
                    }`}
                  >
                    <span className="truncate">{opt.label}</span>
                    {selected && <span className="text-cyan-300 text-xs shrink-0">✓</span>}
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
