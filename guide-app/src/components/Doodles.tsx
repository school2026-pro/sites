import type {CSSProperties, ReactNode} from 'react';

/**
 * 手描き風の落書き（飾り）。すべて装飾なので読み上げには出さない。
 * 色は currentColor か、トーン（tone-*）のクラスで決める。
 *
 * 線の落書きは pathLength=1 にしてあるので、画面に入ったときに
 * 「ペンで描かれていく」ように見せられる（playful.css の .draw）。
 * speed を渡すと、スクロールに合わせてふわっとずれる（パララックス）。
 */
type P = {className?: string; style?: CSSProperties; speed?: number};

const S = {fill: 'none', stroke: 'currentColor', strokeLinecap: 'round', strokeLinejoin: 'round'} as const;

function Svg({className = '', style, speed, viewBox, draw = true, children}: P & {viewBox: string; draw?: boolean; children: ReactNode}) {
  return (
    <svg
      className={`doodle ${draw ? 'draw' : 'pop'} ${className}`}
      style={style}
      viewBox={viewBox}
      aria-hidden="true"
      data-reveal=""
      data-speed={speed}
    >
      {children}
    </svg>
  );
}

/* ---- 塗りの落書き（ぽんっと出てくる） ---- */

export const Sparkle = (p: P) => (
  <Svg {...p} viewBox="0 0 40 40" draw={false}>
    <path d="M20 3c1.5 9 4 12 14 17-10 4.5-12.5 8-14 17-1.5-9-4-12.5-14-17 10-5 12.5-8 14-17Z" fill="currentColor" />
  </Svg>
);

export const Dots = (p: P) => (
  <Svg {...p} viewBox="0 0 60 60" draw={false}>
    {[0, 1, 2].flatMap((r) => [0, 1, 2].map((c) => <circle key={`${r}${c}`} cx={10 + c * 20} cy={10 + r * 20} r="4" fill="currentColor" />))}
  </Svg>
);

/* ---- 線の落書き（描かれていく） ---- */

export const Squiggle = (p: P) => (
  <Svg {...p} viewBox="0 0 120 24">
    <path pathLength={1} d="M3 14c10-12 18 10 28 0s18-12 28 0 18 10 28 0 18-12 28 0" {...S} strokeWidth="4" />
  </Svg>
);

export const Loop = (p: P) => (
  <Svg {...p} viewBox="0 0 80 80">
    <path pathLength={1} d="M40 8c20 0 33 13 31 31-2 20-20 32-37 29S8 50 12 32C15 18 28 10 44 12" {...S} strokeWidth="3.5" />
  </Svg>
);

export const Arrow = (p: P) => (
  <Svg {...p} viewBox="0 0 90 60">
    <path pathLength={1} d="M6 10c18 34 44 40 72 30M66 30l13 10-16 6" {...S} strokeWidth="3.5" />
  </Svg>
);

/** くるんと一回転してから指す矢印 */
export const CurlyArrow = (p: P) => (
  <Svg {...p} viewBox="0 0 110 80">
    <path pathLength={1} d="M6 70c10-30 30-46 52-40 14 4 12 22-2 20s-10-26 8-30c14-3 28 2 38 10M88 14l14 16-20 4" {...S} strokeWidth="3.2" />
  </Svg>
);

export const Star = (p: P) => (
  <Svg {...p} viewBox="0 0 60 60">
    <path pathLength={1} d="M30 5l7 16 18 2-13 12 4 18-16-9-16 9 4-18L5 23l18-2Z" {...S} strokeWidth="3" />
  </Svg>
);

export const Heart = (p: P) => (
  <Svg {...p} viewBox="0 0 60 54">
    <path pathLength={1} d="M30 48C12 36 4 26 6 15 8 6 20 2 30 14 40 2 52 6 54 15c2 11-6 21-24 33Z" {...S} strokeWidth="3.2" />
  </Svg>
);

export const PaperPlane = (p: P) => (
  <Svg {...p} viewBox="0 0 64 56">
    <path pathLength={1} d="M4 26 60 4 46 52 30 36 4 26ZM60 4 30 36l-2 16 10-10" {...S} strokeWidth="3" />
  </Svg>
);

export const Pencil = (p: P) => (
  <Svg {...p} viewBox="0 0 80 30">
    <path pathLength={1} d="M4 15 18 6h52a5 5 0 0 1 5 5v8a5 5 0 0 1-5 5H18L4 15ZM18 6v18M62 6v18M4 15h7" {...S} strokeWidth="2.8" />
  </Svg>
);

export const Cloud = (p: P) => (
  <Svg {...p} viewBox="0 0 90 56">
    <path pathLength={1} d="M20 48c-10 0-16-6-15-14s8-12 15-10c0-12 12-20 24-16 6-8 20-6 24 4 10-2 18 6 16 16 0 10-8 16-16 16H20Z" {...S} strokeWidth="3" />
  </Svg>
);

export const Bolt = (p: P) => (
  <Svg {...p} viewBox="0 0 40 64">
    <path pathLength={1} d="M24 4 6 36h14l-6 24 20-34H20l4-22Z" {...S} strokeWidth="3" />
  </Svg>
);

export const Crown = (p: P) => (
  <Svg {...p} viewBox="0 0 70 50">
    <path pathLength={1} d="M8 42 4 12l17 14L35 4l14 22 17-14-4 30H8Z" {...S} strokeWidth="3" />
  </Svg>
);

