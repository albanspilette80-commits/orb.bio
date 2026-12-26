import { useState } from 'react';
import { SITE_HOST } from '../../lib/site';

function isOrbLink(domain: string | null, url?: string): boolean {
  const raw = (url || '').trim();
  if (raw.startsWith('/') && !raw.startsWith('//')) return true;
  if (!domain) return false;
  const host = domain.toLowerCase();
  return host === SITE_HOST.toLowerCase() || host === 'orb-bio.vercel.app' || host === 'orb.bio';
}

export function LinkBrandIcon({ domain, url }: { domain: string | null; url?: string }) {
  const iconKey = `${domain ?? ''}|${url ?? ''}`;
  const [failed, setFailed] = useState<{ key: string; level: 0 | 1 | 2 }>({ key: iconKey, level: 0 });
  const fallbackLevel = failed.key === iconKey ? failed.level : 0;

  if (isOrbLink(domain, url)) {
    return (
      <span className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl overflow-hidden border border-cyan-300/60 shadow-[0_0_16px_rgba(34,211,238,0.45)] bg-slate-950 flex items-center justify-center shrink-0">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/orb-icon.jpg"
          alt="ORB"
          width={40}
          height={40}
          className="block w-full h-full object-cover scale-125 brightness-110 contrast-110"
        />
      </span>
    );
  }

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
        onError={() =>
          setFailed((prev) => ({
            key: iconKey,
            level: prev.key === iconKey && prev.level === 1 ? 2 : 1,
          }))
        }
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
