import TimetableShare from './TimetableShare';
import {mergeTimetable, type Timetable} from './timetable-share';
import ClassNoticePanel from './ClassNotice';
import {mergeNotice, type ClassNotice} from './class-notice';
import { useEffect, useRef, useState } from "react";
import {VStack, HStack, StackItem} from '@astryxdesign/core/Stack';
import {Grid, GridSpan} from '@astryxdesign/core/Grid';
import {Card} from '@astryxdesign/core/Card';
import {Heading} from '@astryxdesign/core/Heading';
import {Text} from '@astryxdesign/core/Text';
import {Button} from '@astryxdesign/core/Button';
import {Badge} from '@astryxdesign/core/Badge';
import {Token} from '@astryxdesign/core/Token';
import {Banner} from '@astryxdesign/core/Banner';
import {List} from '@astryxdesign/core/List';
import {Item} from '@astryxdesign/core/Item';
import {Divider} from '@astryxdesign/core/Divider';
import {IconTile} from './IconTile';
import {Icon} from '@astryxdesign/core/Icon';
import {Table} from '@astryxdesign/core/Table';
import {Popover} from '@astryxdesign/core/Popover';
import {ProgressBar} from '@astryxdesign/core/ProgressBar';
import {SegmentedControl, SegmentedControlItem} from '@astryxdesign/core/SegmentedControl';
import {TextInput} from '@astryxdesign/core/TextInput';
import {TextArea} from '@astryxdesign/core/TextArea';
import {CheckboxInput} from '@astryxdesign/core/CheckboxInput';
import {Switch} from '@astryxdesign/core/Switch';
import {DateInput} from '@astryxdesign/core/DateInput';
import type {ISODateString} from '@astryxdesign/core/Calendar';
import {
  TableCellsIcon, ArrowRightIcon, PrinterIcon, DocumentDuplicateIcon, PlusIcon, MinusIcon, CheckCircleIcon,
} from '@heroicons/react/24/outline';
import { addDays, todayJST, validDate } from "./model";
import {
  bagItems,
  blankLesson,
  blankSchoolDay,
  copySchoolDay,
  keepPacked,
  schoolDayInput,
  subjects,
  type SchoolDay as Day,
  type Lesson,
} from "./school-model";
const dayNames = ["日", "月", "火", "水", "木", "金", "土"];
const label = (d: string) =>
  `${Number(d.slice(5, 7))}/${Number(d.slice(8))}（${dayNames[new Date(d + "T12:00:00Z").getUTCDay()]}）`;
