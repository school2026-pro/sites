import {timetableRoute} from './timetable-share';
import {readClassNotice, type ClassNotice} from './class-notice';
import SchoolDay from "./SchoolDay";
import Chat from "./Chat";
import { createTapCounter, forgetOldUnlock } from "./secret";
import Unlock from "./Unlock";
import type {ComponentType, SVGProps} from 'react';
import {AppShell} from '@astryxdesign/core/AppShell';
import {TopNav, TopNavHeading} from '@astryxdesign/core/TopNav';
import {SideNav, SideNavItem, SideNavSection} from '@astryxdesign/core/SideNav';
import {Icon} from '@astryxdesign/core/Icon';
import {VStack, HStack, StackItem} from '@astryxdesign/core/Stack';
import {Grid} from '@astryxdesign/core/Grid';
import {Center} from '@astryxdesign/core/Center';
import {Card} from '@astryxdesign/core/Card';
import {Heading} from '@astryxdesign/core/Heading';
import {Text} from '@astryxdesign/core/Text';
import {Button} from '@astryxdesign/core/Button';
import {IconButton} from '@astryxdesign/core/IconButton';
import {Badge} from '@astryxdesign/core/Badge';
import {Token} from '@astryxdesign/core/Token';
import {Banner} from '@astryxdesign/core/Banner';
import {Link} from '@astryxdesign/core/Link';
import {List} from '@astryxdesign/core/List';
import {Item} from '@astryxdesign/core/Item';
import {Divider} from '@astryxdesign/core/Divider';
import {Spinner} from '@astryxdesign/core/Spinner';
import {StatusDot} from '@astryxdesign/core/StatusDot';
import {EmptyState} from '@astryxdesign/core/EmptyState';
import {ProgressBar} from '@astryxdesign/core/ProgressBar';
import {Dialog, DialogHeader} from '@astryxdesign/core/Dialog';
import {SegmentedControl, SegmentedControlItem} from '@astryxdesign/core/SegmentedControl';
import {TextInput} from '@astryxdesign/core/TextInput';
import {TextArea} from '@astryxdesign/core/TextArea';
import {NumberInput} from '@astryxdesign/core/NumberInput';
import {CheckboxInput} from '@astryxdesign/core/CheckboxInput';
import {Selector} from '@astryxdesign/core/Selector';
import {DateInput} from '@astryxdesign/core/DateInput';
import {TimeInput} from '@astryxdesign/core/TimeInput';
import type {ISODateString} from '@astryxdesign/core/Calendar';
import type {ISOTimeString} from '@astryxdesign/core/TimeInput';
import {
  CalendarDaysIcon, TableCellsIcon, CalendarIcon, PencilSquareIcon, ChartBarIcon, ChatBubbleLeftRightIcon, BookOpenIcon,
  ClockIcon, ChevronLeftIcon, ChevronRightIcon, PlusIcon, ArrowRightIcon, ArrowDownTrayIcon, CheckCircleIcon,
} from '@heroicons/react/24/outline';
import {
  CalendarDaysIcon as CalendarDaysSolid, TableCellsIcon as TableCellsSolid, CalendarIcon as CalendarSolid,
  PencilSquareIcon as PencilSquareSolid, ChartBarIcon as ChartBarSolid, ChatBubbleLeftRightIcon as ChatBubbleLeftRightSolid,
  CheckCircleIcon as CheckCircleSolid,
} from '@heroicons/react/24/solid';

import type {ComponentType as DoodleType} from 'react';
import {Sparkle, Squiggle, Loop, Dots, Arrow, Marker, Sticker, Note, Cloud, Heart, Star, Pencil, Notes, Smiley, Sun, Check, Bubble, Spiral, Book, Flower} from './Doodles';
import {Rough, ScrollPencil} from './Playful';

type D = DoodleType<{className?: string; speed?: number}>;
/** 画面の色ごとに、ちがう落書きを散らす */
const EXTRA: Record<string, [D, D, D]> = {
  blue: [Sun, Pencil, Star],
  green: [Book, Check, Notes],
  teal: [Cloud, Star, Pencil],
  pink: [Heart, Flower, Smiley],
  purple: [Star, Spiral, Check],
  orange: [Bubble, Heart, Star],
};
import {IconTile} from './IconTile';

type HeroIcon = ComponentType<SVGProps<SVGSVGElement>>;
const VIEW_TONE: Record<string, 'blue' | 'green' | 'teal' | 'pink' | 'purple' | 'orange'> = {
  today: 'blue', school: 'green', calendar: 'teal', review: 'pink', insights: 'purple', chat: 'orange',
};
const VIEW_STICKER: Record<string, string> = {
  today: '☀️ きょう', school: '🎒 準備', calendar: '🗓️ 見渡す', review: '✍️ ふり返り', insights: '📈 足あと', chat: '💬 ひみつ',
};
const CAT_COLORS = ['blue', 'green', 'orange', 'purple', 'gray'] as const;
import { type SchoolDay as SchoolDayRecord } from "./school-model";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  Entry,
  Reflection,
  addDays,
  todayJST,
  categories,
  insights,
  overlaps,
  validDate,
  entryInput,
  reflectionInput,
} from "./model";
export type PlannerApi = (
  path: string,
  method?: string,
  body?: unknown,
) => Promise<any>;
type Props = {
  uid?: string;
  signedIn: boolean;
  displayName: string;
  api: PlannerApi;
  onSignIn: () => void;
  onSignOut: () => Promise<void>;
};
type Draft = Omit<Entry, "id" | "version"> & { id?: string; version?: number };
const names = ["日", "月", "火", "水", "木", "金", "土"];
const dateLabel = (d: string) => {
  const x = new Date(d + "T12:00:00Z");
  return `${x.getUTCMonth() + 1}月${x.getUTCDate()}日（${names[x.getUTCDay()]}）`;
};
const monthLabel = (d: string) =>
  `${d.slice(0, 4)}年 ${Number(d.slice(5, 7))}月`;
function moveMonth(d: string, n: number) {
  const x = new Date(d.slice(0, 7) + "-01T12:00:00Z");
  x.setUTCMonth(x.getUTCMonth() + n);
  return x.toISOString().slice(0, 10);
}
const blankReview = (date: string): Reflection => ({
  date,
  mood: 3,
  focus: 3,
  minutes: 0,
  wins: "",
  obstacles: "",
  learned: "",
  next_action: "",
  version: 0,
});
const freshEntry = (date: string): Draft => ({
  date,
  title: "",
  kind: "task",
  start: null,
  end: null,
  category: "学習",
  priority: 2,
  notes: "",
  done: 0,
});
const sorted = (es: Entry[]) =>
  [...es].sort(
    (a, b) =>
      (a.start || "99").localeCompare(b.start || "99") ||
      a.priority - b.priority ||
      a.title.localeCompare(b.title, "ja"),
  );
const bound = (d: string) =>
  d < "2000-01-01" ? "2000-01-01" : d > "2100-12-31" ? "2100-12-31" : d;
const range = (date: string) => ({
  from: bound(addDays(date.slice(0, 7) + "-01", -42)),
  to: bound(addDays(moveMonth(date, 1), 42)),
});
const stamp = (e: Entry) =>
  e.start
    ? `${e.start}${e.end ? "–" + e.end : ""}`
    : e.kind === "event"
      ? "終日"
      : "時刻なし";
