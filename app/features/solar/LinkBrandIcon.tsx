import { useState } from 'react';

export function LinkBrandIcon({ domain }: { domain: string | null }) {
  const [fallbackLevel, setFallbackLevel] = useState<0 | 1 | 2>(0);

  if (domain && fallbackLevel < 2) {
    const src =
      fallbackLevel === 0
        ? `https://t2.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=${encodeURIComponent(`https://${domain}`)}&size=128`
        : `https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=128`;
    return (
      /* eslint-disable-next-line @next/next/no-img-element */
      <img
        src={src}
        alt=""
        width={38}
        height={38}
        loading="lazy"
        onError={() => setFallbackLevel((prev) => (prev === 0 ? 1 : 2))}
        className="block w-9 h-9 sm:w-10 sm:h-10 rounded-xl object-contain object-center shrink-0 drop-shadow-[0_2px_8px_rgba(0,0,0,0.45)]"
      />
    );
  }

  return (
    <span className="w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center shrink-0 leading-none text-cyan-200">
      <svg viewBox="0 0 24 24" className="block w-6 h-6 stroke-current" fill="none" strokeWidth="2.2">
        <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
        <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
      </svg>
    </span>
  );
}
