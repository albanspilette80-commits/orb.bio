
interface WarpOverlayProps {
  accentColor: string;
}

export function WarpOverlay({ accentColor }: WarpOverlayProps) {

  return (
    <div className="motion-reduce:hidden fixed inset-0 pointer-events-none z-50 flex items-center justify-center overflow-hidden">
      {/* Rayons hyperespace radiaux */}
      <div
        style={{
          background: `repeating-conic-gradient(from 0deg, ${accentColor}55 0deg 1.8deg, transparent 1.8deg 11deg)`,
          animation: 'warpRays 540ms cubic-bezier(0.16, 1, 0.3, 1) forwards',
        }}
        className="absolute w-[150vmax] h-[150vmax] rounded-full blur-[1px]"
      />
      {/* Double onde de choc lumineuse en expansion */}
      <div
        style={{
          borderColor: accentColor,
          boxShadow: `0 0 55px ${accentColor}, inset 0 0 45px ${accentColor}99`,
          animation: 'warpShockwave 540ms cubic-bezier(0.16, 1, 0.3, 1) forwards',
        }}
        className="absolute w-56 h-56 rounded-full border-2"
      />
      <div
        style={{
          borderColor: '#ffffff',
          boxShadow: `0 0 32px #ffffff, 0 0 60px ${accentColor}`,
          animation: 'warpShockwave 440ms cubic-bezier(0.16, 1, 0.3, 1) 70ms forwards',
        }}
        className="absolute w-40 h-40 rounded-full border opacity-80"
      />
      {/* Flash stellaire central */}
      <div
        style={{
          background: `radial-gradient(circle at 50% 50%, rgba(255,255,255,0.85) 0%, ${accentColor}66 22%, transparent 64%)`,
          animation: 'warpShockwave 480ms ease-out forwards',
        }}
        className="absolute inset-0"
      />
    </div>
  );
}
