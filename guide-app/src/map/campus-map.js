/*
 * 校内マップ（2D）
 * 学校の校舎配置図（R8年12月・Ⅲ期改修工事期間中）の座標で、建物・各階・教室を SVG に描く。
 * 図と同じく、各階は並べて表示する（実際の建物では上下に重なっている）。
 *
 * CampusMap.mount(host, { rooms, map, onSelectRoom, onSelectBuilding })
 *   → { select(building, floor), highlight(id), setMatches(ids), reset(), zoomIn(), zoomOut(), destroy() }
 */
export const CampusMap = (() => {
  const SVGNS = 'http://www.w3.org/2000/svg';
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const reduceMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  // 文字の幅（全角を1、半角を0.6として数える）
  const textWidth = (s) => [...s].reduce((n, c) => n + (/[\x20-\x7e]/.test(c) ? 0.6 : 1), 0);

  function labelFor(r) {
    const text = r.label || r.name;
    const lines = text.split('\n');
    const [, , w, h] = r.rect;
    const widest = Math.max(...lines.map(textWidth), 1);
    const cap = r.type === 'gym' || r.type === 'ground' || r.type === 'pool' ? 11 : r.type === 'class' ? 9 : 7.5;
    const size = clamp(Math.min((w - 3) / widest, (h - 3) / (lines.length * 1.2), cap), 2.6, cap);
    return { lines, size };
  }

  function bboxOf(rects) {
    const xs = rects.flatMap(([x, , w]) => [x, x + w]);
    const ys = rects.flatMap(([, y, , h]) => [y, y + h]);
    return [Math.min(...xs), Math.min(...ys), Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)];
  }
  const polyBox = (pts) => bboxOf(pts.map(([x, y]) => [x, y, 0, 0]));

  function build(rooms, map) {
    const plates = map.buildings
      .flatMap((b) =>
        Object.entries(b.floors).map(
          ([f, fl]) =>
            `<g class="plate" data-mb="${b.id}" data-mf="${f}">${fl.plate
              .map(([x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}"/>`)
              .join('')}</g>`
        )
      )
      .join('');
    const outlines = map.buildings
      .map((b) => `<polygon class="outline" data-mb="${b.id}" points="${b.outline.map((p) => p.join(',')).join(' ')}"/>`)
      .join('');
    const walkways = map.walkways.map(([x, y, w, h]) => `<rect class="walkway" x="${x}" y="${y}" width="${w}" height="${h}"/>`).join('');
    const roomNodes = rooms
      .map((r) => {
        const [x, y, w, h] = r.rect;
        const { lines, size } = labelFor(r);
        const cx = x + w / 2;
        const top = y + h / 2 - ((lines.length - 1) * size * 1.15) / 2;
        const text = lines
          .map((l, i) => `<tspan x="${cx}" y="${(top + i * size * 1.15).toFixed(2)}">${esc(l)}</tspan>`)
          .join('');
        const where = r.floor ? `${r.building} ${r.floor}階` : '屋外';
        return `<g class="room type-${r.type} g-${r.group || r.type}${r.moved ? ' is-moved' : ''}${r.closed ? ' is-closed' : ''}" data-room="${r.id}" data-mb="${esc(r.building)}" data-mf="${r.floor}" role="button" tabindex="0" aria-label="${esc(r.name)}（${esc(where)}）">
          <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="0.8"/>${r.moved ? `<rect class="moved-mark" x="${x + 0.6}" y="${y + 0.6}" width="${Math.min(3, w / 4)}" height="${h - 1.2}"/>` : ''}
          <text data-size="${size.toFixed(2)}" font-size="${size.toFixed(2)}" dominant-baseline="central" text-anchor="middle">${text}</text></g>`;
      })
      .join('');
    const zones = map.zones
      .map(({ rect: [x, y, w, h], label }) => {
        const lines = label.split('\n');
        return `<g class="zone"><rect x="${x}" y="${y}" width="${w}" height="${h}"/><text font-size="7" text-anchor="middle" dominant-baseline="central">${lines
          .map((l, i) => `<tspan x="${x + w / 2}" y="${y + h / 2 + (i - (lines.length - 1) / 2) * 8.5}">${esc(l)}</tspan>`)
          .join('')}</text></g>`;
      })
      .join('');
    const chips = map.buildings
      .flatMap((b) =>
        Object.entries(b.floors).map(
          ([f, fl]) =>
            `<g class="floor-chip" data-mb="${b.id}" data-mf="${f}" role="button" tabindex="0" aria-label="${b.id} ${f}階を表示"><rect x="${fl.chip[0] - 10}" y="${fl.chip[1] - 6}" width="20" height="12" rx="3"/><text x="${fl.chip[0]}" y="${fl.chip[1]}" font-size="6.5" text-anchor="middle" dominant-baseline="central">${f}階</text></g>`
        )
      )
      .join('');
    const badges = map.buildings
      .map(
        (b) =>
          `<g class="badge" data-mb="${b.id}" role="button" tabindex="0" aria-label="${b.id}を表示"><rect x="${b.badge[0] - 21}" y="${b.badge[1] - 9}" width="42" height="18" rx="4"/><text x="${b.badge[0]}" y="${b.badge[1]}" font-size="9" text-anchor="middle" dominant-baseline="central">${b.id}</text></g>`
      )
      .join('');
    const [sx, sy, sw, sh] = map.site;
    return `<svg class="campus-svg" xmlns="${SVGNS}" viewBox="${map.view.join(' ')}" preserveAspectRatio="xMidYMid meet" role="group" aria-label="校内マップ">
      <defs>
        <pattern id="map-hatch" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="4" height="4" fill="#e6e3d8"/><line x1="0" y1="0" x2="0" y2="4" stroke="#a9a596" stroke-width="1.4"/></pattern>
        <pattern id="map-stairs" width="3" height="3" patternUnits="userSpaceOnUse"><rect width="3" height="3" fill="#efece1"/><line x1="0" y1="0" x2="0" y2="3" stroke="#b9b4a3" stroke-width="0.7"/></pattern>
      </defs>
      <rect class="site" x="${sx}" y="${sy}" width="${sw}" height="${sh}" rx="4"/>
      ${outlines}${walkways}${plates}${roomNodes}${zones}${chips}${badges}
    </svg>`;
  }

  function mount(host, { rooms, map, onSelectRoom, onSelectBuilding, onSelectFloor }) {
    host.innerHTML = build(rooms, map);
    const svg = host.querySelector('svg');
    const full = map.view.slice();
    let vb = full.slice();
    let anim = null;

    const labels = [...svg.querySelectorAll('.room text')].map((t) => [t, +t.dataset.size]);
    const apply = () => {
      svg.setAttribute('viewBox', vb.map((n) => n.toFixed(2)).join(' '));
      // 画面上で小さすぎる教室名は隠す（拡大すると現れる）。建物名・階の札は縮小しても読める大きさに保つ
      const scale = Math.min(svg.clientWidth / vb[2], svg.clientHeight / vb[3]) || 1;
      for (const [t, size] of labels) t.classList.toggle('tiny', size * scale < 6.5);
      svg.style.setProperty('--tag', clamp(1.05 / scale, 1, 2.1).toFixed(3));
      svg.classList.toggle('far', scale < 0.6);
      host.dataset.zoom = scale.toFixed(2);
    };
    // コンテナの縦横比に合わせ、対象の範囲が収まる viewBox を作る
    function fit([x, y, w, h], pad = 10) {
      const W = svg.clientWidth || 800;
      const H = svg.clientHeight || 500;
      w += pad * 2;
      h += pad * 2;
      x -= pad;
      y -= pad;
      const aspect = W / H;
      // 縦長の画面（スマホ）では、横長の図を少しだけ拡大して高さを使う（はみ出た左右はドラッグで見る）
      if (aspect < 0.9 && w / h > aspect) {
        const w2 = w / Math.min(1.4, w / h / aspect);
        x += (w - w2) / 2;
        w = w2;
      }
      if (w / h > aspect) {
        const nh = w / aspect;
        y -= (nh - h) / 2;
        h = nh;
      } else {
        const nw = h * aspect;
        x -= (nw - w) / 2;
        w = nw;
      }
      return [x, y, w, h];
    }
    function animateTo(target) {
      cancelAnimationFrame(anim);
      if (reduceMotion()) {
        vb = target;
        apply();
        return;
      }
      const from = vb.slice();
      const t0 = performance.now();
      const step = (t) => {
        const k = clamp((t - t0) / 320, 0, 1);
        const e = 1 - Math.pow(1 - k, 3);
        vb = from.map((v, i) => v + (target[i] - v) * e);
        apply();
        if (k < 1) anim = requestAnimationFrame(step);
      };
      anim = requestAnimationFrame(step);
    }
    const limitWidth = (w) => clamp(w, 50, full[2] * 1.4);

    function zoomAt(factor, cx, cy) {
      const w = limitWidth(vb[2] / factor);
      const k = w / vb[2];
      const h = vb[3] * k;
      vb = [cx - (cx - vb[0]) * k, cy - (cy - vb[1]) * k, w, h];
      apply();
    }
    const toSvg = (clientX, clientY) => {
      const r = svg.getBoundingClientRect();
      const scale = Math.min(r.width / vb[2], r.height / vb[3]);
      const ox = (r.width - vb[2] * scale) / 2;
      const oy = (r.height - vb[3] * scale) / 2;
      return [vb[0] + (clientX - r.left - ox) / scale, vb[1] + (clientY - r.top - oy) / scale];
    };

    // ドラッグで移動・2本指で拡大縮小・Ctrl＋ホイール（トラックパッドのピンチ）で拡大縮小
    const pointers = new Map();
    let dragged = false;
    let start = null;
    const onDown = (e) => {
      pointers.set(e.pointerId, [e.clientX, e.clientY]);
      if (pointers.size === 1) {
        dragged = false;
        start = { x: e.clientX, y: e.clientY, vb: vb.slice() };
      }
    };
    const onMove = (e) => {
      if (!pointers.has(e.pointerId)) return;
      const prev = pointers.get(e.pointerId);
      pointers.set(e.pointerId, [e.clientX, e.clientY]);
      if (pointers.size === 2) {
        const [a, b] = [...pointers.values()];
        const other = [...pointers.entries()].find(([id]) => id !== e.pointerId)[1];
        const before = Math.hypot(prev[0] - other[0], prev[1] - other[1]);
        const after = Math.hypot(a[0] - b[0], a[1] - b[1]);
        if (before > 0) {
          const [cx, cy] = toSvg((a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
          zoomAt(after / before, cx, cy);
        }
        dragged = true;
        return;
      }
      if (!start) return;
      const dx = e.clientX - start.x;
      const dy = e.clientY - start.y;
      if (!dragged && Math.hypot(dx, dy) < 6) return;
      dragged = true;
      cancelAnimationFrame(anim);
      const r = svg.getBoundingClientRect();
      const scale = Math.min(r.width / start.vb[2], r.height / start.vb[3]);
      vb = [start.vb[0] - dx / scale, start.vb[1] - dy / scale, start.vb[2], start.vb[3]];
      apply();
    };
    const onUp = (e) => {
      pointers.delete(e.pointerId);
      if (pointers.size === 1) {
        const [p] = pointers.values();
        start = { x: p[0], y: p[1], vb: vb.slice() };
      } else if (!pointers.size) start = null;
    };
    const onWheel = (e) => {
      if (!e.ctrlKey) return;
      e.preventDefault();
      const [cx, cy] = toSvg(e.clientX, e.clientY);
      zoomAt(Math.exp(-e.deltaY / 200), cx, cy);
    };
    svg.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    svg.addEventListener('wheel', onWheel, { passive: false });

    const activate = (e) => {
      if (dragged) {
        dragged = false;
        return;
      }
      const room = e.target.closest('[data-room]');
      const chip = e.target.closest('.floor-chip');
      const badge = e.target.closest('.badge');
      if (room) onSelectRoom?.(room.dataset.room);
      else if (chip) onSelectFloor?.(chip.dataset.mb, chip.dataset.mf);
      else if (badge) onSelectBuilding?.(badge.dataset.mb);
    };
    svg.addEventListener('click', activate);
    svg.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      if (!e.target.closest('[data-room], .floor-chip, .badge')) return;
      e.preventDefault();
      activate(e);
    });

    const onResize = () => apply();
    window.addEventListener('resize', onResize);

    function targetFor(building, floor) {
      const b = map.buildings.find((x) => x.id === building);
      if (building === '屋外') return fit(bboxOf(rooms.filter((r) => r.building === '屋外').map((r) => r.rect)), 14);
      if (!b) return fit(full, -6);
      if (floor && floor !== 'all' && b.floors[floor]) {
        const fl = b.floors[floor];
        const box = bboxOf([...fl.plate, [fl.chip[0] - 11, fl.chip[1] - 7, 22, 14]]);
        return fit(box, 8);
      }
      return fit(polyBox(b.outline), 8);
    }

    const api = {
      select(building, floor = 'all') {
        svg.querySelectorAll('[data-mb]').forEach((n) => {
          const inBuilding = building === 'すべて' || n.dataset.mb === building;
          const inFloor = floor === 'all' || n.dataset.mf === undefined || n.dataset.mf === String(floor);
          n.classList.toggle('dim', building !== 'すべて' && !(inBuilding && inFloor));
        });
        svg.classList.toggle('focus-mode', building !== 'すべて');
        animateTo(targetFor(building, floor));
      },
      highlight(id) {
        svg.querySelectorAll('.room.is-selected').forEach((n) => n.classList.remove('is-selected'));
        const node = svg.querySelector(`[data-room="${CSS.escape(id)}"]`);
        if (!node) return;
        node.classList.add('is-selected');
        node.parentNode.appendChild(node); // 前面に出す
      },
      setMatches(ids) {
        const set = new Set(ids);
        svg.querySelectorAll('.room').forEach((n) => n.classList.toggle('is-match', set.has(n.dataset.room)));
        svg.classList.toggle('has-matches', set.size > 0);
      },
      reset() {
        api.select('すべて');
      },
      zoomIn() {
        zoomAt(1.4, vb[0] + vb[2] / 2, vb[1] + vb[3] / 2);
      },
      zoomOut() {
        zoomAt(1 / 1.4, vb[0] + vb[2] / 2, vb[1] + vb[3] / 2);
      },
      refit() {
        apply();
      },
      destroy() {
        cancelAnimationFrame(anim);
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        window.removeEventListener('pointercancel', onUp);
        window.removeEventListener('resize', onResize);
        host.innerHTML = '';
      }
    };
    requestAnimationFrame(() => {
      vb = fit(full, -6);
      apply();
    });
    return api;
  }

  return { mount };
})();
