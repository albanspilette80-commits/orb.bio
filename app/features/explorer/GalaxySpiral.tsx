export function GalaxySpiral() {
  return (
    <svg
      viewBox="0 0 240 240"
      className="pointer-events-none absolute inset-0 w-full h-full"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="galCoreWow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
          <stop offset="22%" stopColor="#67e8f9" stopOpacity="0.85" />
          <stop offset="52%" stopColor="#818cf8" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#020617" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="armCyan" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#67e8f9" stopOpacity="0.9" />
          <stop offset="55%" stopColor="#818cf8" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#f472b6" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="armViolet" x1="100%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#e879f9" stopOpacity="0.85" />
          <stop offset="55%" stopColor="#38bdf8" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Halo central */}
      <circle cx="120" cy="120" r="46" fill="url(#galCoreWow)" />

      {/* 4 bras spiraux en rotation centrée sur (120, 120) */}
      <g
        style={{
          transformBox: 'fill-box',
          transformOrigin: 'center',
          animation: 'galaxySpin 42s linear infinite',
        }}
      >
        <path
          d="M120 120 C 145 102, 178 112, 194 144 C 204 166, 190 198, 158 212"
          fill="none"
          stroke="url(#armCyan)"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path
          d="M120 120 C 95 138, 62 128, 46 96 C 36 74, 50 42, 82 28"
          fill="none"
          stroke="url(#armCyan)"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path
          d="M120 120 C 138 145, 128 178, 96 194 C 74 204, 42 190, 28 158"
          fill="none"
          stroke="url(#armViolet)"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M120 120 C 102 95, 112 62, 144 46 C 166 36, 198 50, 212 82"
          fill="none"
          stroke="url(#armViolet)"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <circle
          cx="120"
          cy="120"
          r="46"
          fill="none"
          stroke="rgba(103,232,249,0.28)"
          strokeWidth="0.9"
          strokeDasharray="3 5"
        />
        <circle
          cx="120"
          cy="120"
          r="78"
          fill="none"
          stroke="rgba(167,139,250,0.26)"
          strokeWidth="0.9"
          strokeDasharray="4 6"
        />
        <circle
          cx="120"
          cy="120"
          r="106"
          fill="none"
          stroke="rgba(244,114,182,0.2)"
          strokeWidth="0.8"
          strokeDasharray="2 7"
        />
      </g>

      {/* Champ d'étoiles scintillantes */}
      {[
        [24, 30, 1.3, '#e0f2fe'],
        [210, 38, 1.5, '#f5d0fe'],
        [36, 204, 1.2, '#bae6fd'],
        [206, 196, 1.4, '#fde68a'],
        [172, 48, 1.1, '#ffffff'],
        [56, 68, 1.1, '#c4b5fd'],
        [182, 174, 1.3, '#67e8f9'],
        [84, 212, 1.0, '#ffffff'],
        [142, 24, 1.2, '#f9a8d4'],
        [26, 124, 1.1, '#ffffff'],
        [216, 118, 1.2, '#67e8f9'],
        [94, 42, 0.9, '#fde68a'],
        [158, 206, 1.0, '#c4b5fd'],
      ].map(([cx, cy, r, fill], sIdx) => (
        <circle
          key={`gal-bg-star-${sIdx}`}
          cx={Number(cx)}
          cy={Number(cy)}
          r={Number(r)}
          fill={String(fill)}
          opacity="0.85"
        />
      ))}
    </svg>
  );
}
