import type {SearchSource, SearchableItem} from '@astryxdesign/core/Typeahead';
import {SCHOOL_DATA} from '../data/school-data.js';
import {CAMPUS_GUIDE} from '../data/campus.js';
import {AXES} from './axes';
import {norm, reading} from './text';

/**
 * サイト内検索の索引（旧サイト search.js から移植）。
 * ページ・部活・委員会・先生・日課・教室を、入力に合わせてその場で絞り込む。検索した言葉はどこにも送信・保存しない。
 */
export interface SearchAux {
  kind: string;
  sub: string;
  href: string;
  openId?: string;
  key: string;
  yomi: string;
  extra: string;
}
export type SearchItem = SearchableItem<SearchAux>;

export const KIND_ORDER = ['ページ', '部活動', '委員会', '先生', 'ランキング', '日課', '教室・場所'];

function buildIndex(): SearchItem[] {
  const rows: SearchItem[] = [];
  const add = (kind: string, title: string, href: string, sub = '', keywords = '', openId = '') =>
    rows.push({
      id: `${kind}:${title}:${href}:${rows.length}`,
      label: title,
      auxiliaryData: {
        kind, sub, href, openId: openId || undefined,
        key: norm(title),
        yomi: reading(title),
        extra: norm(`${sub} ${keywords}`) + reading(`${sub} ${keywords}`),
      },
    });

  const clubs = SCHOOL_DATA.clubs;
  const sports = clubs.filter((c) => c.category === '運動部').length;
  ([
    ['ホーム', '#home', 'トップページ', 'はじめに'],
    ['先生図鑑', '#teachers', '先生の個性と授業のコツ', '先生 教科 授業'],
    ['先生ランキング', '#teachers/rankings', '5つの見方で先生を知る', 'ランキング 順位'],
    ['部活動ガイド', '#clubs', `運動部${sports}・文化部${clubs.length - sports}`, '部活 クラブ'],
    ['部活診断', '#clubs/quiz', '5つの質問で部活を探す', '診断 おすすめ 質問'],
    ['委員会ガイド', '#committees', `${SCHOOL_DATA.committees.length}の委員会`, '委員会 生徒会'],
    ['委員会診断', '#committees/quiz', '5つの質問で委員会を探す', '診断 おすすめ 質問'],
    ['まなびやナビ・時間割（日課表）', '#day', '月〜金の日課を見比べる', '学校の一日 日課 時間割 時間 チャイム 下校 何時 まなびや 学校の説明'],
    ['まなびやナビ・校内マップ', '#day/map', '校舎・教室の場所（R8年12月の配置）', '地図 マップ 場所 校舎 何階 移動 新しい 教室 2号館 まなびや 学校の説明'],
    ['学校生活の本音', '#voices', '先輩たちの声', '声 感想 口コミ 新入生'],
    ['気になるリスト', '#saved', 'メモした部活・委員会を見比べる', 'メモ 比較 保存'],
    ['このサイトについて', '#about', '企画と集計の方針', 'アンケート 集計 方針'],
    ['マイ手帳', 'notebook/', '予定・振り返り・時間割・持ち物（ログイン）', '手帳 予定 カレンダー 持ち物 ログイン'],
  ] as const).forEach(([t, h, s, k]) => add('ページ', t, h, s, k));

  Object.entries(AXES).forEach(([key, [label]]) =>
    add('ランキング', `${label}ランキング`, `#teachers/rankings/${key}`, '先生ランキング'),
  );
  clubs.forEach((c) => add('部活動', c.name, '#clubs', c.category, c.summary, c.id));
  SCHOOL_DATA.committees.forEach((c) => add('委員会', c.name, '#committees', '委員会', c.summary, c.id));
  SCHOOL_DATA.teachers.forEach((t) => add('先生', t.name, '#teachers', t.subject, t.summary, t.id));

  const seen = new Set<string>();
  CAMPUS_GUIDE.days.forEach(([day, label]) =>
    CAMPUS_GUIDE.schedule(day).forEach((r) => {
      if (seen.has(r.name)) return;
      seen.add(r.name);
      add('日課', r.name, `#day/${day}`, `${label}など ${r.start}${r.end && r.end !== r.start ? '〜' + r.end : ''}`);
    }),
  );
  const rooms = new Set<string>();
  CAMPUS_GUIDE.rooms
    .filter((r) => !['wc', 'stairs', 'elevator'].includes(r.type))
    .forEach((r) => {
      const k = r.name + r.building;
      if (rooms.has(k)) return;
      rooms.add(k);
      add('教室・場所', r.name, `#day/map/${encodeURIComponent(r.id)}`, r.floor ? `${r.building} ${r.floor}階` : '屋外');
    });
  return rows;
}

let index: SearchItem[] | null = null;

export function findItems(q: string): SearchItem[] {
  const n = norm(q);
  if (!n) return [];
  index ||= buildIndex();
  return index
    .map((r) => {
      const a = r.auxiliaryData!;
      const s = a.key.startsWith(n) || a.yomi.startsWith(n) ? 3
        : a.key.includes(n) || a.yomi.includes(n) ? 2
        : a.extra.includes(n) ? 1 : 0;
      return {r, s};
    })
    .filter((x) => x.s)
    .sort((a, b) => b.s - a.s ||
      KIND_ORDER.indexOf(a.r.auxiliaryData!.kind) - KIND_ORDER.indexOf(b.r.auxiliaryData!.kind))
    .slice(0, 40)
    .map((x) => x.r);
}

export const SUGGEST = ['部活診断', '昼の時間', '図書', '生徒会', '保健室', '校内マップ'];

/** 何も入力していないときは、よく使う候補を出す */
export const searchSource: SearchSource<SearchItem> = {
  search: (q) => findItems(q),
  bootstrap: () => SUGGEST.flatMap((s) => findItems(s).slice(0, 1)),
};
