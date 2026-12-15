import { useEffect, useRef } from 'react';
import { VStack, HStack } from '@astryxdesign/core/Stack';
import { Heading } from '@astryxdesign/core/Heading';
import { Text } from '@astryxdesign/core/Text';
import { Button } from '@astryxdesign/core/Button';
import { ArrowRightIcon } from '@heroicons/react/24/outline';

// 隠しコマンド成功時の演出：鍵が開き、紙吹雪が舞って「チャットが解放されました」と表示する
const COLORS = ['#0059CB', '#6aa5ff', '#ffc53d', '#ff6b6b', '#3ecf8e', '#ffffff'];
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
        <VStack gap={3} hAlign="center">
          <Text type="label" color="accent" weight="semibold">隠しコマンド成功</Text>
          <Heading level={2} id="unlock-title" justify="center" textWrap="balance">
            チャットが<mark className="unlock-mark">解放</mark>されました！
          </Heading>
          <Text type="body" justify="center" display="block">メニューに「チャット」が追加されました。</Text>
          <Text type="supporting" color="secondary" justify="center" display="block">再読み込みすると、また隠れます。</Text>
          <HStack gap={2} hAlign="center" wrap="wrap">
            <Button ref={openButton} variant="primary" size="lg" label="チャットをひらく" onClick={onOpen} endContent={<ArrowRightIcon width={16} height={16} />} />
            <Button size="lg" label="あとで" onClick={onClose} />
          </HStack>
        </VStack>
      </div>
    </div>
  );
}