export const Notes = (p: P) => (
  <Svg {...p} viewBox="0 0 60 60">
    <path pathLength={1} d="M20 46V12l30-6v32M20 46a7 6 0 1 1-1-.1M50 38a7 6 0 1 1-1-.1M20 20l30-6" {...S} strokeWidth="3" />
  </Svg>
);

export const Spiral = (p: P) => (
  <Svg {...p} viewBox="0 0 60 60">
    <path pathLength={1} d="M30 30c0-3 4-4 6-2 3 3 1 9-4 10-7 1-12-6-10-12 3-9 15-11 22-5 8 7 6 21-4 26-12 6-27-1-29-14C9 18 22 5 37 8" {...S} strokeWidth="2.8" />
  </Svg>
);

export const Flower = (p: P) => (
  <Svg {...p} viewBox="0 0 60 60">
    <path pathLength={1} d="M30 24c-6-14 12-14 6 0 14-6 14 12 0 6 6 14-12 14-6 0-14 6-14-12 0-6ZM30 30m-4 0a4 4 0 1 0 8 0 4 4 0 1 0-8 0" {...S} strokeWidth="2.8" />
  </Svg>
);

export const Smiley = (p: P) => (
  <Svg {...p} viewBox="0 0 60 60">
    <path pathLength={1} d="M30 5c14 0 25 11 25 25S44 55 30 55 5 44 5 30 16 5 30 5ZM21 24v3M39 24v3M19 36c6 8 16 8 22 0" {...S} strokeWidth="3" />
  </Svg>
);

export const Sun = (p: P) => (
  <Svg {...p} viewBox="0 0 70 70">
    <path pathLength={1} d="M35 22a13 13 0 1 1-.1 0M35 4v8M35 58v8M4 35h8M58 35h8M13 13l6 6M51 51l6 6M57 13l-6 6M19 51l-6 6" {...S} strokeWidth="3" />
  </Svg>
);

export const Pin = (p: P) => (
  <Svg {...p} viewBox="0 0 44 60">
    <path pathLength={1} d="M22 56C10 40 4 30 4 21a18 18 0 0 1 36 0c0 9-6 19-18 35ZM22 14a7 7 0 1 1-.1 0" {...S} strokeWidth="3" />
  </Svg>
);

export const Bubble = (p: P) => (
  <Svg {...p} viewBox="0 0 70 56">
    <path pathLength={1} d="M10 6h50a6 6 0 0 1 6 6v22a6 6 0 0 1-6 6H30L16 52l2-12h-8a6 6 0 0 1-6-6V12a6 6 0 0 1 6-6ZM22 23h1M35 23h1M48 23h1" {...S} strokeWidth="3" />
  </Svg>
);

export const Check = (p: P) => (
  <Svg {...p} viewBox="0 0 60 50">
    <path pathLength={1} d="M5 26c6 4 12 10 16 18C28 26 40 12 56 4" {...S} strokeWidth="4" />
  </Svg>
);

export const Zigzag = (p: P) => (
  <Svg {...p} viewBox="0 0 120 20">
    <path pathLength={1} d="M3 15 15 5l12 10 12-10 12 10 12-10 12 10 12-10 12 10 12-10" {...S} strokeWidth="3" />
  </Svg>
);

export const Book = (p: P) => (
  <Svg {...p} viewBox="0 0 70 50">
    <path pathLength={1} d="M35 10C26 4 14 4 5 7v36c9-3 21-3 30 3 9-6 21-6 30-3V7c-9-3-21-3-30 3Zm0 0v36" {...S} strokeWidth="3" />
  </Svg>
);

/* ---- 文字まわりの飾り ---- */

/** 黄色いマーカーを引いたような強調（画面に入ると、左からすっと引かれる） */
export const Marker = ({children, tone = 'yellow'}: {children: ReactNode; tone?: string}) => (
  <mark className={`marker tone-${tone}`} data-reveal="">{children}</mark>
);

/** 少し傾いたシール風のラベル */
export const Sticker = ({children, tone = 'yellow', tilt = -4}: {children: ReactNode; tone?: string; tilt?: number}) => (
  <span className={`sticker tone-${tone}`} style={{'--tilt': `${tilt}deg`} as CSSProperties}>{children}</span>
);

/**
 * 手書きのひとこと（矢印つき）。飾りなので読み上げない。
 * 中身は画面にある事実だけを書く（架空の声は書かない）。
 */
export const Note = ({children, className = '', tone = 'orange', arrow = 'down', tilt = -5}: {
  children: ReactNode; className?: string; tone?: string; arrow?: 'down' | 'left' | 'right' | 'none'; tilt?: number;
}) => (
  <span className={`hand-note tone-${tone} arrow-${arrow} ${className}`} style={{'--tilt': `${tilt}deg`} as CSSProperties} aria-hidden="true" data-reveal="">
    <span className="hand-note-text">{children}</span>
    {arrow !== 'none' && <Arrow className="hand-note-arrow" />}
  </span>
);

/** 区切りの波線 */
export const Wave = ({className = ''}: {className?: string}) => (
  <svg className={`wave ${className}`} viewBox="0 0 1200 40" preserveAspectRatio="none" aria-hidden="true">
    <path d="M0 22c50-18 100-18 150 0s100 18 150 0 100-18 150 0 100 18 150 0 100-18 150 0 100 18 150 0 100-18 150 0 100 18 150 0V40H0Z" fill="currentColor" />
  </svg>
);