const color = (s: string) => {
  const i = subjects.indexOf(s);
  return i < 0
    ? "other"
    : [
        "language",
        "math",
        "language",
        "science",
        "society",
        "sports",
        "arts",
        "arts",
        "craft",
        "craft",
        "other",
        "other",
        "other",
        "other",
      ][i];
};
type Props = {
  date: string;
  days: Day[];
  demo: boolean;
  loading: boolean;
  busy: boolean;
  onSave: (d: Day) => Promise<number>;
  onDirty: (v: boolean) => void;
  onBusy: (v: boolean) => void;
  onNavigate: (date: string) => void;
  compact?: boolean;
  shareUid?: string;
  onNoticeTask?: (notice: ClassNotice) => string;
};
export default function SchoolDay({
  date,
  days,
  demo,
  loading,
  busy,
  onSave,
  onDirty,
  onBusy,
  onNavigate,
  compact = false,
  onNoticeTask,
  shareUid,
}: Props) {
  const saved = days.find((d) => d.date === date),
    [draft, setDraft] = useState<Day>(() => saved || blankSchoolDay(date)),
    [dirty, setDirty] = useState(false),
    [status, setStatus] = useState(""),
    [error, setError] = useState(""),
    [mode, setMode] = useState<"day" | "week">("day"),
    [onlyMissing, setOnlyMissing] = useState(false),
    [copyFrom, setCopyFrom] = useState(""),
    [copyOpen, setCopyOpen] = useState(false);
  const lastDate = useRef(date),
    root = useRef<HTMLElement | null>(null),
    previous = useRef<Day | null>(null),
    saving = useRef(false);
  useEffect(() => {
    if (lastDate.current !== date || !dirty) {
      lastDate.current = date;
      setDraft(saved || blankSchoolDay(date));
      setDirty(false);
      onDirty(false);
      setError("");
      setStatus("");
      previous.current = null;
    }
  }, [date, saved, dirty, onDirty]);
  const items = bagItems(draft),
    packed = draft.packed.filter((i) => i < items.length),
    missing = items.length - packed.length,
    conflict = dirty && (saved?.version || 0) !== draft.version;
  function edit(next: Day) {
    if (busy) return;
    setDraft(next);
    setDirty(true);
    onDirty(true);
    setStatus("未保存");
    setError("");
  }
  function importTimetable(day: Timetable) {
    try {
      const {next, conflicts} = mergeTimetable(draft, day);
      if (conflicts.length && !confirm(`次の入力を共有された内容に置き換えます。
${conflicts.join('、')}`)) return;
      previous.current = draft;
      edit(next);
      setMode('day');
      setStatus('時間割を取り込みました。内容を確認して保存してください。');
    } catch (error) {
      setError((error as Error).message);
    }
  }
  function importNotice(notice: ClassNotice) {
    try {
      const {next, changed} = mergeNotice(draft, notice);
      if (!changed) return 'この連絡はすでに手帳に入っています。';
      previous.current = draft;
      edit(next);
      setMode('day');
      return '入力欄に追加しました。内容を確認して保存してください。';
    } catch (error) {
      return (error as Error).message;
    }
  }
  function changeLesson(index: number, patch: Partial<Lesson>) {
    edit(
      keepPacked(draft, {
        ...draft,
        lessons: draft.lessons.map((l, i) =>
          i === index ? { ...l, ...patch } : l,
        ),
      }),
    );
  }
  async function save() {
    if (busy || saving.current || loading || !dirty) return;
    setError("");
    try {
      schoolDayInput(draft);
    } catch (e) {
      setError((e as Error).message);
      return;
    }
    saving.current = true;
    onBusy(true);
    setStatus("保存中…");
    try {
      const version = await onSave(draft);
      setDraft((d) => ({ ...d, version }));
      setDirty(false);
      onDirty(false);
      setStatus(demo ? "操作体験：この画面だけに反映しました" : "保存しました");
      previous.current = null;
    } catch (e) {
      setError((e as Error).message);
      setStatus("保存できませんでした。入力は残っています。");
    } finally {
      saving.current = false;
      onBusy(false);
    }
  }
  function copy(sourceDate: string) {
    const source = days.find((d) => d.date === sourceDate);
    if (!source) {
      setError("コピー元に保存済みの時間割がありません。");
      return;
    }
    if (
      (dirty ||
        draft.lessons.some((l) => l.subject || l.materials || l.room) ||
        draft.essentials ||
        draft.note) &&
      !confirm(
        `${label(sourceDate)}の内容で、この日の入力を置き換えますか？持ち物のチェックはリセットします。`,
      )
    )
      return;
    previous.current = structuredClone(draft);
    edit(copySchoolDay(source, draft));
    setCopyOpen(false);
    setStatus(
      `${label(sourceDate)}からコピーしました。まだ保存されていません。`,
    );
  }
  function jump(selector: string) {
    const el = root.current?.querySelector<HTMLElement>(selector);
    el?.focus({ preventScroll: true });
    el?.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
      block: "start",
    });
  }
  function discard() {
    if (busy || !confirm("未保存の変更を破棄し、保存済みの内容に戻しますか？"))
      return;
    setDraft(saved || blankSchoolDay(date));
    setDirty(false);
    onDirty(false);
    setError("");
    setStatus("保存済みの内容に戻しました。");
    previous.current = null;
  }
  const monday = addDays(
      date,
      -((new Date(date + "T12:00:00Z").getUTCDay() + 6) % 7),
    ),
    week = Array.from({ length: 7 }, (_, i) => addDays(monday, i));
  const tokenColor = (s: string) => SUBJECT_COLORS[color(s)] ?? 'gray';
  if (compact) {
    const lessons = saved?.lessons.filter((l) => l.subject) || [],
      bag = saved ? bagItems(saved) : [];
    return (
      <Card padding={4}>
        <HStack gap={4} vAlign="center" wrap="wrap">
          <IconTile icon={TableCellsIcon} tone="green" />
          <StackItem size="fill">
            <VStack gap={1}>
              <Heading level={3}>時間割と持ち物</Heading>
              {lessons.length ? (
                <HStack gap={1} wrap="wrap">
                  {lessons.map((l, i) => <Token key={i} size="sm" label={`${i + 1} ${l.subject}`} color={tokenColor(l.subject)} />)}
                </HStack>
              ) : (
                <Text type="body" color="secondary">授業ごとの持ち物も、ここにまとめよう。</Text>
              )}
              <Text type="supporting" color="secondary">
                {bag.length ? `持ち物 ${saved!.packed.length} / ${bag.length} 個を準備済み` : '科目・持ち物・連絡メモをひとつに。'}
              </Text>
            </VStack>
          </StackItem>
          <Button label="時間割を開く" onClick={() => onNavigate(date)} endContent={<ArrowRightIcon width={16} height={16} />} />
        </HStack>
      </Card>
    );
  }
  const statusBadge = loading ? <Badge label="読込中" /> : dirty ? <Badge variant="orange" label="未保存" /> : saved ? <Badge variant="green" label="保存済み" /> : <Badge label="未入力" />;
  const field = (disabled: boolean) => busy || loading || disabled;
  return (
    <VStack ref={root as never} gap={4} as="section" aria-label="毎日の時間割と持ち物">
      <HStack gap={2} vAlign="center" hAlign="between" wrap="wrap">
        <SegmentedControl label="時間割の表示" value={mode} onChange={(v) => setMode(v as 'day' | 'week')} isDisabled={busy}>
          <SegmentedControlItem value="day" label="1日を編集" />
          <SegmentedControlItem value="week" label="1週間を見る" />
        </SegmentedControl>
        <HStack gap={1} wrap="wrap" vAlign="center">
          <Button label="前の日" variant="ghost" size="sm" isDisabled={busy} onClick={() => onNavigate(addDays(date, -1))} />
          <Button label="今日" variant="ghost" size="sm" isDisabled={busy} onClick={() => onNavigate(todayJST())} />
          <Button label="明日を書く" size="sm" isDisabled={busy} onClick={() => onNavigate(addDays(todayJST(), 1))} />
          <Button label="次の日" variant="ghost" size="sm" isDisabled={busy} onClick={() => onNavigate(addDays(date, 1))} />
          <Button label="印刷" variant="ghost" size="sm" icon={<PrinterIcon width={16} height={16} />} isDisabled={busy} onClick={() => window.print()} />
          <Popover
            isOpen={copyOpen}
            onOpenChange={setCopyOpen}
            label="別の日からコピー"
            presentation="adaptive"
            width={300}
            content={
              <VStack gap={2}>
                <Text type="body" weight="semibold">毎回、書き直さなくて大丈夫。</Text>
                <Button label="先週の同じ曜日から" isDisabled={!days.some((d) => d.date === addDays(date, -7))} onClick={() => copy(addDays(date, -7))} />
                <Button label="前日から" isDisabled={!days.some((d) => d.date === addDays(date, -1))} onClick={() => copy(addDays(date, -1))} />
                <DateInput
                  label="日付を選ぶ"
                  value={(copyFrom || undefined) as ISODateString | undefined}
                  min={'2000-01-01' as ISODateString}
                  max={'2100-12-31' as ISODateString}
                  onChange={(v) => setCopyFrom(v ?? '')}
                />
                <Button label="この日からコピー" variant="primary" isDisabled={!validDate(copyFrom) || copyFrom === date} onClick={() => copy(copyFrom)} />
                <Text type="supporting" color="secondary">保存した内容をコピー。準備チェックは引き継ぎません。</Text>
              </VStack>
            }>
            <Button label="別の日からコピー" size="sm" icon={<DocumentDuplicateIcon width={16} height={16} />} isDisabled={busy || loading} />
          </Popover>
        </HStack>
      </HStack>

      <TimetableShare uid={shareUid} draft={draft} disabled={busy || loading || conflict} onDate={onNavigate} onImport={importTimetable} />
      <ClassNoticePanel date={date} disabled={busy || loading || conflict} onImport={importNotice} onTask={onNoticeTask} />

      {mode === 'week' ? (
        <Card padding={0}>
          <VStack gap={0}>
            <HStack padding={3} gap={2} vAlign="center" wrap="wrap">
              <Heading level={3}>{label(monday)}からの1週間</Heading>
              <Text type="supporting" color="secondary">日付を押すと、その日の編集へ。</Text>
            </HStack>
            <Table<WeekRow>
              data={Array.from(
                {length: Math.max(6, ...days.filter((d) => week.includes(d.date)).map((d) => d.lessons.length), draft.lessons.length)},
                (_, i) => ({id: String(i), period: String(i + 1)}),
              ).concat([{id: 'common', period: '共通'}])}
              idKey="id"
              density="compact"
              dividers="grid"
              verticalAlign="top"
              columns={[
                {key: 'period', header: '時限', width: {type: 'pixel', value: 56}, renderCell: (r) => <Text type="label">{r.period}</Text>},
                ...week.map((d) => ({
                  key: d,
                  width: {type: 'proportional' as const, value: 1, minWidth: 112},
                  header: (
                    <Button
                      label={label(d) + (d === todayJST() ? '・今日' : '')}
                      size="sm"
                      variant={d === date ? 'primary' : 'ghost'}
                      isDisabled={!validDate(d) || busy}
                      onClick={() => {
                        onNavigate(d);
                        setMode('day');
                      }}
                    />
                  ),
                  renderCell: (r: WeekRow) => {
                    const record = d === date ? draft : days.find((x) => x.date === d);
                    if (r.id === 'common') return <Text type="supporting" color="secondary">{record?.essentials || '—'}</Text>;
                    const l = record?.lessons[Number(r.id)];
                    return l && (l.subject || l.materials || l.room) ? (
                      <VStack gap={0.5}>
                        <Token size="sm" label={l.subject || '科目未入力'} color={tokenColor(l.subject)} />
                        {l.materials && <Text type="supporting" color="secondary">{l.materials.replace(/\n/g, '・')}</Text>}
                        {l.room && <Text type="supporting" color="secondary">{l.room}</Text>}
                      </VStack>
                    ) : (
                      <Text type="supporting" color="disabled">—</Text>
                    );
                  },
                })),
              ]}
            />
          </VStack>
        </Card>
      ) : (
        <Grid columns={{minWidth: 320, max: 2}} gap={4} className="school-day-layout">
          <Card padding={4}>
            <VStack gap={3} className="school-editor">
              <HStack gap={2} vAlign="center" hAlign="between">
                <VStack gap={0.5}>
                  <Text type="label" color="secondary">{label(date)}</Text>
                  <Heading level={2}>この日の時間割</Heading>
                </VStack>
                {statusBadge}
              </HStack>
              <Text type="supporting" color="secondary">科目は直接入力、または候補から。持ち物は改行・「、」で1つずつ。</Text>
              <datalist id="school-subjects">
                {subjects.map((s) => <option key={s} value={s} />)}
              </datalist>
              <List hasDividers density="spacious">
                {draft.lessons.map((l, i) => (
                  <Item
                    key={i}
                    align="start"
                    startContent={
                      <VStack hAlign="center" width={36}>
                        <Text type="large" weight="bold" color="accent" hasTabularNumbers>{i + 1}</Text>
                        <Text type="supporting" color="secondary">時限</Text>
                      </VStack>
                    }
                    label={
                      <Grid columns={{minWidth: 150}} gap={2}>
                        <TextInput
                          label={`${i + 1}時限の科目`}
                          isLabelHidden
                          placeholder="科目を入力"
                          isDisabled={field(false)}
                          value={l.subject}
                          onChange={(v) => changeLesson(i, {subject: v.slice(0, 60)})}
                          autoComplete="off"
                          controlClassName="subject-input"
                          {...({list: 'school-subjects'} as object)}
                        />
                        <TextInput
                          label={`${i + 1}時限の教室・ひとこと`}
                          isLabelHidden
                          placeholder="教室・ひとこと（理科室・小テストなど）"
                          isDisabled={field(false)}
                          value={l.room}
                          onChange={(v) => changeLesson(i, {room: v.slice(0, 80)})}
                        />
                        <GridSpan columns={2}>
                          <TextArea
                            label={`${i + 1}時限の持ち物`}
                            isLabelHidden
                            rows={2}
                            maxLength={600}
                            placeholder="持ち物（教科書、ノート）"
                            isDisabled={field(false)}
                            value={l.materials}
                            onChange={(v) => changeLesson(i, {materials: v})}
                          />
                        </GridSpan>
                      </Grid>
                    }
                  />
                ))}
              </List>
              <HStack gap={2} wrap="wrap">
                <Button
                  label="時限を追加"
                  variant="ghost"
                  icon={<PlusIcon width={16} height={16} />}
                  isDisabled={field(draft.lessons.length >= 8)}
                  onClick={() => edit({...draft, lessons: [...draft.lessons, blankLesson()]})}
                />
                <Button
                  label="最後の時限を外す"
                  variant="ghost"
                  icon={<MinusIcon width={16} height={16} />}
                  isDisabled={field(draft.lessons.length <= 1)}
                  onClick={() => {
                    const last = draft.lessons.at(-1)!;
                    if ((last.subject || last.materials || last.room) && !confirm('最後の時限の内容を取り除きますか？')) return;
                    edit(keepPacked(draft, {...draft, lessons: draft.lessons.slice(0, -1)}));
                  }}
                />
                <Button label="持ち物チェックへ" variant="ghost" className="mobile-only" onClick={() => jump('.school-bag')} />
              </HStack>
              <Divider />
              <TextArea
                label="共通の持ち物"
                description="授業以外に必要なものも、改行・「、」で。"
                rows={3}
                maxLength={1200}
                placeholder="筆箱、給食セット、提出するプリント"
                isDisabled={field(false)}
                value={draft.essentials}
                onChange={(v) => edit(keepPacked(draft, {...draft, essentials: v}))}
              />
              <TextArea
                label="提出・連絡メモ"
                description="提出物、服装、いつもと違う予定など。"
                rows={3}
                maxLength={1000}
                placeholder="保護者のサインをもらう、体操服で登校"
                isDisabled={field(false)}
                value={draft.note}
                onChange={(v) => edit({...draft, note: v})}
              />
            </VStack>
          </Card>
          <Card padding={4} variant="blue">
            <VStack gap={3} className="school-bag">
              <VStack gap={1}>
                <Text type="label" color="accent" weight="semibold">持ち物チェック</Text>
                <Heading level={2}>かばんの準備</Heading>
                <Text type="body" color="secondary">
                  {items.length ? (missing ? `あと${missing}個。ひとつずつ、確認。` : '準備できました。明日も、自分のペースで。') : '持ち物を書くと、ここにチェックリストができます。'}
                </Text>
              </VStack>
              <HStack gap={1} vAlign="end">
                <Text type="display-3" weight="bold" hasTabularNumbers>{packed.length}</Text>
                <Text type="body" color="secondary" hasTabularNumbers>/ {items.length} 準備済み</Text>
              </HStack>
              <ProgressBar label="持ち物の準備状況" isLabelHidden value={packed.length} max={items.length || 1} variant={items.length && !missing ? 'success' : 'accent'} />
              <Text type="supporting" color="secondary">同じ名前の持ち物は1つにまとめます。書き足しても、同じ名前の準備チェックは残ります。</Text>
              <Switch label="まだのものだけ" value={onlyMissing} onChange={setOnlyMissing} />
              <Card padding={2}>
                <VStack gap={1}>
                  {items.map((item, i) =>
                    onlyMissing && packed.includes(i) ? null : (
                      <CheckboxInput
                        key={item.text}
                        label={item.text}
                        description={item.sources.join(' / ')}
                        isDisabled={busy || loading}
                        value={packed.includes(i)}
                        onChange={() => edit({...draft, packed: packed.includes(i) ? packed.filter((n) => n !== i) : [...packed, i]})}
                      />
                    ),
                  )}
                  {!items.length && <Text type="supporting" color="secondary">まだ持ち物がありません。</Text>}
                  {items.length > 0 && onlyMissing && missing === 0 && (
                    <HStack gap={1} vAlign="center"><Icon icon={CheckCircleIcon} color="success" /><Text type="body">すべて準備できています</Text></HStack>
                  )}
                </VStack>
              </Card>
              {items.length > 0 && (
                <HStack>
                  <Button
                    label={missing ? 'すべて準備済みにする' : 'チェックをすべて外す'}
                    variant="ghost"
                    isDisabled={busy || loading}
                    onClick={() => edit({...draft, packed: missing ? items.map((_, i) => i) : []})}
                  />
                </HStack>
              )}
              <Button label="時間割へ戻る" variant="ghost" className="mobile-only" onClick={() => jump('.school-editor')} />
            </VStack>
          </Card>
        </Grid>
      )}
      {conflict && (
        <Banner status="error" title="別の端末でこの日が更新されています" description="入力は残しています。「保存済みに戻す」で最新の内容を確認できます。" collapsible={false} />
      )}
      {error && <Banner status="error" title={error} collapsible={false} />}
      <Card padding={3} elevation="med" className="school-save-bar">
        <HStack gap={3} vAlign="center" hAlign="between" wrap="wrap">
          <VStack gap={0.5}>
            <Text type="body" weight="semibold">{dirty ? '変更を保存してください' : saved ? 'この日の時間割は保存済みです' : 'まだ保存していません'}</Text>
            <Text type="supporting" color="secondary" role="status">{status || '自動保存ではありません。'}</Text>
          </VStack>
          <HStack gap={2} vAlign="center" wrap="wrap">
            {previous.current && (
              <Button
                label="取り込み・コピーを取り消す"
                variant="ghost"
                isDisabled={busy}
                onClick={() => {
                  const old = previous.current!;
                  previous.current = null;
                  edit(old);
                  setStatus('追加する前の入力に戻しました。');
                }}
              />
            )}
            {dirty && <Button label="保存済みに戻す" variant="ghost" isDisabled={busy} onClick={discard} />}
            <Button label="時間割・持ち物を保存" variant="primary" isLoading={busy} isDisabled={!dirty || loading || conflict} onClick={save} />
          </HStack>
        </HStack>
      </Card>
    </VStack>
  );
}

type WeekRow = {id: string; period: string};
const SUBJECT_COLORS: Record<string, 'blue' | 'green' | 'orange' | 'purple' | 'pink' | 'teal' | 'gray' | 'red'> = {
  language: 'blue', math: 'red', science: 'green', society: 'orange', sports: 'teal', arts: 'pink', craft: 'purple', other: 'gray',
};
