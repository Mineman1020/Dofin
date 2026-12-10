import React from 'react';

interface DekLogoProps {
  size?: number | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  glow?: boolean;
  animated?: boolean;
  onClick?: () => void;
}

/**
 * A calm, minimal clock mark: a soft charcoal squircle, a thin muted-amber
 * dial ring, and two clean hands. No ticks, gloss, or shadows — it stays
 * legible down to ~32px.
 */
export const DekLogo: React.FC<DekLogoProps> = ({
  size = 'md',
  className = '',
  glow = true,
  animated = false,
  onClick,
}) => {
  const pixelSize =
    typeof size === 'number'
      ? size
      : size === 'sm'
      ? 36
      : size === 'md'
      ? 48
      : size === 'lg'
      ? 96
      : 128;

  const idSuffix = React.useId().replace(/[^a-zA-Z0-9]/g, '');

  return (
    <div
      onClick={onClick}
      className={`relative inline-flex items-center justify-center shrink-0 select-none ${className}`}
      style={{ width: pixelSize, height: pixelSize }}
    >
      {glow && (
        <div
          className={`absolute inset-0 rounded-[30%] bg-amber-500/15 blur-lg pointer-events-none ${
            animated ? 'animate-pulse' : ''
          }`}
          style={{ transform: 'scale(1.14)' }}
        />
      )}

      <svg
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full relative z-10"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`dek-bg-${idSuffix}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2b3040" />
            <stop offset="100%" stopColor="#151821" />
          </linearGradient>
          <linearGradient id={`dek-amber-${idSuffix}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#f0d7a6" />
            <stop offset="100%" stopColor="#c8a765" />
          </linearGradient>
        </defs>

        {/* Soft charcoal squircle */}
        <rect x="2" y="2" width="96" height="96" rx="28" fill={`url(#dek-bg-${idSuffix})`} />
        <rect
          x="2.75"
          y="2.75"
          width="94.5"
          height="94.5"
          rx="27.25"
          stroke="rgba(255,255,255,0.06)"
          strokeWidth="1.5"
        />

        {/* Thin dial ring */}
        <circle
          cx="50"
          cy="50"
          r="33"
          stroke={`url(#dek-amber-${idSuffix})`}
          strokeOpacity="0.55"
          strokeWidth="2.2"
        />

        {/* Two calm hands — hour ~10, minute ~2 */}
        <g stroke={`url(#dek-amber-${idSuffix})`} strokeLinecap="round">
          <line x1="50" y1="50" x2="50" y2="33" transform="rotate(300 50 50)" strokeWidth="3.4" />
          <line x1="50" y1="50" x2="50" y2="26" transform="rotate(60 50 50)" strokeWidth="2.6" />
        </g>

        {/* Center pin */}
        <circle cx="50" cy="50" r="3" fill={`url(#dek-amber-${idSuffix})`} />
        <circle cx="50" cy="50" r="1.2" fill="#151821" />
      </svg>
    </div>
  );
};
