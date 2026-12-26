import type { PageLook } from '../page/pageLook';
import type { PageDataState } from '../page/usePageData';

interface StarShapeEffectsProps {
  page: PageDataState;
  look: PageLook;
}

export function StarShapeEffects({ page, look }: StarShapeEffectsProps) {
  const { creator } = page;
  const { accentColor } = look;

  return (
    <>
      {/* EFFET PULSAR : DOUBLE ONDE CONCENTRIQUE */}
      {creator.starShape === 'pulsar' && (
        <>
          <span
            aria-hidden="true"
            style={{ borderColor: `${accentColor}99` }}
            className="star-pulsar-ring absolute inset-0 rounded-full border-2 pointer-events-none"
          />
          <span
            aria-hidden="true"
            style={{ borderColor: `${accentColor}66` }}
            className="star-pulsar-ring-delayed absolute inset-0 rounded-full border pointer-events-none"
          />
        </>
      )}

      {/* EFFET SUPERNOVA : ÉTOILE À 8 BRANCHES LUMINEUSES */}
      {creator.starShape === 'supernova' && (
        <>
          <span
            aria-hidden="true"
            style={{
              background: `linear-gradient(90deg, transparent, ${accentColor}, #ffffff, ${accentColor}, transparent)`,
            }}
            className="star-flare-beam absolute w-[225%] h-[2px] rounded-full blur-[0.5px] pointer-events-none"
          />
          <span
            aria-hidden="true"
            style={{
              background: `linear-gradient(180deg, transparent, ${accentColor}, #ffffff, ${accentColor}, transparent)`,
            }}
            className="star-flare-beam absolute h-[225%] w-[2px] rounded-full blur-[0.5px] pointer-events-none"
          />
          <span
            aria-hidden="true"
            style={{
              background: `linear-gradient(90deg, transparent, ${accentColor}cc, #ffffff, ${accentColor}cc, transparent)`,
              transform: 'rotate(45deg)',
            }}
            className="star-flare-beam absolute w-[160%] h-px rounded-full opacity-75 pointer-events-none"
          />
          <span
            aria-hidden="true"
            style={{
              background: `linear-gradient(90deg, transparent, ${accentColor}cc, #ffffff, ${accentColor}cc, transparent)`,
              transform: 'rotate(-45deg)',
            }}
            className="star-flare-beam absolute w-[160%] h-px rounded-full opacity-75 pointer-events-none"
          />
        </>
      )}

      {/* EFFET ÉCLIPSE SOLAIRE : CROISSANT LUMINEUX EN ROTATION LENTE */}
      {creator.starShape === 'eclipse' && (
        <span
          aria-hidden="true"
          style={{
            boxShadow: `inset 6px 0 11px -2px #ffffff, -5px 0 20px ${accentColor}, 0 0 26px ${accentColor}66`,
            animationDuration: '14s',
          }}
          className="absolute -inset-2 rounded-full border border-white/30 animate-spin pointer-events-none"
        />
      )}

      {/* EFFET ANNEAU SATURNE : DOUBLE ANNEAU 3D INCLINÉ */}
      {creator.starShape === 'saturn' && (
        <>
          <span
            aria-hidden="true"
            style={{
              borderColor: `${accentColor}cc`,
              boxShadow: `0 0 18px ${accentColor}88, inset 0 0 10px rgba(255,255,255,0.45)`,
              transform: 'rotate(-20deg) scaleY(0.32)',
            }}
            className="absolute -inset-6 rounded-full border-[2.5px] pointer-events-none z-20"
          />
          <span
            aria-hidden="true"
            style={{
              borderColor: 'rgba(255,255,255,0.45)',
              transform: 'rotate(-20deg) scaleY(0.32)',
            }}
            className="absolute -inset-7.5 rounded-full border pointer-events-none z-20"
          />
        </>
      )}

      {/* EFFET TROU NOIR : DISQUE D'ACCRÉTION LUMINEUX EN ROTATION */}
      {creator.starShape === 'blackhole' && (
        <>
          <span
            aria-hidden="true"
            style={{
              background: `conic-gradient(from 0deg, transparent 0%, ${accentColor}cc 22%, #ffffff 32%, ${accentColor}88 48%, transparent 65%, ${accentColor}aa 88%, transparent 100%)`,
            }}
            className="star-accretion-spin absolute -inset-3 rounded-full blur-[2px] opacity-90 pointer-events-none"
          />
          <span
            aria-hidden="true"
            style={{ boxShadow: `0 0 18px ${accentColor}, inset 0 0 10px #ffffff` }}
            className="absolute -inset-1 rounded-full border border-white/70 pointer-events-none z-20"
          />
        </>
      )}

      {/* EFFET GYROSCOPE 3D : DOUBLE ANNEAU CROISÉ EN PERSPECTIVE */}
      {creator.starShape === 'gyroscope' && (
        <>
          <span
            aria-hidden="true"
            style={{
              borderColor: `${accentColor}aa`,
              boxShadow: `0 0 12px ${accentColor}55`,
              transform: 'rotate(35deg) scaleY(0.42)',
            }}
            className="absolute -inset-5 rounded-full border-[1.5px] pointer-events-none z-20"
          />
          <span
            aria-hidden="true"
            style={{
              borderColor: 'rgba(255,255,255,0.75)',
              boxShadow: `0 0 10px ${accentColor}66`,
              transform: 'rotate(-35deg) scaleY(0.42)',
            }}
            className="absolute -inset-5 rounded-full border-[1.5px] pointer-events-none z-20"
          />
        </>
      )}

      {/* EFFET PORTAIL VORTEX : HALO CONIQUE TOURBILLONNANT */}
      {creator.starShape === 'portal' && (
        <span
          aria-hidden="true"
          style={{
            background: `conic-gradient(from 0deg, ${accentColor}00, ${accentColor}cc, #ffffff, ${accentColor}00, ${accentColor}99, ${accentColor}00)`,
          }}
          className="star-vortex-ring absolute -inset-3.5 rounded-full blur-[3px] opacity-85 pointer-events-none"
        />
      )}
    </>
  );
}
