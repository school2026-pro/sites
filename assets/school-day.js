"use strict";
window.SchoolDay = (() => {
  const D = window.CAMPUS_GUIDE;
  const esc = (s) =>
    String(s ?? "").replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    );
  let building = "すべて",
    floor = "all",
    query = "",
    selected = null,
    returnFocus = null,
    campus = null;
  const buildings = ["すべて", "3号館", "2号館", "1号館", "体育館", "屋外"];
  const buildingName = (b) => (b === "すべて" ? "全体" : b);
  function entry() {
    return `<section class="day-entry content-width"><div><span class="section-label"><span>03</span>学校の一日・校内マップ</span><h2>何時に、どこで、<br>どんな一日？</h2><p>一週間の日課を見比べて、<br>新しい教室の場所も地図で確認。</p><a class="button" href="#day">一週間の日課表を見る →</a></div><a class="entry-path" href="#day/map"><span>日課表</span><i></i><span>校舎</span><i></i><span>教室</span><strong>校内マップをひらく →</strong></a></section>`;
  }
  function shell(map) {
    return `<div class="content-width inner-page school-day"><a class="back-link" href="#home">← ホームへ</a><header class="day-heading"><span class="eyebrow">学校の資料から知る</span><h1>${map ? "あの教室は、<em>どこにある？</em>" : "一週間の流れを、<em>一枚の表で。</em>"}</h1><p>${map ? "建物と階をえらんで、教室をタップ。移動した教室もひと目でわかります。" : "全曜日を見比べて、気になる予定をタップ。"}</p></header><nav class="day-mode" aria-label="学校生活の案内"><a href="#day" ${!map ? 'aria-current="page"' : ""}>一週間の日課表</a><a href="#day/map" ${map ? 'aria-current="page"' : ""}>校内マップ</a></nav><div id="school-guide-content"></div><details class="day-sources"><summary>資料・再現した範囲について</summary><p>確認日：${D.checked}。教室名・位置・各階の並びは、学校の校舎配置図（R8年12月・Ⅲ期改修工事期間中〜3/31）をもとに描いています。図と同じく各階を並べて表示しており、実際の建物では上下に重なっています。部屋の大きさは配置図の比率に合わせた案内用の図で、実測の間取りではありません。工事の進み具合で使える経路が変わることがあるため、学校の案内を優先してください。</p><ul><li><a href="${D.sources.feature}" target="_blank" rel="noopener">学校公式の日課表・教育の特徴 ↗</a></li><li><a href="${D.sources.daily}" target="_blank" rel="noopener">日課表の原図 ↗</a></li><li><a href="${D.sources.construction}" target="_blank" rel="noopener">学校の工事・通行に関する案内 ↗</a></li></ul></details></div>`;
  }
  function render(mode) {
    campus?.destroy();
    campus = null;
    document.body.classList.remove("map-is-expanded");
    const map = mode === "map";
    document.querySelector("main").innerHTML = shell(map);
    if (map) {
      drawMap();
      let id = "";
      try {
        id = decodeURIComponent(location.hash.split("/")[2] || "");
      } catch {}
      const r = D.rooms.find((x) => x.id === id);
      if (r) {
        chooseBuilding(r.building, String(r.floor));
        openRoom(id);
      }
    } else drawDay();
  }
  function dailyCell(day, index, common = false, rowspan = 1) {
    const r = D.schedule(day)[index];
    if (!r) return '<td class="day-unused">—</td>';
    const time =
      r.start +
      (r.end && r.end !== r.start
        ? "〜" + (r.name.startsWith("ER") ? "（" + r.end + "）" : r.end)
        : "");
    return `<td ${common ? 'colspan="5"' : ""} ${rowspan > 1 ? `rowspan="${rowspan}"` : ""}><button type="button" class="daily-cell ${common ? "common-cell" : ""} ${r.name.startsWith("ER") ? "er-cell" : ""}" data-daily-day="${day}" data-daily-index="${index}" aria-label="${common ? "全曜日" : D.days.find((x) => x[0] === day)[1]} ${time} ${r.name}の説明"><span class="daily-cell-time"><span>${r.start === "ER終了後" ? "ER後" : r.start}</span>${r.end && r.end !== r.start ? `<span class="daily-cell-end">${r.name.startsWith("ER") ? `<span class="er-time-to">〜</span><span class="er-time-end">(${r.end})</span>` : "〜" + r.end}</span>` : ""}</span><strong>${r.name}</strong><span class="cell-arrow" aria-hidden="true">↗</span></button></td>`;
  }
  function mergedDailyCell(name) {
    const groups = [];
    for (const [day, label] of D.days) {
      const r = D.schedule(day).find((r) => r.name === name);
      if (!r) continue;
      let g = groups.find((g) => g.start === r.start && g.end === r.end);
      if (!g) {
        g = { start: r.start, end: r.end, days: [] };
        groups.push(g);
      }
      g.days.push(label.slice(0, 1));
    }
    return `<td colspan="5"><button type="button" class="daily-cell common-cell merged-cell" data-daily-name="${name}"><span class="merged-times">${groups.map((g) => `<span class="merged-time"><small>${g.days.length === 5 ? "全曜日" : g.days.join("・")}</small><span>${g.start}${g.end && g.end !== g.start ? "〜" + g.end : ""}</span></span>`).join("")}</span><strong>${name}</strong><span class="cell-arrow" aria-hidden="true">↗</span></button></td>`;
  }
  function drawDay() {
    const afternoon = ["5校時", "6校時", "清掃", "帰りの会"].map(
      (name) => `<tr><th scope="row">${name}</th>${mergedDailyCell(name)}</tr>`,
    );
    afternoon.push(
      `<tr><th scope="row">ER</th><td colspan="2" class="day-unused">—</td>${dailyCell("wed", 9)}<td colspan="2" class="day-unused">—</td></tr>`,
    );
    document.querySelector("#school-guide-content").innerHTML =
      `<section class="weekly-schedule" aria-labelledby="weekly-title"><div class="daily-title-row"><h2 id="weekly-title">一週間の日課表</h2><a class="source-pill" href="${D.sources.daily}" target="_blank" rel="noopener">公式の原図 ↗</a></div><p class="weekly-hint">午前・午後とも予定ごとに一つにつなげました。曜日で時刻が違うものは、同じ欄にまとめています。どの予定もタップすると説明が開きます。</p><div class="weekly-table-wrap"><table class="weekly-table"><caption class="sr-only">月曜日から金曜日までの時刻順の日課表。予定のボタンで説明を表示します。</caption><colgroup><col class="period-col"><col span="5"></colgroup><thead><tr><th scope="col">区分</th>${D.days.map(([, name]) => `<th scope="col">${name.slice(0, 1)}<span class="weekday-long">曜日</span></th>`).join("")}</tr></thead><tbody>${["予鈴", "朝の会", "1校時", "2校時", "3校時", "4校時", "昼の時間"].map((name, i) => `<tr><th scope="row">${name}</th>${dailyCell("mon", i, true)}</tr>`).join("")}${afternoon.join("")}<tr><th scope="row">放課後</th>${mergedDailyCell("放課後")}</tr><tr class="weekly-leave"><th scope="row">完全下校</th>${mergedDailyCell("完全下校")}</tr></tbody></table></div><aside class="schedule-footnotes"><p>水曜日のERは「14:05〜（15:55）オープンエンド」。終了時刻は固定ではありません。完全下校は通常17:00、木曜日16:45。公式の試合前3週間は18:00との注記があります。</p><p>この表は授業時刻の「日課表」です。各学級の教科の並びは含みません。</p></aside><dialog id="daily-detail" aria-labelledby="daily-detail-title"><button type="button" class="daily-close" aria-label="予定の説明を閉じる">×</button><div id="daily-detail-body"></div></dialog></section>`;
    const dlg = document.querySelector("#daily-detail");
    let focus = null;
    document.querySelectorAll("[data-daily-day]").forEach(
      (b) =>
        (b.onclick = () => {
          focus = b;
          const r = D.schedule(b.dataset.dailyDay)[
            Number(b.dataset.dailyIndex)
          ];
          document.querySelector("#daily-detail-body").innerHTML =
            `<span class="eyebrow">学校の一日</span><h2 id="daily-detail-title">${r.name}</h2><p class="detail-time">${r.start}${r.end && r.end !== r.start ? "〜" + (r.name.startsWith("ER") ? "（" + r.end + "）" : r.end) : ""}</p><p>${r.text}</p><a href="${r.name.startsWith("ER") ? D.sources.er : D.sources.daily}" target="_blank" rel="noopener">公式資料で確認 ↗</a>`;
          dlg.showModal();
        }),
    );
    document.querySelectorAll("[data-daily-name]").forEach(
      (b) =>
        (b.onclick = () => {
          focus = b;
          const name = b.dataset.dailyName;
          document.querySelector("#daily-detail-body").innerHTML =
            `<span class="eyebrow">学校の一日</span><h2 id="daily-detail-title">${name}</h2>${D.days
              .map(([day, label]) => {
                const r = D.schedule(day).find((r) => r.name === name);
                return r
                  ? `<section class="daily-variant"><h3>${label} <span>${r.start}${r.end && r.end !== r.start ? "〜" + r.end : ""}</span></h3><p>${r.text}</p></section>`
                  : "";
              })
              .join(
                "",
              )}<a href="${D.sources.daily}" target="_blank" rel="noopener">公式資料で確認 ↗</a>`;
          dlg.showModal();
        }),
    );
    document.querySelector(".daily-close").onclick = () => dlg.close();
    dlg.addEventListener("close", () => focus?.focus({ preventScroll: true }));
    bindBackdrop(dlg);
  }
  const norm = (s) =>
    String(s)
      .normalize("NFKC")
      .toLowerCase()
      .replace(/[年組\s・･]/g, "");
  function bindBackdrop(dlg) {
    dlg.addEventListener("click", (e) => {
      if (e.target === dlg) {
        const b = dlg.getBoundingClientRect();
        if (
          e.clientX < b.left ||
          e.clientX > b.right ||
          e.clientY < b.top ||
          e.clientY > b.bottom
        )
          dlg.close();
      }
    });
  }
  const LEGEND = [
    ["class", "普通教室"],
    ["special", "特別教室"],
    ["space", "学習スペース・図書館"],
    ["research", "教科の研究室"],
    ["care", "保健室・相談"],
    ["staff", "職員・事務"],
    ["outdoor", "体育館・屋外"],
  ];
  const typeGroup = {
    science: "special",
    music: "special",
    home: "special",
    art: "special",
    technology: "special",
    steam: "special",
    lab: "special",
    multipurpose: "special",
    lc: "space",
    library: "space",
    fieldlab: "space",
    wellbeing: "space",
    studio: "space",
    health: "care",
    support: "care",
    council: "care",
    gym: "outdoor",
    ground: "outdoor",
    pool: "outdoor",
  };
  const floorsOf = (b) =>
    [
      ...new Set(
        D.rooms
          .filter((r) => b === "すべて" || r.building === b)
          .map((r) => r.floor),
      ),
    ].sort();
  function drawMap() {
    document.querySelector("#school-guide-content").innerHTML =
      `<section class="campus-explorer" aria-labelledby="campus-map-title"><div class="daily-title-row"><h2 id="campus-map-title">校内マップ</h2><span class="map-edition">R8年12月の配置</span></div>
      <div class="map-stage cmap" id="map-stage">
        <div class="cmap-bar">
          <div class="cmap-buildings" role="group" aria-label="表示する建物">${buildings.map((b) => `<button type="button" data-map-building="${b}" aria-pressed="${building === b}">${buildingName(b)}</button>`).join("")}</div>
          
        </div>
        <div class="cmap-sub"><div id="map-floor-switch" role="group" aria-label="表示する階"></div><p id="map-mode-label" role="status"></p></div>
        <div class="cmap-view"><div id="campus-map-host" class="cmap-host"></div><div class="cmap-tools" role="group" aria-label="地図の操作"><button type="button" id="map-zoom-out" aria-label="縮小">−</button><button type="button" id="map-zoom-in" aria-label="拡大">＋</button><button type="button" id="map-expand" aria-label="地図を大きく表示" aria-pressed="false">⛶</button></div></div>
        <div class="cmap-legend" aria-label="凡例">${LEGEND.map(([k, t]) => `<span><i class="sw sw-${k}"></i>${t}</span>`).join("")}<span><i class="sw sw-moved"></i>プレハブ校舎から移動</span><span><i class="sw sw-zone"></i>Ⅲ期改修工事中（〜3/31）</span></div>
        <p class="cmap-hint">ドラッグで移動・2本指で拡大縮小（パソコンは Ctrl＋ホイール）。教室をタップすると説明が開きます。</p>
      </div>
      <div class="campus-model-note"><strong>プレハブ校舎から2号館へ移った教室</strong><p>保健室・サイエンスラボ・ミュージックラボ・家庭科室・事務室などは、配置図で「プレハブ校舎から移動」と色分けされています（地図では黄色の印）。地図は配置図と同じく各階を並べて描いていて、実際は同じ建物の中で上下に重なっています。工事中（3/31まで）は通れる経路が変わることがあるので、学校の案内を優先してください。</p></div>
      <section class="campus-room-panel" aria-labelledby="campus-selection-title"><div class="daily-title-row"><h3 id="campus-selection-title">教室を探す</h3><span id="room-count" role="status"></span></div><div class="campus-filter-row"><label class="campus-search"><span>教室を検索</span><input id="campus-query" type="search" value="${esc(query)}" placeholder="2A・保健室・サイエンスラボなど"></label></div><p id="room-scope" class="room-scope"></p><div id="room-list"></div></section>
      <dialog id="campus-room-dialog" aria-labelledby="room-dialog-title"><div class="room-dialog-top"><span class="eyebrow">教室の案内</span><button type="button" id="room-dialog-close" aria-label="教室の説明を閉じる">×</button></div><div id="room-dialog-body"></div></dialog></section>`;
    campus = CampusMap.mount(document.querySelector("#campus-map-host"), {
      rooms: D.rooms.map((r) => ({
        ...r,
        type: r.type,
        group: typeGroup[r.type],
      })),
      map: D.map,
      onSelectRoom: (id) => openRoom(id),
      onSelectBuilding: (id) => chooseBuilding(id),
      onSelectFloor: (b, f) => chooseBuilding(b, f),
    });
    document.querySelector("#map-zoom-in").onclick = () => campus.zoomIn();
    document.querySelector("#map-zoom-out").onclick = () => campus.zoomOut();
    document.querySelector("#map-expand").onclick = () => {
      const e = document
        .querySelector("#map-stage")
        .classList.toggle("map-expanded");
      document.body.classList.toggle("map-is-expanded", e);
      const b = document.querySelector("#map-expand");
      b.setAttribute("aria-pressed", String(e));
      b.setAttribute(
        "aria-label",
        e ? "地図の拡大表示を閉じる" : "地図を大きく表示",
      );
      requestAnimationFrame(() => campus?.select(building, floor));
    };
    document.querySelector("#map-stage").onkeydown = (e) => {
      if (
        e.key === "Escape" &&
        document.querySelector("#map-stage").classList.contains("map-expanded")
      )
        document.querySelector("#map-expand").click();
    };
    document
      .querySelectorAll("[data-map-building]")
      .forEach(
        (b) => (b.onclick = () => chooseBuilding(b.dataset.mapBuilding)),
      );
    document.querySelector("#campus-query").oninput = (e) => {
      query = e.target.value;
      refreshRooms();
    };
    const dlg = document.querySelector("#campus-room-dialog");
    document.querySelector("#room-dialog-close").onclick = () => dlg.close();
    dlg.addEventListener("close", () => {
      if (
        returnFocus?.isConnected &&
        !returnFocus.closest("dialog:not([open])")
      )
        returnFocus.focus({ preventScroll: true });
    });
    bindBackdrop(dlg);
    syncControls();
    refreshRooms();
    campus.select(building, floor);
  }
  function chooseBuilding(id, f = "all") {
    building = id;
    floor = id === "すべて" || id === "屋外" ? "all" : String(f);
    syncControls();
    refreshRooms();
    campus?.select(building, floor);
  }
  function syncControls() {
    document
      .querySelectorAll("[data-map-building]")
      .forEach((b) =>
        b.setAttribute(
          "aria-pressed",
          String(b.dataset.mapBuilding === building),
        ),
      );
    const fs =
      building === "すべて" || building === "屋外" ? [] : floorsOf(building);
    document.querySelector("#map-floor-switch").innerHTML = fs.length
      ? `<button type="button" data-map-floor="all" aria-pressed="${floor === "all"}">全階</button>${fs.map((f) => `<button type="button" data-map-floor="${f}" aria-pressed="${floor === String(f)}">${f}階</button>`).join("")}`
      : "";
    document.querySelectorAll("[data-map-floor]").forEach(
      (b) =>
        (b.onclick = () => {
          const value = b.dataset.mapFloor;
          chooseBuilding(building, value);
          document
            .querySelector(`[data-map-floor="${value}"]`)
            ?.focus({ preventScroll: true });
        }),
    );
    document.querySelector("#map-mode-label").textContent =
      building === "すべて"
        ? "学校全体。建物名か上のボタンで拡大できます。"
        : building === "屋外"
          ? "グラウンド・プール・門"
          : floor === "all"
            ? `${building}の全階（図では各階を並べて表示）`
            : `${building} ${floor}階`;
  }
  function filteredRooms() {
    const q = norm(query);
    if (q)
      return D.rooms.filter((r) =>
        norm(
          `${r.name} ${r.label || ""} ${r.building} ${r.floor}階 ${r.id.replace("class-", "")}`,
        ).includes(q),
      );
    return D.rooms.filter(
      (r) =>
        !["wc", "stairs", "elevator"].includes(r.type) &&
        (building === "すべて" || r.building === building) &&
        (floor === "all" || String(r.floor) === floor),
    );
  }
  function roomButton(r) {
    return `<button type="button" data-list-room="${r.id}" class="room-list-button ${selected === r.id ? "selected" : ""}${r.moved ? " is-moved" : ""}"><small>${r.building}${r.floor ? " " + r.floor + "階" : ""}${r.moved ? "<em>移動</em>" : ""}</small><strong>${esc(r.name)}</strong><span>${r.closed ? "閉鎖中" : "地図と説明 "} ↗</span></button>`;
  }
  function refreshRooms() {
    const rows = filteredRooms();
    document.querySelector("#room-list").innerHTML = rows.length
      ? rows.map(roomButton).join("")
      : '<p class="map-empty">該当する教室がありません。別の言葉で探すか、建物を変えてみてください。</p>';
    document.querySelector("#room-count").textContent = rows.length + "件";
    document.querySelector("#room-scope").textContent = query
      ? `「${query}」の検索結果（全体から）。地図では該当する教室を強調しています。`
      : `表示中：${buildingName(building)}${floor === "all" ? "" : " " + floor + "階"}（トイレ・階段は地図で確認できます）`;
    document
      .querySelectorAll("#room-list [data-list-room]")
      .forEach((b) => (b.onclick = () => openRoom(b.dataset.listRoom)));
    campus?.setMatches(query ? rows.map((r) => r.id) : []);
  }
  function openRoom(id) {
    const r = D.rooms.find((x) => x.id === id);
    if (!r) return;
    campus?.highlight(id);
    returnFocus = document.activeElement;
    selected = id;
    document
      .querySelectorAll("[data-list-room]")
      .forEach((n) =>
        n.classList.toggle("selected", n.dataset.listRoom === id),
      );
    const desc = D.descriptions[r.type] || D.descriptions.staff;
    const where = r.building + (r.floor ? " / " + r.floor + "階" : " / 屋外");
    const status = r.closed
      ? '<div class="room-status closed">配置図では「閉鎖」と表示されています。</div>'
      : r.moved
        ? '<div class="room-status moved">配置図で「プレハブ校舎から移動」と色分けされた部屋です。以前の場所と間違えないようにしましょう。</div>'
        : "";
    document.querySelector("#room-dialog-body").innerHTML =
      `<div class="room-location">${where}</div><h2 id="room-dialog-title">${esc(r.name)}</h2>${status}<section><h3>${esc(desc[0])}</h3><p>${esc(desc[1])}</p></section><dl class="room-facts"><div><dt>建物</dt><dd>${r.building}</dd></div><div><dt>階</dt><dd>${r.floor ? r.floor + "階" : "屋外"}</dd></div><div><dt>根拠</dt><dd>校舎配置図（R8年12月）</dd></div></dl><section class="room-confirmation"><h3>情報について</h3><p>${esc(desc[2])}</p><p>用途の説明には一般的な役割を含みます。設備・使用学年・利用時間を断定するものではありません。</p></section><div class="room-dialog-actions"><button type="button" class="button" id="room-locate">地図でこの場所を見る →</button></div>`;
    document.querySelector("#room-locate").onclick = () => {
      document.querySelector("#campus-room-dialog").close();
      chooseBuilding(r.building, r.floor ? String(r.floor) : "all");
      campus?.highlight(id);
      document
        .querySelector("#map-stage")
        .scrollIntoView({ block: "center", behavior: "auto" });
    };
    const dlg = document.querySelector("#campus-room-dialog");
    if (!dlg.open) dlg.showModal();
  }

  window.addEventListener("hashchange", () => {
    if (location.hash === "#main") return;
    campus?.destroy();
    campus = null;
    document.body.classList.remove("map-is-expanded");
  });
  return { render, entry };
})();
