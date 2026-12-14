/**
 * 見た目のギミック（機能は増やさない）。
 *
 * - スクロールで画面に入ったものが、ぽんっと出てくる（[data-reveal]・.lift・見出し）
 * - 落書きがペンで描かれていく／マーカーが引かれる（.is-in が付いたとき CSS で動く）
 * - 落書きがスクロールに合わせてずれる（[data-speed]）
 * - 画面のどこかを押すと、キラキラが飛び散る
 *
 * 「動きを減らす」設定の端末では何も動かさず、最初から全部見せる。
 */

export const prefersCalm = () =>
  typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

type Frame = () => void;
const frames = new Set<Frame>();
let started = false;

/** スクロールのたびに（1 フレームに 1 回だけ）呼ばれる処理を登録する */
export function onScrollFrame(f: Frame): () => void {
  frames.add(f);
  f();
  return () => { frames.delete(f); };
}

const AUTO = '[data-reveal], .lift, .frame h2, .reveal';

export function startPlayful(root: HTMLElement = document.documentElement) {
  if (started) return;
  started = true;
  if (prefersCalm()) { root.classList.add('calm'); return; }
  root.classList.add('playful-js');

  /* --- 画面に入ったら .is-in を付ける --- */
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      e.target.classList.add('is-in');
      io.unobserve(e.target);
    }
  }, {rootMargin: '0px 0px -6% 0px', threshold: 0.08});

  const parallax = new Set<HTMLElement>();
  const scan = (scope: ParentNode) => {
    scope.querySelectorAll<HTMLElement>(AUTO).forEach((el) => {
      if (el.dataset.ob) return;
      el.dataset.ob = '1';
      // 並んでいるものは、少しずつ遅れて出てくる
      if (el.parentElement && !el.style.getPropertyValue('--d')) {
        const i = Array.prototype.indexOf.call(el.parentElement.children, el);
        el.style.setProperty('--d', String(Math.min(i, 6)));
      }
      io.observe(el);
      if (el.dataset.speed) parallax.add(el);
    });
  };
  scan(document);
  new MutationObserver((muts) => {
    for (const m of muts) {
      m.addedNodes.forEach((n) => { if (n instanceof Element) scan(n.parentElement ?? document); });
      m.removedNodes.forEach((n) => {
        if (n instanceof HTMLElement) parallax.forEach((el) => { if (!el.isConnected) parallax.delete(el); });
      });
    }
  }).observe(document.body, {childList: true, subtree: true});

  /* --- スクロールに合わせた処理（パララックスなど） --- */
  const vh = () => innerHeight || 800;
  frames.add(() => {
    const mid = vh() / 2;
    parallax.forEach((el) => {
      const box = el.parentElement?.getBoundingClientRect();
      if (!box || box.bottom < -200 || box.top > vh() + 200) return;
      const off = (box.top + box.height / 2 - mid) * Number(el.dataset.speed);
      el.style.translate = `0 ${off.toFixed(1)}px`;
    });
  });
  let raf = 0;
  const tick = () => { raf = 0; frames.forEach((f) => f()); };
  const ask = () => { if (!raf) raf = requestAnimationFrame(tick); };
  addEventListener('scroll', ask, {passive: true});
  addEventListener('resize', ask, {passive: true});
  ask();

  /* --- 押したところにキラキラ --- */
  const colors = ['pink', 'yellow', 'blue', 'green', 'orange', 'purple'].map((t) => `var(--color-icon-${t})`);
  const shapes = [
    '<path d="M10 1c.8 4.5 2 6 7 8.5-5 2.2-6.2 4-7 8.5-.8-4.5-2-6.2-7-8.5 5-2.5 6.2-4 7-8.5Z"/>',
    '<path d="M10 17C3 12 1 8 2 5c1-3 5-4 8 0 3-4 7-3 8 0 1 3-1 7-8 12Z"/>',
    '<circle cx="10" cy="10" r="5"/>',
    '<path d="M10 2l2.4 5.2 5.6.6-4.2 3.8 1.2 5.6L10 14.4 5 17.2l1.2-5.6L2 7.8l5.6-.6Z"/>',
  ];
  let live = 0;
  addEventListener('click', (ev) => {
    if (ev.detail === 0 || live > 40) return; // キーボード操作のクリックでは出さない
    const n = 7;
    for (let i = 0; i < n; i++) {
      const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      s.setAttribute('viewBox', '0 0 20 20');
      s.setAttribute('aria-hidden', 'true');
      s.classList.add('burst');
      s.innerHTML = shapes[(i + Math.floor(Math.random() * 4)) % shapes.length];
      s.style.color = colors[Math.floor(Math.random() * colors.length)];
      s.style.left = `${ev.clientX}px`;
      s.style.top = `${ev.clientY}px`;
      document.body.appendChild(s);
      live++;
      const a = (i / n) * Math.PI * 2 + Math.random() * 0.6;
      const d = 34 + Math.random() * 30;
      const anim = s.animate([
        {transform: 'translate(-50%, -50%) scale(.2) rotate(0deg)', opacity: 1},
        {transform: `translate(calc(-50% + ${Math.cos(a) * d}px), calc(-50% + ${Math.sin(a) * d}px)) scale(1) rotate(${Math.random() * 180 - 90}deg)`, opacity: 1, offset: 0.6},
        {transform: `translate(calc(-50% + ${Math.cos(a) * d * 1.2}px), calc(-50% + ${Math.sin(a) * d * 1.2 + 14}px)) scale(.6) rotate(${Math.random() * 180 - 90}deg)`, opacity: 0},
      ], {duration: 720 + Math.random() * 200, easing: 'cubic-bezier(.2,.8,.3,1)'});
      anim.onfinish = () => { s.remove(); live--; };
    }
  });
}
