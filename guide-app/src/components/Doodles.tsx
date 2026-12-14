import type {CSSProperties, ReactNode} from 'react';

/**
 * 手描き風の落書き（飾り）。すべて装飾なので読み上げには出さない。
 * 色は currentColor か、トーン（tone-*）のクラスで決める。
 */
type P = {className?: string; style?: CSSProperties};

export const Sparkle = ({className = '', style}: P) => (
  <svg className={`doodle ${className}`} style={style} viewBox="0 0 40 40" aria-hidden="true">
    <path d="M20 3c1.5 9 4 12 14 17-10 4.5-12.5 8-14 17-1.5-9-4-12.5-14-17 10-5 12.5-8 14-17Z" fill="currentColor" />
  </svg>
);

export const Squiggle = ({className = '', style}: P) => (
  <svg className={`doodle ${className}`} style={style} viewBox="0 0 120 24" aria-hidden="true">
    <path d="M3 14c10-12 18 10 28 0s18-12 28 0 18 10 28 0 18-12 28 0" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
  </svg>
);

export const Loop = ({className = '', style}: P) => (
  <svg className={`doodle ${className}`} style={style} viewBox="0 0 80 80" aria-hidden="true">
    <path d="M40 8c20 0 33 13 31 31-2 20-20 32-37 29S8 50 12 32C15 18 28 10 44 12" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
  </svg>
);

export const Dots = ({className = '', style}: P) => (
  <svg className={`doodle ${className}`} style={style} viewBox="0 0 60 60" aria-hidden="true">
    {[0, 1, 2].flatMap((r) => [0, 1, 2].map((c) => <circle key={`${r}${c}`} cx={10 + c * 20} cy={10 + r * 20} r="4" fill="currentColor" />))}
  </svg>
);

export const Arrow = ({className = '', style}: P) => (
  <svg className={`doodle ${className}`} style={style} viewBox="0 0 90 60" aria-hidden="true">
    <path d="M6 10c18 34 44 40 72 30M66 30l13 10-16 6" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** 黄色いマーカーを引いたような強調 */
export const Marker = ({children, tone = 'yellow'}: {children: ReactNode; tone?: string}) => (
  <mark className={`marker tone-${tone}`}>{children}</mark>
);

/** 少し傾いたシール風のラベル */
export const Sticker = ({children, tone = 'yellow', tilt = -4}: {children: ReactNode; tone?: string; tilt?: number}) => (
  <span className={`sticker tone-${tone}`} style={{'--tilt': `${tilt}deg`} as CSSProperties}>{children}</span>
);

/** 区切りの波線 */
export const Wave = ({className = ''}: {className?: string}) => (
  <svg className={`wave ${className}`} viewBox="0 0 1200 40" preserveAspectRatio="none" aria-hidden="true">
    <path d="M0 22c50-18 100-18 150 0s100 18 150 0 100-18 150 0 100 18 150 0 100-18 150 0 100 18 150 0 100-18 150 0 100 18 150 0V40H0Z" fill="currentColor" />
  </svg>
);
