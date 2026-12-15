// 隠しコマンド：チャットは最初メニューに出さず、決まった操作をしたときだけ表示する。
// 操作：どの画面でも、大きな見出しを WINDOW_MS ミリ秒以内に TAPS 回タップ（クリック）する。
// 解放は「いま開いているページの間だけ」有効。再読み込み・開き直しで、また隠れる（端末には保存しない）。
//
// 注意：これは「見つけにくくする」ための仕掛けで、アクセス制限ではありません。
// リポジトリは公開されているため、コードを読めば操作方法はわかります。
// 会話できる相手・読み書きできる内容の制限は、これまでどおりログインと Firestore のルールが担います。

export const TAPS = 5;
export const WINDOW_MS = 3000;

// 以前の版では解放状態を端末に保存していたので、残っていれば消す
export function forgetOldUnlock(): void {
  try {
    localStorage.removeItem('notebook-chat-unlocked');
  } catch {
    // 保存領域が使えない環境では何もしない
  }
}

// 連続タップを数え、WINDOW_MS 以内に TAPS 回そろったら onUnlock を呼ぶ
export function createTapCounter(onUnlock: () => void, now: () => number = Date.now): () => void {
  let times: number[] = [];
  return () => {
    const t = now();
    times = [...times.filter((x) => t - x < WINDOW_MS), t];
    if (times.length >= TAPS) {
      times = [];
      onUnlock();
    }
  };
}
