// 隠しコマンド：チャットは最初メニューに出さず、決まった操作をした端末でだけ表示する。
// 操作：どの画面でも、大きな見出しを WINDOW_MS ミリ秒以内に TAPS 回タップ（クリック）する。
//
// 注意：これは「見つけにくくする」ための仕掛けで、アクセス制限ではありません。
// リポジトリは公開されているため、コードを読めば操作方法はわかります。
// 会話できる相手・読み書きできる内容の制限は、これまでどおりログインと Firestore のルールが担います。

const KEY = 'notebook-chat-unlocked';
export const TAPS = 5;
export const WINDOW_MS = 3000;

export function isChatUnlocked(): boolean {
  try {
    return localStorage.getItem(KEY) === '1';
  } catch {
    return false;
  }
}

export function setChatUnlocked(on: boolean): void {
  try {
    if (on) localStorage.setItem(KEY, '1');
    else localStorage.removeItem(KEY);
  } catch {
    // 保存できない環境（プライベートモード等）では、その画面を開いている間だけ有効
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