const pageHints: Record<string, string> = {
  today: "今日の予定と、学校の準備をひと目で。",
  school: "授業ごとの持ち物をまとめて、準備を軽やかに。",
  calendar: "一週間も、一か月も。自分のペースを見渡そう。",
  review: "できたことを見つけて、明日の一歩へ。",
  insights: "積み重ねた記録から、自分のリズムを見つけよう。",
  chat: "名前やコードでつながる、友だちとの会話。",
};
export default function Planner({
  uid,
  signedIn,
  displayName,
  api,
  onSignIn,
  onSignOut,
}: Props) {
  const [demo, setDemo] = useState(false),
    [view, setView] = useState(() =>
      window.location.hash === "#school" || (window.location.hash.startsWith("#notice=") || timetableRoute(window.location.hash)) ? "school" : "today",
    ),
    [calendar, setCalendar] = useState("month"),
    [date, setDate] = useState(() => readClassNotice(window.location.hash).notice?.date ?? (timetableRoute(window.location.hash) ? addDays(todayJST(), 1) : todayJST())),
    [entries, setEntries] = useState<Entry[]>([]),
    [reflections, setReflections] = useState<Reflection[]>([]),
    [loading, setLoading] = useState(false),
    [error, setError] = useState(""),
    [notice, setNotice] = useState(""),
    [limited, setLimited] = useState(false),
    [filter, setFilter] = useState("すべて");
  const [editor, setEditor] = useState<Draft | null>(null),
    [editorError, setEditorError] = useState(""),
    [busy, setBusy] = useState(false),
    [review, setReview] = useState<Reflection>(() => blankReview(date)),
    [dirty, setDirty] = useState(false),
    [reviewStatus, setReviewStatus] = useState(""),
    [undo, setUndo] = useState<{
      id: string;
      version: number;
      entry?: Entry;
    } | null>(null);
  const [schooldays, setSchooldays] = useState<SchoolDayRecord[]>([]),
    [schoolDirty, setSchoolDirty] = useState(false),
    [chatDirty, setChatDirty] = useState(false);
  const dlg = useRef<HTMLDialogElement>(null),
    editorOrigin = useRef<HTMLElement | null>(null),
    requestNumber = useRef(0),
    signedInRef = useRef(signedIn);
  const active = signedIn || demo,
    today = todayJST(),
    stats = insights(entries, reflections, date);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [view, active]);
  const message = (text: string) => {
    setNotice(text);
  };
  // 隠しコマンド（secret.ts）：見出しを素早く5回タップすると演出が出て、チャットがメニューに現れる。
  // 解放はこのページを開いている間だけ（再読み込みで隠れる）。
  const [chatOpen, setChatOpen] = useState(false),
    [celebrate, setCelebrate] = useState(false);
  useEffect(() => {
    forgetOldUnlock();
  }, []);
  const unlockRef = useRef(() => {});
  unlockRef.current = () => {
    if (chatOpen) {
      message("チャットはメニューにあります。");
      return;
    }
    setChatOpen(true);
    setCelebrate(true);
  };
  const secretTap = useRef(createTapCounter(() => unlockRef.current())).current;
  function hideChat() {
    if (busy) {
      message("保存処理が終わるまでお待ちください。");
      return;
    }
    if (chatDirty && !confirm("未保存の入力を破棄して、チャットを隠しますか？"))
      return;
    setChatDirty(false);
    setChatOpen(false);
    setView("today");
    setError("");
    message("チャットをメニューから隠しました。");
  }
  function requestLogin() {
    if (busy) return;
    if (
      (dirty || schoolDirty || chatDirty || editor) &&
      !confirm("未保存の入力を破棄してログイン画面を開きますか？")
    )
      return;
    onSignIn();
  }
  async function requestLogout() {
    if (busy) return;
    if (
      (dirty || schoolDirty || chatDirty || editor) &&
      !confirm("未保存の入力を破棄してログアウトしますか？")
    )
      return;
    setBusy(true);
    try {
      await onSignOut();
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  }

  const load = useCallback(async () => {
    if (!signedIn || demo) return;
    const seq = ++requestNumber.current;
    setLoading(true);
    setError("");
    try {
      const p = range(date);
      const data = await api(`?from=${p.from}&to=${p.to}`);
      if (seq !== requestNumber.current) return;
      setEntries(data.entries);
      setReflections(data.reflections);
      setLimited(data.limited);
      setSchooldays(data.schooldays || []);
    } catch (e) {
      if (seq === requestNumber.current) setError((e as Error).message);
    } finally {
      if (seq === requestNumber.current) setLoading(false);
    }
  }, [date, signedIn, demo, api]);
  useEffect(() => {
    load();
  }, [load]);
  useEffect(() => {
    const subscribe = (api as any).subscribe;
    return subscribe
      ? subscribe(() => {
          if (!dirty && !schoolDirty && !editor && !busy) void load();
        })
      : undefined;
  }, [api, load, dirty, schoolDirty, editor, busy]);
  useEffect(() => {
    if (dirty) return;
    const existing = reflections.find((r) => r.date === date);
    setReview(existing || blankReview(date));
  }, [date, reflections, dirty]);
  useEffect(() => {
    const before = (e: BeforeUnloadEvent) => {
      if (dirty || schoolDirty || chatDirty || editor) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", before);
    return () => window.removeEventListener("beforeunload", before);
  }, [dirty, schoolDirty, chatDirty, editor]);
  useEffect(() => {
    if (editor && !dlg.current?.open) dlg.current?.showModal();
    if (!editor && dlg.current?.open) dlg.current.close();
  }, [editor]);
  useEffect(() => {
    const fn = () => {
      if (
        document.visibilityState === "visible" &&
        signedIn &&
        !demo &&
        !dirty &&
        !schoolDirty &&
        !editor &&
        !busy
      )
        load();
    };
    document.addEventListener("visibilitychange", fn);
    return () => document.removeEventListener("visibilitychange", fn);
  }, [load, signedIn, demo, dirty, schoolDirty, editor, busy]);
  const navigate = (nextView: string, nextDate = date) => {
    if (nextView === view && bound(nextDate) === date) return;
    if (busy) {
      message("保存処理が終わるまでお待ちください。");
      return;
    }
    if (
      (dirty || schoolDirty || chatDirty) &&
      !confirm("未保存の入力があります。変更を破棄して移動しますか？")
    )
      return;
    setDirty(false);
    setSchoolDirty(false);
    setChatDirty(false);
    setReviewStatus("");
    setView(nextView);
    setDate(bound(nextDate));
    setError("");
  };
  function startDemo() {
    setDemo(true);
    setEntries([
      {
        ...freshEntry(today),
        id: "demo-task",
        version: 1,
        title: "サンプル：英語の音読を10分",
        start: "17:00",
        end: "17:10",
      } as Entry,
      {
        ...freshEntry(today),
        id: "demo-event",
        version: 1,
        kind: "event",
        title: "サンプル：明日の持ち物を確認",
        start: "20:00",
        end: "20:15",
        category: "生活",
      } as Entry,
    ]);
    setReflections([]);
  }
  function openEditor(e?: Entry, day = date, title = "", notes = "") {
    if (busy || loading) return;
    editorOrigin.current = document.activeElement as HTMLElement;
    setEditor(e ? { ...e } : { ...freshEntry(day), title, notes });
    setEditorError("");
  }
  function openNoticeTask(item: ClassNotice) {
    const line = item.message.split('\n')[0];
    const title = line.length > 60 ? line.slice(0, 59) + '…' : line;
    const notes = [item.message, item.materials && '持ち物：' + item.materials].filter(Boolean).join('\n');
    if (entries.some(e => e.date === item.date && e.title === title && e.notes === notes)) return 'この予定はすでに手帳に入っています。';
    openEditor(undefined, item.date, title, notes);
    setEditor(current => current ? {...current, category: '学校'} : current);
    return '予定の編集画面で内容を確認してください。';
  }
  function closeEditor() {
    if (busy) return;
    if (
      editor &&
      !confirm("予定の編集を閉じますか？未保存の入力は破棄されます。")
    )
      return;
    setEditor(null);
    setEditorError("");
    editorOrigin.current?.focus();
  }
  async function saveEntry(e: React.FormEvent) {
    e.preventDefault();
    if (!editor || busy || loading) return;
    setBusy(true);
    setEditorError("");
    try {
      entryInput(editor);
      let id = editor.id,
        version = editor.version || 0;
      if (demo) {
        id = id || crypto.randomUUID();
        version++;
      } else {
        const r = await api(
          id ? `/entries/${id}` : "/entries",
          id ? "PUT" : "POST",
          editor,
        );
        id = r.id;
        version = r.version;
      }
      const saved = { ...editor, id: id!, version } as Entry;
      setEntries((es) => [...es.filter((x) => x.id !== id), saved]);
      setEditor(null);
      message("予定を保存しました。");
    } catch (e) {
      setEditorError((e as Error).message);
    } finally {
      requestNumber.current++;
      setLoading(false);
      setBusy(false);
    }
  }
  async function changeEntry(e: Entry, patch: Partial<Entry>) {
    if (busy || loading) return;
    setBusy(true);
    setError("");
    try {
      const next = { ...e, ...patch },
        result = demo
          ? { version: e.version + 1 }
          : await api("/entries/" + e.id, "PUT", next);
      setEntries((es) =>
        es.map((x) =>
          x.id === e.id ? { ...next, version: result.version } : x,
        ),
      );
      message(
        patch.date
          ? "日付を変更しました。"
          : patch.done
            ? "完了にしました。"
            : "未完了に戻しました。",
      );
    } catch (err) {
      setError((err as Error).message);
    } finally {
      requestNumber.current++;
      setLoading(false);
      setBusy(false);
    }
  }
  async function deleteEntry() {
    if (!editor?.id || busy || loading) return;
    setBusy(true);
    try {
      const e = editor as Entry;
      const result = demo
        ? { version: e.version + 1 }
        : await api("/entries/" + e.id, "DELETE", { version: e.version });
      setUndo({
        id: e.id,
        version: result.version,
        entry: demo ? e : undefined,
      });
      setEntries((es) => es.filter((x) => x.id !== e.id));
      setEditor(null);
      message("予定を削除しました。「元に戻す」で復元できます。");
    } catch (e) {
      setEditorError((e as Error).message);
    } finally {
      requestNumber.current++;
      setLoading(false);
      setBusy(false);
    }
  }
  async function restore() {
    if (!undo || busy || loading) return;
    setBusy(true);
    try {
      if (demo) {
        const e = undo.entry;
        if (e) setEntries((es) => [...es, { ...e, version: undo.version + 1 }]);
      } else {
        await api("/entries/" + undo.id, "PATCH", {
          version: undo.version,
          restore: true,
        });
        await load();
      }
      setUndo(null);
      message("予定を復元しました。");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      requestNumber.current++;
      setLoading(false);
      setBusy(false);
    }
  }
  function editReview(patch: Partial<Reflection>) {
    if (busy) return;
    setReview((r) => ({ ...r, ...patch }));
    setDirty(true);
    setReviewStatus("未保存の変更があります");
  }
  async function saveReview(e: React.FormEvent) {
    e.preventDefault();
    if (busy || loading) return;
    setBusy(true);
    setReviewStatus("保存中…");
    try {
      reflectionInput(review);
      const result = demo
        ? { version: review.version + 1 }
        : await api("/reflection", "PUT", review);
      const saved = { ...review, version: result.version };
      setReview(saved);
      setReflections((rs) => [...rs.filter((r) => r.date !== date), saved]);
      setDirty(false);
      setReviewStatus("保存しました");
      message("振り返りを保存しました。");
    } catch (e) {
      setReviewStatus((e as Error).message);
    } finally {
      requestNumber.current++;
      setLoading(false);
      setBusy(false);
    }
  }
  async function exportData() {
    if (busy || loading) return;
    setBusy(true);
    try {
      const data = demo
        ? { format: "school-planner-demo", entries, reflections }
        : await api("/export");
      const blob = new Blob([JSON.stringify(data, null, 2)], {
          type: "application/json",
        }),
        url = URL.createObjectURL(blob),
        a = document.createElement("a");
      a.href = url;
      a.download = `school-planner-${today}.json`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      message("バックアップを書き出しました。");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      requestNumber.current++;
      setLoading(false);
      setBusy(false);
    }
  }
  async function saveSchoolDay(d: SchoolDayRecord) {
    const version = demo
      ? d.version + 1
      : (await api("/schoolday", "PUT", d)).version;
    setSchooldays((ds) => [
      ...ds.filter((x) => x.date !== d.date),
      { ...d, version },
    ]);
    return version;
  }
  const dayEntries = sorted(
      entries.filter(
        (e) =>
          e.date === date && (filter === "すべて" || e.category === filter),
      ),
    ),
    dayTasks = entries.filter((e) => e.date === date && e.kind === "task"),
    doneTasks = dayTasks.filter((e) => e.done),
    overdue = entries.filter(
      (e) => e.kind === "task" && !e.done && e.date < today,
    ),
    conflicts = editor ? overlaps(entries, editor) : [];
  const navItems: [string, string, string, HeroIcon, HeroIcon][] = [
    ['today', '今日の予定', '今日', CalendarDaysIcon, CalendarDaysSolid],
    ['school', '時間割・持ち物', '時間割', TableCellsIcon, TableCellsSolid],
    ['calendar', 'カレンダー', '予定表', CalendarIcon, CalendarSolid],
    ['review', '一日の振り返り', '振り返り', PencilSquareIcon, PencilSquareSolid],
    ['insights', '一週間の記録', '記録', ChartBarIcon, ChartBarSolid],
    ['chat', 'チャット', 'チャット', ChatBubbleLeftRightIcon, ChatBubbleLeftRightSolid],
  ];
  const visibleNav = navItems.filter(([id]) => id !== 'chat' || chatOpen);
  const catColor = (c: string) => CAT_COLORS[Math.max(0, categories.indexOf(c)) % CAT_COLORS.length];

  const entryRow = (e: Entry) => (
    <Item
      key={e.id}
      onClick={() => openEditor(e)}
      startContent={
        e.kind === 'event' ? (
          <Icon icon={ClockIcon} color="secondary" label="時間の決まった予定" />
        ) : (
          <CheckboxInput
            label={`${e.title}を${e.done ? '未完了' : '完了'}にする`}
            isLabelHidden
            value={!!e.done}
            isDisabled={busy || loading}
            onChange={() => changeEntry(e, {done: e.done ? 0 : 1})}
          />
        )
      }
      label={<Text type="body" weight="medium" hasStrikethrough={!!e.done} color={e.done ? 'secondary' : 'primary'}>{e.title}</Text>}
      description={
        <HStack gap={1.5} vAlign="center" wrap="wrap">
          <Token label={e.category} size="sm" color={catColor(e.category)} />
          <Text type="supporting" color="secondary" hasTabularNumbers>{stamp(e)}</Text>
          {e.priority === 1 && <Badge variant="red" label="優先" />}
          {e.notes && <Text type="supporting" color="secondary" maxLines={1}>{e.notes}</Text>}
        </HStack>
      }
      endContent={<Icon icon={ChevronRightIcon} size="sm" color="secondary" />}
    />
  );

  function calendarContent() {
    const first = date.slice(0, 7) + '-01',
      start = addDays(first, -((new Date(first + 'T12:00:00Z').getUTCDay() + 6) % 7)),
      days = Array.from({length: 42}, (_, i) => addDays(start, i));
    const weekStart = addDays(date, -((new Date(date + 'T12:00:00Z').getUTCDay() + 6) % 7));
    const step = (n: number) => navigate('calendar', calendar === 'month' ? moveMonth(date, n) : addDays(date, 7 * n));
    return (
      <VStack gap={4}>
        <HStack gap={3} vAlign="center" hAlign="between" wrap="wrap">
          <HStack gap={2} vAlign="center">
            <IconButton label="前の期間" icon={<Icon icon={ChevronLeftIcon} />} variant="ghost" onClick={() => step(-1)} />
            <Heading level={2}>{calendar === 'month' ? monthLabel(date) : `${dateLabel(weekStart)}〜`}</Heading>
            <IconButton label="次の期間" icon={<Icon icon={ChevronRightIcon} />} variant="ghost" onClick={() => step(1)} />
          </HStack>
          <SegmentedControl label="表示の単位" value={calendar} onChange={setCalendar}>
            <SegmentedControlItem value="month" label="月" />
            <SegmentedControlItem value="week" label="週" />
          </SegmentedControl>
        </HStack>
        {calendar === 'month' ? (
          <Card padding={2}>
            <nav className="month-grid" aria-label="月間カレンダー">
              {['月', '火', '水', '木', '金', '土', '日'].map((d) => (
                <Text key={d} type="label" color="secondary" justify="center" display="block">{d}</Text>
              ))}
              {days.map((d) => {
                const es = entries.filter((e) => e.date === d);
                const hasReview = reflections.some((r) => r.date === d);
                return (
                  <button
                    key={d}
                    type="button"
                    className="calendar-day"
                    data-selected={d === date || undefined}
                    data-today={d === today || undefined}
                    data-outside={d.slice(0, 7) !== date.slice(0, 7) || undefined}
                    disabled={!validDate(d)}
                    onClick={() => navigate('calendar', d)}
                    aria-label={`${dateLabel(d)}、予定${es.length}件${hasReview ? '、振り返りあり' : ''}`}
                    aria-pressed={d === date}>
                    <Text type="body" weight="semibold" hasTabularNumbers>{Number(d.slice(8))}</Text>
                    <VStack gap={0.5} className="calendar-mini">
                      {es.slice(0, 2).map((e) => (
                        <Text key={e.id} type="supporting" maxLines={1} hasStrikethrough={!!e.done} color={e.done ? 'secondary' : 'primary'}>
                          {e.start && e.start + ' '}{e.title}
                        </Text>
                      ))}
                      {es.length > 2 && <Text type="supporting" color="secondary">+{es.length - 2}件</Text>}
                    </VStack>
                    <HStack gap={0.5} className="day-dots">
                      {es.length > 0 && <StatusDot variant="accent" label="予定あり" />}
                      {hasReview && <StatusDot variant="success" label="振り返りあり" />}
                    </HStack>
                  </button>
                );
              })}
            </nav>
          </Card>
        ) : (
          <VStack gap={3}>
            {Array.from({length: 7}, (_, i) => addDays(weekStart, i))
              .filter(validDate)
              .map((d) => {
                const es = sorted(entries.filter((e) => e.date === d));
                return (
                  <Card key={d} padding={3} variant={d === today ? 'blue' : 'default'}>
                    <VStack gap={2}>
                      <HStack gap={2} vAlign="center" hAlign="between">
                        <Button label={dateLabel(d) + (d === today ? '・今日' : '')} variant="ghost" onClick={() => navigate('today', d)} />
                        <IconButton label={dateLabel(d) + 'に予定を追加'} icon={<Icon icon={PlusIcon} />} variant="ghost" onClick={() => openEditor(undefined, d)} />
                      </HStack>
                      {es.length ? <List hasDividers>{es.map(entryRow)}</List> : <Text type="supporting" color="secondary">予定はありません</Text>}
                    </VStack>
                  </Card>
                );
              })}
          </VStack>
        )}
        <Card padding={4}>
          <VStack gap={3}>
            <HStack gap={2} vAlign="center" hAlign="between">
              <Heading level={3}>{dateLabel(date)}の予定</Heading>
              <Button label="追加" variant="ghost" icon={<PlusIcon width={16} height={16} />} onClick={() => openEditor()} />
            </HStack>
            {dayEntries.length ? (
              <List hasDividers>{dayEntries.map(entryRow)}</List>
            ) : (
              <Text type="supporting" color="secondary">日付を選んで、予定を追加できます。</Text>
            )}
          </VStack>
        </Card>
      </VStack>
    );
  }

  const heading: Record<string, [string, string]> = {
    chat: ['友だちとチャット', '友だちと、つながろう。'],
    today: ['今日の予定', '今日を、整えよう。'],
    school: ['授業と持ち物', '授業も、準備も。'],
    calendar: ['予定を見渡す', '予定を、見渡そう。'],
    review: ['一日の振り返り', '一日を、明日につなぐ。'],
    insights: ['この7日間', '一週間の、足あと。'],
  };
  const account = signedIn ? (
    <HStack gap={2} vAlign="center">
      <Text type="supporting" color="secondary" className="hide-narrow">{displayName}の手帳</Text>
      <Button label="ログアウト" variant="ghost" isDisabled={busy} onClick={requestLogout} />
    </HStack>
  ) : demo ? (
    <HStack gap={2} vAlign="center">
      <Badge variant="yellow" label="操作体験中" />
      <Button label="ログインして使う" variant="primary" onClick={requestLogin} />
    </HStack>
  ) : (
    <Button label="ログイン" variant="primary" onClick={requestLogin} />
  );

  const topNav = (
    <TopNav
      label="手帳の上部メニュー"
      heading={
        <TopNavHeading
          heading="マイ手帳"
          superheading="スクールライフ完全攻略"
          superheadingHref="https://school2026-pro.github.io/sites/"
          headingHref="./"
          logo={<IconTile icon={BookOpenIcon} tone="blue" />}
        />
      }
      endContent={account}
    />
  );

  const sideNav = active ? (
    <SideNav
      footer={
        <VStack gap={2} padding={3}>
          <Card variant="muted" padding={3}>
            <VStack gap={1}>
              <Text type="body" weight="semibold">自分のための記録。</Text>
              <Text type="supporting" color="secondary">うまくいかなかった日も、次のヒントになります。</Text>
            </VStack>
          </Card>
          <Link href="https://school2026-pro.github.io/sites/#day" isExternalLink>学校の日課表を見る</Link>
          <Button label="手帳の記録を書き出す" variant="ghost" size="sm" icon={<ArrowDownTrayIcon width={16} height={16} />} isDisabled={busy} onClick={exportData} />
        </VStack>
      }>
      <SideNavSection title="マイ手帳">
        {visibleNav.map(([id, label, , icon, solid]) => (
          <SideNavItem
            key={id}
            label={label}
            icon={icon}
            selectedIcon={solid}
            isSelected={view === id}
            onClick={() => navigate(id)}
          />
        ))}
      </SideNavSection>
    </SideNav>
  ) : undefined;

  return (
    <>
      {celebrate && (
        <Unlock
          onOpen={() => {
            setCelebrate(false);
            navigate('chat');
          }}
          onClose={() => setCelebrate(false)}
        />
      )}
      <ScrollPencil />
      <AppShell height="auto" variant="surface" topNav={topNav} sideNav={sideNav} mobileNav={false}>
        {!active ? (
          <VStack gap={8} className="frame frame-top">
            <Grid columns={{minWidth: 320, max: 2}} gap={6} align="center">
              <VStack gap={4} className="home-hero">
                <Sparkle className="d-a" speed={-0.08} />
                <Sparkle className="d-b" speed={0.12} />
                <Arrow className="d-d" />
                <Cloud className="d-f" speed={-0.2} />
                <Heart className="d-h" speed={0.1} />
                <Star className="d-j" speed={-0.15} />
                <HStack gap={2} vAlign="center" wrap="wrap">
                  <Text type="label" color="accent" weight="semibold">学校生活を、自分のペースで。</Text>
                  <Sticker tone="yellow" tilt={-5}>📓 自分だけの手帳</Sticker>
                </HStack>
                <Heading level={1} type="display-1" textWrap="balance">今日を整える。<br /><Marker>明日につなげる。</Marker></Heading>
                <Text type="large" color="secondary">時間割も、持ち物も、予定も。ひとつの手帳に。できたことを見つけて、次の一歩を決めよう。</Text>
                {timetableRoute(window.location.hash) && <Text type="body">共有時間割を見るには、このリンクを受け取ったアカウントでログインしてください。</Text>}
                <HStack gap={2} wrap="wrap">
                  <Button label="メールでログイン・新規登録" variant="primary" size="lg" onClick={requestLogin} endContent={<ArrowRightIcon width={16} height={16} />} />
                  <Button label="保存せずに操作を試す" size="lg" onClick={startDemo} />
                </HStack>
                <Note className="n-demo" tone="orange" arrow="none" tilt={-3}>↑ ログインしなくても試せるよ</Note>
                <Text type="supporting" color="secondary">予定・振り返りはログインした本人の画面にだけ表示されます。</Text>
              </VStack>
              <span className="taped tape-blue">
              <Pencil className="d-pencil" speed={0.1} />
              <Card padding={6} elevation="med" className="tilt-card">
                <VStack gap={4}>
                  <HStack hAlign="between" vAlign="center">
                    <Text type="supporting" color="secondary">{dateLabel(today)}</Text>
                    <Badge variant="blue" label="わたしの一日" />
                  </HStack>
                  <Heading level={2}>一日を、<Rough type="circle" tone="blue">三つ</Rough>のステップで。</Heading>
                  <List density="spacious" hasDividers>
                    {([
                      ['予定を置く', '授業の後、何をする？', CalendarDaysIcon],
                      ['できたら、チェック', '小さな達成も、見える形に。', CheckCircleIcon],
                      ['次の一歩を残す', '気づいたことを、明日の予定へ。', PencilSquareIcon],
                    ] as const).map(([t, d, ic], i) => (
                      <Item key={t} startContent={<IconTile icon={ic} tone={(['blue', 'green', 'pink'] as const)[i]} />} label={t} description={d} />
                    ))}
                  </List>
                </VStack>
              </Card>
              </span>
            </Grid>
            <Grid columns={{minWidth: 240}} gap={3}>
              {[
                ['授業と準備を、ひとつに', '毎日の時間割を書いて、持ち物をチェック。週全体も見渡せます。'],
                ['振り返りを深める', 'できたこと、つまずき、学び、次の一歩を整理。'],
                ['記録から気づく', '一週間の実績を見て、無理のない計画に調整。'],
              ].map(([t, d], i) => (
                <span className="lift" key={t}>
                <Card padding={5} height="100%" variant={(['green', 'pink', 'purple'] as const)[i]}>
                  <VStack gap={2}>
                    <IconTile icon={[TableCellsIcon, PencilSquareIcon, ChartBarIcon][i]} tone={(['green', 'pink', 'purple'] as const)[i]} onColor />
                    <Heading level={3}>{t}</Heading>
                    <Text type="body" color="secondary">{d}</Text>
                  </VStack>
                </Card>
                </span>
              ))}
            </Grid>
          </VStack>
        ) : (
          <VStack gap={5} className="frame frame-top">
            <Card variant={VIEW_TONE[view]} padding={6} className={`page-hero reveal tone-${VIEW_TONE[view]}`}>
              <Sparkle className="d-sparkle" speed={-0.1} />
              <Loop className="d-loop" speed={0.12} />
              <Dots className="d-dots" speed={-0.06} />
              {(() => { const [X1, X2, X3] = EXTRA[VIEW_TONE[view]] ?? EXTRA.blue; return <><X1 key={`a${view}`} className="d-x1" speed={0.08} /><X2 key={`b${view}`} className="d-x2" speed={-0.14} /><X3 key={`c${view}`} className="d-x3" speed={0.18} /></>; })()}
              <HStack gap={4} vAlign="end" hAlign="between" wrap="wrap">
                <VStack gap={2}>
                  <HStack gap={2} vAlign="center" wrap="wrap">
                    <Text type="label" weight="semibold" className="tone-text">{heading[view][0]}</Text>
                    <Sticker tone="yellow" tilt={-3}>{VIEW_STICKER[view]}</Sticker>
                  </HStack>
                  <Heading level={1} className="secret-tap" onClick={secretTap}>{heading[view][1]}</Heading>
                  <Squiggle className="d-under tone-text" />
                  <Text type="body" color="secondary">{pageHints[view]}</Text>
                </VStack>
                {view === 'chat' ? (
                  <Button label="メニューから隠す" isDisabled={busy} onClick={hideChat} />
                ) : view === 'school' ? (
                  <Button label="明日の準備へ" isDisabled={busy} onClick={() => navigate('school', addDays(today, 1))} endContent={<ArrowRightIcon width={16} height={16} />} />
                ) : (
                  <Button label="予定を追加" variant="primary" icon={<PlusIcon width={16} height={16} />} isDisabled={loading} onClick={() => openEditor()} />
                )}
              </HStack>
            </Card>

            {demo && (
              <Banner
                status="warning"
                title="操作体験モード"
                description="入力は保存されず、再読込で消えます。"
                endContent={<Button label="ログインして保存する" size="sm" onClick={requestLogin} />}
                collapsible={false}
              />
            )}
            {view !== 'chat' && (
              <HStack gap={2} vAlign="end" wrap="wrap">
                <DateInput
                  label="表示する日"
                  value={date as ISODateString}
                  min={'2000-01-01' as ISODateString}
                  max={'2100-12-31' as ISODateString}
                  isDisabled={busy}
                  format="date_weekday"
                  onChange={(v) => {
                    if (v && validDate(v)) navigate(view, v);
                  }}
                />
                <Button label="今日に戻る" variant="ghost" isDisabled={date === today} onClick={() => navigate(view, today)} />
                {loading && <Spinner label="読込中" size="sm" />}
              </HStack>
            )}
            {error && (
              <Banner
                status="error"
                title={error}
                collapsible={false}
                endContent={
                  <HStack gap={2}>
                    <Button label="再読込" size="sm" isDisabled={loading} onClick={load} />
                    {!signedInRef.current && <Button label="ログインし直す" size="sm" variant="ghost" onClick={requestLogin} />}
                  </HStack>
                }
              />
            )}
            {limited && (
              <Banner status="warning" title="表示件数の上限に達しています" description="古い未完了の予定を整理してください。集計は表示分のみです。" collapsible={false} />
            )}
            <Text type="body" role="status" aria-live="polite" className="notice">
              {notice}
              {undo && <Button label="元に戻す" size="sm" variant="secondary" isDisabled={busy} onClick={restore} />}
            </Text>

            {view === 'today' && (
              <VStack gap={4}>
                <Card padding={5} elevation="low">
                  <HStack gap={4} vAlign="center" wrap="wrap">
                    <StackItem size="fill">
                      <VStack gap={1}>
                        <Text type="label" color="secondary">{date === today ? '☀️ 今日' : dateLabel(date)}</Text>
                        <Heading level={2} type="display-3">{dateLabel(date)}</Heading>
                        <Text type="body" color="secondary">やることを、できる量から。</Text>
                      </VStack>
                    </StackItem>
                    <VStack gap={2} width={220}>
                      <HStack gap={1} vAlign="end">
                        <Text type="display-3" weight="bold" hasTabularNumbers>{doneTasks.length}</Text>
                        <Text type="body" color="secondary" hasTabularNumbers>/ {dayTasks.length} タスク完了</Text>
                      </HStack>
                      <ProgressBar label="選択日のタスク達成" isLabelHidden value={doneTasks.length} max={dayTasks.length || 1} />
                    </VStack>
                  </HStack>
                </Card>
                <SchoolDay
                  compact
                  date={date}
                  days={schooldays}
                  demo={demo}
                  loading={loading}
                  busy={busy}
                  onSave={saveSchoolDay}
                  onDirty={setSchoolDirty}
                  onBusy={setBusy}
                  onNavigate={(d) => navigate('school', d)}
                />
                <Grid columns={{minWidth: 300, max: 2}} gap={4} className="today-layout">
                  <Card padding={4} height="100%">
                    <VStack gap={3}>
                      <HStack gap={2} vAlign="center" hAlign="between" wrap="wrap">
                        <Heading level={2}>この日の予定</Heading>
                        <Selector
                          label="分類で絞り込み"
                          isLabelHidden
                          size="sm"
                          variant="secondary"
                          value={filter}
                          onChange={(v) => setFilter(v ?? 'すべて')}
                          options={['すべて', ...categories]}
                        />
                      </HStack>
                      {loading ? (
                        <Center height={120}><Spinner label="予定を読み込んでいます" /></Center>
                      ) : dayEntries.length ? (
                        <List hasDividers>{dayEntries.map(entryRow)}</List>
                      ) : (
                        <EmptyState
                          isCompact
                          icon={<Icon icon={PlusIcon} size="lg" color="secondary" />}
                          title={filter === 'すべて' ? 'まだ予定はありません' : 'この分類の予定はありません'}
                          description="今日やることを、一つから。"
                          actions={<Button label="最初の予定を追加" onClick={() => openEditor()} />}
                        />
                      )}
                    </VStack>
                  </Card>
                  <VStack gap={4}>
                    <span className="taped tape-pink tape-left"><Card padding={5} variant="yellow" className="tilt-card">
                      <VStack gap={2}>
                        <Text type="label" weight="semibold">🌙 夜のひとこと</Text>
                        <Heading level={3}>今日、どんな一日だった？</Heading>
                        <Text type="body" color="secondary">できたことを一つ見つけるだけでも、振り返りになります。</Text>
                        <HStack><Button label="振り返りを書く" onClick={() => navigate('review')} endContent={<ArrowRightIcon width={16} height={16} />} /></HStack>
                      </VStack>
                    </Card></span>
                    {overdue.length > 0 && (
                      <Card padding={4}>
                        <VStack gap={2}>
                          <HStack gap={2} vAlign="center">
                            <Heading level={3}>日付を過ぎたタスク</Heading>
                            <Badge variant="orange" label={`${overdue.length}件`} />
                          </HStack>
                          <Text type="supporting" color="secondary">そのままにせず、予定を整えよう。</Text>
                          <List hasDividers density="compact">
                            {overdue.slice(0, 5).map((e) => (
                              <Item
                                key={e.id}
                                label={e.title}
                                description={dateLabel(e.date)}
                                onClick={() => openEditor(e)}
                                endContent={<Button label="今日へ" size="sm" variant="ghost" isDisabled={busy} onClick={() => changeEntry(e, {date: today})} />}
                              />
                            ))}
                          </List>
                          {overdue.length > 5 && <Text type="supporting" color="secondary">ほか{overdue.length - 5}件。カレンダーで確認できます。</Text>}
                        </VStack>
                      </Card>
                    )}
                  </VStack>
                </Grid>
              </VStack>
            )}

            {view === 'chat' &&
              chatOpen &&
              (signedIn && uid ? (
                <Chat key={uid} uid={uid} onDraftChange={setChatDirty} onBusy={setBusy} />
              ) : (
                <Card padding={6}>
                  <VStack gap={3}>
                    <Heading level={2}>友だちとの会話は、ログインしてから。</Heading>
                    <Text type="body" color="secondary">ユーザー名・8文字のコードから相手を探せます。相手が承認すると会話が始まります。</Text>
                    <HStack><Button label="ログインしてチャットを使う" variant="primary" onClick={requestLogin} endContent={<ArrowRightIcon width={16} height={16} />} /></HStack>
                  </VStack>
                </Card>
              ))}

            {view === 'calendar' && calendarContent()}

            {view === 'review' && (
              <Grid columns={{minWidth: 320, max: 2}} gap={4} className="review-layout">
                <Card padding={5}>
                  <form onSubmit={saveReview}>
                    <VStack gap={4}>
                      <HStack gap={2} vAlign="center" hAlign="between">
                        <Heading level={2}>{dateLabel(date)}の振り返り</Heading>
                        <Badge variant={review.version ? 'green' : 'neutral'} label={review.version ? '記録あり' : '新しい記録'} />
                      </HStack>
                      {loading ? (
                        <Center height={160}><Spinner label="振り返りを読み込んでいます" /></Center>
                      ) : date > today ? (
                        <Text type="body" color="secondary">振り返りは今日までの日付で書けます。</Text>
                      ) : (
                        <>
                          <Grid columns={{minWidth: 220}} gap={4}>
                            {(['mood', 'focus'] as const).map((key, i) => (
                              <VStack key={key} gap={1.5}>
                                <SegmentedControl
                                  label={i ? '集中度' : '満足度'}
                                  value={String(review[key])}
                                  onChange={(v) => editReview({[key]: Number(v)})}
                                  layout="fill"
                                  isDisabled={busy}>
                                  {[1, 2, 3, 4, 5].map((n) => (
                                    <SegmentedControlItem key={n} value={String(n)} label={String(n)} />
                                  ))}
                                </SegmentedControl>
                                <Text type="supporting" color="secondary">{i ? '集中できた？' : '一日の満足度は？'}（1：低い　5：高い）</Text>
                              </VStack>
                            ))}
                          </Grid>
                          <NumberInput
                            label="学習した時間"
                            units="分"
                            min={0}
                            max={1440}
                            isIntegerOnly
                            isRequired
                            isDisabled={busy}
                            value={review.minutes}
                            onChange={(v: number | null) => editReview({minutes: v ?? 0})}
                          />
                          {(
                            [
                              ['wins', 'できたこと', '小さなことでもOK。何を、どこまでできた？'],
                              ['obstacles', 'つまずいたこと', 'いつ・何が気になった？責めずに、状況を書こう。'],
                              ['learned', 'そこから気づいたこと', 'うまくいった条件や、次に変えられそうなことは？'],
                              ['next_action', '次の一歩', '例：夕食後、英単語を5個だけ確認する'],
                            ] as const
                          ).map(([key, title, placeholder], i) => (
                            <TextArea
                              key={key}
                              label={`0${i + 1}　${title}`}
                              maxLength={key === 'next_action' ? 500 : 4000}
                              rows={key === 'next_action' ? 2 : 3}
                              placeholder={placeholder}
                              isDisabled={busy}
                              value={review[key]}
                              onChange={(v) => editReview({[key]: v})}
                            />
                          ))}
                          <Divider />
                          <HStack gap={3} vAlign="center" hAlign="between" wrap="wrap">
                            <Text type="supporting" color="secondary" role="status">{reviewStatus || '自動保存ではありません'}</Text>
                            <Button type="submit" variant="primary" label="振り返りを保存" isLoading={busy} isDisabled={loading} />
                          </HStack>
                        </>
                      )}
                    </VStack>
                  </form>
                </Card>
                <VStack gap={4}>
                  <span className="taped tape-pink tape-left"><Card padding={5} variant="yellow" className="tilt-card">
                    <VStack gap={2}>
                      <Text type="label" weight="semibold">✨ ふり返る → 次の予定</Text>
                      <Heading level={3}>気づきを、行動に。</Heading>
                      <Text type="body" color="secondary">「次の一歩」を明日のタスクにして、無理なく試してみよう。</Text>
                      <HStack>
                        <Button
                          label="次の一歩を翌日の予定へ"
                          endContent={<ArrowRightIcon width={16} height={16} />}
                          isDisabled={!review.next_action.trim() || dirty || date > today || busy}
                          onClick={() => {
                            const next = addDays(date, 1);
                            const title = review.next_action.trim().slice(0, 120);
                            if (entries.some((e) => e.kind === 'task' && e.date === next && e.title === title)) {
                              message('同じ日付・タイトルのタスクが既にあります。');
                              return;
                            }
                            openEditor(undefined, next, title, review.next_action.trim().length > 120 ? review.next_action.trim() : '');
                          }}
                        />
                      </HStack>
                      {dirty && <Text type="supporting" color="secondary">まず振り返りを保存してください。</Text>}
                    </VStack>
                  </Card></span>
                  <Card padding={4}>
                    <VStack gap={2}>
                      <Heading level={3}>予定と、できたことを見比べる</Heading>
                      <Text type="body">{dayTasks.length}件のタスクのうち、{doneTasks.length}件を完了。</Text>
                      {dayTasks.length ? (
                        <List density="compact">
                          {dayTasks.slice(0, 6).map((e) => (
                            <Item key={e.id} startContent={<Icon icon={e.done ? CheckCircleSolid : CheckCircleIcon} color={e.done ? 'success' : 'secondary'} />} label={e.title} />
                          ))}
                        </List>
                      ) : (
                        <Text type="supporting" color="secondary">まだタスクを登録していない日も、振り返りを書けます。</Text>
                      )}
                      <Text type="supporting" color="secondary">残った予定は、今日の量や始めるタイミングが合っていたか考えるヒントに。</Text>
                    </VStack>
                  </Card>
                  <Card padding={4} variant="muted">
                    <VStack gap={2}>
                      <Heading level={3}>書くときのヒント</Heading>
                      <Text type="body">「頑張った」で終わらせず、<Text type="inherit" weight="semibold">何を・いつ・どれくらい</Text>を入れると、あとから役立ちます。</Text>
                      <Text type="body">次の行動は、一度に一つ。「いつ始めるか」まで決めるのがおすすめ。</Text>
                      <Text type="supporting" color="secondary">記録に基づく集計と書くためのガイドです。生成AIによる文章評価ではありません。</Text>
                    </VStack>
                  </Card>
                </VStack>
              </Grid>
            )}

            {view === 'insights' && (
              <VStack gap={4}>
                <Text type="body" color="secondary">{dateLabel(addDays(date, -6))}〜{dateLabel(date)}。保存した予定と振り返りから集計しています。</Text>
                <Grid columns={{minWidth: 200}} gap={3}>
                  {([
                    ['タスクの完了', stats.done, ` / ${stats.tasks}件`],
                    ['記録した学習時間', stats.minutes, ' 分'],
                    ['振り返りを書いた日', stats.days, ' / 7日'],
                  ] as const).map(([t, v, u]) => (
                    <Card key={t} padding={4}>
                      <VStack gap={1}>
                        <Text type="label" color="secondary">{t}</Text>
                        <HStack gap={1} vAlign="end">
                          <Text type="display-3" weight="bold" hasTabularNumbers>{v}</Text>
                          <Text type="body" color="secondary">{u}</Text>
                        </HStack>
                      </VStack>
                    </Card>
                  ))}
                </Grid>
                <Card padding={5}>
                  <VStack gap={2}>
                    <Heading level={2}>記録から見えること</Heading>
                    <List listStyle="disc" density="compact">
                      {stats.messages.map((m) => <Item key={m} label={m} labelLines={4} />)}
                    </List>
                    <Text type="supporting" color="secondary">保存された記録を使ったルールに基づく集計です。記録のない日や未登録の活動は含みません。</Text>
                  </VStack>
                </Card>
                <Card padding={5}>
                  <VStack gap={3}>
                    <Heading level={2}>一日ずつ、記録を見よう。</Heading>
                    <Text type="supporting" color="secondary">学習時間は自己記録です。『未記録』と0分を区別しています。</Text>
                    <nav className="week-bars" aria-label="7日間の学習時間">
                      {Array.from({length: 7}, (_, i) => addDays(date, i - 6)).map((d) => {
                        const r = reflections.find((x) => x.date === d),
                          max = Math.max(60, ...reflections.filter((x) => x.date >= addDays(date, -6) && x.date <= date).map((x) => x.minutes));
                        return (
                          <button
                            key={d}
                            type="button"
                            onClick={() => navigate('review', d)}
                            aria-label={`${dateLabel(d)}、${r ? r.minutes + '分、満足度' + r.mood + '、集中度' + r.focus : '未記録'}`}>
                            <Text type="supporting" color={r ? 'primary' : 'secondary'} hasTabularNumbers>{r ? r.minutes + '分' : '未記録'}</Text>
                            <i style={{height: `${r ? Math.max(3, (r.minutes / max) * 100) : 3}%`}} data-unrecorded={!r || undefined} />
                            <Text type="supporting" color="secondary" hasTabularNumbers>{Number(d.slice(5, 7))}/{Number(d.slice(8))}</Text>
                          </button>
                        );
                      })}
                    </nav>
                  </VStack>
                </Card>
                <Card padding={4}>
                  <VStack gap={2}>
                    <Heading level={2}>振り返りの履歴</Heading>
                    {reflections.length ? (
                      <List hasDividers>
                        {[...reflections]
                          .sort((a, b) => b.date.localeCompare(a.date))
                          .map((r) => (
                            <Item
                              key={r.date}
                              label={r.wins || '振り返りを記録しました'}
                              description={dateLabel(r.date)}
                              onClick={() => navigate('review', r.date)}
                              endContent={<Icon icon={ChevronRightIcon} size="sm" color="secondary" />}
                            />
                          ))}
                      </List>
                    ) : (
                      <Text type="supporting" color="secondary">最初の振り返りから、記録がつながります。</Text>
                    )}
                  </VStack>
                </Card>
              </VStack>
            )}

            {view === 'school' && (
              <SchoolDay
                date={date}
                days={schooldays}
                demo={demo}
                loading={loading}
                busy={busy}
                onSave={saveSchoolDay}
                onDirty={setSchoolDirty}
                onBusy={setBusy}
                onNavigate={(d) => navigate('school', d)}
                onNoticeTask={openNoticeTask}
                shareUid={!demo ? uid : undefined}
              />
            )}

            <Divider />
            <VStack gap={1}>
              <HStack>
                <Button label="手帳の記録を書き出す" variant="ghost" size="sm" icon={<ArrowDownTrayIcon width={16} height={16} />} isDisabled={busy || loading} onClick={exportData} />
              </HStack>
              <Text type="supporting" color="secondary">
                {demo ? '操作体験中はデータを保存しません。' : '自分だけの手帳。記録はログイン中のアカウントに保存されます。'}学校公式サービスではありません。
              </Text>
              <Link href="https://school2026-pro.github.io/sites/" isExternalLink>学校案内へ戻る</Link>
            </VStack>
          </VStack>
        )}
      </AppShell>

      {active && (
        <nav className="tabbar" aria-label="手帳メニュー" style={{gridTemplateColumns: `repeat(${visibleNav.length}, 1fr)`}}>
          {visibleNav.map(([id, , short, icon, solid]) => (
            <button key={id} type="button" className="tabbar-link" aria-current={view === id ? 'page' : undefined} onClick={() => navigate(id)}>
              <Icon icon={view === id ? solid : icon} size="md" color={view === id ? 'accent' : 'secondary'} />
              <span>{short}</span>
            </button>
          ))}
        </nav>
      )}

      <Dialog isOpen={!!editor} onOpenChange={(open) => !open && closeEditor()} width={520} purpose="form" maxHeight="92dvh">
        {editor && (
          <form onSubmit={saveEntry} noValidate>
            <VStack gap={4}>
              <DialogHeader title={editor.id ? '予定を編集' : '新しい予定'} subtitle="予定をつくる" onOpenChange={() => closeEditor()} />
              <SegmentedControl label="予定の種類" value={editor.kind} onChange={(v) => setEditor({...editor, kind: v as Entry['kind']})} layout="fill" isDisabled={busy}>
                <SegmentedControlItem value="task" label="やること" />
                <SegmentedControlItem value="event" label="時間の決まった予定" />
              </SegmentedControl>
              <TextInput
                label="タイトル"
                hasAutoFocus
                isRequired
                isDisabled={busy}
                placeholder="例：数学のワークを2ページ"
                value={editor.title}
                onChange={(v) => setEditor({...editor, title: v.slice(0, 120)})}
              />
              <DateInput
                label="日付"
                isRequired
                isDisabled={busy}
                format="date_weekday"
                value={editor.date as ISODateString}
                min={'2000-01-01' as ISODateString}
                max={'2100-12-31' as ISODateString}
                onChange={(v) => setEditor({...editor, date: v ?? editor.date})}
              />
              <Grid columns={2} gap={3}>
                <TimeInput
                  label="開始"
                  description="空欄なら時刻なし"
                  hasClear
                  hourFormat="24h"
                  isDisabled={busy}
                  value={(editor.start || undefined) as ISOTimeString | undefined}
                  onChange={(v) => setEditor({...editor, start: v ? v.slice(0, 5) : null, ...(!v ? {end: null} : {})})}
                />
                <TimeInput
                  label="終了"
                  description={editor.kind === 'event' && editor.start ? '必須' : '任意'}
                  hasClear
                  hourFormat="24h"
                  isDisabled={busy || !editor.start}
                  value={(editor.end || undefined) as ISOTimeString | undefined}
                  onChange={(v) => setEditor({...editor, end: v ? v.slice(0, 5) : null})}
                />
              </Grid>
              <Text type="supporting" color="secondary">同じ日の予定を登録できます。日をまたぐ予定は日ごとに分けてください。</Text>
              <Grid columns={2} gap={3}>
                <Selector
                  label="分類"
                  isDisabled={busy}
                  value={editor.category}
                  onChange={(v) => setEditor({...editor, category: v ?? editor.category})}
                  options={categories}
                />
                <Selector
                  label="優先度"
                  isDisabled={busy}
                  value={String(editor.priority)}
                  onChange={(v) => setEditor({...editor, priority: Number(v ?? 2)})}
                  options={[
                    {value: '1', label: '優先してやる'},
                    {value: '2', label: 'ふつう'},
                    {value: '3', label: '余裕があれば'},
                  ]}
                />
              </Grid>
              <TextArea
                label="メモ"
                rows={3}
                maxLength={4000}
                isDisabled={busy}
                value={editor.notes}
                onChange={(v) => setEditor({...editor, notes: v})}
                placeholder="場所・持ち物・やる範囲など"
              />
              {conflicts.length > 0 && (
                <Banner
                  status="warning"
                  title={`時間が重なっています：${conflicts.map((e) => e.title).join('、')}`}
                  description="このまま登録することもできます。時刻なしの予定は重複判定の対象外です。"
                  collapsible={false}
                />
              )}
              {editorError && <Banner status="error" title={editorError} collapsible={false} />}
              <HStack gap={2} vAlign="center" hAlign="between">
                {editor.id ? <Button label="削除" variant="destructive" isDisabled={busy} onClick={deleteEntry} /> : <VStack />}
                <Button type="submit" variant="primary" label="予定を保存" isLoading={busy} />
              </HStack>
            </VStack>
          </form>
        )}
      </Dialog>
    </>
  );
}
