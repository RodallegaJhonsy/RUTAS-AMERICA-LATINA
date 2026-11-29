import type { ReactElement } from 'react';

export interface BrandLogoProps {
  variant?: 'horizontal' | 'compact' | 'symbol';
  tone?: 'dark' | 'light';
  className?: string;
  showSlogan?: boolean;
}

export function BrandLogo({
  variant = 'horizontal',
  tone = 'dark',
  className = '',
  showSlogan = true,
}: BrandLogoProps): ReactElement {
  const strokePrimary = tone === 'dark' ? '#D9B77D' : '#8C6A2F';
  const strokePeak = tone === 'dark' ? '#F5F0E6' : '#081522';
  const textMain = tone === 'dark' ? 'text-[#F5F0E6]' : 'text-[#081522]';
  const textAccent = tone === 'dark' ? 'text-[#D9B77D]' : 'text-[#276749]';

  const symbol = (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={variant === 'compact' ? 'h-8 w-8 shrink-0' : 'h-10 w-10 shrink-0'}
    >
      <circle cx="32" cy="32" r="26" stroke={strokePrimary} strokeWidth="1.8" />
      <ellipse
        cx="32"
        cy="32"
        rx="11.5"
        ry="26"
        stroke={strokePrimary}
        strokeWidth="1.2"
        strokeOpacity="0.65"
      />
      <line
        x1="6"
        y1="32"
        x2="58"
        y2="32"
        stroke={strokePrimary}
        strokeWidth="1"
        strokeOpacity="0.4"
      />
      <path
        d="M12 39L23.5 25L32 33.5L40.5 21L52 39"
        stroke={strokePeak}
        strokeWidth="2.2"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
      <path d="M32 3L35 11.5L32 9.8L29 11.5L32 3Z" fill={strokePrimary} />
      <circle cx="32" cy="32" r="2.4" fill={strokePrimary} />
    </svg>
  );

  if (variant === 'symbol') {
    return (
      <span
        className={`inline-flex items-center justify-center ${className}`}
        aria-label="Rutas de América Latina"
      >
        {symbol}
      </span>
    );
  }

  if (variant === 'compact') {
    return (
      <span className={`inline-flex items-center gap-2.5 ${className}`}>
        {symbol}
        <span className="flex flex-col leading-none">
          <span
            className={`font-display text-xs font-semibold tracking-[0.16em] uppercase ${textMain}`}
          >
            Rutas
          </span>
          <span
            className={`mt-1 text-[10px] font-medium tracking-[0.18em] uppercase ${textAccent}`}
          >
            América Latina
          </span>
        </span>
      </span>
    );
  }

  return (
    <span className={`inline-flex items-center gap-3.5 ${className}`}>
      {symbol}
      <span
        className="h-8 w-px shrink-0"
        style={{
          backgroundColor:
            tone === 'dark' ? 'rgba(217, 183, 125, 0.35)' : 'rgba(8, 21, 34, 0.2)',
        }}
        aria-hidden="true"
      />
      <span className="flex flex-col leading-tight">
        <span
          className={`font-display text-sm sm:text-base font-semibold tracking-[0.14em] uppercase ${textMain}`}
        >
          Rutas de América Latina
        </span>
        {showSlogan && (
          <span
            className={`text-[10px] sm:text-xs font-normal tracking-[0.2em] uppercase ${textAccent}`}
          >
            Experiencias que inspiran
          </span>
        )}
      </span>
    </span>
  );
}
