const BACKGROUND_STARS: ReadonlyArray<[number, number, number, string, number]> = [
  [28, 36, 1.4, '#e0f2fe', 0.9],
  [358, 52, 1.6, '#f5d0fe', 0.85],
  [54, 332, 1.3, '#bae6fd', 0.85],
  [346, 326, 1.5, '#fde68a', 0.9],
  [292, 74, 1.2, '#ffffff', 0.8],
  [92, 108, 1.1, '#c4b5fd', 0.75],
  [308, 286, 1.4, '#67e8f9', 0.9],
  [136, 354, 1.1, '#ffffff', 0.7],
  [242, 34, 1.3, '#f9a8d4', 0.85],
  [38, 206, 1.2, '#ffffff', 0.8],
  [368, 194, 1.4, '#67e8f9', 0.85],
  [154, 68, 1.0, '#fde68a', 0.8],
  [264, 344, 1.2, '#c4b5fd', 0.8],
  [76, 256, 1.1, '#f9a8d4', 0.7],
  [332, 134, 1.2, '#bae6fd', 0.85],
  [118, 46, 1.0, '#ffffff', 0.65],
  [284, 368, 1.1, '#fde68a', 0.75],
  [22, 128, 1.1, '#c4b5fd', 0.75],
  [374, 272, 1.2, '#ffffff', 0.8],
  [196, 22, 1.3, '#67e8f9', 0.8],
];

const ARM_DUST_CLUSTERS: ReadonlyArray<[number, number, number, string, number]> = [
  [236, 174, 1.6, '#e0f2fe', 0.9],
  [268, 186, 1.3, '#67e8f9', 0.8],
  [296, 224, 1.5, '#c4b5fd', 0.85],
  [288, 274, 1.2, '#f472b6', 0.75],
  [164, 226, 1.6, '#e0f2fe', 0.9],
  [132, 214, 1.3, '#67e8f9', 0.8],
  [104, 176, 1.5, '#c4b5fd', 0.85],
  [112, 126, 1.2, '#f472b6', 0.75],
  [226, 236, 1.5, '#f5d0fe', 0.85],
  [214, 272, 1.3, '#818cf8', 0.8],
  [172, 298, 1.4, '#38bdf8', 0.8],
  [174, 164, 1.5, '#f5d0fe', 0.85],
  [186, 128, 1.3, '#818cf8', 0.8],
  [228, 102, 1.4, '#38bdf8', 0.8],
];

