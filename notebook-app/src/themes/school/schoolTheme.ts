import {defineTheme} from '@astryxdesign/core/theme';
import {neutralTheme} from '@astryxdesign/theme-neutral';

/**
 * スクールライフ完全攻略のテーマ
 * Astryx の Neutral をもとに、青のアクセント・丸ゴシックの見出し・大きめの角丸で、親しみやすくしたもの。
 */
export const schoolTheme = defineTheme({
  name: 'school',
  extends: neutralTheme,
  color: {accent: ['#1a62d6', '#6aa5ff'], neutralStyle: 'cool'},
  typography: {
    // 日本語は小さいと読みにくいので、本文を 18px にし、見出しとの差を保つ
    scale: {base: 18, ratio: 1.18},
    body: {
      family: 'Figtree',
      fallbacks: '"Noto Sans JP", "Hiragino Sans", "Hiragino Kaku Gothic ProN", "Yu Gothic UI", Meiryo, sans-serif',
    },
    heading: {
      family: 'Zen Maru Gothic',
      fallbacks: '"Noto Sans JP", "Hiragino Sans", "Hiragino Kaku Gothic ProN", "Yu Gothic UI", Meiryo, sans-serif',
    },
  },
  // 補足の文字（カードの説明・日付など）も 16px 以上にする
  tokens: {
    '--text-supporting-size': 'max(var(--font-size-sm), 1rem)',
    '--text-body-leading': '1.65',
    '--text-large-leading': '1.55',
    '--text-supporting-leading': '1.55',
  },
  radius: {base: 8, multiplier: 1.3},
  motion: {character: 'expressive'},
});

export const colorModes = ['light'];
