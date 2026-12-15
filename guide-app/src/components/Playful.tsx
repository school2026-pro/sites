import {useEffect, useRef, type ReactNode} from 'react';
import {annotate} from 'rough-notation';
import type {RoughAnnotationType} from 'rough-notation/lib/model';
import {onScrollFrame, prefersCalm} from '../lib/playful';

/**
 * 手描きの丸・下線・囲みを、画面に入ったときにペンで描く（rough-notation, MIT）。
 * 色はトーン（--tone-fg）から取る。
 */
export function Rough({children, type = 'underline', tone = 'orange', padding, delay = 250}: {
  children: ReactNode; type?: RoughAnnotationType; tone?: string; padding?: number; delay?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let a: ReturnType<typeof annotate> | null = null;
    let timer = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const color = getComputedStyle(el).getPropertyValue('--tone-fg').trim() || 'currentColor';
      a = annotate(el, {
        type, color, animate: !prefersCalm(), animationDuration: type === 'highlight' ? 700 : 1000,
        strokeWidth: type === 'highlight' ? 1 : 2.6, iterations: 2, multiline: true,
        padding: padding ?? (type === 'circle' ? 8 : type === 'box' ? 5 : 2),
      });
      timer = window.setTimeout(() => a?.show(), delay);
    }, {threshold: 1});
    io.observe(el);
    return () => { io.disconnect(); clearTimeout(timer); a?.remove(); };
  }, [type, padding, delay]);
  return <span className="rough-host"><span ref={ref} className={`rough tone-${tone}`}>{children}</span></span>;
}

/** 画面のいちばん上：スクロールした分だけ、えんぴつが線を引いていく */
export function ScrollPencil() {
  const bar = useRef<HTMLSpanElement>(null);
  useEffect(() => onScrollFrame(() => {
    const max = document.documentElement.scrollHeight - innerHeight;
    const p = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
    bar.current?.style.setProperty('--p', p.toFixed(4));
  }), []);
  return (
    <span className="scroll-pencil" ref={bar} aria-hidden="true">
      <span className="scroll-pencil-line" />
      <svg className="scroll-pencil-tip" viewBox="0 0 44 16">
        <path d="M1 8 9 2h30a3 3 0 0 1 3 3v6a3 3 0 0 1-3 3H9L1 8Z" fill="#ffd166" stroke="#5b4a1f" strokeWidth="1.4" strokeLinejoin="round" />
        <path d="M1 8 9 2v12L1 8Z" fill="#f4d7a8" stroke="#5b4a1f" strokeWidth="1.4" strokeLinejoin="round" />
        <path d="M1 8 4 5.8v4.4L1 8Z" fill="#33363f" />
        <path d="M34 2v12" stroke="#5b4a1f" strokeWidth="1.4" />
        <path d="M34 2h5a3 3 0 0 1 3 3v6a3 3 0 0 1-3 3h-5Z" fill="#ff8fab" stroke="#5b4a1f" strokeWidth="1.4" />
      </svg>
    </span>
  );
}

/**
 * ホームの紙飛行機：スクロールに合わせてページを左右に飛び回り、
 * 通ったあとに点線が残る。飾りなので押せない・読み上げない。
 */
export function PaperPlaneFlight() {
  const host = useRef<HTMLSpanElement>(null);
  const plane = useRef<SVGSVGElement>(null);
  const trail = useRef<SVGPolylineElement>(null);
  const svg = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (prefersCalm()) return;
    const h = host.current;
    if (!h) return;
    let W = 0, H = 0;
    const turns = 2.6;
    const at = (t: number) => ({
      x: W * (0.5 + 0.44 * Math.sin(t * Math.PI * turns - 0.6)),
      y: t * H,
    });
    const layout = () => {
      W = h.clientWidth; H = h.clientHeight;
      svg.current?.setAttribute('viewBox', `0 0 ${W} ${H}`);
      const pts: string[] = [];
      for (let i = 0; i <= 160; i++) { const p = at(i / 160); pts.push(`${p.x.toFixed(1)},${p.y.toFixed(1)}`); }
      trail.current?.setAttribute('points', pts.join(' '));
    };
    const ro = new ResizeObserver(layout);
    ro.observe(h);
    layout();
    const off = onScrollFrame(() => {
      if (!H) return;
      const box = h.getBoundingClientRect();
      const t = Math.min(1, Math.max(0, (innerHeight * 0.42 - box.top) / box.height));
      const p = at(t), q = at(Math.min(1, t + 0.004));
      const deg = (Math.atan2(q.y - p.y, q.x - p.x) * 180) / Math.PI;
      if (plane.current) {
        plane.current.style.translate = `${p.x}px ${p.y}px`;
        plane.current.style.rotate = `${deg.toFixed(1)}deg`;
      }
      h.style.setProperty('--t', t.toFixed(4));
      h.classList.toggle('is-flying', t > 0.01);
    });
    return () => { ro.disconnect(); off(); };
  }, []);

  return (
    <span className="plane-flight" ref={host} aria-hidden="true">
      <svg className="plane-trail" ref={svg} preserveAspectRatio="none">
        <polyline ref={trail} fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="2 9" strokeLinecap="round" />
      </svg>
      <svg className="plane" ref={plane} viewBox="0 0 64 56">
        <path d="M4 26 60 4 46 52 30 36 4 26Z" fill="var(--color-background-surface)" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" />
        <path d="M60 4 30 36l-2 16 10-10" fill="none" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
      </svg>
    </span>
  );
}

/** 読み込み中：えんぴつがくるくる線を描く */
export function PencilLoader() {
  return (
    <span className="pencil-loader" role="status" aria-label="読み込み中">
      <svg viewBox="0 0 80 80" aria-hidden="true">
        <path pathLength={1} d="M40 8c20 0 33 13 31 31-2 20-20 32-37 29S8 50 12 32C15 18 28 10 44 12" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
      </svg>
    </span>
  );
}
