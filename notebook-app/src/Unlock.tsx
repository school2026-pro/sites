import { useEffect, useRef } from 'react';

// 隠しコマンド成功時の演出：鍵が開き、紙吹雪が舞って「チャットが解放されました」と表示する
const COLORS = ['#ffd83d', '#0f6b4f', '#d9532f', '#34479e', '#8d6bd1', '#ffffff'];
const PIECES = Array.from({ length: 28 }, (_, i) => ({
  left: (i * 37) % 100,
  delay: ((i * 53) % 60) / 100,
  duration: 1.6 + ((i * 29) % 90) / 100,
  rotate: (i * 47) % 360,
  color: COLORS[i % COLORS.length],
  wide: i % 3 === 0
}));

type Props = { onOpen: () => void; onClose: () => void };

export default function Unlock({ onOpen, onClose }: Props) {
  const openButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    openButton.current?.focus({ preventScroll: true });
    try {
      navigator.vibrate?.([30, 40, 60]);
    } catch {
      // 振動に対応しない端末では何もしない
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="unlock-overlay" role="dialog" aria-modal="true" aria-labelledby="unlock-title" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="unlock-confetti" aria-hidden="true">
        {PIECES.map((p, i) => (
          <i
            key={i}
            style={{
              left: `${p.left}%`,
              background: p.color,
              width: p.wide ? 12 : 7,
              animationDelay: `${p.delay}s`,
              animationDuration: `${p.duration}s`,
              transform: `rotate(${p.rotate}deg)`
            }}
          />
        ))}
      </div>
      <div className="unlock-card">
        <svg className="unlock-lock" viewBox="0 0 64 64" aria-hidden="true">
          <path className="unlock-shackle" d="M20 30V20a12 12 0 0 1 24 0v10" />
          <rect x="12" y="29" width="40" height="29" rx="7" />
          <circle cx="32" cy="42" r="4.5" />
          <path d="M32 46v5" />
        </svg>
        <p className="unlock-kicker">隠しコマンド成功</p>
        <h2 id="unlock-title">
          チャットが<span>解放</span>されました！
        </h2>
        <p className="unlock-text">メニューに「チャット」が追加されました。</p>
        <p className="unlock-note">再読み込みすると、また隠れます。</p>
        <div className="unlock-actions">
          <button ref={openButton} type="button" className="button primary" onClick={onOpen}>
            チャットをひらく →
          </button>
          <button type="button" className="button secondary" onClick={onClose}>
            あとで
          </button>
        </div>
      </div>
    </div>
  );
}