export function GalaxySpiral() {
  return (
    <svg
      viewBox="0 0 400 400"
      className="pointer-events-none absolute inset-0 w-full h-full"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="galCoreBulge" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
          <stop offset="16%" stopColor="#fef3c7" stopOpacity="0.9" />
          <stop offset="34%" stopColor="#67e8f9" stopOpacity="0.58" />
          <stop offset="62%" stopColor="#818cf8" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#020617" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="galOuterNebula" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.18" />
          <stop offset="48%" stopColor="#a855f7" stopOpacity="0.12" />
          <stop offset="76%" stopColor="#ec4899" stopOpacity="0.06" />
          <stop offset="100%" stopColor="#020617" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="armCyanMain" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
          <stop offset="28%" stopColor="#67e8f9" stopOpacity="0.82" />
          <stop offset="68%" stopColor="#818cf8" stopOpacity="0.38" />
          <stop offset="100%" stopColor="#f472b6" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="armVioletMain" x1="100%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#fef08a" stopOpacity="0.85" />
          <stop offset="28%" stopColor="#e879f9" stopOpacity="0.72" />
          <stop offset="68%" stopColor="#38bdf8" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="armGlowWide" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#67e8f9" stopOpacity="0.22" />
          <stop offset="50%" stopColor="#a855f7" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#ec4899" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Halo nébuleux externe & bulbe galactique central */}
      <circle cx="200" cy="200" r="190" fill="url(#galOuterNebula)" />
      <circle cx="200" cy="200" r="88" fill="url(#galCoreBulge)" />

      {/* Anneaux orbitaux de repère (fixes, ultra-nets, sans surcharge) */}
      <circle cx="200" cy="200" r="74" fill="none" stroke="rgba(103,232,249,0.22)" strokeWidth="0.9" />
      <circle cx="200" cy="200" r="120" fill="none" stroke="rgba(167,139,250,0.2)" strokeWidth="0.9" strokeDasharray="3 6" />
      <circle cx="200" cy="200" r="166" fill="none" stroke="rgba(244,114,182,0.16)" strokeWidth="0.9" strokeDasharray="2 8" />

      {/* Repères cardinaux discrets */}
      <g stroke="rgba(148,163,184,0.22)" strokeWidth="0.8">
        <line x1="200" y1="22" x2="200" y2="34" />
        <line x1="200" y1="366" x2="200" y2="378" />
        <line x1="22" y1="200" x2="34" y2="200" />
        <line x1="366" y1="200" x2="378" y2="200" />
      </g>

      {/* 4 bras spiraux en rotation GPU fluide (nappes nébuleuses + filaments lumineux + poussière d'étoiles) */}
      <g
        style={{
          transformBox: 'fill-box',
          transformOrigin: 'center',
          animation: 'galaxySpin 54s linear infinite',
        }}
      >
        {/* Nappes nébuleuses larges le long des bras */}
        <path
          d="M200 200 C 244 166, 304 182, 330 238 C 348 278, 320 334, 264 358"
          fill="none"
          stroke="url(#armGlowWide)"
          strokeWidth="22"
          strokeLinecap="round"
        />
        <path
          d="M200 200 C 156 234, 96 218, 70 162 C 52 122, 80 66, 136 42"
          fill="none"
          stroke="url(#armGlowWide)"
          strokeWidth="22"
          strokeLinecap="round"
        />
        <path
          d="M200 200 C 234 244, 218 304, 162 330 C 122 348, 66 320, 42 264"
          fill="none"
          stroke="url(#armGlowWide)"
          strokeWidth="18"
          strokeLinecap="round"
        />
        <path
          d="M200 200 C 166 156, 182 96, 238 70 C 278 52, 334 80, 358 136"
          fill="none"
          stroke="url(#armGlowWide)"
          strokeWidth="18"
          strokeLinecap="round"
        />

        {/* Filaments principaux haute définition */}
        <path
          d="M200 200 C 244 166, 304 182, 330 238 C 348 278, 320 334, 264 358"
          fill="none"
          stroke="url(#armCyanMain)"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <path
          d="M200 200 C 156 234, 96 218, 70 162 C 52 122, 80 66, 136 42"
          fill="none"
          stroke="url(#armCyanMain)"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <path
          d="M200 200 C 234 244, 218 304, 162 330 C 122 348, 66 320, 42 264"
          fill="none"
          stroke="url(#armVioletMain)"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path
          d="M200 200 C 166 156, 182 96, 238 70 C 278 52, 334 80, 358 136"
          fill="none"
          stroke="url(#armVioletMain)"
          strokeWidth="2.2"
          strokeLinecap="round"
        />

        {/* Amas stellaires embarqués dans les bras spiraux */}
        {ARM_DUST_CLUSTERS.map(([cx, cy, r, fill, opacity], idx) => (
          <circle
            key={`arm-star-${idx}`}
            cx={cx}
            cy={cy}
            r={r}
            fill={fill}
            opacity={opacity}
          />
        ))}
      </g>

      {/* Champ d'étoiles lointaines */}
      {BACKGROUND_STARS.map(([cx, cy, r, fill, opacity], sIdx) => (
        <circle
          key={`gal-bg-star-${sIdx}`}
          cx={cx}
          cy={cy}
          r={r}
          fill={fill}
          opacity={opacity}
        />
      ))}
    </svg>
  );
}
